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
  acidLimeBloom: {
    id: "acidLimeBloom",
    polarity: "dark",
    bg: "#081107",
    bgFlip: "#FF7CE5",
    surface: "#111E10",
    surfaceBorder: "rgba(184, 248, 91, 0.28)",
    ink: "#F4F7EE",
    muted: "#A5BA9A",
    subtle: "#657B5B",
    hairline: "rgba(184, 248, 91, 0.14)",
    accent: "#B8F85B",
    accentSoft: "rgba(184, 248, 91, 0.18)",
    passInk: "#081107",
    passBg: "#B8F85B",
  },
  aubergineHorizon: {
    id: "aubergineHorizon",
    polarity: "dark",
    bg: "#0B0614",
    bgFlip: "#1D1030",
    surface: "#160F24",
    surfaceBorder: "rgba(200, 85, 247, 0.28)",
    ink: "#F7F4FF",
    muted: "#B0A4C8",
    subtle: "#6F6288",
    hairline: "rgba(200, 85, 247, 0.14)",
    accent: "#C855F7",
    accentSoft: "#FF8E6E",
    passInk: "#86EFAC",
    passBg: "rgba(22, 101, 52, 0.45)",
  },
  mintGridTech: {
    id: "mintGridTech",
    polarity: "light",
    bg: "#A4F0D3",
    bgFlip: "#0E111B",
    surface: "#FFFFFF",
    surfaceBorder: "rgba(14, 17, 27, 0.14)",
    ink: "#0E111B",
    muted: "#38504A",
    subtle: "#66827B",
    hairline: "rgba(14, 17, 27, 0.08)",
    accent: "#0EA5E9",
    accentSoft: "#2EC4A0",
    passInk: "#065F46",
    passBg: "#D1FAE5",
  },
  coralRoseEditorial: {
    id: "coralRoseEditorial",
    polarity: "light",
    bg: "#F4979C",
    bgFlip: "#14121C",
    surface: "#FFFFFF",
    surfaceBorder: "rgba(20, 18, 28, 0.12)",
    ink: "#14121C",
    muted: "#584D56",
    subtle: "#8C7D88",
    hairline: "rgba(20, 18, 28, 0.10)",
    accent: "#E11D48",
    accentSoft: "rgba(225, 29, 72, 0.16)",
    passInk: "#065F46",
    passBg: "#D1FAE5",
  },
  appleCrispStudio: {
    id: "appleCrispStudio",
    polarity: "light",
    bg: "#FFFFFF",
    bgFlip: "#0B0B10",
    surface: "#F5F5F7",
    surfaceBorder: "rgba(11, 11, 16, 0.10)",
    ink: "#0B0B10",
    muted: "#5E5E68",
    subtle: "#9898A4",
    hairline: "rgba(11, 11, 16, 0.08)",
    accent: "#FF6A3D",
    accentSoft: "rgba(255, 106, 61, 0.14)",
    passInk: "#15803D",
    passBg: "#DCFCE7",
  },
  obsidianSilk: {
    id: "obsidianSilk",
    polarity: "dark",
    bg: "#080A0F",
    bgFlip: "#F4F3EF",
    surface: "#11151E",
    surfaceBorder: "rgba(255, 255, 255, 0.12)",
    ink: "#F4F5F7",
    muted: "#94A3B8",
    subtle: "#5B6475",
    hairline: "rgba(255, 255, 255, 0.08)",
    accent: "#6E7BF2",
    accentSoft: "rgba(110, 123, 242, 0.16)",
    passInk: "#34D399",
    passBg: "rgba(52, 211, 153, 0.16)",
  },
  warmAlabasterUI: {
    id: "warmAlabasterUI",
    polarity: "light",
    bg: "#F4F3EF",
    bgFlip: "#080A0F",
    surface: "#FFFFFF",
    surfaceBorder: "rgba(17, 19, 24, 0.12)",
    ink: "#111318",
    muted: "#525866",
    subtle: "#8C93A4",
    hairline: "rgba(17, 19, 24, 0.09)",
    accent: "#EA580C",
    accentSoft: "rgba(234, 88, 12, 0.12)",
    passInk: "#0F766E",
    passBg: "#CCFBF1",
  },
  atelierWarmStone: {
    id: "atelierWarmStone",
    polarity: "light",
    bg: "#F4F2EE",
    bgFlip: "#121210",
    surface: "#FFFFFF",
    surfaceBorder: "transparent",
    ink: "#141413",
    muted: "#5F5D57",
    subtle: "#96928A",
    hairline: "rgba(20, 20, 19, 0.06)",
    accent: "#2355F5",
    accentSoft: "rgba(35, 85, 245, 0.10)",
    passInk: "#166534",
    passBg: "#E6F6EC",
  },
  editorialCharcoal: {
    id: "editorialCharcoal",
    polarity: "dark",
    bg: "#121210",
    bgFlip: "#F4F2EE",
    surface: "#1B1B18",
    surfaceBorder: "transparent",
    ink: "#F5F3EE",
    muted: "#A39F96",
    subtle: "#6E6A63",
    hairline: "rgba(245, 243, 238, 0.06)",
    accent: "#2355F5",
    accentSoft: "rgba(35, 85, 245, 0.16)",
    passInk: "#4ADE80",
    passBg: "rgba(74, 222, 128, 0.14)",
  },
} as const satisfies Record<string, ArchetypePalette>;

