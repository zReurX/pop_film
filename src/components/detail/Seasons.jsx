"use client";
import Rail from "@/components/Rail";
import CardEpisode from "@/components/CardEpisode/CardEpisode";
import SeasonPicker from "@/components/SeasonPicker";
import useSeasonEpisodes from "./useSeasonEpisodes";

// Season picker + episode rail.
export default function Seasons({ showId, seasons, initial }) {
  const { current, episodes, status, pick } = useSeasonEpisodes(showId, initial);

  return (
    <section className="reveal">
      <h2 className="mb-3 text-xl font-semibold tracking-tight md:text-2xl">Episodi</h2>
      <SeasonPicker seasons={seasons} current={current} onPick={pick} className="mb-4" />
      {status === "loading" ? (
        <div className="flex gap-4 overflow-hidden" aria-label="Caricamento episodi">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="w-[80%] shrink-0 sm:w-[46%] lg:w-[31.5%] xl:w-[24%]">
              <div className="shimmer aspect-video rounded-xl" />
              <div className="shimmer mt-2 h-3.5 w-2/3 rounded" />
            </div>
          ))}
        </div>
      ) : status === "error" ? (
        <p className="rounded-2xl border border-dashed py-10 text-center text-sm text-muted-foreground">
          Impossibile caricare gli episodi.{" "}
          <button type="button" onClick={() => pick(current)} className="font-medium text-foreground underline underline-offset-4">
            Riprova
          </button>
        </p>
      ) : episodes?.length ? (
        <Rail key={current} variant="wide">
          {episodes.map((ep) => (
            <CardEpisode key={ep.id} ep={ep} showId={showId} />
          ))}
        </Rail>
      ) : (
        <p className="text-sm text-muted-foreground">Nessun episodio ancora disponibile.</p>
      )}
    </section>
  );
}
