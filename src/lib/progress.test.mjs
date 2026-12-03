// Run with: node src/lib/progress.test.mjs
import assert from "node:assert/strict";
import { parseProgress } from "./progress.js";

assert.deepEqual(parseProgress({ type: "movie", id: 550, time: 120.7, duration: 8348 }), {
  type: "movie", id: 550, season: null, episode: null,
  time: 120, duration: 8348, finished: false, next: null,
});

const tv = parseProgress({
  type: "tv", id: 1399, season: 1, episode: 1, time: 3625, duration: 3695,
  finished: true, next: { season: 1, episode: 2 },
});
assert.deepEqual([tv.season, tv.episode, tv.finished, tv.next], [1, 1, true, { season: 1, episode: 2 }]);

// rejected: unknown type, missing episode, bad id, garbage
assert.equal(parseProgress({ type: "anime", id: 1 }), null);
assert.equal(parseProgress({ type: "tv", id: 1399, season: 1 }), null);
assert.equal(parseProgress({ type: "movie", id: -5 }), null);
assert.equal(parseProgress({ type: "movie", id: "550" }), null);
assert.equal(parseProgress(null), null);

// out-of-range numbers become 0, a broken next episode is dropped
const odd = parseProgress({ type: "tv", id: 1, season: 1, episode: 1, time: 1e12, next: { season: "x" } });
assert.equal(odd.time, 0);
assert.equal(odd.next, null);
console.log("progress: ok");
