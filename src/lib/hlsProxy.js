import { createHmac, timingSafeEqual } from "node:crypto";
// .js so plain Node can load this file too (src/lib/vixsrc.test.mjs)
import { unstable_cache } from "next/cache.js";
import proxyFetch from "./proxyFetch.js";

// BETTER_AUTH_SECRET is the existing local-dev secret in .env.
const SECRET = process.env.AUTH_SECRET || process.env.BETTER_AUTH_SECRET;
const TTL_SECONDS = 24 * 60 * 60;
const UPSTREAM_TIMEOUT_MS = 10000;
// Playlist tokens last 60 days and the AES key is the same for every title, so
// one proxied download a day serves every viewer.
// ponytail: fixed 24 h; a title vixsrc pulls or re-encodes stays broken until then.
export const CACHE_TTL = 24 * 60 * 60;

const isAllowed = (url) =>
  url.hostname === "vixsrc.to" &&
  (url.pathname.startsWith("/playlist/") || url.pathname.startsWith("/storage/"));

function signature(url, exp) {
  if (!SECRET) throw new Error("AUTH_SECRET mancante: impossibile firmare gli URL HLS");
  return createHmac("sha256", SECRET).update(`${url}\n${exp}`).digest("base64url");
}

export function signHlsUrl(url) {
  const exp = Math.floor(Date.now() / 1000) + TTL_SECONDS;
  return `/api/hls?u=${encodeURIComponent(url)}&exp=${exp}&sig=${signature(url, exp)}`;
}

export function verifyHlsUrl(raw, exp, sig) {
  if (!SECRET || !raw || !exp || !sig) return false;
  const expSec = Number(exp);
  if (!Number.isInteger(expSec) || expSec <= Date.now() / 1000) return false;
  let url;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" || !isAllowed(url)) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(signature(raw, expSec));
  return a.length === b.length && timingSafeEqual(a, b);
}

// vixsrc ties playlist tokens to the IP that generated them and Cloudflare
// rejects a Referer from our origin: playlists and the AES key must be fetched
// server-side. CDN segments are left untouched so video never passes from Vercel.
export function rewritePlaylist(text, baseUrl, sign = signHlsUrl) {
  // DO NOT REMOVE OR "SIMPLIFY": without this the TV build plays nothing.
  // vixsrc puts FORCED on AUDIO too; RFC 8216 allows it only on SUBTITLES and
  // native HLS (Chrome's parser: kConflictingMediaAttributes) rejects the whole master.
  // Verified 2026-12-19 in Chrome with movie 550 and tv 1396/1/1; guarded by
  // src/lib/vixsrc.test.mjs. Change it only after replaying both on native HLS.
  const signed = text
    .replace(/^#EXT-X-MEDIA:(?!.*TYPE=SUBTITLES).*$/gm, (line) => line.replace(/,FORCED=\w+/, ""))
    .replace(
    /https:\/\/vixsrc\.to\/(?:playlist|storage)\/[^\s"'<>]+/g,
    (raw) => {
      try {
        return isAllowed(new URL(raw)) ? sign(raw) : raw;
      } catch {
        return raw;
      }
    }
  );
  return signed.replace(/URI="([^"]+)"/g, (match, uri) => {
    if (uri.startsWith("/api/hls")) return match;
    let abs;
    try {
      abs = new URL(uri, baseUrl);
    } catch {
      return match;
    }
    return isAllowed(abs) ? `URI="${sign(abs.href)}"` : match;
  });
}

// Next's data cache is shared by every server instance. Bodies are stored
// before rewriting, because the signed URLs inside expire.
export const fetchUpstream = unstable_cache(
  async (raw) => {
    const res = await proxyFetch(raw, {
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36",
        Referer: "https://vixsrc.to/",
        Accept: "*/*",
      },
    });
    // throwing keeps a failure out of the cache
    if (!res.ok) throw new Error(`Upstream ${res.status}`);
    const type = res.headers.get("content-type") ?? "";
    const text = new URL(raw).pathname.startsWith("/playlist/") || type.includes("mpegurl");
    const buf = Buffer.from(await res.arrayBuffer());
    return { type, text, body: buf.toString(text ? "utf8" : "base64") };
  },
  ["vixsrc-upstream"],
  { revalidate: CACHE_TTL }
);

export async function hlsResponse(request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("u");
  const exp = searchParams.get("exp");
  const sig = searchParams.get("sig");
  if (!verifyHlsUrl(raw, exp, sig)) return new Response("Forbidden", { status: 403 });

  let upstream;
  try {
    upstream = await fetchUpstream(raw);
  } catch (err) {
    return new Response(`Proxy error: ${err.message}`, { status: 502 });
  }

  if (upstream.text) {
    return new Response(rewritePlaylist(upstream.body, raw), {
      headers: {
        "Content-Type": "application/vnd.apple.mpegurl",
        "Cache-Control": "no-store",
      },
    });
  }
  return new Response(Buffer.from(upstream.body, "base64"), {
    headers: {
      "Content-Type": upstream.type || "application/octet-stream",
      "Cache-Control": "no-store",
    },
  });
}
