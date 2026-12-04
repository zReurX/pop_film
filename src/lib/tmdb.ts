import {
  AppendToResponseTvKey,
  AppendToResponseTvSeasonKey,
  AvailableLanguage,
  LanguageOption,
  MovieQueryOptions,
  PageOption,
  SeasonSelection,
  TimeWindow,
  TMDB,
  TrendingMediaType,
  TvShowQueryOptions,
} from "tmdb-ts";
import allowedIds from "./allowedIds";
import { MultiSearchOptions } from "tmdb-ts/dist/endpoints";
import { AppMovie, AppTV, GenericMedia } from "@/types/tmdb";

export const tmdb = new TMDB(process.env.TMDB_API_TOKEN ?? "");

type OptionType = (LanguageOption & PageOption) | undefined;

export async function moviesPopular(options?: OptionType) {
  const res = await tmdb.movies.popular({
    language: options?.language ?? "it-IT",
    page: options?.page,
  });

  const mappedResults = res.results.map((item) => ({
    ...item,
    media_type: "movie" as const,
  }));
  const results = await allowedIds(mappedResults, "movie");

  return { ...res, results: results as AppMovie[] };
}

export async function moviesRecommendations(id: number, options?: OptionType) {
  const res = await tmdb.movies.recommendations(id, {
    language: options?.language ?? "it-IT",
    page: options?.page,
  });

  const mappedResults = res.results.map((item) => ({
    ...item,
    media_type: "movie" as const,
  }));
  const results = await allowedIds(mappedResults, "movie");

  return { ...res, results: results as AppMovie[] };
}

export async function tvShowsPopular(options?: OptionType) {
  const res = await tmdb.tvShows.popular({
    language: options?.language ?? "it-IT",
    page: options?.page,
  });

  const mappedResults = res.results.map((item) => ({
    ...item,
    media_type: "tv" as const,
  }));
  const results = await allowedIds(mappedResults, "tv");

  return { ...res, results: results as AppTV[] };
}

export async function tvShowsSeason(tvId: number, seasonNumber: number) {
  return await tmdb.tvShows.season(tvId, seasonNumber);
}

export async function tvShowsRecommendations(id: number, options?: OptionType) {
  const res = await tmdb.tvShows.recommendations(id, {
    language: options?.language ?? "it-IT",
    page: options?.page,
  });

  const mappedResults = res.results.map((item) => ({
    ...item,
    media_type: "tv" as const,
  }));
  const results = await allowedIds(mappedResults, "tv");

  return { ...res, results: results as AppTV[] };
}

export async function tvShowsTopRated(options?: OptionType) {
  const res = await tmdb.tvShows.topRated({
    language: options?.language ?? "it-IT",
    page: options?.page,
  });

  const mappedResults = res.results.map((item) => ({
    ...item,
    media_type: "tv" as const,
  }));
  const results = await allowedIds(mappedResults, "tv");

  return { ...res, results: results as AppTV[] };
}

export async function trending(
  mediaType: TrendingMediaType = "all",
  timeWindow: TimeWindow = "day",
  options?: OptionType,
) {
  const res = await tmdb.trending.trending(mediaType, timeWindow, {
    language: options?.language ?? "it-IT",
    page: options?.page,
  });

  const results = await allowedIds(res.results);

  return { ...res, results: results as GenericMedia[] };
}

export async function genresMovies(options?: LanguageOption | undefined) {
  return await tmdb.genres.movies({ language: options?.language ?? "it-IT" });
}

export async function discoverMovie(options?: MovieQueryOptions) {
  const res = await tmdb.discover.movie({
    ...options,
    language: options?.language ?? "it-IT",
  });

  const mappedResults = res.results.map((item) => ({
    ...item,
    media_type: "movie" as const,
  }));
  const results = await allowedIds(mappedResults, "movie");

  return { ...res, results: results as AppMovie[] };
}
export async function genresTvShows(options?: LanguageOption | undefined) {
  return await tmdb.genres.tvShows({ language: options?.language ?? "it-IT" });
}

export async function discoverTvShow(options?: TvShowQueryOptions | undefined) {
  const res = await tmdb.discover.tvShow({
    ...options,
    language: options?.language ?? "it-IT",
  });

  const mappedResults = res.results.map((item) => ({
    ...item,
    media_type: "tv" as const,
  }));
  const results = await allowedIds(mappedResults, "tv");

  return { ...res, results: results as AppTV[] };
}

export async function tvShowsDetails(
  id: number,
  appendToResponse?: AppendToResponseTvKey[],
  language?: AvailableLanguage,
) {
  const res = await tmdb.tvShows.details(id, appendToResponse, language ?? "it-IT");
  return { ...res, media_type: "tv" as const } as AppTV;
}

export async function tvSeasonsDetails(
  seasonSelection: SeasonSelection,
  appendToResponse?: AppendToResponseTvSeasonKey[],
  options?: LanguageOption,
) {
  return await tmdb.tvSeasons.details(seasonSelection, appendToResponse, {
    language: options?.language ?? "it-IT",
  });
}

export async function searchMulti(options: MultiSearchOptions) {
  const res = await tmdb.search.multi({
    ...options,
    query: options.query.trim(),
    language: options.language ?? "it-IT",
  });

  const results = await allowedIds(res.results);

  return { ...res, results: results as GenericMedia[] };
}
