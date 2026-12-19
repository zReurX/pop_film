"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Play, X } from "lucide-react";
import Rail from "../Rail";

function remaining(seconds) {
  const min = Math.max(1, Math.ceil(seconds / 60));
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h) return `Mancano ${h} h${m ? ` ${m} min` : ""}`;
  return min === 1 ? "Manca 1 min" : `Mancano ${min} min`;
}

function ContinueCard({ item }) {
  const router = useRouter();
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;

  const queued = item.duration === 0; // next episode, not started yet
  const progress = queued ? 0 : Math.min(100, (item.time / item.duration) * 100);
  const detail = queued ? "Prossimo episodio" : remaining(item.duration - item.time);

  const remove = async () => {
    setHidden(true);
    await fetch("/api/progress", {
      method: "DELETE",
      body: JSON.stringify({ type: item.type, id: item.tmdbId }),
    }).catch(() => {});
    router.refresh();
  };

  return (
    <div className="group/card relative py-1">
      <Link
        href={item.href}
        aria-label={`Riprendi ${item.title}${item.episode ? ` ${item.episode}` : ""}`}
        className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--pop-red)] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="relative aspect-video overflow-hidden rounded-xl bg-neutral-900 shadow-md ring-1 ring-white/10 transition duration-300 group-hover/card:ring-white/25 motion-safe:group-hover/card:[transform:translateY(-0.125rem)]">
          {item.image && (
            <img
              src={item.image}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-500 motion-safe:group-hover/card:scale-[1.03]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

          <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover/card:opacity-100">
            <span className="grid size-12 place-items-center rounded-full bg-white/95 text-black shadow-lg transition-transform duration-300 motion-safe:scale-90 motion-safe:group-hover/card:scale-100">
              <Play className="relative left-px size-5 fill-current" />
            </span>
          </span>

          <div className="absolute inset-x-3 bottom-3.5 text-white">
            <p className="truncate text-sm font-semibold md:text-base">{item.title}</p>
            <p className="truncate text-xs text-white/75">
              {item.episode && <span className="font-medium text-white">{item.episode} · </span>}
              {detail}
            </p>
          </div>

          <div
            className="absolute inset-x-0 bottom-0 h-1 bg-white/20"
            role="progressbar"
            aria-label="Avanzamento"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-r-full bg-[var(--pop-red)] shadow-[0_0_8px_var(--pop-red)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={remove}
        aria-label={`Rimuovi ${item.title} da Continua a guardare`}
        className="absolute top-3 right-2 grid size-9 place-items-center rounded-full bg-black/60 text-white opacity-100 backdrop-blur transition hover:bg-black/85 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-white active:scale-95 md:size-8 md:opacity-0 md:group-hover/card:opacity-100"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

export default function ContinueRow({ items }) {
  return (
    <Rail title="Continua a guardare" variant="wide">
      {items.map((item) => (
        <ContinueCard key={item.id} item={item} />
      ))}
    </Rail>
  );
}
