import Image from "next/image";

// Shown while the stream address is resolved (it can take a few seconds).
export default function Loading() {
  return (
    <div className="grid h-dvh w-full place-items-center bg-black text-white" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-6 animate-in fade-in duration-700">
        <Image src="/PopFilmLogo.png" width={56} height={56} alt="" unoptimized priority className="motion-safe:animate-pulse" />
        <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10">
          <div className="pop-indeterminate h-full w-1/3 rounded-full bg-[var(--pop-red)] shadow-[0_0_12px_var(--pop-red)]" />
        </div>
        <p className="text-sm text-white/60">Preparazione dello stream…</p>
      </div>
    </div>
  );
}
