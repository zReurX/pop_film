export async function vixsrcPlaylist(tmdbId, seasonNumber, episodeNumber) {
  const url =
    seasonNumber !== undefined
      ? `https://vixsrc.to/tv/${tmdbId}/${seasonNumber}/${episodeNumber}/`
      : `https://vixsrc.to/movie/${tmdbId}`;

  let result;
  try {
    result = await fetch(url, {
      cache: "no-cache",
    });
  } catch (error) {
    console.error("vixsrcPlaylist upstream fetch error:", error);
    return false;
  }

  if (result.status !== 200) {
    console.warn("vixsrcPlaylist non-200 status:", result.status, url);
    return false;
  }

  const text = await result.text();
  console.log(
    text.replaceAll(/\n/g, "").replaceAll(/ /g, "").replaceAll(/\\/g, "/"),
  );
  const playlistData = text.match(
    RegExp(
      "token': '(.+)',\n[ ]+'expires': '(.+)',\n.+\n.+\n.+url: '(.+)',\n[ ]+}\n[ ]+window.canPlayFHD = (false|true)",
    ),
  );
  console.log(playlistData);

  if (!playlistData) {
    console.warn("vixsrcPlaylist: unable to extract playlist data for", url);
    return false;
  }

  const token = playlistData[1];
  const expires = playlistData[2];
  const playlistUrl = new URL(playlistData[3]);
  const canPlayFHD = playlistData[4];
  const b = playlistUrl.searchParams.get("b");

  playlistUrl.searchParams.append("token", token);
  playlistUrl.searchParams.append("expires", expires);
  if (b !== null) playlistUrl.searchParams.append("b", b);
  if (canPlayFHD === "true") playlistUrl.searchParams.append("h", "1");

  return playlistUrl.toString();
}
