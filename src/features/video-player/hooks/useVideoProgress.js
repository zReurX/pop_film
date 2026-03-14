import { useEffect, useRef } from "react";
import { saveVideoProgress } from "../services/progress";

export function useVideoProgress(currentTime, duration, watch) {
  const currentTimeRef = useRef(0);

  useEffect(() => {
    if (currentTime == null || duration == null || duration === 0) return;

    // Save every 10 seconds or when finished
    const threshold = 10;
    const lastSaved = currentTimeRef.current;

    if (Math.abs(currentTime - lastSaved) >= threshold || currentTime === duration) {
      saveVideoProgress({
        tmdbId: watch.tmdbId,
        isSeries: !!watch.isSeries,
        season: watch.season,
        episode: watch.episode,
        progress: currentTime,
        duration: duration,
      });
      currentTimeRef.current = currentTime;
    }
  }, [currentTime, duration, watch]);
}
