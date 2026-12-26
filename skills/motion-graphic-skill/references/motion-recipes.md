# Motion Recipes, VFX Primitives & Speed Graph Curves

Use `src/components/VfxCompositor.tsx` and `src/lib/motion.ts` instead of raw inline CSS keyframe templates. Every moving layer MUST support sub-frame shutter evaluation via `useTimelineSec()`.

## 1. Speed Graph Curves & Overlapping Null Camera Rig (`src/lib/motion.ts`)

Linear transforms and isolated keyframe segments look robotic. After Effects camera work relies on shaped velocity curves and **overlapping additive camera nulls**:

- `EASE_SNAP` (`bezier(0.08, 0.94, 0.16, 1.0)`): Whip-in reveals for headlines, cards, and UI rails.
- `EASE_EXPO_OUT` (`bezier(0.19, 1.0, 0.22, 1.0)`): Pro editorial incoming velocity deceleration (matched directly to high-velocity whip/zoom cuts).
- `EASE_QUART_IN` (`bezier(0.895, 0.03, 0.685, 0.22)`): Ramp-in acceleration curve for outgoing cuts so camera speed spikes cleanly into the cut frame.
- `EASE_WHIP` (`bezier(0.84, 0.0, 0.16, 1.0)`): Match-cut camera moves, Z-pushes, and polarity flips.
- `logZoom(z0, z1, u)`: Exponential zoom interpolation so large scale punches (`1.0x -> 9.0x` match cuts) feel optically constant.

### Overlapping Multi-Null Choreography (`CameraNullMove[]`)
- Never wait for Move 1 (`zoom Z`) to come to a dead stop (`v = 0`) before starting Move 2 (`lateral pan` or `yaw orbit`).
- Start Move 2 (`cameraNulls`) at **55% to 65% of Move 1** (`start = move1.start + 0.6 * dur`) so velocities vector-sum smoothly into natural curved `J-arcs` and `S-sweeps`.
- **Spin/Zoom Cut Matching:** End the outgoing shot with a `quartIn` ramp-up (`zoom 1.0 -> 1.32`, `roll/yaw +3deg`) over `0.25s`, cut cleanly at peak speed, and open the incoming shot with a matching `expoOut` ramp-down (`zoom 1.28 -> 1.0`, same rotation sign -> `0deg`).

## 2. Core VFX Compositor Primitives (`src/components/VfxCompositor.tsx`)

### `RackFocusStage` & `DepthPlane`
- Drive camera coordinates via `keys: Camera3DKey[]` (with optional per-key `ease?: CurveName` or `continuous={true}` Catmull-Rom splines), plus additive **`cameraNulls: CameraNullMove[]`**, **`pivotOrigin`**, gentle **`floatAmp`**, and impact **`shakeEvents` + `shakeAmp`**.
- Place children inside `<DepthPlane x={...} y={...} z={...} rotY={...} useRealZ={...}>`. Enable `useRealZ` when staging angled 3D UI cards so stage `yawDeg`/`pitchDeg` orbits sweep foreground and background cards past one another with true perspective parallax.
- Automatically computes thin-lens Circle-of-Confusion blur (`|z - focalZ| * dofStrength`) and directional whip motion blur from translation, zoom, and yaw velocity.

### `OpticalGlassPanel`
- Multi-layer frosted acrylic card: calibrated backdrop blur, 1px specular top/left bevel rim highlight, internal radial ambient edge reflection, and `sheenProgress` (`0..1`) sweeping diagonal studio glare.
- Use translucent glass panels to **physically occlude** giant background headlines (`DepthPlane` at `z = -110` behind `z = +130` glass) or tilt into angular 3D UI rigs (`rotY: -14deg .. +10deg`).

### `VelocityMotionBlur`
- Computes exact finite-difference displacement between `t` and `t - 1/fps` using `feGaussianBlur` directional kernel (`stdDeviation="bx,by"`).
- Guarantees both individual rendered stills AND video frames show directional travel streak during fast card/pill slides.

