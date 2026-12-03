"use client";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

// next/image that fades in once decoded; the parent's .shimmer shows meanwhile.
export default function FadeImage({ className, alt = "", ...props }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <Image
      alt={alt}
      // an image cached by the browser can finish before hydration
      ref={(el) => el?.complete && el.naturalWidth && setLoaded(true)}
      onLoad={() => setLoaded(true)}
      className={cn(
        "transition-opacity duration-500 ease-out",
        loaded ? "opacity-100" : "opacity-0",
        className
      )}
      {...props}
    />
  );
}
