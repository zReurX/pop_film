import { Suspense } from "react";
import Hero from "./Hero";
import MediaRail from "./MediaRail";
import Explore from "./Explore";
import { GridSkeleton } from "./InfiniteGrid";
import catalog from "@/lib/catalog";

const RAILS = {
  movie: [
    ["Film popolari", "/movie/popular"],
    ["Ora al cinema", "/movie/now_playing"],
    ["I più votati", "/movie/top_rated"],
  ],
  tv: [
    ["Serie popolari", "/tv/popular"],
    ["In onda questa settimana", "/tv/on_the_air"],
    ["Le più votate", "/tv/top_rated"],
  ],
};

// Shared layout of the Film and Serie TV pages.
export default async function BrowsePage({ type }) {
  const [trending, ...rails] = await Promise.all([
    catalog(`/trending/${type}/day`, type),
    ...RAILS[type].map(([, path]) => catalog(path, type)),
  ]);

  return (
    <main className="flex flex-col gap-10 pt-2 md:gap-14 md:pt-4">
      <Hero items={trending} label={type === "tv" ? "Serie del giorno" : "Film del giorno"} />
      <MediaRail title="Di tendenza oggi" items={trending.slice(5)} type={type} />
      {RAILS[type].map(([title], i) => (
        <MediaRail key={title} title={title} items={rails[i]} type={type} />
      ))}
      <Suspense fallback={<GridSkeleton />}>
        <Explore type={type} />
      </Suspense>
    </main>
  );
}
