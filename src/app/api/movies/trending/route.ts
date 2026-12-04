import { tmdb } from "@/lib/tmdb";
import allowedIds from "@/lib/allowedIds";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const type = searchParams.get("type") || "movie"; // movie or tv or all

  try {
    let results: any[] = [];
    if (type === "all") {
      const res = await tmdb.trending.trending("all", "day", {
        language: "it-IT",
        page,
      });
      results = res.results;
    } else if (type === "movie") {
      const res = await tmdb.movies.popular({ language: "it-IT", page });
      results = res.results;
    } else if (type === "tv") {
      const res = await tmdb.tvShows.popular({ language: "it-IT", page });
      results = res.results;
    }

    const filteredResults = await allowedIds(
      results,
      type === "all" ? undefined : (type as "movie" | "tv"),
    );

    return NextResponse.json({
      results: filteredResults,
      nextPage: filteredResults.length > 0 ? page + 1 : null,
    });
  } catch (error) {
    console.error("API Movie Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch movies" },
      { status: 500 },
    );
  }
}
