"use client";
import { useState } from "react";
import { Clapperboard } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

// The YouTube player only mounts once the dialog opens: nothing loads before.
export default function TrailerButton({ videoKey, title }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="pop-press inline-flex h-12 items-center gap-2 rounded-full bg-white/15 px-6 font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition-colors hover:bg-white/25"
      >
        <Clapperboard className="size-5" /> Trailer
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[min(1100px,calc(100%-2rem))] overflow-hidden border-0 bg-black p-0 sm:max-w-[min(1100px,calc(100%-2rem))]">
          <DialogTitle className="sr-only">Trailer di {title}</DialogTitle>
          {open && (
            <iframe
              className="aspect-video w-full"
              src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1&rel=0`}
              title={`Trailer di ${title}`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
