import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Bloom, ChromaticAberration, EffectComposer, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { CURVES, type CurveName, EASE_IO, prog } from "../lib/motion";
import { useTimelineSec } from "./VfxCompositor";

export type CameraPose3D = {
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
  fov?: number;
  rollDeg?: number;
  ease?: CurveName;
};

const lerpVec3 = (a: [number, number, number], b: [number, number, number], p: number): [number, number, number] => [
  a[0] + (b[0] - a[0]) * p,
  a[1] + (b[1] - a[1]) * p,
  a[2] + (b[2] - a[2]) * p,
];

const catmull = (a: number, b: number, c: number, d: number, u: number): number => {
  const u2 = u * u;
  const u3 = u2 * u;
  return 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
};

const evalPose3D = (t: number, pts: readonly CameraPose3D[], smoothSpline = false) => {
  if (pts.length === 0) return { pos: [0, 1.5, 6] as [number, number, number], look: [0, 0, 0] as [number, number, number], fov: 38, rollDeg: 0 };
  if (t <= pts[0].t) {
    return { pos: pts[0].pos, look: pts[0].look, fov: pts[0].fov ?? 38, rollDeg: pts[0].rollDeg ?? 0 };
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (t <= b.t) {
      const p = prog(t, a.t, b.t, b.ease ? CURVES[b.ease] : EASE_IO);
      const fa = a.fov ?? 38;
      const fb = b.fov ?? 38;
      const ra = a.rollDeg ?? 0;
      const rb = b.rollDeg ?? 0;
      if (smoothSpline && pts.length >= 3) {
        const p0 = pts[Math.max(0, i - 1)].pos;
        const p3 = pts[Math.min(pts.length - 1, i + 2)].pos;
        const l0 = pts[Math.max(0, i - 1)].look;
        const l3 = pts[Math.min(pts.length - 1, i + 2)].look;
        const pos: [number, number, number] = [
          catmull(p0[0], a.pos[0], b.pos[0], p3[0], p),
          catmull(p0[1], a.pos[1], b.pos[1], p3[1], p),
          catmull(p0[2], a.pos[2], b.pos[2], p3[2], p),
        ];
        const look: [number, number, number] = [
          catmull(l0[0], a.look[0], b.look[0], l3[0], p),
          catmull(l0[1], a.look[1], b.look[1], l3[1], p),
          catmull(l0[2], a.look[2], b.look[2], l3[2], p),
        ];
        return { pos, look, fov: fa + (fb - fa) * p, rollDeg: ra + (rb - ra) * p };
      }
      return {
        pos: lerpVec3(a.pos, b.pos, p),
        look: lerpVec3(a.look, b.look, p),
        fov: fa + (fb - fa) * p,
        rollDeg: ra + (rb - ra) * p,
      };
    }
  }
  const last = pts[pts.length - 1];
  return { pos: last.pos, look: last.look, fov: last.fov ?? 38, rollDeg: last.rollDeg ?? 0 };
};

type CameraRig3DProps = {
  waypoints: readonly CameraPose3D[];
  smoothSpline?: boolean;
  beatPulse?: number;
  floatAmp?: number;
};

/** Deterministic Remotion-frame 3D camera controller (uses sub-frame timeline seconds for shutter blur). */
export const CameraRig3D: React.FC<CameraRig3DProps> = ({ waypoints, smoothSpline = true, beatPulse = 0, floatAmp = 0.035 }) => {
  const { camera } = useThree();
  const t = useTimelineSec();

  const pose = evalPose3D(t, waypoints, smoothSpline);
  const floatX = Math.sin(t * 0.85) * floatAmp;
  const floatY = Math.cos(t * 1.15) * (floatAmp * 0.7);
  const punchZ = beatPulse * 0.11;

  camera.position.set(pose.pos[0] + floatX, pose.pos[1] + floatY, pose.pos[2] - punchZ);
  camera.lookAt(pose.look[0], pose.look[1], pose.look[2]);
  if ("fov" in camera && typeof camera.fov === "number") {
    camera.fov = pose.fov;
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  }
  if (pose.rollDeg !== 0) {
    camera.rotateZ((pose.rollDeg * Math.PI) / 180);
  }
  return null;
};

type StudioStage3DProps = {
  mode?: "darkVoid" | "appleLight";
  accentColor?: string;
  floorY?: number;
};

