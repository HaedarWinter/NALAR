import React from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, staticFile } from "remotion";
import { CaptionsOverlay } from "./components/CaptionsOverlay";
import { WatermarkOverlay } from "./components/WatermarkOverlay";
import { NALAR_PROMO_CAPTIONS } from "./data/captions";
import type { NalarPromoProps } from "./schema";
import { Scene01Hook } from "./scenes/Scene01Hook";
import { Scene02RadarConfusion } from "./scenes/Scene02RadarConfusion";
import { Scene03ScatteredRibbon } from "./scenes/Scene03ScatteredRibbon";
import { Scene04ClarityFlip } from "./scenes/Scene04ClarityFlip";
import { Scene05Scroll3DLandingStage } from "./scenes/Scene05Scroll3DLandingStage";
import { Scene06AllFeaturesWorkspace } from "./scenes/Scene06AllFeaturesWorkspace";
import { Scene07LogoRevealLockup } from "./scenes/Scene07LogoRevealLockup";
import { Scene08WatermarkOutro } from "./scenes/Scene08WatermarkOutro";
import { TIMELINE } from "./theme";

export const NalarLaunchVideo: React.FC<NalarPromoProps> = ({
  brandName,
  tagline,
  watermarkText,
  accentColor,
  leafColor,
  showCaptions,
  showCornerWatermark,
  enableAudio,
}) => {
  return (
    <AbsoluteFill>
      {enableAudio ? <Audio src={staticFile("audio/nalar-soundtrack.wav")} volume={0.92} /> : null}

      <TransitionSeries>
        <TransitionSeries.Sequence name="01 Hook" durationInFrames={TIMELINE.s1Hook}>
          <Scene01Hook />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TIMELINE.t12 })}
        />

        <TransitionSeries.Sequence name="02 Radar" durationInFrames={TIMELINE.s2Radar}>
          <Scene02RadarConfusion />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={springTiming({
            config: { damping: 200 },
            durationInFrames: TIMELINE.t23,
            durationRestThreshold: 0.001,
          })}
        />

        <TransitionSeries.Sequence name="03 Ribbon & Scattered Tabs" durationInFrames={TIMELINE.s3Ribbon}>
          <Scene03ScatteredRibbon />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TIMELINE.t34 })}
        />

        <TransitionSeries.Sequence name="04 Progress / CRT Flip" durationInFrames={TIMELINE.s4ClarityFlip}>
          <Scene04ClarityFlip accentColor={accentColor} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TIMELINE.t45 })}
        />

        <TransitionSeries.Sequence name="05 3D Scroll Landing" durationInFrames={TIMELINE.s5Scroll3D}>
          <Scene05Scroll3DLandingStage accentColor={accentColor} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={springTiming({
            config: { damping: 200 },
            durationInFrames: TIMELINE.t56,
            durationRestThreshold: 0.001,
          })}
        />

        <TransitionSeries.Sequence name="06 All Features & Pills" durationInFrames={TIMELINE.s6Workspace}>
          <Scene06AllFeaturesWorkspace />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TIMELINE.t67 })}
        />

        <TransitionSeries.Sequence name="07 Logo Animation" durationInFrames={TIMELINE.s7LogoReveal}>
          <Scene07LogoRevealLockup
            brandName={brandName}
            tagline={tagline}
            accentColor={accentColor}
            leafColor={leafColor}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TIMELINE.t78 })}
        />

        <TransitionSeries.Sequence name="08 @Haedar. Outro" durationInFrames={TIMELINE.s8Outro}>
          <Scene08WatermarkOutro watermarkText={watermarkText} />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <CaptionsOverlay
        captions={NALAR_PROMO_CAPTIONS}
        enabled={showCaptions}
        accentColor={accentColor}
      />

      {showCornerWatermark ? (
        <WatermarkOverlay
          text={watermarkText}
          darkWindows={[[242, 298]]}
          fadeOutBeforeFrame={608}
        />
      ) : null}
    </AbsoluteFill>
  );
};
