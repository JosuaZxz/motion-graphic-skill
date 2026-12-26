# World-Class Motion Graphics Research & Forensic Benchmarks (v14.0)

Synthesized from direct frame-by-frame (`3fps`/`10fps`/`60fps`), transition-bridge strip inspections, velocity-curve profiling, and EBU R128 / Welch spectral DSP audits of 3 high-performing reference reels:
1. **`@calbby.mg` (`De42YYVzn22`, `1080x1080`, `60fps`, `12.33s`):** Single-object UI morph promo (`dot -> caret -> search pill -> profile card -> card carousel -> dark spotlight click -> violet ribbon -> 3D speech bubble -> block-caret logo`).
2. **`@ofernandorank` (`Dg3VM68NbRW`, `1080x1920`, `60fps`, `15.02s`):** Dual 15s AI showreel comparison:
   - **Top (`ChatGPT 6.3 Astra`):** ONE persistent glossy orange sphere carries every transition: `PULSO` -> **Z-dive INTO orange sphere** -> **liquid chrome torus knot wrapping the exact same sphere** -> **Z-dive INTO sphere again** -> winking graphic eye -> **camera pull-out into 3x3 op-art grid** -> `RITMO` -> 3D cans -> **curved 3D `MOTION` cylinder** -> white core iris -> fluted vermilion flower -> wordmark.
   - **Bottom (`Claude Opus 5.5`):** ONE persistent cobalt dot carries every transition: bouncing dot -> flat ribbon -> `CADA / FRAME / CONTA.` -> radial dot matrix -> circular cobalt inversion -> **2D dot grid literally tilting backward in 3D perspective into undulating ocean waves** -> Fibonacci Sphere -> Torus -> **same cobalt dot pulling cubic-Bezier S-curve into `Claude`**.
3. **`@rensei.edits` (`DgiIKLBKxeh`, `1080x1080`, `30fps`, `8.68s`, remake of `@kenyset`):** Playful glossy UI + hyper-literal diegetic SFX showcase (cards physically drop INTO the frosted glass folder; halftone dots bloom from the edges inward revealing the incoming CTA already in place).

---

## 0. Engine v14.0 Mandatory Continuity & Real-Craft Rules

> [!IMPORTANT]
> **Why Early v13 Showreels Failed Side-by-Side Comparison:**
> 1. Disconnected `if (t < X)` hard unmounts made scenes feel like separate slides appearing out of nowhere instead of one continuous camera journey.
> 2. Repeating synthetic `scipy`/`np.sin()` riser-booms on every cut sounded robotic and unmistakably AI-generated.
> 3. Flat SVG/Canvas2D strip hacks lacked real liquid-chrome studio reflections, anti-aliased 3D cylinders, and smooth depth-sorted 3D particles.

**Three Required Rules in v14.0:**
1. **Carrier-Object Continuity:** Keep **outgoing AND incoming scenes simultaneously mounted** during every transition (`0.35s - 0.65s`). Carry every cut using one of five proven physical bridges:
   - **Z-Dive Through Carrier:** Scale outgoing world exponentially (`logZoom`) straight INTO a centered glossy orb/portal while incoming world expands OUT of that exact orb center.
   - **Camera Pull-Out Reveal:** Incoming 3x3 grid or multi-object lineup zooms down from `3.0x` so its center cell matches the outgoing full-frame graphic 1:1.
   - **2D-to-3D Perspective Tilt:** Match a flat 2D halftone dot grid directly to `ParticleField3DMorphWebGL` at `morph = 0`, then tilt `rotation.x` backward into waves/sphere/torus inside WebGL.
   - **Radial / Edge-Inward Halftone Iris:** Clip incoming or outgoing layer via expanding/contracting circular masks (`PixelHalftoneIrisWipe` or pure radial bloom).
   - **Single-Vector Morph Chain:** One dot stretches into a ribbon, caret, or cubic-Bezier handle anchoring the final wordmark.
2. **Real Produced Music + Anti-Repetition CC0 SFX (`scripts/mix_custom_audio.py`):**
   - Always prefer a real licensed/custom MP3 or WAV track (`--music <path>`). Audition the track FIRST via `read_file` to confirm there is **no spoken producer tag** and locate the exact low-end kick drop (`<140 Hz`).
   - Use **real CC0 `.ogg` SFX** (`assets/sfx/*.ogg`) with unique `pitch`, `pan`, `hp`, `lp` shaping. **Max 2 uses** of `riser.ogg`, `whoosh.ogg`, `swoosh_fast.ogg`, or `impact.ogg` per film!
   - **Licensing Rule:** Free stock tracks (such as Mixkit Free License) are valid inside local/exported MP4 renders, **never commit standalone `.mp3` files into GitHub repos**.
