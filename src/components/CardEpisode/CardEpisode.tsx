import Image from "next/image";
import { FaPlay } from "react-icons/fa";
import { AspectRatio } from "../ui/aspect-ratio";
import Link from "next/link";
import { tmdbImageUrl } from "@/lib/tmdbImage";
import type { Episode } from "@/types/tmdb";

interface CardEpisodeProps {
  ep: Episode;
}

function CardEpisode({ ep }: CardEpisodeProps) {
  const stillUrl = tmdbImageUrl(ep?.still_path, "original");

  return (
    <div className="hover:scale-105 transition-all duration-300">
      <Link
        href={`/watch/${ep?.show_id}/${ep?.season_number}/${ep?.episode_number}`}
      >
        <AspectRatio ratio={16 / 9} className="group relative">
          {stillUrl && (
            <Image
              src={stillUrl}
              alt={ep.name}
              className="rounded-md"
              priority={true}
              quality={50}
              fill
            />
          )}
          <h3 className="absolute bottom-2 left-2 text-2xl ">
            {ep?.episode_number}
          </h3>
          <div className="hidden absolute top-0 bottom-0 left-0 right-0 group-hover:flex items-center justify-center">
            <FaPlay className="text-white animate-bounce" />
          </div>
        </AspectRatio>
        <div className="p-3 flex flex-col justify-between">
          <h4 className="font-semibold text-xs">{ep.name}</h4>
          <p className="mt-2 text-accent-foreground text-xs max-h-16 line-clamp-4 cursor-default hover:overflow-y-scroll hover:line-clamp-none hover:no-scrollbar">
            {ep.overview}
          </p>
        </div>
      </Link>
    </div>
  );
}

export default CardEpisode;
