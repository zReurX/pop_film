// src/app/(DashBoard)/page.js
import HeroSection from "@/components/HeroSection";
import Swiper from "@/components/Swiper";
import { moviesPopular, trending, tvShowsTopRated } from "@/lib/tmdb";
import MovieInfiniteScroll from "@/components/MovieInfiniteScroll";
import { Metadata } from "next";


/** @type {import("next").Metadata} */
export const metadata: Metadata = {
  title: "Home - StreamingNext",
  description: "I film e le serie TV del momento",
};

// 🚀 SOLUZIONE REVALIDATION: Questo dice a Next.js di rigenerare la pagina
// al massimo una volta ogni 24 ore (Incremental Static Regeneration - ISR)
export const revalidate = 3600;

export default async function Home() {

  const trendingRes = await trending()
  const popularMoviesRes = await moviesPopular()
  const topRatedTvRes = await tvShowsTopRated()

  const [bestFilm, ...otherTrending] = trendingRes.results;

  return (
    <main className="flex flex-col gap-12 pb-20">
      <HeroSection movie={bestFilm} />

      <div className="overflow-hidden space-y-12">
        {/* Trending Section */}
        <section className="px-4 md:px-8">
          <Swiper title="Trending Oggi" items={otherTrending}  />
        </section>

        {/* Popular Movies Section */}
        <section className="px-4 md:px-8">
          <Swiper title="Film Popolari" items={popularMoviesRes.results} />
        </section>

        {/* Top Rated Series Section */}
        <section className="px-4 md:px-8">
          <Swiper title="Serie TV Più Apprezzate" items={topRatedTvRes.results} />
        </section>

        {/* Infinite Scroll Section - Esplorazione Libera */}
        <section className="pt-8 border-t border-white/5">
          <MovieInfiniteScroll
            initialMovies={popularMoviesRes.results.slice(0, 12)}
          />
        </section>
      </div>
    </main>
  );
}
