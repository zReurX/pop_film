import HeroSection from "@/components/HeroSection";
import allowedIds from "@/lib/allowedIds";
import React, { use } from "react";
import tmdb from "@/lib/tmdb";
import Swiper from "@/components/Swiper";
import { Movie, PopularTvShowResult, TV } from "tmdb-ts";
import { TreeDeciduous } from "lucide-react";

function page() {
  //Trending TV
  const trendingTv = use(
    tmdb.trending
      .trending("tv", "day", {
        language: "it-IT",
      })
      .then((res) => allowedIds<TV>(res.results))
  );

  // Popular TV
  const popularTv = use(
    tmdb.tvShows
      .popular({ language: "it-IT" })
      .then((res) => allowedIds<PopularTvShowResult>(res.results, "tv"))
  );

  const bestTv = trendingTv.shift();
  return (
    <main>
      <HeroSection movie={bestTv} />
      <div className="m-2">
        <Swiper title="Trending Tv" items={trendingTv} />
        <Swiper title="Popular Tv" items={popularTv} />
      </div>
    </main>
  );
}

export default page;
