"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

// Opens the search page; ⌘K / Ctrl+K jumps there from anywhere.
export default function SearchBar() {
  const router = useRouter();

  useEffect(() => {
    const down = (e) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        router.push("/search");
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [router]);

  return (
    <Link
      href="/search"
      aria-label="Cerca film e serie"
      className="pop-press inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:h-10 md:border md:bg-background/60 md:pr-2 md:pl-3"
    >
      <Search className="size-5 md:size-4" />
      <span className="max-md:hidden">Cerca</span>
      <kbd className="pointer-events-none hidden h-6 items-center rounded-md border bg-muted px-1.5 font-mono text-[11px] lg:inline-flex">
        Ctrl K
      </kbd>
    </Link>
  );
}
