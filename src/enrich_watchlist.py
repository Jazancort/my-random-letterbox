"""
Enriquece a watchlist com informações adicionais dos filmes (poster, banner, rating, etc).

Uso:
    py -3.14 src/enrich_watchlist.py

Requer que watchlist.json já exista em data/
"""

import json
import time
from datetime import datetime
from pathlib import Path

from letterboxdpy.movie import Movie


def load_watchlist(path: Path) -> dict:
    """Carrega a watchlist do arquivo JSON."""
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def enrich_movie(slug: str) -> dict | None:
    """
    Busca informações detalhadas de um filme pelo slug.

    Args:
        slug: Slug do filme no Letterboxd (ex: "v-for-vendetta")

    Returns:
        Dicionário com todos os dados úteis ou None se falhar
    """
    try:
        movie = Movie(slug)
        
        # Extrai gêneros como lista de strings
        genres = []
        if hasattr(movie, 'genres') and movie.genres:
            genres = [g.get('name', g) if isinstance(g, dict) else str(g) for g in movie.genres]
        
        # Extrai diretores como lista de strings
        directors = []
        if hasattr(movie, 'crew') and movie.crew and 'director' in movie.crew:
            directors = [d.get('name', d) if isinstance(d, dict) else str(d) for d in movie.crew['director']]
        
        # Extrai elenco principal (primeiros 5)
        cast = []
        if hasattr(movie, 'cast') and movie.cast:
            cast = [c.get('name', c) if isinstance(c, dict) else str(c) for c in movie.cast[:5]]
        
        # Extrai trailer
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
            "trailer_url": trailer_url
        }
    except Exception as e:
        print(f"  Erro: {e}")
        return None


def enrich_watchlist(watchlist: dict) -> dict:
    """
    Enriquece todos os filmes da watchlist com informações adicionais.

    Args:
        watchlist: Dados da watchlist

    Returns:
        Watchlist enriquecida
    """
    movies = watchlist["movies"]
    total = len(movies)
    
    print(f"Enriquecendo {total} filmes...")
    
    for i, (movie_id, movie) in enumerate(movies.items(), 1):
        slug = movie["slug"]
        # Sanitiza o nome para evitar erros de encoding no Windows
        safe_name = movie['name'].encode('ascii', 'replace').decode('ascii')
        print(f"[{i}/{total}] {safe_name}...", end=" ")
        
        extra = enrich_movie(slug)
        if extra:
            movie.update(extra)
            print("OK")
        else:
            print("FALHOU")
        
        # Delay para não sobrecarregar o servidor
        if i < total:
            time.sleep(0.3)
    
    watchlist["enriched_at"] = datetime.now().isoformat()
    return watchlist


def save_watchlist(data: dict, path: Path) -> None:
    """Salva a watchlist enriquecida."""
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"\nWatchlist enriquecida salva em: {path}")


def main() -> None:
    data_dir = Path(__file__).parent.parent / "data"
    input_path = data_dir / "watchlist.json"
    output_path = data_dir / "watchlist_enriched.json"
    
    if not input_path.exists():
        print("Erro: watchlist.json não encontrado.")
        print("Execute primeiro: py -3.14 src/fetch_watchlist.py <username>")
        return
    
    watchlist = load_watchlist(input_path)
    print(f"Watchlist de '{watchlist['username']}' com {watchlist['count']} filmes\n")
    
    enriched = enrich_watchlist(watchlist)
    save_watchlist(enriched, output_path)
    
    # Mostra exemplo
    print("\nExemplo de filme enriquecido:")
    first_movie = next(iter(enriched["movies"].values()))
    print(f"  Nome: {first_movie['name']}")
    print(f"  Poster: {first_movie.get('poster', 'N/A')}")
    print(f"  Rating: {first_movie.get('rating', 'N/A')}")


if __name__ == "__main__":
    main()
