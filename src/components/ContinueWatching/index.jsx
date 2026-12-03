import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import tmdb from "@/lib/tmdb";
import ContinueRow from "./ContinueRow";

const LIMIT = 20;
const lang = { language: "it-IT" };

async function toItem(row) {
  const tv = row.mediaType === "tv";
  const m = tv
    ? await tmdb.tvShows.details(row.tmdbId, undefined, lang)
    : await tmdb.movies.details(row.tmdbId, undefined, lang);
  const image = m.backdrop_path || m.poster_path;
  return {
    id: `${row.mediaType}-${row.tmdbId}`,
    type: row.mediaType,
    tmdbId: row.tmdbId,
    title: tv ? m.name : m.title,
    episode: tv ? `S${row.seasonId} E${row.episodeId}` : null,
    href: tv
      ? `/watch/${row.tmdbId}/${row.seasonId}/${row.episodeId}`
      : `/watch/${row.tmdbId}`,
    image: image && `https://image.tmdb.org/t/p/w780${image}`,
    time: row.currentTime,
    duration: row.duration,
  };
}

// "Continua a guardare": the user's titles in progress, latest first.
// Renders nothing for guests or when the database is down.
export default async function ContinueWatching() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return null;

  const rows = await prisma.startWatch
    .findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: LIMIT,
    })
    .catch(() => []);
  if (!rows.length) return null;

  // a title TMDB can no longer resolve is skipped, not fatal
  const items = (await Promise.allSettled(rows.map(toItem)))
    .filter((r) => r.status === "fulfilled")
    .map((r) => r.value);
  if (!items.length) return null;

  return <ContinueRow items={items} />;
}
