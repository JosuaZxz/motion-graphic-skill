<div align="center">

<img src="./docs/showcase.png" alt="motion-graphic-skill v3.0.0 Showcase" width="100%" />

# motion-graphic-skill

**Production-Grade `16:9` & `9:16` Commercial Motion Graphics Agent Skill for Remotion 4 (`60fps`), Pure 2D & Silky 2.5D Planar Camera Craft, Match-Cut Continuity & Custom Audio Mastering**

[![Version](https://img.shields.io/badge/Version-v3.0.0-1F5EFF?style=flat-square)](https://github.com/JosuaZxz/motion-graphic-skill/releases/tag/v3.0.0)
[![Engine](https://img.shields.io/badge/Engine-v15.1_Pure_2D_%26_2.5D-0CA678?style=flat-square)](./skills/motion-graphic-skill/SKILL.md)
[![Remotion 4](https://img.shields.io/badge/Remotion-4.0_Native_60fps-101318?style=flat-square&logo=react&logoColor=white)](https://www.remotion.dev/)
[![Audio Mastering](https://img.shields.io/badge/Audio--14.2_LUFS_Custom_Mix-FF5D2A?style=flat-square)](./skills/motion-graphic-skill/scripts/mix_custom_audio.py)
[![License: MIT](https://img.shields.io/badge/License-MIT-5A6472?style=flat-square)](./LICENSE)

</div>

---

## Live Preview Video (Pure 2D & Silky 2.5D @ 60fps)

<div align="center">

[![motion-graphic-skill v3.0.0 Pure 2D & 2.5D Preview](./docs/kinetic_2d_preview.webp)](./docs/kinetic_2d_preview.mp4)

**[Watch / Download 1920x1080 @ 60fps MP4 with Audio](./docs/kinetic_2d_preview.mp4)** · **[Poster Frame](./docs/preview_poster.jpg)**

*`1920x1080 @ 60fps` (`15.0s`, `900` frames, `12.36 MB`). Pure 2D/2.5D with zero Three.js meshes: daylight alabaster canvas (`#F4F6F5`) with one dark drop flip (`#0B0D11`), masked baseline rises, fake-3D slab extrusion, velocity-banked artboard resizing, optical DoF Z-depth flight, live morphing cubic-bezier lab, and mastered custom groove audio (`I: -14.5 LUFS`, `Peak: -1.7 dBFS`).*

</div>

---

## Overview

`motion-graphic-skill` (**v3.0.0 / Engine v15.1**) equips AI coding agents with a commercial motion graphics studio pipeline built on **Remotion 4 (`React + TypeScript`)** and **Python Audio DSP (`numpy` + `scipy`)**. Distilled from frame-by-frame measurements across acclaimed studio films (`Ordinary Folk`, `Figma Config`, `Ravie & Co.`, `Oddfellows`, `Buck`, `Linear`, `Notion`, `Apple`) and After Effects motion craft principles (`Bricks`, `Ben Marriott`, `Manuel does Motion`, `Emanuele Colombo`, `AI LABS`).

### What's New in v3.0.0 (Engine v15.1)

1. **Pure 2D & Silky 2.5D Planar Camera FIRST (`src/components/Pure2DKit.tsx`):**
   - Promotes pure 2D/2.5D craft as the **default engine** (`WebGLMotionKit.tsx` / Three.js 3D is strictly opt-in ONLY when the user explicitly requests true 3D CGI).
   - `AtelierBackdrop`: bright architectural alabaster canvas (`#F4F6F5`) with gently drifting subtle pastel washes + dot grid, plus one clean matte obsidian polarity flip (`#0B0D11`) on the musical drop and subtle film grain.
   - `Fake3DSlab`: pure 2D thickness extrusion (`6` offset slices + wide ambient & contact shadows + tilt-locked diagonal glass sheen) with zero CSS `border:` card outlines and zero WebGL meshes.
   - `ArcCursor`: crisp vector arrow cursor gliding along quadratic bezier arcs (`bezier2`) with optional collaborator pills and click-press squash.
   - `PosterTileArt`: `6` animated flat geometric vector poster tiles (`color staircase`, `"Aa"`, `arc ribbons`, `play mark`, `audio-reactive dot matrix`, `sliding pill stack`).
2. **Evidence-Backed 2D/2.5D Craft Playbook (`references/2d-and-25d-craft-playbook.md`):**
   - Concrete `10fps` velocity, luminance, and saturation benchmarks across `11` studio films (e.g., `Ordinary Folk: Google Gemini` at `fluid=76.3%`, `luma_med=0.932`, `sat_mean=0.062`; `Figma Config 2025` at `fluid=61.9%`, `luma_med=0.684`; our `kinetic_2d_v2.mp4` flagship benchmark hits `fluid=78.5%`, `static=16.1%`, `active=891/899` (`99.1%`), `luma_med=0.902`, `sat_mean=0.095`).
   - Nested overlapping camera nulls (next move starts before previous finishes), velocity-matched transitions (`cubic-bezier(0.76,0,1,0.28)` out -> `cubic-bezier(0,0.72,0.22,1)` in), selective DoF blur on off-focus Z-depth words, and cursor-driven live layout manipulation.
3. **Custom Real-Music Mixing & Anti-Repetition CC0 SFX (`scripts/mix_custom_audio.py`):**
   - Accepts any user-supplied or runtime-fetched licensed track (`.mp3` / `.wav`; **zero copyrighted `.mp3` tracks are committed in this repo**).
   - Auto kick-drum beat detection (`beats.json`), broadcast clarity EQ, dynamic low-pass intro sweeps, pre-drop vacuum mute pockets, outro reverb throw + key-matched harmonic resolve chord, and unique CC0 `.ogg` micro-SFX (strict repetition audit) mastered to `-14.2 LUFS` / `<= -1.2 dBTP` (with `alimiter` guidance before lossy AAC encode).
4. **Zero-Cliché Commercial Staging & Automated 60fps QA:**
   - Bans spinning dashed background circles, corner HUD chrome (`PrintHeader`, fake timecodes, `01 / ...`), `border:` CSS card outlines, em-dashes, and SaaS slide-deck walls of text.
   - Enforces mandatory stills approval (`render-stills.mjs`) + dense `10fps` bridge strip inspection + `motion_qa.py --pacing showreel | kinetic | serene`.

---

## Production Pipeline

```mermaid
flowchart LR
    A["1. Track Audition & Beat Lock\n(mix_custom_audio.py)"] --> B["2. Storyboard & Stills Gate\n(render-stills.mjs)"]
    B --> C["3. Pure 2D / 2.5D Scenes\n(Pure2DKit.tsx + Nested Nulls)"]
    C --> D["4. 60fps Export + AAC Limiter\n(render-video.mjs + ffmpeg)"]
    D --> E["5. QA & 10fps Bridge Strips\n(motion_qa.py)"]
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

# 2. Mix your licensed/custom music track + subtle CC0 micro-SFX to -14.2 LUFS
python scripts/mix_custom_audio.py \
  --music path/to/your_track.wav \
  --start 0.0 --duration 15.0 \
  --sfx-dir assets/sfx \
  --beats-out public/audio/beats.json \
  --out public/audio/mix.wav

# 3. Typecheck & inspect keyframe/seam stills BEFORE full export
npx tsc --noEmit
node scripts/render-stills.mjs --comp MainWide --scale 0.50 --out out/stills 24 54 156 240 318 424 558 712 828

# 4. Export native 1920x1080 @ 60fps MP4 with audio & run automated QA
node scripts/render-video.mjs --comp MainWide --shutter-samples 1 --concurrency 4 --out out/raw.mp4 --audio public/audio/mix.wav
ffmpeg -y -i out/raw.mp4 -c:v copy -af "alimiter=limit=0.80:attack=2:release=50:level=disabled" -c:a aac -b:a 256k -ar 48000 -movflags +faststart out/video_final.mp4
python scripts/motion_qa.py out/video_final.mp4 out/qa --pacing showreel
```

---

## Repository Structure

```text
motion-graphic-skill/
├── docs/
│   ├── showcase.png                               # 2x2 16:9 showcase from kinetic_2d_v2.mp4
│   ├── preview_poster.jpg                         # 1280x720 poster frame
│   ├── kinetic_2d_preview.webp                    # Auto-playing animated README preview (854x480)
│   └── kinetic_2d_preview.mp4                     # 1920x1080 @ 60fps flagship preview with audio
├── skills/
│   └── motion-graphic-skill/
│       ├── SKILL.md                               # Engine v15.1 core skill rules & 3-stage pipeline
│       ├── references/
│       │   ├── 2d-and-25d-craft-playbook.md       # Measured 11-film benchmarks, nested nulls & DoF guide
│       │   ├── world-class-techniques.md          # Carrier-Object continuity & custom audio policy
│       │   ├── anti-slop-vfx-rules.md             # Borderless elevation, cursor/UI & optical separation
│       │   ├── archetypes-and-palettes.md         # OKLCH palette matrix & typography pairings
│       │   ├── audio-voice-matrix.md              # Split-bus audio & narration dynamics
│       │   ├── creative-styles-catalog.md         # Multi-discipline commercial styles router
│       │   ├── fx-simulations-and-audio-punch.md  # Custom audio mixing & -14.2 LUFS mastering
│       │   ├── hybrid-footage-and-collage.md      # Editorial cutout & collage compositing
│       │   ├── motion-recipes.md                  # Component & camera recipes
│       │   ├── storyboard-and-brand-workflow.md   # Stills approval gate & dense 10fps strip audit
│       │   ├── studio-motion-craft.md             # Zero-cliche staging & shared-anchor craft
│       │   └── 3d-engine-pipeline.md              # Optional Blender pipeline (explicit 3D requests only)
│       ├── scripts/                               # mix_custom_audio.py, motion_qa.py, render-video.mjs, etc.
│       └── assets/
│           └── starter/                           # Runnable Remotion 4 (60fps) + Pure2DKit.tsx + CC0 SFX
│               └── src/components/
│                   ├── Pure2DKit.tsx              # Default pure 2D / silky 2.5D kit (zero Three.js)
│                   ├── WorldClassMotionKit.tsx    # Supporting 2D editorial primitives
│                   └── WebGLMotionKit.tsx         # Opt-in only when user explicitly asks for 3D CGI
└── LICENSE                                        # MIT License (JosuaZxz)
```

---

## License

Released under the [MIT License](./LICENSE) by [JosuaZxz](https://github.com/JosuaZxz).
