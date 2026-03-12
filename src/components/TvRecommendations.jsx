import Swiper from "@/components/Swiper";
import allowedIds from "@/lib/allowedIds";
import tmdb from "@/lib/tmdb";

export default async function TvRecommendations({ id }) {
  const res = await tmdb.tvShows.recommendations(id, { language: "it-IT" });
  const filtered = await allowedIds(res.results, "tv");

  if (filtered.length === 0) return null;

  return (
    <div className="px-4 md:px-8">
      <Swiper title="Raccomandati">{filtered}</Swiper>
    </div>
  );
}
