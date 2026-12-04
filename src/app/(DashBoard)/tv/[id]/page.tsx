import HeroInfo from "@/components/HeroInfo";
import {
  tmdb,
  tvSeasonsDetails,
  tvShowsDetails,
  tvShowsPopular,
  tvShowsRecommendations,
} from "@/lib/tmdb";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import Swiper from "@/components/Swiper";
import { Metadata } from "next";

type Params = Promise<{ id: string }>;

interface TvPageProps {
  params: Params;
}

export async function generateMetadata({ params }: TvPageProps): Promise<Metadata> {
  const { id } = await params;
  const numId = parseInt(id, 10);
  try {
    const serie = await tmdb.tvShows.details(numId, undefined, "it-IT");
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
    const popular = await tvShowsPopular();
    return popular.results.slice(0, 3).map((serie) => ({
      id: serie.id.toString(),
    }));
  } catch {
    return [];
  }
}

export default async function TvPage({ params }: TvPageProps) {
  const { id } = await params;
  const numId = parseInt(id, 10);

  // Fetch principale
  const serie = await tvShowsDetails(numId);
  const recommendations = await tvShowsRecommendations(numId);

  const seasons = serie?.seasons?.filter((s: any) => s.season_number !== 0) || [];

  // Fetch di tutte le stagioni in parallelo per velocità massima
  const seasonDetails = await Promise.all(
    seasons.map((s: any) =>
      tvSeasonsDetails({ tvShowID: numId, seasonNumber: s.season_number }),
    ),
  );

  // Costruiamo la mappa degli episodi
  const episodes = seasonDetails.map((details: any) => {
    return details.episodes;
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
                {Array(5).map((_, i) => (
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
