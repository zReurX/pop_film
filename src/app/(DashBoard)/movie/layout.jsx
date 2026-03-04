import Swiper from "@/components/Swiper";
import allowedIds from "@/lib/allowedIds";
import tmdb from "@/lib/tmdb";

async function getMoviesByGenres() {
  const { genres } = await tmdb.genres.movies({ language: "it-IT" });

  const results = await Promise.all(
    genres.map(async (genre) => {
      try {
        const res = await tmdb.discover.movie({
          with_genres: genre.id,
          language: "it-IT",
        });
        const filtered = await allowedIds(res.results, "movie");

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
      <div className="m-2">
        {filmsByGenres.map(
          (movie) =>
            movie.results?.length > 0 && (
              <Swiper key={movie.id} title={movie.label}>
                {movie.results}
              </Swiper>
            )
        )}
      </div>
    </>
  );
}

export default Layout;
