<div align="center">

<img src="./docs/showcase.png" alt="motion-graphic-skill Showcase" width="100%" />

# motion-graphic-skill

**Production-Grade `9:16` & `16:9` Commercial Motion Graphics Agent Skill for Remotion 4 + Headless Blender 5.2 EEVEE + Python DSP Foley Mastering**

[![Remotion 4](https://img.shields.io/badge/Remotion-4.0-3754E6?style=flat-square&logo=react&logoColor=white)](https://www.remotion.dev/)
[![Blender 5.2](https://img.shields.io/badge/Blender-5.2_Headless_EEVEE-F27457?style=flat-square&logo=blender&logoColor=white)](https://www.blender.org/)
[![Audio DSP](https://img.shields.io/badge/Audio_DSP--14.8_LUFS_CC0_Foley-171654?style=flat-square)](./skills/motion-graphic-skill/assets/starter/scripts/dsp.py)
[![License: MIT](https://img.shields.io/badge/License-MIT-7FE3D3?style=flat-square)](./LICENSE)

</div>

---

## Overview

`motion-graphic-skill` equips AI coding agents with a complete commercial motion graphics studio pipeline combining **Remotion 4 (`React + TypeScript`)**, **Headless Blender 5.2 (`BLENDER_EEVEE` transparent RGBA 2.5D/3D sequences)**, **OKLCH color restraint (`<= 3 hues/scene`)**, **full-frame multi-band scene transitions (`ClampedBlenderFrame`)**, and **-14.8 LUFS Python DSP + CC0 `.ogg` foley audio mastering**.

### Core Capabilities

1. **OKLCH Editorial Palette System (`<= 3 Hues/Scene`, Zero Default Neon Slop):**
   - Built-in non-neon studio palettes (`coralNavyEditorial`, `mintApricotMinimal`, `daylightStudioGlass`, `editorialPop`, `highEnergyCoralDark`, `draftingStudio`, `obsidianSpotlight`).
   - Exact hex lock between Blender 3D shader ramps (`Standard` color transform, zero Filmic/AgX desaturation wash) and Remotion 2D SVG/HTML layers.
   - Zero persistent top loading bars, zero fake pill badges, and zero unrequested corner mascots.
2. **Smooth Matte & Stylized 2.5D Blender EEVEE Integration (`stylized_blender_lib.py`):**
   - `make_matte_editorial_material()` (soft 3-band agency clay/matte shading without harsh black comic outlines) and `make_cel_material()` (crisp 3-band cel shading + optional inverted-hull ink outlines).
   - Telephoto (`76-115mm`) or Orthographic camera rigs rendering transparent `RGBA` PNG sequences (`public/frames-shaded/0001..0540.png`).
3. **Full-Frame Overlapping Multi-Band Scene Transitions (`ClampedBlenderFrame`):**
   - Each scene wraps its backdrop, `<ClampedBlenderFrame minFrame={a} maxFrame={b} />`, and typography in a dedicated layer so outgoing and incoming 3D props overlap across `0.60-0.66s` (`18-20 frames`) without 1-frame hard cuts.
   - Includes 4 object-motivated transition overlays at `zIndex: 45`:
     - **Concentric Iris Portal** (`Coral #F27457` + `Royal Navy #171654` + `Aqua-Mint #7FE3D3` rings + orbiting geometric beads)
     - **Diagonal Triple-Band Architectural Shutter (`-16 deg`)** (`Cobalt #3754E6` + `Aqua-Mint #7FE3D3` + `Coral #F27457` sash with rotating diamonds)
     - **Multi-Layer Flowing Wave Crest Wipe** (3 sine-modulated wave ribbons + surfing `Marigold #F5A638` orbs)
     - **Marigold & Coral Botanical Sun-Bloom Ring**
4. **Mobile-Speaker Audio Mastering & CC0 Foley Kit (`dsp.py` + `assets/sfx/`):**
   - Bundled **CC0 1.0** `.ogg` foley effects (`whoosh.ogg`, `swoosh_fast.ogg`, `click.ogg`, `pop.ogg`, `tick.ogg`, `typing.ogg`, `ding.ogg`, `riser.ogg`, `impact.ogg`) layered with 4-note stereo marimba transition glissandos (`place_transition_gliss`) and `112-128 BPM` acoustic/studio grooves.
   - Enforces **`-14.0 to -16.0 LUFS`**, True Peak **`<= -1.2 dBTP`**, and **`SPEAKER_PRESENCE (350 Hz - 16 kHz) >= 30%`** via `audit_spectrum()`.
5. **Automated Theme-Aware Visual & Loudness QA (`motion_qa.py`):**
   - Verifies resolution, frame count, EBU R128 loudness, silence gaps, per-shot luma/saturation distribution, dead/blown/frozen frames, and frame-to-frame motion continuity.

---

## Production Pipeline

```mermaid
flowchart LR
    A["1. Brand & Palette Lock\n(OKLCH <= 3 Hues/Scene)"] --> B["2. Storyboard & Stills Gate\n(make_storyboard_grid.py)"]
    B --> C["3. Blender 5.2 EEVEE RGBA\n(build_3d.py + Matte/Cel Ramps)"]
    C --> D["4. Remotion 4 Compositing\n(ClampedBlenderFrame + 4 Wipes)"]
    D --> E["5. DSP Audio & CC0 Foley\n(make_audio.py >= 30% Mid/High)"]
    E --> F["6. Render, Mux & QA\n(render-video.mjs + motion_qa.py)"]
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
# 1. Copy the runnable starter into a new project folder
cp -r skills/motion-graphic-skill/assets/starter ./my-motion-reel
cd ./my-motion-reel
npm install

# 2. Render 5 storyboard preview stills in headless Blender (~1.5s)
blender --python-exit-code 1 -b -P scripts/build_3d.py -- --mode storyboard --samples 16

# 3. Render full 540-frame transparent RGBA 2.5D sequence
blender --python-exit-code 1 -b -P scripts/build_3d.py -- --mode full --samples 16 --start 1 --end 540

# 4. Synthesize & master -14.8 LUFS studio groove + CC0 foley + transition glissandos
python scripts/make_audio.py

# 5. Typecheck & inspect composited Remotion keyframe/transition stills
npx tsc --noEmit
node scripts/render-stills.mjs --comp MainShort --scale 0.75 --out out/stills 32 107 160 221 295 336 388 444 495

# 6. Render 1080x1920 @ 30fps MP4, mux audio, and run automated QA
node scripts/render-video.mjs --comp MainShort --out out/video_raw.mp4 --concurrency 4
ffmpeg -y -i out/video_raw.mp4 -i public/audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest out/final_reel.mp4
python scripts/motion_qa.py out/final_reel.mp4 out/qa out/qa/shots.json --theme light
```

---

## Repository Structure

```text
motion-graphic-skill/
├── docs/
│   └── showcase.png                             # 1600x960 4-card HD 9:16 showcase banner
├── skills/
│   └── motion-graphic-skill/
│       ├── SKILL.md                             # Main 4-stage agent skill workflow
│       ├── references/
│       │   ├── archetypes-and-palettes.md       # OKLCH palette matrix & 9:16 safe bounds
│       │   ├── 3d-engine-pipeline.md            # Blender 5.2 EEVEE matte/cel & Cycles rules
│       │   ├── fx-simulations-and-audio-punch.md# Mantaflow, block waves, CC0 foley & DSP spec
│       │   ├── hybrid-footage-and-collage.md    # Footage overlays & Vox paper-cutout engine
│       │   ├── motion-recipes.md                # ClampedBlenderFrame & 4 full-frame transitions
│       │   └── storyboard-and-brand-workflow.md # Storyboard approval gate & 12 motion laws
│       └── assets/
│           └── starter/                         # Complete runnable Remotion 4 + Blender + DSP starter
└── LICENSE                                      # MIT License (JosuaZxz)
```

---

## License

Released under the [MIT License](./LICENSE) by [JosuaZxz](https://github.com/JosuaZxz).
