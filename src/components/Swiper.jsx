"use client";
import { Swiper as SwiperBase, SwiperSlide } from "swiper/react";
import { Navigation, FreeMode, A11y, Virtual } from "swiper/modules";
// Import Swiper styles
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/scrollbar";
import CardFilm from "./CardFilm";
import CardEpisode from "./CardEpisode/CardEpisode";

const Wrapper = ({wrap, children}) => {
  if (wrap) return <div className="md:pb-20">{children}</div> 
  return <div>{children}</div>
}


const POSTER_BREAKPOINTS = {
  320: { slidesPerView: 2 }, // telefoni piccoli
  480: { slidesPerView: 3 }, // telefoni grandi
  640: { slidesPerView: 3 }, // piccoli tablet
  768: { slidesPerView: 4 }, // tablet
  1024: { slidesPerView: 5 }, // desktop piccoli
  1280: { slidesPerView: 5 }, // desktop medi/grandi
};

// 16:9 cards: the next one peeks in on phones to hint at scrolling
const WIDE_BREAKPOINTS = {
  320: { slidesPerView: 1.25 },
  640: { slidesPerView: 2.2 },
  1024: { slidesPerView: 3 },
  1280: { slidesPerView: 4 },
};

function Swiper({
  title = null,
  spaceBetween = 12,
  film = true,
  Card = null,
  wide = false,
  children,
}) {
  return (
    <Wrapper wrap={film}>
      {title && <h2 className="font-bold text-2xl mb-2">{title}</h2>}
      <SwiperBase
        style={{
          overflow: "visible",
        }}
        modules={[Navigation, FreeMode, A11y, Virtual]}
        spaceBetween={spaceBetween}
        freeMode={true}
        breakpoints={wide ? WIDE_BREAKPOINTS : POSTER_BREAKPOINTS}
        navigation
      >
        {children.map((item) => (
          <SwiperSlide key={item?.id}>
            {Card ? (
              <Card item={item} />
            ) : film ? (
              <CardFilm media={item} />
            ) : (
              <CardEpisode ep={item} />
            )}
          </SwiperSlide>
        ))}
      </SwiperBase>
    </Wrapper>
  );
}

export default Swiper;
