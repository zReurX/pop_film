import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { preloadStyle } from "next/dist/server/app-render/entry-base";
import { NextRequest, NextResponse } from "next/server";

/**
 * 
 * @param {NextRequest} req 
 * @returns 
 */
export async function POST(req: Request) {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const user = session.user

  const body = await req.json();
  const { tmdbId, isSeries, season, episode, progress, duration } = body;
  if (!tmdbId) return NextResponse.json({ error: "Missing tmdbId" }, { status: 400 });

  const record = await prisma.continueWatching.upsert({
    where: {
      userId_tmdbId: { userId: user.id, tmdbId: String(tmdbId) }
    },
    create: {
      userId: user.id,
      tmdbId: String(tmdbId),
      isSeries: Boolean(isSeries),
      season: season ?? null,
      episode: episode ?? null,
      progress: progress ?? 0,
      duration: duration ?? null
    },
    update: {
      isSeries: Boolean(isSeries),
      season: season ?? null,
      episode: episode ?? null,
      progress,
      duration: duration ?? null
    }
  });

  return NextResponse.json(record);
}
