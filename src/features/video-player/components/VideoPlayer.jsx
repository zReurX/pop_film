"use client";

import React, { useRef, useState, useEffect } from "react";
import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";
import { MediaPlayer, MediaProvider, useMediaState } from "@vidstack/react";
import { defaultLayoutIcons, DefaultVideoLayout } from "@vidstack/react/player/layouts/default";
import { useTheme } from "next-themes";
import { useVideoProgress } from "../hooks/useVideoProgress";
import { NextEpisodeOverlay } from "./NextEpisodeOverlay";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function VideoPlayer({ link, watch, nextEpisode }) {
  const { theme } = useTheme();
  const playerRef = useRef(null);
  
  const currentTime = useMediaState("currentTime", playerRef);
  const duration = useMediaState("duration", playerRef);
  const isPaused = useMediaState("paused", playerRef);
  const isEnded = useMediaState("ended", playerRef);

  // Hook per salvare il progresso
  useVideoProgress(currentTime, duration, watch);

  // Mostra l'overlay del prossimo episodio verso la fine (ultimi 30 secondi) o quando finito
  const [showNextOverlay, setShowNextOverlay] = useState(false);

  useEffect(() => {
    if (duration > 0 && currentTime >= duration - 30) {
      setShowNextOverlay(true);
    } else {
      setShowNextOverlay(false);
    }
  }, [currentTime, duration]);

  if (!link) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-6 p-4">
        <h1 className="text-3xl md:text-5xl font-black text-center text-white">
          Contenuto non Disponibile
        </h1>
        <p className="text-muted-foreground text-center max-w-md">
          Non siamo riusciti a trovare un link valido per questo contenuto. 
          Riprova più tardi o contatta il supporto.
        </p>
        <Button asChild size="lg" className="rounded-full px-8">
          <Link href="/">Torna alla Home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-black relative group overflow-hidden">
      {/* Botton per tornare indietro personalizzato (più visibile) */}
      <div className="absolute top-8 left-8 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <Button 
          variant="outline" 
          size="icon" 
          className="rounded-full size-12 bg-black/40 backdrop-blur-md border-white/20 hover:bg-white/10 transition-all"
          asChild
        >
          <Link href={watch.isSeries ? `/tv/${watch.tmdbId}` : `/movie/${watch.tmdbId}`}>
            <ChevronLeft className="size-6 text-white" />
          </Link>
        </Button>
      </div>

      <MediaPlayer
        ref={playerRef}
        className="w-full h-full"
        autoPlay
        title={watch.isSeries ? `S${watch.season} E${watch.episode}` : "Riproduzione"}
        onHlsLibLoaded={(detail) => {
          try {
            detail.DefaultConfig.xhrSetup = (xhr, url) => {
              if (url.includes("storage/enc.key")) {
                url = "https://vixsrc.to/storage/enc.key";
              }
              xhr.open("GET", `/proxy/${encodeURIComponent(url)}`, true);
            };
          } catch (err) {
            console.error("HLS detail setup error:", err);
          }
        }}
        storage={"player-storage"}
        preferNativeHLS={false}
        src={{ src: link, type: "application/vnd.apple.mpegurl" }}
      >
        <MediaProvider />
        <DefaultVideoLayout icons={defaultLayoutIcons} colorScheme={theme} />
      </MediaPlayer>

      {/* Overlay Episodio Successivo */}
      {watch.isSeries && (
        <NextEpisodeOverlay 
          nextEpisode={nextEpisode} 
          tmdbId={watch.tmdbId} 
          isVisible={showNextOverlay || isEnded} 
        />
      )}
    </div>
  );
}
