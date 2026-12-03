import proxyFetch from "./proxyFetch.js";

// Keeps only titles vixsrc can stream. The catalogues are memoised here for an
// hour; the proxied fetch bypasses Next's data cache, so that TTL is what counts.
const LIST = (type) => `https://vixsrc.to/api/list/${type}/?lang=it`;
const TTL = 60 * 60 * 1000;
let cache = null;

async function catalogue() {
  if (cache && Date.now() - cache.at < TTL) return cache.sets;
  const load = (type) =>
    proxyFetch(LIST(type), { next: { revalidate: 3600 } })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => new Set(list.map((x) => x.tmdb_id)));
  const pending = Promise.all([load("movie"), load("tv")]).then(
    ([movie, tv]) => ({ movie, tv })
  );
  cache = { at: Date.now(), sets: pending };
  // a failed download must not stick for an hour
  pending.catch(() => (cache = null));
  return pending;
}

export default async function allowedIds(array = [], mediaType = null) {
  const sets = await catalogue();
  return array.filter((item) => {
    const type = item?.media_type ?? mediaType;
    return sets[type]?.has(item.id) ?? false;
  });
}
