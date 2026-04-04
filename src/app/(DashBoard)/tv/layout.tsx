import Swiper from "@/components/Swiper";
import allowedIds from "@/lib/allowedIds";
import tmdb from "@/lib/tmdb";
import { use } from "react";
import type { TVWithMediaType } from "tmdb-ts";

function layout({ children }) {
  // Generi
  const { genres } = use(tmdb.genres.tvShows({ language: "it-IT" }));
  // Fetch di films By Genre
  const tvsByGenres = genres.map((genre) => {
    return {
      id: genre.id,
      label: genre.name,
      results: use(
        tmdb.discover
          .tvShow({ with_genres: genre.id.toString(), language: "it-IT" })
          .then((res) => allowedIds(res.results, "tv") as Promise<TVWithMediaType[]>)
      ),
    };
  });
  return (
    <>
      {children}
      <section className="py-8 border-t overflow-hidden space-y-12">
        {tvsByGenres.map(
          (tv) =>
            tv.results?.length > 0 && (
              <Swiper key={tv.id} title={tv.label} items={tv.results} />
            )
        )}
      </section>
    </>
  );
}

export default layout;
