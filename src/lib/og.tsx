import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** Shared social-share card (Open Graph / Twitter). */
export function ogImage(title: string, subtitle: string, badge = "Free · Play in your browser") {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "white",
          background: "radial-gradient(ellipse at top, #3b1f5e 0%, #1a1033 50%, #0c0818 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 44,
              fontWeight: 800,
              color: "#1c1917",
              background: "linear-gradient(135deg, #fcd34d, #f43f5e)",
            }}
          >
            o
          </div>
          <div style={{ fontSize: 40, fontWeight: 700 }}>Oolo Games</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.05, color: "#fcd34d" }}>{title}</div>
          <div style={{ fontSize: 40, color: "rgba(255,255,255,0.75)" }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "rgba(255,255,255,0.6)" }}>{badge} · oolo.live</div>
      </div>
    ),
    OG_SIZE,
  );
}
