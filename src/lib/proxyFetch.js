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
  if (new URL(input).hostname !== "vixsrc.to") {
    const res = await fetch(input, init).catch(() => null);
    if (res?.ok) return res;
  }
  return undiciFetch(input, { ...init, dispatcher: d });
}
