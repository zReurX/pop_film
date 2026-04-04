'use server'
import allowedIds from "@/lib/allowedIds";
import tmdb from "@/lib/tmdb";
import type { TmdbMedia } from "@/types/tmdb";

export async function SearchMovies(q:string): Promise<TmdbMedia[] | null> {
    if (!q.trim()) return []
    const data = await tmdb.search.multi({query: q, language:'it-IT'}).then(res => allowedIds(res.results))
    return (data as TmdbMedia[]) || null
}