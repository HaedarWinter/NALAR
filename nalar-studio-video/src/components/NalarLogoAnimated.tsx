import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { NALAR_COLORS } from "../theme";

interface NalarLogoAnimatedProps {
  size?: number;
  stemColor?: string;
  leafColor?: string;
  /** Optional start delay in local frames */
  startFrame?: number;
  /** Enable crisp micro-settle pop once paths finish drawing */
  enableSettlePop?: boolean;
}

/**
 * Deterministic twin-leaf NALAR geometric mark animation built for Remotion.
 * Technique: Normalized SVG stroke draw-on (`pathLength=1`, dashoffset 1 -> 0) -> crisp fill settle -> slight scale pop.
 */
export const NalarLogoAnimated: React.FC<NalarLogoAnimatedProps> = ({
  size = 180,
  stemColor = NALAR_COLORS.violet,
  leafColor = NALAR_COLORS.leaf,
  startFrame = 0,
  enableSettlePop = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = Math.max(0, frame - startFrame);

  // Stroke draw phase (frames 0..20)
  const stemDraw = interpolate(f, [0, 18], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });

  const leafDraw = interpolate(f, [6, 24], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });

  // Progressive fill settle as strokes close (frames 14..28)
  const stemFillOpacity = interpolate(f, [13, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const leafFillOpacity = interpolate(f, [18, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const strokeFadeOut = interpolate(f, [22, 30], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Crisp settle overshoot-to-1.0 pop right when the sound chime lands
  const settleSpring = enableSettlePop
    ? spring({
        frame: Math.max(0, f - 20),
        fps,
        config: { damping: 11, stiffness: 220, mass: 0.7 },
      })
    : 1;
  const popScale = enableSettlePop
    ? interpolate(settleSpring, [0, 0.65, 1], [0.94, 1.04, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const stemPath =
    "M 38 201 V 56 C 38 42 48 34 62 34 C 72 34 80 40 86 50 L 143 149 C 148 158 145 168 137 174 C 129 180 119 178 114 169 L 80 110 V 201 C 80 213 71 222 59 222 C 47 222 38 213 38 201 Z";
  const leafPath =
    "M 152 214 C 144 140 164 66 218 34 C 228 110 212 186 170 219 C 162 224 153 222 152 214 Z M 173 180 C 187 144 196 108 202 74 C 187 108 176 144 166 178 C 164 183 171 185 173 180 Z";

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${popScale})`,
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        width={size}
        height={size}
        style={{ overflow: "visible" }}
      >
        <path
          d={stemPath}
          fill={stemColor}
          fillOpacity={stemFillOpacity}
          stroke={stemColor}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={strokeFadeOut}
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={stemDraw}
        />
        <path
          d={leafPath}
          fill={leafColor}
          fillRule="evenodd"
          fillOpacity={leafFillOpacity}
          stroke={leafColor}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={strokeFadeOut}
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={leafDraw}
        />
      </svg>
    </div>
  );
};
