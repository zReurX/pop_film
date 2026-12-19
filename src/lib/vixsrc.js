// .js so plain Node can load this file too (src/lib/vixsrc.test.mjs)
import { unstable_cache } from "next/cache.js";
import proxyFetch from "./proxyFetch.js";
import { CACHE_TTL, fetchUpstream, signHlsUrl } from "./hlsProxy.js";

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

const FETCH_TIMEOUT_MS = 5000;

// Every viewer of the same movie or episode gets the same stream: it is resolved
// through the proxy once a day and stored unsigned, because signed URLs expire.
const resolveCached = unstable_cache(resolveStream, ["vixsrc-stream"], {
  revalidate: CACHE_TTL,
});

export async function getStreamUrl(params) {
  const { src, thumbnails, creditsAt } = await resolveCached(params);
  return { servers: [{ name: "Server 1", src: signHlsUrl(src) }], thumbnails, creditsAt };
}

async function resolveStream({ type, id, season, episode }) {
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
    apiRes = await proxyFetch(`${BASE}${apiPath}`, {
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
    embedRes = await proxyFetch(embedUrl, {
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

  const playlist = new URL(`${BASE}/playlist/${videoId}`);
  playlist.searchParams.set("token", tokenMatch[1]);
  playlist.searchParams.set("expires", expiresMatch[1]);
  // h=1 only when FHD is allowed, otherwise the playlist answers 403
  if (/canPlayFHD\s*=\s*true/.test(embedHtml)) playlist.searchParams.set("h", "1");
  playlist.searchParams.set("lang", "it");

  // Only the cf=1 server: cf=0 serves segments from vix-content.net, which
  // rejects every IP except the proxy's, so it can never play in the browser.
  playlist.searchParams.set("cf", "1");
  const src = playlist.href;

  // Same cache as /api/hls: the player's first request for the master is free.
  let body;
  try {
    body = (await fetchUpstream(src)).body;
  } catch (err) {
    throw new Error(`Playlist: ${err.message}`);
  }
  if (!body.startsWith("#EXTM3U")) {
    throw new Error(`Playlist non è un manifest HLS: ${body.slice(0, 200)}`);
  }

  // The full master keeps every quality, audio track and subtitle for the player menus.
  const thumbsUrl = embedHtml.match(/thumbnailsUrl\s*=\s*'([^']+)'/)?.[1];
  const [thumbnails, creditsAt] = await Promise.all([
    thumbsUrl ? loadThumbnails(thumbsUrl) : null,
    findCreditsStart(body),
  ]);

  return { src, thumbnails, creditsAt };
}

const toSeconds = (t) =>
  t.split(":").reduce((acc, n) => acc * 60 + Number(n), 0);

async function getText(url) {
  const res = await proxyFetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`${url} ha risposto ${res.status}`);
  return res.text();
}

// End of the last spoken line: cues that only describe music or sounds
// ("[theme music playing]", "♪ ...") or credit the subtitlers are skipped.
export function lastDialogueEnd(vtt) {
  let last = null;
  for (const block of vtt.replace(/\r/g, "").split(/\n{2,}/)) {
    const lines = block.split("\n");
    const i = lines.findIndex((l) => l.includes("-->"));
    if (i === -1) continue;
    const text = lines
      .slice(i + 1)
      .join("\n")
      .replace(/<[^>]+>/g, "")
      .replace(/^-\s*/gm, "")
      .trim();
    if (
      !text ||
      text.includes("♪") ||
      /^[[(][^\])]*[\])]$/s.test(text) ||
      /sottotitol|subtitl|synced|translat|www\./i.test(text)
    )
      continue;
    const end = toSeconds(lines[i].split("-->")[1].trim().split(/\s/)[0]);
    if (last === null || end > last) last = end;
  }
  return last;
}

// VixSrc has no credits marker (window.video.timestamps is always empty), so
// the credits start where the dialogue ends in the full Italian or English subtitles.
async function findCreditsStart(master) {
  try {
    const subs = master
      .split("\n")
      .filter((l) => l.includes("TYPE=SUBTITLES") && !l.includes("[Forced]"));
    const pick =
      subs.find((l) => l.includes('LANGUAGE="ita"')) ??
      subs.find((l) => l.includes('LANGUAGE="eng"'));
    const playlistUrl = pick?.match(/URI="([^"]+)"/)?.[1];
    if (!playlistUrl) return null;
    const vttPath = (await fetchUpstream(playlistUrl)).body
      .split("\n")
      .find((l) => l.trim() && !l.startsWith("#"));
    if (!vttPath) return null;
    return lastDialogueEnd(await getText(new URL(vttPath.trim(), playlistUrl).href));
  } catch {
    return null; // the player falls back to the last 30 seconds
  }
}

// Some CDN edges send the VTT without CORS, so it is read here and handed to
// the player as plain data. Sprite images load as <img>, which needs no CORS.
export function parseThumbnailsVtt(vtt, baseUrl) {
  const cue =
    /([\d:.]+)\s+-->\s+([\d:.]+)\s+(\S+?)#xywh=(\d+),(\d+),(\d+),(\d+)/g;
  return [...vtt.matchAll(cue)].map(([, start, end, file, x, y, w, h]) => ({
    url: new URL(file, baseUrl).href,
    startTime: toSeconds(start),
    endTime: toSeconds(end),
    coords: { x: Number(x), y: Number(y) },
    width: Number(w),
    height: Number(h),
  }));
}

async function loadThumbnails(url) {
  try {
    const res = await proxyFetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const list = parseThumbnailsVtt(await res.text(), url);
    return list.length ? list : null;
  } catch {
    return null; // previews are optional
  }
}