3. **Real WebGL Studio 3D (`src/components/WebGLMotionKit.tsx`):**
   - Use `@remotion/three` + `three` with `Config.setChromiumOpenGlRenderer("angle")` in `remotion.config.ts`.
   - Use `StudioSoftboxEnv` (`THREE.PMREMGenerator` + bright softbox planes + dark negative-fill flags) for crisp metallic reflections without external HDR files.
   - Use `LiquidChromeSculpture`, `SculptedCylinderRibbon`, and `ParticleField3DMorphWebGL` driven deterministically by `t = frame / fps`.
   - **R3F Camera Rig Rule:** `<ThreeCanvas camera={{ position }}>` is read only once on initial mount! Always include an inner `<CameraRig z={cameraZ} />` calling `camera.position.set(...)` so animated zooms work identically in `renderMedia` and `renderStill`.
   - **Headless ANGLE Chrome Reflections:** Use direct `CanvasTexture` + `THREE.EquirectangularReflectionMapping` on `envMap` (instead of `PMREMGenerator.fromScene`, which can render black metal under single-frame headless ANGLE).

---

## 1. Forensic Velocity & Audio Benchmark Table

| Metric | Old Slow Drafts (`serene` avg) | **Reel 1 (`calbby.mg`)** | **Reel 2 (`ofernandorank`)** | **Reel 3 (`rensei.edits`)** | **Engine v13.0 Target (`--pacing showreel`)** |
|---|---:|---:|---:|---:|---:|
| Duration | `24.0s` | `12.3s` | `15.0s` | `8.7s` | `12.0s - 18.0s` showreel / `18s - 28s` SaaS |
| FPS | `60` | `60` | `60` | `30` | **`60`** (native `render-video.mjs`) |
| `median_d` (10fps) | `0.30` (too stiff!) | **`4.17`** | **`7.58`** | **`3.99`** | **`>= 2.8`** (`4.0 - 8.0` ideal) |
| `static(<0.6)` | high | **`6.6%`** | **`5.4%`** | **`15.1%`** | **`<= 18%`** |
| `fluid(0.6-15)` | low | **`68.0%`** | **`71.1%`** | **`82.6%`** | **`>= 52%`** |
| `punch(>15)` | `2.5%` | **`25.4%`** | **`23.5%`** | `2.3%` (`39.1` iris) | **`<= 34%`** (beat-synced flips!) |
| Loudness (`I`) | `-14.2 LUFS` | `-14.2 LUFS` | `-14.1 LUFS` | `-15.3 LUFS` | **`-14.2` to `-14.8 LUFS`** |
| True Peak | `-1.8 dBTP` | `-0.4 dBFS` | `-0.7 dBFS` | `+2.8 dBFS` (clip!) | **`<= -1.2 dBTP`** (ZERO clipping!) |
| `LRA` | `2.3 LU` (flat!) | `1.8 LU` (mute pocket) | **`4.0 LU`** | **`6.4 LU`** | **`3.5 - 8.0 LU`** (real contrast!) |
| `centroid` / `BPM` | `301 Hz` / `82` | `328 Hz` / **`107`** | `398 Hz` / **`120`** | `2274 Hz` (pure SFX) | **`280-520 Hz`** groove / airy SFX bed |

**Core Diagnostic Takeaway:** Over-relying on `serene` (`median_d = 0.30`) makes films feel sleepy and static. World-class motion graphics alternate **rapid beat-synced polarity punches (`16-35` diff)** with **fluid sculptural transformations (`0.6-15` diff)** and **brief `0.4-1.0s` reading holds**, backed by risers, sub impacts, and hard `0.18-0.45s` mute pockets!

---

## 2. The 13 Reusable World-Class Primitives (`WorldClassMotionKit.tsx`)

All primitives run deterministically at native **60fps** using `useLayoutEffect` Canvas2D / crisp SVG / GPU CSS transforms (`zero WebGL context loss`):

