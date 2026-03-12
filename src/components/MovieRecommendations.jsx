import Swiper from "@/components/Swiper";
import allowedIds from "@/lib/allowedIds";
import tmdb from "@/lib/tmdb";

export default async function MovieRecommendations({ id }) {
  const res = await tmdb.movies.recommendations(id, { language: "it-IT" });
  const filtered = await allowedIds(res.results, "movie");

  if (filtered.length === 0) return null;

  return (
    <div className="px-4 md:px-8">
      <Swiper title="Raccomandati">{filtered}</Swiper>
    </div>
  );
}
