"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import debounce from "lodash.debounce";
import { Loader2, Search, X } from "lucide-react";
import InfiniteGrid from "@/components/InfiniteGrid";
import { cn } from "@/lib/utils";

const TABS = [
  ["", "Tutti"],
  ["movie", "Film"],
  ["tv", "Serie TV"],
];

// Input updates instantly; the query (URL + results) follows 350 ms after the
// last keystroke, so typing never fires a request per letter.
export default function SearchView() {
  const params = useSearchParams();
  const [text, setText] = useState(params.get("q") ?? "");
  const [query, setQuery] = useState(text.trim());
  const [type, setType] = useState(params.get("type") ?? "");
  const input = useRef(null);

  const commit = useMemo(() => debounce((v) => setQuery(v.trim()), 350), []);
  useEffect(() => () => commit.cancel(), [commit]);

  useEffect(() => {
    const qs = new URLSearchParams();
    if (query) qs.set("q", query);
    if (type) qs.set("type", type);
    window.history.replaceState(null, "", `/search${qs.size ? `?${qs}` : ""}`);
  }, [query, type]);

  const pending = text.trim() !== query;
  const api = new URLSearchParams({ q: query, ...(type && { type }) });

  return (
    <div>
      <h1 className="enter text-3xl font-bold tracking-tight md:text-5xl">Cerca</h1>
      <p className="enter mt-2 text-muted-foreground" style={{ "--i": 1 }}>
        Film e serie TV disponibili su PopFilm.
      </p>

      <div className="enter sticky top-16 z-30 -mx-4 mt-6 bg-background/80 px-4 py-3 backdrop-blur-xl md:-mx-8 md:px-8" style={{ "--i": 2 }}>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={input}
            type="search"
            autoFocus
            enterKeyHint="search"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              commit(e.target.value);
            }}
            onKeyDown={(e) => e.key === "Enter" && commit.flush()}
            placeholder="Titolo di un film o di una serie"
            aria-label="Cerca film e serie"
            className="h-14 w-full rounded-2xl border bg-card pr-12 pl-12 text-base shadow-sm transition-shadow outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_3px_color-mix(in_oklch,var(--pop-red)_35%,transparent)] [&::-webkit-search-cancel-button]:hidden"
          />
          <span className="absolute top-1/2 right-3 -translate-y-1/2">
            {pending ? (
              <Loader2 className="size-5 animate-spin text-muted-foreground" aria-label="Ricerca in corso" />
            ) : text ? (
              <button
                type="button"
                onClick={() => {
                  setText("");
                  commit("");
                  commit.flush();
                  input.current?.focus();
                }}
                aria-label="Cancella la ricerca"
                className="grid size-9 place-items-center rounded-full transition-colors hover:bg-accent"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </span>
        </div>

        <div className="mt-3 flex gap-2" role="group" aria-label="Tipo di titolo">
          {TABS.map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={type === v}
              onClick={() => setType(v)}
              className={cn(
                "pop-press h-10 rounded-full px-4 text-sm font-medium transition-colors",
                type === v ? "bg-foreground text-background" : "border hover:bg-accent"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {query ? (
          <InfiniteGrid
            key={api.toString()}
            url={`/api/search?${api}`}
            type={type || undefined}
            showType={!type}
            empty={
              <State title={`Nessun risultato per “${query}”`}>
                Controlla l&apos;ortografia o prova con il titolo originale.
              </State>
            }
          />
        ) : (
          <State title="Cosa vuoi guardare stasera?">
            Scrivi il titolo di un film o di una serie: i risultati arrivano mentre digiti.
          </State>
        )}
      </div>
    </div>
  );
}

function State({ title, children }) {
  return (
    <div className="animate-in fade-in rounded-2xl border border-dashed px-6 py-16 text-center duration-500">
      <Search className="mx-auto size-8 text-muted-foreground" aria-hidden />
      <p className="mt-4 font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{children}</p>
    </div>
  );
}
