import tmdb from "@/lib/tmdb";
import allowedIds from "@/lib/allowedIds";

// GET /api/search?q=&type=all|movie|tv&page
export async function GET(request) {
  const p = request.nextUrl.searchParams;
  const q = (p.get("q") ?? "").trim().slice(0, 100);
  const type = ["movie", "tv"].includes(p.get("type")) ? p.get("type") : null;
  const page = Math.min(Math.max(Number.parseInt(p.get("page"), 10) || 1, 1), 500);
  if (!q) return Response.json({ results: [], page: 1, totalPages: 0 });

  try {
    const res = await tmdb(`/search/${type ?? "multi"}`, { query: q, page, include_adult: false }, 600);
    const results = (await allowedIds(res.results, type)).filter((m) => m.poster_path);
    return Response.json(
      { results, page: res.page, totalPages: Math.min(res.total_pages, 500) },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
    );
  } catch {
    return Response.json({ error: "Ricerca non disponibile" }, { status: 502 });
  }
}
