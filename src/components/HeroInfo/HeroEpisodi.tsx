"use client";

import { useMemo, useState } from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/ui/select";
import Swiper from "../Swiper";
import type { Season, Episode, EpisodesMap } from "@/types/tmdb";

interface HeroEpisodiProps {
  seasons: Season[] | null;
  episodes: EpisodesMap | null;
}

function HeroEpisodi({ seasons, episodes }: HeroEpisodiProps) {
  const validSeasons = useMemo(
    () => seasons?.filter((s) => s.season_number !== 0) ?? [],
    [seasons]
  );

  const [selected, setSelected] = useState<number>(
    validSeasons[0]?.season_number ?? 1
  );
  const dateNow = new Date().toISOString().split("T")[0];

  const availableEpisodes = useMemo<EpisodesMap>(() => {
    const filtered: EpisodesMap = {};
    Object.entries(episodes ?? {}).forEach(([key, value]) => {
      filtered[Number(key)] = value.filter((e) => e.air_date <= dateNow);
    });
    return filtered;
  }, [episodes, dateNow]);

  const items = useMemo(() => availableEpisodes[selected] ?? [], [availableEpisodes, selected]);

  if (validSeasons.length === 0) return null;

  return (
    <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter">
          Stagione {selected}
        </h2>

        <Select
          value={selected.toString()}
          onValueChange={(val) => setSelected(Number(val))}
        >
          <SelectTrigger className="w-full sm:w-[280px] bg-white/5 border-white/10 rounded-full h-12 px-6 font-bold">
            <SelectValue placeholder="Scegli una stagione" />
          </SelectTrigger>
          <SelectContent className="bg-background/95 backdrop-blur-xl border-white/10 rounded-2xl">
            <SelectGroup>
              {validSeasons.map((s) => {
                const count = availableEpisodes[s.season_number]?.length ?? 0;
                if (count === 0) return null;
                return (
                  <SelectItem
                    key={s.id ?? s.season_number}
                    value={s.season_number.toString()}
                    className="font-medium focus:bg-primary focus:text-primary-foreground rounded-lg"
                  >
                    {s.name} ({count} Episodi)
                  </SelectItem>
                );
              })}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="relative group">
        <Swiper film={false} items={items} />
      </div>
    </div>
  );
}

export default HeroEpisodi;
