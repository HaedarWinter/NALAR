import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StudioBackdrop } from "../components/StudioBackdrop";
import { NALAR_COLORS, NALAR_FONT } from "../theme";

interface Scene08WatermarkOutroProps {
  watermarkText: string;
}

/**
 * Crisp dark ending signature frame replacing the reference studio mark with "@Haedar."
 * Subtle ambient light rim keeps the hold breathing cleanly without static freeze.
 */
export const Scene08WatermarkOutro: React.FC<Scene08WatermarkOutroProps> = ({
  watermarkText,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const enter = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 170, mass: 0.8 },
  });

  // Gentle ambient sweep so the held signature stays alive until the final frame
  const glowShift = interpolate(frame, [0, 48], [-120, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <StudioBackdrop variant="darkOutro" />

      {/* Subtle violet backlight shimmer */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 780,
          height: 360,
          marginLeft: -390 + glowShift,
          marginTop: -180,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${NALAR_COLORS.violet}36 0%, transparent 65%)`,
          filter: "blur(48px)",
          pointerEvents: "none",
        }}
      />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: NALAR_FONT,
            fontWeight: 800,
            fontSize: isVertical ? 82 : 96,
            letterSpacing: "-0.03em",
            color: "#FFFFFF",
            opacity: enter,
            transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
            textShadow: "0 0 36px rgba(255,255,255,0.42)",
          }}
        >
          {watermarkText}
        </p>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
