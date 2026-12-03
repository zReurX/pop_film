import Link from "next/link";
import Image from "next/image";
import { SidebarTrigger } from "../ui/sidebar";
import UserAvatar from "./UserAvatar";
import { ModeToggle } from "./ModeToggle";
import NavLinks from "./NavLinks";
import SearchBar from "./SearchBar";

function NavBar() {
  return (
    <header className="header-scroll sticky top-0 z-40 border-b border-transparent bg-background/75 backdrop-blur-xl backdrop-saturate-150">
      <nav className="mx-auto flex h-16 w-full max-w-[1400px] items-center gap-2 px-4 md:gap-6 md:px-8">
        <SidebarTrigger className="size-11 md:hidden" aria-label="Apri il menu" />
        <Link href="/" aria-label="PopFilm, home" className="pop-press inline-flex h-11 shrink-0 items-center">
          <Image className="md:hidden" src="/PopFilmLogo.png" width={28} height={28} alt="" unoptimized priority />
          <Image className="max-md:hidden" src="/PopFilm.png" width={120} height={56} alt="" unoptimized priority />
        </Link>
        <NavLinks className="max-md:hidden" />
        <div className="ml-auto flex items-center gap-1 md:gap-2">
          <SearchBar />
          <ModeToggle />
          <UserAvatar />
        </div>
      </nav>
    </header>
  );
}

export default NavBar;
