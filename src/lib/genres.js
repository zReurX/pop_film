// TMDB genre ids are stable: keeping the Italian names here saves an API call
// per page and lets client components label cards.
export const GENRES = {
  movie: {
    28: "Azione", 12: "Avventura", 16: "Animazione", 35: "Commedia",
    80: "Crime", 99: "Documentario", 18: "Dramma", 10751: "Famiglia",
    14: "Fantasy", 36: "Storia", 27: "Horror", 10402: "Musica",
    9648: "Mistero", 10749: "Romance", 878: "Fantascienza",
    10770: "Film TV", 53: "Thriller", 10752: "Guerra", 37: "Western",
  },
  tv: {
    10759: "Action & Adventure", 16: "Animazione", 35: "Commedia",
    80: "Crime", 99: "Documentario", 18: "Dramma", 10751: "Famiglia",
    10762: "Kids", 9648: "Mistero", 10763: "News", 10764: "Reality",
    10765: "Sci-Fi & Fantasy", 10766: "Soap", 10767: "Talk",
    10768: "War & Politics", 37: "Western",
  },
};

export const genreOf = (m, type) =>
  GENRES[type]?.[m?.genre_ids?.[0]] ?? m?.genres?.[0]?.name ?? null;
