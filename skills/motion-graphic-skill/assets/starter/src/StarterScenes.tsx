import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import tl from "./timeline.json";
import {
  ARCHETYPES,
  type ArchetypePalette,
  EASE_IO,
  EASE_SNAP,
  EASE_WHIP,
  FRAUNCES_ITALIC_FONT,
  MONO_FONT,
  SANS_FONT,
  SERIF_ITALIC_FONT,
  SPACE_GROTESK_FONT,
  SYNE_FONT,
  clamp01,
  logZoom,
  prog,
} from "./lib/motion";
import { CameraRig3D, GlassPlate3D, StudioStage3D } from "./components/Scene3DPrimitives";
import {
  type Camera3DKey,
  CinemaPostGrade,
  DepthPlane,
  KineticIntegratedHeadline,
  OpticalGlassPanel,
  RackFocusStage,
  VelocityMotionBlur,
  useTimelineSec,
} from "./components/VfxCompositor";

export const ACTIVE_PALETTE: ArchetypePalette = ARCHETYPES.obsidianSpotlight;
export const ENABLE_AUDIO = false;
export const ENABLE_CAPTIONS = false;

const OrbitingGyroMesh: React.FC<{ localT: number }> = ({ localT }) => {
  const rotA = localT * 0.52;
  const rotB = -localT * 0.36;
  return (
    <group position={[0.1, 0.05, -0.9]}>
      <GlassPlate3D
        size={[2.4, 0.12, 1.65]}
        position={[-0.95, 0.75, -0.9]}
        rotation={[0.28 + rotB * 0.25, -0.48 + rotA * 0.35, 0.16]}
        tint="#B8D4FF"
        emissiveRim="#4C82FF"
        emissivePower={1.6}
      />
      <GlassPlate3D
        size={[1.75, 0.10, 2.05]}
        position={[1.05, -0.55, -0.35]}
        rotation={[-0.22 + rotA * 0.22, 0.52 - rotB * 0.38, -0.18]}
        tint="#DCEBFF"
        emissiveRim="#7EA8FF"
        emissivePower={1.15}
      />
      <mesh rotation={[Math.PI * 0.34 + rotA * 0.35, rotB * 0.45, 0.35]}>
        <torusGeometry args={[1.95, 0.04, 24, 96]} />
        <meshStandardMaterial
          color="#E2ECFF"
          metalness={0.92}
          roughness={0.14}
          emissive="#4C82FF"
          emissiveIntensity={0.62}
        />
      </mesh>
    </group>
  );
};

