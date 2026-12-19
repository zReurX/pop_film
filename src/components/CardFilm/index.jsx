import Link from "next/link";
import { Star } from "lucide-react";
import FadeImage from "@/components/media/FadeImage";
import { img, titleOf, typeOf, yearOf } from "@/lib/tmdb";
import { genreOf } from "@/lib/genres";

// Poster card shared by rails, grids and search. `showType` labels film/serie
// where both kinds are mixed.
export default function CardFilm({ media, type: fallbackType, showType = false, priority = false }) {
  if (!media?.poster_path) return null;
  const type = typeOf(media, fallbackType);
  const title = titleOf(media);
  const year = yearOf(media);
  const genre = genreOf(media, type);
  const vote = media.vote_average ? media.vote_average.toFixed(1) : null;

  return (
    <Link
      href={`/${type}/${media.id}`}
      className="group/card block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--pop-red)] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="card-lift shimmer relative aspect-[2/3] overflow-hidden rounded-xl shadow-md ring-1 ring-black/5 dark:ring-white/10">
        <FadeImage
          src={img(media.poster_path)}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1280px) 200px, (min-width: 768px) 22vw, 42vw"
          className="card-zoom object-cover"
        />
        {vote && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
            <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden />
            {vote}
          </span>
        )}
        {showType && (
          <span className="absolute top-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-black">
            {type === "tv" ? "Serie" : "Film"}
          </span>
        )}
        {/* extra info slides up on hover (pointer devices) */}
        <div className="absolute inset-x-0 bottom-0 [transform:translateY(0.5rem)] bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 pt-10 text-white opacity-0 transition duration-300 ease-out group-hover/card:transform-none group-hover/card:opacity-100 group-focus-visible/card:transform-none group-focus-visible/card:opacity-100">
          <p className="text-xs font-medium text-white/80">
            {[year, genre].filter(Boolean).join(" · ")}
          </p>
          {media.overview && (
            <p className="mt-1 line-clamp-3 text-xs leading-snug text-white/90">{media.overview}</p>
          )}
        </div>
      </div>
      <p className="mt-2 truncate text-sm font-medium">{title}</p>
      <p className="truncate text-xs text-muted-foreground">
        {[year, genre].filter(Boolean).join(" · ")}
      </p>
    </Link>
  );
}
