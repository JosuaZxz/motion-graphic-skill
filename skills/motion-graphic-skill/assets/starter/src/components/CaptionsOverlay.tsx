import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import wordsData from "../../public/audio/words.json";
import { type ArchetypePalette, EASE_OUT, SANS_FONT } from "../lib/motion";

export type WordEntry = {
  w: string;
  s: number;
  e: number;
  startMs: number;
  endMs: number;
  line: string;
};

type CaptionChunk = {
  tokens: { text: string; highlight: boolean }[];
  startFrame: number;
  endFrame: number;
};

const EMPHASIS_WORDS = new Set([
  "MOTION",
  "ONE",
  "CLEAN",
  "CODE",
  "ZERO",
  "COMMENT",
  "FRAME",
]);

const cleanToken = (raw: string) =>
  raw.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").toUpperCase();

const buildChunks = (words: WordEntry[], fps: number): CaptionChunk[] => {
  const chunks: CaptionChunk[] = [];
  let i = 0;

  while (i < words.length) {
    const first = words[i];
    const next = words[i + 1];
    const third = words[i + 2];

    const pairLen = next ? first.w.length + next.w.length : 99;
    const canPair =
      Boolean(next) &&
      next.line === first.line &&
      !/[.,!?]$/.test(first.w) &&
      pairLen <= 16 &&
      next.s - first.e < 0.28;

    let picked = canPair ? [first, next] : [first];
    if (
      canPair &&
      third &&
      third.line === first.line &&
      !/[.,!?]$/.test(next.w) &&
      pairLen + third.w.length <= 21 &&
      third.s - next.e < 0.24
    ) {
      picked = [first, next, third];
    }

    const last = picked[picked.length - 1];
    const nextAfter = words[i + picked.length];
    const startFrame = Math.max(0, Math.round(first.s * fps));
    const maxHoldFrame =
      nextAfter && nextAfter.line === first.line
        ? Math.max(startFrame + 3, Math.round(nextAfter.s * fps))
        : Math.round((last.e + 0.28) * fps);
    const endFrame = Math.min(maxHoldFrame, Math.round((last.e + 0.20) * fps));

    chunks.push({
      tokens: picked.map((p) => ({
        text: p.w,
        highlight: EMPHASIS_WORDS.has(cleanToken(p.w)),
      })),
      startFrame,
      endFrame,
    });
    i += picked.length;
  }

  for (let k = 0; k < chunks.length - 1; k++) {
    if (chunks[k].endFrame > chunks[k + 1].startFrame) {
      chunks[k].endFrame = chunks[k + 1].startFrame;
    }
  }
  return chunks;
};

type CaptionsOverlayProps = {
  palette: ArchetypePalette;
};

export const CaptionsOverlay: React.FC<CaptionsOverlayProps> = ({ palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chunks = useMemo(() => buildChunks((wordsData.words || []) as WordEntry[], fps), [fps]);
  const active = chunks.find((c) => frame >= c.startFrame && frame < c.endFrame);
  if (!active) return null;

  const age = frame - active.startFrame;
  const rise = interpolate(age, [0, 5], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });
  const op = interpolate(age, [0, 3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  const isDark = palette.polarity === "dark";

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 220,
        paddingLeft: 76,
        paddingRight: 76,
      }}
    >
      <div
        style={{
          backgroundColor: isDark ? "#121316" : palette.surface,
          border: `2px solid ${isDark ? "rgba(255,255,255,0.22)" : palette.ink}`,
          boxShadow: "0 10px 26px rgba(0, 0, 0, 0.14)",
          borderRadius: 16,
          padding: "16px 30px",
          opacity: op,
          transform: `translateY(${rise.toFixed(2)}px)`,
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 14px",
          maxWidth: 920,
        }}
      >
        {active.tokens.map((tok, idx) => (
          <span
            key={`${active.startFrame}_${idx}`}
            style={{
              fontFamily: SANS_FONT,
              fontWeight: tok.highlight ? 800 : 700,
              fontSize: 46,
              lineHeight: 1.18,
              color: tok.highlight ? palette.accent : isDark ? "#F8FAFC" : palette.ink,
            }}
          >
            {tok.text}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
