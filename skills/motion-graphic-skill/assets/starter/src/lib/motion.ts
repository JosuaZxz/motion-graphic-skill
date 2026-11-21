import { Easing, interpolate, spring } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadSyne } from "@remotion/google-fonts/Syne";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadSpaceMono } from "@remotion/google-fonts/SpaceMono";

export const { fontFamily: SERIF_FONT } = loadSerif("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

export const { fontFamily: SERIF_ITALIC_FONT } = loadSerif("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

export const { fontFamily: SANS_FONT } = loadSans("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

export const { fontFamily: MONO_FONT } = loadMono("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

export const { fontFamily: FRAUNCES_FONT } = loadFraunces("normal", {
  weights: ["400", "600", "700"],
  subsets: ["latin"],
});

export const { fontFamily: FRAUNCES_ITALIC_FONT } = loadFraunces("italic", {
  weights: ["400", "600"],
  subsets: ["latin"],
});

export const { fontFamily: SYNE_FONT } = loadSyne("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

export const { fontFamily: SPACE_GROTESK_FONT } = loadSpaceGrotesk("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

export const { fontFamily: SPACE_MONO_FONT } = loadSpaceMono("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

export type GrammarStyle = "spatial-3d" | "spatial-cards" | "drafting-zoom" | "kinetic-beat" | "cockpit-bento";

export type ArchetypePalette = {
  id: string;
  polarity: "light" | "dark";
  bg: string;
  bgFlip: string;
  surface: string;
  surfaceBorder: string;
  ink: string;
  muted: string;
  subtle: string;
  hairline: string;
  accent: string;
  accentSoft: string;
  passInk: string;
  passBg: string;
};

/** Curated OKLCH-balanced archetypes (max 3 active hues per scene + hue-tinted neutrals). */
export const ARCHETYPES = {
  coralNavyEditorial: {
    id: "coralNavyEditorial",
    polarity: "light",
    bg: "#F4F2ED",
    bgFlip: "#171654",
    surface: "#FFFFFF",
    surfaceBorder: "rgba(23, 22, 84, 0.14)",
    ink: "#171654",
    muted: "#5B618A",
    subtle: "#9AA2C8",
    hairline: "rgba(23, 22, 84, 0.12)",
    accent: "#F27457",
    accentSoft: "#DDE5F7",
    passInk: "#115E59",
    passBg: "#CCFBF1",
  },
  mintApricotMinimal: {
    id: "mintApricotMinimal",
    polarity: "light",
    bg: "#F6F2EC",
    bgFlip: "#1B1B1F",
    surface: "#FFFFFF",
    surfaceBorder: "rgba(27, 27, 31, 0.12)",
    ink: "#1B1B1F",
    muted: "#64646D",
    subtle: "#9E9EA8",
    hairline: "rgba(27, 27, 31, 0.10)",
    accent: "#F5A638",
    accentSoft: "#7FE3D3",
    passInk: "#0F5132",
    passBg: "#D1FAE5",
  },
  editorialPop: {
    id: "editorialPop",
    polarity: "light",
    bg: "#EDEBE4",
    bgFlip: "#3F48FF",
    surface: "#FFFFFF",
    surfaceBorder: "#0B0B10",
    ink: "#0B0B10",
    muted: "#565564",
    subtle: "#8A8894",
    hairline: "rgba(11, 11, 16, 0.14)",
    accent: "#FF4F1A",
    accentSoft: "rgba(255, 79, 26, 0.14)",
    passInk: "#0F5132",
    passBg: "#D1FAE5",
  },
  daylightStudioGlass: {
    id: "daylightStudioGlass",
    polarity: "light",
    bg: "#F5F6F8",
    bgFlip: "#E8F0FE",
    surface: "rgba(255, 255, 255, 0.88)",
    surfaceBorder: "rgba(17, 17, 20, 0.12)",
    ink: "#111114",
    muted: "#6B7280",
    subtle: "#9CA3AF",
    hairline: "rgba(17, 17, 20, 0.09)",
    accent: "#0A84FF",
    accentSoft: "rgba(10, 132, 255, 0.12)",
    passInk: "#065F46",
    passBg: "#D1FAE5",
  },
  highEnergyCoralDark: {
    id: "highEnergyCoralDark",
    polarity: "dark",
    bg: "#0B121F",
    bgFlip: "#FF5A1F",
    surface: "#161E2E",
    surfaceBorder: "rgba(245, 239, 230, 0.18)",
    ink: "#F5EFE6",
    muted: "#9AA5B8",
    subtle: "#637085",
    hairline: "rgba(245, 239, 230, 0.12)",
    accent: "#FF5A1F",
    accentSoft: "rgba(255, 90, 31, 0.18)",
    passInk: "#FDE68A",
    passBg: "rgba(255, 90, 31, 0.24)",
  },
  draftingStudio: {
    id: "draftingStudio",
    polarity: "light",
    bg: "#D3CCBD",
    bgFlip: "#272018",
    surface: "#F5F2EC",
    surfaceBorder: "rgba(24, 22, 21, 0.85)",
    ink: "#181615",
    muted: "#5E5852",
    subtle: "#8A8177",
    hairline: "rgba(24, 22, 21, 0.16)",
    accent: "#C9674F",
    accentSoft: "rgba(201, 103, 79, 0.14)",
    passInk: "#14532D",
    passBg: "#DCFCE7",
  },
  darkCockpit: {
    id: "darkCockpit",
    polarity: "dark",
    bg: "#161511",
    bgFlip: "#231F1B",
    surface: "#211F1A",
    surfaceBorder: "rgba(245, 242, 236, 0.16)",
    ink: "#F5F2EC",
    muted: "#B5AEA3",
    subtle: "#787268",
    hairline: "rgba(245, 242, 236, 0.12)",
    accent: "#D0604C",
    accentSoft: "rgba(208, 96, 76, 0.18)",
    passInk: "#86EFAC",
    passBg: "rgba(22, 101, 52, 0.45)",
  },
  obsidianSpotlight: {
    id: "obsidianSpotlight",
    polarity: "dark",
    bg: "#05090C",
    bgFlip: "#1F21CC",
    surface: "rgba(255, 255, 255, 0.06)",
    surfaceBorder: "rgba(255, 255, 255, 0.16)",
    ink: "#F8FAFC",
    muted: "#94A3B8",
    subtle: "#64748B",
    hairline: "rgba(255, 255, 255, 0.12)",
    accent: "#4C82FF",
    accentSoft: "rgba(76, 130, 255, 0.18)",
    passInk: "#86EFAC",
    passBg: "rgba(21, 128, 61, 0.35)",
  },
  daylightSaas: {
    id: "daylightSaas",
    polarity: "light",
    bg: "#F9FDFC",
    bgFlip: "#EEF4F7",
    surface: "#FFFFFF",
    surfaceBorder: "rgba(20, 24, 31, 0.16)",
    ink: "#14181F",
    muted: "#5B6472",
    subtle: "#8C95A3",
    hairline: "rgba(20, 24, 31, 0.10)",
    accent: "#D87D61",
    accentSoft: "rgba(216, 125, 97, 0.14)",
    passInk: "#166534",
    passBg: "#DCFCE7",
  },
  spotlight3d: {
    id: "spotlight3d",
    polarity: "dark",
    bg: "#000100",
    bgFlip: "#0D140C",
    surface: "#0F120E",
    surfaceBorder: "rgba(156, 191, 54, 0.38)",
    ink: "#F4F7F4",
    muted: "#A3B19B",
    subtle: "#6B7665",
    hairline: "rgba(156, 191, 54, 0.20)",
    accent: "#9CBF36",
    accentSoft: "rgba(156, 191, 54, 0.18)",
    passInk: "#BEF264",
    passBg: "rgba(77, 124, 15, 0.45)",
  },
} as const satisfies Record<string, ArchetypePalette>;

export type ArchetypeName = keyof typeof ARCHETYPES;

export const SAFE = {
  top: 155,
  side: 76,
  bottom: 260,
} as const;

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN = Easing.bezier(0.6, 0, 0.9, 0.35);
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OVERSHOOT = Easing.bezier(0.55, 0, 0.2, 1.12);

export const SPRING_CFG = {
  settle: { damping: 14, stiffness: 140, mass: 0.8 },
  calm: { damping: 18, stiffness: 170, mass: 0.9 },
  notch: { damping: 12, stiffness: 190, mass: 0.75 },
  pop: { damping: 10, stiffness: 220, mass: 0.7 },
  hero: { damping: 8, stiffness: 200, mass: 0.75 },
} as const;

export type SpringPreset = keyof typeof SPRING_CFG;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export const prog = (
  t: number,
  t0: number,
  t1: number,
  easing: (v: number) => number = EASE_OUT,
): number => {
  if (t1 <= t0) return t >= t0 ? 1 : 0;
  return interpolate(t, [t0, t1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
};

export const sp = (
  frame: number,
  fps: number,
  startSec: number,
  preset: SpringPreset = "settle",
): number => {
  const local = frame - startSec * fps;
  if (local <= 0) return 0;
  return spring({ frame: local, fps, config: SPRING_CFG[preset] });
};

/** Compute directional blur radius (px) from finite-difference frame velocity. */
export const velocityBlur = (valNow: number, valPrev: number, factor = 0.14, maxPx = 22): number =>
  Math.min(maxPx, Math.abs(valNow - valPrev) * factor);

export const cameraTransform = (x: number, y: number, zoom = 1, rotDeg = 0): string =>
  `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${zoom.toFixed(4)}) rotate(${rotDeg.toFixed(3)}deg)`;

export const rand = (seed: number): number => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Fast exponential transient pulse [0..1] triggered at each beat/onset timestamp. */
export const hitPulse = (t: number, events: readonly number[], decayRate = 12): number => {
  let peak = 0;
  for (let i = 0; i < events.length; i++) {
    const dt = t - events[i];
    if (dt >= 0 && dt < 0.85) {
      const val = Math.exp(-dt * decayRate);
      if (val > peak) peak = val;
    }
  }
  return peak;
};

const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "");
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const srgbToLin = (c: number): number => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};

const linToSrgb = (v: number): number => {
  const cl = Math.max(0, Math.min(1, v));
  const out = cl <= 0.0031308 ? 12.92 * cl : 1.055 * Math.pow(cl, 1 / 2.4) - 0.055;
  return Math.round(out * 255);
};

const rgbToOklab = (hex: string): [number, number, number] => {
  const [r8, g8, b8] = hexToRgb(hex);
  const r = srgbToLin(r8);
  const g = srgbToLin(g8);
  const b = srgbToLin(b8);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

const oklabToHex = (L: number, a: number, b: number): string => {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const r = linToSrgb(+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
  const g = linToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
  const bOut = linToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
  return `#${[r, g, bOut].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
};

/** Perceptually uniform OKLCH color interpolation (prevents muddy grey sRGB midpoints). */
export const mixOklchHex = (hexA: string, hexB: string, u: number): string => {
  const t = clamp01(u);
  const [L1, a1, b1] = rgbToOklab(hexA);
  const [L2, a2, b2] = rgbToOklab(hexB);
  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  let h1 = Math.atan2(b1, a1);
  let h2 = Math.atan2(b2, a2);
  if (C1 < 1e-4) h1 = h2;
  if (C2 < 1e-4) h2 = h1;
  let dh = h2 - h1;
  if (dh > Math.PI) dh -= 2 * Math.PI;
  if (dh < -Math.PI) dh += 2 * Math.PI;
  const L = L1 + (L2 - L1) * t;
  const C = C1 + (C2 - C1) * t;
  const h = h1 + dh * t;
  return oklabToHex(L, C * Math.cos(h), C * Math.sin(h));
};
