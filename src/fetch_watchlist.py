"""
Extrai a watchlist de um usuário do Letterboxd.

Uso:
    uv run python src/fetch_watchlist.py <username>

Exemplo:
    uv run python src/fetch_watchlist.py nmcassa
"""

import json
import sys
from datetime import datetime
from pathlib import Path

from letterboxdpy.watchlist import Watchlist


def fetch_watchlist(username: str) -> dict:
    """
    Busca a watchlist de um usuário do Letterboxd.

    Args:
        username: Nome de usuário no Letterboxd

    Returns:
        Dicionário com os dados da watchlist

    Raises:
        Exception: Se o usuário não existir ou a watchlist não for pública
    """
    print(f"Buscando watchlist de '{username}'...")
    
    watchlist = Watchlist(username)
    _ = watchlist.movies  # Força o carregamento (lazy loading)
    
    return {
        "username": watchlist.username,
        "url": watchlist.url,
        "count": watchlist.count,
        "fetched_at": datetime.now().isoformat(),
        "movies": watchlist.movies
    }


def save_watchlist(data: dict, output_path: Path) -> None:
    """
    Salva a watchlist em um arquivo JSON.

    Args:
        data: Dados da watchlist
        output_path: Caminho do arquivo de saída
    """
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print(f"Watchlist salva em: {output_path}")


def main() -> None:
    if len(sys.argv) < 2:
        print("Uso: uv run python src/fetch_watchlist.py <username>")
        print("Exemplo: uv run python src/fetch_watchlist.py nmcassa")
        sys.exit(1)
    
    username = sys.argv[1]
    
    try:
        data = fetch_watchlist(username)
        
        output_path = Path(__file__).parent.parent / "data" / "watchlist.json"
        save_watchlist(data, output_path)
        
        print(f"\nTotal de filmes na watchlist: {data['count']}")
        
        if data["movies"]:
            print("\nPrimeiros 5 filmes:")
            for i, (movie_id, movie) in enumerate(data["movies"].items()):
                if i >= 5:
                    break
                print(f"  - {movie['name']} ({movie['year']})")
    
    except Exception as e:
        print(f"Erro ao buscar watchlist: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
