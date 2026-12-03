import tmdb from "@/lib/tmdb";
import allowedIds from "@/lib/allowedIds";

const SORTS = {
  popular: "popularity.desc",
  rating: "vote_average.desc",
  recent: { movie: "primary_release_date.desc", tv: "first_air_date.desc" },
};
const int = (v, min, max) => {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) && n >= min && n <= max ? n : undefined;
};

// GET /api/discover?type=movie|tv&genre&year&sort&vote&page
export async function GET(request) {
  const p = request.nextUrl.searchParams;
  const type = p.get("type") === "tv" ? "tv" : "movie";
  const sortKey = SORTS[p.get("sort")] ? p.get("sort") : "popular";
  const sort = SORTS[sortKey][type] ?? SORTS[sortKey];
  const year = int(p.get("year"), 1900, 2100);
  const today = new Date().toISOString().slice(0, 10);

  try {
    const res = await tmdb(`/discover/${type}`, {
      page: int(p.get("page"), 1, 500) ?? 1,
      sort_by: sort,
      with_genres: int(p.get("genre"), 1, 100000),
      "vote_average.gte": int(p.get("vote"), 1, 9),
      // rating sort without a floor surfaces titles with three votes
      "vote_count.gte": sortKey === "rating" ? 200 : 20,
      [type === "tv" ? "first_air_date_year" : "primary_release_year"]: year,
      // "recent" means already out, not announced
      [type === "tv" ? "first_air_date.lte" : "primary_release_date.lte"]: today,
    });
    const results = (await allowedIds(res.results, type)).filter((m) => m.poster_path);
    return Response.json(
      { results, page: res.page, totalPages: Math.min(res.total_pages, 500) },
      { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } }
    );
  } catch {
    return Response.json({ error: "TMDB non disponibile" }, { status: 502 });
  }
}
