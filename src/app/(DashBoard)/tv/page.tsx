import HeroSection from "@/components/HeroSection";
import React from "react";
import { trending, tvShowsPopular} from "@/lib/tmdb";
import Swiper from "@/components/Swiper";

async function page() {
  //Trending TV
  const trendingTv = await trending('tv');
  // Popular TV
  const popularTv = await tvShowsPopular();

  const bestTv = trendingTv.results.shift();

  return (
    <main className="flex flex-col gap-12 pb-20">
      <HeroSection movie={bestTv!} />
      <div className="overflow-x-hidden overflow-y-visible space-y-12">
        <section className="px-4 md:px-8">
          <Swiper title="Trending Tv" items={trendingTv.results} />
        </section>
        <section className="px-4 md:px-8 mb-12">
          <Swiper title="Popular Tv" items={popularTv.results} />
        </section>
      </div>
    </main>
  );
}

export default page;
