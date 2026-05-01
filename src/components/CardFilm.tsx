"use client";

import { useRef, useState, useEffect, PropsWithChildren } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import { useMediaQuery } from "usehooks-ts";
import {
  CircleChevronDown,
  CircleX,
  Info,
  PlayCircle,
  PlusCircle,
  Star,
} from "lucide-react";
import { GenericMedia } from "@/types/tmdb";
import { tmdbImageUrl } from "@/lib/utils";

interface CardFilmProps<T> {
  readonly media: T;
}

interface ButtonCardProps {
  link?: string;
  text: string;
}

function ButtonCard({
  children,
  link = "",
  text,
}: Readonly<PropsWithChildren<ButtonCardProps>>) {
  return (
    <div className="flex flex-col gap-2 items-center">
      <Link href={link}>{children}</Link>
      <p className="text-base text-muted-foreground">{text}</p>
    </div>
  );
}

export default function CardFilm<T extends GenericMedia>({
  media,
}: CardFilmProps<T>) {
  const [hasMounted, setHasMounted] = useState(false);
  const isMobile = useMediaQuery("(max-width: 767px)");

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const cardRef = useRef<HTMLDivElement>(null);

  const title = "title" in media ? media.title : media.name;
  const rawDate =
    "release_date" in media ? media.release_date : media.first_air_date;
  const year = rawDate ? new Date(rawDate).getFullYear() : "";
  if (!media.poster_path) return null;

  const imgUrl = tmdbImageUrl(media.poster_path, "w342");
  if (!imgUrl) return null;

  const mediaTypeFromTitle = "title" in media ? "tv" : "movie";
  const type = "media_type" in media ? media.media_type : mediaTypeFromTitle;

  const detailHref = `/${type}/${media.id}`;
  const watchHref = `/watch/${media.id}`;

  const handleMouseEnter = () => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const threshold = 200;
    let origin = "center";
    if (rect.left < threshold) {
      origin = "left";
    } else if (window.innerWidth - rect.right < threshold) {
      origin = "right";
    }
    cardRef.current.style.transformOrigin = origin;
  };

  const desktopContent = (
    <div
      ref={cardRef}
      className="group relative transform transition-transform duration-300 hover:scale-105 hover:z-10"
    >
      <Link href={detailHref}>
        <div
          onMouseEnter={handleMouseEnter}
          style={{ backgroundImage: `url(${imgUrl})` }}
          className="h-75 rounded-2xl group-hover:rounded-b-none bg-center bg-cover relative "
          role="img"
          aria-label={title}
        >
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-t-2xl transition-opacity">
            <h3 className="px-2 text-center text-white font-bold">{title}</h3>
          </div>
        </div>
      </Link>
      <div className="absolute top-full w-full bg-card/95 backdrop-blur-md text-card-foreground p-3 rounded-b-2xl opacity-0 group-hover:opacity-100 transition-all duration-300 border border-t-0 border-white/10 shadow-xl">
        <div className="flex justify-between items-center mb-2">
          <div className="flex space-x-3 text-2xl">
            <Link
              href={watchHref}
              className="text-primary hover:scale-110 transition-transform"
            >
              <PlayCircle className="cursor-pointer" />
            </Link>
            <PlusCircle className="hover:text-primary cursor-pointer transition-colors" />
            <Star className="hover:text-yellow-500 cursor-pointer transition-colors" />
          </div>
          <Link
            href={detailHref}
            className="hover:text-primary transition-colors"
          >
            <CircleChevronDown className="text-2xl" />
          </Link>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="text-green-500">
            {Math.round(media.vote_average * 10)}% Match
          </span>
          <span className="px-1.5 py-0.5 border border-muted-foreground/30 rounded text-[10px] uppercase">
            {year}
          </span>
        </div>
      </div>
    </div>
  );

  if (!hasMounted) return desktopContent;

  if (isMobile)
    return (
      <Drawer>
        <DrawerTrigger asChild>
          <div
            style={{ backgroundImage: `url(${imgUrl})` }}
            className="group h-75 rounded-2xl bg-center bg-cover relative card cursor-pointer transition-transform hover:scale-105"
          />
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader className="flex-row gap-4">
            <div className="relative h-37.5 w-25 shrink-0">
              <Image
                src={imgUrl}
                alt={title ?? ""}
                fill
                className="object-cover rounded shadow-lg"
              />
            </div>
            <div className="text-left flex-1">
              <DrawerTitle className="text-xl md:text-2xl font-bold">
                {title}
              </DrawerTitle>
              <p className="text-sm font-medium text-muted-foreground mt-1">
                {year} •{" "}
                <span className="text-green-500">
                  {Math.round(media.vote_average * 10)}% Match
                </span>
              </p>
              <DrawerDescription className="line-clamp-4 mt-2 text-sm">
                {media?.overview}
              </DrawerDescription>
            </div>
            <DrawerClose className="self-start text-3xl opacity-50 hover:opacity-100 transition-opacity">
              <CircleX size={32} />
            </DrawerClose>
          </DrawerHeader>
          <DrawerFooter className="text-4xl flex-row justify-evenly py-8">
            <ButtonCard link={watchHref} text="Riproduci">
              <PlayCircle className="cursor-pointer text-primary" size={32} />
            </ButtonCard>
            <ButtonCard link={detailHref} text="Info">
              {<Info className="cursor-pointer" size={32} />}
            </ButtonCard>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );

  return desktopContent;
}
