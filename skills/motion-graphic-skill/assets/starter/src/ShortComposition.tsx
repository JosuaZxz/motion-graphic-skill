import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { CaptionsOverlay } from "./components/CaptionsOverlay";
import { FilmGrainVignette } from "./components/MotionPrimitives";
import { ACTIVE_PALETTE, ENABLE_AUDIO, StarterScenes } from "./StarterScenes";

export const ShortComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const pal = ACTIVE_PALETTE;
  const isDark = pal.polarity === "dark";

  return (
    <AbsoluteFill style={{ backgroundColor: pal.bg }}>
      {ENABLE_AUDIO && <Audio src={staticFile("audio/mix.wav")} />}

      {/* Layer 1..3: Concept-Native Motion Scenes (clean full-frame canvas, zero top loading-bar slop) */}
      <StarterScenes />

      {/* Layer 4: Synced Captions (rendered only in voiceover mode) */}
      <CaptionsOverlay palette={pal} />

      {/* Layer 5: Subtle Tactile Print Grain */}
      <FilmGrainVignette frame={frame} dark={isDark} />
    </AbsoluteFill>
  );
};
