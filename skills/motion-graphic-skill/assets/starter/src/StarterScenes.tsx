import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import tl from "./timeline.json";
import {
  ARCHETYPES,
  type ArchetypePalette,
  EASE_IO,
  EASE_OUT,
  FRAUNCES_ITALIC_FONT,
  MONO_FONT,
  SANS_FONT,
  prog,
} from "./lib/motion";
import { ClampedBlenderFrame, CleanWordSlideUp } from "./components/HybridOverlays";
import { InteractiveCursor } from "./components/MotionPrimitives";

export const ACTIVE_PALETTE: ArchetypePalette = ARCHETYPES.coralNavyEditorial;
export const ENABLE_AUDIO = true;

export const StarterScenes: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pal = ACTIVE_PALETTE;
  const { s2_prompt, s3_assembly, s4_wave, s5_resolve } = tl.shots;
  const ev = tl.events;

  // Transition progress curves (each ~0.64s / 19 frames, EASE_IO)
  const t1Dur = 0.64;
  const t2Dur = 0.64;
  const t3Dur = 0.66;
  const t4Dur = 0.64;

  const p1 = prog(t, ev.wipeToPrompt, ev.wipeToPrompt + t1Dur, EASE_IO);
  const p2 = prog(t, ev.wipeToAssembly, ev.wipeToAssembly + t2Dur, EASE_IO);
  const p3 = prog(t, ev.wipeToWave, ev.wipeToWave + t3Dur, EASE_IO);
  const p4 = prog(t, ev.wipeToResolve, ev.wipeToResolve + t4Dur, EASE_IO);

  // Subtle botanical drift (Uploaded Photo #1 leaf silhouettes in Ivory scenes)
  const leafDrift = Math.sin(t * 1.1) * 8;

  // Shot 1: Tangled bezier curves draw and gently settle straight
  const untangleP = prog(t, ev.untangleSnap, ev.untangleSnap + 0.55, EASE_IO);

  // Shot 2: Clean workspace card typewriter & macOS cursor click
  const promptFull = "Buatkan fitur autentikasi & uji unit";
  const typedN = Math.min(
    promptFull.length,
    Math.max(0, Math.floor(((t - ev.typeStart) / Math.max(0.2, ev.typeClick - ev.typeStart - 0.15)) * promptFull.length)),
  );
  const cursorT = prog(t, ev.cursorMove, ev.typeClick, EASE_IO);
  const cursorX = 240 + cursorT * 520;
  const cursorY = 675 - Math.sin(cursorT * Math.PI) * 55 - cursorT * 48;
  const cursorClick = t >= ev.typeClick - 0.04 && t <= ev.typeClick + 0.16;
  const promptConfirmed = t >= ev.typeClick + 0.08;
  const checkDraw = prog(t, ev.typeClick + 0.10, ev.typeClick + 0.45, EASE_OUT);

  // Shot 4: Photo #2 Flowing Coral & White diagonal wave offset
  const waveShift = prog(t, s4_wave.start, s5_resolve.start, EASE_OUT);

  // ===========================================================================
  // TRANSITION 1 GEOMETRY (3.28s - 3.92s): Stylus Coral-Navy Iris Portal
  // ===========================================================================
  const t1Cx = 580;
  const t1Cy = 1140;
  const t1MaxR = 1390;
  const t1R = p1 * t1MaxR;

  // ===========================================================================
  // TRANSITION 2 GEOMETRY (7.08s - 7.72s): Diagonal Triple-Band Shutter (-16 deg)
  // ===========================================================================
  const t2CenterY = -320 + p2 * 2600;
  const t2LeftY = t2CenterY + 170;
  const t2RightY = t2CenterY - 170;

  // ===========================================================================
  // TRANSITION 3 GEOMETRY (10.88s - 11.54s): Photo #2 Flowing Wave Crest Wipe
  // ===========================================================================
  const t3BaseY = 2160 - p3 * 2440;
  const t3LeftY = t3BaseY + 90;
  const t3RightY = t3BaseY - 90;

  const buildWaveRibbon = (yOffsetTop: number, yOffsetBot: number, phase: number, amp: number) => {
    const steps = 16;
    const topPts: string[] = [];
    const botPts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = -40 + u * 1160;
      const seamY = t3LeftY * (1 - u) + t3RightY * u;
      const waveTop = seamY + yOffsetTop + Math.sin(u * Math.PI * 3 + t * 11 + phase) * amp;
      const waveBot = seamY + yOffsetBot + Math.sin(u * Math.PI * 3 + t * 11 + phase + 0.7) * (amp * 0.85);
      topPts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${waveTop.toFixed(1)}`);
      botPts.unshift(`L ${x.toFixed(1)} ${waveBot.toFixed(1)}`);
    }
    return `${topPts.join(" ")} ${botPts.join(" ")} Z`;
  };

  // ===========================================================================
  // TRANSITION 4 GEOMETRY (14.48s - 15.12s): Marigold & Coral Sun-Bloom Portal
  // ===========================================================================
  const t4Cx = 485;
  const t4Cy = 1015;
  const t4MaxR = 1340;
  const t4R = p4 * t4MaxR;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#F4F2ED" }}>
      {/* ===================================================================== */}
      {/* SCENE 1 (0.0s - 3.92s): Coral Studio Monitor + Untangling Bezier Code */}
      {/* ===================================================================== */}
      {p1 < 0.998 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#F4F2ED",
            transform: `translateY(${(-p1 * 42).toFixed(1)}px) scale(${(1 + p1 * 0.14).toFixed(3)})`,
            transformOrigin: `${t1Cx}px ${t1Cy}px`,
          }}
        >
          {/* Photo #1 Soft Botanical Leaves Backdrop */}
          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <path
              d={`M -40 1420 C 90 ${1140 + leafDrift}, 290 ${1180 - leafDrift}, 320 1560 C 180 1660, 20 1620, -40 1420 Z`}
              fill="#DDE5F7"
              opacity={0.78}
            />
            <path
              d={`M 1120 1280 C 920 ${1060 - leafDrift}, 740 ${1190 + leafDrift}, 780 1590 C 920 1670, 1060 1540, 1120 1280 Z`}
              fill="#DDE5F7"
              opacity={0.72}
            />
            <ellipse cx={210} cy={1490 + leafDrift * 0.5} rx={125} ry={210} transform="rotate(-24 210 1490)" fill="#C9D7F5" opacity={0.45} />
          </svg>

          {/* Clamped Shot 1 3D Monitor (never blinks out before portal finishes) */}
          <ClampedBlenderFrame minFrame={1} maxFrame={107} />

          {/* Shot 1 Editorial Typography + Untangling Bezier Code Lines */}
          <div
            style={{
              position: "absolute",
              top: 215,
              left: 82,
              right: 82,
              pointerEvents: "none",
            }}
          >
            <div style={{ fontFamily: SANS_FONT, fontSize: 78, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.03em", color: "#171654" }}>
              <CleanWordSlideUp text="Dulu, satu fitur" start={0.04} stagger={0.07} dur={0.40} />
              <div>
                <CleanWordSlideUp text="butuh ratusan" start={0.22} stagger={0.07} dur={0.40} />{" "}
                <span style={{ fontFamily: FRAUNCES_ITALIC_FONT, fontWeight: 600, fontSize: 84, color: "#F27457" }}>
                  <CleanWordSlideUp text="baris." start={0.42} dur={0.42} />
                </span>
              </div>
            </div>

            <svg width={916} height={150} viewBox="0 0 916 150" style={{ marginTop: 34, overflow: "visible" }}>
              {[0, 1, 2].map((i) => {
                const amp = (1 - untangleP) * (i % 2 === 0 ? 48 : -44);
                const yBase = 26 + i * 38;
                const strokeCol = i === 1 ? "#F27457" : "#171654";
                const lenProg = prog(t, 0.12 + i * 0.08, 0.95 + i * 0.1, EASE_OUT);
                return (
                  <path
                    key={i}
                    d={`M 0 ${yBase} C 220 ${yBase + amp}, 440 ${yBase - amp}, 680 ${yBase + amp * 0.5} S 820 ${yBase}, 900 ${yBase}`}
                    fill="none"
                    stroke={strokeCol}
                    strokeWidth={5}
                    strokeLinecap="round"
                    strokeDasharray={980}
                    strokeDashoffset={980 * (1 - lenProg)}
                    opacity={i === 1 ? 0.95 : 0.72}
                  />
                );
              })}
            </svg>
          </div>
        </AbsoluteFill>
      )}

      {/* ===================================================================== */}
      {/* SCENE 2 (3.28s - 7.72s): Botanical Periwinkle Prompt Workspace        */}
      {/* Revealed inside Transition 1 Iris Portal; exits with Transition 2     */}
      {/* ===================================================================== */}
      {p1 > 0.002 && p2 < 0.998 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#DDE5F7",
            clipPath: p1 < 0.995 ? `circle(${t1R.toFixed(1)}px at ${t1Cx}px ${t1Cy}px)` : undefined,
          }}
        >
          <AbsoluteFill
            style={{
              transform: `translate(${(-p2 * 78).toFixed(1)}px, ${((1 - p1) * 90 + p2 * 105).toFixed(1)}px) scale(${(0.86 + 0.14 * p1 - p2 * 0.08).toFixed(3)})`,
            }}
          >
            {/* Clamped Shot 2 3D Blueprint Sheets */}
            <ClampedBlenderFrame
              minFrame={108}
              maxFrame={221}
              style={{
                transform: `rotate(${((1 - p1) * -6).toFixed(2)}deg)`,
              }}
            />

            {/* Shot 2 Typography + White Prompt Card + Interactive Cursor */}
            <div
              style={{
                position: "absolute",
                top: 215,
                left: 82,
                right: 82,
                pointerEvents: "none",
              }}
            >
              <div style={{ fontFamily: SANS_FONT, fontSize: 74, fontWeight: 800, lineHeight: 1.06, letterSpacing: "-0.03em", color: "#171654", marginBottom: 42 }}>
                <CleanWordSlideUp text="Kini cukup" start={s2_prompt.start + 0.04} stagger={0.07} dur={0.38} />
                <div>
                  <CleanWordSlideUp text="arahkan" start={s2_prompt.start + 0.18} stagger={0.07} dur={0.38} />{" "}
                  <span style={{ fontFamily: FRAUNCES_ITALIC_FONT, fontWeight: 600, fontSize: 82, color: "#3754E6" }}>
                    <CleanWordSlideUp text="satu ide." start={s2_prompt.start + 0.32} dur={0.40} />
                  </span>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 24,
                  padding: "30px 32px",
                  border: "1.5px solid rgba(23, 22, 84, 0.12)",
                  boxShadow: "0 20px 50px rgba(23, 22, 84, 0.08)",
                  transform: `translateY(${((1 - prog(t, s2_prompt.start + 0.1, s2_prompt.start + 0.55, EASE_OUT)) * 28).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18 }}>
                  <div style={{ fontFamily: SANS_FONT, fontSize: 28, fontWeight: 500, color: "#171654", lineHeight: 1.35 }}>
                    {promptFull.slice(0, typedN)}
                    {!promptConfirmed && (
                      <span style={{ display: "inline-block", width: 3, height: 28, marginLeft: 5, verticalAlign: "middle", backgroundColor: "#F27457", opacity: Math.floor(frame / 10) % 2 === 0 ? 1 : 0.15 }} />
                    )}
                  </div>

                  <div
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: "50%",
                      backgroundColor: promptConfirmed ? "#7FE3D3" : "#3754E6",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      transform: `scale(${cursorClick ? 0.90 : 1})`,
                    }}
                  >
                    {promptConfirmed ? (
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M5 12.5 L10 17.5 L19 7"
                          stroke="#171654"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray={30}
                          strokeDashoffset={30 * (1 - checkDraw)}
                        />
                      </svg>
                    ) : (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                        <path d="M5 12H19M13 6L19 12L13 18" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                </div>
              </div>

              {t >= ev.cursorMove - 0.15 && (
                <InteractiveCursor x={cursorX - 82} y={cursorY - 215} clicking={cursorClick} palette={pal} />
              )}
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* ===================================================================== */}
      {/* SCENE 3 (7.08s - 11.54s): Modular 4-Stage Architectural Tower         */}
      {/* Revealed by Transition 2 Diagonal Shutter; lifted by Transition 3 Wave*/}
      {/* ===================================================================== */}
      {p2 > 0.002 && p3 < 0.998 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#F6F2EC",
            clipPath:
              p2 < 0.995
                ? `polygon(0px 0px, 1080px 0px, 1080px ${t2RightY.toFixed(1)}px, 0px ${t2LeftY.toFixed(1)}px)`
                : undefined,
          }}
        >
          <AbsoluteFill
            style={{
              transform: `translateY(${((1 - p2) * -85 - p3 * 135).toFixed(1)}px) scale(${(0.88 + 0.12 * p2 - p3 * 0.10).toFixed(3)})`,
            }}
          >
            {/* Clamped Shot 3 3D Architectural Tower (soft top mask hides blocks queued above y=500 before drop) */}
            <ClampedBlenderFrame
              minFrame={222}
              maxFrame={335}
              style={{
                WebkitMaskImage: "linear-gradient(to bottom, transparent 0px, transparent 500px, black 610px)",
                maskImage: "linear-gradient(to bottom, transparent 0px, transparent 500px, black 610px)",
              }}
            />

            {/* Shot 3 Typography + Linear Node Connector Trace */}
            <div
              style={{
                position: "absolute",
                top: 215,
                left: 82,
                right: 82,
                pointerEvents: "none",
              }}
            >
              <div style={{ fontFamily: SANS_FONT, fontSize: 72, fontWeight: 800, lineHeight: 1.06, letterSpacing: "-0.03em", color: "#1B1B1F", marginBottom: 42 }}>
                <CleanWordSlideUp text="Agent menyusun," start={s3_assembly.start + 0.05} stagger={0.07} dur={0.38} />
                <div>
                  <CleanWordSlideUp text="menguji, lalu" start={s3_assembly.start + 0.20} stagger={0.07} dur={0.38} />{" "}
                  <span style={{ fontFamily: FRAUNCES_ITALIC_FONT, fontWeight: 600, fontSize: 80, color: "#3754E6" }}>
                    <CleanWordSlideUp text="merapikan." start={s3_assembly.start + 0.36} dur={0.40} />
                  </span>
                </div>
              </div>

              <div style={{ position: "relative", paddingTop: 12 }}>
                <svg width={916} height={34} viewBox="0 0 916 34" style={{ display: "block", marginBottom: 14 }}>
                  <line x1={38} y1={17} x2={878} y2={17} stroke="rgba(27,27,31,0.14)" strokeWidth={3} strokeLinecap="round" />
                  <line
                    x1={38}
                    y1={17}
                    x2={38 + 840 * prog(t, ev.block1, ev.block4 + 0.35, EASE_OUT)}
                    y2={17}
                    stroke="#3754E6"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                  />
                  {[
                    { x: 38, at: ev.block1, fill: "#FFFFFF", stroke: "#1B1B1F" },
                    { x: 318, at: ev.block2, fill: "#7FE3D3", stroke: "#1B1B1F" },
                    { x: 598, at: ev.block3, fill: "#3754E6", stroke: "#3754E6" },
                    { x: 878, at: ev.block4, fill: "#F27457", stroke: "#F27457" },
                  ].map((dot, idx) => {
                    const s = spring({ frame: frame - Math.round(dot.at * fps), fps, config: { damping: 14, stiffness: 180, mass: 0.7 } });
                    return (
                      <circle
                        key={idx}
                        cx={dot.x}
                        cy={17}
                        r={interpolate(s, [0, 1], [0, 12])}
                        fill={dot.fill}
                        stroke={dot.stroke}
                        strokeWidth={3}
                      />
                    );
                  })}
                </svg>

                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS_FONT, fontSize: 22, fontWeight: 700, color: "#1B1B1F" }}>
                  {[
                    { label: "Rancang", at: ev.block1 },
                    { label: "Bangun", at: ev.block2 },
                    { label: "Uji", at: ev.block3 },
                    { label: "Rilis", at: ev.block4 },
                  ].map((item) => {
                    const p = prog(t, item.at, item.at + 0.32, EASE_OUT);
                    return (
                      <span key={item.label} style={{ opacity: p, transform: `translateY(${((1 - p) * 10).toFixed(1)}px)` }}>
                        {item.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* ===================================================================== */}
      {/* SCENE 4 (10.88s - 15.12s): Deep Royal Navy & Flowing White/Coral Wave */}
      {/* Surges up with Transition 3 Wave Crest; blooms into Transition 4 Sun  */}
      {/* ===================================================================== */}
      {p3 > 0.002 && p4 < 0.998 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#171654",
            clipPath:
              p3 < 0.995
                ? `polygon(0px ${t3LeftY.toFixed(1)}px, 1080px ${t3RightY.toFixed(1)}px, 1080px 1920px, 0px 1920px)`
                : undefined,
          }}
        >
          <AbsoluteFill
            style={{
              transform: `translate(${((1 - p3) * -85).toFixed(1)}px, ${((1 - p3) * 125).toFixed(1)}px) scale(${(0.88 + 0.12 * p3 - p4 * 0.10).toFixed(3)}) rotate(${(p4 * 4.5).toFixed(2)}deg)`,
            }}
          >
            {/* Photo #2 Dynamic White & Coral Sweeping Wave Band */}
            <svg
              width={1080}
              height={1920}
              viewBox="0 0 1080 1920"
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <path
                d={`M -120 ${1680 - waveShift * 140} C 260 ${1520 - waveShift * 90}, 420 ${1180 + waveShift * 60}, 1180 ${940 - waveShift * 110} L 1180 ${1150 - waveShift * 110} C 520 ${1360 + waveShift * 50}, 320 ${1690 - waveShift * 70}, -120 ${1860 - waveShift * 130} Z`}
                fill="#FFFFFF"
              />
              <polygon
                points={`${160 + waveShift * 75},${1220 - waveShift * 40} ${290 + waveShift * 75},${1170 - waveShift * 40} ${245 + waveShift * 75},${1295 - waveShift * 40}`}
                fill="#F27457"
              />
              <polygon
                points={`${770 - waveShift * 55},${1470 - waveShift * 35} ${920 - waveShift * 55},${1400 - waveShift * 35} ${865 - waveShift * 55},${1550 - waveShift * 35}`}
                fill="#F27457"
              />
              <path
                d="M 80 1120 Q 210 1060 320 1130 T 560 1100"
                fill="none"
                stroke="#7FE3D3"
                strokeWidth={7}
                strokeLinecap="round"
                opacity={0.75}
              />
            </svg>

            {/* Clamped Shot 4 3D Wave Discs */}
            <ClampedBlenderFrame minFrame={336} maxFrame={443} />

            {/* Shot 4 Typography */}
            <div
              style={{
                position: "absolute",
                top: 230,
                left: 82,
                right: 82,
                pointerEvents: "none",
              }}
            >
              <div style={{ fontFamily: SANS_FONT, fontSize: 78, fontWeight: 800, lineHeight: 1.04, letterSpacing: "-0.03em", color: "#FFFFFF" }}>
                <CleanWordSlideUp text="Bukan digantikan," start={s4_wave.start + 0.06} stagger={0.07} dur={0.40} />
                <div>
                  <CleanWordSlideUp text="peranmu" start={s4_wave.start + 0.24} stagger={0.07} dur={0.40} />{" "}
                  <span style={{ fontFamily: FRAUNCES_ITALIC_FONT, fontWeight: 600, fontSize: 88, color: "#F27457" }}>
                    <CleanWordSlideUp text="bertumbuh." start={s4_wave.start + 0.40} dur={0.42} />
                  </span>
                </div>
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* ===================================================================== */}
      {/* SCENE 5 (14.48s - 18.0s): Calm Warm Ivory Architect Resolve           */}
      {/* Revealed inside Transition 4 Marigold & Coral Botanical Sun-Bloom     */}
      {/* ===================================================================== */}
      {p4 > 0.002 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#F4F2ED",
            clipPath: p4 < 0.995 ? `circle(${t4R.toFixed(1)}px at ${t4Cx}px ${t4Cy}px)` : undefined,
          }}
        >
          <AbsoluteFill
            style={{
              transform: `translateY(${((1 - p4) * 85).toFixed(1)}px) scale(${(0.88 + 0.12 * p4).toFixed(3)})`,
            }}
          >
            {/* Photo #1 Soft Botanical Leaves Backdrop */}
            <svg
              width={1080}
              height={1920}
              viewBox="0 0 1080 1920"
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <path
                d={`M -40 1420 C 90 ${1140 + leafDrift}, 290 ${1180 - leafDrift}, 320 1560 C 180 1660, 20 1620, -40 1420 Z`}
                fill="#DDE5F7"
                opacity={0.78}
              />
              <path
                d={`M 1120 1280 C 920 ${1060 - leafDrift}, 740 ${1190 + leafDrift}, 780 1590 C 920 1670, 1060 1540, 1120 1280 Z`}
                fill="#DDE5F7"
                opacity={0.72}
              />
              <ellipse cx={210} cy={1490 + leafDrift * 0.5} rx={125} ry={210} transform="rotate(-24 210 1490)" fill="#C9D7F5" opacity={0.45} />
            </svg>

            {/* Clamped Shot 5 3D Architectural Tower Resolve */}
            <ClampedBlenderFrame minFrame={444} maxFrame={540} />

            {/* Shot 5 Calm Resolve Typography */}
            <div
              style={{
                position: "absolute",
                top: 245,
                left: 82,
                right: 82,
                textAlign: "center",
                pointerEvents: "none",
              }}
            >
              <div style={{ fontFamily: SANS_FONT, fontSize: 78, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.03em", color: "#171654" }}>
                <CleanWordSlideUp text="Programmer menjadi" start={ev.resolveHold} stagger={0.07} dur={0.40} style={{ justifyContent: "center" }} />
                <div style={{ fontFamily: FRAUNCES_ITALIC_FONT, fontWeight: 600, fontSize: 90, color: "#F27457", marginTop: 4 }}>
                  <CleanWordSlideUp text="arsitek sistem." start={ev.resolveHold + 0.22} stagger={0.07} dur={0.42} style={{ justifyContent: "center" }} />
                </div>
              </div>

              <div
                style={{
                  marginTop: 28,
                  fontFamily: MONO_FONT,
                  fontSize: 21,
                  fontWeight: 500,
                  letterSpacing: "0.02em",
                  color: "#5B618A",
                  opacity: prog(t, ev.resolveHold + 0.52, ev.resolveHold + 0.92, EASE_OUT),
                  transform: `translateY(${((1 - prog(t, ev.resolveHold + 0.52, ev.resolveHold + 0.92, EASE_OUT)) * 12).toFixed(1)}px)`,
                }}
              >
                Manusia merancang. Agent mengeksekusi.
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* ===================================================================== */}
      {/* FOREGROUND EDITORIAL TRANSITION OVERLAYS (zIndex 45, above 3D & type) */}
      {/* Every scene handoff has a distinct, crafted geometric motion graphic  */}
      {/* ===================================================================== */}

      {/* TRANSITION 1 OVERLAY (3.28s - 3.92s): Stylus Coral-Navy Iris Portal */}
      {p1 > 0.005 && p1 < 0.995 && (
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 45 }}
        >
          <circle cx={t1Cx} cy={t1Cy} r={Math.max(0, t1R + 44)} fill="none" stroke="#F27457" strokeWidth={56} />
          <circle cx={t1Cx} cy={t1Cy} r={Math.max(0, t1R)} fill="none" stroke="#171654" strokeWidth={38} />
          <circle cx={t1Cx} cy={t1Cy} r={Math.max(0, t1R - 30)} fill="none" stroke="#7FE3D3" strokeWidth={22} />
          {Array.from({ length: 8 }).map((_, idx) => {
            const ang = (idx * 45 + p1 * 140) * (Math.PI / 180);
            const orbitR = t1R + 18;
            const ox = t1Cx + Math.cos(ang) * orbitR;
            const oy = t1Cy + Math.sin(ang) * orbitR;
            return (
              <circle
                key={idx}
                cx={ox.toFixed(1)}
                cy={oy.toFixed(1)}
                r={idx % 2 === 0 ? 18 : 12}
                fill={idx % 2 === 0 ? "#F5A638" : "#FFFFFF"}
                stroke="#171654"
                strokeWidth={4}
              />
            );
          })}
        </svg>
      )}

      {/* TRANSITION 2 OVERLAY (7.08s - 7.72s): Diagonal Triple-Band Shutter */}
      {p2 > 0.005 && p2 < 0.995 && (
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 45 }}
        >
          {/* Leading Cobalt Diagonal Band */}
          <polygon
            points={`0,${(t2LeftY + 32).toFixed(1)} 1080,${(t2RightY + 32).toFixed(1)} 1080,${(t2RightY + 115).toFixed(1)} 0,${(t2LeftY + 115).toFixed(1)}`}
            fill="#3754E6"
          />
          {/* Center Aqua-Mint Diagonal Band covering the exact polygon cut */}
          <polygon
            points={`0,${(t2LeftY - 36).toFixed(1)} 1080,${(t2RightY - 36).toFixed(1)} 1080,${(t2RightY + 34).toFixed(1)} 0,${(t2LeftY + 34).toFixed(1)}`}
            fill="#7FE3D3"
          />
          {/* Trailing Coral Terracotta Diagonal Band */}
          <polygon
            points={`0,${(t2LeftY - 102).toFixed(1)} 1080,${(t2RightY - 102).toFixed(1)} 1080,${(t2RightY - 34).toFixed(1)} 0,${(t2LeftY - 34).toFixed(1)}`}
            fill="#F27457"
          />
          {/* Crisp Royal Navy Architectural Divider Rules & Sliding Diamonds */}
          <line x1={0} y1={t2LeftY + 33} x2={1080} y2={t2RightY + 33} stroke="#171654" strokeWidth={6} />
          <line x1={0} y1={t2LeftY - 35} x2={1080} y2={t2RightY - 35} stroke="#171654" strokeWidth={6} />
          {[0.18, 0.42, 0.66, 0.86].map((u, idx) => {
            const dx = u * 1080;
            const dy = t2LeftY * (1 - u) + t2RightY * u;
            return (
              <rect
                key={idx}
                x={dx - 16}
                y={dy - 16}
                width={32}
                height={32}
                rx={8}
                transform={`rotate(${(-16 + p2 * 90).toFixed(1)} ${dx.toFixed(1)} ${dy.toFixed(1)})`}
                fill={idx % 2 === 0 ? "#FFFFFF" : "#F5A638"}
                stroke="#171654"
                strokeWidth={4}
              />
            );
          })}
        </svg>
      )}

      {/* TRANSITION 3 OVERLAY (10.88s - 11.54s): Photo #2 Flowing Wave Crest Wipe */}
      {p3 > 0.005 && p3 < 0.995 && (
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 45 }}
        >
          {/* Upper Coral Wave Crest */}
          <path d={buildWaveRibbon(-115, 20, 0.0, 34)} fill="#F27457" />
          {/* Middle Crisp White Wave Foam Band straddling the cut */}
          <path d={buildWaveRibbon(-35, 95, 1.1, 30)} fill="#FFFFFF" />
          {/* Lower Pastel Aqua-Mint Ribbon Curl */}
          <path d={buildWaveRibbon(45, 130, 2.2, 24)} fill="#7FE3D3" />
          {/* Surfing Marigold & Navy Geometric Accents matching Uploaded Photo #2 */}
          {[0.22, 0.52, 0.80].map((u, idx) => {
            const wx = u * 1080;
            const wy = t3LeftY * (1 - u) + t3RightY * u - 15 + Math.sin(u * 5 + p3 * 8) * 26;
            return (
              <circle
                key={idx}
                cx={wx.toFixed(1)}
                cy={wy.toFixed(1)}
                r={idx === 1 ? 26 : 19}
                fill={idx === 1 ? "#F5A638" : "#171654"}
                stroke="#FFFFFF"
                strokeWidth={5}
              />
            );
          })}
        </svg>
      )}

      {/* TRANSITION 4 OVERLAY (14.48s - 15.12s): Marigold & Coral Sun-Bloom Ring */}
      {p4 > 0.005 && p4 < 0.995 && (
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 45 }}
        >
          <circle cx={t4Cx} cy={t4Cy} r={Math.max(0, t4R + 46)} fill="none" stroke="#F5A638" strokeWidth={54} />
          <circle cx={t4Cx} cy={t4Cy} r={Math.max(0, t4R)} fill="none" stroke="#F27457" strokeWidth={42} />
          <circle cx={t4Cx} cy={t4Cy} r={Math.max(0, t4R - 34)} fill="none" stroke="#DDE5F7" strokeWidth={28} />
          {Array.from({ length: 12 }).map((_, idx) => {
            const ang = (idx * 30 - p4 * 90) * (Math.PI / 180);
            const pr = t4R + 22;
            const px = t4Cx + Math.cos(ang) * pr;
            const py = t4Cy + Math.sin(ang) * pr;
            return (
              <circle
                key={idx}
                cx={px.toFixed(1)}
                cy={py.toFixed(1)}
                r={idx % 2 === 0 ? 20 : 14}
                fill={idx % 2 === 0 ? "#7FE3D3" : "#FFFFFF"}
                stroke="#171654"
                strokeWidth={3.5}
              />
            );
          })}
        </svg>
      )}
    </AbsoluteFill>
  );
};
