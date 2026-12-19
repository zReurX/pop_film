import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Play, Star } from "lucide-react";
import tmdb, { img, titleOf, yearOf } from "@/lib/tmdb";
import allowedIds from "@/lib/allowedIds";
import { airedEpisodes } from "@/lib/catalog";
import MediaRail from "@/components/MediaRail";
import Rail from "@/components/Rail";
import FadeImage from "@/components/media/FadeImage";
import TrailerButton from "./TrailerButton";
import { isTV } from "@/lib/isTV";
import Seasons from "./Seasons";

// One request per title: every extra block rides on append_to_response.
const APPEND = {
  movie: "credits,videos,watch/providers,recommendations,similar,release_dates",
  tv: "aggregate_credits,videos,watch/providers,recommendations,similar,content_ratings",
};

export const getDetails = (type, id) =>
  tmdb(`/${type}/${id}`, { append_to_response: APPEND[type], include_video_language: "it,en,null" });

const compact = new Intl.NumberFormat("it-IT", { notation: "compact" });
const usd = new Intl.NumberFormat("it-IT", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat("it-IT", { dateStyle: "long" });
const lang = new Intl.DisplayNames(["it"], { type: "language" });
const duration = (min) => (min ? `${Math.floor(min / 60) ? `${Math.floor(min / 60)} h ` : ""}${min % 60} min` : null);
const dateOf = (s) => (s ? day.format(new Date(s)) : null);

function certification(d, type) {
  const pick = (list, get) =>
    ["IT", "US"].map((c) => get(list?.find((r) => r.iso_3166_1 === c))).find(Boolean);
  return type === "movie"
    ? pick(d.release_dates?.results, (r) => r?.release_dates?.find((x) => x.certification)?.certification)
    : pick(d.content_ratings?.results, (r) => r?.rating);
}

function trailerOf(videos) {
  const yt = (videos?.results ?? []).filter((v) => v.site === "YouTube");
  const rank = (v) => (v.type === "Trailer" ? 0 : v.type === "Teaser" ? 1 : 2) + (v.iso_639_1 === "it" ? 0 : 0.5) - (v.official ? 0.1 : 0);
  return yt.sort((a, b) => rank(a) - rank(b))[0] ?? null;
}

export default async function DetailView({ type, id }) {
  if (!/^\d+$/.test(id)) notFound();
  const d = await getDetails(type, id).catch((e) => (String(e).includes("404") ? null : Promise.reject(e)));
  if (!d) notFound();

  const tv = type === "tv";
  const title = titleOf(d);
  const seasons = tv ? (d.seasons ?? []).filter((s) => s.season_number > 0 && s.episode_count > 0 && s.air_date) : [];
  const firstSeason = seasons[0]?.season_number;

  const [recommended, similar, firstEpisodes] = await Promise.all([
    allowedIds(d.recommendations?.results ?? [], type),
    allowedIds(d.similar?.results ?? [], type),
    tv && firstSeason != null ? tmdb(`/tv/${id}/season/${firstSeason}`).then(airedEpisodes).catch(() => []) : null,
  ]);

  const credits = tv ? d.aggregate_credits : d.credits;
  const cast = (credits?.cast ?? []).slice(0, 20);
  const crew = credits?.crew ?? [];
  const byJob = (...jobs) =>
    [...new Set(crew.filter((c) => (c.job ? jobs.includes(c.job) : c.jobs?.some((j) => jobs.includes(j.job)))).map((c) => c.name))].slice(0, 3);
  const providers = d["watch/providers"]?.results?.IT;
  const trailer = trailerOf(d.videos);
  const cert = certification(d, type);
  const vote = d.vote_average ? d.vote_average.toFixed(1) : null;
  const playHref = tv ? (firstSeason != null ? `/watch/${id}/${firstSeason}/1` : null) : `/watch/${id}`;

  const meta = [
    yearOf(d),
    tv
      ? [d.number_of_seasons && `${d.number_of_seasons} ${d.number_of_seasons === 1 ? "stagione" : "stagioni"}`, d.number_of_episodes && `${d.number_of_episodes} episodi`].filter(Boolean).join(" · ")
      : duration(d.runtime),
  ].filter(Boolean);

  const facts = [
    [tv ? "Ideata da" : "Regia", tv ? d.created_by?.map((c) => c.name).join(", ") : byJob("Director").join(", ")],
    ["Sceneggiatura", tv ? null : byJob("Screenplay", "Writer").join(", ")],
    ["Musiche", byJob("Original Music Composer").join(", ")],
    ["Titolo originale", (d.original_title ?? d.original_name) !== title ? d.original_title ?? d.original_name : null],
    [tv ? "Prima messa in onda" : "Uscita", dateOf(d.release_date ?? d.first_air_date)],
    tv && ["Ultimo episodio", dateOf(d.last_air_date)],
    ["Stato", d.status],
    ["Lingua originale", d.original_language ? lang.of(d.original_language) : null],
    tv && ["Rete", d.networks?.map((n) => n.name).join(", ")],
    !tv && ["Budget", d.budget ? usd.format(d.budget) : null],
    !tv && ["Incassi", d.revenue ? usd.format(d.revenue) : null],
    ["Produzione", d.production_companies?.slice(0, 3).map((c) => c.name).join(", ")],
  ].filter((f) => f && f[1]);

  const providerGroups = [
    ["Abbonamento", providers?.flatrate],
    ["Noleggio", providers?.rent],
    ["Acquisto", providers?.buy],
  ].filter(([, list]) => list?.length);

  return (
    <main className="flex flex-col gap-10 pt-2 md:gap-14 md:pt-4">
      {/* hero */}
      <section className="relative -mx-4 overflow-hidden bg-neutral-950 text-white md:mx-0 md:rounded-3xl">
        {d.backdrop_path && (
          <Image
            src={img(d.backdrop_path)}
            alt=""
            fill
            priority
            sizes="(min-width: 1400px) 1400px, 100vw"
            className="kenburns object-cover object-[70%_center]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/50 to-transparent" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-neutral-950/90 via-neutral-950/40 to-transparent md:block" />

        <div className="relative flex min-h-[72svh] flex-col justify-end p-5 pt-40 md:min-h-[620px] md:flex-row md:items-end md:justify-start md:p-12">
          {d.poster_path && (
            <div className="enter relative hidden aspect-[2/3] w-56 shrink-0 overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/15 md:mr-10 md:block lg:w-64">
              <Image src={img(d.poster_path)} alt={`Locandina di ${title}`} fill sizes="256px" className="object-cover" />
            </div>
          )}
          <div className="max-w-2xl">
            {d.tagline && (
              <p className="enter mb-2 text-sm text-white/70 italic md:text-base" style={{ "--i": 1 }}>
                {d.tagline}
              </p>
            )}
            <h1 className="enter text-4xl leading-[1.05] font-bold tracking-tight text-balance md:text-6xl" style={{ "--i": 1 }}>
              {title}
            </h1>
            <div className="enter mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-white/80" style={{ "--i": 2 }}>
              {vote && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
                  {vote}
                  <span className="font-normal text-white/60">({compact.format(d.vote_count)} voti)</span>
                </span>
              )}
              {meta.map((x) => <span key={x}>{x}</span>)}
              {cert && <span className="rounded border border-white/40 px-1.5 text-xs font-semibold">{cert}</span>}
            </div>
            {d.genres?.length > 0 && (
              <ul className="enter mt-4 flex flex-wrap gap-2" style={{ "--i": 3 }}>
                {d.genres.map((g) => (
                  <li key={g.id} className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/15 backdrop-blur">
                    {g.name}
                  </li>
                ))}
              </ul>
            )}
            {d.overview && (
              <p className="enter mt-5 text-sm leading-relaxed text-white/85 md:text-base" style={{ "--i": 4 }}>
                {d.overview}
              </p>
            )}
            <div className="enter mt-6 flex flex-wrap gap-3" style={{ "--i": 5 }}>
              {playHref && (
                <Link href={playHref} className="pop-press inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-black shadow-lg transition-colors hover:bg-white/85">
                  <Play className="size-5 fill-current" /> {tv ? `Guarda S${firstSeason} E1` : "Riproduci"}
                </Link>
              )}
              {/* TV: the remote cannot reach inside the YouTube iframe */}
              {trailer && !isTV && <TrailerButton videoKey={trailer.key} title={title} />}
            </div>
          </div>
        </div>
      </section>

      {providerGroups.length > 0 && (
        <section className="reveal">
          <h2 className="mb-3 text-xl font-semibold tracking-tight md:text-2xl">Disponibile anche su</h2>
          <div className="flex flex-wrap gap-x-10 gap-y-4">
            {providerGroups.map(([label, list]) => (
              <div key={label}>
                <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
                <ul className="flex flex-wrap gap-2">
                  {list.map((p) => (
                    <li key={p.provider_id} title={p.provider_name}>
                      <Image src={img(p.logo_path)} alt={p.provider_name} width={44} height={44} className="rounded-xl shadow-sm ring-1 ring-black/5 dark:ring-white/10" />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {/* TMDB terms: watch-provider data comes from JustWatch */}
          <p className="mt-3 text-xs text-muted-foreground">Dati sulle piattaforme forniti da JustWatch.</p>
        </section>
      )}

      {tv && firstEpisodes && (
        <Seasons
          showId={Number(id)}
          seasons={seasons.map(({ season_number, name, episode_count }) => ({ season_number, name, episode_count }))}
          initial={{ season: firstSeason, episodes: firstEpisodes }}
        />
      )}

      {cast.length > 0 && (
        <Rail title="Cast" variant="person">
          {cast.map((p) => (
            <figure key={p.id}>
              <div className="shimmer relative aspect-[3/4] overflow-hidden rounded-2xl ring-1 ring-black/5 dark:ring-white/10">
                {p.profile_path && (
                  <FadeImage src={img(p.profile_path)} alt="" fill sizes="(min-width: 1024px) 150px, 30vw" className="object-cover" />
                )}
              </div>
              <figcaption className="mt-2">
                <p className="truncate text-sm font-medium">{p.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {p.character ?? p.roles?.[0]?.character}
                </p>
              </figcaption>
            </figure>
          ))}
        </Rail>
      )}

      {facts.length > 0 && (
        <section className="reveal">
          <h2 className="mb-4 text-xl font-semibold tracking-tight md:text-2xl">Dettagli</h2>
          <dl className="grid gap-x-8 gap-y-5 rounded-2xl border bg-card p-5 sm:grid-cols-2 md:p-8 lg:grid-cols-3">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{k}</dt>
                <dd className="mt-1 text-sm font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <MediaRail title="Consigliati per te" items={recommended.filter((m) => m.poster_path)} type={type} />
      <MediaRail title={tv ? "Serie simili" : "Film simili"} items={similar.filter((m) => m.poster_path && !recommended.some((r) => r.id === m.id))} type={type} />
    </main>
  );
}

export async function detailMetadata(type, id) {
  const d = await getDetails(type, id).catch(() => null);
  if (!d) return { title: "PopFilm" };
  return {
    title: `${titleOf(d)} · PopFilm`,
    description: d.overview?.slice(0, 160),
    openGraph: d.backdrop_path ? { images: [`https://image.tmdb.org/t/p/w1280${d.backdrop_path}`] } : undefined,
  };
}

