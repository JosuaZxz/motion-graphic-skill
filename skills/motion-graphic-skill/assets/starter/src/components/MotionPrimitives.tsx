import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  type ArchetypePalette,
  EASE_IO,
  EASE_OUT,
  MONO_FONT,
  SANS_FONT,
  prog,
  sp,
  velocityBlur,
} from "../lib/motion";

type MaskRevealProps = {
  t: number;
  start: number;
  dur?: number;
  yOffset?: number;
  tiltDeg?: number;
  children: React.ReactNode;
};

/** Upward clip-mask reveal with subtle compound tilt settle. */
export const MaskReveal: React.FC<MaskRevealProps> = ({
  t,
  start,
  dur = 0.58,
  yOffset = 68,
  tiltDeg = 1.4,
  children,
}) => {
  const p = prog(t, start, start + dur, EASE_OUT);
  return (
    <div style={{ overflow: "hidden", display: "block" }}>
      <div
        style={{
          transform: `translateY(${((1 - p) * yOffset).toFixed(2)}px) rotate(${((1 - p) * tiltDeg).toFixed(3)}deg)`,
          opacity: Math.min(1, p * 1.45),
          transformOrigin: "left bottom",
        }}
      >
        {children}
      </div>
    </div>
  );
};

type SpatialWaypoint = { t: number; x: number };

const evalSpatialX = (t: number, pts: SpatialWaypoint[]): number => {
  if (pts.length === 0) return 0;
  if (t <= pts[0].t) return pts[0].x;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (t <= b.t) {
      const p = prog(t, a.t, b.t, EASE_IO);
      return a.x + (b.x - a.x) * p;
    }
  }
  return pts[pts.length - 1].x;
};

type SpatialTrackProps = {
  waypoints: SpatialWaypoint[];
  children: React.ReactNode;
};

