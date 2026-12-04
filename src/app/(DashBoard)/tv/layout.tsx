import Swiper from "@/components/Swiper";
import { discoverTvShow, genresTvShows } from "@/lib/tmdb";

async function layout({ children }: { children: React.ReactNode }) {
  // Generi
  const { genres } = await genresTvShows();
  // Fetch di films By Genre
  const tvsByGenres = await Promise.all(genres.map(async (genre) => ({
    ...genre,
    ...(await discoverTvShow({ with_genres: genre.id.toString() })),
  })));

  return (
    <>
      {children}
      <section className="py-8 border-t overflow-hidden space-y-12">
        {tvsByGenres.map(
          (tv) =>
            tv.results?.length > 0 && (
              <Swiper key={tv.id} title={tv.name} items={tv.results} />
            ),
        )}
      </section>
    </>
  );
}

export default layout;
