import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import Logo from "@/components/brand/Logo";
import tmdb, { img } from "@/lib/tmdb";

export const metadata = { title: "Accedi · PopFilm" };

// Decorative backdrop: columns of this week's posters drifting upwards.
async function PosterWall() {
  const posters = await tmdb("/trending/all/week")
    .then((r) => r.results.filter((m) => m.poster_path).map((m) => m.poster_path))
    .catch(() => []);
  if (posters.length < 8) return null;
  const columns = [0, 1, 2, 3, 4].map((c) => posters.filter((_, i) => i % 5 === c));

  return (
    <div className="absolute inset-0 -z-10 flex gap-3 overflow-hidden px-3 opacity-60 md:gap-4" aria-hidden>
      {columns.map((col, c) => (
        <div
          key={c}
          className={`poster-drift flex w-1/3 shrink-0 flex-col gap-3 pb-3 md:w-1/5 md:gap-4 md:pb-4 ${c > 2 ? "max-md:hidden" : ""}`}
          style={{ "--drift": `${90 + c * 15}s`, animationDelay: `${-c * 17}s` }}
        >
          {/* two identical halves (list x2 each): translating -50% loops with no seam */}
          {[...col, ...col, ...col, ...col].map((p, i) => (
            <div key={i} className="relative aspect-[2/3] shrink-0 overflow-hidden rounded-xl bg-neutral-900">
              <Image src={img(p)} alt="" fill sizes="(min-width: 768px) 20vw, 33vw" className="object-cover" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden bg-neutral-950 px-4 py-10 text-white">
      <PosterWall />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(10_10_10/0.55)_0%,rgb(10_10_10/0.92)_55%,rgb(10_10_10)_100%)]" />

      <Link
        href="/"
        className="pop-press absolute top-4 left-4 inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white md:top-6 md:left-6"
      >
        <ArrowLeft className="size-4" /> Torna al catalogo
      </Link>

      <section className="w-full max-w-sm rounded-3xl border border-white/10 bg-neutral-950/70 p-7 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)] backdrop-blur-2xl md:p-9">
        <div className="enter flex justify-center">
          <Logo size={40} onDark />
        </div>
        <h1 className="enter mt-6 text-center text-2xl font-bold tracking-tight md:text-3xl" style={{ "--i": 1 }}>
          Bentornato
        </h1>
        <p className="enter mt-2 text-center text-sm text-white/65" style={{ "--i": 2 }}>
          Accedi per riprendere da dove avevi lasciato e salvare i tuoi progressi.
        </p>
        <div className="enter mt-7" style={{ "--i": 3 }}>
          <LoginForm />
        </div>
      </section>

      <p className="mt-6 text-center text-xs text-white/40">Dati e immagini da TMDB.</p>
    </main>
  );
}
