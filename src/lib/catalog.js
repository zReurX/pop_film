import tmdb from "./tmdb";
import allowedIds from "./allowedIds";

// A TMDB list reduced to titles we can stream and show (they need a poster).
// A failing list renders as an empty rail instead of breaking the page.
export default async function catalog(path, type = null, params = {}) {
  try {
    const res = await tmdb(path, params);
    return (await allowedIds(res.results, type)).filter((m) => m.poster_path);
  } catch {
    return [];
  }
}

// Episodes already out, trimmed to what the episode card shows.
export function airedEpisodes(season) {
  const today = new Date().toISOString().slice(0, 10);
  return (season?.episodes ?? [])
    .filter((e) => e.air_date && e.air_date <= today)
    .map(({ id, name, overview, still_path, episode_number, season_number, runtime }) => ({
      id, name, overview, still_path, episode_number, season_number, runtime,
    }));
}