/** Continuous horizontal multi-station rig with automatic whip-pan directional blur. */
export const SpatialTrack: React.FC<SpatialTrackProps> = ({ waypoints, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const prevT = Math.max(0, (frame - 1) / fps);

  const xNow = evalSpatialX(t, waypoints);
  const xPrev = evalSpatialX(prevT, waypoints);
  const blurX = velocityBlur(xNow, xPrev, 0.16, 20);
  const filterId = "whip-pan-blur";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {blurX > 0.6 && (
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <defs>
            <filter id={filterId}>
              <feGaussianBlur in="SourceGraphic" stdDeviation={`${blurX.toFixed(1)},0`} />
            </filter>
          </defs>
        </svg>
      )}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: "100%",
          display: "flex",
          transform: `translateX(${xNow.toFixed(2)}px)`,
          filter: blurX > 0.6 ? `url(#${filterId})` : undefined,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

type SpotlightConeProps = {
  color: string;
  opacity?: number;
  tiltDeg?: number;
};

/** Volumetric overhead radial cone for Obsidian / Acid Spotlight modes. */
export const SpotlightCone: React.FC<SpotlightConeProps> = ({
  color,
  opacity = 0.14,
  tiltDeg = 0,
}) => (
  <div
    style={{
      position: "absolute",
      top: -160,
      left: "50%",
      width: 960,
      height: 1500,
      transform: `translateX(-50%) rotate(${tiltDeg}deg)`,
      background: `radial-gradient(46% 62% at 50% 8%, ${color} 0%, transparent 74%)`,
      opacity,
      pointerEvents: "none",
    }}
  />
);

type PerspectiveCardProps = {
  rx?: number;
  ry?: number;
  tz?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/** Depth-tilted card wrapper using GPU-friendly CSS perspective(). */
export const PerspectiveCard: React.FC<PerspectiveCardProps> = ({
  rx = 0,
  ry = 0,
  tz = 0,
  style,
  children,
}) => (
  <div
    style={{
      transform: `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(${tz.toFixed(1)}px)`,
      transformStyle: "preserve-3d",
      ...style,
    }}
  >
    {children}
  </div>
);

type ColorFloodProps = {
  t: number;
  startSec: number;
  endSec?: number;
  color: string;
  children?: React.ReactNode;
};

/** Smooth full-canvas contrast flip (e.g., obsidian -> cobalt or paper -> midnight). */
export const ColorFlood: React.FC<ColorFloodProps> = ({
  t,
  startSec,
  endSec,
  color,
  children,
}) => {
  const inP = prog(t, startSec, startSec + 0.38, EASE_IO);
  const outP = endSec !== undefined ? prog(t, endSec - 0.35, endSec, EASE_IO) : 0;
  const alpha = inP * (1 - outP);
  if (alpha <= 0.005) return null;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: color,
        opacity: alpha,
        pointerEvents: "none",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

type InteractiveCursorProps = {
  x: number;
  y: number;
  clicking?: boolean;
  palette: ArchetypePalette;
};

/** Crisp pointer arrow that glides to UI controls and depresses on click triggers. */
export const InteractiveCursor: React.FC<InteractiveCursorProps> = ({
  x,
  y,
  clicking = false,
  palette,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `scale(${clicking ? 0.88 : 1.0})`,
      pointerEvents: "none",
      zIndex: 40,
      filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.28))",
    }}
  >
    <svg width="42" height="46" viewBox="0 0 42 46" fill="none">
      <path
        d="M5 4L36 22L21 25L15 39L5 4Z"
        fill={palette.polarity === "dark" ? "#F8FAFC" : palette.surface}
        stroke={palette.polarity === "dark" ? "#05090C" : palette.ink}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

export type MascotMood = "idle" | "shock" | "idea" | "wink" | "happy" | "wave";

type CornerMascotProps = {
  mood?: MascotMood;
  variant?: "crt" | "box";
  bodyColor?: string;
  outlineColor?: string;
  screenColor?: string;
  eyeColor?: string;
  corner?: "left" | "right";
  bottom?: number;
};

/**
 * Optional compact corner companion bot (off unless requested by user prompt).
 * Defaults to bottom=365 so centered voiceover captions at bottom=220 stay completely clear.
 */
export const CornerMascot: React.FC<CornerMascotProps> = ({
  mood = "idle",
  variant = "crt",
  bodyColor = "#C9674F",
  outlineColor = "#181615",
  screenColor = "#1C1917",
  eyeColor = "#FFFBF5",
  corner = "left",
  bottom = 365,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const bobY = Math.sin(t * 3.1) * 3.2;
  const tilt = mood === "happy" || mood === "wave" ? Math.sin(t * 6.0) * 3.5 : Math.sin(t * 1.4) * 1.2;
  // Natural periodic eye blink (~0.12s every ~3.4s)
  const blinkPhase = t % 3.4;
  const isBlinking = mood === "idle" && blinkPhase > 3.22 && blinkPhase < 3.35;

  return (
    <div
      style={{
        position: "absolute",
        bottom,
        left: corner === "left" ? 76 : undefined,
        right: corner === "right" ? 76 : undefined,
        width: 152,
        height: 164,
        transform: `translateY(${bobY.toFixed(2)}px) rotate(${tilt.toFixed(2)}deg)`,
        pointerEvents: "none",
        zIndex: 25,
      }}
    >
      <svg width="152" height="164" viewBox="0 0 152 164" fill="none">
        {/* Optional reaction glyph above head */}
        {mood === "idea" && (
          <g>
            <circle cx="76" cy="14" r="10" fill="#FFE066" stroke={outlineColor} strokeWidth="2.5" />
            <line x1="76" y1="24" x2="76" y2="30" stroke={outlineColor} strokeWidth="2.5" />
          </g>
        )}
        {mood === "shock" && (
          <text x="116" y="34" fill="#E25839" fontFamily={MONO_FONT} fontSize="28" fontWeight="700">
            !
          </text>
        )}
        {variant === "crt" && (
          <>
            <line x1="76" y1="30" x2="76" y2="46" stroke={outlineColor} strokeWidth="4" />
            <circle cx="76" cy="27" r="6.5" fill={bodyColor} stroke={outlineColor} strokeWidth="3.2" />
          </>
        )}

        {/* Arms */}
        <path
          d={mood === "wave" || mood === "idea" ? "M26 84 C12 72, 10 56, 20 50" : "M26 86 L12 102"}
          stroke={outlineColor}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d={mood === "wave" ? "M126 84 C140 70, 144 52, 134 44" : "M126 86 L140 102"}
          stroke={outlineColor}
          strokeWidth="9"
          strokeLinecap="round"
        />

        {/* Legs */}
        <line x1="54" y1="134" x2="54" y2="152" stroke={outlineColor} strokeWidth="8" strokeLinecap="round" />
        <line x1="98" y1="134" x2="98" y2="152" stroke={outlineColor} strokeWidth="8" strokeLinecap="round" />

        {/* Body */}
        <rect
          x="26"
          y="46"
          width="100"
          height="90"
          rx={variant === "crt" ? 18 : 10}
          fill={bodyColor}
          stroke={outlineColor}
          strokeWidth="4.5"
        />
        {/* Inner Screen */}
        <rect x="38" y="58" width="76" height="58" rx="10" fill={screenColor} />

        {/* Eyes */}
        {isBlinking ? (
          <>
            <line x1="52" y1="82" x2="64" y2="82" stroke={eyeColor} strokeWidth="4" strokeLinecap="round" />
            <line x1="88" y1="82" x2="100" y2="82" stroke={eyeColor} strokeWidth="4" strokeLinecap="round" />
          </>
        ) : mood === "wink" ? (
          <>
            <path d="M51 84 L58 76 L65 84" stroke={eyeColor} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="89" y="74" width="10" height="16" rx="3" fill={eyeColor} />
          </>
        ) : mood === "happy" ? (
          <>
            <path d="M51 84 L58 75 L65 84" stroke={eyeColor} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M87 84 L94 75 L101 84" stroke={eyeColor} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : (
          <>
            <rect x="53" y="74" width="10" height="16" rx="3" fill={eyeColor} />
            <rect x="89" y="74" width="10" height="16" rx="3" fill={eyeColor} />
          </>
        )}

        {/* Mouth */}
        {mood === "shock" ? (
          <rect x="70" y="96" width="12" height="11" rx="3" stroke={eyeColor} strokeWidth="3.2" />
        ) : mood === "happy" || mood === "wave" ? (
          <path d="M64 98 Q76 108 88 98" stroke={eyeColor} strokeWidth="3.6" strokeLinecap="round" />
        ) : (
          <rect x="69" y="99" width="14" height="5" rx="2.5" fill={eyeColor} />
        )}
      </svg>
    </div>
  );
};

type CommentDmCardProps = {
  t: number;
  startSec: number;
  handle: string;
  keyword: string;
  dmText: string;
  stampText?: string;
  palette: ArchetypePalette;
};

/** Authentic comment-trigger + automated DM reply proof mockup for CTA beats. */
export const CommentDmCard: React.FC<CommentDmCardProps> = ({
  t,
  startSec,
  handle,
  keyword,
  dmText,
  stampText,
  palette,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = sp(frame, fps, startSec, "hero");
  const dmIn = sp(frame, fps, startSec + 0.45, "settle");
  const stampPop = sp(frame, fps, startSec + 0.28, "pop");
  const lineSweep = prog(t, startSec + 0.08, startSec + 0.55, EASE_OUT);

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 22 }}>
      <div
        style={{
          backgroundColor: palette.ink,
          color: palette.bg,
          borderRadius: 24,
          padding: "42px 40px",
          textAlign: "center",
          position: "relative",
          transform: `scale(${(0.92 + cardIn * 0.08).toFixed(4)})`,
          opacity: prog(t, startSec - 0.1, startSec + 0.12, EASE_OUT),
        }}
      >
        {stampText && (
          <div
            style={{
              position: "absolute",
              top: -18,
              right: 24,
              backgroundColor: palette.accent,
              color: "#FFFFFF",
              fontFamily: MONO_FONT,
              fontSize: 20,
              fontWeight: 700,
              padding: "8px 18px",
              borderRadius: 10,
              transform: `rotate(-6deg) scale(${(0.6 + stampPop * 0.4).toFixed(3)})`,
              opacity: stampPop,
            }}
          >
            {stampText}
          </div>
        )}

        <div style={{ fontFamily: SANS_FONT, fontSize: 27, opacity: 0.78, marginBottom: 14 }}>
          Comment keyword below
        </div>

        <div style={{ display: "inline-block", position: "relative", padding: "6px 14px" }}>
          <div
            style={{
              position: "relative",
              zIndex: 2,
              fontFamily: MONO_FONT,
              fontSize: 78,
              fontWeight: 700,
              letterSpacing: "0.04em",
              color: "#FFFFFF",
            }}
          >
            {keyword}
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              height: 10,
              width: `${(lineSweep * 100).toFixed(1)}%`,
              backgroundColor: palette.accent,
              borderRadius: 4,
              zIndex: 1,
            }}
          />
        </div>
      </div>

      {/* Automated DM delivery preview */}
      <div
        style={{
          backgroundColor: palette.surface,
          border: `1.5px solid ${palette.surfaceBorder}`,
          borderRadius: 18,
          padding: "24px 28px",
          opacity: dmIn,
          transform: `translateY(${((1 - dmIn) * 26).toFixed(2)}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: MONO_FONT,
            fontSize: 18,
            color: palette.muted,
            marginBottom: 10,
          }}
        >
          <span>DM · @{handle}</span>
          <span style={{ color: palette.accent, fontWeight: 700 }}>SENT</span>
        </div>
        <div style={{ fontFamily: SANS_FONT, fontSize: 25, fontWeight: 600, color: palette.ink }}>
          {dmText}
        </div>
      </div>
    </div>
  );
};

type AnimatedDiffCounterProps = {
  t: number;
  startSec: number;
  dur?: number;
  fromVal: number;
  toVal: number;
  unit: string;
  label: string;
  palette: ArchetypePalette;
};

/** Animate real metric or line-count drops smoothly with matching visual bar. */
export const AnimatedDiffCounter: React.FC<AnimatedDiffCounterProps> = ({
  t,
  startSec,
  dur = 0.9,
  fromVal,
  toVal,
  unit,
  label,
  palette,
}) => {
  const p = prog(t, startSec, startSec + dur, EASE_OUT);
  const val = Math.round(fromVal + (toVal - fromVal) * p);
  const maxRef = Math.max(fromVal, toVal, 1);
  const barPct = (val / maxRef) * 100;

  return (
    <div
      style={{
        backgroundColor: palette.surface,
        border: `1.5px solid ${palette.surfaceBorder}`,
        borderRadius: 18,
        padding: "26px 30px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
        <span style={{ fontFamily: MONO_FONT, fontSize: 20, color: palette.muted }}>{label}</span>
        <span style={{ fontFamily: MONO_FONT, fontSize: 42, fontWeight: 700, color: p > 0.85 ? palette.passInk : palette.accent }}>
          {val} {unit}
        </span>
      </div>
      <div style={{ height: 12, borderRadius: 99, backgroundColor: palette.hairline, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${barPct.toFixed(1)}%`,
            backgroundColor: p > 0.85 ? palette.passInk : palette.accent,
            borderRadius: 99,
          }}
        />
      </div>
    </div>
  );
};

