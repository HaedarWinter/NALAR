import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { NALAR_COLORS, NALAR_FONT } from "../theme";

interface WatermarkOverlayProps {
  text: string;
  /** Frames [start, end] where screen ground turns dark (e.g. CRT scene) */
  darkWindows?: ReadonlyArray<readonly [number, number]>;
  /** Frame where final full-screen watermark takes over so corner badge fades out cleanly */
  fadeOutBeforeFrame?: number;
}

export const WatermarkOverlay: React.FC<WatermarkOverlayProps> = ({
  text,
  darkWindows = [],
  fadeOutBeforeFrame = 602,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  const isDarkGround = darkWindows.some(([a, b]) => frame >= a && frame <= b);
  const fadeOut = interpolate(
    frame,
    [fadeOutBeforeFrame - 10, fadeOutBeforeFrame],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  if (fadeOut <= 0.01) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: isVertical ? 54 : 34,
        right: isVertical ? 48 : 44,
        opacity: fadeOut * (isDarkGround ? 0.72 : 0.56),
        fontFamily: NALAR_FONT,
        fontWeight: 800,
        fontSize: isVertical ? 26 : 23,
        letterSpacing: "-0.025em",
        color: isDarkGround ? "#FFFFFF" : NALAR_COLORS.ink,
        pointerEvents: "none",
        userSelect: "none",
        zIndex: 40,
      }}
    >
      {text}
    </div>
  );
};
