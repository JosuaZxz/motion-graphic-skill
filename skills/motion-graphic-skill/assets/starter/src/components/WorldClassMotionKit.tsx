import React, { useId, useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Easing } from "remotion";
import {
  EASE_IO,
  EASE_OUT,
  MONO_FONT,
  SANS_FONT,
  SHADOW_ELEVATED,
  SHADOW_FLOATING,
  SPACE_GROTESK_FONT,
  clamp01,
  mixOklchHex,
  prog,
} from "../lib/motion";
import { useTimelineSec } from "./VfxCompositor";

const EASE_SILK = Easing.bezier(0.42, 0.0, 0.12, 1.0);
const EASE_POP = Easing.bezier(0.16, 1.24, 0.32, 1.0);

/* =========================================================================
 * 1. FlutedHeroFlower
 * Sculpted radial 3D-shaded fluted torus flower + glossy specular core sphere.
 * Inspired by bold editorial showreel openers (ChatGPT Astra / BUCK / Tactile 3D).
 * ========================================================================= */
type FlutedHeroFlowerProps = {
  size?: number;
  petalCount?: number;
  rotDeg?: number;
  bloom?: number; // 0..1 expansion
  petalOuterHex?: string;
  petalInnerHex?: string;
  coreTopHex?: string;
  coreBottomHex?: string;
  style?: React.CSSProperties;
};

