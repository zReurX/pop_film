import HeroInfo from "@/components/HeroInfo";
import tmdb from "@/lib/tmdb";
import { Suspense } from "react";
import TvRecommendations from "@/components/TvRecommendations";
import { Skeleton } from "@/components/ui/skeleton";

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const serie = await tmdb.tvShows.details(id, undefined, "it-IT");
    return {
      title: `${serie.name} - PopFilm`,
      description: serie.overview,
      openGraph: {
        images: [`https://image.tmdb.org/t/p/w780${serie.backdrop_path}`],
      },
    };
  } catch (error) {
    return { title: "Dettagli Serie TV - PopFilm" };
  }
}

export async function generateStaticParams() {
  try {
    const popular = await tmdb.tvShows.popular({ language: "it-IT" });
    return popular.results.slice(0, 3).map((serie) => ({
      id: serie.id.toString(),
    }));
  } catch {
    return [];
  }
}

export default async function TvPage({ params }) {
  const { id } = await params;

  // Fetch principale
  const serie = {
    media_type: "tv" as const,
    ...(await tmdb.tvShows.details(id, undefined, "it-IT")),
  };

  const seasons = serie?.seasons?.filter((s) => s.season_number !== 0) || [];

  // Fetch di tutte le stagioni in parallelo per velocità massima
  const seasonDetailsPromises = seasons.map((s) =>
    tmdb.tvSeasons
      .details({ tvShowID: id, seasonNumber: s.season_number }, null, {
        language: "it-IT",
      })
      .catch(() => ({ episodes: [] })),
  );

  const seasonDetails = await Promise.all(seasonDetailsPromises);

  // Costruiamo la mappa degli episodi
  const episodes = {};
  seasonDetails.forEach((details, index) => {
    const seasonNumber = seasons[index].season_number;
    episodes[seasonNumber] = details.episodes;
  });

  return (
    <main className="flex flex-col gap-12 pb-20">
      <HeroInfo movie={serie} seasons={seasons} episodes={episodes} />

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
            <TvRecommendations id={id} />
          </section>
        </Suspense>
      </div>
    </main>
  );
}