| Component | Visual Signature | Best Use |
|---|---|---|
| `FlutedHeroFlower` | 24-petal fluted radial 3D-shaded torus + glossy specular core sphere | Showreel opener, text-as-object (`O`), seamless loop anchor |
| `ChromaticFlashText` | 1-3f RGB fringe split, snap brackets `[word]`, soft bloom, block-caret sweep | Beat entrances, hero wordmarks, dark-polarity endings |
| `ExtrudedElasticWord` | Per-letter squash-stretch spring bounce + crisp 3D offset color extrusion | Bold acid-lime / cobalt typographic slams (`ELÁSTICO`) |
| `GhostWatermarkBackdrop` | Giant low-opacity (`6-9%`) counter-scrolling repeat word field | Adds editorial poster depth behind color-field slams (no rings!) |
| `SwissOpArtGrid` | 3x3 live op-art poster grid (warp checker, starburst, eye, ribbons) -> letter blocks | High-energy mid-reel texture burst (`RITMO` / `CRAFT`) |
| `HalftoneMorphMatrix` | Spherical dome-warped Canvas2D matrix morphing circle -> square -> `+` -> dot | Mathematical bridge between kinetic type and 3D point cloud |
| `PointCloud3DMorph` | 960-dot depth-sorted 3D field: Terrain Wave -> Fibonacci Sphere -> Torus | Sleek modern tech/AI spatial statement (replaces cheap 3D boxes!) |
| `CylindricalTextRibbon` | Offscreen texture wrapped across tilted 3D cylinder with cosine shading | Iconic `MOTION` rotating drum band over dark cyclorama |
| `PixelHalftoneIrisWipe` | Radial color-shifting halftone dot/pixel iris sweep transition | Signature playful wipe from atmospheric world -> minimal CTA |
| `FrostedGlassFolder` | Translucent glassmorphic folder + colored ambient bloom + corner star glint | Collecting floating UI/SFX cards on curved drop arcs |
| `BezierHandleLockup` | Live anchor ring pulls cubic-Bezier S-curve node straight into brand logo | Craft-centric studio / AI tool outro lockup |
| `LiveEasingGraphPlot` | Compact minimalist trajectory plot synced to the hero object's real bounce | Integrated graphic proof of physics (NOT corner HUD chrome!) |
| `LiquidDotToCaretPill` | Floating pill with orbiting buttons + bouncing dot morphing into typing caret | Tactile search/prompt opener (`calbby.mg` signature chain) |

---

## 3. Three World-Class Audio Modes (`studio_synth.py` v9.0)

1. **`render_showreel_kinetic_score()` (`116 - 124 BPM`, `--pacing showreel`):**
   - Tight sub-kick + layered clap + 8th-note sub-bass pulse + **exponential noise risers** leading into every `hit_times` cut + **4-layer sub impacts** + **hard `mute_windows`** (`0.18-0.45s` breath before hero reveals) + **harmonic shimmer resolve chord** on the logo!
2. **`render_diegetic_sfx_bed()` (Pure SFX Spotlight, `LRA 5.0 - 9.0 LU`):**
   - Ultra-subtle airy room cushion letting literal playful SFX breathe (`foley_bouncy_boing`, `foley_glint_chime`, `foley_halftone_sweep`, `foley_velvet_whoosh`, `place_real_typing`, `place_real_mouse_click`), strictly capped at **`-1.2 dBTP`** (never clipping like unmastered social clips).
3. **`render_chill_organic_score()` (`80 - 90 BPM`, `--pacing serene`):**
   - Solo felt upright piano -> Karplus-Strong nylon guitar + upright bass + swung pocket -> Juno chorus pad + pitched reverse-piano swell -> resolved tonic chord. Use strictly when the user explicitly requests calm/minimal pacing.

---

## 4. Optional WebGL / GLSL Shader Upgrade Path (`@remotion/three`)

When a project explicitly requires photoreal liquid chrome reflections, fluid refraction, or product packaging wraps (like 3D condensated aluminum cans):
- Use `<ThreeCanvas width={1920} height={1080}>` with `Config.setChromiumOpenGlRenderer('angle')` in `remotion.config.ts`.
- Drive **ALL** shader uniforms strictly from **`const uTime = frame / fps;`** (NEVER `performance.now()` or `useFrame` delta clocks).
- Always render **real bespoke UV textures or art-directed assets** onto cylinders/cans — NEVER raw unlit primitive boxes/spheres.

---

## 5. Non-Negotiable Anti-Cliché Guardrails (Retained from v11.5 / v12.0)

Even while importing techniques from viral reels:
- **NEVER** stamp fake corner HUD headers (`01 / ...`, `REC`, coordinates, `PrintHeader`).
- **NEVER** add decorative spinning dashed circles behind resting subjects.
- **NEVER** wrap UI cards/badges in `1px solid` AI template outlines (`border:`).
- **NEVER** copy a brand's literal copy/assets — abstract the **physics, pacing, lighting, and optical craft** into original brand stories.
