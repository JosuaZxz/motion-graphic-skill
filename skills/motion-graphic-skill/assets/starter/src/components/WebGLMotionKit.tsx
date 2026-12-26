import React, { useEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clamp01 } from "../lib/motion";

/**
 * Engine v14.5 WebGLMotionKit
 * Cinema-grade deterministic @remotion/three + Three.js studio 3D components.
 * - Full CameraRig jib motion (x, y, z, roll) updated every frame
 * - Direct EquirectangularReflectionMapping (reliable across headless ANGLE)
 * - Solid machined cylinder cores, metallic bevel trims, foreground DOF bokeh, radial ripple morph
 */

function makeSeededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Deterministic camera updater inside @react-three/fiber for Remotion renderMedia. */
const CameraRig: React.FC<{
  x?: number;
  y?: number;
  z: number;
  roll?: number;
  lookX?: number;
  lookY?: number;
}> = ({ x = 0, y = 0, z, roll = 0, lookX = 0, lookY = 0 }) => {
  const { camera } = useThree();
  camera.position.set(x, y, z);
  camera.up.set(Math.sin(roll), Math.cos(roll), 0);
  camera.lookAt(lookX, lookY, 0);
  return null;
};

/** Build a rich iridescent studio softbox equirectangular reflection texture. */
function buildStudioEquirectTexture(
  tintTop = "#F3F5FF",
  tintBottom = "#838EC2",
): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, "#FFFFFF");
    g.addColorStop(0.14, tintTop);
    g.addColorStop(0.32, "#BAC8F8");
    g.addColorStop(0.46, "#1E2342");
    g.addColorStop(0.51, "#FFFFFF");
    g.addColorStop(0.58, "#8E9BD4");
    g.addColorStop(0.75, "#151930");
    g.addColorStop(0.89, tintBottom);
    g.addColorStop(1.0, "#E4E8FA");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const drawSoftbox = (x: number, y: number, bw: number, bh: number, color: string, blur = 16) => {
      ctx.save();
      ctx.filter = `blur(${blur}px)`;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, bw, bh);
      ctx.restore();
    };

    // High-contrast vertical softbox ribbons + subtle pearl-iridescent tints
    drawSoftbox(48, 42, 165, 220, "#FFFFFF", 14);
    drawSoftbox(320, 18, 320, 108, "#FFFFFF", 16);
    drawSoftbox(715, 58, 195, 240, "#FFF0E6", 14);
    drawSoftbox(210, 290, 160, 90, "#DDEEFF", 14);
    drawSoftbox(590, 300, 175, 82, "#FFE6DC", 14);

    // Subtle pearl-cyan + peach Fresnel reflection accents
    drawSoftbox(120, 130, 120, 75, "rgba(155, 215, 255, 0.72)", 22);
    drawSoftbox(760, 160, 140, 80, "rgba(255, 195, 170, 0.65)", 22);

    // Razor-sharp studio horizon light tubes
    drawSoftbox(120, 182, 780, 22, "#FFFFFF", 4);
    drawSoftbox(18, 252, 150, 12, "#FFFFFF", 3);
    drawSoftbox(856, 242, 150, 14, "#FFFFFF", 3);

    // Warm vermilion bounce reflection echoing the center glossy CarrierOrb
    ctx.save();
    ctx.filter = "blur(26px)";
    ctx.fillStyle = "rgba(255, 82, 34, 0.92)";
    ctx.beginPath();
    ctx.arc(512, 282, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Deep studio negative-fill flags sculpting crisp liquid mercury contrast
    drawSoftbox(248, 206, 76, 148, "#0E1022", 9);
    drawSoftbox(632, 194, 72, 154, "#0F1224", 9);
    drawSoftbox(450, 118, 48, 60, "#191E38", 12);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Generate soft radial bokeh glow sprite once per mount. */
function makeGlowSprite(innerAlpha = 1.0): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0.0, `rgba(255,255,255,${innerAlpha})`);
    g.addColorStop(0.35, `rgba(255,255,255,${innerAlpha * 0.9})`);
    g.addColorStop(0.7, `rgba(206,222,255,${innerAlpha * 0.34})`);
    g.addColorStop(1.0, "rgba(206,222,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Photoreal studio-lit liquid chrome torus knot wrapping the persistent CarrierOrb. */
export const LiquidChromeSculpture: React.FC<{
  width: number;
  height: number;
  t: number;
  progress: number;
  orbColor?: string;
  orbRadius?: number;
  cameraZ?: number;
  cameraX?: number;
  cameraY?: number;
  cameraRoll?: number;
  showDroplets?: boolean;
  bgColor?: string;
}> = ({
  width,
  height,
  t,
  progress,
  orbColor = "#EB3307",
  orbRadius = 0.62,
  cameraZ = 6.2,
  cameraX = 0,
  cameraY = 0,
  cameraRoll = 0,
  showDroplets = true,
  bgColor,
}) => {
  const envTex = useMemo(() => buildStudioEquirectTexture("#F4F6FF", "#909CD0"), []);
  useEffect(() => () => envTex.dispose(), [envTex]);

  const droplets = useMemo(() => {
    const rand = makeSeededRand(90210);
    return Array.from({ length: 26 }, (_, i) => {
      const ang = (i / 26) * Math.PI * 2 + rand() * 0.4;
      const rad = 1.9 + rand() * 1.65;
      const y = (rand() - 0.5) * 2.6;
      const z = (rand() - 0.5) * 2.0;
      const s = 0.045 + rand() * 0.095;
      return { ang, rad, y, z, s, speed: 0.35 + rand() * 0.55, ph: rand() * Math.PI * 2 };
    });
  }, []);

  // Foreground out-of-focus bokeh pearls drifting slowly across edges for real cinema Z-depth
  const fgBokeh = useMemo(
    () => [
      { x: -3.2, y: 1.5, z: 3.1, s: 0.34, vx: 0.22, col: "#FFFFFF", op: 0.24 },
      { x: 3.4, y: -1.4, z: 2.8, s: 0.42, vx: -0.18, col: "#DDE6FF", op: 0.22 },
      { x: -2.4, y: -1.8, z: 3.5, s: 0.22, vx: 0.16, col: "#FFD8C8", op: 0.20 },
      { x: 2.6, y: 1.75, z: 3.3, s: 0.26, vx: -0.24, col: "#FFFFFF", op: 0.18 },
    ],
    [],
  );

  const knotRotY = progress * Math.PI * 1.25 + t * 0.36;
  const knotRotX = Math.sin(t * 0.7) * 0.36 + 0.32;
  const knotRotZ = progress * 0.62 + Math.cos(t * 0.52) * 0.16;
  const orbPulse = 1 + Math.sin(t * 4.4) * 0.025;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [cameraX, cameraY, cameraZ], fov: 36, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.18 }}
      style={{ width: "100%", height: "100%" }}
    >
      <CameraRig x={cameraX} y={cameraY} z={cameraZ} roll={cameraRoll} />
      {bgColor ? <color attach="background" args={[bgColor]} /> : null}
      <ambientLight intensity={0.58} color="#EEF1FF" />
      <hemisphereLight args={["#FFFFFF", "#8C98CC", 0.92]} />
      <directionalLight position={[5, 8, 8]} intensity={3.0} color="#FFFFFF" />
      <directionalLight position={[-7, 2, 6]} intensity={2.2} color="#CFE0FF" />
      <directionalLight position={[2, -6, 5]} intensity={1.45} color="#FFDED0" />
      <pointLight position={[0, 0, 1.4]} intensity={3.1} distance={5.5} decay={2} color="#FF5428" />

      {/* Outer liquid chrome torus knot sculpture */}
      <mesh rotation={[knotRotX, knotRotY, knotRotZ]}>
        <torusKnotGeometry args={[1.18, 0.295, 256, 52, 2, 3]} />
        <meshPhysicalMaterial
          color="#F3F5FF"
          metalness={0.96}
          roughness={0.055}
          clearcoat={1.0}
          clearcoatRoughness={0.025}
          reflectivity={1.0}
          envMap={envTex}
          envMapIntensity={1.75}
        />
      </mesh>

      {/* Secondary slim chrome orbital ring + tilted twin accent halo */}
      <mesh rotation={[knotRotX * -0.7 + 1.1, knotRotY * 0.65, -knotRotZ * 0.8]}>
        <torusGeometry args={[1.78, 0.044, 32, 128]} />
        <meshPhysicalMaterial
          color="#F8FAFF"
          metalness={0.95}
          roughness={0.06}
          envMap={envTex}
          envMapIntensity={1.65}
        />
      </mesh>
      <mesh rotation={[0.92 + Math.sin(t * 0.4) * 0.25, -knotRotY * 0.45 + 0.55, 0.58]}>
        <torusGeometry args={[2.06, 0.018, 24, 128]} />
        <meshPhysicalMaterial
          color="#FFE3D6"
          metalness={0.9}
          roughness={0.1}
          envMap={envTex}
          envMapIntensity={1.5}
        />
      </mesh>

      {/* Persistent glossy Vermilion CarrierOrb nested dead-center */}
      <mesh scale={[orbPulse, orbPulse, orbPulse]}>
        <sphereGeometry args={[orbRadius, 64, 64]} />
        <meshPhysicalMaterial
          color={orbColor}
          metalness={0.04}
          roughness={0.09}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          envMap={envTex}
          envMapIntensity={0.36}
        />
      </mesh>

      {showDroplets
        ? droplets.map((d, idx) => {
            const a = d.ang + t * d.speed * 0.3;
            return (
              <mesh
                key={idx}
                position={[
                  Math.cos(a) * d.rad,
                  d.y + Math.sin(t * 1.45 + d.ph) * 0.16,
                  Math.sin(a) * 0.95 + d.z * 0.42,
                ]}
                scale={d.s}
              >
                <sphereGeometry args={[1, 24, 24]} />
                <meshPhysicalMaterial
                  color="#F2F6FF"
                  metalness={0.96}
                  roughness={0.04}
                  clearcoat={1.0}
                  envMap={envTex}
                  envMapIntensity={1.9}
                />
              </mesh>
            );
          })
        : null}

      {/* Soft lens-edge bokeh parallax orbs */}
      {fgBokeh.map((b, i) => (
        <mesh key={`bk-${i}`} position={[b.x + Math.sin(t * 0.7 + i) * b.vx, b.y + Math.cos(t * 0.6 + i) * 0.18, b.z]}>
          <sphereGeometry args={[b.s, 18, 18]} />
          <meshBasicMaterial color={b.col} transparent opacity={b.op} depthWrite={false} />
        </mesh>
      ))}
    </ThreeCanvas>
  );
};

