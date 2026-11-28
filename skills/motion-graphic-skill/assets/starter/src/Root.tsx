import React from "react";
import { Composition } from "remotion";
import tl from "./timeline.json";
import { ShortComposition, type CompositionProps } from "./ShortComposition";

const defaultProps: CompositionProps = {
  subFrameOffset: 0,
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="MainShort"
      component={ShortComposition}
      durationInFrames={tl.totalFrames}
      fps={tl.fps}
      width={1080}
      height={1920}
      defaultProps={defaultProps}
    />
    <Composition
      id="MainWide"
      component={ShortComposition}
      durationInFrames={tl.totalFrames}
      fps={tl.fps}
      width={1920}
      height={1080}
      defaultProps={defaultProps}
    />
  </>
);
