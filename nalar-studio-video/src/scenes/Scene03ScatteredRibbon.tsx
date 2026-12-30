import React from "react";
import { evolvePath } from "@remotion/paths";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { StudioBackdrop } from "../components/StudioBackdrop";
import { NALAR_COLORS, NALAR_FONT } from "../theme";

const FAN_CARDS = [
  { src: "assets/landing-1280.png", title: "Rumus BMR?", badge: "Spreadsheet", x: -490, y: -230, r: -4 },
  { src: "assets/catat-1280.png", title: "Menu Western?", badge: "Database asing", x: 0, y: -260, r: 2 },
  { src: "assets/riwayat-1280.png", title: "Lupa Catat!", badge: "Kosong", x: 490, y: -220, r: 4 },
  { src: "assets/berat-1280.png", title: "Stuck Berat", badge: "Tebak kkal", x: -480, y: 230, r: 3 },
  { src: "assets/saya-demo-1280.png", title: "Langganan Mahal", badge: "Berbayar", x: 0, y: 255, r: -2 },
  { src: "assets/panduan-1280.png", title: "Sinyal Hilang", badge: "Offline fail", x: 490, y: 220, r: -4 },
];

export const Scene03ScatteredRibbon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  // Virtual camera path sweeping across Notes -> Spreadsheet -> Photo App -> Whip Pan Out
  const camX = interpolate(
    frame,
    [0, 32, 58, 76, 108, 126],
    [0, -420, -420, 420, 0, -1450],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.32, 0, 0.22, 1),
    }
  );
  const camY = interpolate(
    frame,
    [0, 32, 58, 76, 108, 126],
    [0, -160, -160, 120, 0, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.32, 0, 0.22, 1),
    }
  );

  // Flowing SVG spline ribbon drawn deterministically via @remotion/paths
  const ribbonPath =
    "M 960 540 C 1180 340, 1340 460, 1480 280 C 1600 130, 740 160, 480 410 C 310 580, 740 590, 960 540";
  const pathProgress = interpolate(frame, [14, 76], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  const evolved = evolvePath(pathProgress, ribbonPath);

  const fanProgress = spring({
    frame: Math.max(0, frame - 80),
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.8 },
  });

  const noteScale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.7 },
  });
  const sheetScale = spring({
    frame: Math.max(0, frame - 34),
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.7 },
  });
  const penScale = spring({
    frame: Math.max(0, frame - 70),
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.7 },
  });

  const whipBlur = interpolate(frame, [110, 125], [0, 14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <StudioBackdrop variant="light" />

      {/* Moving camera stage centered around 1920x1080 logical space */}
      <div
        style={{
          position: "absolute",
          left: width / 2 - 960,
          top: height / 2 - 540,
          width: 1920,
          height: 1080,
          transform: `translate(${camX}px, ${camY}px) scale(${isVertical ? 0.72 : 1})`,
          transformOrigin: "960px 540px",
          filter: `blur(${whipBlur}px)`,
        }}
      >
        {/* Flowing glowing Bezier ribbon */}
        <svg
          viewBox="0 0 1920 1080"
          width={1920}
          height={1080}
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          <path
            d={ribbonPath}
            fill="none"
            stroke={NALAR_COLORS.sky}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={evolved.strokeDasharray}
            strokeDashoffset={evolved.strokeDashoffset}
            opacity={0.92}
          />
          <path
            d={ribbonPath}
            fill="none"
            stroke={NALAR_COLORS.violet}
            strokeWidth={24}
            strokeLinecap="round"
            strokeDasharray={evolved.strokeDasharray}
            strokeDashoffset={evolved.strokeDashoffset}
            opacity={0.14}
          />
        </svg>

        {/* Tile 1: Disjointed Notes App */}
        <div
          style={{
            position: "absolute",
            left: 960 - 110,
            top: 540 - 110,
            width: 220,
            height: 220,
            borderRadius: 52,
            backgroundColor: "#FFFFFF",
            border: `2px solid ${NALAR_COLORS.line}`,
            boxShadow: "0 26px 56px -18px rgba(24,26,34,0.18)",
            overflow: "hidden",
            transform: `scale(${noteScale})`,
            opacity: interpolate(frame, [24, 38], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <div style={{ height: 54, backgroundColor: NALAR_COLORS.amber }} />
          <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ height: 8, width: "86%", borderRadius: 99, backgroundColor: "#D8DCE8" }} />
            <div style={{ height: 8, width: "68%", borderRadius: 99, backgroundColor: "#E5E8F2" }} />
            <div style={{ height: 8, width: "74%", borderRadius: 99, backgroundColor: "#E5E8F2" }} />
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 12,
              left: 0,
              right: 0,
              textAlign: "center",
              fontFamily: NALAR_FONT,
              fontSize: 15,
              fontWeight: 800,
              color: NALAR_COLORS.muted,
            }}
          >
            Catatan HP
          </div>
        </div>

        {/* Tile 2: Tangled Macro Checklist Tile */}
        <div
          style={{
            position: "absolute",
            left: 1480 - 110,
            top: 280 - 110,
            width: 220,
            height: 220,
            borderRadius: 52,
            backgroundColor: "#FFFFFF",
            border: `2px solid ${NALAR_COLORS.line}`,
            boxShadow: "0 26px 56px -18px rgba(24,26,34,0.18)",
            padding: 26,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            transform: `scale(${sheetScale})`,
          }}
        >
          {[NALAR_COLORS.sky, NALAR_COLORS.coral, NALAR_COLORS.amber].map((dotColor, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  backgroundColor: dotColor,
                  boxShadow: `0 0 12px ${dotColor}55`,
                }}
              />
              <div
                style={{
                  flex: 1,
                  height: 10,
                  borderRadius: 99,
                  backgroundColor: "#DCE1EE",
                }}
              />
            </div>
          ))}
          <div
            style={{
              textAlign: "center",
              fontFamily: NALAR_FONT,
              fontSize: 15,
              fontWeight: 800,
              color: NALAR_COLORS.muted,
            }}
          >
            Rumus Manual
          </div>
        </div>

        {/* Tile 3 + 6 Radial Scattered UI Cards Burst (mirroring reference 5.2s-6.5s) */}
        {frame >= 68 &&
          FAN_CARDS.map((card, i) => {
            const x = interpolate(fanProgress, [0, 1], [0, card.x]);
            const y = interpolate(fanProgress, [0, 1], [0, card.y]);
            const s = interpolate(fanProgress, [0, 1], [0.25, 1]);
            const driftX = Math.sin((frame - 80) * 0.08 + i) * 6;
            const driftY = Math.cos((frame - 80) * 0.07 + i) * 6;

            return (
              <div
                key={card.title}
                style={{
                  position: "absolute",
                  left: 960 + x + driftX - 185,
                  top: 540 + y + driftY - 120,
                  width: 370,
                  height: 240,
                  borderRadius: 28,
                  backgroundColor: "#FFFFFF",
                  border: `2px solid ${NALAR_COLORS.line}`,
                  boxShadow: "0 24px 60px -22px rgba(24,26,34,0.24)",
                  overflow: "hidden",
                  transform: `scale(${s}) rotate(${card.r}deg)`,
                  opacity: interpolate(fanProgress, [0, 0.3], [0, 1], {
                    extrapolateRight: "clamp",
                  }),
                }}
              >
                <Img
                  src={staticFile(card.src)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "top center",
                    filter: "brightness(0.86) blur(0.6px)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(24,26,34,0.08) 0%, rgba(24,26,34,0.72) 100%)",
                    padding: 20,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                  }}
                >
                  <span
                    style={{
                      alignSelf: "flex-start",
                      fontFamily: NALAR_FONT,
                      fontSize: 13,
                      fontWeight: 800,
                      padding: "4px 12px",
                      borderRadius: 99,
                      backgroundColor: NALAR_COLORS.amber,
                      color: NALAR_COLORS.ink,
                      marginBottom: 6,
                    }}
                  >
                    {card.badge}
                  </span>
                  <div
                    style={{
                      fontFamily: NALAR_FONT,
                      fontSize: 24,
                      fontWeight: 800,
                      color: "#FFFFFF",
                    }}
                  >
                    {card.title}
                  </div>
                </div>
              </div>
            );
          })}

        {/* Center Warm Amber Card Tile appearing before fan-out */}
        {frame >= 64 && (
          <div
            style={{
              position: "absolute",
              left: 960 - 78,
              top: 540 - 78,
              width: 156,
              height: 156,
              borderRadius: 38,
              background: "linear-gradient(145deg, #FFAC2E 0%, #F5841F 100%)",
              boxShadow: "0 24px 52px -12px rgba(245,132,31,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${penScale})`,
            }}
          >
            <svg width="74" height="74" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
