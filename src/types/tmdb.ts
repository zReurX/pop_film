// ==========================
// TIPI TMDB CONDIVISI
// ==========================

import {
  Movie,
  MovieWithMediaType,
  PopularTvShowResult,
  Recommendation,
  TV,
  TvRecommendation,
  TVWithMediaType,
} from "tmdb-ts";

export type AppMovie = {
  media_type: "movie";
  [key: string]: any;
};

export type AppTV = {
  media_type: "tv";
  [key: string]: any;
};

export type GenericMedia = AppMovie | AppTV;

export function isMovie(media: GenericMedia): media is AppMovie {
  return media.media_type === "movie";
}

export function isTV(media: GenericMedia): media is AppTV {
  return media.media_type === "tv";
}
