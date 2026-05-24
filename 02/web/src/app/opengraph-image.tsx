import { ImageResponse } from "next/og";

export const alt = "에듀 커뮤니티";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "linear-gradient(145deg, #1c1917 0%, #292524 40%, #44403c 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Top-left glow */}
        <div
          style={{
            position: "absolute",
            top: "-120px",
            left: "-120px",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(168,162,158,0.15) 0%, transparent 70%)",
            display: "flex",
          }}
        />
        {/* Bottom-right glow */}
        <div
          style={{
            position: "absolute",
            bottom: "-160px",
            right: "-100px",
            width: "600px",
            height: "600px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(214,211,209,0.1) 0%, transparent 70%)",
            display: "flex",
          }}
        />

        {/* Decorative grid lines */}
        <div
          style={{
            position: "absolute",
            top: "0",
            left: "0",
            width: "100%",
            height: "100%",
            display: "flex",
            opacity: 0.04,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Accent bar */}
        <div
          style={{
            width: "64px",
            height: "4px",
            borderRadius: "2px",
            background: "linear-gradient(90deg, #a8a29e, #d6d3d1)",
            marginBottom: "28px",
            display: "flex",
          }}
        />

        {/* Title */}
        <div
          style={{
            fontSize: "72px",
            fontWeight: 700,
            color: "#fafaf9",
            letterSpacing: "-2px",
            lineHeight: 1.1,
            display: "flex",
          }}
        >
          에듀 커뮤니티
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: "24px",
            fontWeight: 400,
            color: "#a8a29e",
            marginTop: "16px",
            letterSpacing: "4px",
            display: "flex",
          }}
        >
          함께 배우고, 함께 성장하기
        </div>

        {/* Bottom accent bar */}
        <div
          style={{
            width: "120px",
            height: "2px",
            borderRadius: "1px",
            background:
              "linear-gradient(90deg, transparent, #78716c, transparent)",
            marginTop: "40px",
            display: "flex",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
