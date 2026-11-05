# Vixsrc HLS Stream Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the broken vixsrc page scraping with the verified API → embed → playlist flow and play the 720p HLS variant in the existing Vidstack player.

**Architecture:** A server-side `getStreamUrl` resolves a direct 720p media-playlist URL. The watch server component passes it to the existing client-side Vidstack `Player`. Manifests, segments and the AES key are CORS-enabled, so no proxy route is used.

**Tech Stack:** Next.js 15 App Router, React 19, Vidstack 1.12 (hls.js), Node `fetch`.

**Spec:** `docs/superpowers/specs/2026-11-05-vixsrc-stream-integration-design.md`

## Global Constraints

- Default quality is `720p`.
- No new dependencies.
- All `vixsrc.to` requests happen server-side.
- Auth in the watch page stays commented out exactly as it is now.
- Do not touch `prisma/schema.prisma` or any other uncommitted user work.

## Review Focus

- Invalid input: `type` other than `movie`/`tv`, or `tv` without season/episode, throws before any network call. Task 1 checks both.
- TV routing: `/watch/1396/1/1` resolves through `/api/tv/1396/1/1`, not `/api/movie/1396`. Task 1 checks it.
- Upstream failure: non-200, missing `src`, missing token/expires, or a non-HLS playlist throws and the watch page renders the existing fallback instead of crashing. Task 2 checks an invalid id in the browser.
- Playback CORS: the resolved variant, its segments and `enc.key` must load directly from the browser. Task 2 checks playback.
- Stale token: the URL is resolved on every page render with `cache: "no-store"`; no token is persisted. Covered by Task 1's fetch options.

---

### Task 1: Replace `vixsrc.js` with `getStreamUrl`

**Files:**
- Modify: `src/lib/vixsrc.js` (full rewrite)
- Test: no committed test file; use the Node self-checks below.

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: `export async function getStreamUrl({ type, id, season, episode, quality = "720p" })` returning `Promise<string>` (direct 720p variant URL). Throws `Error` on invalid input or upstream failure.

- [ ] **Step 1: Write the failing self-check**

Run:

```powershell
node --input-type=module -e "import { getStreamUrl } from './src/lib/vixsrc.js'; const url = await getStreamUrl({ type: 'movie', id: '293270' }); if (!url.includes('/playlist/') || !url.includes('rendition=720p')) throw new Error('bad url: ' + url); console.log(url);"
```

Expected: FAIL because the current file exports `vixsrcPlaylist`, not `getStreamUrl`.

- [ ] **Step 2: Rewrite `src/lib/vixsrc.js`**

Implement exactly this flow. Keep the constants and helper values verbatim; they come from the working test project.

```js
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
```

`getStreamUrl` steps:

1. Validate: `type === "tv"` requires `season` and `episode`; otherwise `type` must be `"movie"`, else throw.
2. Build `apiPath` (`/api/movie/{id}` or `/api/tv/{id}/{season}/{episode}`) and `fetch` with `{ cache: "no-store", headers: { Accept: "application/json", ...browserHeaders() } }`.
3. Parse JSON. Throw unless `data.src` exists. Extract `videoId` with `new URL(data.src, BASE).pathname.replace("/embed/", "")`.
4. Fetch `BASE + data.src` with:

```js
{
  cache: "no-store",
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
}
```
5. Extract `token` with `/'token'\s*:\s*'([^']+)'/` and `expires` with `/'expires'\s*:\s*'([^']+)'/`; throw if either is missing.
6. Fetch `` `${BASE}/playlist/${videoId}?token=${encodeURIComponent(token)}&expires=${encodeURIComponent(expires)}&h=1&lang=en` `` with `{ cache: "no-store", headers: { ...browserHeaders(), Referer: embedUrl } }`.
7. Throw unless the body starts with `#EXTM3U`.
8. Map `quality` with `{ "720p": "1280x720", "480p": "854x480" }`; throw for anything else.
9. Match `new RegExp(\`#EXT-X-STREAM-INF:[\\s\\S]*?RESOLUTION=${targetRes}[\\s\\S]*?\\n(.+)\`)`; throw if absent.
10. Return `new URL(match[1].trim(), playlistUrl).href`.

Delete the old `vixsrcPlaylist` export.

