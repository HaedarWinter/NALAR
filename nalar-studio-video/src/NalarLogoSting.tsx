import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { NalarLogoAnimated } from "./components/NalarLogoAnimated";
import { StudioBackdrop } from "./components/StudioBackdrop";
import type { LogoStingProps } from "./schema";
import { NALAR_COLORS, NALAR_FONT } from "./theme";

export const NalarLogoSting: React.FC<LogoStingProps> = ({
  brandName,
  subtitle,
  watermarkText,
  darkBackground,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shiftLeft = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 18, stiffness: 160 },
  });

  const textReveal = spring({
    frame: Math.max(0, frame - 30),
    fps,
    config: { damping: 18, stiffness: 190 },
  });

  const inkColor = darkBackground ? "#FFFFFF" : NALAR_COLORS.ink;
  const mutedColor = darkBackground ? "rgba(255,255,255,0.68)" : NALAR_COLORS.muted;

  return (
    <AbsoluteFill>
      <StudioBackdrop variant={darkBackground ? "darkOutro" : "lavender"} />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          <div
            style={{
              width: 210,
              height: 210,
              borderRadius: 48,
              backgroundColor: darkBackground ? "#151822" : "#FFFFFF",
              border: `2px solid ${darkBackground ? "rgba(255,255,255,0.12)" : NALAR_COLORS.line}`,
              boxShadow: "0 24px 60px -18px rgba(99,81,226,0.28)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translateX(${interpolate(shiftLeft, [0, 1], [190, 0])}px)`,
            }}
          >
            <NalarLogoAnimated size={146} startFrame={2} />
          </div>

          <div
            style={{
              opacity: textReveal,
              transform: `translateX(${interpolate(textReveal, [0, 1], [36, 0])}px)`,
            }}
          >
            <div
              style={{
                fontFamily: NALAR_FONT,
                fontWeight: 800,
                fontSize: 92,
                letterSpacing: "-0.03em",
                lineHeight: 1.02,
                color: inkColor,
              }}
            >
              {brandName}
            </div>
            <div
              style={{
                fontFamily: NALAR_FONT,
                fontWeight: 600,
                fontSize: 28,
                color: mutedColor,
                marginTop: 6,
              }}
            >
              {subtitle}
            </div>
          </div>
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          bottom: 34,
          right: 44,
          fontFamily: NALAR_FONT,
          fontWeight: 800,
          fontSize: 22,
          color: inkColor,
          opacity: 0.6,
        }}
      >
        {watermarkText}
      </div>
    </AbsoluteFill>
  );
};
