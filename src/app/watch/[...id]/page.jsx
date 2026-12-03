import { getStreamUrl } from "@/lib/vixsrc";
import tmdb from "@/lib/tmdb";
import Player from "@/components/Player";

const IMG = "https://image.tmdb.org/t/p/original";
const lang = { language: "it-IT" };

async function movieMeta(id) {
  const m = await tmdb.movies.details(id, undefined, lang);
  return {
    title: m.title,
    subtitle: m.release_date?.slice(0, 4),
    poster: m.backdrop_path && IMG + m.backdrop_path,
    backHref: `/movie/${id}`,
  };
}

async function tvMeta(id, s, e) {
  const [show, season] = await Promise.all([
    tmdb.tvShows.details(id, undefined, lang),
    tmdb.tvSeasons.details({ tvShowID: id, seasonNumber: s }, undefined, lang),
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
    poster: IMG + (ep?.still_path || show.backdrop_path),
    backHref: `/tv/${id}`,
    next: next && {
      href: `/watch/${id}/${next.s}/${next.e}`,
      label: `S${next.s} E${next.e}${next.name ? ` · ${next.name}` : ""}`,
      image: next.still && `https://image.tmdb.org/t/p/w300${next.still}`,
    },
  };
}

async function page({ params }) {
  const { id } = await params;
  const [tmdbId, s, e] = id;
  const type = id.length > 1 ? "tv" : "movie";

  const [stream, meta] = await Promise.all([
    getStreamUrl({ type, id: tmdbId, season: s, episode: e }).catch(() => null),
    (type === "tv" ? tvMeta(tmdbId, Number(s), Number(e)) : movieMeta(tmdbId))
      // metadata is cosmetic: the video still plays without it
      .catch(() => ({ title: "", backHref: "/" })),
  ]);

  return (
    <Player
      key={id.join("/")}
      mediaKey={id.join("-")}
      servers={stream?.servers}
      thumbnails={stream?.thumbnails}
      creditsAt={stream?.creditsAt}
      {...meta}
    />
  );
}

export default page;
