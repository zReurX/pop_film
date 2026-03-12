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
import UserAvatar from "./UserAvatar";
import { ModeToggle } from "./ModeToggle";

async function NavBar() {
  const links = [
    { href: "/", children: "Home" },
    { href: "/movie", children: "Film" },
    { href: "/tv", children: "Serie TV" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm shadow-sm">
      <NavigationMenu className="max-xl:px-6">
        {/* Left Section: Sidebar Trigger & Logo */}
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
          {/* Desktop Navigation Links */}
          <NavigationMenuList className="max-md:hidden ml-6 font-medium">
            {links.map((link, index) => (
              <NavigationMenuItem key={index}>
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
        {/* Right Section: Actions */}
        <div className="flex items-center gap-3">
          <SearchBar />
          <UserAvatar />
          <ModeToggle />
        </div>
      </NavigationMenu>
    </header>
  );
}

export default NavBar;
