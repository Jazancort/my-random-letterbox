# Letterboxd Watchlist Randomizer

## Visão Geral

Aplicação web para gerenciar e sortear filmes da watchlist do Letterboxd. O usuário importa sua watchlist, pode sortear um filme aleatório, marcar como assistido, e manter histórico do que já viu.

## Funcionalidades

### Core

1. **Importar Watchlist**
   - Sincronizar com Letterboxd pelo username
   - Atualizar watchlist (adicionar novos, manter status dos existentes)

2. **Sortear Filme**
   - Botão "Sortear" seleciona aleatoriamente da lista de não-assistidos
   - Animação de roleta/cards passando (opcional)
   - Exibe poster, nome, ano, nota, duração, gêneros, sinopse

3. **Marcar como Assistido**
   - Remove do pool de sorteio
   - Registra data em que foi marcado
   - Permite adicionar nota pessoal (opcional)

4. **Visualizar Listas**
   - **Para Assistir**: grid com todos os filmes ainda não assistidos
   - **Já Assistidos**: histórico com data de quando marcou

5. **Filtros no Sorteio**
   - Por gênero (só terror, só drama, etc.)
   - Por duração (< 90min, 90-120min, > 120min)
   - Por nota mínima (> 3.5, > 4.0)
   - Por década (80s, 90s, 2000s, 2010s, 2020s)

### Extras (nice to have)

6. **Estatísticas**
   - Total na watchlist vs já assistidos
   - Distribuição por gênero
   - Média de duração
   - Diretores mais frequentes

7. **Modo Cinema**
   - Tela cheia com o filme sorteado
   - Poster grande + trailer embed do YouTube

8. **Desfazer**
   - Voltar filme para "não assistido" se marcou errado

## Dados por Filme

```json
{
  "id": "51400",
  "slug": "v-for-vendetta",
  "name": "V for Vendetta",
  "year": 2005,
  "url": "https://letterboxd.com/film/v-for-vendetta/",
  
  "poster": "https://a.ltrbxd.com/resized/film-poster/...",
  "banner": "https://a.ltrbxd.com/resized/sm/upload/...",
  
  "rating": 3.84,
  "runtime": 132,
  "description": "In a world in which Great Britain has become...",
  "tagline": "People should not be afraid of their governments.",
  
  "genres": ["Thriller", "Action", "Science Fiction"],
  "directors": ["James McTeigue"],
  "cast": ["Natalie Portman", "Hugo Weaving", "Stephen Rea"],
  
  "tmdb_id": "752",
  "imdb_id": "tt0434409",
  "trailer_url": "https://www.youtube.com/watch?v=3ge0navn9E0",
  
  "watched": false,
  "watched_at": null,
  "personal_note": null
}
```

## Stack Técnica

### Frontend
- **Vue 3** com Composition API + script setup
- **Vite** para build
- **Pinia** para estado global
- **SCSS** para estilos
- Design responsivo (funciona no celular)

### Backend / Dados
- **SQLite** via IndexedDB (Dexie.js) — banco local no navegador
- Ou: **SQLite** com arquivo local + API Python simples (FastAPI)

### Opção 1: Tudo no Browser (mais simples)
```
Vue App
  └── Dexie.js (IndexedDB)
  └── letterboxdpy via API proxy ou CORS
```

### Opção 2: Com Backend Python (mais robusto)
```
Vue App ←→ FastAPI ←→ SQLite
                  ←→ letterboxdpy
```

**Recomendação:** Opção 2, porque:
- letterboxdpy roda em Python, não no browser
- SQLite é mais fácil de exportar/backup
- Pode rodar local com `uvicorn`

## Estrutura do Projeto

