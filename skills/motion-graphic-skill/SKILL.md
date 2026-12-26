---
name: motion-graphic-skill
description: Use when creating commercial motion graphics, SaaS/app ads, silky 2D and 2.5D planar-camera product films, kinetic typography reels, hybrid AI-footage spec reels, or editorial collage explainers (16:9 or 9:16) with mandatory visual storyboard/stills approval, nested overlapping camera nulls, selective Z-depth DoF blur, continuous match-cut transitions, custom real-music mixing (`mix_custom_audio.py`) with anti-repetition CC0 foley DSP, unified OKLCH color systems, and automated 60fps motion QA. WebGL/Three.js 3D is strictly opt-in.
---

# Motion Graphic Engine v15.1 (Pure 2D & Silky 2.5D Planar Camera, Match-Cut Continuity & Custom Audio)

Build world-class commercial motion graphics at native **60fps** in React/Remotion using **pure 2D flat vector/UI craft + silky 2.5D planar camera depth**, **nested overlapping camera nulls**, **velocity-matched transitions**, **real produced music + subtle non-repetitive CC0 `.ogg` SFX** (`scripts/mix_custom_audio.py`), and **borderless tactile UI choreography**.

> [!IMPORTANT]
> **Three Non-Negotiable Principles in v15.0 (Pure 2D/2.5D First, Zero Unwanted 3D CGI):**
> 1. **Pure 2D & Silky 2.5D Planar Camera FIRST (WebGL 3D Strictly Opt-In):** Do **NOT** add Three.js / WebGL 3D meshes (glass arcs, torus knots, spheres, stipple shaders, dark bokeh voids) unless the user **explicitly asks for true 3D CGI**. Achieve smooth dimensional motion with flat 2D vector/UI layers tilted in subtle CSS `perspective(1400px)`, tight Z-depth planes, soft layered shadows, **nested overlapping transform nulls** (next move starts before the previous finishes), selective optical DoF blur (`filter: blur(2px..10px)` on off-focus words/cards), and fake-3D 2D thickness extrusion.
> 2. **Continuous Match-Cut & Overlapping Momentum:** Do **NOT** use disconnected `if (t < X)` swaps with dead stops. Keep outgoing and incoming layers overlapping across bridges (`18-36f` at 60fps), or velocity-match cuts (`cubic-bezier(0.75, 0, 1, 0.25)` out -> `cubic-bezier(0, 0.75, 0.25, 1)` in, matching direction).
> 3. **Real Produced Music + Subtle Anti-Repetition CC0 SFX (`scripts/mix_custom_audio.py`):** Default to an upbeat/confident **real licensed/custom MP3 or WAV music track** matching the film's emotion (user-supplied or runtime-fetched Mixkit Free License track; **NEVER commit `.mp3` tracks to GitHub**!) with auto kick-drum beat detection and **quiet tactile `.ogg` micro-SFX** (max 2x per transition SFX / `riser.ogg` per film; zero loud trailer-boom spam).

## Pacing Modes (`motion_qa.py --pacing`)

- **Showreel / Launch Punch (`--pacing showreel`, Default for promos & ads):** `12-18s`, `116-124 BPM`, real produced electronic/groove track, target `of_gemini`/`figma_config25` feel (`median_d 2.5-8.0`, `static(<0.6) <= 18%`, `fluid(0.6-15) >= 52%`, `punch(>15) <= 34%`).
- **Tactile UI / Diegetic SFX (`--pacing kinetic` or `showreel`):** Hyper-literal subtle synced SFX per action (`typing.ogg`, `click.ogg`, `pop.ogg`, `ding.ogg`), broadband `foley_bus` (`42 Hz - 16.5 kHz`).
- **Serene Editorial Film (`--pacing serene`, Only when calm/chill is requested):** `80-90 BPM`, `calm_fluid(0.12-15) >= 70%`, `frozen == 0`.

## Core Craft Rules (v15.1)

1. **Primary 2D/2.5D Kit (`src/components/Pure2DKit.tsx`, Default):**
   - `AtelierBackdrop`: Bright airy daylight cyclorama (`#F4F6F5`) with gently drifting subtle pastel washes + hairline dot grid, plus one clean matte obsidian polarity flip (`#0B0D11`) on the musical drop and subtle film grain.
   - `Fake3DSlab`: Pure 2D fake-3D thickness extrusion (6 offset slices + wide ambient & contact shadows + tilt-locked diagonal glass sheen) with zero WebGL/Three.js meshes and zero CSS card borders.
   - `ArcCursor`: Vector arrow cursor gliding along graceful quadratic bezier paths (`bezier2`) with optional collaborator label pills and tactile click press squash.
   - `PosterTileArt`: 6 flat animated vector poster tiles (color staircase, `"Aa"` editorial mark, bezier wave ribbons, play mark, audio-reactive dot matrix, sliding pill stack).
   - Kinetic typography behaviors: masked baseline rises, cursor-dragged highlight selection box with corner handles, organic scattered-letter snap, Z-depth flight words with selective DoF blur, curved underline draws, and `useTimelineSec()`-compatible deterministic timing.
   - **Supporting 2D Primitives (`src/components/WorldClassMotionKit.tsx`):** Additional editorial type effects, halftone wipes, and easing plots.
   - **Optional WebGL 3D (`src/components/WebGLMotionKit.tsx`):** Strictly opt-in ONLY when the user explicitly requests real 3D CGI objects/chrome/cylinders. Never inject it by default into 2D/SaaS/brand films.
