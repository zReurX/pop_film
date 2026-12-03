import { ImageResponse } from "next/og";
import Mark from "@/components/brand/Mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS home screen: opaque red square (iOS rounds the corners itself), the
// mark drawn edge to edge so its own rounded tile disappears into it.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#D61F30" }}>
        <Mark size={180} />
      </div>
    ),
    size
  );
}
