"use client";
import { useState } from "react";
import HeroNav from "./HeroNav";
import HeroDettagli from "./HeroDettagli";
import HeroPanoramica from "./HeroPanoramica";
import HeroEpisodi from "./HeroEpisodi";
import { Episode, Season } from "tmdb-ts";
import { tmdbImageUrl } from "@/lib/utils";
import { GenericMedia } from "@/types/tmdb";

type ActiveTab = "Panoramica" | "Dettagli" | "Episodi";

interface RenderContentProps {
  readonly active: ActiveTab;
  readonly movie: GenericMedia;
  readonly seasons?: Season[];
  readonly episodes?: Episode[][];
}

function RenderContent({
  active,
  movie,
  seasons,
  episodes,
}: RenderContentProps) {
  switch (active) {
    case "Panoramica":
      return <HeroPanoramica movie={movie} />;
    case "Dettagli":
      return <HeroDettagli movie={movie} />;
    case "Episodi":
      return (
        seasons &&
        episodes && <HeroEpisodi seasons={seasons} episodes={episodes} />
      );
    default:
      return null;
  }
}

interface HeroInfoProps {
  readonly movie: GenericMedia;
  readonly seasons?: Season[] | null;
  readonly episodes?: Episode[][] | null;
}

function HeroInfo({ movie, seasons = null, episodes = null }: HeroInfoProps) {
  const [active, setActive] = useState<ActiveTab>("Panoramica");

  const links: ActiveTab[] = ["Panoramica", "Dettagli"];
  if (seasons && seasons.length > 0) links.push("Episodi");

  const backdropUrl = tmdbImageUrl(movie?.backdrop_path, "w1280");

  return (
    <div className="relative min-h-[600px] md:min-h-[700px] w-full overflow-hidden rounded-3xl bg-background shadow-2xl transition-all duration-500">
      {backdropUrl && (
        <>
          <div
            className="absolute inset-0 bg-center bg-cover transition-all duration-1000 scale-105"
            style={{ backgroundImage: `url(${backdropUrl})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-transparent md:via-background/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
        </>
      )}

      <div className="relative z-10 flex flex-col-reverse md:flex-row p-6 md:p-16 gap-10 md:items-center min-h-[600px] md:min-h-[700px]">
        {/* <div className="flex-1 overflow-hidden min-w-0 animate-in fade-in slide-in-from-left-6 duration-700">
        </div> */}
        {seasons && episodes ? (
          <RenderContent
            active={active}
            movie={movie}
            seasons={seasons}
            episodes={episodes}
          />
        ) : (
          <RenderContent active={active} movie={movie} />
        )}

        <div className="w-full md:w-64 flex-shrink-0 animate-in fade-in slide-in-from-right-6 duration-700 border-b md:border-b-0 md:border-l border-primary/50 pb-6 md:pb-0 md:pl-8">
          <HeroNav
            links={links}
            active={active}
            setActive={(link) => setActive(link as ActiveTab)}
          />
        </div>
      </div>
    </div>
  );
}

export default HeroInfo;
