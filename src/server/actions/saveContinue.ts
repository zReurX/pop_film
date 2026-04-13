"use server";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type continueType = {
  tmdbId: number;
  isSeries: boolean;
  season?: number;
  episode?: number;
  progress?: number;
  duration?: number;
};

export async function saveContinue({
  tmdbId,
  isSeries,
  season,
  episode,
  progress,
  duration,
}: continueType) {
  console.log("Inizio salvataggio del tempo");
  const session = await getSession();
  
  if (!session) return console.log("Errore di autenticazione");

  const user = session.user

  if (!tmdbId) return console.error("TMDB è nullo");

  const record = await prisma.continueWatching.upsert({
    where: {
      userId_tmdbId: { tmdbId: String(tmdbId), userId: user.id },
    },
    create: {
      userId: user.id,
      tmdbId: String(tmdbId),
      isSeries: Boolean(isSeries),
      season: season ?? null,
      episode: episode ?? null,
      progress: progress ?? 0,
      duration: duration ?? null,
    },
    update: {
      isSeries: Boolean(isSeries),
      season: season ?? null,
      episode: episode ?? null,
      progress,
      duration: duration ?? null,
    },
  });
  console.log("Aggiornato record: ", record);

  return record;
}
