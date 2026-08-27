"""
Modulo de banco de dados SQLite com tabelas normalizadas para filtros rapidos.
"""

import json
import os
import sqlite3
from datetime import datetime
from pathlib import Path
from typing import Any

DB_PATH = Path(os.getenv("DB_PATH", str(Path(__file__).parent.parent / "data" / "movies.db")))


def get_connection() -> sqlite3.Connection:
    """Retorna conexao com WAL mode e foreign keys habilitados."""
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode = WAL")
    conn.execute("PRAGMA synchronous = NORMAL")
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db() -> None:
    """Cria tabelas e indices se nao existirem."""
    conn = get_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS movies (
            id TEXT PRIMARY KEY,
            slug TEXT NOT NULL,
            name TEXT NOT NULL,
            year INTEGER,
            url TEXT,
            poster TEXT,
            banner TEXT,
            rating REAL,
            runtime INTEGER,
            description TEXT,
            tagline TEXT,
            genres TEXT,
            directors TEXT,
            cast TEXT,
            tmdb_id TEXT,
            imdb_id TEXT,
            trailer_url TEXT,
            watched INTEGER DEFAULT 0,
            watched_at TEXT,
            personal_note TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Indices na tabela principal
    conn.execute("CREATE INDEX IF NOT EXISTS idx_watched ON movies(watched)")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_rating ON movies(rating)")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_year ON movies(year)")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_runtime ON movies(runtime)")

    # Tabelas normalizadas para filtros rapidos (substitui LIKE em JSON)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS movie_genres (
            movie_id TEXT NOT NULL,
            genre TEXT NOT NULL,
            PRIMARY KEY (movie_id, genre),
            FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
        )
    """)
    conn.execute("CREATE INDEX IF NOT EXISTS idx_genre ON movie_genres(genre)")

    conn.execute("""
        CREATE TABLE IF NOT EXISTS movie_directors (
            movie_id TEXT NOT NULL,
            director TEXT NOT NULL,
            PRIMARY KEY (movie_id, director),
            FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
        )
    """)
    conn.execute("CREATE INDEX IF NOT EXISTS idx_director ON movie_directors(director)")

    conn.execute("""
        CREATE TABLE IF NOT EXISTS pick_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            movie_id TEXT NOT NULL,
            picked_at TEXT DEFAULT CURRENT_TIMESTAMP,
            filters TEXT,
            FOREIGN KEY (movie_id) REFERENCES movies(id)
        )
    """)
    conn.execute("CREATE INDEX IF NOT EXISTS idx_pick_history_date ON pick_history(picked_at)")

    conn.commit()
    conn.close()


def _sync_lookup_tables(conn: sqlite3.Connection, movie_id: str, genres: list, directors: list) -> None:
    """Atualiza movie_genres e movie_directors para um filme."""
    conn.execute("DELETE FROM movie_genres WHERE movie_id = ?", (movie_id,))
    for g in genres:
        if g and isinstance(g, str):
            conn.execute(
                "INSERT OR IGNORE INTO movie_genres (movie_id, genre) VALUES (?, ?)",
                (movie_id, g)
            )

    conn.execute("DELETE FROM movie_directors WHERE movie_id = ?", (movie_id,))
    for d in directors:
        if d and isinstance(d, str):
            conn.execute(
                "INSERT OR IGNORE INTO movie_directors (movie_id, director) VALUES (?, ?)",
                (movie_id, d)
            )


def row_to_dict(row: sqlite3.Row) -> dict[str, Any]:
    """Converte Row para dict parseando campos JSON."""
    d = dict(row)
    for field in ("genres", "directors", "cast"):
        if d.get(field):
            try:
                d[field] = json.loads(d[field])
            except json.JSONDecodeError:
                d[field] = []
        else:
            d[field] = []
    d["watched"] = bool(d.get("watched", 0))
    d["letterboxd_url"] = d.get("url")
    return d


def get_all_movies(watched: bool | None = None) -> list[dict]:
    """Retorna todos os filmes, opcionalmente filtrados por watched."""
    conn = get_connection()
    if watched is None:
        cursor = conn.execute("SELECT * FROM movies ORDER BY name")
    else:
        cursor = conn.execute(
            "SELECT * FROM movies WHERE watched = ? ORDER BY name",
            (1 if watched else 0,)
        )
    rows = cursor.fetchall()
    conn.close()
    return [row_to_dict(row) for row in rows]


def get_movie_by_id(movie_id: str) -> dict | None:
    """Retorna um filme pelo ID."""
    conn = get_connection()
    cursor = conn.execute("SELECT * FROM movies WHERE id = ?", (movie_id,))
    row = cursor.fetchone()
    conn.close()
    return row_to_dict(row) if row else None


def mark_watched(movie_id: str, note: str | None = None) -> dict | None:
    """Marca um filme como assistido."""
    conn = get_connection()
    now = datetime.now().isoformat()
    conn.execute(
        "UPDATE movies SET watched = 1, watched_at = ?, personal_note = ?, updated_at = ? WHERE id = ?",
        (now, note, now, movie_id)
    )
    conn.commit()
    conn.close()
    return get_movie_by_id(movie_id)


def mark_unwatched(movie_id: str) -> dict | None:
    """Remove a marcacao de assistido."""
    conn = get_connection()
    now = datetime.now().isoformat()
    conn.execute(
        "UPDATE movies SET watched = 0, watched_at = NULL, personal_note = NULL, updated_at = ? WHERE id = ?",
        (now, movie_id)
    )
    conn.commit()
    conn.close()
    return get_movie_by_id(movie_id)


def upsert_movie(movie: dict) -> None:
    """Insere ou atualiza um filme e sincroniza tabelas de lookup."""
    conn = get_connection()
    now = datetime.now().isoformat()

    genres_list = movie.get("genres") or []
    directors_list = movie.get("directors") or []
    cast_list = movie.get("cast") or []

    movie_id = movie.get("id")

    conn.execute(
        """
        INSERT INTO movies (
            id, slug, name, year, url,
            poster, banner, rating, runtime, description, tagline,
            genres, directors, cast,
            tmdb_id, imdb_id, trailer_url,
            created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            slug = excluded.slug, name = excluded.name, year = excluded.year,
            url = excluded.url, poster = excluded.poster, banner = excluded.banner,
            rating = excluded.rating, runtime = excluded.runtime,
            description = excluded.description, tagline = excluded.tagline,
            genres = excluded.genres, directors = excluded.directors, cast = excluded.cast,
            tmdb_id = excluded.tmdb_id, imdb_id = excluded.imdb_id,
            trailer_url = excluded.trailer_url, updated_at = excluded.updated_at
        """,
        (
            movie_id, movie.get("slug"), movie.get("name"), movie.get("year"), movie.get("url"),
            movie.get("poster"), movie.get("banner"), movie.get("rating"), movie.get("runtime"),
            movie.get("description"), movie.get("tagline"),
            json.dumps(genres_list), json.dumps(directors_list), json.dumps(cast_list),
            movie.get("tmdb_id"), movie.get("imdb_id"), movie.get("trailer_url"),
            now, now,
        )
    )

    # Sincroniza tabelas normalizadas
    _sync_lookup_tables(conn, movie_id, genres_list, directors_list)

    conn.commit()
    conn.close()



def upsert_movies_batch(movies: list[dict]) -> None:
    """Batch upsert de filmes que nao precisam de enriquecimento (so metadados basicos)."""
    if not movies:
        return
    conn = get_connection()
    now = datetime.now().isoformat()
    for movie in movies:
        movie_id = movie.get("id")
        conn.execute(
            """
            INSERT INTO movies (id, slug, name, year, url, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                slug = excluded.slug,
                name = excluded.name,
                year = excluded.year,
                url = excluded.url,
                updated_at = excluded.updated_at
            """,
            (movie_id, movie.get("slug"), movie.get("name"), movie.get("year"), movie.get("url"), now, now)
        )
    conn.commit()
    conn.close()

def get_existing_enriched_ids() -> set[str]:
    """Retorna IDs de filmes ja enriquecidos no banco."""
    conn = get_connection()
    rows = conn.execute(
        "SELECT id FROM movies WHERE poster IS NOT NULL OR genres != '[]'"
    ).fetchall()
    conn.close()
    return {row["id"] for row in rows}


def remove_movies_not_in_watchlist(current_ids: list[str]) -> int:
    """Remove filmes nao assistidos que saíram da watchlist. Preserva assistidos."""
    if not current_ids:
        return 0
    conn = get_connection()
    placeholders = ",".join("?" * len(current_ids))
    cursor = conn.execute(
        f"DELETE FROM movies WHERE id NOT IN ({placeholders}) AND watched = 0",
        current_ids
    )
    removed = cursor.rowcount
    conn.commit()
    conn.close()
    return removed


def get_stats() -> dict:
    """Retorna estatísticas da colecao."""
    conn = get_connection()
    total = conn.execute("SELECT COUNT(*) FROM movies").fetchone()[0]
    watched = conn.execute("SELECT COUNT(*) FROM movies WHERE watched = 1").fetchone()[0]
    total_runtime = conn.execute("SELECT SUM(runtime) FROM movies WHERE runtime IS NOT NULL").fetchone()[0] or 0
    avg_rating = conn.execute("SELECT AVG(rating) FROM movies WHERE rating IS NOT NULL").fetchone()[0] or 0

    genres_raw = conn.execute("SELECT genres FROM movies WHERE genres IS NOT NULL").fetchall()
    genre_counts: dict[str, int] = {}
    for row in genres_raw:
        try:
            for g in json.loads(row[0]):
                genre_counts[g] = genre_counts.get(g, 0) + 1
        except json.JSONDecodeError:
            pass

    directors_raw = conn.execute("SELECT directors FROM movies WHERE directors IS NOT NULL").fetchall()
    director_counts: dict[str, int] = {}
    for row in directors_raw:
        try:
            for d in json.loads(row[0]):
                director_counts[d] = director_counts.get(d, 0) + 1
        except json.JSONDecodeError:
            pass

    conn.close()
    return {
        "total": total, "watched": watched, "unwatched": total - watched,
        "total_runtime": total_runtime, "average_rating": round(avg_rating, 2),
        "genres": dict(sorted(genre_counts.items(), key=lambda x: -x[1])),
        "directors": dict(sorted(director_counts.items(), key=lambda x: -x[1])[:20]),
    }


def add_pick_history(movie_id: str, filters: dict | None = None) -> int:
    """Registra um sorteio no historico."""
    conn = get_connection()
    now = datetime.now().isoformat()
    filters_json = json.dumps(filters) if filters else None
    cursor = conn.execute(
        "INSERT INTO pick_history (movie_id, picked_at, filters) VALUES (?, ?, ?)",
        (movie_id, now, filters_json)
    )
    pick_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return pick_id or 0


def get_pick_history(limit: int = 50) -> list[dict]:
    """Retorna o historico de sorteios com dados do filme."""
    conn = get_connection()
    cursor = conn.execute("""
        SELECT ph.id, ph.picked_at, ph.filters,
               m.id as movie_id, m.name, m.year, m.poster, m.rating, m.watched
        FROM pick_history ph
        JOIN movies m ON ph.movie_id = m.id
        ORDER BY ph.picked_at DESC
        LIMIT ?
    """, (limit,))
    rows = cursor.fetchall()
    conn.close()

    result = []
    for row in rows:
        d = dict(row)
        if d.get("filters"):
            try:
                d["filters"] = json.loads(d["filters"])
            except json.JSONDecodeError:
                d["filters"] = None
        d["watched"] = bool(d.get("watched", 0))
        result.append(d)
    return result


def export_movies_csv() -> str:
    """Exporta todos os filmes como CSV."""
    import csv
    import io

    conn = get_connection()
    cursor = conn.execute(
        "SELECT name, year, rating, runtime, genres, directors, watched, watched_at, url FROM movies ORDER BY name"
    )
    rows = cursor.fetchall()
    conn.close()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Nome", "Ano", "Nota", "Duracao (min)", "Generos", "Diretores", "Assistido", "Data Assistido", "Letterboxd URL"])

    for row in rows:
        genres = directors = ""
        try:
            if row["genres"]:
                genres = ", ".join(json.loads(row["genres"]))
            if row["directors"]:
                directors = ", ".join(json.loads(row["directors"]))
        except json.JSONDecodeError:
            pass
        writer.writerow([
            row["name"], row["year"] or "", row["rating"] or "", row["runtime"] or "",
            genres, directors,
            "Sim" if row["watched"] else "Nao",
            row["watched_at"] or "", row["url"] or "",
        ])

    return output.getvalue()


CLASSIC_GENRES = {
    "Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary",
    "Drama", "Family", "Fantasy", "History", "Horror", "Music", "Musical",
    "Mystery", "Romance", "Science Fiction", "Thriller", "War", "Western",
}


def get_all_genres() -> list[dict]:
    """Retorna generos classicos via tabela normalizada (usa indice idx_genre)."""
    conn = get_connection()
    placeholders = ",".join(["?" for _ in CLASSIC_GENRES])
    cursor = conn.execute(
        f"""
        SELECT mg.genre, COUNT(*) as count
        FROM movie_genres mg
        JOIN movies m ON mg.movie_id = m.id
        WHERE m.watched = 0 AND mg.genre IN ({placeholders})
        GROUP BY mg.genre
        ORDER BY count DESC
        """,
        list(CLASSIC_GENRES)
    )
    rows = cursor.fetchall()
    conn.close()
    return [{"name": row["genre"], "count": row["count"]} for row in rows]


def get_all_directors() -> list[dict]:
    """Retorna diretores via tabela normalizada (usa indice idx_director)."""
    conn = get_connection()
    cursor = conn.execute("""
        SELECT md.director, COUNT(*) as count
        FROM movie_directors md
        JOIN movies m ON md.movie_id = m.id
        WHERE m.watched = 0
        GROUP BY md.director
        ORDER BY count DESC
    """)
    rows = cursor.fetchall()
    conn.close()
    return [{"name": row["director"], "count": row["count"]} for row in rows]


def get_year_range() -> dict:
    """Retorna o range de anos dos filmes nao assistidos."""
    conn = get_connection()
    cursor = conn.execute(
        "SELECT MIN(year), MAX(year) FROM movies WHERE watched = 0 AND year IS NOT NULL"
    )
    row = cursor.fetchone()
    conn.close()
    return {"min": row[0] or 1900, "max": row[1] or 2026}


def get_random_movie(
    genre: str | None = None,
    max_runtime: int | None = None,
    min_rating: float | None = None,
) -> dict | None:
    """Legado — delega para get_random_movie_multi_genres."""
    return get_random_movie_multi_genres(
        genres=[genre] if genre else None,
        max_runtime=max_runtime,
        min_rating=min_rating,
    )


def get_random_movie_multi_genres(
    genres: list[str] | None = None,
    directors: list[str] | None = None,
    min_year: int | None = None,
    max_year: int | None = None,
    max_runtime: int | None = None,
    min_rating: float | None = None,
) -> dict | None:
    """
    Retorna filme aleatorio nao assistido com filtros avancados.
    Usa JOINs em tabelas normalizadas em vez de LIKE em JSON.
    """
    conn = get_connection()

    joins = ""
    conditions = ["m.watched = 0"]
    params: list[Any] = []

    if genres:
        placeholders = ",".join(["?" for _ in genres])
        joins += " JOIN movie_genres mg ON m.id = mg.movie_id"
        conditions.append(f"mg.genre IN ({placeholders})")
        params.extend(genres)

    if directors:
        placeholders = ",".join(["?" for _ in directors])
        joins += " JOIN movie_directors md ON m.id = md.movie_id"
        conditions.append(f"md.director IN ({placeholders})")
        params.extend(directors)

    if min_year:
        conditions.append("m.year >= ?")
        params.append(min_year)
    if max_year:
        conditions.append("m.year <= ?")
        params.append(max_year)
    if max_runtime:
        conditions.append("m.runtime <= ?")
        params.append(max_runtime)
    if min_rating:
        conditions.append("m.rating >= ?")
        params.append(min_rating)

    where = " AND ".join(conditions)
    query = f"SELECT DISTINCT m.* FROM movies m{joins} WHERE {where} ORDER BY RANDOM() LIMIT 1"

    cursor = conn.execute(query, params)
    row = cursor.fetchone()
    conn.close()

    return row_to_dict(row) if row else None


def migrate_lookup_tables() -> int:
    """
    Popula movie_genres e movie_directors a partir dos dados JSON existentes.
    Executar uma vez apos adicionar as tabelas normalizadas ao banco existente.
    """
    conn = get_connection()
    rows = conn.execute("SELECT id, genres, directors FROM movies").fetchall()
    count = 0
    for row in rows:
        genres = directors = []
        try:
            if row["genres"]:
                genres = json.loads(row["genres"])
        except json.JSONDecodeError:
            pass
        try:
            if row["directors"]:
                directors = json.loads(row["directors"])
        except json.JSONDecodeError:
            pass
        _sync_lookup_tables(conn, row["id"], genres, directors)
        count += 1
    conn.commit()
    conn.close()
    return count


# Inicializa o banco ao importar
init_db()