"use client";

import { useEffect, useState } from "react";
import { useIntersectionObserver } from "usehooks-ts";
import CardFilm from "./CardFilm";
import { Skeleton } from "./ui/skeleton";
import { GenericMedia } from "@/types/tmdb";

interface MovieInfiniteScrollProps<T> {
  readonly initialMovies: T[];
}

export default function MovieInfiniteScroll<T extends GenericMedia>({
  initialMovies,
}: MovieInfiniteScrollProps<T>) {
  const [movies, setMovies] = useState<T[]>(initialMovies ?? []);
  const [page, setPage] = useState<number>(2);
  const [loading, setLoading] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(true);

  // usehooks-ts v3: useIntersectionObserver restituisce il ref internamente
  const [loaderRef, isVisible] = useIntersectionObserver({ threshold: 0.1 });

  const fetchMoreMovies = async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    try {
      const response = await fetch(
        `/api/movies/trending?page=${page}&type=movie`,
      );
      const data = await response.json();

      if (data.results && data.results.length > 0) {
        setMovies((prev) => [...prev, ...data.results]);
        setPage((prev) => prev + 1);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error fetching more movies:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isVisible && hasMore && !loading) {
      fetchMoreMovies();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisible, hasMore, loading]);

  return (
    <div className="space-y-8">
      <h2 className="font-bold text-2xl px-4 md:px-8">Esplora Altri Film</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 px-4 md:px-8">
        {movies.map((movie, index) => (
          <CardFilm key={`${movie.id}-${index}`} media={movie} />
        ))}

        {(loading || hasMore) && (
          <div
            ref={loaderRef}
            className="col-span-full py-10 flex justify-center"
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 w-full">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-[300px] w-full rounded-2xl" />
              ))}
            </div>
          </div>
        )}
      </div>

      {!hasMore && (
        <p className="text-center text-muted-foreground py-10">
          Hai raggiunto la fine della lista.
        </p>
      )}
    </div>
  );
}
