import XIcon from "../../public/x.svg"
import GithubIcon from "../../public/github.svg"
import InstagramIcon from "../../public/instagram.svg"
import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-background py-12">
      <div className="max-w-350 mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-4 col-span-1 md:col-span-2">
            <h2 className="text-2xl font-black tracking-tighter text-primary">
              POPFILM
            </h2>
            <p className="text-muted-foreground text-sm max-w-xs">
              La migliore esperienza di streaming film e serie TV. Semplice,
              veloce e sempre aggiornata.
            </p>
            <div className="flex space-x-4 text-xl text-muted-foreground">
              <Link href="#" className="hover:text-primary transition-colors">
                <Image src={XIcon} alt="X" className="dark:invert dark:brightness-0" />
              </Link>
              <Link href="#" className="hover:text-primary transition-colors">
                <Image src={InstagramIcon}  alt="Instgram" className="dark:invert dark:brightness-0" />
              </Link>
              <Link href="#" className="hover:text-primary transition-colors">
                <Image src={GithubIcon}  alt="Github" className="dark:invert dark:brightness-0" />
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-4 uppercase text-xs tracking-widest opacity-50">
              Navigazione
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground font-medium">
              <li>
                <Link
                  href="/"
                  className="hover:text-foreground transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/movie"
                  className="hover:text-foreground transition-colors"
                >
                  Film
                </Link>
              </li>
              <li>
                <Link
                  href="/tv"
                  className="hover:text-foreground transition-colors"
                >
                  Serie TV
                </Link>
              </li>
              <li>
                <Link
                  href="/watchlist"
                  className="hover:text-foreground transition-colors"
                >
                  La mia lista
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-4 uppercase text-xs tracking-widest opacity-50">
              Supporto
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground font-medium">
              <li>
                <Link
                  href="#"
                  className="hover:text-foreground transition-colors"
                >
                  Centro Assistenza
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="hover:text-foreground transition-colors"
                >
                  Account
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="hover:text-foreground transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="hover:text-foreground transition-colors"
                >
                  Termini di Servizio
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span>{" "}
            PopFilm. Tutti i diritti riservati.
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            Sviluppato con ❤️ per amanti del cinema.
          </div>
        </div>
      </div>
    </footer>
  );
}
