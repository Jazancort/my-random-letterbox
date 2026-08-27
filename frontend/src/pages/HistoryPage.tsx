import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CheckCircleIcon, ClockIcon, FilterIcon } from 'lucide-react'
import { api } from '@/services/api'
import { Badge } from '@/components/ui/badge'

interface PickHistory {
  id: number
  picked_at: string
  filters: { genre?: string; max_runtime?: number; min_rating?: number } | null
  movie_id: string
  name: string
  year: number | null
  poster: string | null
  rating: number | null
  watched: boolean
}

export function HistoryPage() {
  const navigate = useNavigate()
  const [history, setHistory] = useState<PickHistory[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchHistory() {
      try {
        const data = await api.getHistory()
        setHistory(data)
      } catch (error) {
        console.error('Erro ao carregar histórico:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchHistory()
  }, [])

  function formatDate(dateStr: string) {
    try {
      const date = new Date(dateStr)
      return formatDistanceToNow(date, { addSuffix: true, locale: ptBR })
    } catch {
      return dateStr
    }
  }

  function formatFilters(filters: PickHistory['filters']) {
    if (!filters) return null
    const parts: string[] = []
    if (filters.genre) parts.push(filters.genre)
    if (filters.max_runtime) parts.push(`≤${filters.max_runtime}min`)
    if (filters.min_rating) parts.push(`★≥${filters.min_rating}`)
    return parts.length > 0 ? parts : null
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Histórico de Sorteios</h1>
          <p className="page-subtitle">
            {history.length} sorteios realizados
          </p>
        </div>
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-20 rounded-lg bg-[var(--muted)] skeleton-shimmer" />
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">🎲</span>
          <p className="empty-state-text">
            Nenhum sorteio ainda. Vá para a página inicial e sorteie seu primeiro filme!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((pick, i) => {
            const filterTags = formatFilters(pick.filters)
            return (
              <article
                key={pick.id}
                onClick={() => navigate(`/?movie=${pick.movie_id}`)}
                className="flex items-center gap-4 p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer transition-all hover:shadow-md"
                style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
              >
                {/* Poster */}
                <div className="flex-shrink-0 w-12 h-18 rounded-lg overflow-hidden bg-[var(--muted)]">
                  {pick.poster ? (
                    <img
                      src={pick.poster}
                      alt={pick.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xl">
                      🎬
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-[var(--foreground)] truncate">
                      {pick.name}
                    </h3>
                    {pick.watched && (
                      <CheckCircleIcon className="size-4 text-green-500 flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)] mt-0.5">
                    {pick.year && <span>{pick.year}</span>}
                    {pick.rating && (
                      <span className="flex items-center gap-1">
                        <span className="text-[var(--primary)]">★</span>
                        {pick.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  {filterTags && (
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <FilterIcon className="size-3 text-[var(--muted-foreground)]" />
                      {filterTags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs px-1.5 py-0">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Date */}
                <div className="flex-shrink-0 flex items-center gap-1.5 text-sm text-[var(--muted-foreground)]">
                  <ClockIcon className="size-4" />
                  <span className="hidden sm:inline">{formatDate(pick.picked_at)}</span>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
