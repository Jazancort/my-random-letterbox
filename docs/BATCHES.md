# Batches de Desenvolvimento

## ✅ Batches Concluídos

### Batch 1-5: Setup e Integração Base ✅
- Projeto React + Vite + Tailwind
- Backend FastAPI + SQLite
- Importação de 217 filmes do Letterboxd
- API de filmes, sorteio, marcar assistido

### Batch 6: Filtros e Stats ✅
- Filtros por gênero, duração, nota
- Painel de estatísticas
- Animação de sorteio (slot machine)

### Batch 7: Sync e Modal ✅
- Botão de sincronização com Letterboxd
- Modal de detalhes do filme
- Progress modal durante sync

### Batch 8: Rotas e Redesign Visual ✅
- React Router com rotas (`/`, `/queue`, `/watched`, `/stats`)
- Botões voltar/avançar do navegador funcionam
- Redesign visual completo:
  - Cards com hover elegante (scale + shadow + glow)
  - Animação de entrada em cascata (stagger)
  - Modal com backdrop blur e slide-up
  - Tipografia refinada
  - Espaçamento com breathing room
  - Paleta de cores sofisticada
  - Scrollbar customizada
- Contexto global de filmes (`MoviesContext`)
- Estrutura de páginas separadas

---

## 🔄 Próximos Batches

### Batch 9: Sincronização em Segundo Plano ✅
**Concluído**

- [x] Sync roda em background (FastAPI BackgroundTasks)
- [x] Endpoint de status (`GET /api/sync/status`)
- [x] Toast com barra de progresso (sonner)
- [x] Usuário pode navegar enquanto sync roda
- [x] Toast de sucesso quando termina
- [x] Quick sync (um clique se já tem username salvo)
- [x] Botão de configuração separado para trocar username
- [x] Toast ao marcar filme como assistido (com ação de desfazer)
- [x] Toast ao voltar filme para a fila

---

### Batch 10: Dark/Light Mode ✅
**Concluído**

- [x] ThemeContext com suporte a dark/light/system
- [x] Toggle de tema no header (dropdown com 3 opções)
- [x] Persiste preferência no localStorage
- [x] Respeita `prefers-color-scheme` do sistema
- [x] Transição suave entre temas
- [x] Todas as variáveis CSS atualizadas para light mode
- [x] Toasts seguem o tema atual

---

### Batch 11: Busca e Ordenação ✅
**Concluído**

- [x] Input de busca nas páginas de Fila e Vistos
- [x] Busca por nome, diretor e elenco
- [x] Dropdown de ordenação (Nome, Ano, Nota, Duração)
- [x] Toggle de ordem ascendente/descendente
- [x] URL params sincronizados (`/queue?q=batman&sort=rating&order=desc`)
- [x] Contador de resultados filtrados
- [x] Empty state específico para busca sem resultados

---

### Batch 12: Responsividade Mobile ✅
**Concluído**

- [x] Menu mobile (hamburger drawer)
- [x] Grid adaptável (3 colunas tablet, 2 colunas mobile)
- [x] Modal responsivo com bottom sheet no mobile
- [x] Header compacto no mobile
- [x] SearchAndSort empilhado no mobile
- [x] Botões com texto abreviado no mobile
- [x] Poster centralizado no modal mobile
- [x] Touch targets adequados

---

### Batch 13: Performance e PWA ✅
**Concluído**

- [x] LazyImage com IntersectionObserver e shimmer placeholder
- [x] vite-plugin-pwa configurado
- [x] Manifest com nome, cores e ícones
- [x] Service worker com cache de imagens Letterboxd (30 dias)
- [x] Cache de API com NetworkFirst (movies 1h, stats 5min)
- [x] MovieCardSkeleton com shimmer animation
- [x] Build verificado: sw.js, manifest.webmanifest gerados

---

### Batch 14: Features Extras ✅
**Concluído**

- [x] Histórico de sorteios (tabela pick_history, endpoint GET /api/history)
- [x] Página de histórico (/history) com lista de sorteios
- [x] Compartilhar filme (Web Share API com fallback para clipboard)
- [x] Export CSV (GET /api/export/csv)
- [x] Botão de export na página de Stats
- [x] Filtro de múltiplos gêneros no sorteio (seleção com checkboxes, OR logic)
- [x] Endpoint GET /api/genres com contagem de filmes por gênero

---

## 📊 Status Atual

| Feature | Status |
|---------|--------|
| Sorteio aleatório | ✅ |
| Filtros (gênero, duração, nota) | ✅ |
| Marcar assistido | ✅ |
| Grid de filmes | ✅ |
| Modal de detalhes | ✅ |
| Sincronização (bloqueante) | ✅ |
| Estatísticas | ✅ |
| Animação de sorteio | ✅ |
| Rotas com React Router | ✅ |
| Visual redesenhado | ✅ |
| Hover animations | ✅ |
| Sync em segundo plano | ✅ |
| Toasts com feedback | ✅ |
| Dark/Light mode | ✅ |
| Busca por nome | ✅ |
| Ordenação | ✅ |
| Mobile responsivo | ✅ |
| PWA/Offline | ✅ |
| Histórico de sorteios | ✅ |
| Export CSV | ✅ |
| Compartilhar | ✅ |
| Filtro múltiplos gêneros | ✅ |

---

## 🚀 Como rodar

```bash
# Opção 1: Script automático
start.bat

# Opção 2: Manual
py -3.14 -m uvicorn backend.main:app --reload  # Terminal 1
cd frontend && npm run dev                      # Terminal 2
```

Acesse http://localhost:5173
