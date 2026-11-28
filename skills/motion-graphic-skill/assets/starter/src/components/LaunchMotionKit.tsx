import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import {
  CURVES,
  type CurveName,
  EASE_EXPO_OUT,
  EASE_IO,
  EASE_OUT,
  EASE_QUART_IN,
  EASE_SNAP,
  EASE_WHIP,
  MONO_FONT,
  SANS_FONT,
  SHADOW_BUTTON,
  SHADOW_ELEVATED,
  SHADOW_FLOATING,
  SHADOW_SURFACE,
  SPACE_GROTESK_FONT,
  clamp01,
  getTypedPrefix,
  prog,
} from "../lib/motion";
import { OpticalGlassPanel, useTimelineSec } from "./VfxCompositor";

/* -------------------------------------------------------------------------
 * Shared Clean Geometric SVG Icons (No Emojis)
 * ------------------------------------------------------------------------- */
type GlyphName =
  | "prompt"
  | "search"
  | "shield"
  | "code"
  | "check"
  | "rocket"
  | "bolt"
  | "git"
  | "layers"
  | "terminal"
  | "spark"
  | "globe"
  | "cpu";

const KitGlyph: React.FC<{ name: GlyphName; size?: number; color?: string }> = ({
  name,
  size = 24,
  color = "#FFFFFF",
}) => {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (name) {
    case "prompt":
      return (
        <svg {...common}>
          <path d="M5 7l5 5-5 5" />
          <path d="M12 17h7" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.8-3.8" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" />
          <path d="M9.5 12l2 2 3.5-4" />
        </svg>
      );
    case "code":
    case "terminal":
      return (
        <svg {...common}>
          <path d="M8 7l-4 5 4 5" />
          <path d="M16 7l4 5-4 5" />
          <path d="M13 5l-2 14" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 12.2l2.4 2.4 4.8-5.2" />
        </svg>
      );
    case "rocket":
    case "bolt":
      return (
        <svg {...common}>
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case "git":
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="3" />
          <circle cx="18" cy="18" r="3" />
          <circle cx="6" cy="18" r="3" />
          <path d="M6 9v6M9 18h6" />
        </svg>
      );
    case "layers":
      return (
        <svg {...common}>
          <path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z" />
          <path d="M3 12l9 4.5 9-4.5" />
          <path d="M3 16.5l9 4.5 9-4.5" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" />
        </svg>
      );
    case "cpu":
      return (
        <svg {...common}>
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
        </svg>
      );
    case "spark":
    default:
      return (
        <svg {...common}>
          <path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19" />
        </svg>
      );
  }
};

/* -------------------------------------------------------------------------
 * 1. AtmosphericCanvas
 * ------------------------------------------------------------------------- */
type AtmosphericCanvasProps = {
  variant: "radialBloom" | "horizonGlow" | "graphGrid" | "verticalStripes" | "perspectiveGrid" | "appleWhite";
  primaryHex?: string;
  accentHex?: string;
  bgHex?: string;
  t?: number;
  children?: React.ReactNode;
};

/** Atmospheric textured stage backgrounds matching pro SaaS launch commercials. */
export const AtmosphericCanvas: React.FC<AtmosphericCanvasProps> = ({
  variant,
  primaryHex = "#B8F85B",
  accentHex = "#FF8E6E",
  bgHex = "#081107",
  t,
  children,
}) => {
  const tlSec = useTimelineSec();
  const time = t ?? tlSec;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const breathe = 0.92 + 0.08 * Math.sin(time * 2.1);

  return (
    <AbsoluteFill style={{ backgroundColor: bgHex, overflow: "hidden" }}>
      {variant === "radialBloom" && (
        <>
          <AbsoluteFill
            style={{
              background: `radial-gradient(64% 48% at 50% ${(48 + Math.sin(time * 1.1) * 4).toFixed(1)}%, ${primaryHex}88 0%, ${primaryHex}2A 40%, ${bgHex} 78%)`,
              opacity: breathe,
            }}
          />
          <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.055, mixBlendMode: "overlay" }}>
            <defs>
              <filter id={`atmo-grain-${uid}`}>
                <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="1" seed={3} stitchTiles="stitch" />
                <feColorMatrix type="saturate" values="0" />
              </filter>
              <pattern id={`atmo-pat-${uid}`} width="180" height="180" patternUnits="userSpaceOnUse">
                <rect width="180" height="180" filter={`url(#atmo-grain-${uid})`} />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#atmo-pat-${uid})`} />
          </svg>
        </>
      )}

      {variant === "horizonGlow" && (
        <>
          <AbsoluteFill
            style={{
              background: `radial-gradient(120% 62% at 50% 106%, ${accentHex}CC 0%, ${primaryHex}66 32%, ${bgHex} 72%)`,
            }}
          />
          <AbsoluteFill
            style={{
              background: `radial-gradient(58% 36% at 50% 18%, ${primaryHex}26 0%, transparent 72%)`,
            }}
          />
        </>
      )}

      {variant === "graphGrid" && (
        <>
          <AbsoluteFill
            style={{
              background: `linear-gradient(160deg, ${bgHex} 0%, ${accentHex} 100%)`,
            }}
          />
          <AbsoluteFill
            style={{
              backgroundImage: `linear-gradient(${primaryHex}26 1.5px, transparent 1.5px), linear-gradient(90deg, ${primaryHex}26 1.5px, transparent 1.5px)`,
              backgroundSize: "44px 44px",
              backgroundPosition: `${(time * 12).toFixed(1)}px ${(time * 8).toFixed(1)}px`,
            }}
          />
        </>
      )}

      {variant === "verticalStripes" && (
        <AbsoluteFill
          style={{
            background: `repeating-linear-gradient(90deg, ${bgHex} 0px, ${bgHex} 88px, ${primaryHex} 88px, ${primaryHex} 176px)`,
            opacity: 0.96,
          }}
        />
      )}

      {variant === "perspectiveGrid" && (
        <>
          <AbsoluteFill
            style={{
              background: `radial-gradient(85% 48% at 50% 42%, ${primaryHex}44 0%, ${bgHex} 76%)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: "-30%",
              right: "-30%",
              top: "48%",
              bottom: "-20%",
              transform: "perspective(640px) rotateX(68deg)",
              transformOrigin: "50% 0%",
              backgroundImage: `linear-gradient(${accentHex}55 2px, transparent 2px), linear-gradient(90deg, ${accentHex}55 2px, transparent 2px)`,
              backgroundSize: "72px 72px",
              backgroundPosition: `0px ${((time * 120) % 72).toFixed(1)}px`,
              maskImage: "linear-gradient(to bottom, transparent 0%, black 34%, black 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 34%, black 100%)",
            }}
          />
        </>
      )}

      {variant === "appleWhite" && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(80% 72% at 50% 46%, ${bgHex} 55%, #EBEBF0 100%)`,
          }}
        />
      )}

      {children}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------
 * 2. TextToUiMorph (Meshy / n8n Style Split-Word Prompt Expansion)
 * ------------------------------------------------------------------------- */
type TextToUiMorphProps = {
  leftText: string;
  rightText: string;
  promptText: string;
  morphStart: number;
  typeStart: number;
  clickSec: number;
  accentHex?: string;
  textColor?: string;
  wide?: boolean;
  sc?: number;
};

/** Splits two headline words apart horizontally while an interactive prompt box morphs between them. */
export const TextToUiMorph: React.FC<TextToUiMorphProps> = ({
  leftText,
  rightText,
  promptText,
  morphStart,
  typeStart,
  clickSec,
  accentHex = "#B8F85B",
  textColor = "#F4F7EE",
  wide = false,
  sc = 1,
}) => {
  const t = useTimelineSec();
  const splitU = prog(t, morphStart, morphStart + 0.62, EASE_EXPO_OUT);
  const capsuleW = (wide ? 740 : 540) * sc;
  const wordSize = (wide ? 96 : 54) * sc;
  const boxWidth = splitU * capsuleW;
  const typeFrac = clamp01((t - typeStart) / Math.max(0.25, clickSec - typeStart - 0.14));
  const shown = promptText.slice(0, Math.floor(typeFrac * promptText.length));
  const caretOn = Math.floor(t * 2.9) % 2 === 0;
  const cursorMove = prog(t, Math.max(typeStart + 0.3, clickSec - 0.55), clickSec, EASE_IO);
  const clicked = t >= clickSec;
  const cardScale = splitU > 0.02 ? 0.86 + 0.14 * splitU : 0;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: `${((wide ? 28 : 16) + splitU * (wide ? 26 : 14)) * sc}px`,
        position: "relative",
        width: (wide ? 1680 : 960) * sc,
      }}
    >
      <div
        style={{
          fontFamily: SANS_FONT,
          fontSize: wordSize,
          fontWeight: 700,
          letterSpacing: "-0.032em",
          color: textColor,
          whiteSpace: "nowrap",
        }}
      >
        {leftText}
      </div>

      {splitU > 0.01 && (
        <div
          style={{
            width: boxWidth,
            opacity: clamp01(splitU * 1.4),
            transform: `scale(${cardScale.toFixed(4)})`,
            flexShrink: 0,
            position: "relative",
          }}
        >
          <OpticalGlassPanel
            width={capsuleW}
            radius={24}
            dark
            tintHex="rgba(16, 22, 16, 0.88)"
            accentHex={accentHex}
            sheenProgress={prog(t, morphStart + 0.15, morphStart + 0.95, EASE_WHIP)}
            style={{ width: "100%" }}
          >
            <div style={{ padding: `${(wide ? 22 : 16) * sc}px ${(wide ? 24 : 18) * sc}px`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: (wide ? 22 : 18) * sc,
                  color: "#F4F7EE",
                  lineHeight: 1.38,
                  minHeight: (wide ? 58 : 48) * sc,
                  display: "flex",
                  alignItems: "center",
                  flex: 1,
                }}
              >
                <span>
                  {shown}
                  <span
                    style={{
                      display: "inline-block",
                      width: 2.5,
                      height: (wide ? 24 : 20) * sc,
                      backgroundColor: accentHex,
                      marginLeft: 3,
                      verticalAlign: "middle",
                      opacity: caretOn && !clicked ? 1 : 0,
                    }}
                  />
                </span>
              </div>
              <div
                style={{
                  width: (wide ? 48 : 40) * sc,
                  height: (wide ? 48 : 40) * sc,
                  borderRadius: 13,
                  backgroundColor: clicked || typeFrac > 0.05 ? accentHex : "rgba(255,255,255,0.12)",
                  color: "#081107",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: (wide ? 24 : 20) * sc,
                  transform: clicked ? "scale(0.86)" : "scale(1)",
                  flexShrink: 0,
                }}
              >
                ↑
              </div>
            </div>
          </OpticalGlassPanel>

          {cursorMove > 0.02 && (
            <div
              style={{
                position: "absolute",
                left: capsuleW * 0.48 + cursorMove * (capsuleW * 0.45),
                top: (wide ? 78 : 66) * sc - Math.sin(cursorMove * Math.PI) * 28 * sc,
                transform: `scale(${clicked ? 0.84 : 1.0})`,
                pointerEvents: "none",
                zIndex: 50,
                filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.45))",
              }}
            >
              <svg width={34 * sc} height={38 * sc} viewBox="0 0 42 46" fill="none">
                <path d="M5 4L36 22L21 25L15 39L5 4Z" fill="#FFFFFF" stroke="#081107" strokeWidth="3.2" strokeLinejoin="round" />
              </svg>
            </div>
          )}
        </div>
      )}

      <div
        style={{
          fontFamily: SANS_FONT,
          fontSize: wordSize,
          fontWeight: 700,
          letterSpacing: "-0.032em",
          color: accentHex,
          whiteSpace: "nowrap",
        }}
      >
        {rightText}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------
 * 3. AnnotatedCodeWindow (Richo Security Code Audit + Moving Scanner Lens)
 * ------------------------------------------------------------------------- */
export type CodeAnnotation = {
  lineIdx: number;
  label: string;
  color?: string;
  showAt: number;
  align?: "left" | "right";
};

type AnnotatedCodeWindowProps = {
  filename: string;
  lines: readonly string[];
  annotations: readonly CodeAnnotation[];
  dark?: boolean;
  width?: number;
  scannerStart?: number;
  scannerEnd?: number;
  patchedAt?: number;
  sc?: number;
};

