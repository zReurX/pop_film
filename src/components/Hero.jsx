"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Info, Pause, Play, Star } from "lucide-react";
import { img, titleOf, typeOf, yearOf } from "@/lib/tmdb";
import { genreOf } from "@/lib/genres";
import { cn } from "@/lib/utils";

const INTERVAL = 8000;

export const watchHref = (m, type = typeOf(m)) =>
  type === "tv" ? `/watch/${m.id}/1/1` : `/watch/${m.id}`;

// Featured titles: cross-fading backdrops with a slow push-in, auto-advance
// with a visible pause control, swipe on touch.
export default function Hero({ items, label = "In tendenza oggi" }) {
  const slides = items.filter((m) => m.backdrop_path).slice(0, 5);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [seen, setSeen] = useState(() => new Set([0]));
  const [prev, setPrev] = useState(-1);
  const touchX = useRef(null);

  const go = (i) => {
    const next = (i + slides.length) % slides.length;
    setPrev(index);
    setIndex(next);
    setSeen((s) => (s.has(next) ? s : new Set(s).add(next)));
  };

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);

  const running = !paused && !hover && slides.length > 1;
  useEffect(() => {
    if (!running) return;
    // preload the next backdrop so the cross-fade never shows an empty frame
    setSeen((s) => (s.has((index + 1) % slides.length) ? s : new Set(s).add((index + 1) % slides.length)));
    const t = setTimeout(() => go(index + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [index, running]);

  if (!slides.length) return null;
  const m = slides[index];
  const type = typeOf(m);
  const vote = m.vote_average ? m.vote_average.toFixed(1) : null;
  const meta = [yearOf(m), type === "tv" ? "Serie TV" : "Film", genreOf(m, type)].filter(Boolean);

  return (
    <section
      aria-roledescription="carosello"
      aria-label={label}
      className="relative -mx-4 overflow-hidden bg-neutral-950 text-white md:mx-0 md:rounded-3xl"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="relative h-[72svh] min-h-[460px] md:h-[78vh] md:max-h-[720px]">
        {slides.map((s, i) =>
          seen.has(i) ? (
            <div
              key={s.id}
              aria-hidden={i !== index}
              className={cn(
                "absolute inset-0 transition-opacity duration-1000 ease-out",
                i === index ? "opacity-100" : "opacity-0"
              )}
            >
              <Image
                src={img(s.backdrop_path)}
                alt=""
                fill
                priority={i === 0}
                sizes="(min-width: 1400px) 1400px, 100vw"
                className={cn("object-cover object-[70%_center]", (i === index || i === prev) && "kenburns")}
              />
            </div>
          ) : null
        )}

        {/* legibility: left wash on desktop, bottom wash everywhere */}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-neutral-950/90 via-neutral-950/40 to-transparent md:block" />

        <div key={index} className="absolute inset-x-0 bottom-0 p-5 pb-16 md:max-w-2xl md:p-12 md:pb-20">
          <p className="enter mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-white/80 uppercase" style={{ "--i": 0 }}>
            <span className="size-1.5 rounded-full bg-[var(--pop-red)] shadow-[0_0_10px_var(--pop-red)]" />
            {label} · N.{index + 1}
          </p>
          <h1 className="enter text-4xl leading-[1.05] font-bold tracking-tight text-balance md:text-6xl" style={{ "--i": 1 }}>
            {titleOf(m)}
          </h1>
          <p className="enter mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80" style={{ "--i": 2 }}>
            {vote && (
              <span className="inline-flex items-center gap-1 font-semibold text-white">
                <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden /> {vote}
              </span>
            )}
            {meta.map((x) => (
              <span key={x}>{x}</span>
            ))}
          </p>
          {m.overview && (
            <p className="enter mt-4 line-clamp-3 max-w-xl text-sm leading-relaxed text-white/85 md:text-base" style={{ "--i": 3 }}>
              {m.overview}
            </p>
          )}
          <div className="enter mt-6 flex flex-wrap gap-3" style={{ "--i": 4 }}>
            <Link
              href={watchHref(m, type)}
              className="pop-press inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-black shadow-lg transition-colors hover:bg-white/85"
            >
              <Play className="size-5 fill-current" /> Riproduci
            </Link>
            <Link
              href={`/${type}/${m.id}`}
              className="pop-press inline-flex h-12 items-center gap-2 rounded-full bg-white/15 px-6 font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition-colors hover:bg-white/25"
            >
              <Info className="size-5" /> Altre info
            </Link>
          </div>
        </div>

        {slides.length > 1 && (
          <div className="absolute right-4 bottom-5 left-5 flex items-center justify-end gap-3 md:right-10 md:bottom-8 md:left-auto">
            <div className="flex flex-1 gap-1.5 md:flex-none">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Mostra ${titleOf(s)}`}
                  aria-current={i === index}
                  className="group/dot relative flex h-11 flex-1 items-center md:w-10 md:flex-none"
                >
                  <span className="relative h-1 w-full overflow-hidden rounded-full bg-white/25 transition-colors group-hover/dot:bg-white/40">
                    {i < index && <span className="absolute inset-0 bg-white/80" />}
                    {i === index && (
                      <span
                        key={`${index}-${running}`}
                        className={cn("absolute inset-y-0 left-0 bg-white", running ? "pop-countdown" : "w-full")}
                        style={{ animationDuration: `${INTERVAL}ms` }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Riprendi la rotazione" : "Metti in pausa la rotazione"}
              className="pop-press grid size-11 shrink-0 place-items-center rounded-full bg-white/10 ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-white/20"
            >
              {paused ? <Play className="size-4 fill-current" /> : <Pause className="size-4 fill-current" />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
