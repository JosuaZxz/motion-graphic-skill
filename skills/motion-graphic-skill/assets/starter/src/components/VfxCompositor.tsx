import React, { createContext, useContext, useId } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CURVES, type CurveName, EASE_SNAP, EASE_WHIP, clamp01, hitPulse, logZoom, prog } from "../lib/motion";

export const SubFrameContext = createContext<number>(0);

export const useTimelineSec = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sub = useContext(SubFrameContext);
  return (frame + sub) / fps;
};

type RackFocusState = {
  focalZ: number;
  dofStrength: number;
  camX: number;
  camY: number;
  camZ: number;
  pitchDeg: number;
  yawDeg: number;
  rollDeg: number;
  zoom: number;
};

const RackFocusContext = createContext<RackFocusState>({
  focalZ: 0,
  dofStrength: 0.022,
  camX: 0,
  camY: 0,
  camZ: 0,
  pitchDeg: 0,
  yawDeg: 0,
  rollDeg: 0,
  zoom: 1,
});

export type Camera3DKey = {
  t: number;
  x?: number;
  y?: number;
  z?: number;
  pitchDeg?: number;
  yawDeg?: number;
  rollDeg?: number;
  zoom?: number;
  focalZ?: number;
  ease?: CurveName;
};

/** Additive After Effects null-object camera move that can overlap earlier moves for curved arcs. */
export type CameraNullMove = {
  start: number;
  end: number;
  curve?: CurveName;
  dx?: number;
  dy?: number;
  dz?: number;
  dpitch?: number;
  dyaw?: number;
  droll?: number;
  zoomFactor?: number;
  dfocalZ?: number;
};

const catmullScalar = (p0: number, p1: number, p2: number, p3: number, u: number): number => {
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * u +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * u3)
  );
};

const evalKeyVal = (
  t: number,
  keys: readonly Camera3DKey[],
  pick: (k: Camera3DKey) => number,
  isZoom = false,
  continuous = false,
): number => {
  if (keys.length === 0) return isZoom ? 1 : 0;
  if (t <= keys[0].t) return pick(keys[0]);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t <= b.t) {
      if (continuous && !isZoom && !b.ease) {
        const uLin = prog(t, a.t, b.t, CURVES.io);
        const k0 = pick(keys[Math.max(0, i - 1)]);
        const k1 = pick(a);
        const k2 = pick(b);
        const k3 = pick(keys[Math.min(keys.length - 1, i + 2)]);
        return catmullScalar(k0, k1, k2, k3, uLin);
      }
      const easing = b.ease ? CURVES[b.ease] : EASE_WHIP;
      const u = prog(t, a.t, b.t, easing);
      const va = pick(a);
      const vb = pick(b);
      return isZoom ? logZoom(va, vb, u) : va + (vb - va) * u;
    }
  }
  return pick(keys[keys.length - 1]);
};

export const evalCameraRigState = (
  t: number,
  keys: readonly Camera3DKey[],
  nulls: readonly CameraNullMove[] = [],
  continuous = false,
): Omit<RackFocusState, "dofStrength"> => {
  let x = evalKeyVal(t, keys, (k) => k.x ?? 0, false, continuous);
  let y = evalKeyVal(t, keys, (k) => k.y ?? 0, false, continuous);
  let z = evalKeyVal(t, keys, (k) => k.z ?? 0, false, continuous);
  let pitchDeg = evalKeyVal(t, keys, (k) => k.pitchDeg ?? 0, false, continuous);
  let yawDeg = evalKeyVal(t, keys, (k) => k.yawDeg ?? 0, false, continuous);
  let rollDeg = evalKeyVal(t, keys, (k) => k.rollDeg ?? 0, false, continuous);
  let zoom = evalKeyVal(t, keys, (k) => k.zoom ?? 1, true, continuous);
  let focalZ = evalKeyVal(t, keys, (k) => k.focalZ ?? 0, false, continuous);

  for (let i = 0; i < nulls.length; i++) {
    const m = nulls[i];
    if (t <= m.start) continue;
    const easing = CURVES[m.curve ?? "expoOut"];
    const u = prog(t, m.start, m.end, easing);
    if (m.dx) x += m.dx * u;
    if (m.dy) y += m.dy * u;
    if (m.dz) z += m.dz * u;
    if (m.dpitch) pitchDeg += m.dpitch * u;
    if (m.dyaw) yawDeg += m.dyaw * u;
    if (m.droll) rollDeg += m.droll * u;
    if (m.dfocalZ) focalZ += m.dfocalZ * u;
    if (m.zoomFactor && m.zoomFactor !== 1) zoom *= logZoom(1, m.zoomFactor, u);
  }

  return { camX: x, camY: y, camZ: z, pitchDeg, yawDeg, rollDeg, zoom, focalZ };
};

