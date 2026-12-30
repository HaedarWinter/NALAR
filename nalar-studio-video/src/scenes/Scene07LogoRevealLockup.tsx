import React from "react";
import { ShieldCheck } from "lucide-react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { NalarLogoAnimated } from "../components/NalarLogoAnimated";
import { StudioBackdrop } from "../components/StudioBackdrop";
import { NALAR_COLORS, NALAR_FONT } from "../theme";

interface Scene07LogoRevealLockupProps {
  brandName: string;
  tagline: string;
  accentColor: string;
  leafColor: string;
}

/**
 * Logo Animation + SaaS Final Lockup ("NALAR. Terukur. Sederhana.")
 * Mirrors Notion icon landing -> gliding left -> headline revealing beside it.
 */
export const Scene07LogoRevealLockup: React.FC<Scene07LogoRevealLockupProps> = ({
  brandName,
  tagline,
  accentColor,
  leafColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const tileAppear = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 200, mass: 0.75 },
  });

  // Shift tile left slightly earlier (~frame 18) so full wordmark + CTA holds generously
  const slidePhase = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 18, stiffness: 165, mass: 0.8 },
  });

  const textOpacity = interpolate(frame, [20, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textShift = interpolate(slidePhase, [0, 1], [48, 0]);

  const badgeSpring = spring({
    frame: Math.max(0, frame - 32),
    fps,
    config: { damping: 16, stiffness: 190 },
  });

  const taglineParts = tagline.split(" ");
  const leadWord = taglineParts[0] ?? tagline;
  const secondWord = taglineParts.slice(1).join(" ");

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <StudioBackdrop variant="light" />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: isVertical ? "0 56px" : "0 100px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: isVertical ? "column" : "row",
            alignItems: "center",
            justifyContent: "center",
            gap: isVertical ? 32 : 44,
          }}
        >
          {/* Floating Elevated Brand Icon Tile */}
          <div
            style={{
              width: isVertical ? 190 : 210,
              height: isVertical ? 190 : 210,
              borderRadius: 48,
              backgroundColor: "#FFFFFF",
              border: `2px solid ${NALAR_COLORS.line}`,
              boxShadow: "0 26px 60px -18px rgba(99,81,226,0.22)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: isVertical
                ? `translateY(${interpolate(slidePhase, [0, 1], [90, 0])}px) scale(${tileAppear})`
                : `translateX(${interpolate(slidePhase, [0, 1], [290, 0])}px) scale(${tileAppear})`,
              opacity: tileAppear,
              flexShrink: 0,
            }}
          >
            <NalarLogoAnimated
              size={isVertical ? 132 : 148}
              stemColor={accentColor}
              leafColor={leafColor}
              startFrame={2}
              enableSettlePop
            />
          </div>

          {/* Right Brand Wordmark + Tagline + Low-Friction Demo CTA Pill */}
          <div
            style={{
              opacity: textOpacity,
              transform: isVertical
                ? `translateY(${textShift}px)`
                : `translateX(${textShift}px)`,
              display: "flex",
              flexDirection: "column",
              alignItems: isVertical ? "center" : "flex-start",
              textAlign: isVertical ? "center" : "left",
              gap: 14,
            }}
          >
            <div
              style={{
                fontFamily: NALAR_FONT,
                fontSize: isVertical ? 30 : 28,
                fontWeight: 800,
                letterSpacing: "0.08em",
                color: accentColor,
                textTransform: "uppercase",
              }}
            >
              {brandName}
            </div>

            <div
              style={{
                fontFamily: NALAR_FONT,
                fontSize: isVertical ? 76 : 92,
                lineHeight: 1.02,
                letterSpacing: "-0.035em",
                whiteSpace: "nowrap",
              }}
            >
              <span style={{ fontWeight: 800, color: NALAR_COLORS.ink }}>{leadWord} </span>
              <span
                style={{
                  fontWeight: 600,
                  color: NALAR_COLORS.muted,
                  opacity: interpolate(frame, [28, 42], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.out(Easing.quad),
                  }),
                }}
              >
                {secondWord}
              </span>
            </div>

            <div
              style={{
                marginTop: 6,
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 24px",
                borderRadius: 9999,
                backgroundColor: NALAR_COLORS.ink,
                color: "#FFFFFF",
                boxShadow: "0 16px 36px -14px rgba(24,26,34,0.38)",
                opacity: badgeSpring,
                transform: `scale(${interpolate(badgeSpring, [0, 1], [0.88, 1])})`,
              }}
            >
              <ShieldCheck size={22} color={NALAR_COLORS.lime} />
              <span
                style={{
                  fontFamily: NALAR_FONT,
                  fontSize: isVertical ? 22 : 20,
                  fontWeight: 700,
                  letterSpacing: "-0.01em",
                }}
              >
                Gratis · Demo 1-Klik Tanpa Kode
              </span>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
