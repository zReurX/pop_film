"use client";
import { Swiper as SwiperBase, SwiperSlide } from "swiper/react";
import { Navigation, FreeMode, A11y, Virtual } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/scrollbar";
import CardFilm from "./CardFilm";
import CardEpisode from "./CardEpisode/CardEpisode";
import type { TmdbMedia, Episode } from "@/types/tmdb";
import React from "react";
import { MovieWithMediaType, PopularTvShowResult, Recommendation, TV, TVWithMediaType } from "tmdb-ts";

interface WrapperProps {
  wrap: boolean;
  children: React.ReactNode;
}

const Wrapper = ({ wrap, children }: WrapperProps) => {
  if (wrap) return <div className="md:pb-20">{children}</div>;
  return <div>{children}</div>;
};

// Tipo minimo compatibile con TmdbMedia, Recommendation e altri tipi tmdb-ts
type SwiperMediaItem = Partial<TmdbMedia> & { id: number };

interface SwiperProps {
  title?: string | null;
  spaceBetween?: number;
  /** true = mostra CardFilm, false = mostra CardEpisode */
  film?: boolean;
  overflow?: string;
  /** Accetta TmdbMedia[], Recommendation[], Episode[] */
  items: Array<MovieWithMediaType | TVWithMediaType | Episode | Recommendation | TV | PopularTvShowResult>;
}

function Swiper({
  title = null,
  spaceBetween = 12,
  film = true,
  overflow = "visible",
  items,
}: SwiperProps) {
  return (
    <Wrapper wrap={film}>
      {title && <h2 className="font-bold text-2xl mb-2">{title}</h2>}
      <SwiperBase
        style={{ overflow }}
        modules={[Navigation, FreeMode, A11y, Virtual]}
        spaceBetween={spaceBetween}
        freeMode={true}
        breakpoints={{
          320: { slidesPerView: 2 },
          480: { slidesPerView: 3 },
          640: { slidesPerView: 3 },
          768: { slidesPerView: 4 },
          1024: { slidesPerView: 5 },
          1280: { slidesPerView: 5 },
        }}
        navigation
      >
        {items.map((item) => (
          <SwiperSlide key={item.id}>
            {film
              ? <CardFilm media={item as MovieWithMediaType | TVWithMediaType | Recommendation} />
              : <CardEpisode ep={item as Episode} />
            }
          </SwiperSlide>
        ))}
      </SwiperBase>
    </Wrapper>
  );
}

export default Swiper;
