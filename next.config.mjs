import fs from "node:fs";

const isTV = process.env.NEXT_PUBLIC_TV === "1";

// Packages shipping syntax Chromium 79 can't parse (?. ?? #private methods):
// compiled down only in the TV build.
const radix = fs.readdirSync("node_modules/@radix-ui").map((p) => `@radix-ui/${p}`);
const tvTranspile = ["@vidstack/react", "media-captions", "next-auth", "@auth/core", "tailwind-merge", ...radix];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Raspberry: .next/standalone is a server.js with only the node_modules it needs (see deploy/)
  output: "standalone",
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
  ...(isTV && {
    transpilePackages: tvTranspile,
    // vidstack uses private methods (#m(), Chrome 84) that SWC leaves as they are:
    // Babel lowers them first, then SWC handles the rest
    webpack(config) {
      config.module.rules.push({
        test: /\.m?js$/,
        include: /node_modules[\\/]@vidstack[\\/]react/,
        use: {
          loader: "babel-loader",
          options: {
            babelrc: false,
            configFile: false,
            plugins: [
              "@babel/plugin-transform-class-static-block",
              "@babel/plugin-transform-private-property-in-object",
              "@babel/plugin-transform-private-methods",
              "@babel/plugin-transform-class-properties",
            ],
          },
        },
      });
      return config;
    },
  }),
};

export default nextConfig;
