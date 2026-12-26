import React from "react";
import { Easing, interpolate } from "remotion";

/**
 * Pure 2D & Silky 2.5D Planar Camera Primitives (v15.1 Director's Cut)
 * Zero Three.js / WebGL meshes, zero CSS card borders, zero HUD chrome.
 */

export const EASE = {
  matchOut: Easing.bezier(0.76, 0.0, 1.0, 0.28),
  matchIn: Easing.bezier(0.0, 0.72, 0.22, 1.0),
  expoOut: Easing.bezier(0.16, 1.0, 0.3, 1.0),
  glide: Easing.bezier(0.28, 0.0, 0.2, 1.0),
  pop: Easing.bezier(0.22, 1.32, 0.36, 1.0),
  springSoft: Easing.bezier(0.2, 1.18, 0.32, 1.0),
};

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const prog = (
  t: number,
  t0: number,
  t1: number,
  ease: (x: number) => number = EASE.expoOut
): number => {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return ease(clamp01((t - t0) / (t1 - t0)));
};

export const lerp = (a: number, b: number, p: number): number => a + (b - a) * p;

export const bezier2 = (
  p0: [number, number],
  c: [number, number],
  p1: [number, number],
  u: number
): [number, number] => {
  const k = clamp01(u);
  const inv = 1 - k;
  return [
    inv * inv * p0[0] + 2 * inv * k * c[0] + k * k * p1[0],
    inv * inv * p0[1] + 2 * inv * k * c[1] + k * k * p1[1],
  ];
};

export const hash = (i: number): number => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453123;
  return (s - Math.floor(s)) * 2 - 1;
};

/**
 * Daylight alabaster cyclorama with gently drifting ambient washes (zero muddy casts)
 * and crisp matte obsidian flip canvas.
 */
export const AtelierBackdrop: React.FC<{
  darkMix: number;
  pulse?: number;
  t?: number;
}> = ({ darkMix, pulse = 0, t = 0 }) => {
  const d = clamp01(darkMix);
  const wx = Math.sin(t * 0.65) * 42;
  const wy = Math.cos(t * 0.55) * 28;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        backgroundColor: "#F4F6F5",
        pointerEvents: "none",
      }}
    >
      {/* Daylight subtle living studio washes */}
      <div
        style={{
          position: "absolute",
          inset: -160,
          opacity: 1 - d,
          background:
            "radial-gradient(60% 56% at 16% 18%, rgba(31, 94, 255, 0.095) 0%, rgba(31, 94, 255, 0) 68%), radial-gradient(54% 52% at 86% 80%, rgba(255, 93, 42, 0.085) 0%, rgba(255, 93, 42, 0) 66%), radial-gradient(46% 46% at 70% 18%, rgba(12, 166, 120, 0.07) 0%, rgba(12, 166, 120, 0) 62%)",
          transform: `translate3d(${wx}px, ${wy}px, 0) scale(${1 + pulse * 0.035})`,
        }}
      />
      {/* Subtle architectural dot grid slowly drifting in daylight */}
      <div
        style={{
          position: "absolute",
          inset: -60,
          opacity: (1 - d) * 0.34,
          backgroundImage:
            "radial-gradient(rgba(16, 19, 24, 0.145) 1.05px, transparent 1.05px)",
          backgroundSize: "52px 52px",
          transform: `translate3d(${-(t * 7) % 52}px, ${-(t * 3.5) % 52}px, 0)`,
        }}
      />
      {/* Matte Obsidian flip canvas with slow breathing bloom */}
      <div
        style={{
          position: "absolute",
          inset: -80,
          opacity: d,
          background:
            "radial-gradient(68% 60% at 50% 44%, rgba(31, 94, 255, 0.25) 0%, rgba(12, 14, 18, 0) 62%), radial-gradient(46% 46% at 80% 74%, rgba(12, 166, 120, 0.18) 0%, rgba(12, 14, 18, 0) 60%), radial-gradient(36% 36% at 18% 72%, rgba(255, 93, 42, 0.11) 0%, rgba(12, 14, 18, 0) 62%), #0B0D11",
          transform: `translate3d(${-wx * 0.4}px, ${-wy * 0.4}px, 0) scale(${1 + pulse * 0.025})`,
        }}
      />
      {/* Feather-light analog grain tying flat vectors together */}
      <svg
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          opacity: d > 0.5 ? 0.048 : 0.03,
          mixBlendMode: d > 0.5 ? "screen" : "multiply",
          pointerEvents: "none",
        }}
      >
        <filter id="atelier-grain-v2">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.76"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#atelier-grain-v2)" />
      </svg>
    </div>
  );
};

