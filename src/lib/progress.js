export const MIN_SECONDS = 15; // a title opened for a few seconds is not "in progress"
const MAX_SECONDS = 24 * 3600;

export const int = (v, min = 0, max = MAX_SECONDS) =>
  Number.isFinite(v) && v >= min && v <= max ? Math.floor(v) : null;

// Client input is untrusted: accept only known types and bounded integers.
export function parseProgress(body) {
  if (!body || typeof body !== "object") return null;
  const type = body.type === "tv" ? "tv" : body.type === "movie" ? "movie" : null;
  const id = int(body.id, 1, 1e9);
  if (!type || !id) return null;
  const tv = type === "tv";
  const season = tv ? int(body.season, 0, 1000) : null;
  const episode = tv ? int(body.episode, 1, 10000) : null;
  if (tv && (season === null || episode === null)) return null;
  const next =
    tv && body.next
      ? { season: int(body.next.season, 0, 1000), episode: int(body.next.episode, 1, 10000) }
      : null;
  return {
    type,
    id,
    season,
    episode,
    time: int(body.time) ?? 0,
    duration: int(body.duration) ?? 0,
    finished: body.finished === true,
    next: next?.season !== null && next?.episode ? next : null,
  };
}

