const CACHE_TTL_MS = 5 * 60 * 1000;

let movieCache = {
  ids: null,
  expiresAt: 0,
};

let tvCache = {
  ids: null,
  expiresAt: 0,
};

async function loadMovieIds() {
  const now = Date.now();
  if (movieCache.ids && movieCache.expiresAt > now) {
    return movieCache.ids;
  }

  const res = await fetch("https://vixsrc.to/api/list/movie?lang=it");
  if (!res.ok) {
    throw new Error(`vixsrc movie list error: ${res.status}`);
  }
  const films = await res.json();
  const ids = new Set(films.map((item) => item.tmdb_id));

  movieCache = {
    ids,
    expiresAt: now + CACHE_TTL_MS,
  };

  return ids;
}

async function loadTvIds() {
  const now = Date.now();
  if (tvCache.ids && tvCache.expiresAt > now) {
    return tvCache.ids;
  }

  const res = await fetch("https://vixsrc.to/api/list/tv?lang=it");
  if (!res.ok) {
    throw new Error(`vixsrc tv list error: ${res.status}`);
  }
  const tvs = await res.json();
  const ids = new Set(tvs.map((item) => item.tmdb_id));

  tvCache = {
    ids,
    expiresAt: now + CACHE_TTL_MS,
  };

  return ids;
}

export default async function allowedIds(array, mediaType = null) {
  if (!Array.isArray(array) || array.length === 0) {
    return [];
  }

  let needMovie = false;
  let needTv = false;

  if (mediaType) {
    if (mediaType === "movie") needMovie = true;
    if (mediaType === "tv") needTv = true;
  } else {
    for (const item of array) {
      const type = item?.media_type;
      if (type === "movie") needMovie = true;
      if (type === "tv") needTv = true;
      if (needMovie && needTv) break;
    }
  }

  let movieIds = null;
  let tvIds = null;

  try {
    if (needMovie) {
      movieIds = await loadMovieIds();
    }
    if (needTv) {
      tvIds = await loadTvIds();
    }
  } catch (error) {
    console.error("allowedIds vixsrc error, returning original array:", error);
    return array;
  }

  return array.filter((item) => {
    const type = item?.media_type ?? mediaType;
    if (type === "movie") {
      return movieIds ? movieIds.has(item.id) : true;
    }
    if (type === "tv") {
      return tvIds ? tvIds.has(item.id) : true;
    }
    return false;
  });
}