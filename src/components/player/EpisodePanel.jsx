"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ListVideo, X } from "lucide-react";
import { DefaultTooltip } from "@vidstack/react/player/layouts/default";
import useSeasonEpisodes from "@/components/detail/useSeasonEpisodes";
import { img } from "@/lib/tmdb";
import { cn } from "@/lib/utils";

export function EpisodesButton({ onClick }) {
  return (
    <DefaultTooltip content="Episodi">
      <button type="button" className="vds-button" onClick={onClick} aria-label="Episodi" aria-haspopup="dialog">
        <ListVideo className="vds-icon" />
      </button>
    </DefaultTooltip>
  );
}

// Side panel inside the player (so it also works in fullscreen): season
// chips and the episode list, the one playing highlighted and in view.
export default function EpisodePanel({ data, title, open, onClose }) {
  const { showId, season: playingSeason, episode: playingEpisode, seasons, list } = data;
  const { current, episodes, status, pick } = useSeasonEpisodes(showId, { season: playingSeason, episodes: list });
  const closeRef = useRef(null);
  const playingRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });
    playingRef.current?.scrollIntoView({ block: "center" });
    // capture phase: Escape closes the panel before the player reacts to it
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      opener?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  return (
    <div
      inert={!open}
      // overflow-hidden: the closed panel sits off to the right and must not widen the page
      className={cn("absolute inset-0 z-30 overflow-hidden", open ? "visible" : "invisible transition-[visibility] delay-500")}
      // keys typed in the panel must not reach the player's shortcuts
      onKeyDown={(e) => e.key !== "Escape" && e.stopPropagation()}
    >
      <div
        aria-hidden
        onClick={onClose}
        className={cn("absolute inset-0 bg-black/50 transition-opacity duration-500", open ? "opacity-100" : "opacity-0")}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Episodi di ${title}`}
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-white/10 bg-neutral-950/90 text-white shadow-2xl backdrop-blur-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        <header className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-white/50 uppercase">Episodi</p>
            <h2 className="mt-1 truncate text-xl font-bold">{title}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Chiudi elenco episodi"
            className="pop-press grid size-11 shrink-0 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
          >
            <X className="size-5" />
          </button>
        </header>

        {seasons.length > 1 && (
          <div className="no-scrollbar flex shrink-0 snap-x gap-2 overflow-x-auto scroll-px-5 px-5 pb-3" role="group" aria-label="Stagione">
            {seasons.map((s) => (
              <button
                key={s.season_number}
                type="button"
                aria-pressed={current === s.season_number}
                onClick={() => pick(s.season_number)}
                className={cn(
                  "pop-press h-10 shrink-0 snap-start rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors",
                  current === s.season_number ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"
                )}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-y-auto overscroll-contain px-3 pb-6">
          {status === "loading" ? (
            <ul aria-label="Caricamento episodi">
              {[0, 1, 2, 3, 4].map((i) => (
                <li key={i} className="flex gap-3 p-2">
                  <div className="aspect-video w-36 shrink-0 animate-pulse rounded-lg bg-white/10" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-white/10" />
                    <div className="h-3.5 w-2/3 animate-pulse rounded bg-white/10" />
                  </div>
                </li>
              ))}
            </ul>
          ) : status === "error" ? (
            <p className="px-2 py-10 text-center text-sm text-white/60">
              Impossibile caricare gli episodi.{" "}
              <button type="button" onClick={() => pick(current)} className="font-medium text-white underline underline-offset-4">
                Riprova
              </button>
            </p>
          ) : episodes.length === 0 ? (
            <p className="px-2 py-10 text-center text-sm text-white/60">Nessun episodio ancora disponibile.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {episodes.map((ep) => {
                const playing = current === playingSeason && ep.episode_number === playingEpisode;
                return (
                  <li key={ep.id} ref={playing ? playingRef : undefined}>
                    <Link
                      href={`/watch/${showId}/${ep.season_number}/${ep.episode_number}`}
                      aria-current={playing ? "true" : undefined}
                      onClick={playing ? (e) => (e.preventDefault(), onClose()) : undefined}
                      className={cn(
                        "group/ep flex gap-3 rounded-xl p-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--pop-red)]",
                        playing ? "bg-white/10 ring-1 ring-[var(--pop-red)]/60" : "hover:bg-white/5"
                      )}
                    >
                      <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-lg bg-white/5">
                        {ep.still_path && (
                          <Image
                            src={img(ep.still_path)}
                            alt=""
                            fill
                            sizes="144px"
                            className="object-cover transition-transform duration-500 group-hover/ep:scale-105"
                          />
                        )}
                        <span className="absolute bottom-1 left-1.5 text-lg font-bold tabular-nums drop-shadow">
                          {ep.episode_number}
                        </span>
                      </div>
                      <div className="min-w-0 py-0.5">
                        {playing ? (
                          <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--pop-red)]">
                            <span className="size-1.5 rounded-full bg-[var(--pop-red)] shadow-[0_0_8px_var(--pop-red)] motion-safe:animate-pulse" />
                            In riproduzione
                          </p>
                        ) : (
                          ep.runtime > 0 && <p className="text-xs text-white/50">{ep.runtime} min</p>
                        )}
                        <p className="mt-0.5 line-clamp-1 text-sm font-semibold">{ep.name}</p>
                        {ep.overview && <p className="mt-1 line-clamp-2 text-xs leading-snug text-white/60">{ep.overview}</p>}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
