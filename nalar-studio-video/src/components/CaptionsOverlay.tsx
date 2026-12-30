import React, { useMemo } from "react";
import { createTikTokStyleCaptions, serializeSrt, type Caption } from "@remotion/captions";
import { Artifact, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { NALAR_COLORS, NALAR_FONT } from "../theme";

interface CaptionsOverlayProps {
  captions: Caption[];
  enabled: boolean;
  accentColor?: string;
}

export const CaptionsOverlay: React.FC<CaptionsOverlayProps> = ({
  captions,
  enabled,
  accentColor = NALAR_COLORS.violet,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;
  const currentMs = (frame / fps) * 1000;

  const { pages, srtContent } = useMemo(() => {
    const result = createTikTokStyleCaptions({
      captions,
      combineTokensWithinMilliseconds: 2400,
    });

    const srt = serializeSrt({
      lines: result.pages.map((page) =>
        page.tokens.map((token) => ({
          text: token.text,
          startMs: token.fromMs,
          endMs: token.toMs,
          timestampMs: null,
          confidence: null,
        }))
      ),
    });

    return { pages: result.pages, srtContent: srt };
  }, [captions]);

  const activePage = pages.find(
    (page) => currentMs >= page.startMs && currentMs < page.startMs + page.durationMs
  );

  const pageLocalFrame = activePage
    ? Math.max(0, Math.round(((currentMs - activePage.startMs) / 1000) * fps))
    : 0;

  const enterScale = spring({
    frame: pageLocalFrame,
    fps,
    config: { damping: 18, stiffness: 260, mass: 0.6 },
  });

  const isCrtSection = currentMs >= 7800 && currentMs <= 9950;

  return (
    <>
      {frame === 0 ? <Artifact filename="nalar-subtitles.srt" content={srtContent} /> : null}
      {enabled && activePage ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: isVertical ? 140 : 42,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 35,
          }}
        >
          <div
            style={{
              backgroundColor: isCrtSection ? "rgba(255,255,255,0.14)" : "rgba(24,26,34,0.86)",
              backdropFilter: "blur(10px)",
              borderRadius: 9999,
              padding: isVertical ? "14px 28px" : "10px 24px",
              border: isCrtSection
                ? "1px solid rgba(255,255,255,0.22)"
                : "1px solid rgba(255,255,255,0.12)",
              boxShadow: "0 12px 32px -12px rgba(24,26,34,0.35)",
              transform: `scale(${interpolate(enterScale, [0, 1], [0.92, 1])})`,
              maxWidth: isVertical ? "88%" : "68%",
              textAlign: "center",
            }}
          >
            <p
              style={{
                margin: 0,
                fontFamily: NALAR_FONT,
                fontWeight: 700,
                fontSize: isVertical ? 30 : 24,
                lineHeight: 1.25,
                letterSpacing: "-0.015em",
              }}
            >
              {activePage.tokens.map((token, idx) => {
                const isActive = currentMs >= token.fromMs && currentMs < token.toMs;
                const isPast = currentMs >= token.toMs;
                return (
                  <span
                    key={`${token.fromMs}-${idx}`}
                    style={{
                      color: isActive
                        ? NALAR_COLORS.lime
                        : isPast
                          ? "#FFFFFF"
                          : "rgba(255,255,255,0.68)",
                      textShadow: isActive ? `0 0 18px ${accentColor}` : "none",
                    }}
                  >
                    {token.text}
                  </span>
                );
              })}
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
};