2. **Shared-Anchor Cursor & Constant Post-Grade:** For UI demos, mount `<InteractiveCursorLayer>` INSIDE `<StudioCameraRig driftAmp={0}>` sharing exact stage constants. Keep `<CinemaPostGrade dark={false} />` constant so there are zero 1-frame vignette pops.
3. **Zero-HUD / Zero-Background-Circle / Zero-Border Clichés:** NEVER add spinning dashed background circles (`strokeDasharray`), corner HUD text (`01 / ...`, `PrintHeader`, corner L-ticks, fake timecodes), `border:` CSS card outlines, em-dashes, or raw unlit primitive boxes.
4. **Anti-Monoculture & Mastering Safety:** Rotate palettes, fonts, and real music tracks across films. Master ALL audio strictly to **`-14.2 LUFS` / `<= -1.2 dBTP`** (zero clipping; use `alimiter` prior to AAC encode!). Never push to GitHub unless explicitly requested.

Before writing scene code, read:
- `[references/2d-and-25d-craft-playbook.md](references/2d-and-25d-craft-playbook.md)` (**Mandatory v15.1 Pure 2D / 2.5D Benchmarks, Nested Nulls, DoF Blur & Fake-3D Rig**)
- `[references/world-class-techniques.md](references/world-class-techniques.md)` (Carrier-Object Continuity & Custom Audio Policy)
- `[references/creative-styles-catalog.md](references/creative-styles-catalog.md)` (Disciplines router)
- `[references/anti-slop-vfx-rules.md](references/anti-slop-vfx-rules.md)` (Borderless elevation & optical separation)
- `[references/archetypes-and-palettes.md](references/archetypes-and-palettes.md)` (OKLCH palettes & font pairings)
- `[references/studio-motion-craft.md](references/studio-motion-craft.md)` (Speed graphs & zero-pop finishing)
- `[references/motion-recipes.md](references/motion-recipes.md)` (Component recipes)
- `[references/fx-simulations-and-audio-punch.md](references/fx-simulations-and-audio-punch.md)` (`mix_custom_audio.py` + `studio_synth.py`)
- `[references/storyboard-and-brand-workflow.md](references/storyboard-and-brand-workflow.md)` (Stills gate & dense 10fps transition strips)

---

## Stage 1: Real Track Audition, Kick Lock & Carrier Plan (`src/timeline.json`)

1. Choose **one real music track** (custom user MP3/WAV or runtime-fetched Mixkit Free License track; audition for clean drop & zero vocal tags). Never commit `.mp3` files into GitHub repos.
2. Run `scripts/mix_custom_audio.py --music <track> --start <sec> --duration <sec> --beats-out public/audio/beats.json` to extract exact low-end kick drum timestamps (`<140 Hz`).
3. Plan the **Single Carrier Object** and write down EVERY transition bridge before coding: what shared object, zoom dive, camera pull-out, 2D-to-3D tilt, or iris wipe links Scene N to Scene N+1, locked exactly to real kick timestamps!

## Stage 2: Build WebGL/Kinetic Composition & Custom Mix

1. Copy `assets/starter/` into an isolated project directory (`public/audio/words.json` initialized as `{"words": []}`).
2. Author continuous overlapping scenes where outgoing and incoming scenes stay mounted together during every bridge (`bridgeFrames = 18-36f` at 60fps), sharing the exact pixel coordinates of the Carrier Object.
3. Build `sfx_plan.json` using varied real CC0 `.ogg` SFX (`assets/sfx/*.ogg`) with pitch/filter/pan offsets (**max 2x per transition SFX / `riser.ogg`**), run `scripts/mix_custom_audio.py` targeting **`-14.2 LUFS` / `<= -1.2 dBTP`**, inspect `out/qa/audio_spectrogram.png`, AND listen to the mixed WAV via `read_file`.

## Stage 3: Stills Gate, 60fps Export & Dense 10fps Bridge QA (Mandatory)

1. Run `tsc --noEmit` + hygiene check (`0` em-dashes, `0` `border:` outlines, `0` `PrintHeader` / `strokeDasharray` circles).
2. Render 14+ keyframe AND mid-bridge stills (`node scripts/render-stills.mjs --comp MainWide --scale 0.50`) and inspect via `read_file` BEFORE full export (verify real chrome reflections, smooth WebGL cylinders, seamless carrier continuity).
3. Export native `60fps`:
   `node scripts/render-video.mjs --comp MainWide --shutter-samples 1 --concurrency 4 --out out/video_final.mp4 --audio public/audio/mix.wav`
4. Run `python scripts/motion_qa.py out/video_final.mp4 out/qa --pacing showreel`, extract **dense `10fps` bridge strips across every transition** + listen/watch final MP4 via `read_file`, fix any seam, and delete temp build dirs before delivery.
