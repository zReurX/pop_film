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

function HeroEpisodi({ seasons, episodes }) {
  console.log(seasons)
  seasons = seasons.filter((s) => s.season_number !== 0);
  const [selected, setSelected] = useState(seasons[0].season_number);
  const dateNow = new Date().toISOString().split("T")[0];
  episodes = Object.fromEntries(
    Object.entries(episodes).map(([key, value]) => [
      key,
      value.filter((e) => e.air_date < dateNow),
    ])
  );

  return (
    <div className="w-full">
      <div className="w-full flex justify-end mb-2">
        <Select
          value={selected.toString()}
          onValueChange={(val) => setSelected(Number(val))}
        >
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Seleziona stagione" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {seasons.map(
                (s) =>
                  episodes[s.season_number].length > 0 && s.air_date <= dateNow && (
                    <SelectItem
                      key={s.season_number}
                      value={s.season_number.toString()}
                    >
                      {s.name} ({episodes[s.season_number].length})
                    </SelectItem>
                  )
              )}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <Swiper film={false}>{episodes[selected]}</Swiper>
    </div>
  );
}

export default HeroEpisodi;
