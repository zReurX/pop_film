import React from "react";
import { Button } from "./ui/button";
import { FaPlay } from "react-icons/fa";
import { IoIosInformationCircleOutline } from "react-icons/io";
import Link from "next/link";
import { tmdbImageUrl } from "@/lib/tmdbImage";
import type { TmdbMedia } from "@/types/tmdb";

interface HeroSectionProps {
  movie: TmdbMedia;
}

function HeroSection({ movie }: HeroSectionProps) {
  const backdropUrl = tmdbImageUrl(movie?.backdrop_path, "w1280");
  if (!backdropUrl) return null;


  return (
    <div className="h-[60vh] md:h-[80vh] w-full relative overflow-hidden rounded-xl md:rounded-3xl shadow-2xl">
      <div
        style={{ backgroundImage: `url(${backdropUrl})` }}
        className="absolute inset-0 bg-center bg-cover transition-transform duration-700 hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent flex items-center p-8 md:p-16">
        <div className="max-w-2xl space-y-6 animate-in fade-in slide-in-from-left-8 duration-1000">
          <div className="space-y-2">
            <span className="px-3 py-1 bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider rounded-full">
              In Primo Piano
            </span>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white leading-tight drop-shadow-lg uppercase">
              {movie?.title ?? movie?.name}
            </h1>
          </div>

          <p className="text-base md:text-lg text-gray-200 line-clamp-4 md:line-clamp-none max-w-xl drop-shadow-md font-medium leading-relaxed">
            {movie?.overview}
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <Button
              size="lg"
              className="rounded-full px-8 h-14 text-lg font-bold transition-all hover:scale-105 active:scale-95"
              asChild
            >
              <Link href={`/watch/${movie?.id}`}>
                <FaPlay className="mr-2" />Riproduci
              </Link>
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="rounded-full px-8 h-14 text-lg font-bold backdrop-blur-md bg-white/10 hover:bg-white/20 border-white/10 transition-all hover:scale-105 active:scale-95"
              asChild
            >
              <Link href={`/${movie?.media_type}/${movie?.id}`}>
                <IoIosInformationCircleOutline className="mr-2 text-2xl" />Altre Info
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroSection;
