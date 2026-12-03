import HeroSection from "@/components/HeroSection";
import Swiper from "@/components/Swiper";
import ContinueWatching from "@/components/ContinueWatching";
import allowedIds from "@/lib/allowedIds";
import tmdb from "@/lib/tmdb";
import { Suspense, use } from "react";

export default function Home() {
  const trendigAllDay = use(
    tmdb.trending
    .trending("all", "day", { language: "it-IT" })
    .then((res) => allowedIds(res.results))
  );
  const bestFilm = trendigAllDay.shift();
  return (
    <main>
      <HeroSection movie={bestFilm} />
      <div className="m-2 flex flex-col gap-6">
        {/* streams in after the hero: the db and TMDB lookups never block the page */}
        <Suspense fallback={null}>
          <ContinueWatching />
        </Suspense>
        <Swiper title="Trending All">
          {trendigAllDay}
        </Swiper>
      </div>
    </main>
  );
}