/**
 * Fake-3D Extruded 2D Slab (Manuel does Motion):
 * Clean offset thickness slices + multi-tier soft ambient shadow + sliding sheen.
 */
export const Fake3DSlab: React.FC<{
  width: number;
  height: number;
  radius: number;
  rotateX: number;
  rotateY: number;
  depth?: number;
  faceColor?: string;
  edgeColor?: string;
  shadowColor?: string;
  sheenProgress?: number;
  children: React.ReactNode;
}> = ({
  width,
  height,
  radius,
  rotateX,
  rotateY,
  depth = 20,
  faceColor = "#FFFFFF",
  edgeColor = "#D7DEE6",
  shadowColor = "rgba(16, 19, 24, 0.16)",
  sheenProgress = 0.35,
  children,
}) => {
  const dx = -Math.sin((rotateY * Math.PI) / 180) * depth;
  const dy = Math.sin((rotateX * Math.PI) / 180) * depth;
  const slices = 6;

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        transformStyle: "preserve-3d",
      }}
    >
      {/* Wide ambient soft drop shadow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          transform: `translate3d(${dx * 2.1}px, ${dy * 2.3 + 44}px, -48px) scale(0.95)`,
          background: shadowColor,
          filter: "blur(42px)",
          opacity: 0.72,
        }}
      />
      {/* Tighter contact shadow */}
      <div
        style={{
          position: "absolute",
          inset: 4,
          borderRadius: radius,
          transform: `translate3d(${dx * 1.1}px, ${dy * 1.2 + 16}px, -24px) scale(0.99)`,
          background: "rgba(16, 19, 24, 0.12)",
          filter: "blur(14px)",
          opacity: 0.65,
        }}
      />
      {/* Pure 2D extruded back/edge slices */}
      {Array.from({ length: slices }).map((_, i) => {
        const f = (slices - i) / slices;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: radius,
              backgroundColor: i === 0 ? "#B8C3D0" : edgeColor,
              transform: `translate3d(${dx * f}px, ${dy * f}px, ${-f * 8}px)`,
            }}
          />
        );
      })}
      {/* Crisp front 2D face */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          backgroundColor: faceColor,
          overflow: "hidden",
          boxShadow: "0 1px 0 rgba(255,255,255,0.95) inset",
        }}
      >
        {children}
        {/* Sliding diagonal sheen locked to tilt */}
        <div
          style={{
            position: "absolute",
            inset: -90,
            pointerEvents: "none",
            background:
              "linear-gradient(112deg, rgba(255,255,255,0) 35%, rgba(255,255,255,0.36) 48%, rgba(255,255,255,0.10) 56%, rgba(255,255,255,0) 68%)",
            transform: `translateX(${interpolate(sheenProgress, [0, 1], [-58, 58])}%)`,
          }}
        />
      </div>
    </div>
  );
};

