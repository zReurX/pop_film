import React from "react";
import { Button } from "./ui/button";
import Link from "next/link";
import { Badge } from "./ui/badge";
import { Info, Play } from "lucide-react";
import { GenericMedia } from "@/types/tmdb";
import { tmdbImageUrl } from "@/lib/utils";

interface HeroSectionProps {
  readonly movie: GenericMedia;
}

function HeroSection({ movie }: HeroSectionProps) {
  const backdropUrl = tmdbImageUrl(movie.backdrop_path, "w1280");
  const id = movie.id;
  if (!backdropUrl) return null;
  const overview = movie.overview;
  let title = null;
  let mediaType = null;
  if ("title" in movie) {
    title = movie.title;
    mediaType = "media_type" in movie ? movie.media_type : "movie";
  } else if ("name" in movie) {
    title = movie.original_name;
    mediaType = "media_type" in movie ? movie.media_type : "tv";
  }

  return (
    <div className="h-[60vh] md:h-[80vh] w-full relative overflow-hidden rounded-xl md:rounded-3xl">
      <div
        style={{ backgroundImage: `url(${backdropUrl})` }}
        className="absolute inset-0 bg-center bg-cover transition-transform duration-700"
      />
      {/*   */}
      <div className="bg-linear-to-t from-background/80  via-background/40  to-transparent absolute inset-0 flex items-center p-8 md:p-16">
        <div className="max-w-2xl space-y-6 animate-in fade-in slide-in-from-left-8 duration-1000">
          <div className="space-y-2">
            <Badge className="p-3 font-bold uppercase">In Primo Piano</Badge>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black leading-tight text-accent-foreground drop-shadow-lg uppercase">
              {title}
            </h1>
          </div>

          <p className="text-base md:text-lg text-background-foreground line-clamp-4 md:line-clamp-none max-w-xl drop-shadow-md font-medium leading-relaxed">
            {overview}
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <Button
              size="lg"
              className="rounded-full px-8 h-14 text-lg font-bold transition-all hover:scale-105 active:scale-95"
              asChild
            >
              <Link href={`/watch/${id}`}>
                <Play className="mr-2" />
                Riproduci
              </Link>
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="rounded-full px-8 h-14 text-lg font-bold backdrop-blur-md transition-all hover:scale-105 active:scale-95"
              asChild
            >
              <Link href={`/${mediaType}/${id}`}>
                <Info className="mr-2 text-2xl" />
                Altre Info
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroSection;
