import React from "react";
import { Player } from "@remotion/player";
import { NalarLaunchVideo } from "../NalarLaunchVideo";
import type { NalarPromoProps } from "../schema";
import { NALAR_COLORS, TOTAL_DURATION_FRAMES, VIDEO_FPS } from "../theme";

/**
 * Drop-in interactive SaaS embed player built with @remotion/player.
 * Visitors can scrub, preview live 3D scroll transitions, and customize watermark/tagline props.
 */
export const SaasShowcasePlayer: React.FC<Partial<NalarPromoProps>> = (props) => {
  const inputProps: NalarPromoProps = {
    brandName: props.brandName ?? "NALAR",
    tagline: props.tagline ?? "Terukur. Sederhana.",
    watermarkText: props.watermarkText ?? "@Haedar.",
    accentColor: props.accentColor ?? NALAR_COLORS.violet,
    leafColor: props.leafColor ?? NALAR_COLORS.leaf,
    showCaptions: props.showCaptions ?? true,
    showCornerWatermark: props.showCornerWatermark ?? true,
    enableAudio: props.enableAudio ?? true,
  };

  return (
    <Player
      component={NalarLaunchVideo}
      inputProps={inputProps}
      durationInFrames={TOTAL_DURATION_FRAMES}
      fps={VIDEO_FPS}
      compositionWidth={1920}
      compositionHeight={1080}
      controls
      autoPlay={false}
      loop
      style={{
        width: "100%",
        aspectRatio: "16 / 9",
        borderRadius: 24,
        overflow: "hidden",
      }}
    />
  );
};
