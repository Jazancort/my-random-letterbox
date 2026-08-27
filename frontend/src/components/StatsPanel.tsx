import { useEffect, useState } from 'react'
import type { Stats } from '@/types/movie'
import { fetchStats } from '@/services/api'

export function StatsPanel() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  async function loadStats() {
    try {
      const data = await fetchStats()
      setStats(data)
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-20 bg-[var(--surface-1)] rounded-lg" />
        <div className="h-32 bg-[var(--surface-1)] rounded-lg" />
      </div>
    )
  }

  if (!stats) return null

  const progressPercent = stats.total > 0
    ? Math.round((stats.watched / stats.total) * 100)
    : 0

  const topGenres = Object.entries(stats.genres).slice(0, 5)
  const topDirectors = Object.entries(stats.directors).slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Progresso geral */}
      <div className="p-4 rounded-lg bg-[var(--surface-1)]">
        <div className="flex justify-between items-end mb-2">
          <div>
            <p className="text-3xl font-bold tabular-nums">
              {stats.watched}
              <span className="text-lg text-[var(--text-muted)] font-normal">
                /{stats.total}
              </span>
            </p>
            <p className="text-sm text-[var(--text-muted)]">filmes assistidos</p>
          </div>
          <p className="text-2xl font-bold text-[var(--accent)] tabular-nums">
            {progressPercent}%
          </p>
        </div>
        
        {/* Barra de progresso */}
        <div className="h-2 bg-[var(--surface-2)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        
        <p className="text-sm text-[var(--text-muted)] mt-2">
          {stats.unwatched} na fila
        </p>
      </div>

      {/* Tempo total */}
      {stats.total_runtime > 0 && (
        <div className="p-4 rounded-lg bg-[var(--surface-1)]">
          <p className="text-sm text-[var(--text-muted)] mb-1">Tempo total na fila</p>
          <p className="text-2xl font-bold tabular-nums">
            {Math.floor(stats.total_runtime / 60)}h {stats.total_runtime % 60}min
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            ~{Math.ceil(stats.total_runtime / 60 / 24)} dias de filme
          </p>
        </div>
      )}

      {/* Nota média */}
      {stats.average_rating > 0 && (
        <div className="p-4 rounded-lg bg-[var(--surface-1)]">
          <p className="text-sm text-[var(--text-muted)] mb-1">Nota média</p>
          <p className="text-2xl font-bold text-[var(--accent)]">
            ★ {stats.average_rating.toFixed(2)}
          </p>
        </div>
      )}

      {/* Top gêneros */}
      {topGenres.length > 0 && (
        <div className="p-4 rounded-lg bg-[var(--surface-1)]">
          <p className="text-sm text-[var(--text-muted)] mb-3">Top gêneros</p>
          <div className="space-y-2">
            {topGenres.map(([genre, count]) => (
              <div key={genre} className="flex justify-between items-center">
                <span className="text-sm">{genre}</span>
                <span className="text-sm text-[var(--text-muted)] tabular-nums">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top diretores */}
      {topDirectors.length > 0 && (
        <div className="p-4 rounded-lg bg-[var(--surface-1)]">
          <p className="text-sm text-[var(--text-muted)] mb-3">Top diretores</p>
          <div className="space-y-2">
            {topDirectors.map(([director, count]) => (
              <div key={director} className="flex justify-between items-center">
                <span className="text-sm truncate mr-2">{director}</span>
                <span className="text-sm text-[var(--text-muted)] tabular-nums">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
