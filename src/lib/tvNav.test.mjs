// Run with: node --experimental-detect-module src/lib/tvNav.test.mjs
import assert from "node:assert/strict";
import { pick } from "./tvNav.js";

// fake elements: page positions with the page scrolled down 1000px
globalThis.scrollY = 1000;
const el = (name, left, top, w, h, header = false) => ({
  name,
  closest: (sel) => (sel === "header" && header ? {} : null),
  getBoundingClientRect: () => ({ left, top: header ? top : top - 1000, width: w, height: h }),
});

const nav = el("nav", 200, 20, 100, 40, true); // sticky header
const play = el("play", 100, 900, 200, 60); // hero, now scrolled away
const a1 = el("a1", 100, 1100, 300, 450);
const a2 = el("a2", 420, 1100, 300, 450);
const b1 = el("b1", 100, 1650, 300, 450);
const b2 = el("b2", 420, 1650, 300, 450);
const all = [nav, play, a1, a2, b1, b2];

assert.equal(pick(b2, "up", all).name, "a2", "up goes to the rail above, not the header");
assert.equal(pick(a1, "up", all).name, "play", "up from the first rail goes to the hero");
assert.equal(pick(play, "up", all).name, "nav", "the header comes after the hero");
assert.equal(pick(a2, "right", all), undefined, "end of a rail: right stays put");
assert.equal(pick(a1, "right", all).name, "a2");
assert.equal(pick(a2, "down", all).name, "b2");
assert.equal(pick(b1, "down", all), null);
console.log("tvNav ok");
