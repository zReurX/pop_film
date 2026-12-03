import { ImageResponse } from "next/og";
import Mark from "@/components/brand/Mark";
import tmdb from "@/lib/tmdb";

export const alt = "PopFilm: film e serie TV in streaming";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 86400;

// Link preview for WhatsApp, Telegram and socials: brand on the left, this
// week's posters on the right. Without TMDB it still renders, just the brand.
const TEXT = "popfilm Film e serie TV, quando vuoi tu.";

// Geist like the site, subset to the characters above. Satori needs TTF, which
// Google Fonts serves to clients that don't ask for woff2.
async function geist(weight) {
  const css = await fetch(`https://fonts.googleapis.com/css2?family=Geist:wght@${weight}&text=${encodeURIComponent(TEXT)}`).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!url) throw new Error("no ttf");
  return { name: "Geist", data: await fetch(url).then((r) => r.arrayBuffer()), weight, style: "normal" };
}

export default async function OpenGraphImage() {
  // the image still renders with the default font if Google Fonts is unreachable
  const fonts = await Promise.all([geist(400), geist(700)]).catch(() => undefined);
  const posters = await tmdb("/trending/all/week")
    .then((r) => r.results.filter((m) => m.poster_path).slice(0, 6).map((m) => `https://image.tmdb.org/t/p/w342${m.poster_path}`))
    .catch(() => []);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0a0a0a", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -150, top: -70, display: "flex", flexWrap: "wrap", width: 720, gap: 16, transform: "rotate(-8deg)" }}>
          {[...posters, ...posters].slice(0, 12).map((src, i) => (
            <img key={i} src={src} width={160} height={240} style={{ borderRadius: 14, objectFit: "cover" }} />
          ))}
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "linear-gradient(90deg, #0a0a0a 45%, rgba(10,10,10,0.6) 65%, rgba(10,10,10,0.1) 100%)" }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 80px", width: 680, fontFamily: "Geist" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <Mark size={104} />
            <div style={{ display: "flex", fontSize: 92, fontWeight: 700, letterSpacing: -4 }}>
              <span style={{ color: "#E5303F" }}>pop</span>
              <span style={{ color: "#fff" }}>film</span>
            </div>
          </div>
          <span style={{ marginTop: 28, fontSize: 40, color: "#fff", fontWeight: 700, lineHeight: 1.15 }}>Film e serie TV,</span>
          <span style={{ fontSize: 40, color: "rgba(255,255,255,0.7)", lineHeight: 1.15 }}>quando vuoi tu.</span>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
