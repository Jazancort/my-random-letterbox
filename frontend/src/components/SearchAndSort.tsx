import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SearchIcon, ArrowUpDownIcon, XIcon } from 'lucide-react'

export type SortField = 'name' | 'year' | 'rating' | 'runtime'
export type SortOrder = 'asc' | 'desc'

interface Props {
  searchTerm: string
  onSearchChange: (value: string) => void
  sortField: SortField
  sortOrder: SortOrder
  onSortChange: (field: SortField, order: SortOrder) => void
  totalCount: number
  filteredCount: number
}

const sortOptions: { field: SortField; label: string; defaultOrder: SortOrder }[] = [
  { field: 'name', label: 'Nome', defaultOrder: 'asc' },
  { field: 'year', label: 'Ano', defaultOrder: 'desc' },
  { field: 'rating', label: 'Nota', defaultOrder: 'desc' },
  { field: 'runtime', label: 'Duração', defaultOrder: 'asc' },
]

export function SearchAndSort({
  searchTerm,
  onSearchChange,
  sortField,
  sortOrder,
  onSortChange,
  totalCount,
  filteredCount,
}: Props) {
  const [isFocused, setIsFocused] = useState(false)

  const currentSort = sortOptions.find((o) => o.field === sortField)
  const sortLabel = currentSort ? `${currentSort.label} ${sortOrder === 'asc' ? '↑' : '↓'}` : 'Ordenar'

  function handleSortSelect(field: SortField) {
    if (field === sortField) {
      // Toggle order
      onSortChange(field, sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      // New field with default order
      const option = sortOptions.find((o) => o.field === field)
      onSortChange(field, option?.defaultOrder || 'asc')
    }
  }

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
      {/* Search */}
      <div className={`relative flex-1 transition-all ${isFocused ? 'sm:max-w-md' : 'sm:max-w-sm'}`}>
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--muted-foreground)]" />
        <Input
          type="search"
          placeholder="Buscar filme..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="pl-9 pr-9"
        />
        {searchTerm && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <XIcon className="size-4" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        {/* Sort */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="outline" size="sm" className="gap-2 flex-1 sm:flex-none justify-center">
                <ArrowUpDownIcon className="size-4" />
                <span className="sm:inline">{sortLabel}</span>
              </Button>
            }
          />
          <DropdownMenuContent align="end">
            {sortOptions.map((option) => (
              <DropdownMenuItem
                key={option.field}
                onClick={() => handleSortSelect(option.field)}
              >
                {option.label}
                {sortField === option.field && (
                  <span className="ml-auto">
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Count */}
        {searchTerm && filteredCount !== totalCount && (
          <span className="text-sm text-[var(--muted-foreground)] whitespace-nowrap">
            {filteredCount} de {totalCount}
          </span>
        )}
      </div>
    </div>
  )
}
