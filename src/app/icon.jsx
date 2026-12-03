import { ImageResponse } from "next/og";
import Mark from "@/components/brand/Mark";

// Favicon (32) and the web manifest icons (192/512): the mark is its own tile.
export function generateImageMetadata() {
  return [32, 192, 512].map((s) => ({ id: String(s), size: { width: s, height: s }, contentType: "image/png" }));
}

export default async function Icon({ id }) {
  const s = Number(await id);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "transparent" }}>
        <Mark size={s} />
      </div>
    ),
    { width: s, height: s }
  );
}
