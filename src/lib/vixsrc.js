const BASE = "https://vixsrc.to";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36";

function browserHeaders(extra = {}) {
  return {
    "User-Agent": UA,
    "Accept": "*/*",
    "Accept-Language": "it-IT,it;q=0.9,en-US;q=0.8,en;q=0.7",
    "sec-ch-ua": '"Not:A-Brand";v="8", "Chromium";v="156", "Google Chrome";v="156"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"Windows"',
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-origin",
    ...extra,
  };
}

const RESOLUTION_MAP = {
  "720p": "1280x720",
  "480p": "854x480",
};

const FETCH_TIMEOUT_MS = 5000;

export async function getStreamUrl({
  type,
  id,
  season,
  episode,
  quality = "720p",
}) {
  if (type === "tv") {
    if (!season || !episode) {
      throw new Error("Per type 'tv' servono season e episode");
    }
  } else if (type !== "movie") {
    throw new Error('type deve essere "movie" o "tv"');
  }

  const apiPath =
    type === "movie"
      ? `/api/movie/${id}`
      : `/api/tv/${id}/${season}/${episode}`;

  let apiRes;
  try {
    apiRes = await fetch(`${BASE}${apiPath}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { Accept: "application/json", ...browserHeaders() },
    });
  } catch (err) {
    throw new Error(`Errore di rete chiamando ${apiPath}: ${err.message}`);
  }

  if (!apiRes.ok) {
    throw new Error(`API ${apiPath} ha risposto ${apiRes.status}`);
  }

  const data = await apiRes.json();
  if (!data?.src) {
    throw new Error(
      `API ${apiPath} non ha restituito campo "src": ${JSON.stringify(data)}`
    );
  }

  const videoId = new URL(data.src, BASE).pathname.replace("/embed/", "");
  if (!videoId) {
    throw new Error(`Impossibile estrarre videoId da: ${data.src}`);
  }

  const embedUrl = `${BASE}${data.src}`;

  let embedRes;
  try {
    embedRes = await fetch(embedUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        ...browserHeaders(),
        Referer: "https://vixsrc.to/",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "sec-fetch-dest": "iframe",
        "sec-fetch-mode": "navigate",
        "sec-fetch-user": "?1",
        "upgrade-insecure-requests": "1",
      },
    });
  } catch (err) {
    throw new Error(`Errore di rete caricando embed: ${err.message}`);
  }

  if (!embedRes.ok) {
    throw new Error(`Embed page ha risposto ${embedRes.status}`);
  }

  const embedHtml = await embedRes.text();
  const tokenMatch = embedHtml.match(/'token'\s*:\s*'([^']+)'/);
  const expiresMatch = embedHtml.match(/'expires'\s*:\s*'([^']+)'/);
  if (!tokenMatch || !expiresMatch) {
    throw new Error("Impossibile estrarre masterPlaylist.params dalla pagina embed");
  }

  const playlistUrl = `${BASE}/playlist/${videoId}?token=${encodeURIComponent(
    tokenMatch[1]
  )}&expires=${encodeURIComponent(expiresMatch[1])}&h=1&lang=it`;

  let playlistRes;
  try {
    playlistRes = await fetch(playlistUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { ...browserHeaders(), Referer: embedUrl },
    });
  } catch (err) {
    throw new Error(`Errore di rete chiamando playlist: ${err.message}`);
  }

  if (!playlistRes.ok) {
    throw new Error(`Playlist ha risposto ${playlistRes.status}`);
  }

  const body = await playlistRes.text();
  if (!body.startsWith("#EXTM3U")) {
    throw new Error(`Playlist non è un manifest HLS: ${body.slice(0, 200)}`);
  }

  const targetRes = RESOLUTION_MAP[quality];
  if (!targetRes) {
    throw new Error(`Qualità non supportata: ${quality}. Usa "720p" o "480p".`);
  }

  const lines = body.split("\n");
  const streamIndex = lines.findIndex(
    (line) =>
      line.startsWith("#EXT-X-STREAM-INF:") &&
      line.includes(`RESOLUTION=${targetRes}`)
  );
  if (streamIndex === -1 || !lines[streamIndex + 1]) {
    throw new Error(`Variante ${quality} non trovata nel master manifest`);
  }

  const streamLine = lines[streamIndex];
  const variantUrl = new URL(lines[streamIndex + 1].trim(), playlistUrl).href;
  const audioGroup = streamLine.match(/AUDIO="([^"]+)"/)?.[1];
  if (!audioGroup) return variantUrl;

  // TV variants are video-only: keep the audio renditions in a tiny master.
  const audioLines = lines.filter(
    (line) =>
      line.startsWith("#EXT-X-MEDIA:") &&
      line.includes("TYPE=AUDIO") &&
      line.includes(`GROUP-ID="${audioGroup}"`)
  );
  if (!audioLines.length) return variantUrl;

  const master = [
    "#EXTM3U",
    ...audioLines,
    streamLine.replace(/,SUBTITLES="[^"]*"/g, ""),
    lines[streamIndex + 1].trim(),
  ].join("\n");

  return `data:application/vnd.apple.mpegurl;base64,${Buffer.from(
    master
  ).toString("base64")}`;
}
