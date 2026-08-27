"""
Importa watchlist_enriched.json para o banco SQLite.
Útil para pular o sync inicial se já tem os dados.

Uso:
    py -3.14 scripts/import_json.py
"""

import json
import sys
from pathlib import Path

# Adiciona o diretório raiz ao path para importar backend
sys.path.insert(0, str(Path(__file__).parent.parent))

from backend.database import upsert_movie, get_all_movies


def main():
    data_dir = Path(__file__).parent.parent / "data"
    json_path = data_dir / "watchlist_enriched.json"
    
    if not json_path.exists():
        # Tenta o JSON básico
        json_path = data_dir / "watchlist.json"
        if not json_path.exists():
            print("Nenhum arquivo JSON encontrado em data/")
            return
    
    print(f"Importando de {json_path.name}...")
    
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    
    movies = data.get("movies", {})
    total = len(movies)
    
    print(f"Importando {total} filmes...")
    
    for i, (movie_id, movie) in enumerate(movies.items(), 1):
        # Garante que o ID está no objeto
        movie["id"] = movie_id
        upsert_movie(movie)
        
        if i % 50 == 0:
            print(f"  {i}/{total}...")
    
    print(f"\nImportação concluída!")
    
    # Verifica
    all_movies = get_all_movies()
    print(f"Total no banco: {len(all_movies)} filmes")


if __name__ == "__main__":
    main()
