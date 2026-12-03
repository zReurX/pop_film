// next/image loader: TMDB already serves resized copies, so we pick the
// smallest TMDB width covering the requested one instead of paying for
// Vercel image optimisation. Other sources pass through untouched.
const SIZES = [92, 154, 185, 300, 342, 500, 780, 1280];
const TMDB = "https://image.tmdb.org/t/p/original";

export default function loaderImage({ src, width }) {
  if (!src.startsWith(TMDB)) return src;
  const size = SIZES.find((s) => s >= width);
  return src.replace("/original", size ? `/w${size}` : "/original");
}
