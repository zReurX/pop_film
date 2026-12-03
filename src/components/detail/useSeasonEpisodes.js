"use client";
import { useState } from "react";

// Episodes per season for a show: the first season comes with the page, the
// others are fetched on first pick and kept. Shared by the detail page and
// the player's episode panel.
export default function useSeasonEpisodes(showId, initial) {
  const [current, setCurrent] = useState(initial.season);
  // season number → episodes | "error"; what shows derives from `current`,
  // so a slow answer for a season the user already left can't take over
  const [bySeason, setBySeason] = useState({ [initial.season]: initial.episodes });
  const episodes = bySeason[current];
  const status = episodes === undefined ? "loading" : episodes === "error" ? "error" : "idle";

  const pick = async (n) => {
    setCurrent(n);
    if (Array.isArray(bySeason[n])) return;
    setBySeason((s) => ({ ...s, [n]: undefined }));
    const result = await fetch(`/api/tv/${showId}/season/${n}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => d.episodes)
      .catch(() => "error");
    setBySeason((s) => ({ ...s, [n]: result }));
  };

  return { current, episodes: Array.isArray(episodes) ? episodes : [], status, pick };
}