/** Layer 5: Subtle paper/film grain reseeded on twos + soft radial edge vignette (auto-sized for 16:9 & 9:16). */
export const FilmGrainVignette: React.FC<{ frame: number; dark?: boolean }> = ({ frame, dark = false }) => {
  const { width, height } = useVideoConfig();
  const seed = Math.floor(frame / 2) + 1;
  return (
    <>
      <svg
        width={width}
        height={height}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: dark ? 0.045 : 0.032,
          mixBlendMode: dark ? "screen" : "multiply",
        }}
      >
        <filter id="kinetic-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={width} height={height} filter="url(#kinetic-grain)" />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: dark
            ? "radial-gradient(88% 82% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.42) 100%)"
            : "radial-gradient(88% 82% at 50% 50%, rgba(24,22,21,0) 64%, rgba(24,22,21,0.10) 100%)",
        }}
      />
    </>
  );
};

export type CameraWaypoint = {
  t: number;
  x: number;
  y: number;
  zoom?: number;
  rotDeg?: number;
};

const evalCameraPose = (t: number, pts: CameraWaypoint[]) => {
  if (pts.length === 0) return { x: 540, y: 960, zoom: 1, rotDeg: 0 };
  if (t <= pts[0].t) {
    return { x: pts[0].x, y: pts[0].y, zoom: pts[0].zoom ?? 1, rotDeg: pts[0].rotDeg ?? 0 };
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (t <= b.t) {
      const p = prog(t, a.t, b.t, EASE_IO);
      const za = a.zoom ?? 1;
      const zb = b.zoom ?? 1;
      const ra = a.rotDeg ?? 0;
      const rb = b.rotDeg ?? 0;
      return {
        x: a.x + (b.x - a.x) * p,
        y: a.y + (b.y - a.y) * p,
        zoom: za + (zb - za) * p,
        rotDeg: ra + (rb - ra) * p,
      };
    }
  }
  const last = pts[pts.length - 1];
  return { x: last.x, y: last.y, zoom: last.zoom ?? 1, rotDeg: last.rotDeg ?? 0 };
};

