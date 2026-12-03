import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { int, MIN_SECONDS, parseProgress } from "@/lib/progress";

async function readJson(request) {
  try {
    // sendBeacon posts text/plain, so parse the raw text
    return JSON.parse(await request.text());
  } catch {
    return null;
  }
}

export async function POST(request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const p = parseProgress(await readJson(request));
  if (!p) return NextResponse.json({ error: "bad request" }, { status: 400 });

  const key = { userId_mediaType_tmdbId: { userId, mediaType: p.type, tmdbId: p.id } };

  if (p.finished) {
    if (p.next) {
      // the series stays in "continue watching", queued on the next episode
      const row = { seasonId: p.next.season, episodeId: p.next.episode, currentTime: 0, duration: 0 };
      await prisma.startWatch.upsert({
        where: key,
        update: row,
        create: { userId, mediaType: p.type, tmdbId: p.id, ...row },
      });
    } else {
      await prisma.startWatch.deleteMany({ where: { userId, mediaType: p.type, tmdbId: p.id } });
    }
    return NextResponse.json({ ok: true });
  }

  if (p.time < MIN_SECONDS || p.duration < MIN_SECONDS)
    return NextResponse.json({ ok: true, skipped: true });

  const row = {
    seasonId: p.season,
    episodeId: p.episode,
    currentTime: Math.min(p.time, p.duration),
    duration: p.duration,
  };
  await prisma.startWatch.upsert({
    where: key,
    update: row,
    create: { userId, mediaType: p.type, tmdbId: p.id, ...row },
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await readJson(request);
  const type = body?.type === "tv" ? "tv" : body?.type === "movie" ? "movie" : null;
  const id = int(body?.id, 1, 1e9);
  if (!type || !id) return NextResponse.json({ error: "bad request" }, { status: 400 });

  await prisma.startWatch.deleteMany({ where: { userId, mediaType: type, tmdbId: id } });
  return NextResponse.json({ ok: true });
}