/** Seamless repeating banner CanvasTexture with crisp ink borders and balanced daisy spacing. */
function buildBannerTexture(
  word: string,
  bgColor: string,
  fgColor: string,
  accentColor: string,
  reps = 2,
): THREE.CanvasTexture {
  const texW = 2048;
  const texH = 384;
  const canvas = document.createElement("canvas");
  canvas.width = texW;
  canvas.height = texH;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, texW, texH);

    // Printed edge trim lines + subtle edge vignette shading
    const edgeShade = ctx.createLinearGradient(0, 0, 0, texH);
    edgeShade.addColorStop(0.0, "rgba(0,0,0,0.16)");
    edgeShade.addColorStop(0.14, "rgba(0,0,0,0)");
    edgeShade.addColorStop(0.86, "rgba(0,0,0,0)");
    edgeShade.addColorStop(1.0, "rgba(0,0,0,0.20)");
    ctx.fillStyle = edgeShade;
    ctx.fillRect(0, 0, texW, texH);

    ctx.fillStyle = fgColor;
    ctx.fillRect(0, 10, texW, 6);
    ctx.fillRect(0, texH - 16, texW, 6);

    const cellW = texW / reps;
    ctx.font = "900 148px Inter, 'Space Grotesk', system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";

    for (let i = 0; i < reps; i++) {
      const cx = i * cellW + cellW * 0.405;
      ctx.fillStyle = fgColor;
      ctx.fillText(word, cx, texH * 0.52);

      // 10-petal crisp graphic daisy separator
      const fx = i * cellW + cellW * 0.895;
      const fy = texH * 0.5;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.fillStyle = accentColor;
      for (let p = 0; p < 10; p++) {
        ctx.save();
        ctx.rotate((p / 10) * Math.PI * 2);
        ctx.beginPath();
        ctx.ellipse(0, -38, 12, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = bgColor;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** True machined 3D WebGL cylinder drums with dark solid inner cores, chrome rim rings & jib camera. */
export const SculptedCylinderRibbon: React.FC<{
  width: number;
  height: number;
  t: number;
  topWord?: string;
  midWord?: string;
  botWord?: string;
  tiltZ?: number;
  cameraZ?: number;
  cameraX?: number;
  cameraY?: number;
  cameraRoll?: number;
  bgColor?: string;
}> = ({
  width,
  height,
  t,
  topWord = "CRAFT",
  midWord = "MOTION",
  botWord = "RHYTHM",
  tiltZ = -0.11,
  cameraZ = 7.6,
  cameraX = 0,
  cameraY = 0.15,
  cameraRoll = 0,
  bgColor,
}) => {
  const texTop = useMemo(() => buildBannerTexture(topWord, "#F6F4EE", "#101116", "#FF481A", 2), [topWord]);
  const texMid = useMemo(() => buildBannerTexture(midWord, "#FF481A", "#101116", "#FFF8EE", 2), [midWord]);
  const texBot = useMemo(() => buildBannerTexture(botWord, "#F6F4EE", "#101116", "#233BFF", 2), [botWord]);
  const envTex = useMemo(() => buildStudioEquirectTexture("#DCE2FF", "#20243C"), []);
  const bokehSprite = useMemo(() => makeGlowSprite(0.9), []);

  useEffect(() => {
    return () => {
      texTop.dispose();
      texMid.dispose();
      texBot.dispose();
      envTex.dispose();
      bokehSprite.dispose();
    };
  }, [texTop, texMid, texBot, envTex, bokehSprite]);

  const bokeh = useMemo(() => {
    const rand = makeSeededRand(4041);
    return Array.from({ length: 20 }, (_, i) => ({
      x: (rand() - 0.5) * 11.5,
      y: (rand() - 0.5) * 5.6,
      z: i < 5 ? 2.2 + rand() * 1.8 : -1.8 - rand() * 3.6,
      s: i < 5 ? 0.16 + rand() * 0.24 : 0.09 + rand() * 0.26,
      ph: rand() * Math.PI * 2,
      col: i % 3 === 0 ? "#FF5722" : i % 3 === 1 ? "#3D5BFF" : "#FFF8EE",
      op: i < 5 ? 0.14 : 0.24,
    }));
  }, []);

  const rimMatProps = {
    color: "#E4E8FA",
    metalness: 0.92,
    roughness: 0.14,
    envMap: envTex,
    envMapIntensity: 1.4,
  };

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [cameraX, cameraY, cameraZ], fov: 38, near: 0.1, far: 45 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
      style={{ width: "100%", height: "100%" }}
    >
      <CameraRig x={cameraX} y={cameraY} z={cameraZ} roll={cameraRoll} />
      {bgColor ? <color attach="background" args={[bgColor]} /> : null}
      <ambientLight intensity={0.62} color="#E6E9FF" />
      <directionalLight position={[5, 6, 8]} intensity={1.9} color="#FFFDF8" />
      <directionalLight position={[-6, -3, 5]} intensity={1.25} color="#9BB2FF" />
      <directionalLight position={[0, 4, -6]} intensity={1.6} color="#FF784E" />
      <pointLight position={[0, 1, 7]} intensity={0.9} color="#FFFFFF" />

      <group rotation={[0.10, Math.sin(t * 0.45) * 0.08, tiltZ]}>
        {/* Upper solid machined drum */}
        <group position={[0, 1.24, -0.35]} rotation={[0.06, -t * 0.62 - 0.8, 0]}>
          <mesh>
            <cylinderGeometry args={[2.35, 2.35, 0.88, 112, 1, true]} />
            <meshStandardMaterial map={texTop} roughness={0.5} metalness={0.08} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[2.33, 2.33, 0.86, 64]} />
            <meshStandardMaterial color="#0A0B10" roughness={0.85} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.35, 0.022, 16, 112]} />
            <meshPhysicalMaterial {...rimMatProps} />
          </mesh>
          <mesh position={[0, -0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.35, 0.022, 16, 112]} />
            <meshPhysicalMaterial {...rimMatProps} />
          </mesh>
        </group>

        {/* Center hero solid machined drum */}
        <group position={[0, 0, 0.14]} rotation={[0, t * 0.78 - 0.4, 0]}>
          <mesh>
            <cylinderGeometry args={[2.46, 2.46, 1.08, 112, 1, true]} />
            <meshStandardMaterial map={texMid} roughness={0.44} metalness={0.1} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[2.44, 2.44, 1.06, 64]} />
            <meshStandardMaterial color="#120907" roughness={0.8} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.46, 0.026, 16, 112]} />
            <meshPhysicalMaterial {...rimMatProps} />
          </mesh>
          <mesh position={[0, -0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.46, 0.026, 16, 112]} />
            <meshPhysicalMaterial {...rimMatProps} />
          </mesh>
        </group>

        {/* Lower solid machined drum */}
        <group position={[0, -1.24, -0.35]} rotation={[-0.06, -t * 0.56 + 0.6, 0]}>
          <mesh>
            <cylinderGeometry args={[2.35, 2.35, 0.88, 112, 1, true]} />
            <meshStandardMaterial map={texBot} roughness={0.5} metalness={0.08} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[2.33, 2.33, 0.86, 64]} />
            <meshStandardMaterial color="#0A0B10" roughness={0.85} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.35, 0.022, 16, 112]} />
            <meshPhysicalMaterial {...rimMatProps} />
          </mesh>
          <mesh position={[0, -0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.35, 0.022, 16, 112]} />
            <meshPhysicalMaterial {...rimMatProps} />
          </mesh>
        </group>
      </group>

      {bokeh.map((b, i) => (
        <sprite
          key={i}
          position={[
            b.x + Math.sin(t * 0.85 + b.ph) * 0.28,
            b.y + Math.cos(t * 0.72 + b.ph) * 0.22,
            b.z,
          ]}
          scale={[b.s * 3.8, b.s * 3.8, 1]}
        >
          <spriteMaterial
            map={bokehSprite}
            color={b.col}
            transparent
            opacity={b.op * 1.45}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </ThreeCanvas>
  );
};

const ParticlePointsInner: React.FC<{
  morph: number;
  t: number;
  pointColor?: string;
  accentColor?: string;
}> = ({ morph, t, pointColor = "#FFFFFF", accentColor = "#9CC2FF" }) => {
  const cols = 60;
  const rows = 40;
  const count = cols * rows;

  const { geometry, sprite, targets } = useMemo(() => {
    const gridPos = new Float32Array(count * 3);
    const spherePos = new Float32Array(count * 3);
    const torusPos = new Float32Array(count * 3);
    const colsArr = new Float32Array(count * 3);

    const cA = new THREE.Color(pointColor);
    const cB = new THREE.Color(accentColor);
    const golden = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const u = c / (cols - 1) - 0.5;
      const v = r / (rows - 1) - 0.5;

      gridPos[i * 3 + 0] = u * 10.8;
      gridPos[i * 3 + 1] = -v * 6.4;
      gridPos[i * 3 + 2] = 0;

      const y = 1 - (i / (count - 1)) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const sr = 2.08;
      spherePos[i * 3 + 0] = Math.cos(theta) * rad * sr;
      spherePos[i * 3 + 1] = y * sr;
      spherePos[i * 3 + 2] = Math.sin(theta) * rad * sr;

      const tu = (c / cols) * Math.PI * 2;
      const tv = (r / rows) * Math.PI * 2;
      const R = 1.98;
      const tr = 0.70;
      torusPos[i * 3 + 0] = (R + tr * Math.cos(tv)) * Math.cos(tu);
      torusPos[i * 3 + 1] = (R + tr * Math.cos(tv)) * Math.sin(tu);
      torusPos[i * 3 + 2] = tr * Math.sin(tv);

      const mixCol = cA.clone().lerp(cB, clamp01((r / rows) * 0.65 + 0.12));
      colsArr[i * 3 + 0] = mixCol.r;
      colsArr[i * 3 + 1] = mixCol.g;
      colsArr[i * 3 + 2] = mixCol.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(gridPos), 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colsArr, 3));
    return { geometry: geo, sprite: makeGlowSprite(1.0), targets: { gridPos, spherePos, torusPos } };
  }, [count, cols, rows, pointColor, accentColor]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      sprite.dispose();
    };
  }, [geometry, sprite]);

  const smooth = (x: number) => {
    const c = clamp01(x);
    return c * c * (3 - 2 * c);
  };

  // Immediate center-out radial shockwave carrying straight from TEMPO's expanding Cobalt iris!
  const shockAmp = (1 - smooth((morph - 0.14) / 0.24)) * 0.55;
  const waveAmp = smooth((morph - 0.04) / 0.24) * (1 - smooth((morph - 0.50) / 0.22));
  const wSphere = smooth((morph - 0.50) / 0.22) * (1 - smooth((morph - 0.78) / 0.18));
  const wTorus = smooth((morph - 0.78) / 0.18);
  const wGrid = Math.max(0, 1 - wSphere - wTorus);
  const tiltX = -1.06 * smooth((morph - 0.05) / 0.28) * (1 - smooth((morph - 0.48) / 0.22));
  const rotY = smooth((morph - 0.48) / 0.45) * t * 0.54;
  const rotZ = smooth((morph - 0.76) / 0.24) * 0.42;

  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const arr = posAttr.array as Float32Array;
  const { gridPos, spherePos, torusPos } = targets;

  for (let i = 0; i < count; i++) {
    const gx = gridPos[i * 3 + 0];
    const gy = gridPos[i * 3 + 1];
    const dist = Math.hypot(gx, gy);
    const ripple = shockAmp * Math.sin(dist * 2.1 - morph * 22.0) * Math.exp(-dist * 0.14);
    const waveZ =
      ripple +
      waveAmp *
        (Math.sin(gx * 0.85 + t * 2.5) * 0.76 +
          Math.cos(gy * 1.15 - t * 1.9) * 0.56 +
          Math.sin((gx + gy) * 0.48 + t * 1.45) * 0.36);

    const sx = spherePos[i * 3 + 0];
    const sy = spherePos[i * 3 + 1];
    const sz = spherePos[i * 3 + 2];
    const tx = torusPos[i * 3 + 0];
    const ty = torusPos[i * 3 + 1];
    const tz = torusPos[i * 3 + 2];

    arr[i * 3 + 0] = gx * wGrid + sx * wSphere + tx * wTorus;
    arr[i * 3 + 1] = gy * wGrid + sy * wSphere + ty * wTorus;
    arr[i * 3 + 2] = waveZ * wGrid + sz * wSphere + tz * wTorus;
  }
  posAttr.needsUpdate = true;

  return (
    <points geometry={geometry} rotation={[tiltX, rotY, rotZ]}>
      <pointsMaterial
        map={sprite}
        size={0.18 + waveAmp * 0.025 + wTorus * 0.025}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.98}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

/** 2,400-point WebGL 2D Grid -> Ripple Shockwave -> 3D Ocean Wave -> Fibonacci Sphere -> Torus portal. */
export const ParticleField3DMorphWebGL: React.FC<{
  width: number;
  height: number;
  t: number;
  morph: number;
  bgColor?: string;
  cameraZ?: number;
  cameraX?: number;
  cameraY?: number;
  cameraRoll?: number;
  pointColor?: string;
  accentColor?: string;
}> = ({
  width,
  height,
  t,
  morph,
  bgColor = "#233BFF",
  cameraZ = 7.35,
  cameraX = 0,
  cameraY = 0,
  cameraRoll = 0,
  pointColor = "#FFFFFF",
  accentColor = "#9CC2FF",
}) => {
  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [cameraX, cameraY, cameraZ], fov: 40, near: 0.1, far: 45 }}
      gl={{ antialias: true, alpha: true }}
      style={{ width: "100%", height: "100%" }}
    >
      <CameraRig x={cameraX} y={cameraY} z={cameraZ} roll={cameraRoll} />
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[bgColor, 7.5, 19.5]} />
      <ParticlePointsInner morph={morph} t={t} pointColor={pointColor} accentColor={accentColor} />
    </ThreeCanvas>
  );
};
