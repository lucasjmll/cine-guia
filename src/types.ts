export interface MovieOrShow {
  id: number;
  title?: string;          // Maps to title (movie) or name (tv) in TMDB
  original_title?: string;
  name?: string;           // TV show name
  media_type: 'movie' | 'tv';
  overview: string;
  poster_path: string;     // Relative TMDB path
  backdrop_path: string;   // Relative TMDB path
  release_date?: string;   // Movies
  first_air_date?: string; // TV Shows
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  genres?: Genre[];
  popularity: number;
  runtime?: number;        // Movie runtime in minutes
  episode_run_time?: number[]; // TV show episode runtime
  number_of_seasons?: number;
  number_of_episodes?: number;
  tagline?: string;
  cast?: string[];
  director?: string;
  created_by?: string[];
}

export interface Genre {
  id: number;
  name: string;
}

export interface TMDBConfig {
  token: string;
  apiKey: string;
  isConfigured: boolean;
}
