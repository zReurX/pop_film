import { NextRequest, NextResponse } from "next/server";
import { getNextEpisodeInfo } from "@/lib/getNextEpisodeInfo"; // implementa questa funzione

/**
 * 
 * @param {NextRequest} req 
 * @returns {Promise<NextResponse>}
 */
export async function GET(req) {
  const url = new URL(req.url);
  const tmdbId = url.searchParams.get("tmdbId");
  const season = Number(url.searchParams.get("season") ?? 0);
  const episode = Number(url.searchParams.get("episode") ?? 0);

  if (!tmdbId) return NextResponse.json({ error: "Missing tmdbId" }, { status: 400 });

  // getNextEpisodeInfo deve restituire { season: number, episode: number, hlsUrl?: string } o null
  const next = await getNextEpisodeInfo(tmdbId, season, episode);
  return NextResponse.json({ next });
}