/** macOS code frame with line highlights, floating warning pills, and optional moving optical scanner lens. */
export const AnnotatedCodeWindow: React.FC<AnnotatedCodeWindowProps> = ({
  filename,
  lines,
  annotations,
  dark = false,
  width = 860,
  scannerStart,
  scannerEnd,
  patchedAt,
  sc = 1,
}) => {
  const t = useTimelineSec();
  const rowH = 38 * sc;
  const headerH = 54 * sc;
  const padTop = 18 * sc;

  const hasScanner = scannerStart !== undefined && scannerEnd !== undefined;
  const scanP = hasScanner ? prog(t, scannerStart, scannerEnd, EASE_IO) : 0;
  const scanActive = hasScanner && t >= scannerStart - 0.1 && t <= scannerEnd + 0.35;
  const scanCenterLine = scanP * Math.max(1, lines.length - 1);
  const scanY = headerH + padTop + scanCenterLine * rowH + rowH * 0.5;
  const scanX = (0.34 + 0.38 * Math.sin(scanP * Math.PI * 1.4)) * width * sc;

  return (
    <div
      style={{
        width: width * sc,
        borderRadius: 22,
        backgroundColor: dark ? "#141322" : "#FFFFFF",
        border: `1.5px solid ${dark ? "rgba(167,139,250,0.24)" : "rgba(20,18,28,0.12)"}`,
        boxShadow: dark ? "0 30px 70px rgba(0,0,0,0.55)" : "0 28px 66px rgba(20,18,28,0.22)",
        overflow: "visible",
        position: "relative",
      }}
    >
      {/* macOS Top Window Chrome */}
      <div
        style={{
          height: headerH,
          padding: `0 ${22 * sc}px`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "rgba(20,18,28,0.08)"}`,
        }}
      >
        <div style={{ display: "flex", gap: 8 * sc }}>
          {["#FF5F56", "#FFBD2E", "#27C93F"].map((c) => (
            <div key={c} style={{ width: 13 * sc, height: 13 * sc, borderRadius: "50%", backgroundColor: c }} />
          ))}
        </div>
        <div style={{ fontFamily: MONO_FONT, fontSize: 17 * sc, fontWeight: 600, color: dark ? "#C4B5FD" : "#584D56" }}>
          {filename}
        </div>
        <div style={{ width: 46 * sc }} />
      </div>

      {/* Code Lines */}
      <div style={{ padding: `${padTop}px ${18 * sc}px ${22 * sc}px`, position: "relative" }}>
        {lines.map((line, idx) => {
          const anno = annotations.find((a) => a.lineIdx === idx);
          const popU = anno ? prog(t, anno.showAt, anno.showAt + 0.34, EASE_SNAP) : 0;
          const isPatched = patchedAt !== undefined && t >= patchedAt + idx * 0.04;
          const badgeColor = isPatched ? "#10B981" : anno?.color ?? "#E11D48";
          const rowTint =
            popU > 0.02
              ? isPatched
                ? "rgba(16, 185, 129, 0.16)"
                : dark
                  ? "rgba(244, 63, 94, 0.22)"
                  : "rgba(244, 63, 94, 0.14)"
              : "transparent";

          return (
            <div
              key={`${idx}-${line.slice(0, 10)}`}
              style={{
                height: rowH,
                display: "flex",
                alignItems: "center",
                gap: 14 * sc,
                padding: `0 ${10 * sc}px`,
                borderRadius: 8,
                backgroundColor: rowTint,
                position: "relative",
              }}
            >
              <span
                style={{
                  width: 28 * sc,
                  textAlign: "right",
                  fontFamily: MONO_FONT,
                  fontSize: 16 * sc,
                  color: dark ? "#6E678A" : "#9B8F98",
                  flexShrink: 0,
                }}
              >
                {idx + 1}
              </span>
              <span
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 18 * sc,
                  fontWeight: 500,
                  color: dark ? "#E8E4F8" : "#181524",
                  whiteSpace: "pre",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {line}
              </span>

              {anno && popU > 0.02 && (
                <div
                  style={{
                    position: "absolute",
                    right: anno.align === "left" ? undefined : 14 * sc,
                    left: anno.align === "left" ? 120 * sc : undefined,
                    top: -12 * sc,
                    backgroundColor: badgeColor,
                    color: "#FFFFFF",
                    fontFamily: SANS_FONT,
                    fontSize: 15 * sc,
                    fontWeight: 700,
                    padding: `${5 * sc}px ${14 * sc}px`,
                    borderRadius: 999,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow: "0 10px 24px rgba(0,0,0,0.28)",
                    transform: `scale(${(0.7 + 0.3 * popU).toFixed(3)}) translateY(${((1 - popU) * 12).toFixed(1)}px)`,
                    opacity: clamp01(popU * 1.4),
                    zIndex: 20,
                  }}
                >
                  <span style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "#FFFFFF" }} />
                  <span>{isPatched ? "Patched" : anno.label}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Magnifying Glass Audit Lens */}
      {scanActive && (
        <div
          style={{
            position: "absolute",
            left: scanX - 72 * sc,
            top: scanY - 72 * sc,
            width: 144 * sc,
            height: 144 * sc,
            borderRadius: "50%",
            border: `4px solid ${patchedAt !== undefined && t >= patchedAt ? "#10B981" : "#A78BFA"}`,
            background: "radial-gradient(circle, rgba(255,255,255,0.16) 0%, rgba(167,139,250,0.08) 70%, transparent 100%)",
            boxShadow: "0 18px 42px rgba(0,0,0,0.45), inset 0 0 24px rgba(255,255,255,0.22)",
            pointerEvents: "none",
            zIndex: 40,
          }}
        >
          <div
            style={{
              position: "absolute",
              right: -28 * sc,
              bottom: -24 * sc,
              width: 52 * sc,
              height: 12 * sc,
              borderRadius: 999,
              backgroundColor: "#E2E8F0",
              transform: "rotate(42deg)",
              boxShadow: "0 6px 14px rgba(0,0,0,0.35)",
            }}
          />
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------
 * 4. InteractiveNodeCanvas (n8n Style Live Wires + Marquee Drag Selection)
 * ------------------------------------------------------------------------- */
export type WorkflowNode = {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  icon: GlyphName;
  activeAt?: number;
};

type InteractiveNodeCanvasProps = {
  nodes: readonly WorkflowNode[];
  edges: readonly [number, number][];
  startSec: number;
  marqueeStart: number;
  marqueeEnd: number;
  accentHex?: string;
  wide?: boolean;
  sidebarTitle?: string;
  sidebarLines?: readonly string[];
  sc?: number;
};

/** Interactive dark-glass node graph with traveling cable pulses, optional assistant sidebar, and marquee selection. */
export const InteractiveNodeCanvas: React.FC<InteractiveNodeCanvasProps> = ({
  nodes,
  edges,
  startSec,
  marqueeStart,
  marqueeEnd,
  accentHex = "#C855F7",
  wide = false,
  sidebarTitle,
  sidebarLines,
  sc = 1,
}) => {
  const t = useTimelineSec();
  const canvasW = (wide ? 1660 : 880) * sc;
  const canvasH = (wide ? 860 : 660) * sc;
  const nodeW = (wide ? 236 : 216) * sc;
  const nodeH = (wide ? 82 : 74) * sc;
  const sideW = sidebarTitle ? (wide ? 370 : 0) * sc : 0;

  const mqP = prog(t, marqueeStart, marqueeEnd, EASE_IO);
  const mqVisible = t >= marqueeStart && t <= marqueeEnd + 0.85;
  const mqX0 = (wide ? 160 : 110) * sc;
  const mqY0 = (wide ? 200 : 185) * sc;
  const mqX1 = mqX0 + mqP * (wide ? 820 : 635) * sc;
  const mqY1 = mqY0 + mqP * (wide ? 340 : 270) * sc;

  return (
    <div
      style={{
        width: canvasW,
        height: canvasH,
        borderRadius: wide ? 30 : 26,
        backgroundColor: "rgba(17, 12, 29, 0.92)",
        border: "1.5px solid rgba(200, 85, 247, 0.28)",
        backgroundImage: "radial-gradient(rgba(255,255,255,0.12) 1.2px, transparent 1.2px)",
        backgroundSize: `${26 * sc}px ${26 * sc}px`,
        boxShadow: "0 36px 96px rgba(0, 0, 0, 0.65)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Cubic Bezier SVG Edges + Animated Data Pulses */}
      <svg width={canvasW - sideW} height={canvasH} style={{ position: "absolute", left: 0, top: 0 }}>
        {edges.map(([fromIdx, toIdx], idx) => {
          const a = nodes[fromIdx];
          const b = nodes[toIdx];
          if (!a || !b) return null;
          const x1 = a.x * sc + nodeW * 0.5;
          const y1 = a.y * sc;
          const x2 = b.x * sc - nodeW * 0.5;
          const y2 = b.y * sc;
          const dx = Math.max(48, Math.abs(x2 - x1) * 0.45);
          const path = `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
          const drawP = prog(t, startSec + idx * 0.14, startSec + 0.52 + idx * 0.14, EASE_OUT);
          const pulseU = ((t - startSec) * 0.85 + idx * 0.22) % 1;
          const bx = (1 - pulseU) ** 3 * x1 + 3 * (1 - pulseU) ** 2 * pulseU * (x1 + dx) + 3 * (1 - pulseU) * pulseU ** 2 * (x2 - dx) + pulseU ** 3 * x2;
          const by = (1 - pulseU) ** 3 * y1 + 3 * (1 - pulseU) ** 2 * pulseU * y1 + 3 * (1 - pulseU) * pulseU ** 2 * y2 + pulseU ** 3 * y2;

          return (
            <g key={`${a.id}-${b.id}`} opacity={drawP}>
              <path d={path} fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth={2.4 * sc} strokeDasharray="6 6" />
              {drawP > 0.7 && <circle cx={bx} cy={by} r={5 * sc} fill={accentHex} />}
            </g>
          );
        })}
      </svg>

      {/* Node Cards */}
      {nodes.map((node, idx) => {
        const pop = prog(t, startSec + idx * 0.10, startSec + 0.45 + idx * 0.10, EASE_EXPO_OUT);
        const lit = node.activeAt !== undefined && t >= node.activeAt;
        const selected = mqVisible && node.x * sc >= mqX0 - 40 && node.x * sc <= mqX1 + 40 && node.y * sc >= mqY0 - 40 && node.y * sc <= mqY1 + 40;

        return (
          <div
            key={node.id}
            style={{
              position: "absolute",
              left: node.x * sc - nodeW * 0.5,
              top: node.y * sc - nodeH * 0.5,
              width: nodeW,
              height: nodeH,
              borderRadius: 16,
              backgroundColor: selected || lit ? "rgba(38, 22, 66, 0.96)" : "rgba(24, 19, 38, 0.94)",
              border: `1.5px solid ${selected || lit ? accentHex : "rgba(255,255,255,0.16)"}`,
              boxShadow: selected || lit ? `0 0 28px ${accentHex}44` : "0 12px 28px rgba(0,0,0,0.4)",
              padding: `0 ${14 * sc}px`,
              display: "flex",
              alignItems: "center",
              gap: 12 * sc,
              opacity: pop,
              transform: `scale(${(0.84 + 0.16 * pop).toFixed(3)})`,
            }}
          >
            <div
              style={{
                width: 40 * sc,
                height: 40 * sc,
                borderRadius: 11,
                backgroundColor: lit ? accentHex : "rgba(255,255,255,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <KitGlyph name={node.icon} size={20 * sc} color="#FFFFFF" />
            </div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontFamily: SANS_FONT, fontSize: 17 * sc, fontWeight: 700, color: "#F7F4FF", whiteSpace: "nowrap" }}>
                {node.label}
              </div>
              {node.sub && (
                <div style={{ fontFamily: MONO_FONT, fontSize: 12 * sc, color: "#B0A4C8", whiteSpace: "nowrap" }}>
                  {node.sub}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Translucent Purple Marquee Selection Box + Pointer */}
      {mqVisible && (
        <>
          <div
            style={{
              position: "absolute",
              left: mqX0,
              top: mqY0,
              width: Math.max(8, mqX1 - mqX0),
              height: Math.max(8, mqY1 - mqY0),
              backgroundColor: "rgba(200, 85, 247, 0.14)",
              border: `2px solid ${accentHex}`,
              borderRadius: 8,
              pointerEvents: "none",
              zIndex: 35,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: mqX1 - 6,
              top: mqY1 - 6,
              pointerEvents: "none",
              zIndex: 45,
              filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.45))",
            }}
          >
            <svg width={32 * sc} height={36 * sc} viewBox="0 0 42 46" fill="none">
              <path d="M5 4L36 22L21 25L15 39L5 4Z" fill="#FFFFFF" stroke="#0B0614" strokeWidth="3.2" strokeLinejoin="round" />
            </svg>
          </div>
        </>
      )}

      {/* Optional n8n-style Sliding Assistant Drawer on Right Edge */}
      {sideW > 0 && sidebarLines && (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: sideW,
            background: "rgba(22, 14, 38, 0.96)",
            borderLeft: "1.5px solid rgba(200, 85, 247, 0.25)",
            padding: 24 * sc,
            display: "flex",
            flexDirection: "column",
            gap: 16 * sc,
            transform: `translateX(${((1 - prog(t, startSec + 0.15, startSec + 0.65, EASE_EXPO_OUT)) * 110).toFixed(1)}%)`,
          }}
        >
          <div style={{ fontFamily: SANS_FONT, fontSize: 18 * sc, fontWeight: 700, color: "#FFFFFF" }}>
            {sidebarTitle}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 * sc }}>
            {sidebarLines.map((ln, li) => (
              <div
                key={li}
                style={{
                  padding: `${12 * sc}px ${14 * sc}px`,
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.09)",
                  fontFamily: MONO_FONT,
                  fontSize: 14 * sc,
                  color: li === sidebarLines.length - 1 ? accentHex : "#D8D0E8",
                  opacity: prog(t, startSec + 0.25 + li * 0.28, startSec + 0.55 + li * 0.28),
                }}
              >
                {ln}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------
 * 5. DeviceShowcaseStage (Apple-Clean Split & Stacked Hardware Showcase)
 * ------------------------------------------------------------------------- */
type DeviceShowcaseStageProps = {
  device: "iphone" | "ipad" | "watch" | "desktop" | "terminal";
  eyebrow?: string;
  title: string;
  highlightSub?: string;
  accentHex?: string;
  enterSec: number;
  layout?: "stacked" | "split";
  urlLabel?: string;
  children: React.ReactNode;
  sc?: number;
};

/** Clean Apple-style device frames (iPhone, iPad, Watch, macOS browser, terminal) with bold split typography. */
export const DeviceShowcaseStage: React.FC<DeviceShowcaseStageProps> = ({
  device,
  eyebrow,
  title,
  highlightSub,
  accentHex = "#FF6A3D",
  enterSec,
  layout = "stacked",
  urlLabel = "app.studio",
  children,
  sc = 1,
}) => {
  const t = useTimelineSec();
  const enterU = prog(t, enterSec, enterSec + 0.36, EASE_EXPO_OUT);
  const isSplit = layout === "split";

  const copyBlock = (
    <div
      style={{
        textAlign: isSplit ? "left" : "center",
        width: isSplit ? 620 * sc : "100%",
        flexShrink: 0,
      }}
    >
      {eyebrow && (
        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: (isSplit ? 26 : 19) * sc,
            fontWeight: 500,
            color: "#5E5E68",
            marginBottom: isSplit ? 10 * sc : 8 * sc,
          }}
        >
          {eyebrow}
        </div>
      )}
      <div
        style={{
          fontFamily: SANS_FONT,
          fontSize: (isSplit ? 76 : 62) * sc,
          fontWeight: 800,
          color: "#0B0B10",
          letterSpacing: "-0.034em",
          lineHeight: 1.03,
        }}
      >
        {title}
        {highlightSub && <span style={{ color: accentHex }}> {highlightSub}</span>}
      </div>
    </div>
  );

  const hardware = (
    <>
      {device === "iphone" && (
        <div
          style={{
            width: 390 * sc,
            height: 760 * sc,
            borderRadius: 56 * sc,
            backgroundColor: "#141418",
            padding: 14 * sc,
            boxShadow: "0 36px 84px rgba(11,11,16,0.24)",
            border: "2px solid #2C2C34",
            position: "relative",
          }}
        >
          <div style={{ width: "100%", height: "100%", borderRadius: 44 * sc, backgroundColor: "#FFFFFF", overflow: "hidden", position: "relative" }}>
            <div style={{ position: "absolute", top: 14 * sc, left: "50%", transform: "translateX(-50%)", width: 112 * sc, height: 30 * sc, borderRadius: 999, backgroundColor: "#0B0B10", zIndex: 20 }} />
            <div style={{ paddingTop: 62 * sc, height: "100%" }}>{children}</div>
          </div>
        </div>
      )}

      {device === "ipad" && (
        <div
          style={{
            width: 920 * sc,
            height: 610 * sc,
            borderRadius: 34 * sc,
            backgroundColor: "#141418",
            padding: 16 * sc,
            boxShadow: "0 38px 88px rgba(11,11,16,0.22)",
            border: "2px solid #2C2C34",
            position: "relative",
          }}
        >
          <div style={{ width: "100%", height: "100%", borderRadius: 22 * sc, backgroundColor: "#FFFFFF", overflow: "hidden", position: "relative" }}>
            {children}
          </div>
        </div>
      )}

      {device === "watch" && (
        <div
          style={{
            width: 360 * sc,
            height: 440 * sc,
            borderRadius: 88 * sc,
            backgroundColor: "#1E1F24",
            padding: 18 * sc,
            boxShadow: "0 36px 80px rgba(11,11,16,0.28)",
            border: "3px solid #383942",
            position: "relative",
          }}
        >
          <div style={{ width: "100%", height: "100%", borderRadius: 70 * sc, backgroundColor: "#0B0B10", overflow: "hidden", position: "relative", padding: 24 * sc }}>
            {children}
          </div>
        </div>
      )}

      {device === "desktop" && (
        <div
          style={{
            width: (isSplit ? 880 : 940) * sc,
            borderRadius: 24,
            backgroundColor: "#FFFFFF",
            border: "1.5px solid rgba(11,11,16,0.12)",
            boxShadow: "0 34px 80px rgba(11,11,16,0.16)",
            overflow: "hidden",
          }}
        >
          <div style={{ height: 48 * sc, padding: `0 ${20 * sc}px`, borderBottom: "1px solid rgba(11,11,16,0.08)", display: "flex", alignItems: "center", gap: 8 * sc }}>
            {["#FF5F56", "#FFBD2E", "#27C93F"].map((c) => (
              <div key={c} style={{ width: 12 * sc, height: 12 * sc, borderRadius: "50%", backgroundColor: c }} />
            ))}
            <div style={{ marginLeft: 14, flex: 1, height: 26 * sc, borderRadius: 8, backgroundColor: "#F2F2F6", display: "flex", alignItems: "center", paddingLeft: 12, fontFamily: MONO_FONT, fontSize: 13 * sc, color: "#5E5E68" }}>
              {urlLabel}
            </div>
          </div>
          <div style={{ padding: 26 * sc }}>{children}</div>
        </div>
      )}

      {device === "terminal" && (
        <div
          style={{
            width: 850 * sc,
            borderRadius: 24,
            backgroundColor: "#141418",
            border: "1.5px solid rgba(255,255,255,0.14)",
            boxShadow: "0 34px 80px rgba(11,11,16,0.22)",
            overflow: "hidden",
          }}
        >
          <div style={{ height: 48 * sc, padding: `0 ${20 * sc}px`, borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", gap: 8 * sc }}>
              {["#FF5F56", "#FFBD2E", "#27C93F"].map((c) => (
                <div key={c} style={{ width: 12 * sc, height: 12 * sc, borderRadius: "50%", backgroundColor: c }} />
              ))}
            </div>
            <div style={{ fontFamily: MONO_FONT, fontSize: 15 * sc, color: "#A2A2B0" }}>{urlLabel}</div>
            <div style={{ width: 42 * sc }} />
          </div>
          <div style={{ padding: 28 * sc }}>{children}</div>
        </div>
      )}
    </>
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: isSplit ? "row" : "column",
        alignItems: "center",
        justifyContent: "center",
        gap: (isSplit ? 84 : 32) * sc,
        width: (isSplit ? 1640 : 1120) * sc,
        transform: `translateY(${((1 - enterU) * 38).toFixed(1)}px) scale(${(0.95 + 0.05 * enterU).toFixed(4)})`,
        opacity: clamp01(enterU * 1.5),
      }}
    >
      {copyBlock}
      {hardware}
    </div>
  );
};

/* -------------------------------------------------------------------------
 * 6. BentoCapabilityWall (Rork Max / Richo Grid Density Showcase)
 * ------------------------------------------------------------------------- */
export type BentoItem = {
  title: string;
  sub: string;
  bg: string;
  ink: string;
  accent: string;
  glyph: GlyphName;
};

type BentoCapabilityWallProps = {
  items: readonly BentoItem[];
  startSec: number;
  wide?: boolean;
  sc?: number;
};

/** Vibrant animated Bento Capability Grid (3x3 vertical or 4x2 widescreen) for crisp wrap-ups. */
export const BentoCapabilityWall: React.FC<BentoCapabilityWallProps> = ({
  items,
  startSec,
  wide = false,
  sc = 1,
}) => {
  const t = useTimelineSec();
  const limit = wide ? 8 : 9;
  return (
    <div
      style={{
        width: (wide ? 1560 : 880) * sc,
        display: "grid",
        gridTemplateColumns: wide ? "repeat(4, 1fr)" : "repeat(3, 1fr)",
        gap: (wide ? 24 : 18) * sc,
      }}
    >
      {items.slice(0, limit).map((it, idx) => {
        const enter = prog(t, startSec + idx * 0.05, startSec + 0.34 + idx * 0.05, EASE_EXPO_OUT);
        return (
          <div
            key={it.title}
            style={{
              borderRadius: 24,
              backgroundColor: it.bg,
              color: it.ink,
              padding: `${24 * sc}px ${22 * sc}px`,
              minHeight: (wide ? 225 : 196) * sc,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              border: "1.5px solid rgba(11,11,16,0.08)",
              boxShadow: "0 18px 40px rgba(11,11,16,0.08)",
              transform: `scale(${(0.84 + 0.16 * enter).toFixed(3)}) translateY(${((1 - enter) * 26).toFixed(1)}px)`,
              opacity: clamp01(enter * 1.4),
            }}
          >
            <div
              style={{
                width: 48 * sc,
                height: 48 * sc,
                borderRadius: 14,
                backgroundColor: `${it.accent}22`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <KitGlyph name={it.glyph} size={24 * sc} color={it.accent} />
            </div>
            <div>
              <div style={{ fontFamily: SPACE_GROTESK_FONT, fontSize: (wide ? 28 : 25) * sc, fontWeight: 700, letterSpacing: "-0.02em" }}>
                {it.title}
              </div>
              <div style={{ fontFamily: SANS_FONT, fontSize: (wide ? 17 : 16) * sc, opacity: 0.72, marginTop: 4 }}>
                {it.sub}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------
 * 7. RadialConceptOrbit (Meshy 8.1s Orbital Card Wheel)
 * ------------------------------------------------------------------------- */
type RadialConceptOrbitProps = {
  items: readonly { title: string; bg: string; accent: string; glyph: GlyphName }[];
  centerHeadline: string;
  startSec: number;
  radiusPx?: number;
  sc?: number;
};

/** Smoothly rotating orbital wheel of vibrant preset/style tiles framing a bold center statement. */
export const RadialConceptOrbit: React.FC<RadialConceptOrbitProps> = ({
  items,
  centerHeadline,
  startSec,
  radiusPx = 330,
  sc = 1,
}) => {
  const t = useTimelineSec();
  const enter = prog(t, startSec, startSec + 0.45, EASE_EXPO_OUT);
  const spinDeg = (t - startSec) * 26;

  return (
    <div style={{ position: "relative", width: radiusPx * 2.6 * sc, height: radiusPx * 2.4 * sc, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {items.map((it, i) => {
        const ang = ((i / items.length) * 360 + spinDeg) * (Math.PI / 180);
        const cx = Math.cos(ang) * radiusPx * sc * enter;
        const cy = Math.sin(ang) * radiusPx * sc * enter;
        return (
          <div
            key={it.title}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 124 * sc,
              height: 124 * sc,
              marginLeft: -62 * sc,
              marginTop: -62 * sc,
              borderRadius: 22 * sc,
              backgroundColor: it.bg,
              border: `2px solid ${it.accent}66`,
              boxShadow: "0 20px 44px rgba(0,0,0,0.34)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8 * sc,
              transform: `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) scale(${enter.toFixed(3)})`,
              opacity: clamp01(enter * 1.3),
            }}
          >
            <KitGlyph name={it.glyph} size={34 * sc} color={it.accent} />
            <div style={{ fontFamily: SANS_FONT, fontSize: 13 * sc, fontWeight: 700, color: "#FFFFFF" }}>{it.title}</div>
          </div>
        );
      })}
      <div
        style={{
          width: 410 * sc,
          textAlign: "center",
          fontFamily: SANS_FONT,
          fontSize: 44 * sc,
          fontWeight: 700,
          lineHeight: 1.08,
          letterSpacing: "-0.03em",
          color: "#FFFFFF",
          opacity: enter,
          zIndex: 10,
        }}
      >
        {centerHeadline}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------
 * 8. KineticTypeSweep (Edge-to-Edge Tracking Widescreen Headline)
 * ------------------------------------------------------------------------- */
type KineticTypeSweepProps = {
  text: string;
  startSec: number;
  endSec: number;
  color?: string;
  sc?: number;
};

/** Colossal edge-to-edge single-line kinetic display typography sweeping cleanly horizontally. */
export const KineticTypeSweep: React.FC<KineticTypeSweepProps> = ({
  text,
  startSec,
  endSec,
  color = "#0B0B10",
  sc = 1,
}) => {
  const t = useTimelineSec();
  const u = prog(t, startSec, endSec, EASE_IO);
  const shiftX = (0.35 - u) * 520 * sc;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <div
        style={{
          fontFamily: SANS_FONT,
          fontSize: 170 * sc,
          fontWeight: 800,
          letterSpacing: "-0.045em",
          lineHeight: 0.94,
          color,
          whiteSpace: "nowrap",
          transform: `translateX(${shiftX.toFixed(1)}px)`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------
 * 7. InfinitePortalTunnel (n8n Exponential Concentric Z-Tunnel Exit)
 * ------------------------------------------------------------------------- */
type InfinitePortalTunnelProps = {
  progress: number;
  primaryHex?: string;
  accentHex?: string;
  bgHex?: string;
  ringCount?: number;
};

/** Volumetric layered 3D-shaded portal tunnel rushing smoothly toward the viewer on match-cut exits. */
export const InfinitePortalTunnel: React.FC<InfinitePortalTunnelProps> = ({
  progress,
  primaryHex = "#C855F7",
  accentHex = "#FF8E6E",
  bgHex = "#0B0614",
  ringCount = 12,
}) => {
  const p = clamp01(progress);
  const travel = p * 5.8;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(64% 58% at 50% 50%, ${accentHex}AA 0%, ${primaryHex}88 32%, ${bgHex} 84%)`,
        overflow: "hidden",
      }}
    >
      {Array.from({ length: ringCount }, (_, i) => {
        const depth = ((i - (travel % 1)) + ringCount) % ringCount;
        const scRing = 0.14 * Math.pow(1.44, ringCount - depth);
        const rot = (depth - ringCount * 0.5) * 1.4 + p * 14;
        const alpha = clamp01((depth / ringCount) * 1.55) * (1 - clamp01((scRing - 4.2) / 2.2));
        const isWarm = i % 2 === 1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 640,
              height: 400,
              borderRadius: 68,
              background: isWarm
                ? `radial-gradient(circle at 50% 50%, transparent 48%, rgba(255, 142, 110, 0.14) 78%, rgba(36, 12, 66, 0.85) 100%)`
                : `radial-gradient(circle at 50% 50%, transparent 48%, rgba(200, 85, 247, 0.16) 78%, rgba(16, 8, 34, 0.88) 100%)`,
              border: `2.5px solid ${isWarm ? accentHex : primaryHex}CC`,
              boxShadow: `0 0 55px rgba(0, 0, 0, 0.62), inset 0 0 42px ${isWarm ? accentHex : primaryHex}44`,
              transform: `translate(-50%, -50%) scale(${scRing.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
              opacity: alpha,
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* Luminous core fog glow */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(28% 28% at 50% 50%, rgba(255, 245, 238, ${(0.28 + 0.35 * p).toFixed(2)}) 0%, ${primaryHex}33 45%, transparent 80%)`,
          pointerEvents: "none",
        }}
      />

      {/* Specular glossy orbs flying past along tunnel edges */}
      {[0, 1, 2, 3].map((oi) => {
        const u = ((p * 1.45 + oi * 0.25) % 1);
        const ang = oi * 1.57 + p * 1.2;
        const dist = (0.22 + (u ** 1.4) * 2.2);
        const radiusX = Math.cos(ang) * 420 * dist;
        const radiusY = Math.sin(ang) * 250 * dist;
        const orbSize = (36 + u * 150);
        return (
          <div
            key={oi}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: orbSize,
              height: orbSize,
              borderRadius: "50%",
              background: `radial-gradient(35% 32% at 32% 30%, #FFFFFF 0%, ${oi % 2 === 0 ? accentHex : primaryHex} 52%, #140826 100%)`,
              boxShadow: `0 0 36px ${oi % 2 === 0 ? accentHex : primaryHex}88`,
              transform: `translate(calc(-50% + ${radiusX.toFixed(1)}px), calc(-50% + ${radiusY.toFixed(1)}px))`,
              opacity: Math.sin(u * Math.PI),
              pointerEvents: "none",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------
 * 8. v4.0 Commercial UI & Tactile OS Motion Primitives
 *    (EDITKIT + Nava OS + LunariaOS Reference Grammar)
 * ------------------------------------------------------------------------- */
type SoftHorizonOpeningProps = {
  lines: readonly string[];
  horizonSec: number;
  openSec: number;
  endSec: number;
  glowHex?: string;
  bgHex?: string;
  sc?: number;
};

/** Nava OS style dark blank-page opening whose razor horizon light beam splits upward into the main OS canvas. */
export const SoftHorizonOpening: React.FC<SoftHorizonOpeningProps> = ({
  lines,
  horizonSec,
  openSec,
  endSec,
  glowHex = "#8EC5FF",
  bgHex = "#07090F",
  sc = 1,
}) => {
  const t = useTimelineSec();
  if (t >= endSec) return null;

  const beamW = prog(t, horizonSec, openSec, EASE_EXPO_OUT);
  const splitV = prog(t, openSec, endSec, EASE_QUART_IN);
  const swapIdx = t < (horizonSec * 0.55) ? 0 : Math.min(lines.length - 1, 1);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 45, overflow: "hidden" }}>
      {/* Upper dark curtain sliding up as horizon opens */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: "50%",
          backgroundColor: bgHex,
          transform: `translateY(${(-splitV * 100).toFixed(2)}%)`,
        }}
      />
      {/* Lower dark curtain sliding down */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "50%",
          backgroundColor: bgHex,
          transform: `translateY(${(splitV * 100).toFixed(2)}%)`,
        }}
      />

      {/* Subtle ambient backlight breath & baseline-revealed intro copy fading cleanly before horizon beam slices */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(52% 42% at 50% ${(50 + Math.sin(t * 1.4) * 3).toFixed(1)}%, ${glowHex}18 0%, transparent 72%)`,
          opacity: clamp01(0.65 + 0.35 * Math.sin(t * 2.1)) * clamp01(1 - splitV * 2.5),
          pointerEvents: "none",
        }}
      />
      {splitV < 0.35 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: clamp01(1 - splitV * 3.2) * (1 - prog(t, horizonSec - 0.14, horizonSec + 0.16, EASE_IO)),
          }}
        >
          <div style={{ overflow: "hidden", padding: `6px ${16 * sc}px` }}>
            <div
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 500,
                fontSize: 44 * sc,
                letterSpacing: "-0.025em",
                color: "#F1F5F9",
                transform: `translateY(${((1 - prog(t, swapIdx === 0 ? 0.05 : horizonSec * 0.55, swapIdx === 0 ? 0.45 : horizonSec * 0.55 + 0.35, EASE_EXPO_OUT)) * 38).toFixed(1)}px) scale(${(0.985 + 0.015 * clamp01(t / Math.max(0.1, horizonSec))).toFixed(4)})`,
              }}
            >
              {lines[swapIdx] ?? ""}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Razor light horizon line expanding along center */}
      {beamW > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: `${(beamW * 100).toFixed(1)}%`,
            height: 3 + splitV * 18,
            transform: "translate(-50%, -50%)",
            background: `linear-gradient(90deg, transparent 0%, ${glowHex} 18%, #FFFFFF 50%, ${glowHex} 82%, transparent 100%)`,
            boxShadow: `0 0 ${28 + splitV * 60}px ${glowHex}`,
            opacity: clamp01(beamW * 2) * clamp01(1 - splitV * 0.85),
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export type CursorWaypoint = {
  t: number;
  x: number;
  y: number;
  click?: boolean;
  variant?: "arrow" | "hand";
  straight?: boolean;
};

/** Pure helper returning exact cursor hotspot position, press dip, and pointer variant for shared-container UI locking. */
export const computeCursorState = (
  waypoints: readonly CursorWaypoint[],
  t: number,
  sc = 1,
  defaultVariant: "arrow" | "hand" = "arrow",
) => {
  if (waypoints.length === 0 || t < waypoints[0].t) {
    return {
      visible: false,
      x: 0,
      y: 0,
      rotDeg: 0,
      pressDip: 0,
      variant: defaultVariant,
    };
  }

  let curX = waypoints[waypoints.length - 1].x;
  let curY = waypoints[waypoints.length - 1].y;
  let rotDeg = 0;
  let activeVariant: "arrow" | "hand" = waypoints[waypoints.length - 1].variant ?? defaultVariant;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    if (t <= b.t) {
      const u = prog(t, a.t, b.t, EASE_IO);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const arcBow = b.straight ? 0 : Math.min(28 * sc, Math.hypot(dx, dy) * 0.08) * Math.sin(u * Math.PI);
      curX = a.x + dx * u;
      curY = a.y + dy * u - arcBow;
      rotDeg = b.straight ? 0 : Math.max(-14, Math.min(14, (dx / Math.max(80, Math.abs(dx) + Math.abs(dy))) * 12 * Math.sin(u * Math.PI)));
      activeVariant = u > 0.72 && b.variant ? b.variant : (a.variant ?? defaultVariant);
      break;
    }
  }

  let pressDip = 0;
  for (const wp of waypoints) {
    if (!wp.click) continue;
    const dt = t - wp.t;
    if (dt >= -0.04 && dt <= 0.14) {
      pressDip = Math.max(pressDip, Math.sin(clamp01((dt + 0.04) / 0.18) * Math.PI));
    }
  }

  return {
    visible: true,
    x: curX,
    y: curY,
    rotDeg,
    pressDip,
    variant: activeVariant,
  };
};

type InteractiveCursorLayerProps = {
  waypoints: readonly CursorWaypoint[];
  accentHex?: string;
  sc?: number;
  variant?: "arrow" | "hand";
  exitAt?: number;
};

/** Smooth outlined OS cursor traveling along curved waypoints with tactile press scale, variant switching, and clean exit fade. */
export const InteractiveCursorLayer: React.FC<InteractiveCursorLayerProps> = ({
  waypoints,
  accentHex = "#3B82F6",
  sc = 1,
  variant = "arrow",
  exitAt,
}) => {
  const t = useTimelineSec();
  if (waypoints.length === 0 || t < waypoints[0].t) return null;
  if (exitAt !== undefined && t > exitAt + 0.24) return null;
  const exitOpacity = exitAt !== undefined ? 1 - prog(t, exitAt, exitAt + 0.22, EASE_OUT) : 1;

  let curX = waypoints[waypoints.length - 1].x;
  let curY = waypoints[waypoints.length - 1].y;
  let rotDeg = 0;
  let activeVariant: "arrow" | "hand" = waypoints[waypoints.length - 1].variant ?? variant;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    if (t <= b.t) {
      const u = prog(t, a.t, b.t, EASE_IO);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const arcBow = b.straight ? 0 : Math.min(28 * sc, Math.hypot(dx, dy) * 0.08) * Math.sin(u * Math.PI);
      curX = a.x + dx * u;
      curY = a.y + dy * u - arcBow;
      rotDeg = b.straight ? 0 : Math.max(-14, Math.min(14, (dx / Math.max(80, Math.abs(dx) + Math.abs(dy))) * 12 * Math.sin(u * Math.PI)));
      activeVariant = u > 0.72 && b.variant ? b.variant : (a.variant ?? variant);
      break;
    }
  }

  let pressDip = 0;
  let activeClick: CursorWaypoint | null = null;
  for (const wp of waypoints) {
    if (!wp.click) continue;
    const dtClick = t - wp.t;
    if (dtClick >= -0.02 && dtClick <= 0.42) {
      if (dtClick >= 0 && dtClick < 0.16) {
        pressDip = Math.max(pressDip, Math.sin((dtClick / 0.16) * Math.PI));
      }
      if (dtClick >= 0) activeClick = wp;
    }
  }

  const rippleU = activeClick ? clamp01((t - activeClick.t) / 0.40) : 0;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 75, opacity: exitOpacity }}>
      {activeClick && rippleU > 0 && rippleU < 1 && (
        <div
          style={{
            position: "absolute",
            left: activeClick.x * sc,
            top: activeClick.y * sc,
            width: 58 * sc,
            height: 58 * sc,
            borderRadius: "50%",
            border: `2.5px solid ${accentHex}`,
            transform: `translate(-50%, -50%) scale(${(0.32 + rippleU * 1.15).toFixed(3)})`,
            opacity: (1 - rippleU) * 0.72,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          left: curX * sc,
          top: curY * sc,
          transform:
            activeVariant === "hand"
              ? `translate(${(-12 * (38 / 32) * sc).toFixed(2)}px, ${(-3 * (38 / 32) * sc).toFixed(2)}px) rotate(${(rotDeg * 0.65).toFixed(2)}deg) scale(${(1 - pressDip * 0.12).toFixed(3)})`
              : `translate(${(-4 * (32 / 28) * sc).toFixed(2)}px, ${(-3 * (36 / 32) * sc).toFixed(2)}px) rotate(${rotDeg.toFixed(2)}deg) scale(${(1 - pressDip * 0.14).toFixed(3)})`,
          filter: "drop-shadow(0 8px 14px rgba(10,12,20,0.34))",
        }}
      >
        {activeVariant === "hand" ? (
          <svg width={38 * sc} height={38 * sc} viewBox="0 0 32 32" fill="none">
            <path
              d="M12 3C13.3 3 14.3 4.0 14.3 5.3V13.1C14.9 12.6 15.7 12.4 16.5 12.6C17.4 12.8 18.0 13.4 18.3 14.1C18.9 13.6 19.7 13.4 20.5 13.6C21.5 13.9 22.1 14.7 22.2 15.6C22.8 15.2 23.6 15.2 24.4 15.5C25.4 15.9 26.0 16.9 26.0 18.0V22.4C26.0 26.4 22.8 29.2 18.7 29.2H15.2C12.8 29.2 10.6 28.1 9.2 26.1L5.6 20.9C4.9 19.9 5.2 18.4 6.2 17.7C7.2 17.0 8.6 17.2 9.4 18.2L9.7 18.6V5.3C9.7 4.0 10.7 3 12 3Z"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg width={32 * sc} height={36 * sc} viewBox="0 0 28 32" fill="none">
            <path
              d="M4 3L4 24.5L9.8 19.2L14.2 28.2L18.1 26.3L13.7 17.3L22.5 17.3L4 3Z"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
    </div>
  );
};

type KeycapShortcutRowProps = {
  keys: readonly string[];
  pressSec: number;
  dark?: boolean;
  sc?: number;
};

/** Physical 3D beveled keycap props depressing in sync with shortcut trigger foley. */
export const KeycapShortcutRow: React.FC<KeycapShortcutRowProps> = ({
  keys,
  pressSec,
  dark = false,
  sc = 1,
}) => {
  const t = useTimelineSec();
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 * sc }}>
      {keys.map((label, i) => {
        const tapStart = pressSec + i * 0.06;
        const tapDt = t - tapStart;
        const down = tapDt >= 0 && tapDt <= 0.24 ? Math.sin((tapDt / 0.24) * Math.PI) : 0;
        const wide = label.length > 4;
        return (
          <div
            key={`${label}-${i}`}
            style={{
              minWidth: (wide ? 132 : 84) * sc,
              height: 76 * sc,
              padding: `0 ${26 * sc}px`,
              borderRadius: 18 * sc,
              background: dark
                ? "linear-gradient(180deg, #272B36 0%, #171A22 100%)"
                : "linear-gradient(180deg, #FFFFFF 0%, #ECEEF2 100%)",
              border: dark ? "1.5px solid rgba(255,255,255,0.16)" : "1.5px solid rgba(15,23,42,0.12)",
              boxShadow: dark
                ? `0 ${(9 - down * 5).toFixed(1)}px 0 #0B0D12, 0 ${(18 - down * 8).toFixed(1)}px 32px rgba(0,0,0,0.45)`
                : `0 ${(8 - down * 5).toFixed(1)}px 0 #CBD5E1, 0 ${(16 - down * 7).toFixed(1)}px 28px rgba(15,23,42,0.14)`,
              transform: `translateY(${(down * 5).toFixed(1)}px) scale(${(1 - down * 0.03).toFixed(3)})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: SANS_FONT,
              fontWeight: 600,
              fontSize: 24 * sc,
              letterSpacing: "-0.015em",
              color: dark ? "#F8FAFC" : "#0F172A",
            }}
          >
            {label}
          </div>
        );
      })}
    </div>
  );
};

type StudioCaptionFooterProps = {
  tag?: string;
  text: string;
  startSec: number;
  dark?: boolean;
  sc?: number;
};

/** Minimal whisper-clean architectural bottom caption strip with zero noisy floating badge clutter. */
export const StudioCaptionFooter: React.FC<StudioCaptionFooterProps> = ({
  tag,
  text,
  startSec,
  dark = false,
  sc = 1,
}) => {
  const t = useTimelineSec();
  const inU = prog(t, startSec, startSec + 0.34, EASE_EXPO_OUT);
  if (inU <= 0.01) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 36 * sc,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6 * sc,
        pointerEvents: "none",
        zIndex: 60,
        opacity: inU,
        transform: `translateY(${((1 - inU) * 16).toFixed(1)}px)`,
      }}
    >
      {tag && (
        <div
          style={{
            fontFamily: MONO_FONT,
            fontWeight: 600,
            fontSize: 12 * sc,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: dark ? "rgba(241,245,249,0.52)" : "rgba(15,23,42,0.48)",
          }}
        >
          {tag}
        </div>
      )}
      <div
        style={{
          fontFamily: SANS_FONT,
          fontWeight: 500,
          fontSize: 22 * sc,
          letterSpacing: "-0.015em",
          color: dark ? "#F8FAFC" : "#0F172A",
        }}
      >
        {text}
      </div>
    </div>
  );
};

type AutoTilingSplitStageProps = {
  tileSec: number;
  leftChild: React.ReactNode;
  rightChild: React.ReactNode;
  stageWidth?: number;
  stageHeight?: number;
  gapPx?: number;
  sc?: number;
};

/** Nava OS style smooth auto-tiling layout: primary window slides cleanly to 48% left while companion springs into 48% right. */
export const AutoTilingSplitStage: React.FC<AutoTilingSplitStageProps> = ({
  tileSec,
  leftChild,
  rightChild,
  stageWidth = 1480,
  stageHeight = 760,
  gapPx = 28,
  sc = 1,
}) => {
  const t = useTimelineSec();
  const tileU = prog(t, tileSec, tileSec + 0.48, EASE_EXPO_OUT);
  const W = stageWidth * sc;
  const H = stageHeight * sc;
  const gap = gapPx * sc;
  const singleW = W * 0.72;
  const halfW = (W - gap) * 0.5;
  const curLeftW = singleW + (halfW - singleW) * tileU;
  const curLeftX = ((W - singleW) * 0.5) * (1 - tileU);
  const rightX = curLeftW + gap + (1 - tileU) * 120 * sc;

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <div
        style={{
          position: "absolute",
          left: curLeftX,
          top: 0,
          width: curLeftW,
          height: H,
        }}
      >
        {leftChild}
      </div>
      {tileU > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: rightX,
            top: 0,
            width: halfW,
            height: H,
            opacity: clamp01(tileU * 1.4),
            transform: `scale(${(0.92 + 0.08 * tileU).toFixed(3)})`,
          }}
        >
          {rightChild}
        </div>
      )}
    </div>
  );
};

/* =========================================================================
 * v5.0 Google Motion Craft Primitives (Interactive Slot Morph, Chevron Carry,
 * Concentric Orbits, Glyph-to-Dot Morph & Connected Shape Playfield)
 * ========================================================================= */

export type InlineDropdownOption = {
  id: string;
  label: string;
  color: string;
  badge?: string;
};

type InlineSlotTypingMorphProps = {
  prefixText: string;
  pillLabel: string;
  slotWords: readonly string[];
  dropdownOptions: readonly InlineDropdownOption[];
  morphAt: number;
  dropdownOpenAt: number;
  dropdownSelectAt: number;
  selectedIdx?: number;
  pillStartCenter?: { x: number; y: number };
  pillAnchorCenter?: { x: number; y: number };
  accentHex?: string;
  inkHex?: string;
  mutedHex?: string;
  surfaceHex?: string;
  cursor?: { visible: boolean; x: number; y: number; pressDip: number };
  width?: number;
  height?: number;
  children?: React.ReactNode;
};

/** Computes exact shared container centers for InlineSlotTypingMorph controls so cursor hits dead-center. */
export const getInlineMorphTargets = (
  pillAnchorCenter = { x: 960, y: 390 },
  rowCount = 3,
  rowHeight = 64,
) => {
  const pillScaledH = 78 * 1.16;
  const menuTop = pillAnchorCenter.y + pillScaledH * 0.5 + 18;
  const menuPaddingTop = 12;
  const rows = Array.from({ length: rowCount }, (_, i) => ({
    x: pillAnchorCenter.x,
    y: menuTop + menuPaddingTop + i * rowHeight + rowHeight * 0.5,
  }));
  return {
    pill: pillAnchorCenter,
    menuTop,
    rowHeight,
    rows,
  };
};

/** Editorial sentence with rolling slot deliverables whose inline UI pill glides to exact center coordinates & opens a Material dropdown. */
export const InlineSlotTypingMorph: React.FC<InlineSlotTypingMorphProps> = ({
  prefixText,
  pillLabel,
  slotWords,
  morphAt,
  dropdownOpenAt,
  dropdownSelectAt,
  selectedIdx = 1,
  pillStartCenter = { x: 892, y: 540 },
  pillAnchorCenter = { x: 960, y: 390 },
  accentHex = "#1A73E8",
  inkHex = "#111827",
  mutedHex = "#4B5563",
  surfaceHex = "#FFFFFF",
  cursor,
  dropdownOptions,
  width = 1920,
  height = 1080,
  children,
}: InlineSlotTypingMorphProps & { dropdownOptions: readonly InlineDropdownOption[] }) => {
  const t = useTimelineSec();
  const rowH = 64;
  const pillW = 246;
  const pillH = 78;

  const pMorph = prog(t, morphAt, morphAt + 0.44, EASE_IO);
  const pDrop = prog(t, dropdownOpenAt, dropdownOpenAt + 0.34, EASE_SNAP);
  const pSelect = prog(t, dropdownSelectAt, dropdownSelectAt + 0.24, EASE_OUT);

  const curPillX = pillStartCenter.x + (pillAnchorCenter.x - pillStartCenter.x) * pMorph;
  const curPillY = pillStartCenter.y + (pillAnchorCenter.y - pillStartCenter.y) * pMorph;
  const curScale = 1 + 0.16 * pMorph;

  // Cycle rolling slot words cleanly before morph
  const cycleSec = Math.max(0.1, morphAt) / Math.max(1, slotWords.length);
  const rawIdx = Math.min(slotWords.length - 1, Math.floor(Math.max(0, t - 0.15) / cycleSec));
  const localSlotU = clamp01(((t - 0.15) % cycleSec) / 0.22);
  const wordSlideY = (1 - EASE_OUT(localSlotU)) * 22;

  const pillHover =
    cursor && cursor.visible
      ? Math.hypot(cursor.x - curPillX, cursor.y - curPillY) < 135
      : false;
  const pillDepress = pillHover ? cursor!.pressDip : 0;

  const targets = getInlineMorphTargets(pillAnchorCenter, dropdownOptions.length, rowH);
  const menuW = 338;
  const menuH = 24 + dropdownOptions.length * rowH;
  const menuLeft = pillAnchorCenter.x - menuW * 0.5;

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        overflow: "hidden",
      }}
    >
      {/* Left flanking editorial phrase */}
      <div
        style={{
          position: "absolute",
          right: width - (pillStartCenter.x - pillW * 0.5 - 24) + pMorph * 86,
          top: pillStartCenter.y - 38,
          height: 76,
          display: "flex",
          alignItems: "center",
          fontFamily: SPACE_GROTESK_FONT,
          fontSize: 54,
          fontWeight: 500,
          letterSpacing: "-0.025em",
          color: inkHex,
          opacity: 1 - pMorph,
          whiteSpace: "nowrap",
        }}
      >
        {prefixText}
      </div>

      {/* Right rolling deliverable slot */}
      <div
        style={{
          position: "absolute",
          left: pillStartCenter.x + pillW * 0.5 + 24 + pMorph * 86,
          top: pillStartCenter.y - 38,
          height: 76,
          display: "flex",
          alignItems: "center",
          fontFamily: SPACE_GROTESK_FONT,
          fontSize: 54,
          fontWeight: 700,
          letterSpacing: "-0.025em",
          color: accentHex,
          opacity: (1 - pMorph) * clamp01(localSlotU * 1.6),
          transform: `translateY(${wordSlideY.toFixed(1)}px)`,
          whiteSpace: "nowrap",
        }}
      >
        {slotWords[rawIdx]}
      </div>

      {/* Morphing tactile pill button pinned at exact center (curPillX, curPillY) */}
      <div
        style={{
          position: "absolute",
          left: curPillX - pillW * 0.5,
          top: curPillY - pillH * 0.5,
          width: pillW,
          height: pillH,
          borderRadius: 999,
          background: pillHover || pDrop > 0.05 ? surfaceHex : "#FFFFFF",
          border: `2px solid ${pillHover || pDrop > 0.05 ? accentHex : "rgba(15,23,42,0.14)"}`,
          boxShadow: pillHover
            ? `0 22px 44px -10px rgba(26,115,232,0.28), 0 0 0 6px rgba(26,115,232,0.12)`
            : "0 16px 36px -12px rgba(15,23,42,0.16)",
          transform: `scale(${(curScale * (1 - pillDepress * 0.07)).toFixed(3)})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 999,
            background: accentHex,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: SANS_FONT,
            fontSize: 22,
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          +
        </div>
        <span
          style={{
            fontFamily: SPACE_GROTESK_FONT,
            fontSize: 30,
            fontWeight: 700,
            color: inkHex,
            letterSpacing: "-0.015em",
          }}
        >
          {pillLabel}
        </span>
      </div>

      {/* Material vertical dropdown opening right below anchor */}
      {pDrop > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: menuLeft,
            top: targets.menuTop,
            width: menuW,
            height: menuH,
            borderRadius: 24,
            background: surfaceHex,
            border: "1.5px solid rgba(15,23,42,0.10)",
            boxShadow: "0 30px 64px -16px rgba(15,23,42,0.22)",
            padding: "12px",
            boxSizing: "border-box",
            opacity: clamp01(pDrop * 1.4),
            transform: `translateY(${((1 - pDrop) * -14).toFixed(1)}px) scaleY(${(0.86 + 0.14 * pDrop).toFixed(3)})`,
            transformOrigin: "top center",
          }}
        >
          {dropdownOptions.map((opt, idx) => {
            const rCenter = targets.rows[idx];
            const isHovered =
              cursor && cursor.visible
                ? Math.abs(cursor.y - rCenter.y) < rowH * 0.45 && Math.abs(cursor.x - rCenter.x) < menuW * 0.48
                : false;
            const isSelected = idx === selectedIdx && pSelect > 0.05;
            const rowPress = isHovered || isSelected ? (cursor?.pressDip ?? 0) : 0;
            return (
              <div
                key={opt.id}
                style={{
                  height: rowH,
                  borderRadius: 15,
                  padding: "0 16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: isSelected
                    ? `${opt.color}1C`
                    : isHovered
                      ? "rgba(26,115,232,0.08)"
                      : "transparent",
                  transform: `scale(${(1 - rowPress * 0.028).toFixed(3)})`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 7,
                      background: opt.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        width: 0,
                        height: 0,
                        borderTop: "5px solid transparent",
                        borderBottom: "5px solid transparent",
                        borderLeft: "8px solid #FFFFFF",
                        marginLeft: 2,
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontFamily: SANS_FONT,
                      fontSize: 22,
                      fontWeight: isHovered || isSelected ? 700 : 600,
                      color: isSelected ? opt.color : inkHex,
                    }}
                  >
                    {opt.label}
                  </span>
                </div>
                {opt.badge && (
                  <span
                    style={{
                      fontFamily: MONO_FONT,
                      fontSize: 13,
                      fontWeight: 700,
                      color: mutedHex,
                      background: "rgba(15,23,42,0.05)",
                      padding: "4px 9px",
                      borderRadius: 8,
                    }}
                  >
                    {opt.badge}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {children}
    </div>
  );
};

type ChevronShapeCarryWipeProps = {
  startAt: number;
  duration?: number;
  mode?: "chevrons" | "nested-frames" | "iris-circle";
  originX?: number;
  originY?: number;
  colors?: readonly [string, string, string];
  width?: number;
  height?: number;
  children?: React.ReactNode;
};

/** Google-grade geometric transition wipe carrying in the next scene via cascading triangles, nested rounded portals, or radial iris. */
export const ChevronShapeCarryWipe: React.FC<ChevronShapeCarryWipeProps> = ({
  startAt,
  duration = 0.62,
  mode = "chevrons",
  originX = 960,
  originY = 540,
  colors = ["#1A73E8", "#34A853", "#F8FAFC"],
  width = 1920,
  height = 1080,
  children,
}) => {
  const t = useTimelineSec();
  const clipId = useId();
  const u = clamp01((t - startAt) / Math.max(0.12, duration));
  if (u <= 0) return null;

  if (mode === "iris-circle") {
    const rad = Math.max(0, EASE_EXPO_OUT(u) * Math.hypot(width, height));
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <clipPath id={clipId}>
              <circle cx={originX} cy={originY} r={rad} />
            </clipPath>
          </defs>
          {u < 0.96 && (
            <circle
              cx={originX}
              cy={originY}
              r={rad + 14}
              fill="none"
              stroke={colors[0]}
              strokeWidth={18 * (1 - u)}
              opacity={0.9 * (1 - u * 0.5)}
            />
          )}
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `circle(${rad.toFixed(1)}px at ${originX}px ${originY}px)`,
          }}
        >
          {children}
        </div>
      </AbsoluteFill>
    );
  }

  if (mode === "nested-frames") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {[0, 1, 2].map((idx) => {
          const lu = clamp01((u - idx * 0.11) / 0.68);
          if (lu <= 0) return null;
          const sc = 0.16 + EASE_EXPO_OUT(lu) * 1.16;
          const rad = Math.max(0, 112 - EASE_OUT(lu) * 112);
          const w = width * Math.min(1.04, sc);
          const h = height * Math.min(1.04, sc);
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: width * 0.5 - w * 0.5,
                top: height * 0.5 - h * 0.5,
                width: w,
                height: h,
                borderRadius: sc > 0.99 ? 0 : rad,
                overflow: "hidden",
                background: colors[idx % colors.length],
                boxShadow: "0 24px 64px rgba(15,23,42,0.22)",
              }}
            >
              {idx === 2 && (
                <div style={{ width: "100%", height: "100%" }}>
                  {children}
                </div>
              )}
            </div>
          );
        })}
      </AbsoluteFill>
    );
  }

  // Default: "chevrons" - 3 cascading Google chevron wedges expanding from clicked UI origin
  const finalReveal = clamp01((u - 0.42) / 0.46);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {u < 0.99 && (
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          {colors.slice(0, 2).map((col, idx) => {
            const cu = EASE_EXPO_OUT(clamp01((u - idx * 0.09) / 0.78));
            const tipX = originX + (width + 620 - originX) * cu;
            const tailX = originX - cu * 1650;
            const spread = 90 + cu * 1350;
            const pts = `${tailX},${originY - spread} ${tipX},${originY} ${tailX},${originY + spread}`;
            return <polygon key={col + idx} points={pts} fill={col} />;
          })}
        </svg>
      )}
      {finalReveal > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `polygon(0% 0%, ${(EASE_EXPO_OUT(finalReveal) * 145).toFixed(1)}% 0%, ${(EASE_EXPO_OUT(finalReveal) * 165).toFixed(1)}% 50%, ${(EASE_EXPO_OUT(finalReveal) * 145).toFixed(1)}% 100%, 0% 100%)`,
          }}
        >
          {children}
        </div>
      )}
    </AbsoluteFill>
  );
};

type ConcentricOrbitRingsProps = {
  cx?: number;
  cy?: number;
  baseRadius?: number;
  colors?: readonly [string, string, string, string];
  opacity?: number;
  speed?: number;
  strokeWidth?: number;
  width?: number;
  height?: number;
};

/** Continuous multi-ring opposing SVG orbital blueprint behind floating UI cards & nodes. */
export const ConcentricOrbitRings: React.FC<ConcentricOrbitRingsProps> = ({
  cx = 960,
  cy = 540,
  baseRadius = 210,
  colors = ["#1A73E8", "#34A853", "#FBBC04", "#EA4335"],
  opacity = 0.55,
  speed = 1,
  strokeWidth = 2.5,
  width = 1920,
  height = 1080,
}) => {
  const t = useTimelineSec();
  const r1 = baseRadius;
  const r2 = baseRadius * 1.48;
  const r3 = baseRadius * 1.96;
  const r4 = baseRadius * 2.48;
  const rot1 = t * 24 * speed;
  const rot2 = -t * 17 * speed;
  const rot3 = t * 11 * speed;
  const rot4 = -t * 29 * speed;
  const breath = 1 + Math.sin(t * 2.2) * 0.018;

  return (
    <svg
      width={width}
      height={height}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity,
      }}
    >
      <g transform={`translate(${cx} ${cy}) scale(${breath.toFixed(4)}) translate(${-cx} ${-cy})`}>
        <circle
          cx={cx}
          cy={cy}
          r={r1}
          fill="none"
          stroke={colors[0]}
          strokeWidth={strokeWidth}
          strokeDasharray="18 14"
          transform={`rotate(${rot1.toFixed(2)} ${cx} ${cy})`}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r2}
          fill="none"
          stroke={colors[1]}
          strokeWidth={strokeWidth}
          strokeDasharray="6 14"
          strokeLinecap="round"
          transform={`rotate(${rot2.toFixed(2)} ${cx} ${cy})`}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r3}
          fill="none"
          stroke={colors[2]}
          strokeWidth={strokeWidth * 0.85}
          strokeDasharray="110 26 24 26"
          strokeLinecap="round"
          transform={`rotate(${rot3.toFixed(2)} ${cx} ${cy})`}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r4}
          fill="none"
          stroke={colors[3]}
          strokeWidth={strokeWidth * 1.1}
          strokeDasharray="165 65 40 65"
          strokeLinecap="round"
          transform={`rotate(${rot4.toFixed(2)} ${cx} ${cy})`}
        />
      </g>
    </svg>
  );
};

type KineticGlyphDotMorphProps = {
  text: string;
  startAt: number;
  morphAt: number;
  dotColors?: readonly string[];
  fontSize?: number;
  inkHex?: string;
  reticleWord?: string;
  reticleAt?: number;
  clickAt?: number;
  reticleColor?: string;
  cursor?: { visible: boolean; x: number; y: number; pressDip: number };
  width?: number;
  height?: number;
};

/** Google Cloud-style display typography where characters morph sequentially into hopping 4-color dots and resolve into a crisp bounding reticle. */
export const KineticGlyphDotMorph: React.FC<KineticGlyphDotMorphProps> = ({
  text,
  startAt,
  morphAt,
  dotColors = ["#4285F4", "#EA4335", "#FBBC04", "#34A853"],
  fontSize = 116,
  inkHex = "#F8FAFC",
  reticleWord = "Ship it.",
  reticleAt = morphAt + 0.85,
  clickAt = morphAt + 1.25,
  reticleColor = "#F8FAFC",
  cursor,
  width = 1920,
  height = 1080,
}) => {
  const t = useTimelineSec();
  const letters = Array.from(text);
  const enterU = prog(t, startAt, startAt + 0.34, EASE_SNAP);
  const reticleU = prog(t, reticleAt, reticleAt + 0.42, EASE_EXPO_OUT);
  const squeezeU = prog(t, reticleAt + 0.14, clickAt, EASE_SNAP);
  const clickPulse = Math.sin(clamp01((t - clickAt + 0.04) / 0.24) * Math.PI);
  const letterFade = 1 - clamp01((t - (reticleAt - 0.18)) / 0.22);

  const trackEm = 0.38 - squeezeU * 0.41;
  const cursorPress = cursor?.pressDip ?? clickPulse;

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Sequential letter -> hopping Material dot sequence */}
      {letterFade > 0.01 && (
        <div
          style={{
            position: "absolute",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            opacity: enterU * letterFade,
            transform: `translateY(${((1 - enterU) * 28).toFixed(1)}px)`,
          }}
        >
          {letters.map((ch, idx) => {
            if (ch === " ") {
              return <div key={idx} style={{ width: fontSize * 0.34 }} />;
            }
            const lu = prog(t, morphAt + idx * 0.032, morphAt + idx * 0.032 + 0.22, EASE_OUT);
            const hop = Math.sin(lu * Math.PI) * 30;
            const col = dotColors[idx % dotColors.length];
            const dotSize = Math.round(fontSize * 0.44);
            return (
              <div
                key={idx}
                style={{
                  position: "relative",
                  minWidth: Math.round(fontSize * 0.62),
                  height: Math.round(fontSize * 1.15),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: SPACE_GROTESK_FONT,
                    fontSize,
                    fontWeight: 700,
                    color: inkHex,
                    opacity: 1 - clamp01(lu * 1.8),
                    transform: `scale(${(1 - lu * 0.55).toFixed(3)})`,
                  }}
                >
                  {ch}
                </span>
                {lu > 0.05 && (
                  <div
                    style={{
                      position: "absolute",
                      width: dotSize,
                      height: dotSize,
                      borderRadius: 999,
                      background: col,
                      boxShadow: `0 0 26px ${col}66`,
                      opacity: clamp01((lu - 0.05) * 3.5),
                      transform: `translateY(${(-hop).toFixed(1)}px) scale(${(0.45 + 0.55 * EASE_SNAP(lu)).toFixed(3)})`,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tracking compression inside crisp 2px vector reticle (340x164 -> corner handle at +170, +82) */}
      {reticleU > 0.01 && (
        <div
          style={{
            position: "relative",
            width: 340,
            height: 164,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: `2px solid ${reticleColor}`,
            borderRadius: 12,
            background: "rgba(255,255,255,0.03)",
            opacity: reticleU,
            transform: `scale(${(0.84 + 0.16 * reticleU - cursorPress * 0.045).toFixed(3)})`,
          }}
        >
          <div
            style={{
              fontFamily: SPACE_GROTESK_FONT,
              fontSize: Math.round(fontSize * 0.92),
              fontWeight: 700,
              color: reticleColor,
              letterSpacing: `${trackEm.toFixed(3)}em`,
              marginRight: `${(-trackEm * 0.5).toFixed(3)}em`,
              whiteSpace: "nowrap",
            }}
          >
            {reticleWord}
          </div>
          {[
            { top: -7, left: -7 },
            { top: -7, right: -7 },
            { bottom: -7, left: -7 },
            { bottom: -7, right: -7 },
          ].map((pos, hi) => (
            <div
              key={hi}
              style={{
                position: "absolute",
                ...pos,
                width: 14,
                height: 14,
                background: dotColors[hi % dotColors.length],
                border: `2px solid ${reticleColor}`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export type PlayfieldShapeNode = {
  id: string;
  cx: number;
  cy: number;
  size: number;
  kind: "circle" | "squircle" | "pill" | "diamond" | "spark";
  color: string;
  label?: string;
  enterAt?: number;
};

export type PlayfieldConnector = {
  from: string;
  to: string;
  color: string;
  enterAt?: number;
};

type MultiShapePlayfieldProps = {
  nodes: readonly PlayfieldShapeNode[];
  connectors?: readonly PlayfieldConnector[];
  beatTimes?: readonly number[];
  width?: number;
  height?: number;
};

/** Connected vector shape choreography with continuous Material spring squash/stretch & animated signal links. */
export const MultiShapePlayfield: React.FC<MultiShapePlayfieldProps> = ({
  nodes,
  connectors = [],
  beatTimes = [],
  width = 1920,
  height = 1080,
}) => {
  const t = useTimelineSec();
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  let beatBump = 0;
  for (let i = 0; i < beatTimes.length; i++) {
    const dt = t - beatTimes[i];
    if (dt >= 0 && dt < 0.45) {
      beatBump = Math.max(beatBump, Math.exp(-dt * 9.5));
    }
  }

  return (
    <div style={{ position: "relative", width, height, pointerEvents: "none" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {connectors.map((edge, ei) => {
          const a = nodeMap.get(edge.from);
          const b = nodeMap.get(edge.to);
          if (!a || !b) return null;
          const eu = prog(t, edge.enterAt ?? 0, (edge.enterAt ?? 0) + 0.35, EASE_IO);
          if (eu <= 0.01) return null;
          const len = Math.hypot(b.cx - a.cx, b.cy - a.cy);
          return (
            <g key={ei} opacity={eu * 0.85}>
              <line
                x1={a.cx}
                y1={a.cy}
                x2={a.cx + (b.cx - a.cx) * eu}
                y2={a.cy + (b.cy - a.cy) * eu}
                stroke={edge.color}
                strokeWidth={3.5}
                strokeDasharray="10 10"
                strokeDashoffset={-t * 48}
                strokeLinecap="round"
              />
              {len > 40 && eu > 0.65 && (
                <circle
                  cx={a.cx + (b.cx - a.cx) * ((t * 0.85 + ei * 0.25) % 1)}
                  cy={a.cy + (b.cy - a.cy) * ((t * 0.85 + ei * 0.25) % 1)}
                  r={6}
                  fill={edge.color}
                />
              )}
            </g>
          );
        })}
      </svg>

      {nodes.map((n, idx) => {
        const nu = prog(t, n.enterAt ?? idx * 0.06, (n.enterAt ?? idx * 0.06) + 0.32, EASE_SNAP);
        if (nu <= 0.01) return null;
        const bobY = Math.sin(t * 2.1 + idx * 1.1) * 7;
        const squashX = 1 + beatBump * 0.065 * (idx % 2 === 0 ? 1 : -0.6);
        const squashY = 1 - beatBump * 0.055 * (idx % 2 === 0 ? 1 : -0.6);
        const w = n.kind === "pill" ? n.size * 1.85 : n.size;
        const h = n.kind === "pill" ? n.size * 0.72 : n.size;
        const radius =
          n.kind === "circle" || n.kind === "pill"
            ? 999
            : n.kind === "squircle"
              ? Math.round(n.size * 0.28 + Math.sin(t * 1.8 + idx) * 6)
              : 14;
        const rot = n.kind === "diamond" ? 45 + Math.sin(t * 1.4) * 8 : Math.sin(t * 1.2 + idx) * 4;

        return (
          <div
            key={n.id}
            style={{
              position: "absolute",
              left: n.cx - w * 0.5,
              top: n.cy - h * 0.5 + bobY,
              width: w,
              height: h,
              borderRadius: radius,
              background: n.kind === "spark" ? "transparent" : n.color,
              boxShadow: n.kind === "spark" ? "none" : `0 18px 36px -10px ${n.color}55`,
              transform: `scale(${(nu * squashX).toFixed(3)}, ${(nu * squashY).toFixed(3)}) rotate(${rot.toFixed(2)}deg)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {n.kind === "spark" ? (
              <svg width={n.size} height={n.size} viewBox="0 0 64 64">
                <path
                  d="M32 2 C34 21 43 30 62 32 C43 34 34 43 32 62 C30 43 21 34 2 32 C21 30 30 21 32 2 Z"
                  fill={n.color}
                />
              </svg>
            ) : (
              n.label && (
                <span
                  style={{
                    fontFamily: SPACE_GROTESK_FONT,
                    fontSize: Math.min(24, Math.max(15, Math.round(h * 0.21))),
                    fontWeight: 700,
                    color: "#FFFFFF",
                    padding: "0 12px",
                    transform: n.kind === "diamond" ? `rotate(${(-rot).toFixed(2)}deg)` : undefined,
                  }}
                >
                  {n.label}
                </span>
              )
            )}
          </div>
        );
      })}
    </div>
  );
};

/* =========================================================================
 * v6.0 Studio Motion Craft (Camera Focus Push, Obsidian Silk Lighting,
 * High-Density Workspace Chrome, Spline Network, Bezier Popover, 3D Flip)
 * ========================================================================= */

export type StudioCameraKeyframe = {
  t: number;
  focusX: number;
  focusY: number;
  zoom: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  ease?: CurveName;
};

/** Evaluates smooth 2.5D/3D studio camera transforms focusing seamlessly across macro & full-workspace views. */
export const evalStudioCamera = (keyframes: readonly StudioCameraKeyframe[], t: number) => {
  if (keyframes.length === 0) {
    return { focusX: 960, focusY: 540, zoom: 1, rotateX: 0, rotateY: 0, rotateZ: 0 };
  }
  if (t <= keyframes[0].t) {
    const k = keyframes[0];
    return {
      focusX: k.focusX,
      focusY: k.focusY,
      zoom: k.zoom,
      rotateX: k.rotateX ?? 0,
      rotateY: k.rotateY ?? 0,
      rotateZ: k.rotateZ ?? 0,
    };
  }
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (t <= b.t) {
      const easeFn = b.ease ? CURVES[b.ease] : EASE_IO;
      const u = prog(t, a.t, b.t, easeFn);
      const safeZ0 = Math.max(0.1, a.zoom);
      const safeZ1 = Math.max(0.1, b.zoom);
      const zoom = Math.exp(Math.log(safeZ0) + (Math.log(safeZ1) - Math.log(safeZ0)) * u);
      return {
        focusX: a.focusX + (b.focusX - a.focusX) * u,
        focusY: a.focusY + (b.focusY - a.focusY) * u,
        zoom,
        rotateX: (a.rotateX ?? 0) + ((b.rotateX ?? 0) - (a.rotateX ?? 0)) * u,
        rotateY: (a.rotateY ?? 0) + ((b.rotateY ?? 0) - (a.rotateY ?? 0)) * u,
        rotateZ: (a.rotateZ ?? 0) + ((b.rotateZ ?? 0) - (a.rotateZ ?? 0)) * u,
      };
    }
  }
  const last = keyframes[keyframes.length - 1];
  return {
    focusX: last.focusX,
    focusY: last.focusY,
    zoom: last.zoom,
    rotateX: last.rotateX ?? 0,
    rotateY: last.rotateY ?? 0,
    rotateZ: last.rotateZ ?? 0,
  };
};

type StudioCameraRigProps = {
  keyframes: readonly StudioCameraKeyframe[];
  driftAmp?: number;
  width?: number;
  height?: number;
  children: React.ReactNode;
};

/** Physical 3D camera null rig executing continuous logarithmic focus pushes, pans, and perspective tilts around any coordinate target. */
export const StudioCameraRig: React.FC<StudioCameraRigProps> = ({
  keyframes,
  driftAmp = 0.008,
  width = 1920,
  height = 1080,
  children,
}) => {
  const t = useTimelineSec();
  const cam = evalStudioCamera(keyframes, t);
  const breathScale = 1 + Math.sin(t * 0.72) * driftAmp;
  const zEff = cam.zoom * breathScale;
  const dx = width * 0.5 - cam.focusX;
  const dy = height * 0.5 - cam.focusY;

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        perspective: "1900px",
        perspectiveOrigin: "50% 50%",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "relative",
          width,
          height,
          transformStyle: "preserve-3d",
          transform: `translate(${(width * 0.5).toFixed(2)}px, ${(height * 0.5).toFixed(2)}px) scale(${zEff.toFixed(4)}) rotateX(${cam.rotateX.toFixed(2)}deg) rotateY(${cam.rotateY.toFixed(2)}deg) rotateZ(${cam.rotateZ.toFixed(2)}deg) translate(${(dx - width * 0.5).toFixed(2)}px, ${(dy - height * 0.5).toFixed(2)}px)`,
          transformOrigin: "0px 0px",
        }}
      >
        {children}
      </div>
    </div>
  );
};

type ObsidianSilkBackdropProps = {
  accentHex?: string;
  secondaryHex?: string;
  gridOpacity?: number;
  width?: number;
  height?: number;
};

/** Raycast/Linear-inspired studio obsidian backdrop with diagonal brushed silk sheen, radial spotlight rim, and micro coordinate grid. */
export const ObsidianSilkBackdrop: React.FC<ObsidianSilkBackdropProps> = ({
  accentHex = "#6E7BF2",
  secondaryHex = "#38BDF8",
  gridOpacity = 0.045,
  width = 1920,
  height = 1080,
}) => {
  const t = useTimelineSec();
  const driftX = Math.sin(t * 0.42) * 85;
  const driftY = Math.cos(t * 0.35) * 45;
  const sweepDeg = -26 + Math.sin(t * 0.25) * 3;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        width,
        height,
        backgroundColor: "#07090E",
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      {/* Brushed silk diagonal rim light waves */}
      <div
        style={{
          position: "absolute",
          inset: "-35%",
          background: `linear-gradient(${sweepDeg}deg, rgba(7,9,14,0) 18%, rgba(255,255,255,0.038) 38%, rgba(255,255,255,0.075) 44%, rgba(7,9,14,0) 56%, rgba(255,255,255,0.025) 72%, rgba(7,9,14,0) 86%)`,
          transform: `translate(${driftX.toFixed(1)}px, ${driftY.toFixed(1)}px)`,
        }}
      />
      {/* Deep optical color glow pockets */}
      <div
        style={{
          position: "absolute",
          left: width * 0.16 + driftX * 0.4,
          top: -160,
          width: 1120,
          height: 680,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentHex}28 0%, rgba(8,10,15,0) 70%)`,
          filter: "blur(36px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: width * 0.08 - driftX * 0.3,
          bottom: -220,
          width: 980,
          height: 620,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${secondaryHex}1A 0%, rgba(8,10,15,0) 72%)`,
          filter: "blur(42px)",
        }}
      />
      {/* Precision architectural micro grid */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity: gridOpacity }}>
        <defs>
          <pattern id="obsidian-grid-60" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#FFFFFF" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#obsidian-grid-60)" />
      </svg>
      {/* Subtle lens vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 48%, rgba(3,4,7,0.72) 100%)",
        }}
      />
    </div>
  );
};

type SplineHighwayCanvasProps = {
  accentHex?: string;
  secondaryHex?: string;
  enterAt?: number;
  width?: number;
  height?: number;
};

/** Continuous perspective branching spline architecture inspired by modern developer workflow reveals. */
export const SplineHighwayCanvas: React.FC<SplineHighwayCanvasProps> = ({
  accentHex = "#6E7BF2",
  secondaryHex = "#34D399",
  enterAt = 0,
  width = 1920,
  height = 1080,
}) => {
  const t = useTimelineSec();
  const localT = Math.max(0, t - enterAt);
  const uIn = prog(t, enterAt, enterAt + 0.65, EASE_EXPO_OUT);

  const branches = [
    { d: "M 160 540 C 520 540, 620 260, 1020 260 C 1340 260, 1480 420, 1780 420", tag: "RIG-01", col: accentHex, pct: 0.78 },
    { d: "M 160 540 C 480 540, 660 390, 980 390 C 1280 390, 1450 510, 1780 510", tag: "CURVE-04", col: "#A5B4FC", pct: 0.92 },
    { d: "M 160 540 L 1780 540", tag: "MAIN-60", col: "#F4F5F7", pct: 1.0 },
    { d: "M 160 540 C 540 540, 680 700, 1040 700 C 1350 700, 1480 590, 1780 590", tag: "UI-GRID", col: secondaryHex, pct: 0.84 },
    { d: "M 160 540 C 500 540, 620 820, 1080 820 C 1380 820, 1520 690, 1780 690", tag: "AUDIO-SYNC", col: "#F59E0B", pct: 0.72 },
  ];

  const tags = [
    { x: 740, y: 318, label: "RIG-01 // CAMERA", col: accentHex },
    { x: 1120, y: 260, label: "EASE_AE_SNAP", col: "#E2E8F0" },
    { x: 860, y: 678, label: "UI-GRID // LOCK", col: secondaryHex },
    { x: 1260, y: 742, label: "FRAME // 60FPS", col: "#FBBF24" },
  ];

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        opacity: uIn,
        transform: `perspective(1600px) rotateX(22deg) rotateZ(-4deg) scale(${(0.96 + 0.08 * uIn).toFixed(3)})`,
      }}
    >
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {branches.map((br, bi) => {
          const drawLen = 1900 * prog(t, enterAt + bi * 0.05, enterAt + bi * 0.05 + 0.95, EASE_EXPO_OUT);
          const flowOffset = -localT * (95 + bi * 18);
          return (
            <g key={br.tag}>
              <path
                d={br.d}
                fill="none"
                stroke={br.col}
                strokeWidth={bi === 2 ? 2.6 : 1.8}
                strokeOpacity={bi === 2 ? 0.85 : 0.42}
                strokeDasharray="1900"
                strokeDashoffset={1900 - drawLen}
              />
              <path
                d={br.d}
                fill="none"
                stroke={br.col}
                strokeWidth={bi === 2 ? 3.2 : 2.2}
                strokeOpacity={0.9}
                strokeDasharray="18 220"
                strokeDashoffset={flowOffset}
                strokeLinecap="round"
              />
            </g>
          );
        })}
      </svg>

      {tags.map((tg, ti) => {
        const tu = prog(t, enterAt + 0.35 + ti * 0.08, enterAt + 0.8 + ti * 0.08, EASE_SNAP);
        if (tu <= 0.01) return null;
        return (
          <div
            key={tg.label}
            style={{
              position: "absolute",
              left: tg.x,
              top: tg.y,
              padding: "6px 12px",
              borderRadius: 6,
              background: "rgba(17, 21, 30, 0.90)",
              border: `1px solid ${tg.col}55`,
              boxShadow: `0 0 24px ${tg.col}22`,
              display: "flex",
              alignItems: "center",
              gap: 8,
              opacity: tu,
              transform: `translateY(${((1 - tu) * 14).toFixed(1)}px)`,
            }}
          >
            <div style={{ width: 7, height: 7, borderRadius: 2, background: tg.col }} />
            <span
              style={{
                fontFamily: MONO_FONT,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "#E2E8F0",
              }}
            >
              {tg.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

type SpatialFlipCardStageProps = {
  flipStart: number;
  flipEnd: number;
  width: number;
  height: number;
  frontChild: React.ReactNode;
  backChild: React.ReactNode;
};

/** 3D Y-axis perspective card rotation transitioning between visual workspace and live architecture without muddy fades. */
export const SpatialFlipCardStage: React.FC<SpatialFlipCardStageProps> = ({
  flipStart,
  flipEnd,
  width,
  height,
  frontChild,
  backChild,
}) => {
  const t = useTimelineSec();
  const u = prog(t, flipStart, flipEnd, EASE_WHIP);
  const angleY = u * 180;
  const tiltX = Math.sin(u * Math.PI) * -9;
  const scaleZ = 1 - Math.sin(u * Math.PI) * 0.14;
  const showBack = angleY >= 90;

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        perspective: "2000px",
        transformStyle: "preserve-3d",
      }}
    >
      <div
        style={{
          position: "relative",
          width,
          height,
          transformStyle: "preserve-3d",
          transform: `scale(${scaleZ.toFixed(4)}) rotateX(${tiltX.toFixed(2)}deg) rotateY(${angleY.toFixed(2)}deg)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            display: showBack ? "none" : "block",
          }}
        >
          {frontChild}
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            display: showBack ? "block" : "none",
          }}
        >
          {backChild}
        </div>
      </div>
    </div>
  );
};

type BezierCurvePopoverProps = {
  x: number;
  y: number;
  width?: number;
  height?: number;
  enterAt: number;
  dragStart?: number;
  dragEnd?: number;
  accentHex?: string;
  p1End?: [number, number];
};

/** Figma Motion-inspired interactive cubic-bezier easing curve editor popover with live dragging control handles. */
export const BezierCurvePopover: React.FC<BezierCurvePopoverProps> = ({
  x,
  y,
  width = 290,
  height = 296,
  enterAt,
  dragStart = enterAt + 0.65,
  dragEnd = enterAt + 1.45,
  accentHex = "#EA580C",
  p1End = [0.06, 0.94],
}) => {
  const t = useTimelineSec();
  const uIn = prog(t, enterAt, enterAt + 0.36, EASE_SNAP);
  if (uIn <= 0.01) return null;
  const uDrag = prog(t, dragStart, dragEnd, EASE_IO);

  const p1x = 0.25 + (p1End[0] - 0.25) * uDrag;
  const p1y = 0.25 + (p1End[1] - 0.25) * uDrag;
  const p2x = 0.75 + (0.14 - 0.75) * uDrag;
  const p2y = 0.75 + (1.0 - 0.75) * uDrag;

  const boxSize = 156;
  const mapX = (vx: number) => 22 + vx * boxSize;
  const mapY = (vy: number) => 178 - vy * boxSize;
  const x0 = mapX(0);
  const y0 = mapY(0);
  const x3 = mapX(1);
  const y3 = mapY(1);
  const cx1 = mapX(p1x);
  const cy1 = mapY(p1y);
  const cx2 = mapX(p2x);
  const cy2 = mapY(p2y);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        borderRadius: 18,
        background: "#FFFFFF",
        border: "1px solid rgba(17,19,24,0.12)",
        boxShadow: "0 28px 58px -16px rgba(17,19,24,0.22)",
        padding: "16px 18px",
        boxSizing: "border-box",
        opacity: clamp01(uIn * 1.4),
        transform: `translateY(${((1 - uIn) * 18).toFixed(1)}px) scale(${(0.92 + 0.08 * uIn).toFixed(3)})`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontFamily: SANS_FONT, fontSize: 13, fontWeight: 700, color: "#111318" }}>
          Speed Curve
        </span>
        <span
          style={{
            fontFamily: MONO_FONT,
            fontSize: 11,
            fontWeight: 700,
            color: accentHex,
            background: `${accentHex}16`,
            padding: "3px 8px",
            borderRadius: 6,
          }}
        >
          {uDrag > 0.5 ? "AE Snap" : "Linear"}
        </span>
      </div>

      <svg width={210} height={196} style={{ display: "block", margin: "0 auto" }}>
        <rect x={22} y={22} width={boxSize} height={boxSize} rx={8} fill="#F8FAFC" stroke="#E2E8F0" strokeWidth={1.2} />
        <line x1={x0} y1={y0} x2={x3} y2={y3} stroke="#CBD5E1" strokeWidth={1} strokeDasharray="4 4" />
        <line x1={x0} y1={y0} x2={cx1} y2={cy1} stroke={accentHex} strokeWidth={1.6} strokeOpacity={0.6} />
        <line x1={x3} y1={y3} x2={cx2} y2={cy2} stroke="#6E7BF2" strokeWidth={1.6} strokeOpacity={0.6} />
        <path
          d={`M ${x0} ${y0} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${x3} ${y3}`}
          fill="none"
          stroke="#111318"
          strokeWidth={2.8}
          strokeLinecap="round"
        />
        <circle cx={cx1} cy={cy1} r={6} fill={accentHex} stroke="#FFFFFF" strokeWidth={2} />
        <circle cx={cx2} cy={cy2} r={6} fill="#6E7BF2" stroke="#FFFFFF" strokeWidth={2} />
      </svg>

      <div style={{ fontFamily: MONO_FONT, fontSize: 12, color: "#525866", textAlign: "center", marginTop: 4 }}>
        {p1x.toFixed(2)}, {p1y.toFixed(2)}, {p2x.toFixed(2)}, {p2y.toFixed(2)}
      </div>
    </div>
  );
};

/* =========================================================================
 * v7.0 Borderless Agency UI Primitives (Zero 1px Outlines, Tonal Elevation)
 * ========================================================================= */

type BorderlessSurfaceProps = {
  width?: number | string;
  height?: number | string;
  radius?: number;
  background?: string;
  shadow?: string;
  padding?: string | number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
};

/** Elevated UI surface separated solely through tonal luminance and physical multi-layer shadow. */
export const BorderlessSurface: React.FC<BorderlessSurfaceProps> = ({
  width,
  height,
  radius = 24,
  background = "#FFFFFF",
  shadow = SHADOW_ELEVATED,
  padding = 0,
  style,
  children,
}) => (
  <div
    style={{
      width,
      height,
      borderRadius: radius,
      background,
      boxShadow: shadow,
      padding,
      boxSizing: "border-box",
      border: "none",
      ...style,
    }}
  >
    {children}
  </div>
);

type DynamicTypingPillProps = {
  text: string;
  typeStart: number;
  typeEnd: number;
  clickSec?: number;
  background?: string;
  inkColor?: string;
  accentHex?: string;
  minWidth?: number;
  height?: number;
  fontSize?: number;
  pressDip?: number;
  caretColor?: string;
  style?: React.CSSProperties;
};

/** Auto-expanding borderless input pill synced character-for-character with real typing foley. */
export const DynamicTypingPill: React.FC<DynamicTypingPillProps> = ({
  text,
  typeStart,
  typeEnd,
  clickSec,
  background = "rgba(255, 255, 255, 0.96)",
  inkColor = "#141413",
  accentHex = "#2355F5",
  minWidth = 340,
  height = 68,
  fontSize = 23,
  pressDip = 0,
  caretColor,
  style,
}) => {
  const t = useTimelineSec();
  const shown = getTypedPrefix(text, t, typeStart, typeEnd);
  const doneTyping = t >= typeEnd;
  const caretOn = Math.floor(t * 2.8) % 2 === 0 || (t >= typeStart && t <= typeEnd);
  const activeReady = shown.length > 0;
  const clicked = clickSec !== undefined && t >= clickSec;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 20,
        minWidth,
        height,
        padding: "0 12px 0 28px",
        borderRadius: 999,
        background,
        boxShadow: SHADOW_FLOATING,
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        transform: `scale(${(1 - pressDip * 0.03).toFixed(4)})`,
        ...style,
      }}
    >
      <div
        style={{
          fontFamily: SANS_FONT,
          fontSize,
          fontWeight: 500,
          letterSpacing: "-0.018em",
          color: inkColor,
          whiteSpace: "nowrap",
          display: "flex",
          alignItems: "center",
        }}
      >
        <span>{shown}</span>
        {!clicked && (
          <span
            style={{
              display: "inline-block",
              width: 2.5,
              height: fontSize * 1.08,
              borderRadius: 2,
              marginLeft: shown.length > 0 ? 3 : 0,
              backgroundColor: caretColor ?? accentHex,
              opacity: caretOn && !doneTyping ? 1 : doneTyping && Math.floor(t * 2.4) % 2 === 0 ? 0.85 : 0,
            }}
          />
        )}
      </div>

      <div
        style={{
          width: height - 20,
          height: height - 20,
          borderRadius: 999,
          backgroundColor: activeReady ? accentHex : "#E4E1DA",
          boxShadow: activeReady ? SHADOW_BUTTON : "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: activeReady ? "#FFFFFF" : "#7A766E",
          transform: `scale(${(clicked ? 0.92 : 1 - pressDip * 0.08).toFixed(3)})`,
          flexShrink: 0,
        }}
      >
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14" />
          <path d="M13 6l6 6-6 6" />
        </svg>
      </div>
    </div>
  );
};

type MacroActionButtonProps = {
  label: string;
  accentHex?: string;
  textColor?: string;
  width?: number;
  height?: number;
  radius?: number;
  fontSize?: number;
  pressDip?: number;
  hoverLift?: number;
  pressed?: boolean;
};

/** Borderless solid CTA button engineered for crisp macro camera pushes and cursor clicks. */
export const MacroActionButton: React.FC<MacroActionButtonProps> = ({
  label,
  accentHex = "#2355F5",
  textColor = "#FFFFFF",
  width = 216,
  height = 68,
  radius = 18,
  fontSize = 24,
  pressDip = 0,
  hoverLift = 0,
  pressed = false,
}) => (
  <div
    style={{
      width,
      height,
      borderRadius: radius,
      backgroundColor: accentHex,
      boxShadow: pressed
        ? "0 2px 6px rgba(35, 85, 245, 0.25), inset 0 1px 0 rgba(255,255,255,0.22)"
        : `${SHADOW_BUTTON}, inset 0 1px 0 rgba(255,255,255,0.26)`,
      transform: `translateY(${((pressDip * 3.5) - hoverLift * 2).toFixed(2)}px) scale(${(1 - pressDip * 0.065 + hoverLift * 0.025).toFixed(4)})`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: SANS_FONT,
      fontWeight: 600,
      fontSize,
      letterSpacing: "-0.02em",
      color: textColor,
      border: "none",
    }}
  >
    {label}
  </div>
);

type TactileDragHandleProps = {
  x: number;
  y: number;
  active?: boolean;
  readout?: string;
  accentHex?: string;
};

/** Quiet corner-radius or canvas handle plus temporary floating readout shown only mid-drag. */
export const TactileDragHandle: React.FC<TactileDragHandleProps> = ({
  x,
  y,
  active = false,
  readout,
  accentHex = "#2355F5",
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: "translate(-50%, -50%)",
      pointerEvents: "none",
      zIndex: 35,
    }}
  >
    <div
      style={{
        width: active ? 18 : 14,
        height: active ? 18 : 14,
        borderRadius: "50%",
        backgroundColor: "#FFFFFF",
        boxShadow: active
          ? `0 2px 8px rgba(18,18,16,0.22), 0 0 0 3px ${accentHex}`
          : SHADOW_SURFACE,
      }}
    />
    {active && readout && (
      <div
        style={{
          position: "absolute",
          left: 18,
          top: -34,
          padding: "5px 11px",
          borderRadius: 999,
          backgroundColor: "#141413",
          color: "#F5F3EE",
          fontFamily: SANS_FONT,
          fontSize: 13,
          fontWeight: 600,
          letterSpacing: "-0.01em",
          whiteSpace: "nowrap",
          boxShadow: SHADOW_SURFACE,
        }}
      >
        {readout}
      </div>
    )}
  </div>
);