```
letterboxd-randomizer/
├── backend/
│   ├── main.py              # FastAPI app
│   ├── database.py          # SQLite setup
│   ├── models.py            # Schemas
│   ├── services/
│   │   └── letterboxd.py    # Wrapper do letterboxdpy
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MovieCard.vue
│   │   │   ├── MovieGrid.vue
│   │   │   ├── RandomPicker.vue
│   │   │   ├── FilterPanel.vue
│   │   │   └── StatsPanel.vue
│   │   ├── views/
│   │   │   ├── HomeView.vue       # Sorteio
│   │   │   ├── WatchlistView.vue  # Grid não assistidos
│   │   │   ├── WatchedView.vue    # Histórico
│   │   │   └── StatsView.vue      # Estatísticas
│   │   ├── stores/
│   │   │   └── movies.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.vue
│   │   └── main.js
│   ├── index.html
│   └── vite.config.js
│
├── data/
│   └── movies.db            # SQLite database
│
└── README.md
```

## Schema do Banco (SQLite)

```sql
CREATE TABLE movies (
    id TEXT PRIMARY KEY,           -- Letterboxd ID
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
    
    genres TEXT,                   -- JSON array
    directors TEXT,                -- JSON array
    cast TEXT,                     -- JSON array
    
    tmdb_id TEXT,
    imdb_id TEXT,
    trailer_url TEXT,
    
    watched INTEGER DEFAULT 0,     -- 0 = não, 1 = sim
    watched_at TEXT,               -- ISO datetime
    personal_note TEXT,
    
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_watched ON movies(watched);
CREATE INDEX idx_rating ON movies(rating);
CREATE INDEX idx_runtime ON movies(runtime);
CREATE INDEX idx_year ON movies(year);
```

## API Endpoints (FastAPI)

```
GET  /api/movies                  # Lista todos (com filtros)
GET  /api/movies/random           # Sorteia um não-assistido
GET  /api/movies/{id}             # Detalhes de um filme
POST /api/movies/{id}/watched     # Marca como assistido
POST /api/movies/{id}/unwatched   # Desmarca
POST /api/sync                    # Sincroniza com Letterboxd
GET  /api/stats                   # Estatísticas
```

### Filtros em GET /api/movies

```
?watched=false           # Só não assistidos
?genre=Horror            # Por gênero
?min_rating=4.0          # Nota mínima
?max_runtime=120         # Duração máxima
?decade=2020             # Por década
```

## Fluxo do Usuário

```
1. Abre o app
2. Digita username do Letterboxd
3. Clica "Sincronizar"
4. Aguarda importação (progress bar)
5. Vê grid com todos os filmes
6. Clica "Sortear"
7. Vê filme sorteado com detalhes
8. Assiste o filme
9. Volta no app, clica "Marcar como assistido"
10. Filme vai pro histórico
11. Repete do passo 6
```

## Fases de Desenvolvimento

### Fase 1: MVP (1-2 dias)
- [ ] Backend: FastAPI + SQLite
- [ ] Endpoint de sync com Letterboxd
- [ ] Endpoint de listar filmes
- [ ] Endpoint de sortear
- [ ] Endpoint de marcar assistido
- [ ] Frontend: tela única com sorteio + lista

### Fase 2: UI Completa (2-3 dias)
- [ ] Grid de filmes com posters
- [ ] Tela de histórico (assistidos)
- [ ] Filtros no sorteio
- [ ] Design responsivo

### Fase 3: Polish (1-2 dias)
- [ ] Animação de sorteio
- [ ] Estatísticas
- [ ] Modo cinema
- [ ] PWA (instalar no celular)

## Decisões Pendentes

1. **Onde rodar?**
   - Local apenas (localhost)
   - Deploy (Vercel + Railway/Fly.io)

2. **Autenticação?**
   - Não precisa se for só local
   - Se deploy, talvez login simples

3. **Múltiplos usuários?**
   - Só você → hardcode username
   - Múltiplos → campo de input + tabela users

4. **Sincronização automática?**
   - Manual (botão)
   - Automática ao abrir (pode ser lento)

## Próximos Passos

1. Rodar script de enriquecimento para pegar todos os dados dos 217 filmes
2. Criar backend FastAPI com SQLite
3. Criar frontend Vue básico
4. Iterar
