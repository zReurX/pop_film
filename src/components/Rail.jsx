"use client";
import { Children, useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { isTV } from "@/lib/isTV";

// Item widths: the next card always peeks in, hinting that the row scrolls.
const WIDTHS = {
  poster: "w-[40%] sm:w-[29%] md:w-[22%] lg:w-[18%] xl:w-[15.5%]",
  wide: "w-[80%] sm:w-[46%] lg:w-[31.5%] xl:w-[24%]",
  person: "w-[30%] sm:w-[20%] md:w-[15%] lg:w-[12%]",
};

// Native scroll-snap carousel: swipe on touch, arrows on desktop, edge fades
// and a progress indicator. No carousel library: the browser does the work.
export default function Rail({ title, action = null, variant = "poster", className, children }) {
  const ref = useRef(null);
  const thumb = useRef(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const start = el.scrollLeft > 4;
    const end = el.scrollLeft < max - 4;
    // only re-render when an edge flips; the thumb moves without React
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
    if (thumb.current) {
      const ratio = el.clientWidth / el.scrollWidth;
      thumb.current.style.width = `${ratio * 100}%`;
      thumb.current.style.transform = `translateX(${max > 0 ? (el.scrollLeft / max) * (1 / ratio - 1) * 100 : 0}%)`;
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return; // an empty rail renders no list
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [update]);

  const scroll = (dir) => {
    const el = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduce ? "auto" : "smooth" });
  };

  const items = Children.toArray(children).filter(Boolean);
  if (!items.length) return null;
  const scrollable = edges.start || edges.end;

  return (
    <section className={cn("reveal", className)} aria-label={typeof title === "string" ? title : undefined}>
      <div className="mb-3 flex items-end justify-between gap-4">
        {title && <h2 className="text-xl font-semibold tracking-tight md:text-2xl">{title}</h2>}
        <div className="flex items-center gap-2">
          {action}
          {/* TV: the focus scrolls the row, the arrows would only be extra stops */}
          {!isTV && <div className={cn("hidden gap-2 md:flex", !scrollable && "md:hidden")}>
            {[-1, 1].map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => scroll(dir)}
                disabled={dir < 0 ? !edges.start : !edges.end}
                aria-label={dir < 0 ? "Scorri indietro" : "Scorri avanti"}
                className="pop-press grid size-9 place-items-center rounded-full border bg-background/80 shadow-sm backdrop-blur transition-colors hover:bg-accent disabled:opacity-30"
              >
                {dir < 0 ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
              </button>
            ))}
          </div>}
        </div>
      </div>

      <ul
        ref={ref}
        data-fade={[edges.start && "start", edges.end && "end"].filter(Boolean).join(" ")}
        className="rail no-scrollbar -mx-4 -my-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 py-4 md:-mx-8 md:scroll-px-8 md:gap-4 md:px-8"
      >
        {items.map((child, i) => (
          <li key={child.key ?? i} className={cn("shrink-0 snap-start", WIDTHS[variant])}>
            {child}
          </li>
        ))}
      </ul>

      <div
        className={cn("mt-3 hidden h-0.5 w-24 overflow-hidden rounded-full bg-muted", scrollable && "md:block")}
        aria-hidden
      >
        <div ref={thumb} className="h-full rounded-full bg-[var(--pop-red)] transition-transform duration-150" />
      </div>
    </section>
  );
}
