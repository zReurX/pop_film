"use client";

import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import Link from "next/link";

export function NextEpisodeOverlay({ nextEpisode, tmdbId, isVisible }) {
  if (!nextEpisode || !isVisible) return null;

  return (
    <div
      className="absolute bottom-24 right-8 z-50 p-6 bg-background/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl max-w-sm animate-in fade-in slide-in-from-right-8 duration-500"
    >
      <div className="space-y-4">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-black tracking-widest text-primary">Prossimo Episodio</span>
          <h3 className="text-xl font-bold text-white line-clamp-1">{nextEpisode.title || `Episodio ${nextEpisode.episode}`}</h3>
          <p className="text-xs text-muted-foreground">Stagione {nextEpisode.season} • Episodio {nextEpisode.episode}</p>
        </div>
        
        <Button asChild className="w-full h-12 rounded-full font-bold group">
          <Link href={`/watch/${tmdbId}/${nextEpisode.season}/${nextEpisode.episode}`}>
            Riproduci Ora
            <Play className="ml-2 size-4 fill-current group-hover:scale-110 transition-transform" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
