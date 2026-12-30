import "./index.css";
import React from "react";
import { Composition } from "remotion";
import { NalarLaunchVideo } from "./NalarLaunchVideo";
import { NalarLogoSting } from "./NalarLogoSting";
import { logoStingSchema, nalarPromoSchema } from "./schema";
import { NALAR_COLORS, TOTAL_DURATION_FRAMES, VIDEO_FPS } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="NalarLaunch3D"
        component={NalarLaunchVideo}
        durationInFrames={TOTAL_DURATION_FRAMES}
        fps={VIDEO_FPS}
        width={1920}
        height={1080}
        schema={nalarPromoSchema}
        defaultProps={{
          brandName: "NALAR",
          tagline: "Terukur. Sederhana.",
          watermarkText: "@Haedar.",
          accentColor: NALAR_COLORS.violet,
          leafColor: NALAR_COLORS.leaf,
          showCaptions: true,
          showCornerWatermark: true,
          enableAudio: true,
        }}
      />

      <Composition
        id="NalarLaunchVertical"
        component={NalarLaunchVideo}
        durationInFrames={TOTAL_DURATION_FRAMES}
        fps={VIDEO_FPS}
        width={1080}
        height={1920}
        schema={nalarPromoSchema}
        defaultProps={{
          brandName: "NALAR",
          tagline: "Terukur. Sederhana.",
          watermarkText: "@Haedar.",
          accentColor: NALAR_COLORS.violet,
          leafColor: NALAR_COLORS.leaf,
          showCaptions: true,
          showCornerWatermark: true,
          enableAudio: true,
        }}
      />

      <Composition
        id="NalarLogoSting"
        component={NalarLogoSting}
        durationInFrames={75}
        fps={VIDEO_FPS}
        width={1920}
        height={1080}
        schema={logoStingSchema}
        defaultProps={{
          brandName: "NALAR",
          subtitle: "Nutrisi dan Nalar",
          watermarkText: "@Haedar.",
          darkBackground: false,
        }}
      />
    </>
  );
};
