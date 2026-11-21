import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_IN, EASE_OUT, MONO_FONT, SANS_FONT, prog, rand } from "../lib/motion";

/** Plays headless Blender shaded PNG sequences (`public/frames-shaded/0001.png..`) deterministically. */
export const BlenderFrameSequence: React.FC<{
  folder?: string;
  startFrame?: number;
  totalFrames: number;
  padDigits?: number;
  ext?: "png" | "jpg" | "webp";
  offsetFrames?: number;
  style?: React.CSSProperties;
}> = ({
  folder = "frames-shaded",
  startFrame = 1,
  totalFrames,
  padDigits = 4,
  ext = "png",
  offsetFrames = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, Math.min(totalFrames - 1, frame - offsetFrames));
  const num = String(startFrame + local).padStart(padDigits, "0");
  return (
    <Img
      src={staticFile(`${folder}/${num}.${ext}`)}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        ...style,
      }}
    />
  );
};

/**
 * Per-scene clamped Blender RGBA sequence layer: holds a shot's start/end 3D frame
 * during overlapping scene transitions so outgoing and incoming 3D props can scale,
 * glide, tilt, and be masked smoothly without 1-frame hard cuts.
 */
export const ClampedBlenderFrame: React.FC<{
  minFrame: number;
  maxFrame: number;
  folder?: string;
  padDigits?: number;
  ext?: "png" | "jpg" | "webp";
  style?: React.CSSProperties;
}> = ({
  minFrame,
  maxFrame,
  folder = "frames-shaded",
  padDigits = 4,
  ext = "png",
  style,
}) => {
  const frame = useCurrentFrame();
  const clamped = Math.max(minFrame, Math.min(maxFrame, frame + 1));
  const num = String(clamped).padStart(padDigits, "0");
  return (
    <Img
      src={staticFile(`${folder}/${num}.${ext}`)}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
};

/**
 * Quiet minimal technical spec callout (HALDEN style) drawn cleanly over footage
 * without touching or retiming underlying video clips.
 */
export const NonDestructiveSpecCallout: React.FC<{
  x: number;
  y: number;
  label: string;
  direction?: "up" | "down";
  lineLength?: number;
  start: number;
  end: number;
  accentColor?: string;
  textColor?: string;
  lineColor?: string;
}> = ({
  x,
  y,
  label,
  direction = "up",
  lineLength = 74,
  start,
  end,
  accentColor = "#14B8A6",
  textColor = "#334155",
  lineColor = "rgba(100, 116, 139, 0.72)",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const lineDraw = prog(t, start, start + 0.3, EASE_OUT);
  const textIn = prog(t, start + 0.24, start + 0.46, EASE_OUT);
  const fadeOut = 1 - prog(t, end - 0.24, end, EASE_OUT);
  const alpha = Math.max(0, Math.min(1, fadeOut));
  if (t < start - 0.04 || alpha <= 0.005) return null;

  const isUp = direction === "up";
  const tipY = isUp ? -lineLength : lineLength;
  const labelY = isUp ? tipY - 34 : tipY + 10;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: alpha,
        pointerEvents: "none",
      }}
    >
      <svg
        width={12}
        height={lineLength + 16}
        viewBox={`-6 ${isUp ? -lineLength - 8 : -8} 12 ${lineLength + 16}`}
        style={{ position: "absolute", left: -6, top: isUp ? -lineLength - 8 : -8, overflow: "visible" }}
      >
        <circle cx={0} cy={0} r={2.5} fill={accentColor} opacity={lineDraw} />
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={tipY * lineDraw}
          stroke={lineColor}
          strokeWidth={1.25}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: -12,
          top: labelY,
          opacity: textIn,
          transform: `translateY(${((1 - textIn) * (isUp ? 6 : -6)).toFixed(1)}px)`,
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: 15,
            fontWeight: 500,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: textColor,
          }}
        >
          {label}
        </div>
        <div
          style={{
            width: 24,
            height: 2,
            marginTop: 5,
            backgroundColor: accentColor,
            opacity: 0.9,
          }}
        />
      </div>
    </div>
  );
};

