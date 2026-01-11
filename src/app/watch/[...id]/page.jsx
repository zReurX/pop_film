import { auth, signIn } from "@/lib/auth";
import BackLink from "./BackLink";
import { vixsrcPlaylist } from "@/lib/vixsrc";
import Player from "@/components/Player";
import { use } from "react";
import { CloudHail } from "lucide-react";

async function page({ params }) {
  const { id } = await params;
  console.log(id)
  const [tmdbMovieId, seasonNumber, episodeNumber] = id;
  const session = await auth();
  if (!session) await signIn("", { redirectTo: `/${id[0]}/${id[1]}` });
  const watch = {
    tmdbId: tmdbMovieId, 
    seasonId: seasonNumber,
    episodeId: episodeNumber
  }

  const hlsMasterPlaylistUrl = await vixsrcPlaylist(...id);
 console.log(hlsMasterPlaylistUrl)
  return (
    <div className="h-full w-full flex items-center justify-center">
      <BackLink />
      <Player link={hlsMasterPlaylistUrl} />
    </div>
  );
}

export default page;
