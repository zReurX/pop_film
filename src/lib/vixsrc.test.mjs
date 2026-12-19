// Run with: node src/lib/vixsrc.test.mjs
import assert from "node:assert/strict";
import { lastDialogueEnd, parseThumbnailsVtt } from "./vixsrc.js";
import { rewritePlaylist } from "./hlsProxy.js";

const subs = [
  "WEBVTT",
  "",
  "1\r\n00:59:58.000 --> 01:00:25.500 align:middle\r\n- Lo faccio per amore.\r\n- (Ansima)",
  "2\n01:00:30.000 --> 01:00:34.000\n( theme music playing )",
  "3\n01:00:40.000 --> 01:00:45.000\n<i>♪ This girl won't wait ♪</i>",
  "4\n01:01:00.000 --> 01:01:05.000\nSottotitoli a cura di qualcuno",
].join("\n\n");
assert.equal(lastDialogueEnd(subs), 3625.5);
assert.equal(lastDialogueEnd("WEBVTT\n\n00:00:01.000 --> 00:00:02.000\n[music]"), null);

const vtt = `WEBVTT

00:00:00.000 --> 00:00:16.000
sprite-01.webp#xywh=0,0,180,101

01:02:03.500 --> 01:02:19.500
sprite-02.webp#xywh=360,101,180,101
`;

const [a, b] = parseThumbnailsVtt(vtt, "https://cdn.example/hls/x/thumbnails/thumbnails.vtt");
assert.equal(a.url, "https://cdn.example/hls/x/thumbnails/sprite-01.webp");
assert.deepEqual([a.startTime, a.endTime, a.width, a.height], [0, 16, 180, 101]);
assert.equal(b.startTime, 3723.5);
assert.deepEqual(b.coords, { x: 360, y: 101 });
assert.equal(parseThumbnailsVtt("WEBVTT\n", "https://x.example/").length, 0);
console.log("vixsrc thumbnails + credits: ok");

// FORCED is only legal on SUBTITLES: Chrome native HLS rejects the master otherwise
const master = [
  '#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",NAME="Italian",DEFAULT=YES,AUTOSELECT=YES,FORCED=NO,LANGUAGE="ita",URI="a.m3u8"',
  '#EXT-X-MEDIA:TYPE=SUBTITLES,GROUP-ID="subs",NAME="Italian",DEFAULT=NO,AUTOSELECT=NO,FORCED=NO,LANGUAGE="ita",URI="s.m3u8"',
].join("\n");
const [audio, subsLine] = rewritePlaylist(master, "https://vixsrc.to/playlist/1", (u) => u).split("\n");
assert.ok(!audio.includes("FORCED"), audio);
assert.ok(audio.includes('AUTOSELECT=YES,LANGUAGE="ita"'), audio);
assert.ok(subsLine.includes("FORCED=NO"), subsLine);
console.log("hls master FORCED: ok");
