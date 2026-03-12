'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRef, useState, useEffect } from 'react';
import { IoIosInformationCircleOutline } from "react-icons/io";
import {
  Drawer, DrawerTrigger, DrawerContent,
  DrawerHeader, DrawerTitle, DrawerDescription,
  DrawerFooter,
  DrawerClose
} from '@/components/ui/drawer';
import { FaPlayCircle, FaRegStar, FaStar } from 'react-icons/fa';
import { IoIosArrowDropdownCircle, IoIosCloseCircle } from 'react-icons/io';
import { LuCirclePlus } from 'react-icons/lu';
import ButtonCard from './ButtonCard';
import { useMediaQuery } from 'usehooks-ts';
import { tmdbImageUrl } from '@/lib/tmdbImage';

export default function CardFilm({ media }) {
  // Unifica titolo e date
  const title = media.title ?? media.name;
  const rawDate = media.release_date ?? media.first_air_date ?? '';
  const year = rawDate ? new Date(rawDate).getFullYear() : '';
  if (!media.poster_path) return null;

  const imgUrl = tmdbImageUrl(media.poster_path, 'w342');
  if (!imgUrl) return null;

  // Determina il tipo: priorità a media_type, fallback alla presenza di first_air_date
  const type = media.media_type
    ? media.media_type
    : media.first_air_date
      ? 'tv'
      : 'movie';

  // Path per dettagli e play
  const detailHref = `/${type}/${media.id}`;
  const watchHref = `/watch/${media.id}`;

  const [hasMounted, setHasMounted] = useState(false);
  const isMobile = useMediaQuery('(max-width: 767px)');
  
  useEffect(() => {
    setHasMounted(true);
  }, []);

  const cardRef = useRef(null);

  const handleMouseEnter = () => {
    const rect = cardRef.current.getBoundingClientRect();
    let origin = "center";
    const threshold = 200; // distanza dal bordo in px 
    if (rect.left < threshold) {
      origin = "left";
    }
    else if (window.innerWidth - rect.right < threshold) {
      origin = "right";
    }
    cardRef.current.style.transformOrigin = origin;
  };

  // Versione desktop (renderizzata anche sul server per SEO)
  const desktopContent = (
    <div ref={cardRef} className='group relative transform transition-transform duration-300 hover:scale-105 hover:z-10'>
      <Link href={detailHref}>
        <div
          onMouseEnter={handleMouseEnter}
          style={{ backgroundImage: `url(${imgUrl})` }}
          className="h-[300px] rounded-2xl group-hover:rounded-b-none bg-center bg-cover relative "
        >
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-t-2xl transition-opacity">
            <h3 className="px-2 text-center text-white font-bold">{title}</h3>
          </div>
        </div>
      </Link>
      <div className="absolute top-full w-full bg-card/95 backdrop-blur-md text-card-foreground p-3 rounded-b-2xl opacity-0 group-hover:opacity-100 transition-all duration-300 border border-t-0 border-white/10 shadow-xl">
        <div className="flex justify-between items-center mb-2">
          <div className="flex space-x-3 text-2xl">
            <Link href={watchHref} className="text-primary hover:scale-110 transition-transform">
              <FaPlayCircle className="cursor-pointer" />
            </Link>
            <LuCirclePlus className="hover:text-primary cursor-pointer transition-colors" />
            <FaRegStar className="hover:text-yellow-500 cursor-pointer transition-colors" />
          </div>
          <Link href={detailHref} className="hover:text-primary transition-colors">
            <IoIosArrowDropdownCircle className="text-2xl" />
          </Link>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
           <span className="text-green-500">{Math.round(media.vote_average * 10)}% Match</span>
           <span className="px-1.5 py-0.5 border border-muted-foreground/30 rounded text-[10px] uppercase">{year}</span>
        </div>
      </div>
    </div>
  );

  // Se non siamo ancora montati sul client, restituiamo il contenuto desktop (che è quello che il server ha generato)
  if (!hasMounted) return desktopContent;

  // Versione mobile con Drawer (solo dopo il mount sul client)
  if (isMobile) return (
    <Drawer>
      <DrawerTrigger asChild>
        <div style={{ backgroundImage: `url(${imgUrl})` }} className="group h-[300px] rounded-2xl bg-center bg-cover relative card cursor-pointer transition-transform hover:scale-105" />
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className='flex-row gap-4'>
          <div className="relative h-[150px] w-[100px] flex-shrink-0">
            <Image
              src={imgUrl}
              alt={title}
              fill
              className="object-cover rounded shadow-lg"
            />
          </div>
          <div className='text-left flex-1'>
            <DrawerTitle className="text-xl md:text-2xl font-bold">{title}</DrawerTitle>
            <p className="text-sm font-medium text-muted-foreground mt-1"> {year} • <span className="text-green-500">{Math.round(media.vote_average * 10)}% Match</span> </p>
            <DrawerDescription className='line-clamp-4 mt-2 text-sm'>{media?.overview}</DrawerDescription>
          </div>
          <DrawerClose className='self-start text-3xl opacity-50 hover:opacity-100 transition-opacity'>
            <IoIosCloseCircle />
          </DrawerClose>
        </DrawerHeader>
        <DrawerFooter className='text-4xl flex-row justify-evenly py-8'>
          <ButtonCard link={watchHref} text='Riproduci'>
            <FaPlayCircle className='cursor-pointer text-primary' />
          </ButtonCard>
          <ButtonCard link={detailHref} text='Info'>
            <IoIosInformationCircleOutline className='cursor-pointer' />
          </ButtonCard>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );

  return desktopContent;
}
