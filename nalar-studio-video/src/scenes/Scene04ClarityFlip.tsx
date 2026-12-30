import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StudioBackdrop } from "../components/StudioBackdrop";
import { NALAR_COLORS, NALAR_FONT } from "../theme";

interface Scene04ClarityFlipProps {
  accentColor?: string;
}

export const Scene04ClarityFlip: React.FC<Scene04ClarityFlipProps> = ({
  accentColor = NALAR_COLORS.violet,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  // Hard contrast flip at local frame 44 (light "Progres melambat." -> dark CRT "Target mengabur.")
  const isDarkPhase = frame >= 44;

  // Light phase animations
  const wordEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 210, mass: 0.8 },
  });

  // Dramatic reference camera punch tightly focusing on the second word ("melambat.")
  const punchProgress = interpolate(frame, [20, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const lightScale = interpolate(punchProgress, [0, 1], [1, isVertical ? 1.24 : 1.48]);
  const lightShiftX = interpolate(punchProgress, [0, 1], [0, isVertical ? -55 : -190]);

  // Dark CRT phase animations (frames 44..100)
  const darkF = Math.max(0, frame - 44);
  const crtJitterY = Math.sin(darkF * 1.4) * interpolate(darkF, [0, 20, 56], [5, 1.5, 0.8]);
  const crtJitterX = Math.cos(darkF * 2.1) * interpolate(darkF, [0, 14, 56], [4, 1.2, 0]);
  const crtScale = interpolate(darkF, [0, 12, 56], [1.12, 1.0, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!isDarkPhase ? (
        <>
          <StudioBackdrop variant="light" />
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              padding: "0 72px",
            }}
          >
            <div
              style={{
                opacity: wordEnter,
                transform: `translateX(${lightShiftX}px) scale(${lightScale})`,
                fontFamily: NALAR_FONT,
                fontWeight: 700,
                fontSize: isVertical ? 76 : 108,
                letterSpacing: "-0.03em",
                lineHeight: 1.08,
                whiteSpace: "nowrap",
              }}
            >
              <span style={{ color: NALAR_COLORS.ink }}>Progres </span>
              <span style={{ color: accentColor, fontWeight: 800 }}>melambat.</span>
            </div>
          </AbsoluteFill>
        </>
      ) : (
        <>
          <StudioBackdrop variant="darkCrt" />

          {/* Ghost warm echo under CRT text mirroring reference frame 00:09.750 */}
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              transform: `translate(${crtJitterX * 2.5}px, ${crtJitterY + 8}px) scale(${crtScale * 1.01})`,
              opacity: 0.24,
              filter: "blur(6px)",
            }}
          >
            <p
              style={{
                margin: 0,
                fontFamily: NALAR_FONT,
                fontWeight: 800,
                fontSize: isVertical ? 78 : 114,
                letterSpacing: "-0.035em",
                color: NALAR_COLORS.amber,
              }}
            >
              Target mengabur.
            </p>
          </AbsoluteFill>

          {/* Main glowing white text on CRT */}
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              transform: `translate(${crtJitterX}px, ${crtJitterY}px) scale(${crtScale})`,
              padding: "0 64px",
            }}
          >
            <p
              style={{
                margin: 0,
                fontFamily: NALAR_FONT,
                fontWeight: 800,
                fontSize: isVertical ? 78 : 114,
                letterSpacing: "-0.035em",
                color: "#FFFFFF",
                textAlign: "center",
                textShadow: "0 0 28px rgba(255,255,255,0.45), 0 0 8px rgba(99,81,226,0.35)",
              }}
            >
              Target mengabur.
            </p>
          </AbsoluteFill>

          {/* Crisp CRT horizontal scanlines + scan beam */}
          <AbsoluteFill
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, rgba(0,0,0,0.48) 0px, rgba(0,0,0,0.48) 2px, transparent 2px, transparent 6px)",
              pointerEvents: "none",
              opacity: 0.72,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${((darkF * 9) % 120) - 10}%`,
              height: 44,
              background:
                "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)",
              pointerEvents: "none",
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
