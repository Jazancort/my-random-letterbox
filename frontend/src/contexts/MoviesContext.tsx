import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react'
import { toast } from 'sonner'
import type { Movie } from '@/types/movie'
import { fetchMovies, markWatched as apiMarkWatched, markUnwatched as apiMarkUnwatched } from '@/services/api'

interface MoviesContextType {
  movies: Movie[]
  isLoading: boolean
  unwatchedMovies: Movie[]
  watchedMovies: Movie[]
  loadMovies: () => Promise<void>
  markWatched: (id: string | number) => Promise<void>
  markUnwatched: (id: string | number) => Promise<void>
}

const MoviesContext = createContext<MoviesContextType | null>(null)

export function MoviesProvider({ children }: { children: ReactNode }) {
  const [movies, setMovies] = useState<Movie[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadMovies = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await fetchMovies()
      setMovies(data)
    } catch (err) {
      console.error('Failed to load movies:', err)
      toast.error('Erro ao carregar filmes')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMovies()
  }, [loadMovies])

  const unwatchedMovies = useMemo(() => movies.filter((m) => !m.watched), [movies])
  const watchedMovies = useMemo(() => movies.filter((m) => m.watched), [movies])

  const markWatched = useCallback(async (id: string | number) => {
    const movie = movies.find(m => m.id === id)

    // Update otimista — sem reload completo
    setMovies(prev => prev.map(m => m.id === id ? { ...m, watched: true } : m))

    try {
      await apiMarkWatched(id)
      toast.success('Filme marcado como assistido', {
        description: movie?.name,
        action: {
          label: 'Desfazer',
          onClick: async () => {
            setMovies(prev => prev.map(m => m.id === id ? { ...m, watched: false } : m))
            await apiMarkUnwatched(id)
          }
        }
      })
    } catch (err) {
      // Reverte em caso de erro
      setMovies(prev => prev.map(m => m.id === id ? { ...m, watched: false } : m))
      toast.error('Erro ao marcar filme')
      throw err
    }
  }, [movies])

  const markUnwatched = useCallback(async (id: string | number) => {
    const movie = movies.find(m => m.id === id)

    // Update otimista
    setMovies(prev => prev.map(m => m.id === id ? { ...m, watched: false } : m))

    try {
      await apiMarkUnwatched(id)
      toast.success('Filme voltou para a fila', { description: movie?.name })
    } catch (err) {
      setMovies(prev => prev.map(m => m.id === id ? { ...m, watched: true } : m))
      toast.error('Erro ao desmarcar filme')
      throw err
    }
  }, [movies])

  return (
    <MoviesContext.Provider value={{
      movies,
      isLoading,
      unwatchedMovies,
      watchedMovies,
      loadMovies,
      markWatched,
      markUnwatched,
    }}>
      {children}
    </MoviesContext.Provider>
  )
}

export function useMovies() {
  const context = useContext(MoviesContext)
  if (!context) {
    throw new Error('useMovies must be used within a MoviesProvider')
  }
  return context
}
