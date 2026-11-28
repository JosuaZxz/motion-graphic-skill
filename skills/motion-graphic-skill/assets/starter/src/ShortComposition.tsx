import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { CaptionsOverlay } from "./components/CaptionsOverlay";
import { SubFrameContext } from "./components/VfxCompositor";
import {
  ACTIVE_PALETTE,
  ENABLE_AUDIO,
  ENABLE_CAPTIONS,
  StarterScenes,
} from "./StarterScenes";

export type CompositionProps = {
  subFrameOffset?: number;
};

export const ShortComposition: React.FC<CompositionProps> = ({ subFrameOffset = 0 }) => {
  const pal = ACTIVE_PALETTE;

  return (
    <SubFrameContext.Provider value={subFrameOffset}>
      <AbsoluteFill style={{ backgroundColor: pal.bg }}>
        {ENABLE_AUDIO && <Audio src={staticFile("audio/mix.wav")} />}

        {/* Unified Multi-Plane 3D / VFX Stage + Match-Cut Camera Physics */}
        <StarterScenes />

        {/* Optional Word-Synced Captions (voiceover reels only) */}
        {ENABLE_CAPTIONS && <CaptionsOverlay palette={pal} />}
      </AbsoluteFill>
    </SubFrameContext.Provider>
  );
};
