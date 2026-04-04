import { TmdbMedia } from "@/types/tmdb";


const TMDB_BASE_URL = 'https://image.tmdb.org/t/p';

/**
 * Costruisce l'URL di un'immagine TMDB a partire dal path e dalla dimensione.
 * @param {string | null | undefined} file_path Path restituito da TMDB (es. "/abc123.jpg")
 * @param {string} file_size Dimensione TMDB (es. "w342", "w1280", "original")
 * @returns {string | null} URL completo oppure null se il path non è valido
 */
export function tmdbImageUrl(file_path: string, file_size: 'original' | 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780' | 'w1280' = 'original') {
  if (!file_path) return null;
  return `${TMDB_BASE_URL}/${file_size}${file_path}`;
}

export { TMDB_BASE_URL };

