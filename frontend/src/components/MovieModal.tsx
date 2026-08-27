import { useEffect } from 'react'
import type { Movie } from '@/types/movie'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { XIcon, CheckIcon, Undo2Icon, ExternalLinkIcon, Share2Icon } from 'lucide-react'
import { toast } from 'sonner'

interface Props {
  movie: Movie
  onClose: () => void
  onMarkWatched?: () => void
  onMarkUnwatched?: () => void
}

export function MovieModal({ movie, onClose, onMarkWatched, onMarkUnwatched }: Props) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const formatRuntime = (minutes: number) => {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return h > 0 ? `${h}h ${m}min` : `${m}min`
  }

  const handleShare = async () => {
    const text = `🎬 ${movie.name}${movie.year ? ` (${movie.year})` : ''}${movie.rating ? ` ★${movie.rating.toFixed(1)}` : ''}`
    const url = movie.letterboxd_url || window.location.href

    if (navigator.share) {
      try {
        await navigator.share({ title: movie.name, text, url })
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error('Erro ao compartilhar:', err)
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${text}\n${url}`)
        toast.success('Link copiado!')
      } catch {
        toast.error('Erro ao copiar')
      }
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-50 bg-black/70" onClick={onClose} />
      
      {/* Modal */}
      <div className="fixed inset-x-0 bottom-0 z-50 sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-4" onClick={onClose}>
        <div 
          className="bg-[var(--card)] w-full max-h-[80vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl sm:max-w-2xl sm:max-h-[85vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center bg-black/60 rounded-full text-white"
            onClick={onClose}
          >
            <XIcon className="size-4" />
          </button>

          {/* Banner - menor no mobile */}
          {movie.banner && (
            <div className="relative h-32 sm:h-48 md:h-56">
              <img src={movie.banner} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--card)] to-transparent" />
            </div>
          )}

          {/* Content */}
          <div className={`p-4 sm:p-6 ${movie.banner ? '-mt-12 relative' : ''}`}>
            {/* Header: poster + info */}
            <div className="flex gap-3 sm:gap-4">
              {/* Poster pequeno */}
              <div className="w-16 sm:w-24 flex-shrink-0">
                <div className="poster-aspect rounded-lg overflow-hidden bg-[var(--muted)] shadow-lg">
                  {movie.poster ? (
                    <img src={movie.poster} alt={movie.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">🎬</div>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h2 className="text-base sm:text-xl font-bold leading-tight line-clamp-2">
                  {movie.name}
                </h2>
                
                {/* Meta */}
                <div className="flex items-center gap-1.5 mt-1 text-xs sm:text-sm text-[var(--muted-foreground)]">
                  {movie.year && <span>{movie.year}</span>}
                  {movie.runtime && (
                    <>
                      <span>•</span>
                      <span>{formatRuntime(movie.runtime)}</span>
                    </>
                  )}
                  {movie.rating && (
                    <>
                      <span>•</span>
                      <span className="text-[var(--primary)] font-medium">★ {movie.rating.toFixed(1)}</span>
                    </>
                  )}
                </div>

                {/* Genres */}
                {movie.genres && movie.genres.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {movie.genres.slice(0, 2).map((genre) => (
                      <Badge key={genre} variant="secondary" className="text-[10px] px-1.5 py-0">
                        {genre}
                      </Badge>
                    ))}
                    {movie.genres.length > 2 && (
                      <span className="text-[10px] text-[var(--muted-foreground)]">+{movie.genres.length - 2}</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Tagline */}
            {movie.tagline && (
              <p className="mt-3 text-xs sm:text-sm italic text-[var(--muted-foreground)] line-clamp-1">
                "{movie.tagline}"
              </p>
            )}

            {/* Description - curta */}
            {movie.description && (
              <p className="mt-2 text-xs sm:text-sm text-[var(--muted-foreground)] line-clamp-2 sm:line-clamp-3">
                {movie.description}
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-2 mt-4 pt-3 border-t border-[var(--border)]">
              {!movie.watched && onMarkWatched && (
                <Button onClick={onMarkWatched} size="sm" className="flex-1 gap-1.5 h-9">
                  <CheckIcon className="size-4" />
                  Assistido
                </Button>
              )}
              
              {movie.watched && onMarkUnwatched && (
                <Button variant="secondary" onClick={onMarkUnwatched} size="sm" className="flex-1 gap-1.5 h-9">
                  <Undo2Icon className="size-4" />
                  Voltar p/ fila
                </Button>
              )}

              {movie.letterboxd_url && (
                <a
                  href={movie.letterboxd_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-9 h-9 rounded-md border border-[var(--border)] hover:bg-[var(--muted)]"
                >
                  <ExternalLinkIcon className="size-4" />
                </a>
              )}

              <button
                onClick={handleShare}
                className="flex items-center justify-center w-9 h-9 rounded-md border border-[var(--border)] hover:bg-[var(--muted)]"
              >
                <Share2Icon className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
