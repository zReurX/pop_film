import Link from "next/link";
import { Play } from "lucide-react";
import FadeImage from "@/components/media/FadeImage";
import { img } from "@/lib/tmdb";

function CardEpisode({ ep, showId }) {
  return (
    <Link
      href={`/watch/${showId}/${ep.season_number}/${ep.episode_number}`}
      className="group/card block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--pop-red)] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="card-lift shimmer relative aspect-video overflow-hidden rounded-xl shadow-md ring-1 ring-black/5 dark:ring-white/10">
        {ep.still_path && (
          <FadeImage
            src={img(ep.still_path)}
            alt=""
            fill
            sizes="(min-width: 1280px) 300px, (min-width: 640px) 46vw, 80vw"
            className="card-zoom object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <span className="absolute bottom-2 left-3 text-2xl font-bold text-white tabular-nums drop-shadow">
          {ep.episode_number}
        </span>
        {ep.runtime > 0 && (
          <span className="absolute right-2 bottom-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white backdrop-blur-sm">
            {ep.runtime} min
          </span>
        )}
        <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 group-focus-visible/card:opacity-100">
          <span className="grid size-12 place-items-center rounded-full bg-white/95 text-black shadow-lg transition-transform duration-300 motion-safe:scale-90 motion-safe:group-hover/card:scale-100">
            <Play className="relative left-px size-5 fill-current" />
          </span>
        </span>
      </div>
      <h4 className="mt-2 truncate text-sm font-semibold">{ep.name}</h4>
      {ep.overview && (
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{ep.overview}</p>
      )}
    </Link>
  );
}

export default CardEpisode;
