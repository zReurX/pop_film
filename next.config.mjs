/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // TMDB resizes on its CDN: see src/lib/loaderImage.js
    loader: "custom",
    loaderFile: "./src/lib/loaderImage.js",
    deviceSizes: [640, 780, 1080, 1280, 1920],
    imageSizes: [92, 154, 185, 300, 342, 500],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "react-icons"],
  },
  async headers() {
    return [
      {
        source: "/:file(PopFilm.png|PopFilmLogo.png|favicon.ico)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
};

export default nextConfig;