/** Procedural studio softbox lighting + ground mirror without external network HDR dependencies. */
export const StudioStage3D: React.FC<StudioStage3DProps> = ({
  mode = "darkVoid",
  accentColor = "#4C82FF",
  floorY = -1.65,
}) => {
  const isDark = mode === "darkVoid";
  const bg = isDark ? "#04070C" : "#EAEAEE";

  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, isDark ? 8 : 11, isDark ? 24 : 28]} />

      <Environment resolution={256} frames={1}>
        {/* Broad overhead softbox strip (calibrated so bright white cyclorama glass stays crystal clear) */}
        <Lightformer
          form="rect"
          intensity={isDark ? 3.0 : 1.75}
          color="#FFFFFF"
          position={[0, 6, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 4, 1]}
        />
        {/* Left cool cobalt rim blade */}
        <Lightformer
          form="rect"
          intensity={isDark ? 3.8 : 2.6}
          color={accentColor}
          position={[-5, 2, -2]}
          rotation={[0, Math.PI / 2.2, 0]}
          scale={[6, 1.5, 1]}
        />
        {/* Right crisp warm-white fill blade */}
        <Lightformer
          form="rect"
          intensity={isDark ? 2.4 : 2.1}
          color="#FDE8D7"
          position={[5, 1.8, 2]}
          rotation={[0, -Math.PI / 2.2, 0]}
          scale={[6, 2, 1]}
        />
      </Environment>

      <ambientLight intensity={isDark ? 0.25 : 0.72} />
      <directionalLight position={[4, 7, 5]} intensity={isDark ? 1.8 : 2.1} color="#FFFFFF" />
      <pointLight position={[-3.5, 2.2, -1.5]} intensity={isDark ? 7 : 3} distance={14} color={accentColor} />

      {/* Specular Studio Sweep Floor */}
      <mesh position={[0, floorY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[48, 48]} />
        <meshPhysicalMaterial
          color={isDark ? "#060B12" : "#DFDFE5"}
          metalness={isDark ? 0.68 : 0.12}
          roughness={isDark ? 0.16 : 0.42}
          clearcoat={isDark ? 0.85 : 0.25}
          clearcoatRoughness={0.14}
        />
      </mesh>
    </>
  );
};

type PostFXSuiteProps = {
  bloomIntensity?: number;
  bloomThreshold?: number;
  aberration?: number;
  vignetteDarkness?: number;
};

/** Calibrated WebGL postprocessing stack keeping foreground details crisp while blooming emissives. */
export const PostFXSuite: React.FC<PostFXSuiteProps> = ({
  bloomIntensity = 0.75,
  bloomThreshold = 1.08,
  aberration = 0.0007,
  vignetteDarkness = 0.42,
}) => {
  const offsetVec = useMemo(() => new THREE.Vector2(aberration, aberration), [aberration]);
  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur luminanceThreshold={bloomThreshold} luminanceSmoothing={0.28} intensity={bloomIntensity} />
      <ChromaticAberration offset={offsetVec} radialModulation={false} modulationOffset={0.15} />
      <Vignette eskil={false} offset={0.26} darkness={vignetteDarkness} />
    </EffectComposer>
  );
};

type GlassPlate3DProps = {
  size?: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  tint?: string;
  emissiveRim?: string;
  emissivePower?: number;
};

/** Beveled acrylic/glass slab with metallic rim edge for Apple-style 3D cards & exploded silicon wafers. */
export const GlassPlate3D: React.FC<GlassPlate3DProps> = ({
  size = [2.2, 0.14, 1.4],
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  tint = "#B8D0FF",
  emissiveRim = "#4C82FF",
  emissivePower = 1.4,
}) => (
  <group position={position} rotation={rotation}>
    <RoundedBox args={size} radius={0.04} smoothness={4}>
      <meshPhysicalMaterial
        color={tint}
        metalness={0.15}
        roughness={0.10}
        transparent
        opacity={0.76}
        clearcoat={1}
        clearcoatRoughness={0.05}
        ior={1.52}
        reflectivity={0.95}
      />
    </RoundedBox>
    {emissivePower > 0 && (
      <RoundedBox args={[size[0] + 0.02, size[1] * 0.42, size[2] + 0.02]} radius={0.02} smoothness={2}>
        <meshStandardMaterial
          color={emissiveRim}
          emissive={emissiveRim}
          emissiveIntensity={emissivePower}
          toneMapped={false}
        />
      </RoundedBox>
    )}
  </group>
);
