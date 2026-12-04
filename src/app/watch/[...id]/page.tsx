import { vixsrcPlaylist } from "@/lib/vixsrc";
import { VideoPlayer } from "@/features/video-player/components/VideoPlayer";
import getNextEpisodeInfo from "@/lib/getNextEpisodeInfo";
import { getSession } from "@/lib/auth";

type PageProps = {
  readonly params: Promise<{ readonly id: [number, number, number] }>;
};

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const [tmdbMovieId, seasonNumber, episodeNumber] = id;

  if (process.env.NODE_ENV === "production") {
    const session = await getSession();
    if (!session) return null;
  }

  const isSeries = !!seasonNumber && !!episodeNumber;
  const watch = {
    tmdbId: tmdbMovieId,
    season: isSeries ? Number(seasonNumber) : null,
    episode: isSeries ? Number(episodeNumber) : null,
    isSeries,
  };

  const hlsMasterPlaylistUrl = await vixsrcPlaylist(...id);

  const nextEpisode = isSeries
    ? await getNextEpisodeInfo(
        tmdbMovieId,
        Number(seasonNumber),
        Number(episodeNumber),
      )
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
