export async function saveVideoProgress({ tmdbId, isSeries, season, episode, progress, duration }) {
  if (!tmdbId) return;

  try {
    const response = await fetch("/api/continue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tmdbId,
        isSeries,
        season,
        episode,
        progress: Math.floor(progress),
        duration: Math.floor(duration),
      }),
    });
    return response.ok;
  } catch (err) {
    console.error("Save progress error", err);
    return false;
  }
}