### `KineticIntegratedHeadline`
- Baseline-masked line stagger (`overflow: hidden` + `translateY(112%) skewY(3deg)` -> `0`) engineered to sit inside Z-depth planes (`SERIF_ITALIC_FONT`, `FRAUNCES_ITALIC_FONT`, `SYNE_FONT`, `SPACE_GROTESK_FONT`).

### `CinemaPostGrade`
- Final optical screen-space pass: keyed horizontal anamorphic streak flare (drive `flareIntensity > 0` strictly during peak match-cut/impact frames, never static 100% of the reel), soft corner lens falloff vignette, and tiled per-frame 35mm cinema grain noise (`opacity ~ 0.032`).

## 3. Silky 60fps Fluid Motion & Optical Blur (`scripts/render-video.mjs`)

For liquid-smooth After Effects pacing (like `Rork`, `Meshy`, `n8n`) **without double-exposure ghosting or frame freeze**:
- **Native 60fps (`"fps": 60`) for Commercial Launches:** Double the temporal resolution eliminates panning judder and UI cursor stepping. Run `node scripts/render-video.mjs --comp MainWide --shutter-samples 1 --concurrency 6 --out out/final.mp4 --audio public/audio/mix.wav` so `renderMedia` exports crisp 60fps video, while applying directional whip motion blur selectively via **`VelocityMotionBlur`** during high-speed camera pans/wipes! (Note: avoid `--shutter-samples 2` with fast discrete cuts, which produces 2-image double-exposure ghosting; use `--shutter-samples 1` at `60fps` or `--shutter-samples 3-4` at `30fps` strictly when all animations use continuous sub-frame curves).
- **Zero Double-Easing on Pre-Baked Blender PNGs:** When indexing Blender sequences (`burst_0001..N`), ALWAYS compute timeline fraction using **`prog(t, start, end, EASE_LINEAR)`**, NEVER default `prog(t, start, end)` (`EASE_OUT`) on top of Blender physics curves (double-easing causes sequences to race and freeze dead in the second half!).
- **Continuous Multi-Device Camera Rails:** Instead of unmounting/remounting adjacent UI hardware shots with fade gaps, line up devices along one horizontal camera rail (`0, +1920, +3840`) and sweep camera position smoothly via `EASE_WHIP` + `VelocityMotionBlur`!

## 4. High-Density Launch Primitives (`src/components/LaunchMotionKit.tsx`, Widescreen `16:9` + `9:16`)

Rotate these specialized v3.1 primitives across consecutive `1.4s - 3.0s` beats instead of repeating generic `Eyebrow + Title + Card` templates (`B-S6`):

