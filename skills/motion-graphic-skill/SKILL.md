---
name: motion-graphic-skill
description: Use when creating commercial motion graphics, SaaS/app ads, After Effects-grade 2.5D/3D product films, hybrid AI-footage spec reels, or editorial collage explainers (16:9 or 9:16) with mandatory visual storyboard/stills approval, anti-slop spatial compositing, unified OKLCH color systems, Blender 5.2 / R3F VFX optics, 180-deg optical shutter blur, match-cut continuity, warm studio audio synthesis, and tactile UI choreography.
---

# Motion Graphic Engine v12.0 (Flagship Pure 2D Craft & Borderless Interactive SaaS)

Build commercial motion graphics led by **Agency-Grade Pure 2D Vector Metamorphosis & Tactile Interactive UI Choreography** (Elastic Physics, Liquid Metaball Ink Portals, Exact Vertex-Matched Bezier Morphing, Staggered Column Shutters, Color-Field Tides, and Shared-Anchor Cursor Interaction) at native 60fps in React/Remotion.

**Flagship Interactive SaaS & Zero-Pop Finishing Rules (v12.0):**
- **Shared-Anchor Cursor & Camera Lock:** Mount `<InteractiveCursorLayer>` INSIDE `<StudioCameraRig driftAmp={0}>` and derive BOTH interactive UI target positions and cursor waypoints from identical stage coordinate constants (`SEND_BTN`, `PUBLISH_BTN`, `SLIDER_START`, `ANNUAL_BTN`) so every click stays dead-on through macro pushes (`1.0x -> 2.4x`) with zero wobble.
- **Constant Zero-Pop Finishing (`<CinemaPostGrade dark={false} />`):** Keep `<CinemaPostGrade>` lighting mode constant across the entire film (never hard-toggle `dark` mid-shot, which causes 1-frame luminance pops in `motion_qa.py`).
- **Broadband Real CC0 Foley Bus:** Keep `assets/sfx/typing.ogg` (`place_real_typing` synced 1:1 via `build_typing_char_times`) and `assets/sfx/click.ogg` (`place_real_mouse_click` `-5ms` before exact click) on an unmuffled `42 Hz - 16.5 kHz` `foley_bus` with `-4.0 to -5.5 dB` music pockets.

**Anti-Cheap-3D Rule:** NEVER generate crude procedural Blender primitive 3D renders (`bpy.ops.mesh.primitive_*` spheres, bevel cubes, sticks, or plastic cylinders) in commercial videos. Pure 2D vector craft beats plastic procedural 3D cleanly. Use 3D ONLY if the user explicitly requests 3D AND bespoke art-directed assets/lighting exist.

**Zero-HUD & Zero-Background-Circle Cliché Rule (v11.5):**
- **PERMANENTLY BANNED:** Decorative spinning/concentric dashed circles or rings behind subjects (`<circle strokeDasharray=...>`), top-left / top-right slide-deck HUD corner headers (`01 / SPARK`, corner brand tags, `PrintHeader`), corner registration L-ticks, and repeating one fixed cream+terracotta palette across projects.
- **REQUIRED:** Pure clean negative space (let whitespace breathe like Apple / Ordinary Folk / BUCK), bold full-bleed typographic scale contrast, volume-preserving 2D squash-and-stretch physics (`scaleX * scaleY ~= 1`), per-property independent timing (position, scale, opacity, and rotation never locked rigidly on identical frames), hero-motivated in-place transitions (pill expansion flood, vertical column shutter, silk wave curtain, magnetic emblem convergence), and genuine brand/color diversity.

**No-Slideshow-Panning & In-Place Metamorphosis Rule (v11.0):** NEVER build a commercial out of sequential side-to-side or up-and-down camera slides (`left: 0, 2200, 4400`), and NEVER toggle `filter: hasBlur ? url(#blur) : undefined` on a full-screen container (which causes 1-frame GPU layer-recomposition stuttering in Chromium). Transform scenes **in-place** using continuous physical & geometric mechanics:
1. **Hero Pill/Portal Expansion Flood & Liquid Metaball Reveal**
2. **Exact Vertex-Matched Cubic Bezier Shape Morphing** (`morphClosedBezier` over uniform clockwise N-point loops)
3. **Staggered Vertical Column Shutter & Silk Wave Color-Field Tides**
4. **Origami Bento / Mosaic Convergence & Split-Cover Parting**

**Bespoke Styleframe Visual Density Rule:** Never leave 70% of the canvas awkwardly bare with generic placeholder waves, yet never clutter negative space with fake telemetry circles or corner HUD labels. Visual richness comes strictly from purposeful focal subjects, tactile color-blocks, physical cause-and-effect motion, and living typographic hierarchy that pass the **Standalone Poster Test**.

**Organic Multi-Act Chill Score Rule (`studio_synth.py` v8.0):** For chill/poised brand films, use `render_chill_organic_score` (`80 BPM` 4-act evolving arrangement: solo **felt piano** -> swung pocket + **upright bass** + **Karplus-Strong nylon acoustic guitar** -> **Juno chorus pad** + half-time breakdown + pitched **reverse-piano swell** -> resolved tonic finale). Verify `--pacing serene`, inspect **dense `10fps` visual strips across EVERY transformation** before delivery.

> [!IMPORTANT]
> **Anti-Monoculture, Anti-Clone & New Preview Policy:** Abstract motion craft across genres (Dia, Ordinary Folk, ManvsMachine, BUCK, Oddfellows, Apple, Anthropic *Keep Thinking*), never copy another brand's dots or clone one fixed template. Always scaffold a **100% brand-new project and render a fresh preview MP4**. Never push to GitHub unless explicitly requested.

