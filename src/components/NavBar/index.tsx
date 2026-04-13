import { Suspense } from "react";
import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import SearchBar from "./SearchBar";
import Image from "next/image";
import { SidebarTrigger } from "../ui/sidebar";
import { ModeToggle } from "./ModeToggle";
import UserAvatar from "./UserAvatar";

interface NavLink {
  href: string;
  children: string;
}

async function NavBar() {
  const links: NavLink[] = [
    { href: "/", children: "Home" },
    { href: "/movie", children: "Film" },
    { href: "/tv", children: "Serie TV" },
  ];

  return (
    <header className="w-full sticky top-0 z-40 px-8 py-2 bg-background/10 backdrop-blur-sm">
      <NavigationMenu className="mx-auto max-w-7xl justify-between ">
        <div className="flex items-center gap-3">
          <SidebarTrigger className="md:hidden" />
          <Link href="/" className="flex items-center">
            <Image
              className="md:hidden"
              src="/PopFilmLogo.png"
              width={26}
              height={26}
              alt="logo"
            />
            <Image
              className="max-md:hidden"
              src="/PopFilm.png"
              width={100}
              height={46}
              alt="logo"
              priority
            />
          </Link>
          <NavigationMenuList className="max-md:hidden ml-6 font-medium">
            {links.map((link, index) => (
              <NavigationMenuItem key={`${index}-${link.children}`}>
                <NavigationMenuLink asChild>
                  <Link
                    {...link}
                    className="hover:text-primary transition-colors"
                  />
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </div>
        <div className="flex items-center gap-3">
          <Suspense fallback={null}>
            <SearchBar />
          </Suspense>
          <UserAvatar />
          <ModeToggle />
        </div>
      </NavigationMenu>
    </header>
  );
}

export default NavBar;