export const StarterScenes: React.FC = () => {
  const { width, height, fps } = useVideoConfig();
  const t = useTimelineSec();
  const prevT = Math.max(0, t - 1 / fps);
  const { s1_tunnel, s2_rig, s3_editorial } = tl.shots;
  const ev = tl.events;

  const isWide = width > height;
  const sc = isWide ? 0.88 : 1.0;

  const palDark = ARCHETYPES.obsidianSpotlight;
  const palPaper = ARCHETYPES.editorialPop;

  // Transition curves tying shots continuously through match-cut geometry
  const pMatch1 = prog(t, ev.wipeToRig, s2_rig.start + 0.32, EASE_WHIP);
  const pMatch2 = prog(t, ev.wipeToEditorial, s3_editorial.start + 0.30, EASE_WHIP);

  // Brief anamorphic optical streak spikes synced only to transition impacts
  const flare1 = Math.sin(clamp01((t - (ev.wipeToRig - 0.08)) / 0.42) * Math.PI);
  const flare2 = Math.sin(clamp01((t - (ev.wipeToEditorial - 0.08)) / 0.38) * Math.PI);
  const flareIntensity = Math.max(
    t >= ev.wipeToRig - 0.08 && t <= ev.wipeToRig + 0.34 ? flare1 * 0.92 : 0,
    t >= ev.wipeToEditorial - 0.08 && t <= ev.wipeToEditorial + 0.30 ? flare2 * 0.88 : 0,
  );
  const flareHex = t > ev.wipeToEditorial - 0.2 ? "#FF6A3D" : "#6EA8FF";

  // -------------------------------------------------------------------------
  // SHOT 1: Spatial Z-Tunnel & Depth-Sandwiched Type Behind Moving Glass
  // -------------------------------------------------------------------------
  const showS1 = t <= s2_rig.start + 0.35;
  const s1CamKeys: Camera3DKey[] = [
    { t: s1_tunnel.start, x: -32, y: 18, z: 36, yawDeg: -5, zoom: 0.94, focalZ: 240 },
    { t: 1.25, x: 14, y: -8, z: -15, yawDeg: 2, zoom: 1.01, focalZ: -110 },
    { t: 2.35, x: 10, y: -4, z: -28, yawDeg: 1, zoom: 1.04, focalZ: -110 },
    { t: 3.15, x: 0, y: 0, z: -38, yawDeg: 0, zoom: 1.06, focalZ: 130 },
    { t: ev.wipeToRig, x: 0, y: 0, z: -18, yawDeg: 0, zoom: 1.08, focalZ: 130 },
    { t: s2_rig.start + 0.32, x: 0, y: 0, z: 240, yawDeg: 6, zoom: 2.35, focalZ: 130 },
  ];
  const glassSlideA = (u: number) => -350 + u * 500;
  const uGlassNow = prog(t, 0.15, 2.75, EASE_SNAP);
  const uGlassPrev = prog(prevT, 0.15, 2.75, EASE_SNAP);
  const sheen1 = prog(t, 1.0, 2.45, EASE_IO);
  const s1FadeOut = 1 - prog(t, ev.wipeToRig + 0.12, s2_rig.start + 0.32, EASE_IO);
  const heroGlassPushScale = logZoom(1.0, 2.45, pMatch1);

  // -------------------------------------------------------------------------
  // SHOT 2: Unified R3F 3D Stage + Angled Perspective Optical Glass Rig
  // -------------------------------------------------------------------------
  const showS2 = t >= s2_rig.start - 0.05 && t <= s3_editorial.start + 0.32;
  const s2Enter = prog(t, s2_rig.start, s2_rig.start + 0.42, EASE_SNAP);
  const s2CamKeys: Camera3DKey[] = [
    { t: s2_rig.start, x: -24, y: 12, yawDeg: -10, pitchDeg: 4, zoom: 0.88, focalZ: 10 },
    { t: 5.85, x: 12, y: -4, yawDeg: 6, pitchDeg: -2, zoom: 1.01, focalZ: 10 },
    { t: ev.rackPull + 0.65, x: 24, y: 8, yawDeg: 10, pitchDeg: 3, zoom: 1.03, focalZ: 240 },
    { t: ev.wipeToEditorial, x: 10, y: 0, yawDeg: 4, pitchDeg: 0, zoom: 1.05, focalZ: 240 },
    { t: s3_editorial.start + 0.28, x: 0, y: 0, yawDeg: 0, pitchDeg: 0, zoom: 1.48, focalZ: 240 },
  ];
  const sheen2 = prog(t, ev.glintSweep - 0.35, ev.glintSweep + 0.55, EASE_IO);
  const shutterWaveOffset = (t - s2_rig.start) * 140;
  const focusSliderPos = prog(t, 4.5, ev.rackPull + 0.65, EASE_IO);
  const pillExpandScale = logZoom(1.0, 9.5, pMatch2);
  const pillTravelU = prog(t, s2_rig.start + 0.55, s2_rig.start + 1.55, EASE_SNAP);
  const pillTravelPrev = prog(prevT, s2_rig.start + 0.55, s2_rig.start + 1.55, EASE_SNAP);

  // -------------------------------------------------------------------------
  // SHOT 3: High-Contrast Editorial Halftone Flip + Interlocking Depth Finale
  // -------------------------------------------------------------------------
  const showS3 = t >= s3_editorial.start - 0.02;
  const s3Reveal = prog(t, s3_editorial.start, s3_editorial.start + 0.45, EASE_SNAP);
  const s3Slice = prog(t, ev.sliceImpact - 0.35, ev.sliceImpact + 0.45, EASE_SNAP);
  const s3CamKeys: Camera3DKey[] = [
    { t: s3_editorial.start, x: 0, y: 24, yawDeg: 4, zoom: 1.15, focalZ: 90 },
    { t: ev.resolveHold, x: 0, y: 0, yawDeg: 0, zoom: 1.0, focalZ: 90 },
    { t: tl.duration, x: 0, y: 0, yawDeg: 0, zoom: 1.0, focalZ: 90 },
  ];
  const halftoneRot = Math.min(28, (t - s3_editorial.start) * 9.5);
  const s3CoralFlashOp = 1 - prog(t, s3_editorial.start + 0.04, s3_editorial.start + 0.36, EASE_IO);

  // Waveform path for Shot 2 diegetic optical analyzer
  const wavePath = Array.from({ length: 28 }, (_, idx) => {
    const px = idx * 21;
    const amp = 26 + 18 * Math.sin(idx * 0.45 + shutterWaveOffset * 0.045);
    const py = 54 + Math.sin(idx * 0.72 - shutterWaveOffset * 0.07) * amp;
    return `${idx === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`;
  }).join(" ");

  return (
    <AbsoluteFill style={{ backgroundColor: showS3 && t >= s3_editorial.start + 0.16 ? palPaper.bg : palDark.bg }}>
      {/* =================================================================== */}
      {/* SHOT 1: Depth-Sandwiched Typography Behind Sliding Frosted Glass     */}
      {/* =================================================================== */}
      {showS1 && (
        <AbsoluteFill style={{ opacity: s1FadeOut }}>
          {/* Calibrated Asymmetric Volumetric Halo on Obsidian Backdrop */}
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(62% 48% at 24% 34%, rgba(76, 130, 255, 0.24) 0%, rgba(16, 28, 68, 0.12) 48%, transparent 78%), radial-gradient(56% 42% at 78% 72%, rgba(31, 33, 204, 0.20) 0%, transparent 72%)",
            }}
          />

          <RackFocusStage keys={s1CamKeys} dofStrength={0.022}>
            {/* Far Plane: Blueprint Meridian Ring & Fine Grid */}
            <DepthPlane z={-520} parallax={0.18}>
              <svg width={1080 * sc} height={1080 * sc} viewBox="0 0 1000 1000" style={{ opacity: 0.22 }}>
                <circle cx="500" cy="500" r="390" fill="none" stroke="#7EA8FF" strokeWidth="1" strokeDasharray="6 10" />
                <circle cx="500" cy="500" r="260" fill="none" stroke="#FFFFFF" strokeWidth="0.75" />
                <line x1="80" y1="500" x2="920" y2="500" stroke="#7EA8FF" strokeWidth="0.75" />
                <line x1="500" y1="80" x2="500" y2="920" stroke="#7EA8FF" strokeWidth="0.75" />
              </svg>
            </DepthPlane>

            {/* Mid-Back Plane: Giant Asymmetrical Type Physically Occluded Behind Frosted Glass */}
            <DepthPlane x={-16 * sc} y={-22 * sc} z={-110} parallax={0.34}>
              <KineticIntegratedHeadline
                start={0.12}
                fontFamily={SYNE_FONT}
                italicFontFamily={SERIF_ITALIC_FONT}
                fontSize={Math.round(124 * sc)}
                align="left"
                lines={[
                  { text: "OPTICAL", color: "#F8FAFC" },
                  { text: "depth", color: "#7EA8FF", italic: true },
                  { text: "ENGINE", color: "rgba(248, 250, 252, 0.92)" },
                ]}
              />
            </DepthPlane>

            {/* Hero Mid-Front Plane: Floating Tilted Frosted Acrylic Lens Card (Match-Cut Container) */}
            <DepthPlane x={0} y={18 * sc} z={130} scale={heroGlassPushScale} rotY={-12 + uGlassNow * 14} rotX={6 - uGlassNow * 4} parallax={0.45}>
              <OpticalGlassPanel
                width={Math.round(520 * sc)}
                height={Math.round(690 * sc)}
                radius={34}
                blurPx={24}
                accentHex="#4C82FF"
                sheenProgress={sheen1}
              >
                <div
                  style={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: Math.round(38 * sc),
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontFamily: MONO_FONT, fontSize: 18 * sc, letterSpacing: "0.14em", color: "#93C5FD" }}>
                      LENS // 50MM f/2.0
                    </span>
                    <div style={{ width: 34, height: 6, borderRadius: 99, backgroundColor: "#4C82FF" }} />
                  </div>

                  {/* Diegetic Specular Refraction Caption Inside Glass Hardware */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ fontFamily: SANS_FONT, fontSize: 26 * sc, fontWeight: 700, color: "#F8FAFC", lineHeight: 1.18 }}>
                      Unified 3D Glass
                      <br />
                      <span style={{ color: "#93C5FD", fontWeight: 500 }}>Refractive Z-Space</span>
                    </div>
                  </div>
                </div>
              </OpticalGlassPanel>
            </DepthPlane>

            {/* Sliding Secondary Glass Slice Passing Across Front Plane */}
            <DepthPlane
              x={glassSlideA(uGlassNow) * sc}
              y={-210 * sc}
              z={240}
              rotY={14}
              rotZ={-4}
              parallax={0.55}
            >
              <VelocityMotionBlur
                id="glass-slide"
                x={glassSlideA(uGlassNow)}
                prevX={glassSlideA(uGlassPrev)}
                factor={0.28}
              >
                <OpticalGlassPanel
                  width={Math.round(320 * sc)}
                  height={Math.round(136 * sc)}
                  radius={26}
                  blurPx={18}
                  tintHex="rgba(76, 130, 255, 0.16)"
                  accentHex="#93C5FD"
                  sheenProgress={sheen1}
                >
                  <div style={{ padding: "26px 30px", display: "flex", alignItems: "center", gap: 16, height: "100%" }}>
                    <div style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: "#8ED4FF", boxShadow: "0 0 18px #4C82FF" }} />
                    <span style={{ fontFamily: SPACE_GROTESK_FONT, fontSize: 24 * sc, fontWeight: 700, color: "#FFFFFF" }}>
                      f/2.0 RACK FOCUS
                    </span>
                  </div>
                </OpticalGlassPanel>
              </VelocityMotionBlur>
            </DepthPlane>

            {/* Extreme Foreground Soft-Focus Light Orb Giving Real Lens Proximity */}
            <DepthPlane x={240 * sc} y={290 * sc} z={520} parallax={0.85} blurOverride={22}>
              <div
                style={{
                  width: Math.round(230 * sc),
                  height: Math.round(230 * sc),
                  borderRadius: "50%",
                  background: "radial-gradient(circle at 32% 32%, rgba(255,255,255,0.62) 0%, rgba(76,130,255,0.42) 48%, transparent 74%)",
                  border: "1px solid rgba(255,255,255,0.22)",
                }}
              />
            </DepthPlane>
          </RackFocusStage>
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* SHOT 2: Unified R3F 3D Environment + Angled Optical Hardware Cards   */}
      {/* =================================================================== */}
      {showS2 && (
        <AbsoluteFill style={{ opacity: s2Enter }}>
          {/* Unified Full-Frame R3F Lighting + Translucent 3D Gyroscope Backdrop */}
          <AbsoluteFill>
            <ThreeCanvas width={width} height={height} style={{ width: "100%", height: "100%" }}>
              <StudioStage3D mode="darkVoid" accentColor="#4C82FF" floorY={-2.3} />
              <CameraRig3D
                waypoints={[
                  { t: s2_rig.start, pos: [-2.8, 0.9, 6.4], look: [0, 0, 0], fov: 40, rollDeg: -3 },
                  { t: 5.8, pos: [1.8, 0.55, 5.9], look: [0.1, 0.1, 0], fov: 38, rollDeg: 2 },
                  { t: s3_editorial.start, pos: [2.8, 0.9, 4.9], look: [0.2, 0, 0], fov: 36, rollDeg: 0 },
                ]}
              />
              <OrbitingGyroMesh localT={Math.max(0, t - s2_rig.start)} />
            </ThreeCanvas>
          </AbsoluteFill>

          {/* Foreground 3D Optical Glass Telemetry Stack Sharing Exact Stage */}
          <RackFocusStage keys={s2CamKeys} dofStrength={0.024}>
            <DepthPlane
              x={isWide ? -70 : -20}
              y={isWide ? 0 : -40}
              z={10}
              rotY={-14 + prog(t, s2_rig.start, ev.wipeToEditorial, EASE_IO) * 26}
              rotX={6}
              parallax={0.35}
            >
              <OpticalGlassPanel
                width={Math.round((isWide ? 760 : 740) * sc)}
                height={Math.round((isWide ? 470 : 590) * sc)}
                radius={34}
                blurPx={26}
                tintHex="rgba(10, 16, 30, 0.66)"
                accentHex="#4C82FF"
                sheenProgress={sheen2}
              >
                <div
                  style={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: Math.round(42 * sc),
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                    <div>
                      <div style={{ fontFamily: MONO_FONT, fontSize: 18 * sc, color: "#7EA8FF", letterSpacing: "0.14em" }}>
                        SHUTTER // 180 DEG
                      </div>
                      <div style={{ fontFamily: SYNE_FONT, fontSize: 54 * sc, color: "#FFFFFF", lineHeight: 1.0, marginTop: 8 }}>
                        Velocity Blur
                      </div>
                    </div>
                    <div style={{ fontFamily: MONO_FONT, fontSize: 28 * sc, fontWeight: 700, color: "#8ED4FF" }}>
                      {Math.round(focusSliderPos * 100)}%
                    </div>
                  </div>

                  {/* Diegetic Optical Caustic Waveform Graph */}
                  <div style={{ padding: "14px 0" }}>
                    <svg width="100%" height={116 * sc} viewBox="0 0 580 116">
                      <line x1="0" y1="58" x2="580" y2="58" stroke="rgba(255,255,255,0.14)" strokeWidth="1" strokeDasharray="4 8" />
                      <path d={wavePath} fill="none" stroke="#4C82FF" strokeWidth="6" strokeLinecap="round" opacity="0.32" />
                      <path d={wavePath} fill="none" stroke="#A5CCFF" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </div>

                  {/* Diegetic Rack-Focus Slider Track */}
                  <div>
                    <div
                      style={{
                        height: 10,
                        borderRadius: 99,
                        backgroundColor: "rgba(255,255,255,0.12)",
                        position: "relative",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${(18 + focusSliderPos * 76).toFixed(1)}%`,
                          height: "100%",
                          borderRadius: 99,
                          background: "linear-gradient(90deg, #4C82FF 0%, #8ED4FF 100%)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </OpticalGlassPanel>
            </DepthPlane>

            {/* Foreground Floating Pill That Expands Into Shot 3 Contrast Flip */}
            <DepthPlane
              x={((-120 + pillTravelU * 260) * sc)}
              y={(225 - pillTravelU * 35) * sc}
              z={240}
              scale={pillExpandScale}
              rotZ={-5 + pillTravelU * 5}
              parallax={0.62}
            >
              <VelocityMotionBlur
                id="pill-whip"
                x={pillTravelU * 260}
                prevX={pillTravelPrev * 260}
                factor={0.32}
              >
                <OpticalGlassPanel
                  width={Math.round(420 * sc)}
                  height={Math.round(132 * sc)}
                  radius={999}
                  blurPx={14}
                  tintHex={pMatch2 > 0.15 ? "#FF4F1A" : "rgba(255, 79, 26, 0.90)"}
                  accentHex="#FFFFFF"
                  sheenProgress={sheen2}
                >
                  <div
                    style={{
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 16,
                      padding: "0 34px",
                      opacity: Math.max(0, 1 - pMatch2 * 2.4),
                    }}
                  >
                    <span style={{ fontFamily: SPACE_GROTESK_FONT, fontSize: 28 * sc, fontWeight: 700, color: "#FFFFFF" }}>
                      MATCH-CUT SHIFT
                    </span>
                  </div>
                </OpticalGlassPanel>
              </VelocityMotionBlur>
            </DepthPlane>
          </RackFocusStage>
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* SHOT 3: Editorial Paper Polarity Flip + Interlocked Spatial Slice    */}
      {/* =================================================================== */}
      {showS3 && (
        <AbsoluteFill style={{ backgroundColor: palPaper.bg, opacity: clamp01(s3Reveal * 3.0) }}>
          <RackFocusStage keys={s3CamKeys} dofStrength={0.018}>
            {/* Subtle Swiss Halftone Radial Architecture (Back Plane) */}
            <DepthPlane x={isWide ? 240 : 120} y={-90 * sc} z={-180} rotZ={halftoneRot} parallax={0.18}>
              <svg width={760 * sc} height={760 * sc} viewBox="0 0 600 600" style={{ opacity: 0.24 }}>
                <defs>
                  <pattern id="halftone-dots" width="22" height="22" patternUnits="userSpaceOnUse">
                    <circle cx="11" cy="11" r="3.6" fill={palPaper.ink} />
                  </pattern>
                </defs>
                <circle cx="300" cy="300" r="270" fill="url(#halftone-dots)" />
                <circle cx="300" cy="300" r="286" fill="none" stroke={palPaper.accent} strokeWidth="3.5" strokeDasharray="16 14" />
              </svg>
            </DepthPlane>

            {/* Layer 1 (-20): Heavy Geometric Sans Anchored Cleanly Inside Safe Frame */}
            <DepthPlane x={-26 * sc} y={-190 * sc} z={-20} parallax={0.28}>
              <KineticIntegratedHeadline
                start={s3_editorial.start + 0.08}
                fontFamily={SYNE_FONT}
                fontSize={Math.round((isWide ? 96 : 88) * sc)}
                align="left"
                lines={[{ text: "COMPOSE", color: palPaper.ink }]}
              />
            </DepthPlane>

            {/* Layer 2 (+90): Sculpted Angled Coral Ribbon Physically Intersecting Layers */}
            <DepthPlane
              x={(-85 + s3Slice * 95) * sc}
              y={(-26 * sc)}
              z={90}
              rotZ={-6.0}
              parallax={0.44}
            >
              <OpticalGlassPanel
                width={Math.round((isWide ? 680 : 690) * sc)}
                height={Math.round(138 * sc)}
                radius={28}
                dark={false}
                blurPx={12}
                tintHex="rgba(255, 79, 26, 0.95)"
                accentHex="#FFFFFF"
                sheenProgress={prog(t, ev.sliceImpact, ev.sliceImpact + 0.85, EASE_IO)}
              >
                <div
                  style={{
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 28,
                    padding: "0 42px",
                  }}
                >
                  <span style={{ fontFamily: SERIF_ITALIC_FONT, fontSize: 64 * sc, color: "#FFFFFF", lineHeight: 1 }}>
                    inside
                  </span>
                  <span
                    style={{
                      fontFamily: MONO_FONT,
                      fontSize: 18 * sc,
                      color: "#FFFFFF",
                      letterSpacing: "0.14em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    SAME CAMERA // OPTICS
                  </span>
                </div>
              </OpticalGlassPanel>
            </DepthPlane>

            {/* Layer 3 (+175): Foreground High-Contrast Display Wordmark Overlapping Below */}
            <DepthPlane x={56 * sc} y={180 * sc} z={175} parallax={0.56}>
              <KineticIntegratedHeadline
                start={s3_editorial.start + 0.24}
                fontFamily={SPACE_GROTESK_FONT}
                italicFontFamily={FRAUNCES_ITALIC_FONT}
                fontSize={Math.round((isWide ? 116 : 122) * sc)}
                align="right"
                lines={[
                  { text: "real depth", color: palPaper.ink, italic: true },
                  { text: "PRO VFX", color: palPaper.accent },
                ]}
              />
            </DepthPlane>
          </RackFocusStage>

          {/* Residual Warm Flash From Match-Cut Settling Smoothly */}
          {s3CoralFlashOp > 0.01 && (
            <AbsoluteFill style={{ backgroundColor: "#FF4F1A", opacity: s3CoralFlashOp * 0.82, pointerEvents: "none" }} />
          )}
        </AbsoluteFill>
      )}

      {/* Cinema Optical Finishing Pass: Anamorphic Streaks + Falloff + Dynamic Grain */}
      <CinemaPostGrade
        dark={!showS3 || t < s3_editorial.start + 0.16}
        flareIntensity={flareIntensity}
        flareHex={flareHex}
        grainOpacity={0.032}
      />
    </AbsoluteFill>
  );
};
