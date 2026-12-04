// lib/getNextEpisodeInfo.ts

import { tvShowsDetails, tvShowsSeason } from "./tmdb";

async function getSeasonData(id: number, seasonNumber: number) {
  try {
    return await tvShowsSeason(id, seasonNumber);
  } catch (err) {
    if (err instanceof Error)
      console.error(
        `Error fetching season ${seasonNumber} for tv/${id}:`,
        err?.message ?? err,
      );
    return null;
  }
}

function findNextEpisodeInSeason(
  episodes: any[],
  seasonNumber: number,
  episodeNumber: number,
) {
  if (episodeNumber >= episodes.length) return null;

  const nextEpisode = episodes[episodeNumber];
  return {
    season: seasonNumber,
    episode: episodeNumber + 1,
    title: nextEpisode?.name ?? null,
    air_date: nextEpisode?.air_date ?? null,
  };
}

function findFirstEpisodeInSeason(seasonNumber: number, episodes: any[]) {
  if (episodes.length === 0) return null;

  const first = episodes[0];
  return {
    season: seasonNumber,
    episode: 1,
    title: first?.name ?? null,
    air_date: first?.air_date ?? null,
  };
}

/**
 * Restituisce il prossimo episodio disponibile per una serie TMDB.
 * - tmdbId: id TMDB della serie (string | number)
 * - seasonNumber: stagione corrente (number)
 * - episodeNumber: episodio corrente (number)
 */
export async function getNextEpisodeInfo(
  tmdbId: number,
  seasonNumber: number,
  episodeNumber: number,
) {
  const id = Number(tmdbId);
  if (Number.isNaN(id)) return null;

  try {
    const tvDetails = await tvShowsDetails(id);
    if (!tvDetails) return null;

    const totalSeasons = Number(tvDetails.number_of_seasons ?? 0);

    const seasonData = await getSeasonData(id, seasonNumber);
    if (seasonData?.episodes) {
      const nextInSeason = findNextEpisodeInSeason(
        seasonData.episodes,
        seasonNumber,
        episodeNumber,
      );
      if (nextInSeason) return nextInSeason;
    }

    const nextSeasonNumber = seasonNumber + 1;
    if (nextSeasonNumber > totalSeasons) return null;

    const nextSeason = await getSeasonData(id, nextSeasonNumber);
    if (nextSeason?.episodes) {
      return findFirstEpisodeInSeason(nextSeasonNumber, nextSeason.episodes);
    }

    return null;
  } catch (error) {
    console.error("getNextEpisodeInfo error:", error);
    return null;
  }
}

export default getNextEpisodeInfo;
