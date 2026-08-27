# Letterboxd Watchlist Randomizer

Sorteie filmes da sua watchlist do Letterboxd e acompanhe o que já assistiu.

## Funcionalidades

- 🎲 **Sortear** um filme aleatório da sua watchlist
- ✓ **Marcar como assistido** para remover do sorteio
- 📊 **Filtros** por gênero, duração e nota
- 📋 **Visualizar** lista completa e histórico de assistidos

## Requisitos

- Node.js 22.12+ (ou 24.x)
- Python 3.10+

## Instalação

### 1. Backend (Python)

```bash
# Instalar dependências
uv pip install --system fastapi uvicorn letterboxdpy

# Ou com pip
pip install fastapi uvicorn letterboxdpy
```

### 2. Frontend (Node.js)

```bash
cd frontend
npm install
```

## Uso

### 1. Iniciar o backend

```bash
py -3.14 -m uvicorn backend.main:app --reload
```

O backend roda em http://localhost:8000

### 2. Iniciar o frontend

```bash
cd frontend
npm run dev
```

O frontend roda em http://localhost:5173

### 3. Sincronizar sua watchlist

Acesse http://localhost:5173 e use a API para sincronizar:

```bash
curl -X POST http://localhost:8000/api/sync/SEU_USERNAME
```

Ou aguarde a implementação da UI de sync.

## Estrutura do Projeto

```
.
├── backend/
│   ├── main.py              # API FastAPI
│   ├── database.py          # SQLite
│   └── letterboxd_service.py
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── services/        # API client
│   │   └── types/           # TypeScript types
│   └── package.json
├── data/
│   └── movies.db            # SQLite database
└── docs/
    ├── PLAN.md              # Planejamento completo
    └── BATCHES.md           # Divisão em batches
```

## API Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | /api/movies | Lista todos os filmes |
| GET | /api/movies/random | Sorteia um filme |
| POST | /api/movies/{id}/watched | Marca como assistido |
| POST | /api/movies/{id}/unwatched | Desmarca |
| POST | /api/sync/{username} | Sincroniza watchlist |
| GET | /api/stats | Estatísticas |

## Limitações

- Requer watchlist pública no Letterboxd
- A sincronização inicial pode demorar (~1-2 min para 200 filmes)
- letterboxdpy faz web scraping, pode quebrar se o Letterboxd mudar
