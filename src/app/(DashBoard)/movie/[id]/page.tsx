import HeroInfo from "@/components/HeroInfo";
import { moviesRecommendations, tmdb } from "@/lib/tmdb";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import Swiper from "@/components/Swiper";

interface Params {
  params: Promise<{ id: number }>;
}

export async function generateMetadata({ params }: Params) {
  const { id } = await params;
  try {
    const movie = await tmdb.movies.details(id, undefined, "it-IT");
    return {
      title: `${movie.title} - PopFilm`,
      description: movie.overview,
      openGraph: {
        images: [`https://image.tmdb.org/t/p/w780${movie.backdrop_path}`],
      },
    };
  } catch (error) {
    return { title: "Dettagli Film - PopFilm" };
  }
}

// Opzionale: Pre-genera le pagine per i film più popolari
export async function generateStaticParams() {
  try {
    const popular = await tmdb.movies.popular({ language: "it-IT" });
    return popular.results.slice(0, 3).map((movie) => ({
      id: movie.id.toString(),
    }));
  } catch {
    return [];
  }
}

export default async function MoviePage({ params }: Params) {
  const { id } = await params;

  const recommendations = await moviesRecommendations(id);

  const movieDetails = {
    media_type: "movie" as const,
    ...(await tmdb.movies.details(id, undefined, "it-IT")),
  };

  return (
    <main className="flex flex-col gap-12 pb-20">
      <HeroInfo movie={movieDetails} />

      <div className="overflow-hidden">
        <Suspense
          fallback={
            <div className="px-4 md:px-8 space-y-4">
              <Skeleton className="h-8 w-48" />
              <div className="flex gap-4 overflow-hidden">
                {[...Array(5)].map((_, i) => (
                  <Skeleton
                    key={i}
                    className="h-[300px] min-w-[200px] rounded-2xl"
                  />
                ))}
              </div>
            </div>
          }
        >
          <section className="px-4 md:px-8">
            <div className="px-4 md:px-8">
              <Swiper title="Raccomandati" items={recommendations.results} />
            </div>
          </section>
        </Suspense>
      </div>
    </main>
  );
}
