"use client";
import { useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { GENRES } from "@/lib/genres";
import { cn } from "@/lib/utils";
import InfiniteGrid from "./InfiniteGrid";

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1959 }, (_, i) => String(THIS_YEAR - i));
const SORTS = [
  ["popular", "Più popolari"],
  ["rating", "Più votati"],
  ["recent", "Più recenti"],
];
const VOTES = [["", "Qualsiasi voto"], ["6", "Voto 6+"], ["7", "Voto 7+"], ["8", "Voto 8+"]];

function Select({ label, value, onChange, children }) {
  return (
    <label className="relative inline-flex">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 cursor-pointer appearance-none rounded-full border bg-background pr-9 pl-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-[var(--pop-red)] focus-visible:outline-none"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
    </label>
  );
}

// Genre / year / sort / rating filters over TMDB discover. Filters live in the
// URL (shareable, survive reloads) without a server round trip.
export default function Explore({ type }) {
  const params = useSearchParams();
  const f = {
    genre: params.get("genre") ?? "",
    year: params.get("year") ?? "",
    sort: params.get("sort") ?? "popular",
    vote: params.get("vote") ?? "",
  };

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    if (key === "sort" && value === "popular") next.delete("sort");
    const qs = next.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
  };

  const api = new URLSearchParams({ type, ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)) });
  const genres = Object.entries(GENRES[type]).sort((a, b) => a[1].localeCompare(b[1]));
  const chip = (active) =>
    cn(
      "pop-press h-10 shrink-0 snap-start rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors",
      active ? "border-transparent bg-foreground text-background" : "hover:bg-accent"
    );

  return (
    <section id="esplora" className="reveal scroll-mt-20">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
          Esplora {type === "tv" ? "le serie" : "i film"}
        </h2>
        <div className="flex flex-wrap gap-2">
          <Select label="Ordina per" value={f.sort} onChange={(v) => set("sort", v)}>
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
          <Select label="Anno" value={f.year} onChange={(v) => set("year", v)}>
            <option value="">Tutti gli anni</option>
            {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </Select>
          <Select label="Voto minimo" value={f.vote} onChange={(v) => set("vote", v)}>
            {VOTES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </div>
      </div>

      {/* swipe on phones; on desktop the chips wrap, since a mouse cannot scroll sideways */}
      <div className="no-scrollbar -mx-4 mb-6 flex snap-x gap-2 overflow-x-auto scroll-px-4 px-4 md:mx-0 md:flex-wrap md:overflow-visible md:px-0" role="group" aria-label="Genere">
        <button type="button" aria-pressed={!f.genre} onClick={() => set("genre", "")} className={chip(!f.genre)}>
          Tutti i generi
        </button>
        {genres.map(([id, name]) => (
          <button key={id} type="button" aria-pressed={f.genre === id} onClick={() => set("genre", f.genre === id ? "" : id)} className={chip(f.genre === id)}>
            {name}
          </button>
        ))}
      </div>

      <InfiniteGrid
        key={api.toString()}
        url={`/api/discover?${api}`}
        type={type}
        empty={
          <div className="rounded-2xl border border-dashed py-16 text-center">
            <p className="font-medium">Nessun titolo con questi filtri.</p>
            <p className="mt-1 text-sm text-muted-foreground">Prova un altro anno o abbassa il voto minimo.</p>
          </div>
        }
      />
    </section>
  );
}
