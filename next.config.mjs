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
};

export default nextConfig;
