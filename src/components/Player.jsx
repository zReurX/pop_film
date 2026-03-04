"use client";
import React, { useEffect, useRef } from "react";
import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";
import { MediaPlayer, MediaProvider, useMediaState } from "@vidstack/react";
import { defaultLayoutIcons, DefaultVideoLayout } from "@vidstack/react/player/layouts/default";
import { Button } from "./ui/button";
import Link from "next/link";
import { useTheme } from "next-themes";

function Player({ link, watch, nextEpisode }) {
  const { theme } = useTheme();
  const playerRef = useRef(null)

  // vidstack hooks – keep them here so component will re‑render when values change
  const currentTime = useMediaState("currentTime", playerRef);
  const duration = useMediaState("duration", playerRef);

  // helper per salvare progresso
  const saveProgress = async (currentTime, duration) => {
    if (!watch?.tmdbId) return;

    try {
      await fetch("/api/continue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tmdbId: watch.tmdbId,
          isSeries: !!watch.isSeries,
          season: watch.season,
          episode: watch.episode,
          progress: currentTime,
          duration
        })
      });
    } catch (err) {
      console.error("Save progress error", err);
    }
  };

  const currentTimeRef = useRef(0);

  // save progress periodically / when currentTime changes enough
  useEffect(() => {
    if (currentTime == null) return;
    // don't hammer the API on every frame – save every 10 seconds or on end
    const threshold = 10;
    const lastRef = currentTimeRef.current || 0;
    if (Math.abs(currentTime - lastRef) >= threshold || currentTime === duration) {
      saveProgress(currentTime, duration);
      currentTimeRef.current = currentTime;
    }
  }, [currentTime, duration]);

  if (!link)
    return (
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-4xl">Contenuto non Disponibile</h1>
        <Button asChild>
          <Link href="/">Torna al Home</Link>
        </Button>
      </div>
    );

  return (
    <div className="w-full h-full relative">

      <MediaPlayer
        ref={playerRef}
        onPlay={(e) => console.log(e)}
        onPlaying={(e) => console.log(e)}
        className="h-full"
        autoPlay
        title="Player"
        onHlsLibLoaded={(detail) => {
          try {
            detail.DefaultConfig.xhrSetup = (xhr, url) => {
              if (url.endsWith("storage/enc.key")) {
                url = "https://vixsrc.to/storage/enc.key";
              }
              xhr.open("GET", `/proxy/${encodeURIComponent(url)}`, true);
            };
          } catch (err) {
            console.error(err);
          }
        }}
        onHlsError={(data) => {
          console.log("HLS Error: ", data);
        }}
        storage={"player-storage"}
        preferNativeHLS={false}
        src={{ src: link, type: "application/vnd.apple.mpegurl" }}
      >
        <MediaProvider />
        <DefaultVideoLayout icons={defaultLayoutIcons} colorScheme={theme} />
      </MediaPlayer>

    </div>
  );
}

export default Player;
