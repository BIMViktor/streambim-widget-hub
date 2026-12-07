import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "StreamBIM Widget Hub";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#fafafa",
          padding: "80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 32, color: "#4b5563" }}>StreamBIM</div>
        <div style={{ display: "flex", fontSize: 80, color: "#111827", marginTop: 12 }}>Widget Hub</div>
        <div style={{ display: "flex", fontSize: 32, color: "#4b5563", marginTop: 24 }}>
          Public widgets and tools from GitHub.
        </div>
      </div>
    ),
    { ...size },
  );
}
