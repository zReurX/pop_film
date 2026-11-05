# Vixsrc HLS Stream Integration — Design

## Intent

Replace the broken page-scraping in `src/lib/vixsrc.js` with the verified flow from the `test-vixsrc` project, so movies and TV episodes play through the existing Vidstack player.

## Goals

- Resolve a playable 720p HLS URL server-side from a TMDB id.
- Support both movies and TV episodes (`/watch/{id}` and `/watch/{id}/{season}/{episode}`).
- Keep the current Vidstack player UI.
- Remove the unused open proxy route.

## Non-goals

- Quality selector (720p/480p/1080p).
- Custom hls.js player UI.
- Auth changes (currently commented out in the working tree).
- Prisma schema changes.

## Anti-goals

- Browser-side calls to `vixsrc.to` (its API has no CORS headers).
- Keeping a proxy when direct playback is proven possible.

## Approaches considered

**A. Server-side variant URL + Vidstack (chosen).** Port `getStreamUrl` from the test into `src/lib/vixsrc.js`; the watch server component resolves the URL and passes it to the existing player. Manifests, segments and the AES key are CORS-enabled and play directly in the browser.

**B. Exact replica of the test player.** hls.js + native `<video>` + Next proxy routes for manifest, segments and key. Rejected: more code, more failure points, loses the current player UI.

## Decisions

- Quality is fixed at `720p`, as in the test.
- Fetching and token extraction happen server-side with `cache: "no-store"`.
- Upstream failures throw in the lib; the watch page catches them and passes `null` to the player, which already renders "Contenuto non Disponibile".
- The proxy route and the `onHlsLibLoaded` hack are removed.

## Risks

- Server-side calls from a datacenter IP (for example Vercel) may be blocked by Cloudflare. Locally the flow is verified. If that happens, add a proxy fallback route.
- Direct playback depends on the CDN keeping `Access-Control-Allow-Origin: *`. Verified on the current edge host.
- A TV detail page's main "Riproduci" link points to `/watch/{tvId}` without season/episode and is treated as a movie. Pre-existing behavior, out of scope.

## Verification

- `getStreamUrl` returns a `/playlist/...` URL with `rendition=720p` for movie `293270` and TV `1396/1/1`.
- `/watch/293270` and `/watch/1396/1/1` play in the browser.
- An invalid id shows the existing fallback message instead of crashing.