/** Clean flat vector arrow cursor with optional collaborator pill. */
export const ArcCursor: React.FC<{
  x: number;
  y: number;
  color?: string;
  label?: string;
  labelBg?: string;
  scale?: number;
  press?: number;
  opacity?: number;
}> = ({
  x,
  y,
  color = "#111318",
  label,
  labelBg = "#1F5EFF",
  scale = 1,
  press = 0,
  opacity = 1,
}) => {
  const s = scale * (1 - press * 0.16);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity,
        transform: `translate(-4px, -3px) scale(${s})`,
        transformOrigin: "4px 3px",
        pointerEvents: "none",
        filter: "drop-shadow(0 8px 14px rgba(16, 19, 24, 0.24))",
        zIndex: 50,
      }}
    >
      <svg width="36" height="40" viewBox="0 0 36 40" fill="none">
        <path
          d="M4 3L31 19.2L17.4 22.1L12.1 35.4L4 3Z"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </svg>
      {label ? (
        <div
          style={{
            position: "absolute",
            left: 22,
            top: 28,
            padding: "5px 13px",
            borderRadius: 999,
            backgroundColor: labelBg,
            color: "#FFFFFF",
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "-0.01em",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

/**
 * Pure 2D graphic poster tiles (Ordinary Folk / Ravie style flat vector art)
 * for Beat 5 wireframe-to-grid wall. Crisp vector geometry, live audio-reactive motion.
 */
export const PosterTileArt: React.FC<{
  kind: 0 | 1 | 2 | 3 | 4 | 5;
  t: number;
  pulse: number;
}> = ({ kind, t, pulse }) => {
  if (kind === 0) {
    const bars = ["#1F5EFF", "#2C82FF", "#0CA678", "#20C997", "#FF5D2A", "#FF922B"];
    return (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          backgroundColor: "#EAEFED",
          overflow: "hidden",
        }}
      >
        {bars.map((col, i) => {
          const h = 24 + i * 12 + Math.sin(t * 4.5 + i * 0.75) * 6 + pulse * 10;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                bottom: 0,
                left: `${i * 16.7}%`,
                width: "17.4%",
                height: `${h}%`,
                backgroundColor: col,
              }}
            />
          );
        })}
      </div>
    );
  }
  if (kind === 1) {
    const shift = Math.sin(t * 3.1) * 18;
    return (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          backgroundColor: "#111318",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 176 + pulse * 38,
            height: 176 + pulse * 38,
            borderRadius: "50%",
            backgroundColor: "#1F5EFF",
            transform: `translate(${shift + 76}px, -46px)`,
            opacity: 0.94,
          }}
        />
        <span
          style={{
            position: "relative",
            color: "#F4F6F5",
            fontSize: 136,
            fontWeight: 800,
            letterSpacing: "-0.06em",
            lineHeight: 1,
          }}
        >
          Aa
        </span>
      </div>
    );
  }
  if (kind === 2) {
    const ph = t * 1.6;
    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 420 280"
        preserveAspectRatio="xMidYMid slice"
        style={{ backgroundColor: "#FF5D2A" }}
      >
        <path
          d={`M -20 ${190 + Math.sin(ph) * 22} C 110 ${70 + Math.cos(ph) * 28}, 260 ${250 - Math.sin(ph) * 24}, 440 ${110 + Math.cos(ph) * 18} L 440 300 L -20 300 Z`}
          fill="#111318"
        />
        <path
          d={`M -20 ${228 - Math.sin(ph) * 18} C 130 ${120 + Math.sin(ph) * 22}, 280 ${265 + Math.cos(ph) * 14}, 440 ${178 - Math.sin(ph) * 18} L 440 300 L -20 300 Z`}
          fill="#F4F6F5"
        />
        <circle cx={295 + Math.sin(ph) * 20} cy={84 + Math.cos(ph) * 12} r={34 + pulse * 12} fill="#F4F6F5" />
      </svg>
    );
  }
  if (kind === 3) {
    const s = 1 + Math.sin(t * 3.4) * 0.08 + pulse * 0.12;
    return (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          backgroundColor: "#1F5EFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: 170,
            height: 170,
            borderRadius: "50%",
            backgroundColor: "#FFFFFF",
            transform: `scale(${s})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="62" height="62" viewBox="0 0 62 62" style={{ marginLeft: 8 }}>
            <polygon points="10,6 56,31 10,56" fill="#1F5EFF" />
          </svg>
        </div>
      </div>
    );
  }
  if (kind === 4) {
    const dots = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 7; c++) {
        const w = 0.5 + 0.5 * Math.sin(t * 4.4 + c * 0.55 - r * 0.45);
        const rad = 7 + w * 13 + pulse * 5.5;
        dots.push(
          <circle
            key={`${r}-${c}`}
            cx={48 + c * 54}
            cy={44 + r * 48}
            r={rad}
            fill={r === 2 && c === 3 ? "#FF5D2A" : "#111318"}
          />
        );
      }
    }
    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 420 280"
        preserveAspectRatio="xMidYMid slice"
        style={{ backgroundColor: "#0CA678" }}
      >
        {dots}
      </svg>
    );
  }
  const o = Math.sin(t * 3.3) * 28;
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#E9ECF2",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 20,
        padding: 36,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          height: 36,
          width: "76%",
          borderRadius: 999,
          backgroundColor: "#111318",
          transform: `translateX(${o}px)`,
        }}
      />
      <div
        style={{
          height: 36,
          width: "92%",
          borderRadius: 999,
          backgroundColor: "#1F5EFF",
          transform: `translateX(${-o * 0.85}px)`,
        }}
      />
      <div
        style={{
          height: 36,
          width: "62%",
          borderRadius: 999,
          backgroundColor: "#FF5D2A",
          transform: `translateX(${o * 0.65 + pulse * 14}px)`,
        }}
      />
    </div>
  );
};
