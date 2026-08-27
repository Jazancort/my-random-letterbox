import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMovies } from '@/contexts/MoviesContext'
import { MovieCard } from '@/components/MovieCard'
import { MovieCardSkeleton } from '@/components/MovieCardSkeleton'
import { MovieModal } from '@/components/MovieModal'
import { SearchAndSort, type SortField, type SortOrder } from '@/components/SearchAndSort'
import { ListFiltersPanel, type ListFilters } from '@/components/ListFilters'
import type { Movie } from '@/types/movie'

export function QueuePage() {
  const { unwatchedMovies, isLoading, markWatched } = useMovies()
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const [listFilters, setListFilters] = useState<ListFilters>({})

  // Estado da busca e ordenação (sincronizado com URL)
  const searchTerm = searchParams.get('q') || ''
  const sortField = (searchParams.get('sort') as SortField) || 'name'
  const sortOrder = (searchParams.get('order') as SortOrder) || 'asc'

  function setSearchTerm(value: string) {
    setSearchParams((prev) => {
      if (value) {
        prev.set('q', value)
      } else {
        prev.delete('q')
      }
      return prev
    })
  }

  function setSortParams(field: SortField, order: SortOrder) {
    setSearchParams((prev) => {
      prev.set('sort', field)
      prev.set('order', order)
      return prev
    })
  }

  // Filtra e ordena
  const filteredMovies = useMemo(() => {
    let result = [...unwatchedMovies]

    // Filtro de busca por texto
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      result = result.filter((m) =>
        m.name.toLowerCase().includes(term) ||
        m.directors?.some((d) => d.toLowerCase().includes(term)) ||
        m.cast?.some((c) => c.toLowerCase().includes(term))
      )
    }

    // Filtros avançados
    if (listFilters.genres && listFilters.genres.length > 0) {
      result = result.filter(m => m.genres?.some(g => listFilters.genres!.includes(g)))
    }
    if (listFilters.directors && listFilters.directors.length > 0) {
      result = result.filter(m => m.directors?.some(d => listFilters.directors!.includes(d)))
    }
    if (listFilters.minYear) {
      result = result.filter(m => m.year && m.year >= listFilters.minYear!)
    }
    if (listFilters.maxYear) {
      result = result.filter(m => m.year && m.year <= listFilters.maxYear!)
    }
    if (listFilters.minRating) {
      result = result.filter(m => m.rating && m.rating >= listFilters.minRating!)
    }

    // Ordenação
    result.sort((a, b) => {
      let comparison = 0
      switch (sortField) {
        case 'name':
          comparison = a.name.localeCompare(b.name)
          break
        case 'year':
          comparison = (a.year || 0) - (b.year || 0)
          break
        case 'rating':
          comparison = (a.rating || 0) - (b.rating || 0)
          break
        case 'runtime':
          comparison = (a.runtime || 0) - (b.runtime || 0)
          break
      }
      return sortOrder === 'asc' ? comparison : -comparison
    })

    return result
  }, [unwatchedMovies, searchTerm, sortField, sortOrder, listFilters])

  async function handleMarkWatched() {
    if (!selectedMovie) return
    await markWatched(selectedMovie.id)
    setSelectedMovie(null)
  }

  const hasActiveFilters = (listFilters.genres?.length || 0) > 0 || 
                           (listFilters.directors?.length || 0) > 0 ||
                           listFilters.minYear || listFilters.maxYear || listFilters.minRating

  return (
    <div className="page-container">
      {/* Header */}
      <header className="page-header">
        <div>
          <h1 className="page-title">Para assistir</h1>
          <p className="page-subtitle">
            {hasActiveFilters || searchTerm 
              ? `${filteredMovies.length} de ${unwatchedMovies.length} filmes`
              : `${unwatchedMovies.length} filmes na fila`
            }
          </p>
        </div>
      </header>

      {/* Search, Sort and Filters */}
      {!isLoading && unwatchedMovies.length > 0 && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
          <SearchAndSort
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            sortField={sortField}
            sortOrder={sortOrder}
            onSortChange={setSortParams}
            totalCount={unwatchedMovies.length}
            filteredCount={filteredMovies.length}
          />
          <ListFiltersPanel filters={listFilters} onChange={setListFilters} />
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="movie-grid">
          <MovieCardSkeleton count={18} />
        </div>
      ) : filteredMovies.length === 0 ? (
        <div className="empty-state">
          {searchTerm || hasActiveFilters ? (
            <>
              <span className="empty-state-icon">🔍</span>
              <p className="empty-state-text">
                Nenhum filme encontrado com esses filtros
              </p>
            </>
          ) : (
            <>
              <span className="empty-state-icon">🎉</span>
              <p className="empty-state-text">
                Fila vazia! Hora de adicionar mais filmes no Letterboxd.
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="movie-grid">
          {filteredMovies.map((movie, i) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onClick={() => setSelectedMovie(movie)}
              style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          onMarkWatched={handleMarkWatched}
        />
      )}
    </div>
  )
}
