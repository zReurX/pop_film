import HeroSection from "@/components/HeroSection";
import Swiper from "@/components/Swiper";
import allowedIds from "@/lib/allowedIds";
import {tmdb} from "@/lib/tmdb";
import { use } from "react";
import type { MovieWithMediaType } from "tmdb-ts";
import type { AppMovie } from "@/types/tmdb";

function page() {
  //Trending Films
  const trendingFilms = use(
    tmdb.trending
      .trending("movie", "day", { language: "it-IT" })
      .then((res) => allowedIds(res.results) as Promise<MovieWithMediaType[]>)
  );

  // Popular Film
  const popularFilms = use(
    tmdb.movies
      .popular({ language: "it-IT" })
      .then((res) => allowedIds(res.results, "movie") as Promise<MovieWithMediaType[]>)
  );

  const bestFilm: AppMovie | undefined = trendingFilms?.[0] as AppMovie | undefined;
  
  return (
    <main className="flex flex-col gap-12 pb-20">
      {bestFilm && <HeroSection movie={bestFilm} />}
      <div className="overflow-hidden space-y-12">
        <section className="px-4 md:px-8">
          <Swiper title="Trending Film" items={trendingFilms} />
        </section>
        <section className="px-4 md:px-8 mb-12">
          <Swiper title="Popular Film" items={popularFilms} />
        </section>
      </div>
    </main>
  );
}

export default page;
