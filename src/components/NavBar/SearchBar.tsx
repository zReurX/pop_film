"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CommandDialog, CommandInput } from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { FaSearch } from "react-icons/fa";
import type { ChangeEvent } from "react";

function SearchBar() {
  const [open, setOpen] = useState<boolean>(false);
  const searchParams = useSearchParams();
  const { replace } = useRouter();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    if (q.trim()) {
      params.set("q", q);
    } else {
      params.delete("q");
      return replace("/");
    }
    const newPath = `/search?${params.toString()}`;
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      replace(newPath);
    }, 400);
  };

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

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
        <CommandInput
          autoFocus
          onChange={handleChange}
          defaultValue={searchParams.get("q")?.toString() ?? ""}
          placeholder="Type a command or search..."
        />
      </CommandDialog>
    </>
  );
}

export default SearchBar;
