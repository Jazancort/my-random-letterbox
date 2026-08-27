import type { Movie } from '@/types/movie'
import { Button } from '@/components/ui/button'
import { CheckIcon, Dices, XIcon, ExternalLinkIcon } from 'lucide-react'

interface PickedMovieProps {
  movie: Movie
  onMarkWatched: () => void
  onPickAnother: () => void
  onCancel: () => void
}

export function PickedMovie({
  movie,
  onMarkWatched,
  onPickAnother,
  onCancel,
}: PickedMovieProps) {
  const formatRuntime = (minutes: number) => {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return h > 0 ? `${h}h ${m}min` : `${m}min`
  }

  return (
    <div className="animate-fade-in-up max-w-3xl mx-auto">
      {/* Banner de fundo com blur - apenas desktop */}
      {movie.banner && (
        <div
          className="hidden md:block absolute inset-0 -z-10 opacity-15"
          style={{
            backgroundImage: `url(${movie.banner})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(60px)',
          }}
        />
      )}

      <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
        {/* Poster */}
        <div className="flex-shrink-0 w-32 sm:w-44 md:w-56 mx-auto sm:mx-0">
          <div className="poster-aspect rounded-xl overflow-hidden bg-[var(--muted)] shadow-xl ring-1 ring-white/10">
            {movie.poster ? (
              <img
                src={movie.poster}
                alt={movie.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl">
                🎬
              </div>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 flex flex-col text-center sm:text-left">
          {/* Title */}
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
            {movie.name}
          </h2>

          {/* Meta */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3 mt-2 text-[var(--muted-foreground)]">
            {movie.year && <span className="tabular-nums">{movie.year}</span>}
            {movie.runtime && (
              <>
                <span>•</span>
                <span className="tabular-nums">{formatRuntime(movie.runtime)}</span>
              </>
            )}
            {movie.rating && (
              <>
                <span>•</span>
                <span className="text-[var(--primary)] font-semibold tabular-nums">
                  ★ {movie.rating.toFixed(1)}
                </span>
              </>
            )}
          </div>

          {/* Gêneros */}
          {movie.genres && movie.genres.length > 0 && (
            <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 mt-3">
              {movie.genres.slice(0, 4).map((genre) => (
                <span
                  key={genre}
                  className="px-2 py-0.5 text-xs font-medium rounded-full bg-[var(--secondary)] text-[var(--secondary-foreground)]"
                >
                  {genre}
                </span>
              ))}
              {movie.genres.length > 4 && (
                <span className="text-xs text-[var(--muted-foreground)] self-center">
                  +{movie.genres.length - 4}
                </span>
              )}
            </div>
          )}

          {/* Tagline */}
          {movie.tagline && (
            <p className="mt-4 text-sm sm:text-base italic text-[var(--muted-foreground)]">
              "{movie.tagline}"
            </p>
          )}

          {/* Description */}
          {movie.description && (
            <p className="mt-3 text-sm text-[var(--muted-foreground)] leading-relaxed line-clamp-3 sm:line-clamp-4">
              {movie.description}
            </p>
          )}

          {/* Créditos - apenas em telas maiores */}
          <div className="hidden sm:block mt-4 space-y-1 text-sm">
            {movie.directors && movie.directors.length > 0 && (
              <p>
                <span className="text-[var(--muted-foreground)]">Direção:</span>{' '}
                <span className="text-[var(--foreground)]">
                  {movie.directors.join(', ')}
                </span>
              </p>
            )}
            {movie.cast && movie.cast.length > 0 && (
              <p>
                <span className="text-[var(--muted-foreground)]">Elenco:</span>{' '}
                <span className="text-[var(--foreground)]">
                  {movie.cast.slice(0, 3).join(', ')}
                </span>
              </p>
            )}
          </div>

          {/* Ações */}
          <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-6 pt-4 border-t border-[var(--border)]">
            <Button onClick={onMarkWatched} size="sm" className="gap-1.5">
              <CheckIcon className="size-4" />
              Assistido
            </Button>
            <Button variant="outline" onClick={onPickAnother} size="sm" className="gap-1.5">
              <Dices className="size-4" />
              Outro
            </Button>
            <Button variant="ghost" onClick={onCancel} size="sm" className="gap-1.5">
              <XIcon className="size-4" />
              Voltar
            </Button>
          </div>

          {/* Link externo */}
          {movie.letterboxd_url && (
            <a
              href={movie.letterboxd_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center sm:justify-start gap-1 mt-3 text-xs text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors"
            >
              <ExternalLinkIcon className="size-3" />
              Ver no Letterboxd
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
