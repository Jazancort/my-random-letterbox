export interface Movie {
  id: string | number
  slug: string
  name: string
  year: number
  url: string
  letterboxd_url: string | null

  poster: string | null
  banner: string | null

  rating: number | null
  runtime: number | null
  description: string | null
  tagline: string | null

  genres: string[]
  directors: string[]
  cast: string[]

  tmdb_id: string | null
  imdb_id: string | null
  trailer_url: string | null

  watched: boolean
  watched_at: string | null
  personal_note: string | null
}

export interface Stats {
  total: number
  watched: number
  unwatched: number
  total_runtime: number
  average_rating: number
  genres: Record<string, number>
  directors: Record<string, number>
}
