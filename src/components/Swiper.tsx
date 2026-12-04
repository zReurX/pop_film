"use client";
import { Swiper as SwiperBase, SwiperSlide } from "swiper/react";
import { Navigation, FreeMode, A11y, Virtual } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/scrollbar";
import CardFilm from "./CardFilm";
import React from "react";
import { Episode } from "tmdb-ts";
import { GenericMedia } from "@/types/tmdb";
import CardEpisode from "./CardEpisode";

interface WrapperProps {
  wrap: boolean;
  children: React.ReactNode;
}

const Wrapper = ({ wrap, children }: WrapperProps) => {
  if (wrap) return <div className="md:pb-20">{children}</div>;
  return <div>{children}</div>;
};

interface SwiperProps<T> {
  readonly title?: string | null;
  readonly spaceBetween?: number;
  /** true = mostra CardFilm, false = mostra CardEpisode */
  readonly film?: boolean;
  readonly overflow?: string;
  /** Accetta TmdbMedia[], Recommendation[], Episode[] */
  readonly items: T[];
}

function Swiper<T extends GenericMedia | Episode>({
  title = null,
  spaceBetween = 12,
  film = true,
  overflow = "visible",
  items,
}: SwiperProps<T>) {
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
            {"episode_number" in item ? (
              <CardEpisode ep={item as Episode} />
            ) : (
              <CardFilm media={item as GenericMedia} />
            )}
          </SwiperSlide>
        ))}
      </SwiperBase>
    </Wrapper>
  );
}

export default Swiper;
