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

export default function proxyFetch(input, init) {
  const d = dispatcher();
  return d ? undiciFetch(input, { ...init, dispatcher: d }) : fetch(input, init);
}
