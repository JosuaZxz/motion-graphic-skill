# Motion Recipes & Interactive Primitives

Concrete visual mechanics implemented in `src/components/MotionPrimitives.tsx`, `src/components/HybridOverlays.tsx`, and `src/lib/motion.ts`.

## 0. Art Direction & Color Discipline (`motion-art-direction` + `color-motion`)
1. **Lock One Motion Language Per Project:** Pick ONE easing personality (`Sharp/Kinetic` with `1-2` primary curves, or `Calm/Studio` with damped curves `>= 0.45s`), ONE transition family, and ONE shared `palette` (`<= 3 hues/scene`, OKLCH-calibrated via `mixOklchHex()`).
2. **Restraint Pass (One Hero Per Frame):** Keep negative space clean (`>= 25%` breathing room). Background texture (`BgMesh` or `HalftoneGridAccent`) stays low contrast; support badges/cards never collide with 3D centerpieces.
3. **Resolve -> Beat of Stillness -> Reflect:** When concluding a story or reveal, let foreground action settle completely (`>= 0.3s` stillness hold) before presenting the closing punchline/CTA. Never fire conflicting spinners/ribbons while the viewer reads the final line.

## 0A. Full-Frame Overlapping Scene Transitions & Editorial Cards (`Barty-Bart` + `iart-ai`)
1. **Per-Scene `<ClampedBlenderFrame>` + Full-Frame Multi-Band Transitions (`zIndex: 45`, Zero 1-Frame 3D Cuts):**
   - Never mount a single global unclamped 3D sequence behind or above a flat background wipe (`0107.png -> 0108.png` will pop in 1 frame!).
   - Wrap each scene (`Backdrop + ClampedBlenderFrame(minFrame, maxFrame) + 2D Typography`) in its own `<AbsoluteFill>` and overlap adjacent scenes by `0.60-0.66s` (`18-20 frames`, `EASE_IO`).
   - Animate the outgoing scene (including its clamped 3D prop) with physical exit momentum (`scale`, `translate`, `rotate`), reveal the incoming scene inside an expanding `clipPath` (`circle(...)` or `polygon(...)`) with physical entrance momentum, and render a multi-band editorial transition graphic at `zIndex: 45` straddling the clip boundary:
     - **Stylus/Object Concentric Iris Portal:** 3 concentric palette rings (`Coral #F27457` + `Royal Navy #171654` + `Aqua-Mint #7FE3D3`) + orbiting geometric beads expanding from the focal action point.
     - **Diagonal Triple-Band Architectural Shutter (`-16 deg`):** 3 angled parallel ribbons (`Cobalt #3754E6` + `Aqua-Mint #7FE3D3` + `Coral #F27457`) with `#171654` divider rules and rotating diamond markers sweeping diagonally across the frame.
     - **Multi-Layer Flowing Wave Crest Wipe:** 3 sine-modulated wave ribbons (`Coral` crest + `Crisp White` foam + `Aqua-Mint` curl + surfing `Marigold` orbs) surging bottom-to-top.
     - **Marigold & Coral Botanical Sun-Bloom Ring:** Concentric warm bloom rings (`Marigold #F5A638` + `Coral #F27457` + `Periwinkle #DDE5F7`) + radiating petal dots expanding from a floating sun orb.
2. **`<EditorialCard>` (Unified Ink/Surface Grammar):** Replace random translucent dark cards floating over bright areas with cohesive editorial cards matching the active archetype:
   - `editorialPop` / `draftingStudio`: solid clean `#FFFFFF` or `#F7F5F0` card with crisp `2.5px` ink border (`#0B0B10`) and optional sharp `6px 6px 0` offset ink shadow (`ZERO blurry purple halo`).
   - `daylightStudioGlass` / `coralNavyEditorial`: clean `#FFFFFF` card with subtle `1.5px solid rgba(23,22,84,0.12)` border and soft diffuse elevation shadow set on warm ivory or periwinkle canvas.
