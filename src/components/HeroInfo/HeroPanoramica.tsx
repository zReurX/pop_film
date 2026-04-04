import MoreOverview from "./MoreOverview";
import { Button } from "../ui/button";
import Link from "next/link";
import { FaPlay } from "react-icons/fa";
import type { TmdbMedia } from "@/types/tmdb";
import { Badge } from "../ui/badge";

interface HeroPanoramicaProps {
  movie: TmdbMedia;
}

function HeroPanoramica({ movie }: HeroPanoramicaProps) {
  const title = movie?.title ?? movie?.name;
  const rawDate = movie.release_date ?? movie.first_air_date ?? "";
  const year = rawDate ? new Date(rawDate).getFullYear() : "";

  return (
    <div className="animate-in fade-in slide-in-from-top-6 duration-700 flex-1 z-50 space-y-6">
      <div className="max-w-xl">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-6xl font-black leading-tight drop-shadow-xl uppercase tracking-tighter">
            {title}
          </h1>
          <div className="flex items-center gap-3 text-sm font-bold text-primary italic">
            <Badge  className="not-italic p-3">{year}</Badge>
            <span className="text-muted-foreground">Adulti: {movie.adult ? "18+" : "Tutti"}</span>
            <span className="text-green-600 dark:text-green-400">{Math.round(movie.vote_average * 10)}% Match</span>
          </div>
        </div>

        <div className="text-lg leading-relaxed drop-shadow-md">
          <MoreOverview>{movie?.overview || "Nessuna descrizione disponibile."}</MoreOverview>
        </div>

        <div className="flex items-center gap-4 pt-4">
          <Button
            size="lg"
            className="rounded-full px-10 h-14 text-lg font-bold transition-all hover:scale-105 active:scale-95 shadow-xl shadow-primary/20"
            asChild
          >
            <Link href={`/watch/${movie?.id}`}>
              <FaPlay className="mr-2" />Riproduci
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default HeroPanoramica;
