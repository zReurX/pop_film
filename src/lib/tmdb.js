// Server-only TMDB client. Uses Next's fetch so every response lands in the
// data cache (shared across requests and deploys on Vercel); the token never
// reaches the browser.
const BASE = "https://api.themoviedb.org/3";
const HOUR = 3600;

export default async function tmdb(path, params = {}, revalidate = HOUR) {
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries({ language: "it-IT", ...params }))
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.TMDB_API_TOKEN}` },
    next: { revalidate },
  });
  if (!res.ok) throw new Error(`TMDB ${res.status} on ${path}`);
  return res.json();
}

// Full-size TMDB url: the image loader swaps `original` for the width needed.
export const img = (path) =>
  path ? `https://image.tmdb.org/t/p/original${path}` : null;

export const titleOf = (m) => m?.title ?? m?.name ?? "";
export const yearOf = (m) =>
  (m?.release_date || m?.first_air_date || "").slice(0, 4);
export const typeOf = (m, fallback) =>
  m?.media_type ?? fallback ?? (m?.first_air_date ? "tv" : "movie");
