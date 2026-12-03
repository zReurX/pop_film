import { createHmac, timingSafeEqual } from "node:crypto";
import proxyFetch from "./proxyFetch.js";

const SECRET = process.env.AUTH_SECRET;
const TTL_SECONDS = 24 * 60 * 60;
const UPSTREAM_TIMEOUT_MS = 10000;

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
  const signed = text.replace(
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

export async function hlsResponse(request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("u");
  const exp = searchParams.get("exp");
  const sig = searchParams.get("sig");
  if (!verifyHlsUrl(raw, exp, sig)) return new Response("Forbidden", { status: 403 });

  let upstream;
  try {
    upstream = await proxyFetch(raw, {
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: { Referer: "https://vixsrc.to/", Accept: "*/*" },
    });
  } catch (err) {
    return new Response(`Proxy error: ${err.message}`, { status: 502 });
  }
  if (!upstream.ok) return new Response(`Upstream ${upstream.status}`, { status: 502 });

  const path = new URL(raw).pathname;
  const type = upstream.headers.get("content-type") ?? "";
  if (path.startsWith("/playlist/") || type.includes("mpegurl")) {
    return new Response(rewritePlaylist(await upstream.text(), raw), {
      headers: {
        "Content-Type": "application/vnd.apple.mpegurl",
        "Cache-Control": "no-store",
      },
    });
  }
  return new Response(await upstream.arrayBuffer(), {
    headers: {
      "Content-Type": type || "application/octet-stream",
      "Cache-Control": "no-store",
    },
  });
}
