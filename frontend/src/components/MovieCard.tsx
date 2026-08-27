import type { Movie } from '@/types/movie'
import type { CSSProperties } from 'react'
import { LazyImage } from './LazyImage'

interface Props {
  movie: Movie
  onClick?: () => void
  style?: CSSProperties
}

export function MovieCard({ movie, onClick, style }: Props) {
  const year = movie.year || ''
  const rating = movie.rating?.toFixed(1)

  return (
    <article 
      className="movie-card" 
      onClick={onClick}
      style={style}
    >
      {/* Poster */}
      <div className="movie-card-poster">
        {movie.poster ? (
          <LazyImage
            src={movie.poster}
            alt={`Poster de ${movie.name}`}
            className="w-full h-full"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl text-[var(--muted-foreground)]">
            🎬
          </div>
        )}
        
        {/* Overlay on hover */}
        <div className="movie-card-overlay" />
        
        {/* Rating badge */}
        {rating && (
          <div className="movie-card-rating">
            <span>★</span>
            <span>{rating}</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="movie-card-info">
        <h3 className="movie-card-title">{movie.name}</h3>
        {year && <p className="movie-card-meta">{year}</p>}
      </div>
    </article>
  )
}
