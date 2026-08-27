import { useState, useMemo } from 'react'
import { useMovies } from '@/contexts/MoviesContext'
import { PickedMovie } from '@/components/PickedMovie'
import { FilterPanel, type Filters } from '@/components/FilterPanel'
import { Button } from '@/components/ui/button'
import { fetchRandomMovie } from '@/services/api'
import { Dices } from 'lucide-react'
import type { Movie } from '@/types/movie'

export function PickPage() {
  const { unwatchedMovies, markWatched } = useMovies()
  const [pickedMovie, setPickedMovie] = useState<Movie | null>(null)
  const [isPicking, setIsPicking] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  const [animationMovies, setAnimationMovies] = useState<Movie[]>([])
  const [finalMovie, setFinalMovie] = useState<Movie | null>(null)
  const [filters, setFilters] = useState<Filters>({})

  const filteredCount = useMemo(() => {
    return unwatchedMovies.filter((m) => {
      if (filters.genres && filters.genres.length > 0) {
        if (!m.genres?.some((g) => filters.genres!.includes(g))) return false
      }
      if (filters.directors && filters.directors.length > 0) {
        if (!m.directors?.some((d) => filters.directors!.includes(d))) return false
      }
      if (filters.minYear && m.year && m.year < filters.minYear) return false
      if (filters.maxYear && m.year && m.year > filters.maxYear) return false
      if (filters.maxRuntime && m.runtime && m.runtime > filters.maxRuntime) return false
      if (filters.minRating && m.rating && m.rating < filters.minRating) return false
      return true
    }).length
  }, [unwatchedMovies, filters])

  const hasFilters = (filters.genres && filters.genres.length > 0) || 
                     (filters.directors && filters.directors.length > 0) ||
                     filters.minYear || filters.maxYear ||
                     filters.maxRuntime || filters.minRating

  async function handlePick() {
    setIsPicking(true)
    setIsAnimating(true)
    setFinalMovie(null)
    
    try {
      const movie = await fetchRandomMovie(filters)
      
      // Monta a lista de animação com filmes aleatórios + o sorteado no final
      const shuffled = [...unwatchedMovies]
        .filter(m => m.id !== movie.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 7)
      
      // O filme sorteado vai no final da animação
      setAnimationMovies([...shuffled, movie])
      setFinalMovie(movie)
      
      setTimeout(() => {
        setIsAnimating(false)
        setPickedMovie(movie)
        setIsPicking(false)
      }, 1500)
    } catch (err) {
      console.error(err)
      setIsAnimating(false)
      setIsPicking(false)
    }
  }

  async function handleMarkWatched() {
    if (!pickedMovie) return
    await markWatched(pickedMovie.id)
    setPickedMovie(null)
  }

  // Estado inicial
  if (!pickedMovie && !isAnimating) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="text-center max-w-lg">
          {/* Hero */}
          <div className="mb-6 sm:mb-8">
            <div className="w-16 h-16 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-400/20 to-orange-500/20 flex items-center justify-center">
              <span className="text-3xl sm:text-5xl">🎲</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight mb-2 sm:mb-3 text-[var(--foreground)]">
              O que assistir?
            </h1>
            <p className="text-sm sm:text-lg text-[var(--muted-foreground)]">
              {hasFilters
                ? `${filteredCount} filmes com os filtros atuais`
                : `${unwatchedMovies.length} filmes esperando por você`
              }
            </p>
          </div>

          {/* Filtros */}
          <div className="flex justify-center gap-2 mb-6 sm:mb-8">
            <FilterPanel onApply={setFilters} onClear={() => setFilters({})} />
          </div>

          {/* Botão de sorteio */}
          <Button
            size="lg"
            onClick={handlePick}
            disabled={isPicking || filteredCount === 0}
            className="h-12 sm:h-14 px-6 sm:px-8 text-sm sm:text-base gap-2"
          >
            <Dices className="size-4 sm:size-5" />
            {isPicking ? 'Sorteando...' : 'Sortear filme'}
          </Button>

          {hasFilters && filteredCount === 0 && (
            <p className="text-sm text-red-400 mt-4 sm:mt-6">
              Nenhum filme corresponde aos filtros
            </p>
          )}
        </div>

        {/* Preview dos filmes na fila - apenas desktop */}
        {unwatchedMovies.length > 0 && !hasFilters && (
          <div className="hidden sm:block absolute bottom-12 left-1/2 -translate-x-1/2">
            <p className="text-xs text-[var(--muted-foreground)] text-center mb-4 uppercase tracking-wider">
              Na sua fila
            </p>
            <div className="flex gap-2">
              {unwatchedMovies.slice(0, 7).map((movie, i) => (
                <div
                  key={movie.id}
                  className="w-10 h-14 rounded-md overflow-hidden bg-[var(--muted)] ring-1 ring-white/5 transition-all duration-300 hover:scale-110 hover:ring-amber-500/50"
                  style={{ 
                    opacity: 1 - (i * 0.1),
                    transform: `translateY(${i * 2}px)`
                  }}
                >
                  {movie.poster && (
                    <img
                      src={movie.poster}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  )}
                </div>
              ))}
              {unwatchedMovies.length > 7 && (
                <div className="w-10 h-14 rounded-md bg-[var(--muted)] flex items-center justify-center ring-1 ring-white/5">
                  <span className="text-xs text-[var(--muted-foreground)]">
                    +{unwatchedMovies.length - 7}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  // Animação de sorteio
  if (isAnimating && finalMovie) {
    // Criar lista de animação: vários filmes aleatórios + o final
    const displayMovies = [...animationMovies]
    // O filme sorteado já está no final de animationMovies
    const targetIndex = displayMovies.length - 1
    // Altura do item: mobile 200px, desktop vai ser calculado via CSS
    // Vamos usar uma abordagem com transform que funciona em ambos
    
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="relative">
          {/* Mobile: 144x200, Desktop: 224x320 */}
          <div className="w-36 h-[200px] sm:w-56 sm:h-80 overflow-hidden rounded-xl ring-1 ring-white/10 shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-b from-[var(--background)] via-transparent to-[var(--background)] z-10 pointer-events-none" />
            <div 
              className="flex flex-col slot-reel"
              style={{ 
                '--slot-end-mobile': `${-targetIndex * 200}px`,
                '--slot-end-desktop': `${-targetIndex * 320}px`,
              } as React.CSSProperties}
            >
              {displayMovies.map((movie, i) => (
                <div key={`${movie.id}-${i}`} className="w-36 h-[200px] sm:w-56 sm:h-80 flex-shrink-0">
                  {movie.poster ? (
                    <img src={movie.poster} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-[var(--muted)] flex items-center justify-center text-4xl">
                      🎬
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <p className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-base font-medium text-[var(--muted-foreground)] whitespace-nowrap">
            Sorteando…
          </p>
        </div>
      </div>
    )
  }

  // Filme sorteado
  if (pickedMovie) {
    return (
      <div className="p-4 sm:p-6 md:p-8 lg:p-12">
        <PickedMovie
          movie={pickedMovie}
          onMarkWatched={handleMarkWatched}
          onPickAnother={handlePick}
          onCancel={() => setPickedMovie(null)}
        />
      </div>
    )
  }

  // Fallback (não deveria chegar aqui)
  return null
}