3. **`<HalftoneGridAccent>`:** Subtle minimalist corner stipple dot matrix (`4x4` or `5x3`) or clean hairline viewfinder brackets anchored cleanly inside margins to add editorial craft without particle noise.

## 0B. High-Energy Kinetic Graphics (`j03DsSVIjDQ` + `0iWk1q_8Cq4`)
1. **First-15-Frame Movement Rule:** Never open on static text; trigger motion (spring headline, typing, or object entrance) within frames `0-15`.
2. **Multi-Property Blur-to-Focus Spring Reveal (`<SpringWordBlurReveal>`):** Stagger words (`3-5` frames per word) using calibrated spring animating `opacity` + `translateY` + `scale` + `filter: blur()`, optionally sweeping a sharp accent underline after landing.
3. **Dual-Layer Liquid Wave Wipe (`<KineticLiquidWipe>`):** Slosh two layered sine-modulated SVG waves (`front + back`) across the screen using palette accent colors (avoid murky dark/neon mixes).
4. **Radial Swirl Arcs (`<RadialSwirlBurst>`):** Spin concentric tapered SVG speed arcs and crisp vector shards tinted strictly from the scene's active `1 primary + 1 accent` colors (`no rainbow clutter`).
5. **Interactive Typing & Progress Card (`<PromptTypingCard>`):** Floating input card with deterministic typewriter slicing (`PROMPT.slice(0, chars)`), blinking accent caret, and smooth `0% -> 100%` progress bar.
6. **Whip-Pan Transition (`<WhipMotionBlur>`):** Supports both `<Sequence>` (`startSec = 0`) and global timeline conditional rendering (`startSec={beat.start}`), translating `+/- 95% width` across `8` frames with directional motion blur.

## 0C. Commercial SaaS Morphs (`Spotify`, `Candy Crush`, `Kova`)
1. **Physical Shape-to-Shape Morphing:** Soundwave arcs merge into circular badge -> flip in `rotateY` -> expand cleanly into UI card -> pan to 2.5D tilted carousel.
2. **Dead-Center Eye Anchor & Shallow DoF:** Keep focal weight near center; blur background/foreground planes intentionally (`2.5-6px`) to frame the sharp focal plane.
3. **`<CleanWordSlideUp>`:** Masked `translateY(105% -> 0%)` word reveal (`EASE_OUT`) with zero bouncy wobble when the piece uses calm corporate/editorial direction.

## 1. Layout & Camera Grammars
- **`spatial-cards` (`SpatialTrack`):** Wide multi-station horizontal track with velocity-coupled directional blur (`feGaussianBlur stdDeviation="x,0"`).
- **`drafting-zoom` (`CameraRig`):** Large drafting board zoomed smoothly (`1.0x -> 2.4x -> 1.0x`) across vector graphs, rotary dials, and stamps.
- **`stylized-25d` (`BlenderFrameSequence` RGBA over `ObjectFloodWipe` / `ColorFlood`):** Transparent EEVEE cel-shaded 3D props/fluids composited seamlessly over vibrant Remotion editorial canvases and matching ink-stroked cards.
- **`cockpit-bento`:** Structured cockpit HUD with crisp progress breadcrumb (`01 / 05`), stacked UI tabs, and live diff counters (`AnimatedDiffCounter`).

## 2. Easing & Spring Calibration
Never use linear `interpolate()` for objects starting or stopping (reserve linear only for continuous loops/scroll ticks):
- **Entrances:** `EASE_OUT = bezier(0.16, 1, 0.3, 1)` (`0.40 - 0.70s`)
- **Exits:** `EASE_IN = bezier(0.6, 0, 0.9, 0.35)` (`0.25 - 0.40s`)
- **Springs:** `settle` (`14, 140`), `calm` (`18, 170`), `notch` (`12, 190`), `pop` (`10, 220`), `hero` (`8, 200`, max ONE elastic overshoot beat per video).

## 3. Optional `CornerMascot`
Disabled by default (`ENABLE_MASCOT = false`). Only enable when explicitly requested; keep compact inside lower corner clear of focal UI cards and bottom platform safe margin (`bottom >= 260px`).
