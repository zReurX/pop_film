import { auth, signIn } from "@/lib/auth";
import { vixsrcPlaylist } from "@/lib/vixsrc";
import { VideoPlayer } from "@/features/video-player/components/VideoPlayer";
import getNextEpisodeInfo from "@/lib/getNextEpisodeInfo";

export default async function Page({ params }) {
  const { id } = await params;
  const [tmdbMovieId, seasonNumber, episodeNumber] = id;
  
  if (process.env.NODE_ENV === "production") {
    const session = await auth();
    if (!session) await signIn("", { redirectTo: `/watch/${id.join('/')}` });
  }

  const isSeries = !!seasonNumber && !!episodeNumber;
  const watch = {
    tmdbId: tmdbMovieId,
    season: isSeries ? Number(seasonNumber) : null,
    episode: isSeries ? Number(episodeNumber) : null,
    isSeries
  };

  const hlsMasterPlaylistUrl = await vixsrcPlaylist(...id);

  // Fetch info per il prossimo episodio se è una serie
  const nextEpisode = isSeries 
    ? await getNextEpisodeInfo(tmdbMovieId, watch.season, watch.episode) 
    : null;

  return (
    <div className="fixed inset-0 bg-black z-[100]">
      <VideoPlayer
        link={hlsMasterPlaylistUrl}
        watch={watch}
        nextEpisode={nextEpisode}
      />
    </div>
  );
}