1. **`AtmosphericCanvas`:** Renders fast tiled-grain `radialBloom`, `horizonGlow`, `graphGrid`, `verticalStripes`, `perspectiveGrid`, or `appleWhite` backdrops. Always render directly under each beat wrapper as a sibling of `<RackFocusStage>`, NEVER inside a `0x0` `<DepthPlane>`.
2. **`TextToUiMorph` (`wide` supported):** Splits two display words apart horizontally (up to `740px` wide in `16:9`) while an interactive frosted prompt capsule expands between them, types live instructions, and triggers a pointer click.
3. **`RadialConceptOrbit`:** Rotates an 8-card carousel wheel around a central phrase (`Meshy 8.1s` pattern) for rapid style/mode exploration before punching into the live workspace.
4. **`KineticTypeSweep`:** Edge-to-edge ultra-bold horizontal display sweep (`170px`) for rhythmic high-speed transitions between dark/3D scenes.
5. **`AnnotatedCodeWindow`:** macOS frame with line numbers, animated row highlights, floating badge pills, and an optional moving `CodeScannerLens` lens (when software/code workflows apply).
6. **`InteractiveNodeCanvas` (`wide` supported):** Full `16:9` dark-glass node graph (`1660x860`) with cubic-Bezier SVG cables, traveling pulses, optional sliding right assistant sidebar (`sidebarTitle` + `sidebarLines`), and cursor drag marquee selection.
7. **`DeviceShowcaseStage` (`layout="split" | "stacked"`, `iphone` / `ipad` / `watch` / `desktop` / `terminal`):** Apple-editorial crisp studio hardware paired beside flush-left display type (`for iPhone`, `for Watch`) without eyebrow filler.
8. **`BentoCapabilityWall` (`wide` `4x2` / vertical `3x3`) & `InfinitePortalTunnel`:** Staggered capability mosaic plus exponential 3D portal acceleration backed by `-14.1 LUFS` audio.
9. **v4.0 Tactile Studio & OS Storytelling (`SoftHorizonOpening`, `InteractiveCursorLayer`, `KeycapShortcutRow`, `AutoTilingSplitStage`, `StudioCaptionFooter`):** Build unified one-world product ads (`EDITKIT` / `Nava OS` / `LunariaOS` style) combining curved cursor manipulation of live UI controls, `1.5x - 1.9x` macro widget zooms, 3D beveled keycap taps, and calm whisper-clean footer captions instead of jumping between disconnected decorative canvases.
10. **v5.0 Shared-Coordinate Cursor Pinning (`computeCursorState`, `InteractiveCursorLayer`):**
   - **Shared-Container Pointer Pinning (MANDATORY):** Never place `InteractiveCursorLayer` in an outer wrapper while buttons/rows live inside a separate flex-centered or differently zoomed box. Render widgets and cursor inside the exact same `width x height` root using shared anchor constants (`{ cx, cy }`), use `computeCursorState(...)` to bind hover lift & active depression directly to pointer distance, and use exact scaled SVG tip offsets for `"arrow"` and `"hand"` pointers.
11. **v6.0 Pro Studio Spatial Craft (`StudioCameraRig`, `ObsidianSilkBackdrop`, `SplineHighwayCanvas`, `SpatialFlipCardStage`, `BezierCurvePopover`, `staggerProg`, `EASE_AE_SNAP`):**
   - **Zero Empty Void Staging:** Never isolate a lone rounded rectangle on blank `#FFFFFF` paper. Ground dark UI inside `ObsidianSilkBackdrop` (lit diagonal silk sweep + rim light + vignette) and light editorial scenes inside high-density tactile application chrome (`72-88%` canvas occupancy) framed through `<StudioCameraRig>` (`2.1x` macro bevel push -> `1.0x` reveal -> `1.7x` micro control focus).
   - **Asymmetric Speed Curves & Continuity:** Stagger UI rows/badges by `2-4 frames` (`staggerProg`), snap with `EASE_AE_SNAP` (`0.06, 0.94, 0.14, 1.0`), maintain continuous `0.6-1.0%` camera breathing, and transition via true object continuity (`SpatialFlipCardStage` 3D Y-flip or expanding containers), NOT clashing cartoon triangle overlays or cloned brand dots.

## 5. World-Class 60fps Showreel Primitives (`src/components/WorldClassMotionKit.tsx`, v13.0)
Deterministic Canvas2D/SVG primitives using synchronous `useLayoutEffect` drawing (zero WebGL context flake): `FlutedHeroFlower`, `ChromaticFlashText`, `ExtrudedElasticWord`, `GhostWatermarkBackdrop`, `SwissOpArtGrid`, `HalftoneMorphMatrix`, `PointCloud3DMorph`, `CylindricalTextRibbon`, `PixelHalftoneIrisWipe`, `FrostedGlassFolder`, `BezierHandleLockup`, `LiveEasingGraphPlot`, and `LiquidDotToCaretPill`. See `[references/world-class-techniques.md](world-class-techniques.md)` for exact velocity benchmarks and `@remotion/three` GLSL shader rules.
