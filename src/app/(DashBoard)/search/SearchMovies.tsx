'use server'
import allowedIds from "@/lib/allowedIds";
import tmdb from "@/lib/tmdb";
import { MovieWithMediaType, MultiSearchResult } from "tmdb-ts";

export async function SearchMovies(q:string): Promise<MultiSearchResult[] | null> {
    if (!q.trim()) return []
    const data = await tmdb.search.multi({query: q, language:'it-IT'}).then(res => allowedIds<MultiSearchResult>(res.results))
    return data || null
}