type CameraRigProps = {
  waypoints: CameraWaypoint[];
  children: React.ReactNode;
};

/** Continuous 2D Pan + Optical Z-Zoom + Tilt camera moving across one unified artboard. */
export const CameraRig: React.FC<CameraRigProps> = ({ waypoints, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const prevT = Math.max(0, (frame - 1) / fps);

  const pose = evalCameraPose(t, waypoints);
  const prev = evalCameraPose(prevT, waypoints);
  const vx = velocityBlur(pose.x, prev.x, 0.14, 14);
  const vy = velocityBlur(pose.y, prev.y, 0.14, 14);
  const hasBlur = vx > 0.6 || vy > 0.6;
  const filterId = "camera-rig-blur";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {hasBlur && (
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <defs>
            <filter id={filterId}>
              <feGaussianBlur in="SourceGraphic" stdDeviation={`${vx.toFixed(1)},${vy.toFixed(1)}`} />
            </filter>
          </defs>
        </svg>
      )}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          transformOrigin: "0 0",
          transform: `translate(540px, 960px) scale(${pose.zoom.toFixed(4)}) rotate(${pose.rotDeg.toFixed(3)}deg) translate(${(-pose.x).toFixed(2)}px, ${(-pose.y).toFixed(2)}px)`,
          filter: hasBlur ? `url(#${filterId})` : undefined,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

type SplitWipeProps = {
  t: number;
  startSec: number;
  endSec?: number;
  color: string;
  accentEdge?: string;
  direction?: "left" | "up";
  children?: React.ReactNode;
};

/** Directional wipe curtain slicing cleanly across the screen for high-contrast flips. */
export const SplitWipe: React.FC<SplitWipeProps> = ({
  t,
  startSec,
  endSec,
  color,
  accentEdge,
  direction = "left",
  children,
}) => {
  const inP = prog(t, startSec, startSec + 0.44, EASE_IO);
  const outP = endSec !== undefined ? prog(t, endSec - 0.36, endSec, EASE_IO) : 0;
  const cover = Math.max(0, Math.min(1, inP * (1 - outP)));
  if (cover <= 0.005) return null;

  const pct = (1 - cover) * 100;
  const clip =
    direction === "left"
      ? `inset(0 ${pct.toFixed(2)}% 0 0)`
      : `inset(${pct.toFixed(2)}% 0 0 0)`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: color,
        clipPath: clip,
        borderRight: direction === "left" && cover < 0.99 && accentEdge ? `4px solid ${accentEdge}` : undefined,
        borderTop: direction === "up" && cover < 0.99 && accentEdge ? `4px solid ${accentEdge}` : undefined,
        pointerEvents: "none",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

type InkStampProps = {
  t: number;
  startSec: number;
  label: string;
  color?: string;
  bg?: string;
  rotateDeg?: number;
  size?: number;
};

/** Editorial print rubber-stamp that slams onto the canvas with spring overshoot settle. */
export const InkStamp: React.FC<InkStampProps> = ({
  t,
  startSec,
  label,
  color = "#C9674F",
  bg = "rgba(245, 242, 236, 0.94)",
  rotateDeg = -7,
  size = 24,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (t < startSec) return null;

  const p = sp(frame, fps, startSec, "pop");
  const scale = 1.65 - 0.65 * p;
  const op = Math.min(1, p * 2.2);

  return (
    <div
      style={{
        display: "inline-block",
        padding: "10px 22px",
        border: `3.5px solid ${color}`,
        borderRadius: 10,
        backgroundColor: bg,
        color,
        fontFamily: MONO_FONT,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: "0.08em",
        transform: `rotate(${rotateDeg}deg) scale(${scale.toFixed(3)})`,
        opacity: op,
        boxShadow: `5px 5px 0 ${color}33`,
      }}
    >
      {label}
    </div>
  );
};

type InkDrawPathProps = {
  d: string;
  length: number;
  t: number;
  startSec: number;
  dur?: number;
  stroke: string;
  strokeWidth?: number;
  fill?: string;
};

/** Progressive SVG stroke animation for architectural plots, curves, and annotations. */
export const InkDrawPath: React.FC<InkDrawPathProps> = ({
  d,
  length,
  t,
  startSec,
  dur = 0.9,
  stroke,
  strokeWidth = 4,
  fill = "none",
}) => {
  const p = prog(t, startSec, startSec + dur, EASE_OUT);
  const dashOffset = length * (1 - p);
  return (
    <path
      d={d}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={length}
      strokeDashoffset={dashOffset}
    />
  );
};
