import { fetch as undiciFetch, ProxyAgent } from "undici";

// vixsrc sits behind Cloudflare, which blocks datacenter IPs such as Vercel's.
// With VIXSRC_PROXY_URL set every vixsrc request goes through the residential
// proxy; locally it is unset and requests go direct.
let agent;
function dispatcher() {
  const url = process.env.VIXSRC_PROXY_URL;
  if (!url) return null;
  return (agent ??= new ProxyAgent(url));
}

export default async function proxyFetch(input, init) {
  const d = dispatcher();
  if (!d) return fetch(input, init);
  // The proxy has a small monthly quota. Only vixsrc.to is behind Cloudflare:
  // its CDN (thumbnails, subtitles) is tried direct and proxied only if it refuses.
  // The direct try has its own short timeout so it never uses up the caller's
  // signal. Any refusal is retried: vix-content.net answers 404 to every IP but the proxy's.
  let direct = null;
  if (new URL(input).hostname !== "vixsrc.to") {
    direct = await fetch(input, { ...init, signal: AbortSignal.timeout(2000) }).catch(
      () => null
    );
    if (direct?.ok) return direct;
  }
  // vixsrc.to is proxied when configured, but a dead or exhausted proxy must not
  // break playback: fall back to a direct request when the proxy fails.
  let proxied = null;
  try {
    proxied = await undiciFetch(input, { ...init, dispatcher: d });
    if (proxied.ok) return proxied;
  } catch {}
  if (direct) return proxied ?? direct;
  try {
    const res = await fetch(input, init);
    return res.ok || !proxied ? res : proxied;
  } catch (err) {
    if (proxied) return proxied;
    throw err;
  }
}
