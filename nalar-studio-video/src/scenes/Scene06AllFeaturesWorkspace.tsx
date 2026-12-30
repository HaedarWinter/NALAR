import React from "react";
import { Camera, Scale, Utensils } from "lucide-react";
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

const WORKSPACE_FRAMES = [
  { src: "assets/demo-hari-ini-1280.png", label: "Dasbor Bento · 5 Waktu Makan" },
  { src: "assets/catat-1280.png", label: "Cari Menu Indonesia <100ms" },
  { src: "assets/riwayat-1280.png", label: "Riwayat 7 & 30 Hari Jujur" },
  { src: "assets/saya-demo-1280.png", label: "Pengaturan Profil & Mode Demo" },
];

const STACK_PILLS = [
  {
    title: "5 Waktu Makan & Target",
    sub: "Sarapan s/d Makan Malam · 2.670 kkal",
    bg: "#FCE2E2",
    iconBg: "#A82452",
    Icon: Utensils,
    delay: 46,
  },
  {
    title: "Cari Offline & Foto AI",
    sub: "Tanpa sinyal tetap jalan · Foto Piring Pintar",
    bg: "#DDE8FF",
    iconBg: "#3366C9",
    Icon: Camera,
    delay: 58,
  },
  {
    title: "Timbang & Demo 1-Klik",
    sub: "Saran +150 kkal adaptif · Gratis dicoba",
    bg: "#D9F7DF",
    iconBg: "#2E6810",
    Icon: Scale,
    delay: 70,
  },
];

export const Scene06AllFeaturesWorkspace: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  // Phase A (frames 0..46): Fast crisp SaaS carousel of real NALAR app screens with 3D perspective glide
  // Phase B (frames 42..118): Morphs cleanly into 3 colored stacking pills + "Semua di satu ruang."
  const splitProgress = interpolate(frame, [38, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const stripX = interpolate(frame, [0, 44], [240, -1480], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const headingDrop = spring({
    frame: Math.max(0, frame - 74),
    fps,
    config: { damping: 16, stiffness: 190, mass: 0.75 },
  });

  const exitShrink = interpolate(frame, [104, 118], [1, 0.86], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <StudioBackdrop variant="light" />

      {/* Phase A: Real NALAR SaaS Screens Gallery Strip */}
      {splitProgress < 0.98 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: 1 - splitProgress,
            transform: `scale(${interpolate(splitProgress, [0, 1], [1, 0.88])})`,
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 44,
              transform: `translateX(${stripX}px) perspective(1200px) rotateY(-5deg)`,
            }}
          >
            {WORKSPACE_FRAMES.map((item) => (
              <div
                key={item.label}
                style={{
                  width: isVertical ? 680 : 880,
                  borderRadius: 32,
                  backgroundColor: "#FFFFFF",
                  border: `2px solid ${NALAR_COLORS.line}`,
                  boxShadow: "0 28px 60px -24px rgba(24,26,34,0.22)",
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    height: 48,
                    backgroundColor: NALAR_COLORS.mist,
                    borderBottom: `1px solid ${NALAR_COLORS.line}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 22px",
                  }}
                >
                  <div style={{ display: "flex", gap: 8 }}>
                    <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: NALAR_COLORS.coral }} />
                    <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: NALAR_COLORS.amber }} />
                    <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: NALAR_COLORS.leaf }} />
                  </div>
                  <span
                    style={{
                      fontFamily: NALAR_FONT,
                      fontSize: 18,
                      fontWeight: 800,
                      color: NALAR_COLORS.ink,
                    }}
                  >
                    {item.label}
                  </span>
                  <span style={{ width: 42 }} />
                </div>
                <Img
                  src={staticFile(item.src)}
                  style={{
                    width: "100%",
                    height: isVertical ? 430 : 540,
                    objectFit: "cover",
                    objectPosition: "top center",
                  }}
                />
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}

      {/* Phase B: Stacked Colored Pillar Pills + "Semua di satu ruang." */}
      {splitProgress > 0.02 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: splitProgress,
            transform: `scale(${exitShrink})`,
            padding: isVertical ? "0 56px" : "0 120px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: isVertical ? "100%" : 860,
              gap: isVertical ? 26 : 22,
            }}
          >
            {/* Title sliding cleanly into top slot matching "Work together" @ 15.5s */}
            <h2
              style={{
                margin: "0 0 8px",
                fontFamily: NALAR_FONT,
                fontWeight: 800,
                fontSize: isVertical ? 64 : 84,
                letterSpacing: "-0.03em",
                lineHeight: 1.08,
                color: NALAR_COLORS.ink,
                textAlign: "center",
                opacity: headingDrop,
                transform: `translateY(${interpolate(headingDrop, [0, 1], [-44, 0])}px)`,
              }}
            >
              Semua di satu ruang.
            </h2>

            {STACK_PILLS.map((pill, i) => {
              const s = spring({
                frame: Math.max(0, frame - pill.delay),
                fps,
                config: { damping: 15, stiffness: 210, mass: 0.72 },
              });
              const Icon = pill.Icon;
              const yOffset = interpolate(s, [0, 1], [68, 0]);
              const scaleVal = interpolate(s, [0, 1], [0.84, 1]);
              const staggerHover = Math.sin((frame - pill.delay) * 0.08 + i) * 3;

              return (
                <div
                  key={pill.title}
                  style={{
                    width: "100%",
                    backgroundColor: pill.bg,
                    borderRadius: 34,
                    padding: isVertical ? "28px 32px" : "24px 36px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 24,
                    boxShadow: "0 20px 44px -22px rgba(24,26,34,0.2)",
                    border: "1px solid rgba(24,26,34,0.06)",
                    opacity: s,
                    transform: `translateY(${yOffset + staggerHover}px) scale(${scaleVal})`,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: NALAR_FONT,
                        fontWeight: 800,
                        fontSize: isVertical ? 34 : 40,
                        letterSpacing: "-0.02em",
                        color: pill.iconBg,
                        lineHeight: 1.15,
                      }}
                    >
                      {pill.title}
                    </div>
                    <div
                      style={{
                        fontFamily: NALAR_FONT,
                        fontWeight: 600,
                        fontSize: isVertical ? 22 : 23,
                        color: `${pill.iconBg}CC`,
                        marginTop: 4,
                      }}
                    >
                      {pill.sub}
                    </div>
                  </div>
                  <div
                    style={{
                      width: isVertical ? 76 : 84,
                      height: isVertical ? 76 : 84,
                      borderRadius: 24,
                      backgroundColor: pill.iconBg,
                      color: "#FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      boxShadow: `0 14px 28px -12px ${pill.iconBg}88`,
                    }}
                  >
                    <Icon size={isVertical ? 38 : 42} strokeWidth={2.2} />
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