/**
 * Clean commercial word-by-word slide-up typography (Rourke Tip 9):
 * zero rubbery bounce, zero letter fade-in; every word rises crisply into its mask.
 */
export const CleanWordSlideUp: React.FC<{
  text: string;
  start: number;
  stagger?: number;
  dur?: number;
  style?: React.CSSProperties;
  accentWords?: Record<string, string>;
}> = ({ text, start, stagger = 0.075, dur = 0.42, style, accentWords }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const words = text.split(" ");

  return (
    <span style={{ display: "inline-flex", flexWrap: "wrap", columnGap: "0.28em", ...style }}>
      {words.map((word, idx) => {
        const p = prog(t, start + idx * stagger, start + idx * stagger + dur, EASE_OUT);
        const clean = word.replace(/[.,!?;:]/g, "");
        const color = accentWords?.[clean];
        return (
          <span key={`${idx}-${word}`} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom" }}>
            <span
              style={{
                display: "inline-block",
                color,
                transform: `translateY(${((1 - p) * 108).toFixed(2)}%)`,
              }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </span>
  );
};

/**
 * Handmade Vox paper-cutout wrapper:
 * hand-placed landing overshoot + subtle 12fps stop-motion micro-wobble over smooth 30fps camera moves.
 */
export const PaperCutout: React.FC<{
  children: React.ReactNode;
  start: number;
  seed?: number;
  baseRotateDeg?: number;
  fromOffset?: [number, number];
  jitterFps?: number;
  tape?: boolean;
  style?: React.CSSProperties;
}> = ({
  children,
  start,
  seed = 1,
  baseRotateDeg = -1.2,
  fromOffset = [0, 48],
  jitterFps = 12,
  tape = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const p = prog(t, start, start + 0.34, EASE_OUT);
  const overshoot = p < 1 ? Math.sin(p * Math.PI) * 0.045 : 0;
  const step = Math.floor((frame * jitterFps) / Math.max(1, fps));
  const jx = (rand(step * 17 + seed * 31) - 0.5) * 3.0;
  const jy = (rand(step * 23 + seed * 47) - 0.5) * 3.0;
  const jr = (rand(step * 29 + seed * 53) - 0.5) * 0.9;

  const tx = fromOffset[0] * (1 - p) + jx;
  const ty = fromOffset[1] * (1 - p) + jy;
  const rot = baseRotateDeg + (1 - p) * 4.5 + jr;

  if (t < start - 0.02) return null;

  return (
    <div
      style={{
        position: "relative",
        transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${(0.94 + 0.06 * p + overshoot).toFixed(3)})`,
        filter: "drop-shadow(0px 10px 18px rgba(18, 15, 10, 0.28))",
        ...style,
      }}
    >
      {tape && (
        <div
          style={{
            position: "absolute",
            top: -12,
            left: "50%",
            width: 74,
            height: 20,
            marginLeft: -37,
            backgroundColor: "rgba(232, 223, 197, 0.80)",
            transform: "rotate(-3deg)",
            zIndex: 5,
            boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
          }}
        />
      )}
      {children}
    </div>
  );
};

/** Hand-drawn wobbling red marker circle (Vox editorial callout) stepped cleanly at 12fps. */
export const HandDrawnCircle: React.FC<{
  width?: number;
  height?: number;
  start: number;
  color?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}> = ({ width = 220, height = 110, start, color = "#C92A2A", strokeWidth = 6, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const drawP = prog(t, start, start + 0.42, EASE_OUT);
  if (drawP <= 0.005) return null;

  const variant = Math.floor((frame * 12) / Math.max(1, fps)) % 3;
  const paths = [
    `M ${width * 0.16} ${height * 0.24} C ${width * 0.46} ${height * 0.02}, ${width * 0.96} ${height * 0.12}, ${width * 0.92} ${height * 0.56} C ${width * 0.88} ${height * 0.96}, ${width * 0.14} ${height * 0.98}, ${width * 0.08} ${height * 0.54} C ${width * 0.04} ${height * 0.24}, ${width * 0.34} ${height * 0.09}, ${width * 0.58} ${height * 0.14}`,
    `M ${width * 0.14} ${height * 0.26} C ${width * 0.48} ${height * 0.04}, ${width * 0.95} ${height * 0.14}, ${width * 0.91} ${height * 0.58} C ${width * 0.86} ${height * 0.95}, ${width * 0.16} ${height * 0.96}, ${width * 0.09} ${height * 0.52} C ${width * 0.05} ${height * 0.26}, ${width * 0.36} ${height * 0.11}, ${width * 0.60} ${height * 0.15}`,
    `M ${width * 0.17} ${height * 0.22} C ${width * 0.44} ${height * 0.03}, ${width * 0.94} ${height * 0.15}, ${width * 0.93} ${height * 0.55} C ${width * 0.89} ${height * 0.94}, ${width * 0.12} ${height * 0.97}, ${width * 0.07} ${height * 0.55} C ${width * 0.05} ${height * 0.22}, ${width * 0.32} ${height * 0.08}, ${width * 0.56} ${height * 0.13}`,
  ];
  const approxLen = (width + height) * 2.4;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible", pointerEvents: "none", ...style }}>
      <path
        d={paths[variant]}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={approxLen}
        strokeDashoffset={approxLen * (1 - drawP)}
      />
    </svg>
  );
};

/**
 * Multi-property spring word reveal with blur-to-focus settle and animated accent underline
 * (adapted from j03DsSVIjDQ / haidrrrry). Never animates opacity alone.
 */
export const SpringWordBlurReveal: React.FC<{
  text: string;
  startSec?: number;
  staggerFrames?: number;
  highlightWord?: string;
  highlightColor?: string;
  underlineColor?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  startSec = 0,
  staggerFrames = 3,
  highlightWord,
  highlightColor = "#4C82FF",
  underlineColor,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const delayF = Math.round(startSec * fps);

  return (
    <span style={{ display: "inline-flex", flexWrap: "wrap", columnGap: "0.28em", ...style }}>
      {text.split(" ").map((word, idx) => {
        const localF = frame - delayF - idx * staggerFrames;
        const p = spring({ frame: localF, fps, config: { damping: 14, stiffness: 165, mass: 0.6 } });
        const clean = word.replace(/[.,!?;:]/g, "");
        const isHero = highlightWord !== undefined && clean === highlightWord;
        const blurPx = interpolate(p, [0, 1], [10, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const yPx = interpolate(p, [0, 1], [34, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const sc = interpolate(p, [0, 1], [0.92, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const lineP = isHero && underlineColor ? prog(localF / fps, 0.14, 0.42, EASE_OUT) : 0;

        return (
          <span
            key={`${idx}-${word}`}
            style={{
              position: "relative",
              display: "inline-block",
              opacity: p,
              color: isHero ? highlightColor : undefined,
              filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
              transform: `translateY(${yPx.toFixed(1)}px) scale(${sc.toFixed(3)})`,
            }}
          >
            {word}
            {isHero && underlineColor && (
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: -6,
                  height: 5,
                  borderRadius: 99,
                  backgroundColor: underlineColor,
                  transformOrigin: "left center",
                  transform: `scaleX(${lineP.toFixed(3)})`,
                }}
              />
            )}
          </span>
        );
      })}
    </span>
  );
};

/**
 * Dual-layer kinetic liquid slosh wave wipe (0iWk1q_8Cq4 style):
 * sweeps an energized glossy fluid curtain upward or cleanly recedes after a transition.
 */
export const KineticLiquidWipe: React.FC<{
  startSec: number;
  durSec?: number;
  direction?: "up" | "down" | "splashHold";
  frontColor?: string;
  backColor?: string;
}> = ({
  startSec,
  durSec = 0.72,
  direction = "up",
  frontColor = "#2563EB",
  backColor = "#7CC4FF",
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  if (t < startSec || t > startSec + durSec + 0.05) return null;

  const p = prog(t, startSec, startSec + durSec, EASE_OUT);
  const baseY =
    direction === "up"
      ? height * (1.08 - p * 2.2)
      : direction === "down"
      ? height * (-1.1 + p * 2.2)
      : height * (1.05 - Math.sin(p * Math.PI) * 0.78);

  const buildWavePath = (yOff: number, phaseShift: number, amp: number) => {
    const pts: string[] = [`M -40 ${height + 160}`, `L -40 ${baseY + yOff}`];
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const px = -40 + ((width + 80) * i) / steps;
      const py = baseY + yOff + Math.sin(i * 0.85 + t * 14 + phaseShift) * amp + Math.cos(i * 1.4 - t * 9) * (amp * 0.45);
      pts.push(`L ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    pts.push(`L ${width + 40} ${height + 160}`, "Z");
    return pts.join(" ");
  };

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 28 }}>
      <path d={buildWavePath(-34, 1.3, 46)} fill={backColor} opacity={0.85} />
      <path d={buildWavePath(0, 0.0, 38)} fill={frontColor} />
    </svg>
  );
};

/** Concentric tapered speed-swirl arcs + radiating droplet burst around hero subject (0iWk1q_8Cq4 style). */
export const RadialSwirlBurst: React.FC<{
  startSec: number;
  durSec?: number;
  cx?: number;
  cy?: number;
  radius?: number;
  primaryColor?: string;
  secondaryColor?: string;
}> = ({
  startSec,
  durSec = 1.6,
  cx,
  cy,
  radius = 340,
  primaryColor = "#4C82FF",
  secondaryColor = "#86EFAC",
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  if (t < startSec || t > startSec + durSec) return null;

  const p = prog(t, startSec, startSec + durSec, EASE_OUT);
  const fadeOut = 1 - prog(t, startSec + durSec - 0.28, startSec + durSec, EASE_IN);
  const x0 = cx ?? width / 2;
  const y0 = cy ?? height / 2;
  const spin = t * 240;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: fadeOut, zIndex: 18 }}
    >
      <g transform={`translate(${x0}, ${y0}) rotate(${spin.toFixed(1)})`}>
        {Array.from({ length: 10 }).map((_, i) => {
          const ringR = radius * (0.62 + (i % 4) * 0.22) * (0.75 + 0.35 * p);
          const ang = (i * 36 * Math.PI) / 180;
          const span = 0.65 + (i % 3) * 0.25;
          const sx = Math.cos(ang) * ringR;
          const sy = Math.sin(ang) * ringR;
          const ex = Math.cos(ang + span) * ringR;
          const ey = Math.sin(ang + span) * ringR;
          return (
            <path
              key={i}
              d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${ringR.toFixed(1)} ${ringR.toFixed(1)} 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`}
              fill="none"
              stroke={i % 2 === 0 ? primaryColor : secondaryColor}
              strokeWidth={i % 3 === 0 ? 12 : 7}
              strokeLinecap="round"
              opacity={0.72 - (i % 3) * 0.16}
            />
          );
        })}
        {Array.from({ length: 14 }).map((_, j) => {
          const ang = (j * (360 / 14) * Math.PI) / 180;
          const dist = radius * (0.55 + p * (0.75 + (j % 3) * 0.25));
          const px = Math.cos(ang) * dist;
          const py = Math.sin(ang) * dist;
          const r = Math.max(1.5, (1 - p * 0.7) * (7 + (j % 3) * 3));
          return <circle key={`d-${j}`} cx={px.toFixed(1)} cy={py.toFixed(1)} r={r.toFixed(1)} fill={j % 2 === 0 ? secondaryColor : "#FFFFFF"} />;
        })}
      </g>
    </svg>
  );
};

/** Interactive prompt/search input pill typing character-by-character with blinking cursor & progress bar (j03DsSVIjDQ style). */
export const PromptTypingCard: React.FC<{
  promptText: string;
  startSec: number;
  typeDurSec?: number;
  progressStartSec?: number;
  progressDurSec?: number;
  accentColor?: string;
  statusLabel?: string;
  style?: React.CSSProperties;
}> = ({
  promptText,
  startSec,
  typeDurSec = 1.4,
  progressStartSec,
  progressDurSec = 1.1,
  accentColor = "#4C82FF",
  statusLabel = "Rendering 3D motion",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const enter = spring({ frame: frame - Math.round(startSec * fps), fps, config: { damping: 16, stiffness: 150, mass: 0.75 } });
  const typedCount = Math.min(promptText.length, Math.max(0, Math.floor(((t - startSec) / Math.max(0.1, typeDurSec)) * promptText.length)));
  const cursorVisible = Math.floor(frame / 12) % 2 === 0;
  const pStart = progressStartSec ?? startSec + typeDurSec + 0.12;
  const pct = prog(t, pStart, pStart + progressDurSec, EASE_OUT) * 100;

  return (
    <div
      style={{
        opacity: enter,
        transform: `translateY(${((1 - enter) * 24).toFixed(1)}px) scale(${(0.95 + enter * 0.05).toFixed(3)})`,
        backgroundColor: "rgba(255, 255, 255, 0.96)",
        borderRadius: 22,
        padding: "20px 24px",
        boxShadow: "0 24px 60px rgba(10, 15, 28, 0.16)",
        border: "1px solid rgba(15, 23, 42, 0.08)",
        ...style,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div style={{ fontFamily: SANS_FONT, fontSize: 24, fontWeight: 500, color: "#0F172A", lineHeight: 1.35 }}>
          {promptText.slice(0, typedCount)}
          <span
            style={{
              display: "inline-block",
              width: 10,
              height: 24,
              marginLeft: 4,
              verticalAlign: "middle",
              backgroundColor: accentColor,
              opacity: cursorVisible ? 1 : 0.15,
            }}
          />
        </div>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: "50%",
            backgroundColor: pct > 0.5 ? accentColor : "#E2E8F0",
            color: pct > 0.5 ? "#FFFFFF" : "#475569",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: MONO_FONT,
            fontSize: 20,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          ^
        </div>
      </div>

      {t >= pStart && (
        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO_FONT, fontSize: 13, color: "#64748B", marginBottom: 6 }}>
            <span>{pct >= 99.5 ? "Ready" : statusLabel}</span>
            <span>{Math.round(pct)}%</span>
          </div>
          <div style={{ height: 5, borderRadius: 99, backgroundColor: "#E2E8F0", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${pct.toFixed(1)}%`, backgroundColor: accentColor, borderRadius: 99 }} />
          </div>
        </div>
      )}
    </div>
  );
};

/** 7-frame directional whip-pan wrapper with calibrated motion blur for high-speed scene swaps. */
export const WhipMotionBlur: React.FC<{
  durationFrames: number;
  startSec?: number;
  first?: boolean;
  last?: boolean;
  children: React.ReactNode;
}> = ({ durationFrames, startSec = 0, first = false, last = false, children }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const localF = frame - Math.round(startSec * fps);
  const inX = first ? 0 : (1 - prog(localF, 0, 8, EASE_OUT)) * (width * 0.95);
  const outX = last ? 0 : -prog(localF, Math.max(0, durationFrames - 8), durationFrames, EASE_IN) * (width * 0.95);
  const blurIn = first ? 0 : interpolate(localF, [0, 8], [10, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blurOut = last ? 0 : interpolate(localF, [Math.max(0, durationFrames - 8), durationFrames], [0, 10], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blur = Math.max(blurIn, blurOut);

  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${(inX + outX).toFixed(1)}px)`,
        filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Slow-drifting radial glow background mesh + thin subtle topographic wave strokes (never a flat solid void). */
export const BgMesh: React.FC<{
  baseColor?: string;
  primaryGlow?: string;
  accentGlow?: string;
  waveStroke?: string;
}> = ({
  baseColor = "#05070B",
  primaryGlow = "rgba(76, 130, 255, 0.20)",
  accentGlow = "rgba(134, 239, 172, 0.14)",
  waveStroke = "rgba(255, 255, 255, 0.05)",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const d1 = Math.sin(frame / 52) * 55;
  const d2 = Math.cos(frame / 68) * 45;

  return (
    <AbsoluteFill style={{ backgroundColor: baseColor, overflow: "hidden", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          width: width * 0.85,
          height: width * 0.85,
          borderRadius: "50%",
          top: -width * 0.25 + d2,
          left: -width * 0.15 + d1,
          background: `radial-gradient(circle, ${primaryGlow}, transparent 64%)`,
          filter: "blur(55px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: width * 0.72,
          height: width * 0.72,
          borderRadius: "50%",
          bottom: -width * 0.22 - d1,
          right: -width * 0.12 - d2,
          background: `radial-gradient(circle, ${accentGlow}, transparent 66%)`,
          filter: "blur(68px)",
        }}
      />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
        <path
          d={`M -40 ${(height * 0.22 + d1 * 0.3).toFixed(1)} Q ${(width * 0.35).toFixed(1)} ${(height * 0.14 - d2 * 0.4).toFixed(1)} ${(width * 0.68).toFixed(1)} ${(height * 0.24 + d2 * 0.3).toFixed(1)} T ${width + 40} ${(height * 0.19).toFixed(1)}`}
          fill="none"
          stroke={waveStroke}
          strokeWidth={1.6}
        />
        <path
          d={`M -40 ${(height * 0.80 - d2 * 0.3).toFixed(1)} Q ${(width * 0.30).toFixed(1)} ${(height * 0.74 + d1 * 0.4).toFixed(1)} ${(width * 0.65).toFixed(1)} ${(height * 0.84 - d1 * 0.2).toFixed(1)} T ${width + 40} ${(height * 0.77).toFixed(1)}`}
          fill="none"
          stroke={waveStroke}
          strokeWidth={1.6}
        />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Object-carried circular/pill flood wipe (Barty-Bart explainer-high-energy style):
 * an anchor shape expands radially to fill the whole frame in the next background color.
 */
export const ObjectFloodWipe: React.FC<{
  startSec: number;
  durSec?: number;
  originX?: number;
  originY?: number;
  color: string;
  children?: React.ReactNode;
}> = ({ startSec, durSec = 0.42, originX = 540, originY = 960, color, children }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  if (t < startSec) return null;

  const p = prog(t, startSec, startSec + durSec, EASE_OUT);
  const maxR = Math.hypot(Math.max(originX, width - originX), Math.max(originY, height - originY)) * 1.06;
  const r = p * maxR;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: color,
        clipPath: p >= 0.995 ? undefined : `circle(${r.toFixed(1)}px at ${originX}px ${originY}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Unified editorial vector card matching either crisp ink-outlined print cards (`editorial`)
 * or bright studio frosted glass panes (`glass`), zero muddy neon glow halos.
 */
export const EditorialCard: React.FC<{
  variant?: "editorial" | "glass";
  bgColor?: string;
  inkColor?: string;
  borderRadius?: number;
  padding?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  variant = "editorial",
  bgColor = "#FFFFFF",
  inkColor = "#0B0B10",
  borderRadius = 24,
  padding = "28px 30px",
  style,
  children,
}) => (
  <div
    style={{
      backgroundColor: bgColor,
      border: variant === "editorial" ? `2.5px solid ${inkColor}` : "1px solid rgba(17, 17, 20, 0.10)",
      borderRadius,
      padding,
      boxShadow:
        variant === "editorial"
          ? `6px 6px 0 ${inkColor}`
          : "0 14px 34px -8px rgba(17, 17, 20, 0.12)",
      backdropFilter: variant === "glass" ? "blur(12px)" : undefined,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Clean geometric halftone dot matrix or diagonal graphic marker for editorial rhythm. */
export const HalftoneGridAccent: React.FC<{
  rows?: number;
  cols?: number;
  gap?: number;
  dotSize?: number;
  color?: string;
  opacity?: number;
  style?: React.CSSProperties;
}> = ({
  rows = 3,
  cols = 5,
  gap = 18,
  dotSize = 6,
  color = "#0B0B10",
  opacity = 0.22,
  style,
}) => {
  const w = (cols - 1) * gap + dotSize;
  const h = (rows - 1) * gap + dotSize;
  const dots: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dots.push(
        <circle
          key={`${r}-${c}`}
          cx={dotSize / 2 + c * gap}
          cy={dotSize / 2 + r * gap}
          r={dotSize / 2}
          fill={color}
        />,
      );
    }
  }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ opacity, pointerEvents: "none", ...style }}>
      {dots}
    </svg>
  );
};
