import Swiper from "@/components/Swiper";
import allowedIds from "@/lib/allowedIds";
import tmdb from "@/lib/tmdb";
import { Recommendation } from "tmdb-ts";

interface TvRecommendationsProps {
  id: number | string;
}

export default async function TvRecommendations({ id }: TvRecommendationsProps) {
  const res = await tmdb.tvShows.recommendations(id as number, { language: "it-IT" });
  const filtered = await allowedIds<Recommendation>(res.results, "tv");

  if (filtered.length === 0) return null;

  return (
    <div className="px-4 md:px-8">
      <Swiper title="Raccomandati" items={filtered} />
    </div>
  );
}