Before writing scene code, read:
- `[references/creative-styles-catalog.md](references/creative-styles-catalog.md)` (**Mandatory Step 1: 6 Distinct Disciplines & Non-UI Styles Router**)
- `[references/anti-slop-vfx-rules.md](references/anti-slop-vfx-rules.md)` (`B-S6`, `M-S1`, `U-S7`, `U-S8` interaction & optical separation rules)
- `[references/archetypes-and-palettes.md](references/archetypes-and-palettes.md)` (OKLCH palettes, font pairings, paper/charcoal/color-field contrasts)
- `[references/studio-motion-craft.md](references/studio-motion-craft.md)` (Macro camera push, speed graphs, borderless elevation & cursor discipline)
- `[references/motion-recipes.md](references/motion-recipes.md)` (`VfxCompositor.tsx`, `LaunchMotionKit.tsx` camera/motion primitives, 60fps rules)
- `[references/fx-simulations-and-audio-punch.md](references/fx-simulations-and-audio-punch.md)` (Split-bus `studio_synth.py` mastering: `-14.2 LUFS`)
- `[references/storyboard-and-brand-workflow.md](references/storyboard-and-brand-workflow.md)` (Visual stills gate + dense transition strip verification)

---

## Stage 1: Unified Aesthetic World & Narrative Pacing

1. Choose **one cohesive visual universe** + crisp contrast pair:
   - *Tactile Light Studio (`EDITKIT` DNA):* Architectural pale cyclorama (`#ECEDF1`), crisp matte dark UI tools (`#12151C`), real OS cursor choreography, Problem (`Chaos Stack + Red Timecode`) -> Solution (`Live Interactive Panel + Preview`) -> Theme Swatch Morph -> Crisp Offer Lockup.
   - *Liquid Glass OS (`Nava OS` DNA):* Dark obsidian opening (`SoftHorizonOpening` light horizon slit) -> calm frosted glass desktop (`#F4F6FA`), pull-down sliders, `KeycapShortcutRow` (`Super + Space`), `AutoTilingSplitStage` (`48% / 48%`), multi-space carousel, spec tokens, `StudioCaptionFooter`.
   - *Hardware & Macro Craft (`LunariaOS` DNA):* Dramatic studio-lit dark aluminum hardware + `1.6x - 1.9x` macro camera pans across active dock magnification, password entry, sliders, progress bars, and tactile modals.
2. **Timeline Spec (`src/timeline.json`):** Use `"fps": 60`, `24s - 34s`, rotating rhythm between **HIT** (`6-10f`), **BREATHE** (`0.5-1.5s` readable cursor/UI interaction), and **CARRIED WHIP / AUTO-TILE / ZOOM** (`0` ghost opacity crossfades, `0` unmotivated black holds).
3. If using Blender PNG sequences (`blender_vfx_lib.py`), map sequence indices strictly with **`prog(t, start, end, EASE_LINEAR)`** so sequences never double-ease and stall.

---

## Stage 2: Asset Build, Interactive Scene Graph & Studio Audio

1. **Scaffold Clean Project:** Copy `assets/starter/`, install deps (`npm install`), keep new project folder completely isolated from old demos.
2. **Remotion VFX & Launch Compositing:** Drive `<RackFocusStage>` + `<VelocityMotionBlur>` (passing `fullFrame` on viewport containers) + `<LaunchMotionKit>` v4.0 widgets (`SoftHorizonOpening`, `InteractiveCursorLayer`, `KeycapShortcutRow`, `AutoTilingSplitStage`, `StudioCaptionFooter`, `InteractiveNodeCanvas`, `DeviceShowcaseStage`, `BentoCapabilityWall`) + subtle `<CinemaPostGrade>`.
3. **Warm Commercial Audio Mastering:** Build soundtrack + tactile foley using `scripts/studio_synth.py` and `scripts/dsp.py` synced cleanly to `src/timeline.json` events:
   - Verify `warmBody (20-1200 Hz) >= 72%`, `harshAir (4k-16k Hz) <= 6.5%`, `centroid 220-850 Hz`, `dyn_range >= 5.5 dB`, integrated **`-14.2 LUFS` / `-1.2 dBTP`**.
   - Never leave repetitive 8th-note high-frequency bleeps/shakers or brickwall compression. Set `ENABLE_AUDIO = true` (`ENABLE_CAPTIONS = false` unless voiceover mode is active).

---

## Stage 3: Visual Critique Loop, Transition Strips & 60fps Export (Mandatory)

1. Run `npx tsc --noEmit` to verify zero TypeScript errors.
2. Render keyframe contact sheet (`node scripts/render-stills.mjs --comp MainWide --scale 0.50`) and inspect visually via `read_file` to catch clipping, alignment bugs, or low contrast BEFORE full encode.
3. Export native **60fps (`1920x1080`)**:
   `node scripts/render-video.mjs --comp MainWide --shutter-samples 1 --concurrency 6 --out out/video_final.mp4 --audio public/audio/mix.wav`
4. Run `python scripts/motion_qa.py out/video_final.mp4 out/qa`, extract overview + **dense `10fps` visual strips across EVERY transition (`t_trans - 0.5s` to `t_trans + 0.7s`)** + **audio spectrogram**, inspect all via `read_file`, and delete temp build dirs before delivery.
