import Swiper from "@/components/Swiper";
import { discoverMovie, genresMovies } from "@/lib/tmdb";


async function getMoviesByGenres() {
  const { genres } = await genresMovies();

  const results = await Promise.all(
    genres.map(async (genre) => {
      try {
        const movieRes = await discoverMovie({
          with_genres: genre.id.toString()
        })

        return {
          ...genre,
          ...movieRes
        };
      } catch (error) {
        console.error(
          "Error fetching movies for genre",
          genre?.id,
          genre?.name,
          error
        );
        return {
          ...genre,
          results: [],
        };
      }
    })
  );

  return results;
}

async function Layout({ children }: { children: React.ReactNode }) {
  const filmsByGenres = await getMoviesByGenres();

  return (
    <>
      {children}
      <div className=" border-t py-8 overflow-hidden space-y-12">
        {filmsByGenres.map(
          (movie) =>
            movie.results?.length > 0 && (
              <Swiper key={movie.id} title={movie.name} items={movie.results} />
            )
        )}
      </div>
    </>
  );
}

export default Layout;
