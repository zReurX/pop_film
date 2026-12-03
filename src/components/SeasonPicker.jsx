"use client";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const MAX_CHIPS = 6;

// Season choice for the detail page and the player panel. Up to six seasons:
// chips that wrap (nothing to scroll sideways, which a mouse can't do); more:
// a native select, usable with mouse, keyboard and touch alike.
export default function SeasonPicker({ seasons, current, onPick, dark = false, className }) {
  if (seasons.length < 2) return null;

  if (seasons.length > MAX_CHIPS)
    return (
      <label className={cn("relative inline-flex", className)}>
        <span className="sr-only">Stagione</span>
        <select
          value={current}
          onChange={(e) => onPick(Number(e.target.value))}
          className={cn(
            "h-11 w-full cursor-pointer appearance-none rounded-full pr-10 pl-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[var(--pop-red)] focus-visible:outline-none sm:w-auto sm:min-w-56",
            dark ? "bg-white/10 text-white hover:bg-white/20 [&>option]:text-black" : "border bg-background hover:bg-accent"
          )}
        >
          {seasons.map((s) => (
            <option key={s.season_number} value={s.season_number}>
              {s.name} · {s.episode_count} episodi
            </option>
          ))}
        </select>
        <ChevronDown className={cn("pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2", dark ? "text-white/70" : "text-muted-foreground")} />
      </label>
    );

  return (
    <div className={cn("flex flex-wrap gap-2", className)} role="group" aria-label="Stagione">
      {seasons.map((s) => {
        const active = current === s.season_number;
        return (
          <button
            key={s.season_number}
            type="button"
            aria-pressed={active}
            onClick={() => onPick(s.season_number)}
            className={cn(
              "pop-press h-10 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors",
              dark
                ? active ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"
                : active ? "bg-foreground text-background" : "border hover:bg-accent"
            )}
          >
            {s.name}
            {!dark && <span className="opacity-60"> · {s.episode_count}</span>}
          </button>
        );
      })}
    </div>
  );
}
