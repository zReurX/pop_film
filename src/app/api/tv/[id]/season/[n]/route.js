import tmdb from "@/lib/tmdb";
import { airedEpisodes } from "@/lib/catalog";

// GET /api/tv/:id/season/:n → aired episodes of one season
export async function GET(_request, { params }) {
  const { id, n } = await params;
  if (!/^\d+$/.test(id) || !/^\d+$/.test(n)) return Response.json({ error: "bad id" }, { status: 400 });
  try {
    const season = await tmdb(`/tv/${id}/season/${n}`);
    return Response.json(
      { episodes: airedEpisodes(season) },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
    );
  } catch {
    return Response.json({ error: "Stagione non disponibile" }, { status: 502 });
  }
}

