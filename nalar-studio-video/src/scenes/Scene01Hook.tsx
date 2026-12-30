import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StudioBackdrop } from "../components/StudioBackdrop";
import { NALAR_COLORS, NALAR_FONT } from "../theme";

export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 170, mass: 0.9 },
  });

  const blurPx = interpolate(frame, [0, 14], [14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const driftScale = interpolate(frame, [0, 36], [0.92, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  return (
    <AbsoluteFill>
      <StudioBackdrop variant="light" />
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: isVertical ? "0 64px" : "0 120px",
        }}
      >
        <div
          style={{
            opacity: enter,
            filter: `blur(${blurPx}px)`,
            transform: `scale(${driftScale}) translateY(${interpolate(enter, [0, 1], [16, 0])}px)`,
            textAlign: "center",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontFamily: NALAR_FONT,
              fontWeight: 800,
              fontSize: isVertical ? 88 : 108,
              lineHeight: 1.06,
              letterSpacing: "-0.035em",
              color: NALAR_COLORS.ink,
            }}
          >
            Lagi atur makan?
          </h1>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
