import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { isTV } from "@/lib/isTV";
import TvRemote from "@/components/tv/TvRemote";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// absolute URLs for share images: the production domain on Vercel, localhost otherwise
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(site),
  title: "PopFilm",
  description: "Film e serie TV in streaming, quando vuoi tu.",
  openGraph: { siteName: "PopFilm", locale: "it_IT", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#0a0a0a" };

export default function RootLayout({ children }) {
  return (
    <html lang="it" className={isTV ? "tv" : undefined} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          forcedTheme={isTV ? "dark" : undefined}
        >
          {children}
          {isTV && <TvRemote />}
          <SpeedInsights />
        </ThemeProvider>
      </body>
    </html>
  );
}