- [ ] **Step 3: Run the movie self-check**

Run the Step 1 command.

Expected: PASS, printing `https://vixsrc.to/playlist/...rendition=720p...`.

- [ ] **Step 4: Check TV routing and validation**

```powershell
node --input-type=module -e "import { getStreamUrl } from './src/lib/vixsrc.js'; const url = await getStreamUrl({ type: 'tv', id: '1396', season: '1', episode: '1' }); if (!url.includes('/playlist/') || !url.includes('rendition=720p')) throw new Error('bad url: ' + url); console.log(url); await getStreamUrl({ type: 'tv', id: '1396' }).then(() => { throw new Error('expected rejection') }, (e) => console.log('ok:', e.message)); await getStreamUrl({ type: 'bogus', id: '1' }).then(() => { throw new Error('expected rejection') }, (e) => console.log('ok:', e.message));"
```

Expected: PASS, prints the TV URL and two `ok:` lines.

- [ ] **Step 5: Commit**

```powershell
git add src/lib/vixsrc.js
git commit -m "feat: resolve vixsrc HLS streams via API and embed page"
```

---

### Task 2: Wire the watch page to `getStreamUrl`

**Files:**
- Modify: `src/app/watch/[...id]/page.jsx`

**Interfaces:**
- Consumes: `getStreamUrl` from Task 1.
- Produces: no exports; renders `<Player link={string | null} />`.

- [ ] **Step 1: Update the page**

Replace the `vixsrcPlaylist` import and call with:

```js
import { getStreamUrl } from "@/lib/vixsrc";

const [tmdbId, seasonNumber, episodeNumber] = id;
const type = id.length > 1 ? "tv" : "movie";

const streamUrl = await getStreamUrl({
  type,
  id: tmdbId,
  season: seasonNumber,
  episode: episodeNumber,
}).catch(() => null);
```

Pass `link={streamUrl}` to `Player`. Remove the unused `watch` object, the `console.log` lines, and the unused `use` and `CloudHail` imports. Leave the commented auth block and its `auth`/`signIn` imports as is.

- [ ] **Step 2: Start the dev server**

```powershell
npm run dev
```

Expected: server ready on `http://localhost:3000`.

- [ ] **Step 3: Check movie playback**

Open `http://localhost:3000/watch/293270`.

Expected: the Vidstack player loads and the video starts playing. If autoplay is blocked, press play; the timeline must advance.

- [ ] **Step 4: Check TV playback**

Open `http://localhost:3000/watch/1396/1/1`.

Expected: same playback behavior for the episode.

- [ ] **Step 5: Check the fallback**

Open `http://localhost:3000/watch/0`.

Expected: "Contenuto non Disponibile" and a "Torna al Home" button; no server error page.

- [ ] **Step 6: Commit**

```powershell
git add "src/app/watch/[...id]/page.jsx"
git commit -m "feat: use vixsrc stream URL in watch page"
```

---

### Task 3: Remove the player proxy hack

**Files:**
- Modify: `src/components/Player.jsx` (remove the `onHlsLibLoaded` block)
- Delete: `src/app/proxy/[url]/route.js`

**Interfaces:**
- Consumes: `link` prop from Task 2.
- Produces: unchanged `Player` default export.

- [ ] **Step 1: Remove the hack**

Delete the `onHlsLibLoaded` prop and its `xhrSetup` block from `Player.jsx`. Keep `onHlsError`, `storage`, `preferNativeHLS`, the source and the layout unchanged.

- [ ] **Step 2: Delete the proxy route**

```powershell
Remove-Item -Recurse -Force "src/app/proxy"
```

- [ ] **Step 3: Confirm nothing references the proxy**

```powershell
rg "proxy/" src
```

Expected: no matches.

- [ ] **Step 4: Re-check playback**

With the dev server still running, open `http://localhost:3000/watch/293270` again.

Expected: playback still works without the proxy.

- [ ] **Step 5: Build check**

```powershell
npx next build
```

Expected: compilation succeeds with no errors. Do not use `npm run build`, which runs Prisma migrations.

- [ ] **Step 6: Commit**

```powershell
git add src/components/Player.jsx src/app/proxy
git commit -m "refactor: remove obsolete vixsrc proxy hack"
```
