import MoreOverview from "./MoreOverview";
import { Button } from "../ui/button";
import Link from "next/link";
import { FaPlay } from "react-icons/fa";
import type { TmdbMedia } from "@/types/tmdb";

interface HeroPanoramicaProps {
  movie: TmdbMedia;
}

function HeroPanoramica({ movie }: HeroPanoramicaProps) {
  movie
  const title = movie?.title ?? movie?.name;
  const rawDate = movie.release_date ?? movie.first_air_date ?? "";
  const year = rawDate ? new Date(rawDate).getFullYear() : "";

  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-4xl md:text-6xl font-black text-white leading-tight drop-shadow-xl uppercase tracking-tighter">
          {title}
        </h1>
        <div className="flex items-center gap-3 text-sm font-bold text-primary italic">
          <span className="px-2 py-0.5 bg-primary/20 rounded border border-primary/30">{year}</span>
          <span className="text-white/60">Adulti: {movie.adult ? "18+" : "Tutti"}</span>
          <span className="text-green-500">{Math.round(movie.vote_average * 10)}% Match</span>
        </div>
      </div>

      <div className="text-lg text-gray-200 leading-relaxed drop-shadow-md">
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
  );
}

export default HeroPanoramica;
