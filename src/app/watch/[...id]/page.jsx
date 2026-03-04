// app/[...id]/page.tsx  (o dove hai il route)
import { auth, signIn } from "@/lib/auth";
import BackLink from "./BackLink";
import { vixsrcPlaylist } from "@/lib/vixsrc";
import Player from "@/components/Player";
import getNextEpisodeInfo from "@/lib/getNextEpisodeInfo";

export default async function Page({ params }) {
  const { id } = await params;
  const [tmdbMovieId, seasonNumber, episodeNumber] = id;
  if (process.env.NODE_ENV === "production") {
    const session = await auth();
    if (!session) await signIn("", { redirectTo: `/${id[0]}/${id[1]}` });
  }

  const isSeries = !!seasonNumber && !!episodeNumber;
  const watch = {
    tmdbId: tmdbMovieId,
    season: isSeries ? Number(seasonNumber) : null,
    episode: isSeries ? Number(episodeNumber) : null,
    isSeries
  };

  const hlsMasterPlaylistUrl = await vixsrcPlaylist(...id);

  // opzionale: prefetch next episode info per disabilitare il bottone se ultimo
  const nextEpisode = isSeries ? await getNextEpisodeInfo(tmdbMovieId, watch.season, watch.episode) : null;

  return (
    <div className="h-full w-full flex items-center justify-center">
      <BackLink />
      <Player
        link={hlsMasterPlaylistUrl}
        watch={watch}
        nextEpisode={nextEpisode}
      />
    </div>
  );
}