export type ArchetypeName = keyof typeof ARCHETYPES;

/** Multi-layered ambient occlusion shadow tokens replacing decorative 1px borders. */
export const SHADOW_SURFACE =
  "0 1px 2px rgba(18, 18, 16, 0.03), 0 8px 24px -6px rgba(18, 18, 16, 0.06)";
export const SHADOW_ELEVATED =
  "0 2px 6px rgba(18, 18, 16, 0.04), 0 18px 42px -12px rgba(18, 18, 16, 0.10), 0 42px 84px -24px rgba(18, 18, 16, 0.08)";
export const SHADOW_FLOATING =
  "0 4px 12px rgba(18, 18, 16, 0.06), 0 28px 64px -16px rgba(18, 18, 16, 0.16), 0 56px 110px -28px rgba(18, 18, 16, 0.12)";
export const SHADOW_BUTTON =
  "0 2px 4px rgba(35, 85, 245, 0.18), 0 12px 28px -6px rgba(35, 85, 245, 0.34)";

/** Deterministic typing timestamps synced 1:1 with studio_synth.build_typing_char_times(). */
export const getTypingCharTimes = (text: string, startSec: number, endSec: number): number[] => {
  const n = text.length;
  if (n <= 0) return [];
  const span = Math.max(0, endSec - startSec);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const base = n > 1 ? startSec + (i / (n - 1)) * span : startSec;
    const jitter = Math.sin(i * 2.17 + 0.5) * 0.012;
    out.push(Math.max(startSec, Math.min(endSec, base + jitter)));
  }
  return out;
};

/** Returns exact visible prefix of text at timeline second t matching audio keystrokes. */
export const getTypedPrefix = (
  text: string,
  t: number,
  startSec: number,
  endSec: number,
): string => {
  const times = getTypingCharTimes(text, startSec, endSec);
  let count = 0;
  for (let i = 0; i < times.length; i++) {
    if (t >= times[i]) {
      count = i + 1;
    } else {
      break;
    }
  }
  return text.slice(0, count);
};

export const SAFE = {
  top: 155,
  side: 76,
  bottom: 260,
} as const;

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN = Easing.bezier(0.6, 0, 0.9, 0.35);
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OVERSHOOT = Easing.bezier(0.55, 0, 0.2, 1.12);
// After Effects Speed Graph & verified studio motion curves
export const EASE_SNAP = Easing.bezier(0.08, 0.94, 0.16, 1.0);
export const EASE_AE_SNAP = Easing.bezier(0.06, 0.94, 0.14, 1.0);
export const EASE_WHIP = Easing.bezier(0.84, 0.0, 0.16, 1.0);
export const EASE_EXPO_OUT = Easing.bezier(0.19, 1.0, 0.22, 1.0);
export const EASE_QUART_IN = Easing.bezier(0.895, 0.03, 0.685, 0.22);
export const EASE_QUART_IO = Easing.bezier(0.77, 0.0, 0.175, 1.0);
export const EASE_POWER2_OUT = Easing.bezier(0.25, 1.0, 0.5, 1.0);
export const EASE_LINEAR = (v: number) => v;

/** Asymmetric studio anticipation pullback followed by fast snap settle. */
export const easeAnticipate = (u: number, dip = 0.06): number => {
  const c = Math.max(0, Math.min(1, u));
  if (c < 0.18) {
    return -dip * Math.sin((c / 0.18) * Math.PI);
  }
  const rem = (c - 0.18) / 0.82;
  return EASE_AE_SNAP(rem);
};

/** Physical damped spring response for natural settling without abrupt stops. */
export const springSettle = (t: number, startSec: number, freqHz = 3.2, damping = 6.5): number => {
  const dt = t - startSec;
  if (dt <= 0) return 0;
  return 1 - Math.exp(-damping * dt) * Math.cos(2 * Math.PI * freqHz * dt);
};

/** 2-4 frame cascade progress helper for multi-layer studio choreography. */
export const staggerProg = (
  t: number,
  baseStart: number,
  idx: number,
  stepSec = 0.045,
  dur = 0.42,
  easing: (v: number) => number = EASE_AE_SNAP,
): number => prog(t, baseStart + idx * stepSec, baseStart + idx * stepSec + dur, easing);

export const CURVES = {
  out: EASE_OUT,
  in: EASE_IN,
  io: EASE_IO,
  snap: EASE_SNAP,
  aeSnap: EASE_AE_SNAP,
  whip: EASE_WHIP,
  expoOut: EASE_EXPO_OUT,
  quartIn: EASE_QUART_IN,
  quartIO: EASE_QUART_IO,
  power2Out: EASE_POWER2_OUT,
  overshoot: EASE_OVERSHOOT,
  linear: EASE_LINEAR,
} as const;

export type CurveName = keyof typeof CURVES;

/** Interpolate optical zoom / scale cleanly in log space so constant acceleration feels cinematic. */
export const logZoom = (z0: number, z1: number, u: number): number => {
  const safe0 = Math.max(0.05, z0);
  const safe1 = Math.max(0.05, z1);
  return Math.exp(Math.log(safe0) + (Math.log(safe1) - Math.log(safe0)) * clamp01(u));
};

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