export const FlutedHeroFlower: React.FC<FlutedHeroFlowerProps> = ({
  size = 420,
  petalCount = 24,
  rotDeg = 0,
  bloom = 1,
  petalOuterHex = "#3E38C8",
  petalInnerHex = "#C6C2FA",
  coreTopHex = "#FF7844",
  coreBottomHex = "#C82800",
  style,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const b = clamp01(bloom);
  const petals = useMemo(() => {
    return Array.from({ length: petalCount }, (_, i) => ({
      i,
      angle: (i / petalCount) * 360,
    }));
  }, [petalCount]);

  return (
    <div
      style={{
        width: size,
        height: size,
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="-220 -220 440 440"
        style={{
          overflow: "visible",
          transform: `rotate(${rotDeg.toFixed(2)}deg) scale(${(0.35 + 0.65 * b).toFixed(4)})`,
        }}
      >
        <defs>
          <linearGradient id={`fluted-p-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={petalOuterHex} />
            <stop offset="48%" stopColor={mixOklchHex(petalOuterHex, petalInnerHex, 0.55)} />
            <stop offset="86%" stopColor={petalInnerHex} />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
          <radialGradient id={`fluted-c-${uid}`} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FFD2B8" />
            <stop offset="28%" stopColor={coreTopHex} />
            <stop offset="78%" stopColor={coreBottomHex} />
            <stop offset="100%" stopColor="#7A1300" />
          </radialGradient>
          <radialGradient id={`fluted-ao-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="56%" stopColor="rgba(16, 14, 42, 0.34)" />
            <stop offset="100%" stopColor="rgba(16, 14, 42, 0)" />
          </radialGradient>
          <filter id={`fluted-drop-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="18" stdDeviation="20" floodColor="rgba(22, 18, 52, 0.22)" />
          </filter>
        </defs>

        <g filter={`url(#fluted-drop-${uid})`}>
          {petals.map(({ i, angle }) => {
            const wave = 1 + 0.045 * Math.sin(i * 1.7 + b * 2.2);
            const ry = 82 * b * wave;
            const cy = -104 * b;
            return (
              <ellipse
                key={i}
                cx={0}
                cy={cy}
                rx={27}
                ry={Math.max(10, ry)}
                fill={`url(#fluted-p-${uid})`}
                transform={`rotate(${angle.toFixed(2)})`}
                opacity={0.96}
              />
            );
          })}
          {/* Soft ambient occlusion ring separating petals from glossy core */}
          <circle cx={0} cy={0} r={96 * b} fill={`url(#fluted-ao-${uid})`} />
          {/* Glossy specular core sphere */}
          <circle cx={0} cy={0} r={66 * b} fill={`url(#fluted-c-${uid})`} />
          <ellipse
            cx={-20 * b}
            cy={-22 * b}
            rx={18 * b}
            ry={10 * b}
            fill="rgba(255,255,255,0.52)"
            transform="rotate(-32)"
          />
        </g>
      </svg>
    </div>
  );
};

/* =========================================================================
 * 2. ChromaticFlashText
 * Micro RGB chromatic fringe split + optional animated editorial brackets +
 * soft bloom halation + thick block-caret sweep reveal.
 * ========================================================================= */
type ChromaticFlashTextProps = {
  text: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: number;
  color?: string;
  rgbSplitPx?: number;
  glowHex?: string;
  glowStrength?: number; // 0..1
  brackets?: boolean;
  bracketProgress?: number; // 0..1
  caretSweep?: number; // 0..1 moving block caret unmasking text
  style?: React.CSSProperties;
};

export const ChromaticFlashText: React.FC<ChromaticFlashTextProps> = ({
  text,
  fontSize = 112,
  fontFamily = SPACE_GROTESK_FONT,
  fontWeight = 800,
  color = "#FFFFFF",
  rgbSplitPx = 0,
  glowHex = "#FFFFFF",
  glowStrength = 0,
  brackets = false,
  bracketProgress = 1,
  caretSweep,
  style,
}) => {
  const split = Math.max(0, rgbSplitPx);
  const bp = clamp01(bracketProgress);
  const hasCaret = caretSweep !== undefined;
  const cu = clamp01(caretSweep ?? 1);

  const textStyle: React.CSSProperties = {
    fontFamily,
    fontWeight,
    fontSize,
    lineHeight: 1.0,
    letterSpacing: "-0.035em",
    whiteSpace: "nowrap",
    margin: 0,
    padding: 0,
  };

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        padding: brackets ? "6px 26px" : 0,
        ...style,
      }}
    >
      {/* Left/Right animated snap brackets */}
      {brackets && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 4,
              bottom: 4,
              width: 16,
              borderLeft: `4px solid ${color}`,
              borderTop: `4px solid ${color}`,
              borderBottom: `4px solid ${color}`,
              borderRadius: "6px 0 0 6px",
              opacity: bp,
              transform: `translate3d(${((1 - bp) * -28).toFixed(1)}px, 0, 0)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              right: 0,
              top: 4,
              bottom: 4,
              width: 16,
              borderRight: `4px solid ${color}`,
              borderTop: `4px solid ${color}`,
              borderBottom: `4px solid ${color}`,
              borderRadius: "0 6px 6px 0",
              opacity: bp,
              transform: `translate3d(${((1 - bp) * 28).toFixed(1)}px, 0, 0)`,
            }}
          />
        </>
      )}

      <div
        style={{
          position: "relative",
          clipPath: hasCaret ? `inset(-18% ${((1 - cu) * 100).toFixed(2)}% -18% 0%)` : undefined,
        }}
      >
        {split > 0.35 && (
          <>
            <span
              aria-hidden
              style={{
                ...textStyle,
                position: "absolute",
                left: -split,
                top: 0,
                color: "#FF2A5F",
                opacity: 0.72,
                mixBlendMode: "screen",
              }}
            >
              {text}
            </span>
            <span
              aria-hidden
              style={{
                ...textStyle,
                position: "absolute",
                left: split,
                top: 0,
                color: "#1CE7FF",
                opacity: 0.72,
                mixBlendMode: "screen",
              }}
            >
              {text}
            </span>
          </>
        )}
        <span
          style={{
            ...textStyle,
            position: "relative",
            color,
            textShadow:
              glowStrength > 0.01
                ? `0 0 ${(22 * glowStrength).toFixed(1)}px ${glowHex}CC, 0 0 ${(52 * glowStrength).toFixed(1)}px ${glowHex}66`
                : undefined,
          }}
        >
          {text}
        </span>
      </div>

      {/* Block caret sweeping cleanly across letters */}
      {hasCaret && cu > 0.01 && cu < 0.995 && (
        <div
          style={{
            position: "absolute",
            left: `${(cu * 100).toFixed(2)}%`,
            top: "-8%",
            bottom: "-8%",
            width: Math.max(8, Math.round(fontSize * 0.14)),
            borderRadius: 4,
            backgroundColor: color,
            boxShadow: `0 0 26px ${color}AA`,
            transform: "translateX(-50%)",
          }}
        />
      )}
    </div>
  );
};

/* =========================================================================
 * 3. ExtrudedElasticWord
 * Per-letter elastic squash-stretch bounce + crisp chromatic 3D shadow extrusion.
 * ========================================================================= */
type ExtrudedElasticWordProps = {
  word: string;
  startSec: number;
  t?: number;
  fontSize?: number;
  color?: string;
  extrudeHex?: string;
  extrudePx?: number;
  staggerSec?: number;
  style?: React.CSSProperties;
};

export const ExtrudedElasticWord: React.FC<ExtrudedElasticWordProps> = ({
  word,
  startSec,
  t,
  fontSize = 188,
  color = "#111216",
  extrudeHex = "#233BFF",
  extrudePx = 12,
  staggerSec = 0.045,
  style,
}) => {
  const tl = useTimelineSec();
  const time = t ?? tl;
  const chars = Array.from(word);

  const shadowLayers = useMemo(() => {
    const steps = 6;
    return Array.from({ length: steps }, (_, i) => {
      const k = ((i + 1) / steps) * extrudePx;
      return `${(k * 0.85).toFixed(1)}px ${(k * 0.42).toFixed(1)}px 0 ${extrudeHex}`;
    }).join(", ");
  }, [extrudeHex, extrudePx]);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        justifyContent: "center",
        gap: Math.max(4, Math.round(fontSize * 0.035)),
        fontFamily: SPACE_GROTESK_FONT,
        fontWeight: 700,
        fontSize,
        lineHeight: 0.92,
        letterSpacing: "0.01em",
        ...style,
      }}
    >
      {chars.map((ch, idx) => {
        const dt = time - (startSec + idx * staggerSec);
        const u = clamp01(dt / 0.48);
        const pop = EASE_POP(u);
        const elasticOsc =
          dt > 0 ? Math.sin(dt * 11.5) * Math.exp(-dt * 4.4) * 0.28 : 0;
        const breathe = dt > 0.35 ? Math.sin((time - startSec) * 4.0 + idx * 0.7) * 0.055 : 0;
        const sy = Math.max(0.18, pop + elasticOsc + breathe);
        const sx = 1 / Math.pow(Math.max(0.5, sy), 0.45);
        const skew = (Math.sin((time - startSec) * 3.0 + idx * 0.8) * 5.0 * clamp01(dt / 0.3)).toFixed(2);
        return (
          <span
            key={idx}
            style={{
              display: "inline-block",
              color,
              transformOrigin: "50% 88%",
              transform: `translate3d(0, ${((1 - clamp01(u * 1.4)) * 90).toFixed(1)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)}) skewX(${skew}deg)`,
              textShadow: shadowLayers,
              opacity: clamp01(u * 3.2),
              whiteSpace: "pre",
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/* =========================================================================
 * 4. GhostWatermarkBackdrop
 * Giant subtle repeating display word rows behind high-contrast color-field slams.
 * ========================================================================= */
type GhostWatermarkBackdropProps = {
  word: string;
  color?: string;
  opacity?: number;
  fontSize?: number;
  speedPxPerSec?: number;
  t?: number;
};

export const GhostWatermarkBackdrop: React.FC<GhostWatermarkBackdropProps> = ({
  word,
  color = "#FFFFFF",
  opacity = 0.08,
  fontSize = 186,
  speedPxPerSec = 90,
  t,
}) => {
  const tl = useTimelineSec();
  const time = t ?? tl;
  const rows = [0, 1, 2, 3, 4];

  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {rows.map((r) => {
        const dir = r % 2 === 0 ? -1 : 1;
        const offset = ((time * speedPxPerSec * dir + r * 220) % 900) - 450;
        return (
          <div
            key={r}
            style={{
              position: "absolute",
              left: -600,
              right: -600,
              top: r * 228 - 40,
              whiteSpace: "nowrap",
              fontFamily: SPACE_GROTESK_FONT,
              fontWeight: 700,
              fontSize,
              lineHeight: 0.96,
              letterSpacing: "-0.04em",
              color,
              opacity,
              transform: `translate3d(${offset.toFixed(1)}px, 0, 0)`,
            }}
          >
            {`${word}   ${word}   ${word}   ${word}   ${word}`}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* =========================================================================
 * 5. SwissOpArtGrid
 * 3x3 animated Swiss-Brutalist op-art poster mosaic condensing smoothly into
 * full-bleed vertical letter-block panels (RITMO / CRAFT pattern).
 * ========================================================================= */
type SwissOpArtGridProps = {
  word: string;
  progress: number; // 0 = pure 3x3 op-art grid, 1 = letter blocks revealed center
  t?: number;
  width?: number;
  height?: number;
};

export const SwissOpArtGrid: React.FC<SwissOpArtGridProps> = ({
  word,
  progress,
  t,
  width = 1920,
  height = 1080,
}) => {
  const tl = useTimelineSec();
  const time = t ?? tl;
  const p = clamp01(progress);
  const letters = Array.from(word);

  const cellColors = [
    "#0D0E12", "#2640FF", "#FF4A1C",
    "#D7CEF9", "#0D0E12", "#FF4A1C",
    "#2640FF", "#F5F2EB", "#0D0E12",
  ];
  const letterStyles = [
    { bg: "#C9BEF8", fg: "#0E1015", accent: "#0E1015" },
    { bg: "#0E1015", fg: "#FF4A1C", accent: "#FF4A1C" },
    { bg: "#0E1015", fg: "#F8F8F5", accent: "#2640FF" },
    { bg: "#F5F2EB", fg: "#2640FF", accent: "#2640FF" },
    { bg: "#FF4A1C", fg: "#F8F8F5", accent: "#0E1015" },
  ];

  const cw = width / 3;
  const ch = height / 3;

  return (
    <div style={{ position: "relative", width, height, overflow: "hidden", backgroundColor: "#0E1015" }}>
      {/* Live 3x3 Op-Art Poster Cells */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gridTemplateRows: "1fr 1fr 1fr",
        }}
      >
        {cellColors.map((bg, idx) => (
          <div key={idx} style={{ position: "relative", backgroundColor: bg, overflow: "hidden" }}>
            <svg width={cw} height={ch} viewBox="0 0 320 180" style={{ width: "100%", height: "100%", display: "block" }}>
              {idx === 0 && (
                /* Warped Checkerboard */
                Array.from({ length: 6 }, (_, r) =>
                  Array.from({ length: 10 }, (_, c) => {
                    const wave = Math.sin(time * 4.5 + c * 0.7 + r * 0.5) * 6;
                    return (
                      <rect
                        key={`${r}-${c}`}
                        x={c * 34 + wave}
                        y={r * 32}
                        width={34}
                        height={32}
                        fill={(r + c) % 2 === 0 ? "#F8F8F5" : "#0D0E12"}
                      />
                    );
                  })
                )
              )}
              {idx === 1 && (
                /* Rotating Sunburst */
                <g transform={`translate(160 90) rotate(${(time * 52).toFixed(1)})`}>
                  {Array.from({ length: 12 }, (_, k) => (
                    <polygon
                      key={k}
                      points="0,0 -14,-190 14,-190"
                      fill="#F5F2EB"
                      transform={`rotate(${k * 30})`}
                    />
                  ))}
                  <circle cx={0} cy={0} r={28} fill="#FF4A1C" />
                </g>
              )}
              {idx === 2 && (
                /* Concentric Op Rings */
                Array.from({ length: 7 }, (_, k) => (
                  <circle
                    key={k}
                    cx={160}
                    cy={90}
                    r={18 + ((k * 28 + time * 42) % 196)}
                    fill="none"
                    stroke="#F8F8F5"
                    strokeWidth={10}
                  />
                ))
              )}
              {idx === 3 && (
                /* Flowing Ribbons */
                [0, 1, 2].map((k) => {
                  const y0 = 42 + k * 46;
                  const ph = time * 4.2 + k * 1.1;
                  const d = `M -20 ${y0 + Math.sin(ph) * 20} C 80 ${y0 - Math.cos(ph) * 32}, 220 ${y0 + Math.sin(ph + 1.5) * 32}, 340 ${y0}`;
                  return (
                    <path key={k} d={d} fill="none" stroke={k === 1 ? "#FF4A1C" : "#0D0E12"} strokeWidth={14} strokeLinecap="round" />
                  );
                })
              )}
              {idx === 4 && (
                /* Graphic Pop-Art Eye */
                <g transform="translate(160 90)">
                  <path d="M -96 0 Q 0 -76 96 0 Q 0 76 -96 0 Z" fill="#F8F8F5" />
                  <circle cx={Math.sin(time * 2.8) * 14} cy={0} r={34} fill="#0D0E12" />
                  <path d="M 0 -22 L 5 -5 L 22 0 L 5 5 L 0 22 L -5 5 L -22 0 L -5 -5 Z" fill="#FF4A1C" transform={`translate(${Math.sin(time * 2.8) * 14} 0)`} />
                </g>
              )}
              {idx === 5 && (
                /* Pulsing Halftone Flower */
                <g transform={`translate(160 90) rotate(${(-time * 38).toFixed(1)}) scale(${(0.88 + 0.14 * Math.sin(time * 5.0)).toFixed(3)})`}>
                  {Array.from({ length: 10 }, (_, k) => (
                    <ellipse key={k} cx={0} cy={-44} rx={16} ry={34} fill="#D7CEF9" transform={`rotate(${k * 36})`} />
                  ))}
                  <circle cx={0} cy={0} r={22} fill="#0D0E12" />
                </g>
              )}
              {idx === 6 && (
                /* Diagonal Racing Stripes */
                Array.from({ length: 12 }, (_, k) => (
                  <rect
                    key={k}
                    x={-80 + k * 42 + ((time * 80) % 42)}
                    y={-60}
                    width={18}
                    height={300}
                    fill="#D7CEF9"
                    transform="skewX(-28)"
                  />
                ))
              )}
              {idx === 7 && (
                /* Bold Bouncing Discs */
                [0, 1, 2].map((k) => (
                  <circle
                    key={k}
                    cx={68 + k * 92}
                    cy={90 + Math.sin(time * 5.5 + k * 1.4) * 34}
                    r={28}
                    fill={k === 1 ? "#FF4A1C" : "#0D0E12"}
                  />
                ))
              )}
              {idx === 8 && (
                /* Kinetic Diamond Matrix */
                Array.from({ length: 3 }, (_, r) =>
                  Array.from({ length: 5 }, (_, c) => {
                    const s = 14 + 8 * Math.sin(time * 4.5 + r + c);
                    return (
                      <rect
                        key={`${r}-${c}`}
                        x={40 + c * 60 - s / 2}
                        y={32 + r * 58 - s / 2}
                        width={s}
                        height={s}
                        fill="#D8FF36"
                        transform={`rotate(45 ${40 + c * 60} ${32 + r * 58})`}
                      />
                    );
                  })
                )
              )}
            </svg>
          </div>
        ))}
      </div>

      {/* Vertical Framed Poster Letter Blocks Condensing Over Grid */}
      {p > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: 170,
            bottom: 170,
            display: "grid",
            gridTemplateColumns: `repeat(${letters.length}, 1fr)`,
            gap: 14,
            alignItems: "stretch",
          }}
        >
          {letters.map((ch, idx) => {
            const st = letterStyles[idx % letterStyles.length];
            const lp = clamp01((p - idx * 0.08) / 0.52);
            const ease = EASE_POP(lp);
            return (
              <div
                key={idx}
                style={{
                  backgroundColor: st.bg,
                  borderRadius: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  boxShadow: SHADOW_FLOATING,
                  transform: `translate3d(0, ${((1 - ease) * (idx % 2 === 0 ? -420 : 420)).toFixed(1)}px, 0) scaleY(${(0.4 + 0.6 * clamp01(lp * 1.4)).toFixed(3)})`,
                  opacity: clamp01(lp * 3.0),
                }}
              >
                <span
                  style={{
                    fontFamily: SPACE_GROTESK_FONT,
                    fontWeight: 700,
                    fontSize: 420,
                    lineHeight: 0.85,
                    letterSpacing: "-0.05em",
                    color: st.fg,
                    transform: "scaleX(0.84)",
                  }}
                >
                  {ch}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* =========================================================================
 * 6. HalftoneMorphMatrix (Canvas2D)
 * Spherical-warped dot/square/plus grid morphing cell-by-cell in a radial wave.
 * ========================================================================= */
type HalftoneMorphMatrixProps = {
  morphProgress: number; // 0 = cobalt dome dots, 0.35 = pink squares, 0.70 = black pluses, 1 = cobalt white dots
  cols?: number;
  rows?: number;
  t?: number;
  width?: number;
  height?: number;
};

export const HalftoneMorphMatrix: React.FC<HalftoneMorphMatrixProps> = ({
  morphProgress,
  cols = 20,
  rows = 12,
  t,
  width = 1920,
  height = 1080,
}) => {
  const tl = useTimelineSec();
  const time = t ?? tl;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useLayoutEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;

    const m = clamp01(morphProgress);
    const bgHex =
      m < 0.72
        ? "#F5F2EB"
        : mixOklchHex("#F5F2EB", "#2640FF", clamp01((m - 0.72) / 0.22));
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);

    const cellW = width / cols;
    const cellH = height / rows;
    const cx0 = width * 0.5;
    const cy0 = height * 0.5;
    const maxDist = Math.hypot(cx0, cy0);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = (c + 0.5) * cellW;
        const by = (r + 0.5) * cellH;
        const dx = (bx - cx0) / (width * 0.5);
        const dy = (by - cy0) / (height * 0.5);
        const distNorm = Math.hypot(bx - cx0, by - cy0) / maxDist;

        // 3D spherical fisheye dome warp strongest near start
        const domeAmp = Math.max(0, 1 - m * 2.1) * 0.36;
        const r2 = dx * dx + dy * dy;
        const warp = 1 - domeAmp * (1 - Math.min(1.4, r2));
        const px = cx0 + (bx - cx0) * warp;
        const py = cy0 + (by - cy0) * warp;

        // Wavefront local stage [0..3]
        const local = m * 3.4 - distNorm * 0.85;
        const baseR = Math.min(cellW, cellH) * 0.28 * (0.85 + 0.28 * Math.sin(time * 4.2 + distNorm * 5.0));

        ctx.save();
        ctx.translate(px, py);

        if (local < 0.75) {
          ctx.fillStyle = "#2640FF";
          ctx.beginPath();
          ctx.arc(0, 0, baseR * 1.15, 0, Math.PI * 2);
          ctx.fill();
        } else if (local < 1.65) {
          const rot = (local - 0.75) * 1.1 + Math.sin(time * 3 + r + c) * 0.25;
          ctx.rotate(rot);
          ctx.fillStyle = "#FF3E8E";
          const s = baseR * 1.95;
          ctx.fillRect(-s / 2, -s / 2, s, s);
        } else if (local < 2.35) {
          ctx.rotate((local - 1.65) * 0.9);
          ctx.fillStyle = "#111216";
          const arm = baseR * 1.9;
          const th = baseR * 0.56;
          ctx.fillRect(-arm / 2, -th / 2, arm, th);
          ctx.fillRect(-th / 2, -arm / 2, th, arm);
        } else {
          const isAlt = (r + c) % 2 === 0;
          ctx.fillStyle = isAlt ? "#FFFFFF" : "rgba(255,255,255,0.68)";
          ctx.beginPath();
          ctx.arc(0, 0, baseR * (isAlt ? 0.92 : 0.62), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }
  }, [cols, height, morphProgress, rows, time, width]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
};

/* =========================================================================
 * 7. PointCloud3DMorph (Canvas2D)
 * Deterministic 3D perspective particle field morphing continuously:
 * Terrain Wave -> Fibonacci Sphere -> Torus Knot.
 * ========================================================================= */
type PointCloud3DMorphProps = {
  morph: number; // 0 = terrain wave, 1 = sphere, 2 = torus
  bgHex?: string;
  dotHex?: string;
  accentDotHex?: string;
  count?: number;
  t?: number;
  width?: number;
  height?: number;
};

export const PointCloud3DMorph: React.FC<PointCloud3DMorphProps> = ({
  morph,
  bgHex = "#233BFF",
  dotHex = "#F4F6FF",
  accentDotHex = "#D8FF36",
  count = 960,
  t,
  width = 1920,
  height = 1080,
}) => {
  const tl = useTimelineSec();
  const time = t ?? tl;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Precompute deterministic base topologies once
  const points = useMemo(() => {
    const side = Math.ceil(Math.sqrt(count));
    const golden = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: count }, (_, i) => {
      const u = (i % side) / Math.max(1, side - 1) - 0.5;
      const v = Math.floor(i / side) / Math.max(1, side - 1) - 0.5;
      // Fibonacci sphere
      const sy = 1 - (i / Math.max(1, count - 1)) * 2;
      const sr = Math.sqrt(Math.max(0, 1 - sy * sy));
      const sth = golden * i;
      const sx = Math.cos(sth) * sr;
      const sz = Math.sin(sth) * sr;
      // Torus
      const tu = (i % side) / side * Math.PI * 2;
      const tv = (Math.floor(i / side) / side) * Math.PI * 2;
      const R = 1.02;
      const rr = 0.44;
      const tx = (R + rr * Math.cos(tv)) * Math.cos(tu);
      const ty = rr * Math.sin(tv);
      const tz = (R + rr * Math.cos(tv)) * Math.sin(tu);
      return { i, u, v, sx, sy, sz, tx, ty, tz, isAccent: i % 19 === 0 };
    });
  }, [count]);

  useLayoutEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);

    const w1 = EASE_SILK(clamp01(morph));
    const w2 = EASE_SILK(clamp01(morph - 1));
    const yaw = time * 0.52;
    const pitch = 0.44 + Math.sin(time * 0.35) * 0.14;
    const cy = Math.cos(yaw);
    const syRot = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    const focal = Math.min(width, height) * 1.18;
    const cx0 = width * 0.5;
    const cy0 = height * 0.5;

    for (let k = 0; k < points.length; k++) {
      const p = points[k];
      // Terrain wave coords
      const gx = p.u * 4.4;
      const gz = p.v * 3.4;
      const gy = 0.38 * Math.sin(gx * 1.45 - time * 2.4) * Math.cos(gz * 1.35 + time * 1.7) + 0.25;

      // Blend Terrain -> Sphere -> Torus
      const x1 = gx + (p.sx * 1.28 - gx) * w1;
      const y1 = gy + (p.sy * 1.28 - gy) * w1;
      const z1 = gz + (p.sz * 1.28 - gz) * w1;

      const x = x1 + (p.tx - x1) * w2;
      const y = y1 + (p.ty - y1) * w2;
      const z = z1 + (p.tz - z1) * w2;

      // Rotate Y then X
      const rx = x * cy - z * syRot;
      const rz0 = x * syRot + z * cy;
      const ry = y * cp - rz0 * sp;
      const rz = y * sp + rz0 * cp + 3.85;
      if (rz <= 0.3) continue;

      const scale = focal / rz;
      const sx = cx0 + rx * scale;
      const sy = cy0 + ry * scale;
      const rad = Math.max(1.8, Math.min(9.5, scale * 0.0155));
      const alpha = clamp01(1.38 - rz * 0.16);

      ctx.globalAlpha = alpha * (p.isAccent ? 0.95 : 0.78);
      ctx.fillStyle = p.isAccent ? accentDotHex : dotHex;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, [accentDotHex, bgHex, dotHex, height, morph, points, time, width]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
};

/* =========================================================================
 * 8. CylindricalTextRibbon (Canvas2D Perspective Strip Drum)
 * Razor-sharp kinetic text + radial icons wrapped around a tilted 3D cylinder
 * with cosine normal lighting and backface darkening (zero WebGL flake).
 * ========================================================================= */
type CylindricalTextRibbonProps = {
  text: string;
  bandBg?: string;
  textColor?: string;
  iconColor?: string;
  radius?: number;
  bandHeight?: number;
  rotSpeed?: number; // rad/s
  tiltDeg?: number;
  direction?: 1 | -1;
  t?: number;
  style?: React.CSSProperties;
};

export const CylindricalTextRibbon: React.FC<CylindricalTextRibbonProps> = ({
  text,
  bandBg = "#FF4A1C",
  textColor = "#0E1015",
  iconColor = "#F8F8F5",
  radius = 480,
  bandHeight = 200,
  rotSpeed = 1.15,
  tiltDeg = -14,
  direction = 1,
  t,
  style,
}) => {
  const tl = useTimelineSec();
  const time = t ?? tl;
  const cvsRef = useRef<HTMLCanvasElement | null>(null);
  const texRef = useRef<HTMLCanvasElement | null>(null);

  useLayoutEffect(() => {
    if (!texRef.current) {
      texRef.current = document.createElement("canvas");
    }
    const probe = texRef.current.getContext("2d");
    if (!probe) return;
    probe.font = `800 176px ${SPACE_GROTESK_FONT}, Arial, sans-serif`;
    const tw = probe.measureText(text).width;
    const iconSpan = 160;
    const unitW = tw + iconSpan;
    const reps = Math.max(2, Math.round(1800 / Math.max(240, unitW)));
    const texW = Math.round(unitW * reps);
    const texH = 260;
    const tex = texRef.current;
    tex.width = texW;
    tex.height = texH;
    const c2 = tex.getContext("2d");
    if (!c2) return;
    c2.fillStyle = bandBg;
    c2.fillRect(0, 0, texW, texH);
    c2.font = `800 176px ${SPACE_GROTESK_FONT}, Arial, sans-serif`;
    c2.textBaseline = "middle";
    for (let i = 0; i < reps; i++) {
      const cx = i * unitW + 20;
      c2.fillStyle = textColor;
      c2.fillText(text, cx, texH / 2 + 8);
      const ix = cx + tw + iconSpan * 0.5 - 10;
      const iy = texH / 2;
      c2.save();
      c2.translate(ix, iy);
      c2.fillStyle = iconColor;
      for (let k = 0; k < 10; k++) {
        c2.rotate((Math.PI * 2) / 10);
        c2.beginPath();
        c2.ellipse(0, -34, 9, 22, 0, 0, Math.PI * 2);
        c2.fill();
      }
      c2.beginPath();
      c2.arc(0, 0, 14, 0, Math.PI * 2);
      c2.fill();
      c2.restore();
    }

    const cvs = cvsRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    const W = cvs.width;
    const H = cvs.height;
    ctx.clearRect(0, 0, W, H);

    const slices = 110;
    const centerY = H * 0.5;
    const centerX = W * 0.5;
    const phase = time * rotSpeed * direction;

    // Back-face strips first (subtle darkened wrap) then front-face strips
    const drawStrip = (i: number, frontPass: boolean) => {
      const a0 = -Math.PI + (i / slices) * Math.PI * 2;
      const aMid = a0 + Math.PI / slices;
      const zNorm = Math.cos(aMid); // +1 front, -1 back
      if (frontPass ? zNorm < 0 : zNorm >= 0) return;

      const x0 = centerX + Math.sin(a0) * radius;
      const x1 = centerX + Math.sin(a0 + (Math.PI * 2) / slices) * radius;
      const sw = Math.abs(x1 - x0) + 1.6;
      const xLeft = Math.min(x0, x1);

      const persp = 1 + zNorm * 0.14;
      const curveDip = (1 - zNorm) * 26 * (frontPass ? 1 : -1);
      const dh = bandHeight * persp;
      const dy = centerY - dh * 0.5 + curveDip;

      let u = ((i / slices) + phase / (Math.PI * 2)) % 1;
      if (u < 0) u += 1;
      const sx = Math.floor(u * (texW - 8));

      ctx.globalAlpha = frontPass ? 1 : 0.42;
      ctx.drawImage(tex, sx, 0, Math.max(4, Math.ceil(texW / slices)), texH, xLeft, dy, sw, dh);

      // Cylindrical lighting shading
      const shade = frontPass ? (1 - zNorm) * 0.44 : 0.65;
      if (shade > 0.02) {
        ctx.fillStyle = `rgba(8, 9, 14, ${shade.toFixed(3)})`;
        ctx.fillRect(xLeft, dy, sw, dh);
      }
      if (frontPass && zNorm > 0.72) {
        ctx.fillStyle = `rgba(255, 255, 255, ${((zNorm - 0.72) * 0.48).toFixed(3)})`;
        ctx.fillRect(xLeft, dy, sw, dh);
      }
    };

    for (let i = 0; i < slices; i++) drawStrip(i, false);
    for (let i = 0; i < slices; i++) drawStrip(i, true);
    ctx.globalAlpha = 1;
  }, [bandBg, bandHeight, direction, iconColor, radius, rotSpeed, text, textColor, time]);

  return (
    <canvas
      ref={cvsRef}
      width={1680}
      height={460}
      style={{
        width: 1680,
        height: 460,
        transform: `rotate(${tiltDeg}deg)`,
        display: "block",
        ...style,
      }}
    />
  );
};

/* =========================================================================
 * 9. PixelHalftoneIrisWipe (Canvas2D)
 * Iconic radial halftone dot-grid iris sweep with color-shifted edge shimmer.
 * ========================================================================= */
type PixelHalftoneIrisWipeProps = {
  progress: number; // 0 = open/transparent, 1 = completely covered with incomingHex
  incomingHex?: string;
  accentDotHex?: string;
  accentAltHex?: string;
  cellPx?: number;
  width?: number;
  height?: number;
};

export const PixelHalftoneIrisWipe: React.FC<PixelHalftoneIrisWipeProps> = ({
  progress,
  incomingHex = "#F7F6F2",
  accentDotHex = "#FF4FA3",
  accentAltHex = "#2653F5",
  cellPx = 38,
  width = 1920,
  height = 1080,
}) => {
  const cvsRef = useRef<HTMLCanvasElement | null>(null);

  useLayoutEffect(() => {
    const cvs = cvsRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    const p = clamp01(progress);
    if (p <= 0.002) return;

    const cols = Math.ceil(width / cellPx) + 1;
    const rows = Math.ceil(height / cellPx) + 1;
    const cx0 = width * 0.5;
    const cy0 = height * 0.5;
    const maxR = Math.hypot(cx0, cy0) + cellPx;
    const waveR = p * (maxR + cellPx * 4);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = c * cellPx + cellPx * 0.5;
        const py = r * cellPx + cellPx * 0.5;
        const d = Math.hypot(px - cx0, py - cy0);
        const edge = (waveR - d) / (cellPx * 3.8);
        if (edge <= 0) continue;

        if (edge >= 1) {
          ctx.fillStyle = incomingHex;
          ctx.fillRect(px - cellPx * 0.51, py - cellPx * 0.51, cellPx * 1.03, cellPx * 1.03);
        } else {
          const rad = cellPx * 0.56 * edge;
          ctx.fillStyle = (r + c) % 3 === 0 ? accentAltHex : edge < 0.55 ? accentDotHex : incomingHex;
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }, [accentAltHex, accentDotHex, cellPx, height, incomingHex, progress, width]);

  if (progress <= 0.002) return null;
  return (
    <canvas
      ref={cvsRef}
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
    />
  );
};

/* =========================================================================
 * 10. FrostedGlassFolder
 * Translucent glossy folder with colored bloom glow, specular bevel rim &
 * corner glint catching flying items.
 * ========================================================================= */
type FrostedGlassFolderProps = {
  accentHex?: string;
  accentLightHex?: string;
  label?: string;
  bounce?: number; // 0..1 catch squash impulse
  glintProgress?: number; // 0..1 corner star flash
  width?: number;
  height?: number;
  children?: React.ReactNode;
  style?: React.CSSProperties;
};

export const FrostedGlassFolder: React.FC<FrostedGlassFolderProps> = ({
  accentHex = "#F4539A",
  accentLightHex = "#FFB8D9",
  label = "Pack +",
  bounce = 0,
  glintProgress = 0,
  width = 480,
  height = 310,
  children,
  style,
}) => {
  const b = Math.max(0, bounce);
  const sx = 1 + 0.09 * b;
  const sy = 1 / sx;
  const gp = Math.sin(clamp01(glintProgress) * Math.PI);

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        transformOrigin: "50% 85%",
        transform: `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
        ...style,
      }}
    >
      {/* Colored atmospheric radial glow behind folder */}
      <div
        style={{
          position: "absolute",
          left: "-18%",
          right: "-18%",
          top: "-22%",
          bottom: "-18%",
          borderRadius: 999,
          background: `radial-gradient(60% 60% at 50% 60%, ${accentHex}66 0%, ${accentHex}1A 52%, transparent 80%)`,
          pointerEvents: "none",
        }}
      />

      {/* Back folder tab */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: width * 0.44,
          height: 56,
          borderRadius: "28px 28px 0 0",
          background: `linear-gradient(180deg, ${accentHex} 0%, ${mixOklchHex(accentHex, "#7A1546", 0.35)} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 30,
          bottom: 0,
          borderRadius: 34,
          background: `linear-gradient(180deg, ${accentHex} 0%, ${mixOklchHex(accentHex, "#5E0F36", 0.42)} 100%)`,
          boxShadow: SHADOW_FLOATING,
        }}
      />

      {/* Caught items slot rendered between back & front glass flap */}
      <div style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {children}
      </div>

      {/* Front translucent frosted glass flap */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 58,
          bottom: 0,
          borderRadius: 34,
          background: `linear-gradient(160deg, ${accentLightHex}CC 0%, ${accentHex}B8 52%, ${accentHex}E6 100%)`,
          backdropFilter: "blur(18px)",
          boxShadow: "inset 0 2px 0 rgba(255,255,255,0.68), inset 0 -10px 26px rgba(120,16,66,0.22)",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "flex-end",
          padding: 24,
        }}
      >
        <div
          style={{
            padding: "10px 20px",
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.26)",
            color: "#FFFFFF",
            fontFamily: SANS_FONT,
            fontWeight: 600,
            fontSize: 18,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5)",
          }}
        >
          {label}
        </div>
      </div>

      {/* Corner 4-point star glint */}
      {gp > 0.02 && (
        <svg
          width={68}
          height={68}
          viewBox="-34 -34 68 68"
          style={{
            position: "absolute",
            right: -14,
            top: 32,
            transform: `scale(${(0.3 + 0.9 * gp).toFixed(3)}) rotate(${(gp * 35).toFixed(1)}deg)`,
            opacity: gp,
            pointerEvents: "none",
          }}
        >
          <path d="M 0 -28 L 6 -6 L 28 0 L 6 6 L 0 28 L -6 6 L -28 0 L -6 -6 Z" fill="#FFFFFF" />
        </svg>
      )}
    </div>
  );
};

/* =========================================================================
 * 11. BezierHandleLockup
 * Signature editorial logo reveal: live anchor ring pulls a cubic-Bezier S-curve
 * node -> smooth brand wordmark unmasks cleanly right beside it.
 * ========================================================================= */
type BezierHandleLockupProps = {
  brand: string;
  tagline?: string;
  progress: number; // 0..1
  inkHex?: string;
  accentHex?: string;
  fontFamily?: string;
  fontSize?: number;
};

export const BezierHandleLockup: React.FC<BezierHandleLockupProps> = ({
  brand,
  tagline,
  progress,
  inkHex = "#141418",
  accentHex = "#2640FF",
  fontFamily = SPACE_GROTESK_FONT,
  fontSize = 112,
}) => {
  const p = clamp01(progress);
  const drawU = prog(p, 0.0, 0.58, EASE_SILK);
  const textU = prog(p, 0.42, 0.92, EASE_OUT);
  const tagU = prog(p, 0.62, 1.0, EASE_OUT);

  const curveLen = 190;
  const dotX = 24 + drawU * 96;
  const dotY = 128 - EASE_IO(drawU) * 100;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <svg width={144} height={152} viewBox="0 0 144 152" style={{ overflow: "visible" }}>
          <path
            d="M 24 128 C 72 128, 72 28, 120 28"
            fill="none"
            stroke={inkHex}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={curveLen}
            strokeDashoffset={curveLen * (1 - drawU)}
          />
          <circle cx={24} cy={128} r={9} fill="#F8F8F5" stroke={inkHex} strokeWidth={4.5} />
          <circle
            cx={dotX}
            cy={dotY}
            r={13}
            fill={accentHex}
            style={{ filter: `drop-shadow(0 6px 14px ${accentHex}66)` }}
          />
        </svg>

        <div style={{ overflow: "hidden" }}>
          <div
            style={{
              fontFamily,
              fontWeight: 700,
              fontSize,
              lineHeight: 0.96,
              letterSpacing: "-0.045em",
              color: inkHex,
              transform: `translate3d(${((1 - textU) * -40).toFixed(1)}px, ${((1 - textU) * 90).toFixed(1)}px, 0)`,
              opacity: clamp01(textU * 2.2),
            }}
          >
            {brand}
          </div>
        </div>
      </div>

      {tagline && (
        <div style={{ overflow: "hidden" }}>
          <div
            style={{
              fontFamily: MONO_FONT,
              fontWeight: 500,
              fontSize: 22,
              color: accentHex,
              letterSpacing: "0.02em",
              transform: `translate3d(0, ${((1 - tagU) * 32).toFixed(1)}px, 0)`,
              opacity: tagU,
            }}
          >
            {tagline}
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
 * 12. LiveEasingGraphPlot
 * Integrated minimalist trajectory visualizer plotting the actual live motion curve.
 * ========================================================================= */
type LiveEasingGraphPlotProps = {
  samples: readonly number[]; // normalized 0..1 values sampled along progress
  progress: number; // 0..1
  strokeHex?: string;
  dotHex?: string;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
};

export const LiveEasingGraphPlot: React.FC<LiveEasingGraphPlotProps> = ({
  samples,
  progress,
  strokeHex = "#2640FF",
  dotHex = "#FF4A1C",
  width = 280,
  height = 110,
  style,
}) => {
  const p = clamp01(progress);
  const pad = 16;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const maxIdx = Math.max(1, Math.floor(p * (samples.length - 1)));
  const pathPts = samples
    .slice(0, maxIdx + 1)
    .map((v, i) => {
      const x = pad + (i / Math.max(1, samples.length - 1)) * innerW;
      const y = height - pad - v * innerH;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  const curV = samples[maxIdx] ?? 0;
  const curX = pad + (maxIdx / Math.max(1, samples.length - 1)) * innerW;
  const curY = height - pad - curV * innerH;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible", ...style }}>
      <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke="rgba(20,20,24,0.16)" strokeWidth={2} />
      <line x1={pad} y1={pad} x2={pad} y2={height - pad} stroke="rgba(20,20,24,0.16)" strokeWidth={2} />
      {pathPts && <path d={pathPts} fill="none" stroke={strokeHex} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />}
      <circle cx={curX} cy={curY} r={6.5} fill={dotHex} style={{ filter: `drop-shadow(0 3px 8px ${dotHex}66)` }} />
    </svg>
  );
};

/* =========================================================================
 * 13. MagneticOrbButtonRow (calbby.mg dot-to-caret / orbiting pill controls)
 * ========================================================================= */
type LiquidDotToCaretPillProps = {
  typedText: string;
  placeholder?: string;
  expandProgress: number; // 0..1 orbiting side buttons emerge
  dotDropProgress: number; // 0 = floating dot above pill, 1 = seated typing caret
  accentHex?: string;
  t?: number;
};

export const LiquidDotToCaretPill: React.FC<LiquidDotToCaretPillProps> = ({
  typedText,
  placeholder = "search...",
  expandProgress,
  dotDropProgress,
  accentHex = "#2653F5",
  t,
}) => {
  const tl = useTimelineSec();
  const time = t ?? tl;
  const ep = EASE_POP(clamp01(expandProgress));
  const dp = clamp01(dotDropProgress);
  const caretBlink = Math.sin(time * 9.0) > 0 || dp < 0.99;

  const sideSpread = 290 * ep;
  const dotY = -124 * (1 - EASE_SILK(dp));
  const dotW = 28 - 23 * clamp01((dp - 0.68) / 0.32);
  const dotH = 28 + 20 * clamp01((dp - 0.68) / 0.32);

  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {/* Orbiting left circle button */}
      <div
        style={{
          position: "absolute",
          width: 74,
          height: 74,
          borderRadius: 999,
          backgroundColor: "#FFFFFF",
          boxShadow: SHADOW_ELEVATED,
          transform: `translate3d(${(-sideSpread).toFixed(1)}px, 0, 0) scale(${ep.toFixed(3)})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#1B1A18",
          fontFamily: SANS_FONT,
          fontSize: 30,
          fontWeight: 600,
          opacity: clamp01(ep * 2),
        }}
      >
        {"<"}
      </div>

      {/* Main glowing white capsule */}
      <div
        style={{
          position: "relative",
          width: 440,
          height: 102,
          borderRadius: 999,
          backgroundColor: "#FFFFFF",
          boxShadow: SHADOW_FLOATING,
          display: "flex",
          alignItems: "center",
          padding: "0 36px",
          gap: 16,
        }}
      >
        <div
          style={{
            fontFamily: SANS_FONT,
            fontWeight: 600,
            fontSize: 34,
            color: typedText ? "#111318" : "#9CA3AF",
            letterSpacing: "-0.02em",
            display: "flex",
            alignItems: "center",
            width: "100%",
          }}
        >
          <span>{typedText || placeholder}</span>
          {dp >= 0.92 && caretBlink && (
            <span
              style={{
                display: "inline-block",
                width: 4.5,
                height: 44,
                borderRadius: 3,
                backgroundColor: accentHex,
                marginLeft: 5,
              }}
            />
          )}
        </div>

        {/* Liquid drop-in dot turning into typing caret */}
        {dp < 0.92 && (
          <div
            style={{
              position: "absolute",
              left: 38,
              top: "50%",
              width: dotW,
              height: dotH,
              borderRadius: 999,
              backgroundColor: "#111318",
              transform: `translate(-50%, calc(-50% + ${dotY.toFixed(1)}px))`,
              boxShadow: "0 12px 24px rgba(17,19,24,0.22)",
            }}
          />
        )}
      </div>

      {/* Orbiting right circle action */}
      <div
        style={{
          position: "absolute",
          width: 74,
          height: 74,
          borderRadius: 999,
          backgroundColor: "#FFFFFF",
          boxShadow: SHADOW_ELEVATED,
          transform: `translate3d(${sideSpread.toFixed(1)}px, 0, 0) scale(${ep.toFixed(3)})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: clamp01(ep * 2),
        }}
      >
        <div style={{ width: 22, height: 22, borderRadius: 6, backgroundColor: accentHex }} />
      </div>
    </div>
  );
};
