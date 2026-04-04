import Swiper from "@/components/Swiper";
import allowedIds from "@/lib/allowedIds";
import tmdb from "@/lib/tmdb";
import type { MovieWithMediaType } from "tmdb-ts";

interface MovieRecommendationsProps {
  id: number | string;
}

export default async function MovieRecommendations({ id }: MovieRecommendationsProps) {
  const res = await tmdb.movies.recommendations(id as number, { language: "it-IT" });
  const filtered: MovieWithMediaType[] = await allowedIds(res.results, "movie");

  if (filtered.length === 0) return null;

  return (
    <div className="px-4 md:px-8">
      <Swiper title="Raccomandati" items={filtered} />
    </div>
  );
}
