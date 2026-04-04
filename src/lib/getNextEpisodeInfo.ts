// lib/getNextEpisodeInfo.ts

import tmdb from "./tmdb";



/**
 * Restituisce il prossimo episodio disponibile per una serie TMDB.
 * - tmdbId: id TMDB della serie (string | number)
 * - seasonNumber: stagione corrente (number)
 * - episodeNumber: episodio corrente (number)
 */
export async function getNextEpisodeInfo(
  tmdbId: number,
  seasonNumber: number,
  episodeNumber: number
) {
  const id = Number(tmdbId);
  if (Number.isNaN(id)) return null;

  try {
    // 1) Prendi i dettagli della serie (numero di stagioni)
    const tvDetails = await tmdb.tvShows.details(id);
    if (!tvDetails) return null;

    const totalSeasons = Number(tvDetails.number_of_seasons ?? 0);

    // 2) Prendi la stagione corrente e i suoi episodi
    let seasonData;
    try {
      seasonData = await tmdb.tvShows.season(id, seasonNumber);
    } catch (err) {
      // se non trovi la stagione corrente, la gestiamo più avanti cercando stagioni successive
      console.error(`E rore fetching season ${seasonNumber} for tv/${id}:`, err?.message ?? err);
      seasonData = null;
    }

    if (seasonData && Array.isArray(seasonData.episodes)) {
      const episodes = seasonData.episodes;
      const maxEpisode = episodes.length;

      // se esiste un episodio successivo nella stessa stagione
      if (episodeNumber < maxEpisode) {
        const nextEpIndex = episodeNumber; // zero-based index per episodes array
        const nextEpisode = episodes[nextEpIndex];
        return {
          season: seasonNumber,
          episode: episodeNumber + 1,
          title: nextEpisode?.name ?? null,
          air_date: nextEpisode?.air_date ?? null,
        };
      }
    }

    // 3) Se non c'è episodio successivo nella stessa stagione, cerca solo la stagione successiva
    const nextSeasonNumber = seasonNumber + 1;
    if (nextSeasonNumber > totalSeasons) {
      return null;
    }

    try {
      const nextSeason = await tmdb.tvShows.season(id, nextSeasonNumber);
      if (nextSeason && Array.isArray(nextSeason.episodes)) {
        const nextEpisodes = nextSeason.episodes;
        if (nextEpisodes.length > 0) {
          const first = nextEpisodes[0];
          return {
            season: nextSeasonNumber,
            episode: 1,
            title: first?.name ?? null,
            air_date: first?.air_date ?? null,
          };
        }
      }
    } catch (err) {
      console.warn(
        `Errore fetching season ${nextSeasonNumber} for tv/${id}:`,
        err?.message ?? err
      );
    }

    /*
    const MAX_SEASONS_TO_CHECK = Math.max(totalSeasons, seasonNumber + 5);
    for (let s = seasonNumber + 1; s <= MAX_SEASONS_TO_CHECK; s++) {
      try {
        const nextSeason = await tmdb.tv.getSeason({ tv_id: id, season_number: s });
        if (!nextSeason || !Array.isArray(nextSeason.episodes)) continue;

        const nextEpisodes = nextSeason.episodes;
        if (nextEpisodes.length > 0) {
          const first = nextEpisodes[0];
          return {
            season: s,
            episode: 1,
            title: first?.name ?? null,
            air_date: first?.air_date ?? null,
          };
        }
      } catch (err) {
        // se TMDB risponde 404 per una stagione mancante, continuiamo la ricerca
        // per altri errori logghiamo e continuiamo
        console.warn(`Errore fetching season ${s} for tv/${id}:`, err?.message ?? err);
        continue;
      }
    }
    */

    // 4) Nessun episodio successivo trovato
    return null;
  } catch (error) {
    console.error("getNextEpisodeInfo error:", error);
    return null;
  }
}

export default getNextEpisodeInfo;
