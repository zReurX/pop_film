// src/app/(DashBoard)/page.js
import HeroSection from "@/components/HeroSection";
import Swiper from "@/components/Swiper";
import allowedIds from "@/lib/allowedIds";
import tmdb from "@/lib/tmdb";
import MovieInfiniteScroll from "@/components/MovieInfiniteScroll";

/** @type {import("next").Metadata} */
export const metadata = {
  title: "Home - StreamingNext",
  description: "I film e le serie TV del momento",
};

// 🚀 SOLUZIONE REVALIDATION: Questo dice a Next.js di rigenerare la pagina
// al massimo una volta ogni 24 ore (Incremental Static Regeneration - ISR)
export const revalidate = 3600;

export default async function Home() {
  // Fetch parallelo per velocità
  const [trendingRes, popularMoviesRes, topRatedTvRes] = await Promise.all([
    tmdb.trending.trending("all", "day", { language: "it-IT" }),
    tmdb.movies.popular({ language: "it-IT" }),
    tmdb.tvShows.topRated({ language: "it-IT" })
  ]);

  // Filtriamo i risultati
  const trendingFiltered = await allowedIds(trendingRes.results);
  const popularMoviesFiltered = await allowedIds(popularMoviesRes.results, "movie");
  const topRatedTvFiltered = await allowedIds(topRatedTvRes.results, "tv");

  const [bestFilm, ...otherTrending] = trendingFiltered;

  return (
    <main className="flex flex-col gap-12 pb-20">
      {/* Hero Section con impatto visivo */}
      <div className="relative">
        <HeroSection movie={bestFilm} />
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
      </div>
      
      <div className="space-y-12">
        {/* Trending Section */}
        <section className="px-4 md:px-8">
          <Swiper title="Trending Oggi">
            {otherTrending}
          </Swiper>
        </section>

        {/* Popular Movies Section */}
        <section className="px-4 md:px-8">
          <Swiper title="Film Popolari">
            {popularMoviesFiltered}
          </Swiper>
        </section>

        {/* Top Rated Series Section */}
        <section className="px-4 md:px-8">
          <Swiper title="Serie TV Più Apprezzate">
            {topRatedTvFiltered}
          </Swiper>
        </section>

        {/* Infinite Scroll Section - Esplorazione Libera */}
        {/* <section className="pt-8 border-t border-white/5">
          <MovieInfiniteScroll initialMovies={popularMoviesFiltered.slice(0, 12)} />
        </section> */}
      </div>
    </main>
  );
}
