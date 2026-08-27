"""
Servico de sincronizacao com Letterboxd.
"""

import time
from letterboxdpy.watchlist import Watchlist
from letterboxdpy.movie import Movie


def fetch_watchlist(username: str) -> list[dict]:
    """Busca a watchlist completa de um usuario do Letterboxd."""
    watchlist = Watchlist(username)
    _ = watchlist.movies  # Forca lazy loading completo de todas as paginas

    movies = []
    for movie_id, movie_data in watchlist.movies.items():
        movies.append({
            "id": movie_id,
            "slug": movie_data.get("slug"),
            "name": movie_data.get("name"),
            "year": movie_data.get("year"),
            "url": movie_data.get("url"),
        })

    return movies


def enrich_movie(slug: str) -> dict | None:
    """Busca dados completos de um filme pelo slug do Letterboxd."""
    try:
        movie = Movie(slug)

        genres = []
        if hasattr(movie, 'genres') and movie.genres:
            genres = [g.get('name', g) if isinstance(g, dict) else str(g) for g in movie.genres]

        directors = []
        if hasattr(movie, 'crew') and movie.crew and 'director' in movie.crew:
            directors = [d.get('name', d) if isinstance(d, dict) else str(d) for d in movie.crew['director']]

        cast = []
        if hasattr(movie, 'cast') and movie.cast:
            cast = [c.get('name', c) if isinstance(c, dict) else str(c) for c in movie.cast[:5]]

        trailer_url = None
        if hasattr(movie, 'trailer') and movie.trailer:
            trailer_url = movie.trailer.get('link') if isinstance(movie.trailer, dict) else None

        return {
            "poster": getattr(movie, 'poster', None),
            "banner": getattr(movie, 'banner', None),
            "rating": getattr(movie, 'rating', None),
            "runtime": getattr(movie, 'runtime', None),
            "tagline": getattr(movie, 'tagline', None),
            "description": getattr(movie, 'description', None),
            "genres": genres,
            "directors": directors,
            "cast": cast,
            "tmdb_id": getattr(movie, 'tmdb_id', None),
            "imdb_id": getattr(movie, 'imdb_id', None),
            "trailer_url": trailer_url,
        }
    except Exception as e:
        print(f"Erro ao enriquecer '{slug}': {e}")
        return None


def sync_watchlist_full(username: str, on_progress=None) -> int:
    """
    Sincroniza a watchlist completa com dados enriquecidos.
    - Pula filmes que ja estao no banco com dados completos.
    - Remove filmes que nao estao mais na watchlist (preserva assistidos).
    - Faz batch upsert dos filmes que nao precisam de enriquecimento.

    Args:
        username: Nome de usuario no Letterboxd
        on_progress: Callback opcional (current, total, movie_name)

    Returns:
        Numero de filmes na watchlist
    """
    from backend.database import upsert_movie, upsert_movies_batch, remove_movies_not_in_watchlist, get_existing_enriched_ids

    if on_progress:
        on_progress(0, 0, "Buscando watchlist...")

    movies = fetch_watchlist(username)
    total = len(movies)
    existing_ids = get_existing_enriched_ids()

    to_enrich = [m for m in movies if m["id"] not in existing_ids]
    to_skip = [m for m in movies if m["id"] in existing_ids]

    print(f"Total: {total} | Novos: {len(to_enrich)} | Ja no banco: {len(to_skip)}")

    # Enriquece filmes novos um a um (precisa de scraping)
    for i, movie in enumerate(to_enrich):
        if on_progress:
            on_progress(i + 1, len(to_enrich), movie.get("name", ""))

        extra = enrich_movie(movie["slug"])
        if extra:
            movie.update(extra)

        upsert_movie(movie)

        if i < len(to_enrich) - 1:
            time.sleep(0.3)

    # Batch upsert dos filmes pulados (atualiza metadados basicos sem scraping)
    if to_skip:
        upsert_movies_batch(to_skip)

    # Remove filmes que saíram da watchlist
    current_ids = [m["id"] for m in movies]
    removed = remove_movies_not_in_watchlist(current_ids)
    if removed > 0:
        print(f"Removidos {removed} filmes que nao estao mais na watchlist")

    if on_progress:
        on_progress(len(to_enrich), len(to_enrich), "")

    return total
