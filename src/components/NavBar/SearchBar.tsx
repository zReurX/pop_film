"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDebounceValue } from "usehooks-ts";
import { Button } from "@/components/ui/button";
import { FaSearch } from "react-icons/fa";
import Image from "next/image";
import {
  CommandDialog,
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { SearchMovies } from "@/app/(DashBoard)/search/SearchMovies";
import { tmdbImageUrl } from "@/lib/tmdbImage";
import type { TmdbMedia } from "@/types/tmdb";
import { Film, Tv, Loader2, ArrowRight } from "lucide-react";

function SearchBar() {
  const [open, setOpen] = useState<boolean>(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TmdbMedia[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const [debouncedQuery] = useDebounceValue(query, 500);

  useEffect(() => {
    const search = async () => {
      if (!debouncedQuery.trim()) {
        setResults([]);
        return;
      }
      setIsLoading(true);
      try {
        const data = await SearchMovies(debouncedQuery);
        setResults(data || []);
      } catch (error) {
        console.error("Search error:", error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };
    search();
  }, [debouncedQuery]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleSelect = (media: TmdbMedia) => {
    const type = media.media_type || (media.first_air_date ? "tv" : "movie");
    router.push(`/${type}/${media.id}`);
    setOpen(false);
    setQuery("");
    setResults([]);
  };

  const handleShowAll = () => {
    router.push(`/search?q=${encodeURIComponent(query)}`);
    setOpen(false);
    setQuery("");
    setResults([]);
  };

  const getMediaType = (media: TmdbMedia) => {
    return media.media_type || (media.first_air_date ? "tv" : "movie");
  };

  const getYear = (media: TmdbMedia) => {
    const date = media.release_date || media.first_air_date;
    return date ? new Date(date).getFullYear() : "";
  };

  const getTitle = (media: TmdbMedia) => {
    return media.title || media.name || "";
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <p className="text-muted-foreground text-sm">
          Press{" "}
          <kbd className="bg-muted text-muted-foreground pointer-events-none inline-flex h-5 items-center gap-1 rounded border px-1.5 font-mono text-[10px] font-medium opacity-100 select-none">
            <span className="text-xs">⌘</span>K
          </kbd>
        </p>
        <Button
          variant="secondary"
          size="icon"
          className="size-8"
          onClick={() => setOpen(true)}
        >
          <FaSearch />
        </Button>
      </div>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command shouldFilter={false}>
          <CommandInput
          className="text-base"
          autoFocus
            value={query}
            onValueChange={setQuery}
            placeholder="Cerca film o serie TV..."
          />
          <CommandList >
            {isLoading && (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            )}
            {!isLoading && query.trim() && results.length === 0 && (
              <CommandEmpty>Nessun risultato trovato.</CommandEmpty>
            )}
            {!isLoading && results.length > 0 && (
              <CommandGroup heading="Risultati">
                {results.map((media) => {
                  const type = getMediaType(media);
                  const year = getYear(media);
                  const title = getTitle(media);
                  const imageUrl = media.poster_path
                    ? tmdbImageUrl(media.poster_path, "w92")
                    : null;

                  return (
                    <CommandItem
                      key={media.id}
                      onSelect={() => handleSelect(media)}
                      className="flex items-center gap-3 py-2 px-3 cursor-pointer"
                    >
                      {imageUrl && (
                        <div className="relative h-14 w-10 flex-shrink-0 overflow-hidden rounded">
                          <Image
                            src={imageUrl}
                            alt={title}
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        </div>
                      )}
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="truncate font-medium">
                          {title}
                        </span>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          {year && <span>{year}</span>}
                          <span
                            className={`flex items-center gap-1 ${
                              type === "movie" ? "text-blue-500" : "text-purple-500"
                            }`}
                          >
                            {type === "movie" ? (
                              <Film className="h-3 w-3" />
                            ) : (
                              <Tv className="h-3 w-3" />
                            )}
                            {type === "movie" ? "Film" : "Serie TV"}
                          </span>
                        </div>
                      </div>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            )}
          </CommandList>
          {query.trim() && results.length > 0 && (
            <div className="border-t bg-muted/30 p-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {results.length} risultati trovati
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShowAll}
                className="text-foreground hover:bg-muted"
              >
                Mostra tutti <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}
        </Command>
      </CommandDialog>
    </>
  );
}

export default SearchBar;
