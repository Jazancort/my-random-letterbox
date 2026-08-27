"""
API FastAPI para o Watchlist Randomizer.
"""

import os
from pathlib import Path

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

from backend import database
from backend import letterboxd_service

app = FastAPI(title="Watchlist Randomizer API")

# Em produção (Railway) aceita qualquer origem — URL é gerada pelo Railway
IS_PRODUCTION = bool(os.getenv("RAILWAY_ENVIRONMENT"))
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if IS_PRODUCTION else CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class WatchedRequest(BaseModel):
    note: str | None = None


# Estado de sincronização em memória (simples para uso local)
sync_status = {
    "in_progress": False,
    "current": 0,
    "total": 0,
    "current_movie": "",
}


@app.get("/api/movies")
def list_movies(watched: bool | None = None):
    """Lista todos os filmes, opcionalmente filtrados."""
    return database.get_all_movies(watched)


@app.get("/api/movies/random")
def random_movie(
    genre: str | None = None,
    genres: str | None = None,  # múltiplos gêneros separados por vírgula
    directors: str | None = None,  # múltiplos diretores separados por vírgula
    min_year: int | None = None,
    max_year: int | None = None,
    max_runtime: int | None = None,
    min_rating: float | None = None,
    save_history: bool = True,
):
    """Sorteia um filme não assistido e opcionalmente salva no histórico."""
    # Suporta tanto 'genre' (único) quanto 'genres' (múltiplos)
    genre_list = None
    if genres:
        genre_list = [g.strip() for g in genres.split(",") if g.strip()]
    elif genre:
        genre_list = [genre]
    
    # Diretores
    director_list = None
    if directors:
        director_list = [d.strip() for d in directors.split(",") if d.strip()]
    
    movie = database.get_random_movie_multi_genres(
        genre_list, director_list, min_year, max_year, max_runtime, min_rating
    )
    if not movie:
        raise HTTPException(status_code=404, detail="Nenhum filme disponível com esses filtros")
    
    # Salva no histórico
    if save_history:
        filters = {}
        if genre_list:
            filters["genres"] = genre_list
        if director_list:
            filters["directors"] = director_list
        if min_year:
            filters["min_year"] = min_year
        if max_year:
            filters["max_year"] = max_year
        if max_runtime:
            filters["max_runtime"] = max_runtime
        if min_rating:
            filters["min_rating"] = min_rating
        database.add_pick_history(movie["id"], filters if filters else None)
    
    return movie


@app.get("/api/movies/{movie_id}")
def get_movie(movie_id: str):
    """Retorna um filme pelo ID."""
    movie = database.get_movie_by_id(movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail="Filme não encontrado")
    return movie


@app.post("/api/movies/{movie_id}/watched")
def mark_movie_watched(movie_id: str, request: WatchedRequest | None = None):
    """Marca um filme como assistido."""
    note = request.note if request else None
    movie = database.mark_watched(movie_id, note)
    if not movie:
        raise HTTPException(status_code=404, detail="Filme não encontrado")
    return movie


@app.post("/api/movies/{movie_id}/unwatched")
def mark_movie_unwatched(movie_id: str):
    """Remove a marcação de assistido."""
    movie = database.mark_unwatched(movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail="Filme não encontrado")
    return movie


@app.post("/api/sync/{username}")
def sync_watchlist(username: str, background_tasks: BackgroundTasks):
    """
    Inicia sincronização da watchlist em background.
    Para uso local, também pode rodar sync síncrono (mais lento).
    """
    global sync_status
    
    if sync_status["in_progress"]:
        raise HTTPException(status_code=409, detail="Sincronização já em andamento")
    
    def run_sync():
        global sync_status
        sync_status["in_progress"] = True
        sync_status["current"] = 0
        sync_status["total"] = 0
        sync_status["current_movie"] = "Buscando watchlist..."
        
        def on_progress(current: int, total: int, movie_name: str):
            sync_status["current"] = current
            sync_status["total"] = total
            sync_status["current_movie"] = movie_name
        
        try:
            letterboxd_service.sync_watchlist_full(username, on_progress)
        finally:
            sync_status["in_progress"] = False
            sync_status["current_movie"] = ""
    
    background_tasks.add_task(run_sync)
    return {"message": "Sincronização iniciada", "username": username}


@app.get("/api/sync/status")
def get_sync_status():
    """Retorna o status da sincronização em andamento."""
    return sync_status


@app.get("/api/stats")
def get_stats():
    """Retorna estatísticas da coleção."""
    return database.get_stats()


@app.get("/api/genres")
def get_genres():
    """Retorna todos os gêneros disponíveis com contagem."""
    return database.get_all_genres()


@app.get("/api/directors")
def get_directors():
    """Retorna todos os diretores disponíveis com contagem."""
    return database.get_all_directors()


@app.get("/api/years")
def get_years():
    """Retorna o range de anos disponíveis."""
    return database.get_year_range()


@app.get("/api/history")
def get_history(limit: int = 50):
    """Retorna o histórico de sorteios."""
    return database.get_pick_history(limit)


@app.get("/api/export/csv")
def export_csv():
    """Exporta todos os filmes como CSV."""
    from fastapi.responses import Response
    
    csv_content = database.export_movies_csv()
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=watchlist.csv"}
    )


# Serve o frontend buildado em produção
FRONTEND_DIST = Path(__file__).parent.parent / "frontend" / "dist"
if FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}")
    def serve_frontend(full_path: str):
        """Serve o frontend React para qualquer rota não capturada pela API."""
        file_path = FRONTEND_DIST / full_path
        if file_path.exists() and file_path.is_file():
            return FileResponse(file_path)
        return FileResponse(FRONTEND_DIST / "index.html")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
