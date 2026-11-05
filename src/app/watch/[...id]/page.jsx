import { auth, signIn } from "@/lib/auth";
import BackLink from "./BackLink";
import { getStreamUrl } from "@/lib/vixsrc";
import Player from "@/components/Player";

async function page({ params }) {
  const { id } = await params;
  const [tmdbId, seasonNumber, episodeNumber] = id;
  // const session = await auth();
  // if (!session) await signIn("", { redirectTo: `/${id[0]}/${id[1]}` });
  const type = id.length > 1 ? "tv" : "movie";

  const streamUrl = await getStreamUrl({
    type,
    id: tmdbId,
    season: seasonNumber,
    episode: episodeNumber,
  }).catch(() => null);

  return (
    <div className="h-full w-full flex items-center justify-center">
      <BackLink />
      <Player link={streamUrl} />
    </div>
  );
}

export default page;
