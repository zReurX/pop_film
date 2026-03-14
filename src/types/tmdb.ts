// ==========================
// TIPI TMDB CONDIVISI
// ==========================

import { MediaType } from "tmdb-ts";

export interface Genre {
  id: number;
  name: string;
}

export interface ProductionCompany {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

export interface Network {
  id: number;
  name: string;
  logo_path: string | null;
}

export interface Season {
  id: number;
  name: string;
  season_number: number;
  episode_count: number;
  air_date: string | null;
  overview: string;
  poster_path: string | null;
}

export interface Episode {
  id: number;
  name: string;
  overview: string;
  episode_number: number;
  season_number: number;
  air_date: string;
  still_path: string | null;
  show_id: number;
  vote_average: number;
}

/** Tipo unificato per Film e Serie TV (come restituito dalle API TMDB) */
export interface TmdbMedia  {
  
  id: number;
  title?: string;              // solo per i film
  name?: string;               // solo per le serie TV
  overview: string;
  poster_path?: string | null;  // opzionale: Recommendation di tmdb-ts non lo garantisce
  backdrop_path?: string | null;
  vote_average: number;
  adult?: boolean;
  release_date?: string;       // solo per i film
  first_air_date?: string;     // solo per le serie TV
  media_type?: 'movie' | 'tv';
  // Campi dettaglio film
  runtime?: number;
  budget?: number;
  revenue?: number;
  status?: string;
  original_language?: string;
  genres?: Genre[];
  production_companies?: ProductionCompany[];
  // Campi dettaglio serie TV
  number_of_seasons?: number;
  number_of_episodes?: number;
  episode_run_time?: number[];
  networks?: Network[];
}

/** Mappa stagione -> lista episodi, usata da HeroEpisodi */
export type EpisodesMap = Record<number, Episode[]>;

/** Tipo per il watch progress salvato via API */
export interface WatchInfo {
  tmdbId: number;
  isSeries: boolean;
  season?: number;
  episode?: number;
}
