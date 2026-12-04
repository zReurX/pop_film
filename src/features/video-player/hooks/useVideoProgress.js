import { useEffect, useRef } from "react";
import { saveContinue } from "@/server/actions/saveContinue";

export function useVideoProgress(currentTime, duration, watch) {
  const currentTimeRef = useRef(0);

  useEffect(() => {
    if (currentTime == null || duration == null || duration === 0) return;

    // Save every 10 seconds or when finished
    const threshold = 10;
    const lastSaved = currentTimeRef.current;

    if (Math.abs(currentTime - lastSaved) >= threshold || currentTime === duration) {
      saveContinue({
        tmdbId: watch.tmdbId,
        isSeries: !!watch.isSeries,
        season: watch.season,
        episode: watch.episode,
        progress: Math.floor(currentTime),
        duration: Math.floor(duration),
      });
      currentTimeRef.current = currentTime;
    }
  }, [currentTime, duration, watch]);
}
