import { MovieOrShow, Genre } from '../types';

const BASE_URL = 'https://api.themoviedb.org/3';

// Retrieve credentials from environment variables or localStorage.
export function getTMDBConfig() {
  const envToken = import.meta.env.VITE_TMDB_TOKEN || '';
  const envApiKey = import.meta.env.VITE_TMDB_API_KEY || '';
  const token = envToken || localStorage.getItem('tmdb_token') || '';
  const apiKey = envApiKey || localStorage.getItem('tmdb_api_key') || '';

  return { token, apiKey, isConfigured: Boolean(token || apiKey) };
}

export function saveTMDBConfig(token: string, apiKey: string) {
  if (token) {
    localStorage.setItem('tmdb_token', token.trim());
  } else {
    localStorage.removeItem('tmdb_token');
  }

  if (apiKey) {
    localStorage.setItem('tmdb_api_key', apiKey.trim());
  } else {
    localStorage.removeItem('tmdb_api_key');
  }
}

export function clearTMDBConfig() {
  localStorage.removeItem('tmdb_token');
  localStorage.removeItem('tmdb_api_key');
}

// Generate image URLs for TMDB.
export function getImageUrl(path: string | null, size: 'poster' | 'backdrop' | 'logo' = 'poster'): string {
  if (!path) return 'https://images.unsplash.com/photo-1594312180796-ea06aedf4b43?w=500&auto=format&fit=crop&q=80';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;

  const width = size === 'backdrop' ? 'w1280' : size === 'logo' ? 'w300' : 'w500';
  return `https://image.tmdb.org/t/p/${width}${path}`;
}

async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const { token, apiKey } = getTMDBConfig();
  const urlParams = new URLSearchParams({
    language: 'pt-BR',
    ...params,
  });

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  } else if (apiKey) {
    urlParams.append('api_key', apiKey);
  } else {
    throw new Error('Configure uma chave de API ou token TMDB para carregar os dados.');
  }

  let response = await fetch(`${BASE_URL}${endpoint}?${urlParams.toString()}`, { headers });

  if (response.status === 401 && token && apiKey) {
    const retryParams = new URLSearchParams({
      language: 'pt-BR',
      ...params,
      api_key: apiKey,
    });

    response = await fetch(`${BASE_URL}${endpoint}?${retryParams.toString()}`, {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!response.ok) {
    throw new Error(`Erro na API TMDB: ${response.statusText} (${response.status})`);
  }

  return response.json() as Promise<T>;
}

function mapTMDBItem(item: any): MovieOrShow {
  return {
    id: item.id,
    title: item.title || item.name,
    name: item.name,
    media_type: item.media_type || (item.title ? 'movie' : 'tv'),
    overview: item.overview,
    poster_path: item.poster_path,
    backdrop_path: item.backdrop_path,
    release_date: item.release_date || item.first_air_date,
    first_air_date: item.first_air_date,
    vote_average: item.vote_average,
    vote_count: item.vote_count,
    genre_ids: item.genre_ids || [],
    popularity: item.popularity,
  };
}

export const tmdbService = {
  async getGenres(media_type: 'movie' | 'tv'): Promise<Genre[]> {
    const data = await tmdbFetch<{ genres: Genre[] }>(`/genre/${media_type}/list`);
    return data.genres;
  },

  async getTrending(media_type: 'all' | 'movie' | 'tv' = 'all'): Promise<MovieOrShow[]> {
    const data = await tmdbFetch<{ results: any[] }>(`/trending/${media_type}/week`);
    return data.results.map(mapTMDBItem);
  },

  async search(query: string): Promise<MovieOrShow[]> {
    const cleanQuery = query.trim();
    if (!cleanQuery) return [];

    const data = await tmdbFetch<{ results: any[] }>('/search/multi', { query: cleanQuery });
    return data.results
      .filter(item => item.media_type === 'movie' || item.media_type === 'tv')
      .map(mapTMDBItem);
  },

  async getDetails(id: number, media_type: 'movie' | 'tv'): Promise<MovieOrShow> {
    try {
      const detail = await tmdbFetch<any>(`/${media_type}/${id}`);

      let cast: string[] = [];
      let director = '';
      try {
        const credits = await tmdbFetch<any>(`/${media_type}/${id}/credits`);
        cast = credits.cast?.slice(0, 5).map((actor: any) => actor.name) || [];
        if (media_type === 'movie') {
          director = credits.crew?.find((crewMember: any) => crewMember.job === 'Director')?.name || '';
        }
      } catch (creditsError) {
        console.warn('Erro ao obter elenco.', creditsError);
      }

      return {
        id: detail.id,
        title: detail.title || detail.name,
        name: detail.name,
        media_type,
        overview: detail.overview,
        poster_path: detail.poster_path,
        backdrop_path: detail.backdrop_path,
        release_date: detail.release_date,
        first_air_date: detail.first_air_date,
        vote_average: detail.vote_average,
        vote_count: detail.vote_count,
        genre_ids: detail.genres?.map((genre: Genre) => genre.id) || [],
        genres: detail.genres || [],
        popularity: detail.popularity,
        runtime: detail.runtime,
        episode_run_time: detail.episode_run_time,
        number_of_seasons: detail.number_of_seasons,
        number_of_episodes: detail.number_of_episodes,
        tagline: detail.tagline,
        cast,
        director,
        created_by: detail.created_by?.map((creator: any) => creator.name) || [],
      };
    } catch (error) {
      console.error(`Erro buscando detalhes para id: ${id}`, error);
      throw error;
    }
  },
};
