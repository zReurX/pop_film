import Swiper from "@/components/Swiper";
import allowedIds from "@/lib/allowedIds";
import tmdb from "@/lib/tmdb";
import type { MovieWithMediaType } from "tmdb-ts";

interface GenreResult {
  id: number;
  label: string;
  results: MovieWithMediaType[];
}

async function getMoviesByGenres() {
  const { genres } = await tmdb.genres.movies({ language: "it-IT" });

  const results = await Promise.all(
    genres.map(async (genre) => {
      try {
        const res = await tmdb.discover.movie({
          with_genres: genre.id.toString(),
          language: "it-IT",
        });
        const filtered: MovieWithMediaType[] = await allowedIds(res.results, "movie");

        return {
          id: genre.id,
          label: genre.name,
          results: filtered,
        };
      } catch (error) {
        console.error(
          "Error fetching movies for genre",
          genre?.id,
          genre?.name,
          error
        );
        return {
          id: genre.id,
          label: genre.name,
          results: [],
        };
      }
    })
  );

  return results;
}

async function Layout({ children }) {
  const filmsByGenres = await getMoviesByGenres();

  return (
    <>
      {children}
      <div className=" border-t py-8 overflow-hidden space-y-12">
        {filmsByGenres.map(
          (movie) =>
            movie.results?.length > 0 && (
              <Swiper key={movie.id} title={movie.label} items={movie.results} />
            )
        )}
      </div>
    </>
  );
}

export default Layout;
