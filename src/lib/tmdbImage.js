const TMDB_BASE_URL = 'https://image.tmdb.org/t/p';

/**
 * Costruisce l'URL di un'immagine TMDB a partire dal path e dalla dimensione.
 * @param {string | null | undefined} path Path restituito da TMDB (es. "/abc123.jpg")
 * @param {string} size Dimensione TMDB (es. "w342", "w1280", "original")
 * @returns {string | null} URL completo oppure null se il path non è valido
 */
export function tmdbImageUrl(path, size = 'original') {
  if (!path) return null;
  return `${TMDB_BASE_URL}/${size}${path}`;
}

export { TMDB_BASE_URL };

