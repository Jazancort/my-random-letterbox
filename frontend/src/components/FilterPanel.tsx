import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { XIcon, FilterIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
import { api, type Genre, type Director, type YearRange } from '@/services/api'

interface FilterPanelProps {
  onApply: (filters: Filters) => void
  onClear: () => void
}

export interface Filters {
  genres?: string[]
  directors?: string[]
  minYear?: number
  maxYear?: number
  maxRuntime?: number
  minRating?: number
}

const RUNTIME_OPTIONS = [
  { label: 'Qualquer', value: undefined },
  { label: '≤90min', value: 90 },
  { label: '≤2h', value: 120 },
  { label: '≤2h30', value: 150 },
]

const RATING_OPTIONS = [
  { label: 'Qualquer', value: undefined },
  { label: '★3.0+', value: 3.0 },
  { label: '★3.5+', value: 3.5 },
  { label: '★4.0+', value: 4.0 },
]

export function FilterPanel({ onApply, onClear }: FilterPanelProps) {
  const [genresData, setGenresData] = useState<Genre[]>([])
  const [directorsData, setDirectorsData] = useState<Director[]>([])
  const [yearRange, setYearRange] = useState<YearRange>({ min: 1920, max: 2026 })
  
  const [selectedGenres, setSelectedGenres] = useState<string[]>([])
  const [selectedDirectors, setSelectedDirectors] = useState<string[]>([])
  const [minYear, setMinYear] = useState<number>()
  const [maxYear, setMaxYear] = useState<number>()
  const [maxRuntime, setMaxRuntime] = useState<number>()
  const [minRating, setMinRating] = useState<number>()
  
  const [isOpen, setIsOpen] = useState(false)
  const [directorSearch, setDirectorSearch] = useState('')
  const [expandedSections, setExpandedSections] = useState({
    genres: true,
    directors: false,
    year: false,
    runtime: true,
    rating: true,
  })

  useEffect(() => {
    Promise.all([
      api.getGenres(),
      api.getDirectors(),
      api.getYearRange(),
    ]).then(([genres, directors, years]) => {
      setGenresData(genres)
      setDirectorsData(directors)
      setYearRange(years)
    }).catch(console.error)
  }, [])

  const filteredDirectors = useMemo(() => {
    if (!directorSearch) return directorsData.slice(0, 20)
    const term = directorSearch.toLowerCase()
    return directorsData.filter(d => d.name.toLowerCase().includes(term)).slice(0, 20)
  }, [directorsData, directorSearch])

  const hasFilters = selectedGenres.length > 0 || selectedDirectors.length > 0 || 
                     minYear || maxYear || maxRuntime || minRating
  
  const filterCount = selectedGenres.length + selectedDirectors.length + 
                      (minYear ? 1 : 0) + (maxYear ? 1 : 0) + 
                      (maxRuntime ? 1 : 0) + (minRating ? 1 : 0)

  function toggleGenre(genre: string) {
    const next = selectedGenres.includes(genre)
      ? selectedGenres.filter(g => g !== genre)
      : [...selectedGenres, genre]
    setSelectedGenres(next)
    onApply({
      genres: next.length > 0 ? next : undefined,
      directors: selectedDirectors.length > 0 ? selectedDirectors : undefined,
      minYear: minYear || undefined,
      maxYear: maxYear || undefined,
      maxRuntime,
      minRating,
    })
  }

  function toggleDirector(director: string) {
    const next = selectedDirectors.includes(director)
      ? selectedDirectors.filter(d => d !== director)
      : [...selectedDirectors, director]
    setSelectedDirectors(next)
    onApply({
      genres: selectedGenres.length > 0 ? selectedGenres : undefined,
      directors: next.length > 0 ? next : undefined,
      minYear: minYear || undefined,
      maxYear: maxYear || undefined,
      maxRuntime,
      minRating,
    })
  }

  function applyRuntime(value: number | undefined) {
    setMaxRuntime(value)
    onApply({
      genres: selectedGenres.length > 0 ? selectedGenres : undefined,
      directors: selectedDirectors.length > 0 ? selectedDirectors : undefined,
      minYear: minYear || undefined,
      maxYear: maxYear || undefined,
      maxRuntime: value,
      minRating,
    })
  }

  function applyRating(value: number | undefined) {
    setMinRating(value)
    onApply({
      genres: selectedGenres.length > 0 ? selectedGenres : undefined,
      directors: selectedDirectors.length > 0 ? selectedDirectors : undefined,
      minYear: minYear || undefined,
      maxYear: maxYear || undefined,
      maxRuntime,
      minRating: value,
    })
  }

  function toggleSection(section: keyof typeof expandedSections) {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  function handleApply() {
    onApply({
      genres: selectedGenres.length > 0 ? selectedGenres : undefined,
      directors: selectedDirectors.length > 0 ? selectedDirectors : undefined,
      minYear: minYear || undefined,
      maxYear: maxYear || undefined,
      maxRuntime,
      minRating,
    })
    setIsOpen(false)
  }

  function handleClear() {
    setSelectedGenres([])
    setSelectedDirectors([])
    setMinYear(undefined)
    setMaxYear(undefined)
    setMaxRuntime(undefined)
    setMinRating(undefined)
    setDirectorSearch('')
    onClear()
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <Button
        variant={hasFilters ? 'default' : 'outline'}
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="gap-2"
      >
        <FilterIcon className="size-4" />
        Filtros
        {hasFilters && (
          <span className="bg-black/20 px-1.5 py-0.5 rounded text-xs">
            {filterCount}
          </span>
        )}
      </Button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

          {/* Panel */}
          <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 z-50 w-96 max-h-[80vh] overflow-y-auto rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-2xl">
            <div className="sticky top-0 bg-[var(--card)] border-b border-[var(--border)] p-4 z-10">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Filtros de sorteio</h3>
                <button onClick={() => setIsOpen(false)} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
                  <XIcon className="size-5" />
                </button>
              </div>
              
              {/* Selected filters preview */}
              {hasFilters && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {selectedGenres.map(g => (
                    <Badge key={g} variant="default" className="gap-1 pr-1 cursor-pointer text-xs" onClick={() => toggleGenre(g)}>
                      {g} <XIcon className="size-3" />
                    </Badge>
                  ))}
                  {selectedDirectors.map(d => (
                    <Badge key={d} variant="secondary" className="gap-1 pr-1 cursor-pointer text-xs" onClick={() => toggleDirector(d)}>
                      {d} <XIcon className="size-3" />
                    </Badge>
                  ))}
                  {minYear && (
                    <Badge variant="outline" className="gap-1 pr-1 cursor-pointer text-xs" onClick={() => setMinYear(undefined)}>
                      Desde {minYear} <XIcon className="size-3" />
                    </Badge>
                  )}
                  {maxYear && (
                    <Badge variant="outline" className="gap-1 pr-1 cursor-pointer text-xs" onClick={() => setMaxYear(undefined)}>
                      Até {maxYear} <XIcon className="size-3" />
                    </Badge>
                  )}
                  {maxRuntime && (
                    <Badge variant="outline" className="gap-1 pr-1 cursor-pointer text-xs" onClick={() => setMaxRuntime(undefined)}>
                      ≤{maxRuntime}min <XIcon className="size-3" />
                    </Badge>
                  )}
                  {minRating && (
                    <Badge variant="outline" className="gap-1 pr-1 cursor-pointer text-xs" onClick={() => setMinRating(undefined)}>
                      ★{minRating}+ <XIcon className="size-3" />
                    </Badge>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 space-y-4">
              {/* Gêneros */}
              <section>
                <button 
                  onClick={() => toggleSection('genres')}
                  className="flex items-center justify-between w-full text-sm font-medium text-[var(--foreground)] mb-2"
                >
                  <span>Gêneros {selectedGenres.length > 0 && `(${selectedGenres.length})`}</span>
                  {expandedSections.genres ? <ChevronUpIcon className="size-4" /> : <ChevronDownIcon className="size-4" />}
                </button>
                {expandedSections.genres && (
                  <div className="flex flex-wrap gap-1.5">
                    {genresData.map(g => (
                      <button
                        key={g.name}
                        onClick={() => toggleGenre(g.name)}
                        className={`px-2 py-1 text-xs rounded-md transition-colors
                          ${selectedGenres.includes(g.name)
                            ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                            : 'bg-[var(--muted)] hover:bg-[var(--muted)]/80 text-[var(--foreground)]'
                          }`}
                      >
                        {g.name} <span className="opacity-60">({g.count})</span>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* Diretores */}
              <section>
                <button 
                  onClick={() => toggleSection('directors')}
                  className="flex items-center justify-between w-full text-sm font-medium text-[var(--foreground)] mb-2"
                >
                  <span>Diretores {selectedDirectors.length > 0 && `(${selectedDirectors.length})`}</span>
                  {expandedSections.directors ? <ChevronUpIcon className="size-4" /> : <ChevronDownIcon className="size-4" />}
                </button>
                {expandedSections.directors && (
                  <div className="space-y-2">
                    <Input
                      type="search"
                      placeholder="Buscar diretor…"
                      value={directorSearch}
                      onChange={e => setDirectorSearch(e.target.value)}
                      className="h-8 text-sm"
                    />
                    <div className="max-h-32 overflow-y-auto rounded-md border border-[var(--border)] p-2">
                      <div className="flex flex-wrap gap-1.5">
                        {filteredDirectors.map(d => (
                          <button
                            key={d.name}
                            onClick={() => toggleDirector(d.name)}
                            className={`px-2 py-1 text-xs rounded-md transition-colors
                              ${selectedDirectors.includes(d.name)
                                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                                : 'bg-[var(--muted)] hover:bg-[var(--muted)]/80 text-[var(--foreground)]'
                              }`}
                          >
                            {d.name} <span className="opacity-60">({d.count})</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* Anos */}
              <section>
                <button 
                  onClick={() => toggleSection('year')}
                  className="flex items-center justify-between w-full text-sm font-medium text-[var(--foreground)] mb-2"
                >
                  <span>Período {(minYear || maxYear) && `(${minYear || yearRange.min}–${maxYear || yearRange.max})`}</span>
                  {expandedSections.year ? <ChevronUpIcon className="size-4" /> : <ChevronDownIcon className="size-4" />}
                </button>
                {expandedSections.year && (
                  <div className="flex gap-2 items-center">
                    <Input
                      type="number"
                      placeholder={String(yearRange.min)}
                      value={minYear || ''}
                      onChange={e => setMinYear(e.target.value ? Number(e.target.value) : undefined)}
                      min={yearRange.min}
                      max={yearRange.max}
                      className="h-8 text-sm w-24"
                    />
                    <span className="text-[var(--muted-foreground)]">até</span>
                    <Input
                      type="number"
                      placeholder={String(yearRange.max)}
                      value={maxYear || ''}
                      onChange={e => setMaxYear(e.target.value ? Number(e.target.value) : undefined)}
                      min={yearRange.min}
                      max={yearRange.max}
                      className="h-8 text-sm w-24"
                    />
                  </div>
                )}
              </section>

              {/* Duração */}
              <section>
                <button 
                  onClick={() => toggleSection('runtime')}
                  className="flex items-center justify-between w-full text-sm font-medium text-[var(--foreground)] mb-2"
                >
                  <span>Duração máxima</span>
                  {expandedSections.runtime ? <ChevronUpIcon className="size-4" /> : <ChevronDownIcon className="size-4" />}
                </button>
                {expandedSections.runtime && (
                  <div className="flex flex-wrap gap-1.5">
                    {RUNTIME_OPTIONS.map(opt => (
                      <button
                        key={opt.label}
                        onClick={() => applyRuntime(opt.value)}
                        className={`px-2.5 py-1 text-xs rounded-md transition-colors
                          ${maxRuntime === opt.value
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

              {/* Nota mínima */}
              <section>
                <button 
                  onClick={() => toggleSection('rating')}
                  className="flex items-center justify-between w-full text-sm font-medium text-[var(--foreground)] mb-2"
                >
                  <span>Nota mínima</span>
                  {expandedSections.rating ? <ChevronUpIcon className="size-4" /> : <ChevronDownIcon className="size-4" />}
                </button>
                {expandedSections.rating && (
                  <div className="flex flex-wrap gap-1.5">
                    {RATING_OPTIONS.map(opt => (
                      <button
                        key={opt.label}
                        onClick={() => applyRating(opt.value)}
                        className={`px-2.5 py-1 text-xs rounded-md transition-colors
                          ${minRating === opt.value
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

            {/* Footer */}
            <div className="sticky bottom-0 bg-[var(--card)] border-t border-[var(--border)] p-4 flex gap-2">
              <Button size="sm" onClick={handleApply} className="flex-1">
                Aplicar período
              </Button>
              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={handleClear}>
                  Limpar
                </Button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
