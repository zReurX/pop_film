import { unstable_cache } from "next/cache";
import proxyFetch from "./proxyFetch.js";

// Keeps only titles vixsrc can stream. The two catalogues cost ~200 kB of proxy
// quota per download, so only their ids are kept in Next's data cache, shared by
// every server instance and refreshed once a day; each instance memoises the Sets.
const LIST = (type) => `https://vixsrc.to/api/list/${type}/?lang=it`;
const TTL = 60 * 60 * 1000;
let cache = null;

const loadIds = unstable_cache(
  async () => {
    const load = async (type) => {
      const r = await proxyFetch(LIST(type), { cache: "no-store" });
      // throwing keeps a failed download out of the data cache
      if (!r.ok) throw new Error(`vixsrc list ${type}: ${r.status}`);
      return (await r.json()).map((x) => x.tmdb_id).filter(Boolean);
    };
    const [movie, tv] = await Promise.all([load("movie"), load("tv")]);
    return { movie, tv };
  },
  ["vixsrc-catalogue"],
  { revalidate: 24 * 60 * 60 }
);

async function catalogue() {
  if (cache && Date.now() - cache.at < TTL) return cache.sets;
  const pending = loadIds().then(
    ({ movie, tv }) => ({ movie: new Set(movie), tv: new Set(tv) }),
    (err) => {
      console.error("vixsrc catalogue unavailable:", err.message);
      cache = null; // a failed download must not stick for an hour
      return { movie: new Set(), tv: new Set() };
    }
  );
  cache = { at: Date.now(), sets: pending };
  return pending;
}

export default async function allowedIds(array = [], mediaType = null) {
  const sets = await catalogue();
  return array.filter((item) => {
    const type = item?.media_type ?? mediaType;
    return sets[type]?.has(item.id) ?? false;
  });
}
