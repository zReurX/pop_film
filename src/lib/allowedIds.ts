import { unstable_cache } from "next/cache";
import { MediaType } from "tmdb-ts";

interface VixSrcItem {
  tmdb_id: number;
}

/**
 * Fetch generic IDS from internal API and cache them.
 * Returning an array because Sets are not serializable by unstable_cache.
 */
const fetchVixIds = async (type: string) => {
  const res = await fetch(`https://vixsrc.to/api/list/${type}?lang=it`);
  if (!res.ok) throw new Error(`vixsrc ${type} list error: ${res.status}`);
  const data: VixSrcItem[] = await res.json();
  // Return plain array for serialization
  return data.map((item) => item.tmdb_id);
};

/**
 * Cached version of the fetching logic.
 * Changed tags to v2 to force a refresh from the previous corrupted cache (which stored non-iterable Sets as {}).
 */
const getCachedMovieIds = unstable_cache(
  async () => fetchVixIds("movie"),
  ["vix-movie-ids-v2"],
  { revalidate: 3600 },
);

const getCachedTvIds = unstable_cache(
  async () => fetchVixIds("tv"),
  ["vix-tv-ids-v2"],
  { revalidate: 3600 },
);

/**
 * Filters an array of TMDB results based on available IDs in the external provider.
 *
 * @template T
 * @param {T[]} array - The array of TMDB results
 * @param {"movie" | "tv" | null} fallbackMediaType - Fallback type if media_type is missing
 * @returns {Promise<T[]>} - Filtered array
 */
export default async function allowedIds<
  T extends { media_type?: MediaType; id: number },
>(array: T[], fallbackMediaType?: "tv" | "movie"): Promise<T[]> {
  if (!Array.isArray(array) || array.length === 0) return [];

  const needMovie =
    fallbackMediaType === "movie" ||
    array.some((i) => i.media_type === "movie");
    
  const needTv =
    fallbackMediaType === "tv" ||
    array.some((i) => i.media_type === "tv");

  // Fetch arrays from cache
  const [movieArray, tvArray] = await Promise.all([
    needMovie ? getCachedMovieIds().catch(() => null) : Promise.resolve(null),
    needTv ? getCachedTvIds().catch(() => null) : Promise.resolve(null),
  ]);

  // Re-hydrate Sets for fast lookup.
  // Added safe check Array.isArray to avoid corrupted cache issues.
  const movieIds = Array.isArray(movieArray) ? new Set(movieArray) : null;
  const tvIds = Array.isArray(tvArray) ? new Set(tvArray) : null;

  // If we needed them but they failed/corrupted, we can decide strategy.
  // Here we return the original array to avoid a blank page.
  if ((needMovie && !movieIds) || (needTv && !tvIds)) {
    console.warn(
      "allowedIds: Cache missing or corrupted, returning original array.",
    );
    // return array; // Option A: return everything
  }

  return array.filter((item) => {
    const type = item?.media_type || fallbackMediaType;

    if (type === "movie") {
      return movieIds ? movieIds.has(item.id) : true;
    }
    if (type === "tv") {
      return tvIds ? tvIds.has(item.id) : true;
    }

    return false;
  });
}
