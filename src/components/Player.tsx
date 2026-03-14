"use client";
import React, { useEffect, useRef } from "react";
import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";
import { MediaPlayer, MediaProvider, useMediaState } from "@vidstack/react";
import {
  defaultLayoutIcons,
  DefaultVideoLayout,
} from "@vidstack/react/player/layouts/default";
import { Button } from "./ui/button";
import Link from "next/link";
import { useTheme } from "next-themes";
import type { WatchInfo } from "@/types/tmdb";

interface PlayerProps {
  link: string | null | undefined;
  watch?: WatchInfo;
  nextEpisode?: React.ReactNode;
}

function Player({ link, watch, nextEpisode }: PlayerProps) {
  const { theme } = useTheme();
  const playerRef = useRef<React.ComponentRef<typeof MediaPlayer>>(null);

  const currentTime = useMediaState("currentTime", playerRef);
  const duration = useMediaState("duration", playerRef);

  const saveProgress = async (currentTime: number, duration: number) => {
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
          duration,
        }),
      });
    } catch (err) {
      console.error("Save progress error", err);
    }
  };

  const currentTimeRef = useRef<number>(0);

  useEffect(() => {
    if (currentTime == null) return;
    const threshold = 10;
    const lastRef = currentTimeRef.current ?? 0;
    if (Math.abs(currentTime - lastRef) >= threshold || currentTime === duration) {
      saveProgress(currentTime, duration ?? 0);
      currentTimeRef.current = currentTime;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
            detail.DefaultConfig.xhrSetup = (xhr: XMLHttpRequest, url: string) => {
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
        <DefaultVideoLayout icons={defaultLayoutIcons} colorScheme={theme as "dark" | "light" | undefined} />
      </MediaPlayer>
    </div>
  );
}

export default Player;
