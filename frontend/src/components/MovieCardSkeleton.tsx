interface Props {
  count?: number
}

export function MovieCardSkeleton({ count = 12 }: Props) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div 
          key={i} 
          className="movie-card-skeleton"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          <div className="movie-card-skeleton-poster skeleton-shimmer" />
          <div className="movie-card-skeleton-title skeleton-shimmer" />
          <div className="movie-card-skeleton-year skeleton-shimmer" />
        </div>
      ))}
    </>
  )
}
