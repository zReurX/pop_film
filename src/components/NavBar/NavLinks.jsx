"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const LINKS = [
  { href: "/", label: "Home" },
  { href: "/movie", label: "Film" },
  { href: "/tv", label: "Serie TV" },
];

const isActive = (path, href) => (href === "/" ? path === "/" : path.startsWith(href));

// Active link gets a red bar that grows from the centre.
export default function NavLinks({ className }) {
  const path = usePathname();
  return (
    <ul className={cn("flex items-center gap-1", className)}>
      {LINKS.map(({ href, label }) => {
        const active = isActive(path, href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative inline-flex h-10 items-center rounded-full px-3 text-sm font-medium transition-colors hover:text-foreground",
                active ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {label}
              <span
                className={cn(
                  "absolute inset-x-3 -bottom-0.5 h-0.5 origin-center rounded-full bg-[var(--pop-red)] transition-transform duration-300 ease-out",
                  active ? "scale-x-100" : "scale-x-0"
                )}
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
