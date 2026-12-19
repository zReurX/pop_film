import { getStreamUrl } from "@/lib/vixsrc";
import tmdb from "@/lib/tmdb";
import Player from "@/components/Player";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { airedEpisodes } from "@/lib/catalog";

// full-screen poster: w1280 is sharp enough and a fraction of "original"
const IMG = "https://image.tmdb.org/t/p/w1280";

async function movieMeta(id) {
  const m = await tmdb(`/movie/${id}`);
  return {
    title: m.title,
    subtitle: m.release_date?.slice(0, 4),
    overview: m.overview,
    poster: m.backdrop_path && IMG + m.backdrop_path,
    backHref: `/movie/${id}`,
  };
}

async function tvMeta(id, s, e) {
  const [show, season] = await Promise.all([
    tmdb(`/tv/${id}`),
    tmdb(`/tv/${id}/season/${s}`),
  ]);
  const ep = season.episodes?.find((x) => x.episode_number === e);
  const nextInSeason = season.episodes?.find((x) => x.episode_number === e + 1);
  const nextSeason = show.seasons?.find(
    (x) => x.season_number === s + 1 && x.episode_count > 0
  );
  const next = nextInSeason
    ? { s, e: e + 1, name: nextInSeason.name, still: nextInSeason.still_path }
    : nextSeason && { s: s + 1, e: 1, name: null, still: nextSeason.poster_path };

  return {
    title: show.name,
    subtitle: `S${s} E${e}${ep?.name ? ` · ${ep.name}` : ""}`,
    overview: ep?.overview || show.overview,
    poster: IMG + (ep?.still_path || show.backdrop_path),
    backHref: `/tv/${id}`,
    // episode panel inside the player: this season ships with the page
    episodes: {
      showId: Number(id),
      season: s,
      episode: e,
      seasons: (show.seasons ?? [])
        .filter((x) => x.season_number > 0 && x.episode_count > 0 && x.air_date)
        .map(({ season_number, name, episode_count }) => ({ season_number, name, episode_count })),
      list: airedEpisodes(season),
    },
    next: next && {
      season: next.s,
      episode: next.e,
      href: `/watch/${id}/${next.s}/${next.e}`,
      label: `S${next.s} E${next.e}${next.name ? ` · ${next.name}` : ""}`,
      image: next.still && `https://image.tmdb.org/t/p/w300${next.still}`,
    },
  };
}

// Saved position for this exact movie or episode (logged-in users only).
async function savedTime(userId, type, tmdbId, s, e) {
  if (!userId) return null;
  const row = await prisma.startWatch
    .findUnique({
      where: { userId_mediaType_tmdbId: { userId, mediaType: type, tmdbId } },
    })
    .catch(() => null); // resume is a bonus: never block playback on the db
  if (!row || (type === "tv" && (row.seasonId !== s || row.episodeId !== e)))
    return null;
  return row.currentTime;
}

async function page({ params }) {
  const { id } = await params;
  const [tmdbId, s, e] = id;
  const type = id.length > 1 ? "tv" : "movie";
  const media = {
    type,
    id: Number(tmdbId),
    season: type === "tv" ? Number(s) : null,
    episode: type === "tv" ? Number(e) : null,
  };
  const session = await auth();
  const userId = session?.user?.id;

  const [stream, meta, startTime] = await Promise.all([
      getStreamUrl({ type, id: tmdbId, season: s, episode: e })
          // logged so a provider failure is visible in the Vercel logs
          .catch((err) => (console.error("stream unavailable:", err.message), null)),
    (type === "tv" ? tvMeta(tmdbId, Number(s), Number(e)) : movieMeta(tmdbId))
      // metadata is cosmetic: the video still plays without it
      .catch(() => ({ title: "", backHref: "/" })),
    savedTime(userId, type, media.id, media.season, media.episode),
  ]);

  return (
    <Player
      key={id.join("/")}
      media={media}
      saveProgress={Boolean(userId)}
      startTime={startTime}
      mediaKey={id.join("-")}
      servers={stream?.servers}
      thumbnails={stream?.thumbnails}
      creditsAt={stream?.creditsAt}
      subtitles={stream?.subtitles}
      {...meta}
    />
  );
}

export default page;
