<div align="center">

<img src="./docs/showcase.png" alt="motion-graphic-skill v2.0.0 Showcase" width="100%" />

# motion-graphic-skill

**Production-Grade `16:9` & `9:16` Commercial Motion Graphics Agent Skill for Remotion 4 (`60fps`), Pure 2D Agency Craft, Borderless Interactive UI Choreography & Real Split-Bus Foley DSP**

[![Version](https://img.shields.io/badge/Version-v2.0.0-D97757?style=flat-square)](https://github.com/JosuaZxz/motion-graphic-skill/releases/tag/v2.0.0)
[![Engine](https://img.shields.io/badge/Engine-v12.0_Pure_2D_%26_SaaS-2653F5?style=flat-square)](./skills/motion-graphic-skill/SKILL.md)
[![Remotion 4](https://img.shields.io/badge/Remotion-4.0_Native_60fps-0E1015?style=flat-square&logo=react&logoColor=white)](https://www.remotion.dev/)
[![Audio DSP](https://img.shields.io/badge/Audio_DSP--14.2_LUFS_Real_CC0_Foley-1EC28B?style=flat-square)](./skills/motion-graphic-skill/assets/starter/scripts/studio_synth.py)
[![License: MIT](https://img.shields.io/badge/License-MIT-64615A?style=flat-square)](./LICENSE)

</div>

---

## Live Preview Video (Claude Web Chat @ 60fps)

<div align="center">

[![Claude Web Chat 60fps Commercial Preview](./docs/claude_webchat_preview.webp)](./docs/claude_webchat_preview.mp4)

**[Watch / Download 1920x1080 @ 60fps MP4 with Audio](./docs/claude_webchat_preview.mp4)** · **[Full Master Release Asset (`v2.0.0`)](https://github.com/JosuaZxz/motion-graphic-skill/releases/tag/v2.0.0)**

*Click the preview above to open the 1080p 60fps MP4 player with real mechanical typing & mouse click foley mastered at -14.2 LUFS.*

</div>

---

## Overview

`motion-graphic-skill` (**v2.0.0 / Engine v12.0**) equips AI coding agents with a complete commercial motion graphics studio pipeline in **Remotion 4 (`React + TypeScript`)** and **Python DSP (`numpy` + `scipy`)**. Built around studio standards from Apple, Ordinary Folk, BUCK, Slack, and Anthropic, it replaces amateur templates with pure 2D physics, borderless tactile UI choreography, seamless in-place transformations, organic multi-instrument music synthesis, and broadband real CC0 foley mastering.

### What's New in v2.0.0 (Engine v12.0)

1. **Zero-Cliché Commercial Staging (Anti-HUD & Anti-Background-Rings):**
   - Permanently bans decorative spinning concentric dashed circles behind subjects, slide-deck corner HUD labels (`01 / ...`, `PrintHeader`, corner registration ticks), `border:` CSS outlines, camera wobble/roll, and monotonous side-to-side slideshow panning.
   - Enforces intentional negative space, bold full-bleed typographic hierarchy, volume-preserving 2D squash-and-stretch physics (`scaleX * scaleY ~= 1.0`), per-property staggered timing, and distinct palettes + musical keys per brand.
2. **Borderless Interactive SaaS & Shared-Anchor Cursor Rig (`StudioCameraRig` + `InteractiveCursorLayer`):**
   - Mounts `<InteractiveCursorLayer>` inside `<StudioCameraRig driftAmp={0}>` and derives both UI control coordinates and cursor waypoints from shared stage constants (`SEND_BTN`, `PUBLISH_BTN`, `SLIDER_START`, `ANNUAL_BTN`), locking pointer accuracy to every button, slider, and segmented toggle across `1.0x -> 2.4x` macro pushes.
   - Separates elevated surfaces strictly via tonal luminance steps and multi-layered shadows (`SHADOW_SURFACE`, `SHADOW_ELEVATED`, `SHADOW_FLOATING`), with zero CSS `border:` slop.
3. **4 Continuous In-Place Metamorphosis Mechanics:**
   - **Hero Pill / Portal Flood & Liquid Metaball Ink Reveal** (`feGaussianBlur` + `feColorMatrix` isolated SVG)
   - **24-Vertex Cubic Bezier Shape Morphing** (`morphClosedBezier` over clockwise uniform loops)
   - **Staggered Vertical Column Shutters & Layered Color-Field Silk Waves**
   - **Origami Bento / Swiss Mosaic Convergence & Split-Cover Parting**
4. **Organic Multi-Act Score & Broadband Split-Bus Real Foley (`studio_synth.py` v8.0):**
   - Physical-modeled **felt upright piano**, vectorized **Karplus-Strong nylon acoustic guitar**, **Juno-106 BBD stereo chorus pad**, legato **upright bass**, pitched **reverse-piano swells**, and swung pocket groove (`42 Hz - 6.6 kHz` `music_bus`).
   - Preserves unmuffled `3.5 - 16.5 kHz` microswitch crispness on `foley_bus` (`assets/sfx/typing.ogg` synced 1:1 to characters via `build_typing_char_times`, plus `click.ogg` aligned `-5ms` before exact click frames).
   - Masters to **`-14.2 LUFS` / `<= -1.2 dBTP`** with **`warmBody >= 72%`** and **`harshAir <= 6.5%`**.
5. **Automated Zero-Pop 60fps QA (`motion_qa.py --pacing serene | kinetic`):**
   - Constant `<CinemaPostGrade dark={false} />` eliminates 1-frame vignette pops (`POPS []`).
   - Verifies specs, integrated LUFS, silence checks, dead/blown/frozen frames, 10fps pacing fluency (`calm_fluid >= 70%`), and mandatory visual inspection across `2fps` overviews and dense `10fps` transition strips.

---

## Production Pipeline

```mermaid
flowchart LR
    A["1. Brand & Palette Lock\n(Zero-Cliche & Fresh Key)"] --> B["2. Storyboard & Stills Gate\n(render-stills.mjs)"]
    B --> C["3. Remotion 60fps Scene\n(Pure 2D + Interactive UI)"]
    C --> D["4. Organic Score & Foley\n(studio_synth.py -14.2 LUFS)"]
    D --> E["5. 60fps Export & Zero-Pop QA\n(motion_qa.py --pacing serene)"]
```

---

## Installation

### Option 1: Install via `skills` CLI

```bash
npx skills add JosuaZxz/motion-graphic-skill
```

### Option 2: Direct Clone into `.agents/skills/`

```bash
git clone https://github.com/JosuaZxz/motion-graphic-skill.git
cp -r motion-graphic-skill/skills/motion-graphic-skill .agents/skills/
```

---

## Quickstart (Starter Template)

```bash
# 1. Copy the runnable starter into a brand-new project folder
cp -r skills/motion-graphic-skill/assets/starter ./my-motion-film
cd ./my-motion-film
npm install

# 2. Synthesize & master -14.2 LUFS organic score + split-bus CC0 foley
python scripts/make_audio.py

# 3. Typecheck & inspect composited keyframe/transition stills BEFORE full render
npx tsc --noEmit
node scripts/render-stills.mjs --comp MainWide --scale 0.50 --out out/stills 36 144 255 456 744 1029 1320

# 4. Export native 1920x1080 @ 60fps MP4 with audio & run automated QA
node scripts/render-video.mjs --comp MainWide --shutter-samples 1 --concurrency 6 --out out/video_final.mp4 --audio public/audio/mix.wav
python scripts/motion_qa.py out/video_final.mp4 out/qa --pacing serene
```

---

## Repository Structure

```text
motion-graphic-skill/
├── docs/
│   ├── showcase.png                              # 1920x1320 2x2 16:9 showcase from verified 60fps films
│   ├── claude_webchat_preview.webp               # Auto-playing animated preview (960x540) rendered in README
│   └── claude_webchat_preview.mp4                # 1920x1080 @ 60fps preview MP4 with real CC0 foley (-14.2 LUFS)
├── skills/
│   └── motion-graphic-skill/
│       ├── SKILL.md                              # Engine v12.0 core skill rules & 3-stage pipeline
│       ├── references/
│       │   ├── anti-slop-vfx-rules.md            # Borderless elevation, cursor/UI & optical separation rules
│       │   ├── archetypes-and-palettes.md        # OKLCH palette matrix & typography pairings
│       │   ├── audio-voice-matrix.md             # Split-bus audio & narration dynamics
│       │   ├── creative-styles-catalog.md        # Multi-discipline commercial styles router
│       │   ├── fx-simulations-and-audio-punch.md # Organic synthesis & -14.2 LUFS mastering rules
│       │   ├── hybrid-footage-and-collage.md     # Editorial cutout & collage compositing
│       │   ├── motion-recipes.md                 # VfxCompositor, LaunchMotionKit & camera recipes
│       │   ├── storyboard-and-brand-workflow.md  # Stills approval gate & dense 10fps strip audit
│       │   ├── studio-motion-craft.md            # v12.0 Zero-cliche staging & shared-anchor craft
│       │   └── 3d-engine-pipeline.md             # Optional Blender 5.2 pipeline (when bespoke assets exist)
│       ├── scripts/                              # motion_qa.py, render-video.mjs, render-stills.mjs, detect_beats.py
│       └── assets/
│           └── starter/                          # Complete runnable Remotion 4 (60fps) + CC0 SFX + DSP starter
└── LICENSE                                       # MIT License (JosuaZxz)
```

---

## License

Released under the [MIT License](./LICENSE) by [JosuaZxz](https://github.com/JosuaZxz).
