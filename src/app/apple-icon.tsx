import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 120,
          fontWeight: 800,
          color: "#1c1917",
          background: "linear-gradient(135deg, #fcd34d, #f43f5e)",
        }}
      >
        o
      </div>
    ),
    size,
  );
}
