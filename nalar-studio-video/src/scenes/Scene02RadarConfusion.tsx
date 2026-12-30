import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StudioBackdrop } from "../components/StudioBackdrop";
import { NALAR_COLORS, NALAR_FONT } from "../theme";

const MAP_ZONES = [
  { name: "NASI PADANG", tag: "± 680 kkal?", x: 18, y: 20, w: 320, h: 160, tone: "#E6F3FF" },
  { name: "WARUNG KOPI", tag: "Gula?", x: 64, y: 18, w: 280, h: 140, tone: "#EEFAE5" },
  { name: "AYAM GEPREK", tag: "Lemak?", x: 14, y: 66, w: 300, h: 150, tone: "#FDF5E2" },
  { name: "BAKSO & MIE", tag: "Takaran?", x: 62, y: 68, w: 310, h: 160, tone: "#F1EDFF" },
  { name: "SARAPAN", tag: "Roti? Bubur?", x: 42, y: 14, w: 220, h: 110, tone: "#FCECEC" },
];

export const Scene02RadarConfusion: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  // Phase 1 (frames 0..18): Floating radar app tile + expanding sonar wave
  // Phase 2 (frames 16..60): Dramatic zoom reveal into curved food-map matrix + "Bingung takarannya."
  const tilePop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.7 },
  });

  const radarRing1 = interpolate(frame, [4, 24], [0.4, 3.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const radarOpacity1 = interpolate(frame, [4, 16, 24], [0, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const zoomTransition = interpolate(frame, [13, 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const mapSweepScale = interpolate(frame, [16, 60], [1.08, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const headlineScale = interpolate(frame, [15, 28, 60], [1.28, 1.0, 0.97], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const blurIn = interpolate(frame, [15, 24], [12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <StudioBackdrop variant="light" />

      {/* Phase 1: Radar Ping Beacon */}
      {zoomTransition < 0.98 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: 1 - zoomTransition,
            transform: `scale(${interpolate(zoomTransition, [0, 1], [1, 2.4])})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 240,
              height: 240,
              borderRadius: "50%",
              border: `10px solid ${NALAR_COLORS.sky}`,
              opacity: radarOpacity1,
              transform: `scale(${radarRing1})`,
              boxShadow: `0 0 36px ${NALAR_COLORS.sky}66`,
            }}
          />
          <div
            style={{
              width: isVertical ? 210 : 230,
              height: isVertical ? 210 : 230,
              borderRadius: 56,
              backgroundColor: "#EEF2F7",
              border: "1px solid rgba(24,26,34,0.08)",
              boxShadow: "0 24px 60px -18px rgba(24,26,34,0.16)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${tilePop})`,
            }}
          >
            <div
              style={{
                width: "76%",
                height: "76%",
                borderRadius: "50%",
                background: `radial-gradient(circle, ${NALAR_COLORS.leaf} 0%, #58B829 65%, #9AE367 100%)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: 82,
                  height: 82,
                  borderRadius: "50%",
                  background: "rgba(43,132,216,0.35)",
                }}
              />
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  backgroundColor: NALAR_COLORS.sky,
                  border: "5px solid #FFFFFF",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.22)",
                }}
              />
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Phase 2: Curved Food-Map Sphere & Sonar Rings */}
      {zoomTransition > 0.02 && (
        <AbsoluteFill
          style={{
            opacity: zoomTransition,
            transform: `perspective(1100px) rotateX(6deg) scale(${mapSweepScale})`,
            transformOrigin: "center center",
          }}
        >
          {/* Stylized street / food grid canvas evoking map globe texture */}
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <defs>
              <radialGradient id="radarTint" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor={NALAR_COLORS.sky} stopOpacity="0.16" />
                <stop offset="62%" stopColor={NALAR_COLORS.violet} stopOpacity="0.06" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width={width} height={height} fill="#EFF3FA" />
            {Array.from({ length: 14 }).map((_, i) => {
              const step = width / 13;
              return (
                <path
                  key={`v-${i}`}
                  d={`M ${i * step} 0 Q ${width * 0.5 + (i - 6.5) * step * 0.88} ${height * 0.5} ${i * step} ${height}`}
                  fill="none"
                  stroke="#DCE3F1"
                  strokeWidth={i % 3 === 0 ? 12 : 4}
                />
              );
            })}
            {Array.from({ length: 9 }).map((_, j) => {
              const step = height / 8;
              return (
                <path
                  key={`h-${j}`}
                  d={`M 0 ${j * step} Q ${width * 0.5} ${height * 0.5 + (j - 4) * step * 0.86} ${width} ${j * step}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={j % 2 === 0 ? 14 : 6}
                />
              );
            })}
            <circle cx={width / 2} cy={height / 2} r={Math.max(width, height) * 0.48} fill="url(#radarTint)" />
          </svg>

          {/* Curved floating food labels & question pills */}
          {MAP_ZONES.map((z, idx) => {
            const floatY = Math.sin((frame + idx * 9) * 0.08) * 6;
            return (
              <div
                key={z.name}
                style={{
                  position: "absolute",
                  left: `${z.x}%`,
                  top: `${z.y}%`,
                  width: isVertical ? z.w * 0.82 : z.w,
                  padding: "16px 22px",
                  borderRadius: 24,
                  backgroundColor: z.tone,
                  border: "2px solid rgba(24,26,34,0.08)",
                  boxShadow: "0 16px 36px -18px rgba(24,26,34,0.18)",
                  transform: `translate(-50%, calc(-50% + ${floatY}px))`,
                  opacity: 0.92,
                }}
              >
                <div
                  style={{
                    fontFamily: NALAR_FONT,
                    fontSize: isVertical ? 14 : 15,
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    color: NALAR_COLORS.muted,
                  }}
                >
                  {z.name}
                </div>
                <div
                  style={{
                    fontFamily: NALAR_FONT,
                    fontSize: isVertical ? 22 : 24,
                    fontWeight: 800,
                    color: NALAR_COLORS.ink,
                    marginTop: 2,
                  }}
                >
                  {z.tag}
                </div>
              </div>
            );
          })}

          {/* Expanding concentric sonar rings across the map */}
          {[0, 14, 28].map((delay, i) => {
            const local = Math.max(0, frame - 16 - delay);
            const rScale = interpolate(local, [0, 36], [0.25, 2.2], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const rOpacity = interpolate(local, [0, 12, 36], [0, 0.45, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 560,
                  height: 560,
                  marginLeft: -280,
                  marginTop: -280,
                  borderRadius: "50%",
                  border: `6px solid ${NALAR_COLORS.sky}`,
                  opacity: rOpacity,
                  transform: `scale(${rScale})`,
                }}
              />
            );
          })}

          {/* Subtle curved vignette for deep map-sphere immersion */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              boxShadow: "inset 0 0 180px rgba(24,26,34,0.22)",
              pointerEvents: "none",
            }}
          />

          {/* Bold centered kinetic headline echoing "Everywhere / POPLAR" */}
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              filter: `blur(${blurIn}px)`,
              transform: `scale(${headlineScale})`,
              padding: "0 72px",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <h2
                style={{
                  margin: 0,
                  fontFamily: NALAR_FONT,
                  fontWeight: 800,
                  fontSize: isVertical ? 84 : 114,
                  letterSpacing: "-0.04em",
                  lineHeight: 1.02,
                  color: NALAR_COLORS.ink,
                  textShadow: "0 8px 36px rgba(255,255,255,0.92)",
                }}
              >
                Bingung takarannya.
              </h2>
              <p
                style={{
                  margin: "10px 0 0",
                  fontFamily: NALAR_FONT,
                  fontWeight: 800,
                  fontSize: isVertical ? 26 : 30,
                  letterSpacing: "0.14em",
                  color: NALAR_COLORS.violetDeep,
                  textTransform: "uppercase",
                  textShadow: "0 2px 14px rgba(255,255,255,0.95)",
                }}
              >
                PORSI RUMAHAN · KALORI · MAKRO
              </p>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
