import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { XIcon, FilterIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
import { api, type Genre, type Director } from '@/services/api'

export interface ListFilters {
  genres?: string[]
  directors?: string[]
  minYear?: number
  maxYear?: number
  minRating?: number
}

interface ListFiltersProps {
  filters: ListFilters
  onChange: (filters: ListFilters) => void
}

export function ListFiltersPanel({ filters, onChange }: ListFiltersProps) {
  const [genresData, setGenresData] = useState<Genre[]>([])
  const [directorsData, setDirectorsData] = useState<Director[]>([])
  
  const [isOpen, setIsOpen] = useState(false)
  const [directorSearch, setDirectorSearch] = useState('')
  const [expandedSections, setExpandedSections] = useState({
    genres: true,
    directors: false,
    year: false,
    rating: false,
  })

  useEffect(() => {
    Promise.all([api.getGenres(), api.getDirectors()])
      .then(([genres, directors]) => {
        setGenresData(genres)
        setDirectorsData(directors)
      })
      .catch(console.error)
  }, [])

  const filteredDirectors = useMemo(() => {
    if (!directorSearch) return directorsData.slice(0, 15)
    const term = directorSearch.toLowerCase()
    return directorsData.filter(d => d.name.toLowerCase().includes(term)).slice(0, 15)
  }, [directorsData, directorSearch])

  const hasFilters = (filters.genres?.length || 0) > 0 || 
                     (filters.directors?.length || 0) > 0 ||
                     filters.minYear || filters.maxYear || filters.minRating

  const filterCount = (filters.genres?.length || 0) + (filters.directors?.length || 0) + 
                      (filters.minYear ? 1 : 0) + (filters.maxYear ? 1 : 0) + 
                      (filters.minRating ? 1 : 0)

  function toggleGenre(genre: string) {
    const current = filters.genres || []
    const updated = current.includes(genre) 
      ? current.filter(g => g !== genre) 
      : [...current, genre]
    onChange({ ...filters, genres: updated.length > 0 ? updated : undefined })
  }

  function toggleDirector(director: string) {
    const current = filters.directors || []
    const updated = current.includes(director) 
      ? current.filter(d => d !== director) 
      : [...current, director]
    onChange({ ...filters, directors: updated.length > 0 ? updated : undefined })
  }

  function setMinYear(year: number | undefined) {
    onChange({ ...filters, minYear: year })
  }

  function setMaxYear(year: number | undefined) {
    onChange({ ...filters, maxYear: year })
  }

  function setMinRating(rating: number | undefined) {
    onChange({ ...filters, minRating: rating })
  }

  function toggleSection(section: keyof typeof expandedSections) {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  function handleClear() {
    onChange({})
    setDirectorSearch('')
    setIsOpen(false)
  }

  const RATING_OPTIONS = [
    { label: 'Todos', value: undefined },
    { label: '★3+', value: 3.0 },
    { label: '★3.5+', value: 3.5 },
    { label: '★4+', value: 4.0 },
  ]

  return (
    <div className="relative">
      <Button
        variant={hasFilters ? 'default' : 'outline'}
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="gap-2"
      >
        <FilterIcon className="size-4" />
        Filtrar
        {hasFilters && (
          <span className="bg-black/20 px-1.5 py-0.5 rounded text-xs">{filterCount}</span>
        )}
      </Button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

          <div className="absolute top-full mt-2 right-0 z-50 w-80 max-h-[70vh] overflow-y-auto rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-2xl">
            <div className="sticky top-0 bg-[var(--card)] border-b border-[var(--border)] p-3 z-10">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-sm">Filtrar lista</h3>
                <button onClick={() => setIsOpen(false)} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
                  <XIcon className="size-4" />
                </button>
              </div>
              
              {hasFilters && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {filters.genres?.map(g => (
                    <Badge key={g} variant="default" className="gap-1 pr-1 cursor-pointer text-xs" onClick={() => toggleGenre(g)}>
                      {g} <XIcon className="size-3" />
                    </Badge>
                  ))}
                  {filters.directors?.map(d => (
                    <Badge key={d} variant="secondary" className="gap-1 pr-1 cursor-pointer text-xs" onClick={() => toggleDirector(d)}>
                      {d} <XIcon className="size-3" />
                    </Badge>
                  ))}
                  {filters.minYear && (
                    <Badge variant="outline" className="gap-1 pr-1 cursor-pointer text-xs" onClick={() => setMinYear(undefined)}>
                      ≥{filters.minYear} <XIcon className="size-3" />
                    </Badge>
                  )}
                  {filters.maxYear && (
                    <Badge variant="outline" className="gap-1 pr-1 cursor-pointer text-xs" onClick={() => setMaxYear(undefined)}>
                      ≤{filters.maxYear} <XIcon className="size-3" />
                    </Badge>
                  )}
                  {filters.minRating && (
                    <Badge variant="outline" className="gap-1 pr-1 cursor-pointer text-xs" onClick={() => setMinRating(undefined)}>
                      ★{filters.minRating}+ <XIcon className="size-3" />
                    </Badge>
                  )}
                </div>
              )}
            </div>

            <div className="p-3 space-y-3">
              {/* Gêneros */}
              <section>
                <button onClick={() => toggleSection('genres')} className="flex items-center justify-between w-full text-xs font-medium mb-1.5">
                  <span>Gêneros</span>
                  {expandedSections.genres ? <ChevronUpIcon className="size-3" /> : <ChevronDownIcon className="size-3" />}
                </button>
                {expandedSections.genres && (
                  <div className="flex flex-wrap gap-1">
                    {genresData.map(g => (
                      <button
                        key={g.name}
                        onClick={() => toggleGenre(g.name)}
                        className={`px-2 py-0.5 text-xs rounded transition-colors
                          ${filters.genres?.includes(g.name)
                            ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                            : 'bg-[var(--muted)] hover:bg-[var(--muted)]/80'
                          }`}
                      >
                        {g.name}
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* Diretores */}
              <section>
                <button onClick={() => toggleSection('directors')} className="flex items-center justify-between w-full text-xs font-medium mb-1.5">
                  <span>Diretores</span>
                  {expandedSections.directors ? <ChevronUpIcon className="size-3" /> : <ChevronDownIcon className="size-3" />}
                </button>
                {expandedSections.directors && (
                  <div className="space-y-1.5">
                    <Input
                      type="search"
                      placeholder="Buscar…"
                      value={directorSearch}
                      onChange={e => setDirectorSearch(e.target.value)}
                      className="h-7 text-xs"
                    />
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                      {filteredDirectors.map(d => (
                        <button
                          key={d.name}
                          onClick={() => toggleDirector(d.name)}
                          className={`px-2 py-0.5 text-xs rounded transition-colors
                            ${filters.directors?.includes(d.name)
                              ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                              : 'bg-[var(--muted)] hover:bg-[var(--muted)]/80'
                            }`}
                        >
                          {d.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Anos */}
              <section>
                <button onClick={() => toggleSection('year')} className="flex items-center justify-between w-full text-xs font-medium mb-1.5">
                  <span>Período</span>
                  {expandedSections.year ? <ChevronUpIcon className="size-3" /> : <ChevronDownIcon className="size-3" />}
                </button>
                {expandedSections.year && (
                  <div className="flex gap-2 items-center">
                    <Input
                      type="number"
                      placeholder="De"
                      value={filters.minYear || ''}
                      onChange={e => setMinYear(e.target.value ? Number(e.target.value) : undefined)}
                      className="h-7 text-xs w-20"
                    />
                    <span className="text-xs text-[var(--muted-foreground)]">–</span>
                    <Input
                      type="number"
                      placeholder="Até"
                      value={filters.maxYear || ''}
                      onChange={e => setMaxYear(e.target.value ? Number(e.target.value) : undefined)}
                      className="h-7 text-xs w-20"
                    />
                  </div>
                )}
              </section>

              {/* Nota */}
              <section>
                <button onClick={() => toggleSection('rating')} className="flex items-center justify-between w-full text-xs font-medium mb-1.5">
                  <span>Nota mínima</span>
                  {expandedSections.rating ? <ChevronUpIcon className="size-3" /> : <ChevronDownIcon className="size-3" />}
                </button>
                {expandedSections.rating && (
                  <div className="flex flex-wrap gap-1">
                    {RATING_OPTIONS.map(opt => (
                      <button
                        key={opt.label}
                        onClick={() => setMinRating(opt.value)}
                        className={`px-2 py-0.5 text-xs rounded transition-colors
                          ${filters.minRating === opt.value
                            ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                            : 'bg-[var(--muted)] hover:bg-[var(--muted)]/80'
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {hasFilters && (
              <div className="sticky bottom-0 bg-[var(--card)] border-t border-[var(--border)] p-3">
                <Button variant="ghost" size="sm" onClick={handleClear} className="w-full">
                  Limpar filtros
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