export const useRackFocus = () => useContext(RackFocusContext);

type RackFocusStageProps = {
  keys: readonly Camera3DKey[];
  cameraNulls?: readonly CameraNullMove[];
  continuous?: boolean;
  dofStrength?: number;
  perspectivePx?: number;
  pivotOrigin?: readonly [number, number];
  beatKick?: number;
  floatAmp?: number;
  shakeEvents?: readonly number[];
  shakeAmp?: number;
  enableWhipBlur?: boolean;
  children: React.ReactNode;
};

/**
 * Pro After Effects Multi-Null 3D Camera Rig:
 * - Supports overlapping additive CameraNullMove waves so moves blend smoothly around arcs
 * - Per-keyframe curves + continuous Catmull-Rom spline option
 * - Thin-lens Circle-of-Confusion focus state, optical vignette/pivot, handheld float & impact shake
 * - Directional finite-difference motion blur synchronized with sub-frame shutter averaging
 */
export const RackFocusStage: React.FC<RackFocusStageProps> = ({
  keys,
  cameraNulls = [],
  continuous = false,
  dofStrength = 0.022,
  perspectivePx = 1400,
  pivotOrigin = [0.5, 0.5],
  beatKick = 0,
  floatAmp = 0,
  shakeEvents = [],
  shakeAmp = 0,
  enableWhipBlur = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sub = useContext(SubFrameContext);
  const t = (frame + sub) / fps;
  const tPrev = Math.max(0, (frame + sub - 1) / fps);

  const rig = evalCameraRigState(t, keys, cameraNulls, continuous);
  const rigPrev = evalCameraRigState(tPrev, keys, cameraNulls, continuous);

  const floatX = floatAmp > 0 ? Math.sin(t * 1.15) * floatAmp + Math.cos(t * 2.05) * floatAmp * 0.45 : 0;
  const floatY = floatAmp > 0 ? Math.cos(t * 0.92) * floatAmp * 0.8 + Math.sin(t * 1.85) * floatAmp * 0.35 : 0;
  const trauma = shakeAmp > 0 && shakeEvents.length > 0 ? hitPulse(t, shakeEvents, 9.5) * shakeAmp : 0;
  const shakeX = trauma > 0 ? Math.sin(t * 54) * trauma : 0;
  const shakeY = trauma > 0 ? Math.cos(t * 63 + 1.1) * trauma : 0;
  const shakeRoll = trauma > 0 ? Math.sin(t * 47 + 0.4) * (trauma * 0.08) : 0;

  const camX = rig.camX + floatX + shakeX;
  const camY = rig.camY + floatY + shakeY;
  const camZ = rig.camZ;
  const pitchDeg = rig.pitchDeg;
  const yawDeg = rig.yawDeg;
  const rollDeg = rig.rollDeg + shakeRoll;
  const zoom = rig.zoom * (1 + beatKick * 0.024);
  const focalZ = rig.focalZ;

  const vx = enableWhipBlur
    ? Math.min(20, Math.abs(rig.camX - rigPrev.camX) * 0.19 + Math.abs(rig.yawDeg - rigPrev.yawDeg) * 1.15)
    : 0;
  const vy = enableWhipBlur
    ? Math.min(20, Math.abs(rig.camY - rigPrev.camY) * 0.19 + Math.abs(rig.camZ - rigPrev.camZ) * 0.05 + Math.abs(rig.zoom - rigPrev.zoom) * 18)
    : 0;
  const hasBlur = vx > 0.7 || vy > 0.7;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const blurFilterId = `rack-cam-blur-${uid}-${frame}`;

  const state: RackFocusState = {
    focalZ,
    dofStrength,
    camX,
    camY,
    camZ,
    pitchDeg,
    yawDeg,
    rollDeg,
    zoom,
  };

  const originCss = `${(pivotOrigin[0] * 100).toFixed(1)}% ${(pivotOrigin[1] * 100).toFixed(1)}%`;

  return (
    <RackFocusContext.Provider value={state}>
      <AbsoluteFill style={{ overflow: "hidden", perspective: `${perspectivePx}px`, perspectiveOrigin: originCss }}>
        {hasBlur && (
          <svg width="0" height="0" style={{ position: "absolute" }}>
            <defs>
              <filter id={blurFilterId} x="-15%" y="-15%" width="130%" height="130%">
                <feGaussianBlur in="SourceGraphic" stdDeviation={`${vx.toFixed(2)},${vy.toFixed(2)}`} />
              </filter>
            </defs>
          </svg>
        )}
        <AbsoluteFill style={{ filter: hasBlur ? `url(#${blurFilterId})` : undefined, transformStyle: "preserve-3d" }}>
          <AbsoluteFill
            style={{
              transformOrigin: originCss,
              transformStyle: "preserve-3d",
              transform: [
                `scale(${zoom.toFixed(4)})`,
                `rotateZ(${(-rollDeg).toFixed(3)}deg)`,
                `rotateX(${(-pitchDeg).toFixed(3)}deg)`,
                `rotateY(${(-yawDeg).toFixed(3)}deg)`,
                `translate3d(${(-camX).toFixed(2)}px, ${(-camY).toFixed(2)}px, ${(-camZ).toFixed(2)}px)`,
              ].join(" "),
            }}
          >
            {children}
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
    </RackFocusContext.Provider>
  );
};

type DepthPlaneProps = {
  x?: number;
  y?: number;
  z?: number;
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  scale?: number;
  parallax?: number;
  useRealZ?: boolean;
  zIndex?: number;
  opacity?: number;
  blurOverride?: number;
  maxBlur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/**
 * Spatial depth plane placed in 3D Z-space inside RackFocusStage.
 * Automatically blurs out-of-focus planes via Circle-of-Confusion |z - focalZ|,
 * supports real 3D Z transforms (`useRealZ`), and shifts cleanly with parallax.
 */
export const DepthPlane: React.FC<DepthPlaneProps> = ({
  x = 0,
  y = 0,
  z = 0,
  rotX = 0,
  rotY = 0,
  rotZ = 0,
  scale = 1,
  parallax = 0.22,
  useRealZ = false,
  zIndex,
  opacity = 1,
  blurOverride,
  maxBlur = 16,
  style,
  children,
}) => {
  const ctx = useRackFocus();
  const dz = z - ctx.focalZ;
  const computedBlur = blurOverride !== undefined ? blurOverride : Math.min(maxBlur, Math.abs(dz) * ctx.dofStrength);
  const pxShift = useRealZ ? 0 : (z / 400) * ctx.camX * parallax;
  const pyShift = useRealZ ? 0 : (z / 400) * ctx.camY * parallax;
  const perspScale = useRealZ ? 1 : Math.max(0.28, 1 + z / 1500);
  const resolvedZ = zIndex ?? Math.round(z + 2000);

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        zIndex: resolvedZ,
        opacity,
        transformStyle: "preserve-3d",
        transform: [
          "translate(-50%, -50%)",
          `translate3d(${(x - pxShift).toFixed(2)}px, ${(y - pyShift).toFixed(2)}px, ${(useRealZ ? z : 0).toFixed(2)}px)`,
          `scale(${(scale * perspScale).toFixed(4)})`,
          rotX ? `rotateX(${rotX.toFixed(2)}deg)` : "",
          rotY ? `rotateY(${rotY.toFixed(2)}deg)` : "",
          rotZ ? `rotateZ(${rotZ.toFixed(2)}deg)` : "",
        ]
          .filter(Boolean)
          .join(" "),
        filter: computedBlur > 0.25 ? `blur(${computedBlur.toFixed(2)}px)` : undefined,
        pointerEvents: "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

type OpticalGlassPanelProps = {
  width: number;
  height?: number;
  radius?: number;
  dark?: boolean;
  tintHex?: string;
  accentHex?: string;
  sheenProgress?: number;
  blurPx?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
};

/**
 * Tactile zero-plugin After Effects frosted glass surface with 1px specular bevel rim,
 * chromatic ambient border reflection, and animated diagonal glare sweep.
 */
export const OpticalGlassPanel: React.FC<OpticalGlassPanelProps> = ({
  width,
  height,
  radius = 28,
  dark = true,
  tintHex,
  accentHex = "#4C82FF",
  sheenProgress = -1,
  blurPx = 22,
  children,
  style,
}) => {
  const baseBg =
    tintHex ??
    (dark ? "rgba(18, 24, 38, 0.56)" : "rgba(255, 255, 255, 0.72)");
  const borderTop = dark ? "rgba(255, 255, 255, 0.34)" : "rgba(255, 255, 255, 0.92)";
  const borderEdge = dark ? "rgba(255, 255, 255, 0.12)" : "rgba(15, 23, 42, 0.10)";
  const shadow = dark
    ? "0 32px 90px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.25)"
    : "0 28px 72px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.85)";

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        borderRadius: radius,
        background: baseBg,
        backdropFilter: `blur(${blurPx}px) saturate(145%)`,
        WebkitBackdropFilter: `blur(${blurPx}px) saturate(145%)`,
        border: `1px solid ${borderEdge}`,
        borderTopColor: borderTop,
        borderLeftColor: borderTop,
        boxShadow: shadow,
        overflow: "hidden",
        ...style,
      }}
    >
      {/* Subtle prismatic inner rim glow from hero accent */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          background: `radial-gradient(120% 80% at 12% 0%, ${accentHex}28 0%, transparent 55%)`,
          pointerEvents: "none",
        }}
      />

      {/* Specular diagonal glare sweep */}
      {sheenProgress >= 0 && sheenProgress <= 1 && (
        <div
          style={{
            position: "absolute",
            top: "-40%",
            left: `${(-45 + sheenProgress * 190).toFixed(1)}%`,
            width: "42%",
            height: "180%",
            transform: "rotate(24deg)",
            background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.28) 50%, transparent 100%)",
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative", zIndex: 2, width: "100%", height: "100%" }}>{children}</div>
    </div>
  );
};

type VelocityMotionBlurProps = {
  x: number;
  prevX: number;
  y?: number;
  prevY?: number;
  factor?: number;
  maxBlur?: number;
  id?: string;
  fullFrame?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/**
 * Deterministic finite-difference directional motion blur wrapper for fast moving elements
 * so both single preview stills and rendered video capture optical kinetic streak.
 */
export const VelocityMotionBlur: React.FC<VelocityMotionBlurProps> = ({
  x,
  prevX,
  y = 0,
  prevY = 0,
  factor = 0.24,
  maxBlur = 20,
  id = "vmb",
  fullFrame = false,
  style,
  children,
}) => {
  const bx = Math.min(maxBlur, Math.abs(x - prevX) * factor);
  const by = Math.min(maxBlur, Math.abs(y - prevY) * factor);
  const active = bx > 0.6 || by > 0.6;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const filterId = `${id}-${uid}-${Math.round(bx * 10)}-${Math.round(by * 10)}`;

  return (
    <div
      style={{
        position: "relative",
        ...(fullFrame ? { width: "100%", height: "100%" } : null),
        ...style,
        filter: active ? `url(#${filterId})` : undefined,
      }}
    >
      {active && (
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <defs>
            <filter id={filterId} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={`${bx.toFixed(2)},${by.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      )}
      {children}
    </div>
  );
};

type KineticIntegratedHeadlineProps = {
  lines: readonly { text: string; color?: string; italic?: boolean }[];
  start: number;
  fontSize?: number;
  fontFamily: string;
  italicFontFamily?: string;
  staggerSec?: number;
  skewDeg?: number;
  align?: "left" | "center" | "right";
  style?: React.CSSProperties;
};

/**
 * Speed-graph baseline-masked typography designed to live IN/BEHIND scene objects
 * rather than floating in a detached top banner.
 */
export const KineticIntegratedHeadline: React.FC<KineticIntegratedHeadlineProps> = ({
  lines,
  start,
  fontSize = 112,
  fontFamily,
  italicFontFamily,
  staggerSec = 0.08,
  skewDeg = 3,
  align = "left",
  style,
}) => {
  const t = useTimelineSec();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start",
        textAlign: align,
        ...style,
      }}
    >
      {lines.map((ln, idx) => {
        const u = prog(t, start + idx * staggerSec, start + idx * staggerSec + 0.42, EASE_SNAP);
        const yPct = (1 - u) * 112;
        const sk = (1 - clamp01(u * 1.15)) * skewDeg;
        return (
          <div key={idx} style={{ overflow: "hidden", lineHeight: 0.94, paddingBottom: 6 }}>
            <div
              style={{
                fontFamily: ln.italic && italicFontFamily ? italicFontFamily : fontFamily,
                fontStyle: ln.italic ? "italic" : "normal",
                fontSize,
                fontWeight: ln.italic ? 500 : 800,
                letterSpacing: "-0.04em",
                color: ln.color ?? "#FFFFFF",
                transform: `translateY(${yPct.toFixed(2)}%) skewY(${sk.toFixed(2)}deg)`,
                opacity: clamp01(u * 2.2),
                whiteSpace: "nowrap",
              }}
            >
              {ln.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};

type CinemaPostGradeProps = {
  dark?: boolean;
  flareIntensity?: number;
  flareXFrac?: number;
  flareYFrac?: number;
  flareHex?: string;
  grainOpacity?: number;
};

/**
 * After Effects finishing pass: animated anamorphic optical streak + highlight halation
 * + vignette + subtle per-frame cinema grain (zero plastic vector flatness).
 */
export const CinemaPostGrade: React.FC<CinemaPostGradeProps> = ({
  dark = true,
  flareIntensity = 0,
  flareXFrac = 0.5,
  flareYFrac = 0.48,
  flareHex = "#6EA8FF",
  grainOpacity = 0.032,
}) => {
  const frame = useCurrentFrame();
  const seed = (frame % 24) + 1;
  const fAlpha = clamp01(flareIntensity);
  const cx = `${(flareXFrac * 100).toFixed(1)}%`;
  const cy = `${(flareYFrac * 100).toFixed(1)}%`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 90 }}>
      {/* Keyed Anamorphic Streak + Bloom (only illuminated when driven by impact/transition peaks) */}
      {fAlpha > 0.01 && (
        <AbsoluteFill style={{ mixBlendMode: "screen", opacity: fAlpha }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(48% 22% at ${cx} ${cy}, #FFFFFFAA 0%, ${flareHex}66 28%, transparent 72%)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `calc(${cy} - 7px)`,
              height: 14,
              background: `linear-gradient(90deg, transparent 0%, ${flareHex}AA 30%, #FFFFFFEE 50%, ${flareHex}AA 70%, transparent 100%)`,
              filter: "blur(6px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: "6%",
              right: "6%",
              top: `calc(${cy} - 1.5px)`,
              height: 3,
              background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.92) 50%, transparent 100%)",
            }}
          />
        </AbsoluteFill>
      )}

      {/* Soft optical corner falloff vignette */}
      <AbsoluteFill
        style={{
          background: dark
            ? "radial-gradient(88% 72% at 50% 48%, transparent 56%, rgba(0, 0, 0, 0.36) 100%)"
            : "radial-gradient(92% 76% at 50% 48%, transparent 68%, rgba(16, 18, 28, 0.045) 100%)",
        }}
      />

      {/* Fine dynamic 35mm cinema noise overlay (tiled 240px swatch for fast Chromium rendering) */}
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: grainOpacity, mixBlendMode: dark ? "screen" : "multiply" }}>
        <defs>
          <filter id={`vfx-grain-${seed}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed={seed} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <pattern id={`vfx-grain-pat-${seed}`} width="240" height="240" patternUnits="userSpaceOnUse">
            <rect width="240" height="240" filter={`url(#vfx-grain-${seed})`} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#vfx-grain-pat-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
