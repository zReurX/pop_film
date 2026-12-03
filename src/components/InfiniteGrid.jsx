"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import CardFilm from "./CardFilm";

const GRID = "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 md:gap-x-4 lg:grid-cols-5 xl:grid-cols-6";

export function GridSkeleton({ count = 12 }) {
  return (
    <div className={GRID} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="shimmer aspect-[2/3] rounded-xl" />
          <div className="shimmer mt-2 h-3.5 w-3/4 rounded" />
          <div className="shimmer mt-1.5 h-3 w-1/2 rounded" />
        </div>
      ))}
    </div>
  );
}

// Poster grid fed page by page from an API url; the next page loads as the
// sentinel nears the viewport. Give it a new `key` when the query changes.
export default function InfiniteGrid({ url, type, showType = false, empty }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(1);
  const [status, setStatus] = useState("loading");
  const sentinel = useRef(null);
  const busy = useRef(false);

  const load = useCallback(
    async (next) => {
      if (busy.current) return;
      busy.current = true;
      setStatus("loading");
      try {
        const res = await fetch(`${url}${url.includes("?") ? "&" : "?"}page=${next}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        setItems((prev) => {
          const seen = new Set(prev.map((m) => `${m.media_type ?? type}-${m.id}`));
          return prev.concat(data.results.filter((m) => !seen.has(`${m.media_type ?? type}-${m.id}`)));
        });
        setPage(data.page);
        setTotal(data.totalPages);
        setStatus("idle");
      } catch {
        setStatus("error");
      } finally {
        busy.current = false;
      }
    },
    [url, type]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  const more = page < total;
  useEffect(() => {
    if (!more || status !== "idle") return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && load(page + 1),
      { rootMargin: "800px 0px" }
    );
    io.observe(sentinel.current);
    return () => io.disconnect();
  }, [more, status, page, load]);

  if (status === "error" && !items.length)
    return <ErrorState onRetry={() => load(page + 1)} />;
  if (status === "loading" && !items.length) return <GridSkeleton />;
  if (!items.length && !more) return empty;

  return (
    <div>
      <ul className={GRID}>
        {items.map((m) => (
          <li key={`${m.media_type ?? type}-${m.id}`} className="animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none">
            <CardFilm media={m} type={type} showType={showType} />
          </li>
        ))}
      </ul>
      <div ref={sentinel} className="h-px" />
      {status === "loading" && (
        <div className="mt-6">
          <GridSkeleton count={6} />
        </div>
      )}
      {status === "error" && <ErrorState onRetry={() => load(page + 1)} compact />}
      {/* a page can filter down to few streamable titles: keep pulling */}
      {status === "idle" && more && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => load(page + 1)}
            className="pop-press h-11 rounded-full border px-6 text-sm font-medium transition-colors hover:bg-accent"
          >
            Carica altri
          </button>
        </div>
      )}
    </div>
  );
}

function ErrorState({ onRetry, compact = false }) {
  return (
    <div className={compact ? "mt-8 text-center" : "rounded-2xl border border-dashed py-16 text-center"}>
      <p className="font-medium">Qualcosa è andato storto nel caricamento.</p>
      <p className="mt-1 text-sm text-muted-foreground">Controlla la connessione e riprova.</p>
      <button
        type="button"
        onClick={onRetry}
        className="pop-press mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background"
      >
        <RotateCw className="size-4" /> Riprova
      </button>
    </div>
  );
}
