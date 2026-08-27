import type { Movie, Stats } from '@/types/movie'

const API_BASE = '/api'

export async function fetchMovies(watched?: boolean): Promise<Movie[]> {
  const params = new URLSearchParams()
  if (watched !== undefined) {
    params.set('watched', String(watched))
  }
  const res = await fetch(`${API_BASE}/movies?${params}`)
  if (!res.ok) throw new Error('Falha ao buscar filmes')
  return res.json()
}

export async function fetchRandomMovie(filters?: {
  genres?: string[]
  directors?: string[]
  minYear?: number
  maxYear?: number
  maxRuntime?: number
  minRating?: number
}): Promise<Movie> {
  const params = new URLSearchParams()
  if (filters?.genres && filters.genres.length > 0) {
    params.set('genres', filters.genres.join(','))
  }
  if (filters?.directors && filters.directors.length > 0) {
    params.set('directors', filters.directors.join(','))
  }
  if (filters?.minYear) params.set('min_year', String(filters.minYear))
  if (filters?.maxYear) params.set('max_year', String(filters.maxYear))
  if (filters?.maxRuntime) params.set('max_runtime', String(filters.maxRuntime))
  if (filters?.minRating) params.set('min_rating', String(filters.minRating))

  const res = await fetch(`${API_BASE}/movies/random?${params}`)
  if (!res.ok) throw new Error('Falha ao sortear filme')
  return res.json()
}

export interface Genre {
  name: string
  count: number
}

export interface Director {
  name: string
  count: number
}

export interface YearRange {
  min: number
  max: number
}

export async function fetchGenres(): Promise<Genre[]> {
  const res = await fetch(`${API_BASE}/genres`)
  if (!res.ok) throw new Error('Falha ao buscar gêneros')
  return res.json()
}

export async function fetchDirectors(): Promise<Director[]> {
  const res = await fetch(`${API_BASE}/directors`)
  if (!res.ok) throw new Error('Falha ao buscar diretores')
  return res.json()
}

export async function fetchYearRange(): Promise<YearRange> {
  const res = await fetch(`${API_BASE}/years`)
  if (!res.ok) throw new Error('Falha ao buscar anos')
  return res.json()
}

export async function markWatched(id: string | number, note?: string): Promise<Movie> {
  const res = await fetch(`${API_BASE}/movies/${id}/watched`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ note }),
  })
  if (!res.ok) throw new Error('Falha ao marcar como assistido')
  return res.json()
}

export async function markUnwatched(id: string | number): Promise<Movie> {
  const res = await fetch(`${API_BASE}/movies/${id}/unwatched`, {
    method: 'POST',
  })
  if (!res.ok) throw new Error('Falha ao desmarcar')
  return res.json()
}

export async function syncWatchlist(username: string): Promise<{ count: number }> {
  const res = await fetch(`${API_BASE}/sync/${username}`, {
    method: 'POST',
  })
  if (!res.ok) throw new Error('Falha ao sincronizar')
  return res.json()
}

export async function fetchStats(): Promise<Stats> {
  const res = await fetch(`${API_BASE}/stats`)
  if (!res.ok) throw new Error('Falha ao buscar estatísticas')
  return res.json()
}

export interface PickHistory {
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

export async function fetchHistory(limit = 50): Promise<PickHistory[]> {
  const res = await fetch(`${API_BASE}/history?limit=${limit}`)
  if (!res.ok) throw new Error('Falha ao buscar histórico')
  return res.json()
}

export function getExportCsvUrl(): string {
  return `${API_BASE}/export/csv`
}

// Namespace para facilitar imports
export const api = {
  getMovies: fetchMovies,
  getRandomMovie: fetchRandomMovie,
  getGenres: fetchGenres,
  getDirectors: fetchDirectors,
  getYearRange: fetchYearRange,
  markWatched,
  markUnwatched,
  syncWatchlist,
  getStats: fetchStats,
  getHistory: fetchHistory,
  getExportCsvUrl,
}
