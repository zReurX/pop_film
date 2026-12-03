import { Suspense } from "react";
import Hero from "@/components/Hero";
import MediaRail from "@/components/MediaRail";
import ContinueWatching from "@/components/ContinueWatching";
import catalog from "@/lib/catalog";

export default async function Home() {
  const [trending, movies, tv, topMovies, topTv] = await Promise.all([
    catalog("/trending/all/day"),
    catalog("/movie/popular", "movie"),
    catalog("/tv/popular", "tv"),
    catalog("/movie/top_rated", "movie"),
    catalog("/tv/top_rated", "tv"),
  ]);

  return (
    <main className="flex flex-col gap-10 pt-2 md:gap-14 md:pt-4">
      <Hero items={trending} />
      {/* streams in after the hero: the db and TMDB lookups never block the page */}
      <Suspense fallback={null}>
        <ContinueWatching />
      </Suspense>
      <MediaRail title="Di tendenza oggi" items={trending.slice(5)} showType />
      <MediaRail title="Film popolari" items={movies} type="movie" />
      <MediaRail title="Serie TV popolari" items={tv} type="tv" />
      <MediaRail title="Film più votati" items={topMovies} type="movie" />
      <MediaRail title="Serie più votate" items={topTv} type="tv" />
    </main>
  );
}
