---
name: motion-graphic-skill
description: Use when creating commercial motion graphics, SaaS/app ads, stylized 2.5D/3D product films, hybrid AI-footage spec reels, or editorial collage explainers (16:9 or 9:16) with mandatory visual storyboard/stills approval, unified OKLCH color systems, stylized cel/studio Blender 3D integration, object-carried transitions, and real CC0/synthesized sound mastering.
---

# Motion Graphic Skill

Produce studio-grade `16:9` (`1920x1080`) or `9:16` (`1080x1920`) commercial motion graphics built around unified OKLCH color restraint (`<= 3 hues/scene`), seamless 2D/2.5D/3D integration, mandatory visual approval gates, object-carried transitions, and measured `-14 to -16 LUFS` mobile-speaker audio punch.

Always scaffold new projects from [assets/starter](./assets/starter) rather than rewriting easing curves, OKLCH color helpers, stylized Blender shaders, CC0 SFX kits, or render harnesses from scratch.

## Bundled Resources
- [assets/starter](./assets/starter): Runnable Remotion 4 + Blender sequence + hybrid overlay + Python DSP starter (`Root.tsx`, `HybridOverlays.tsx`, `MotionPrimitives.tsx`, `Scene3DPrimitives.tsx`, `stylized_blender_lib.py`, `assets/sfx/` CC0 `.ogg` kit, `make_storyboard_grid.py`, `gen_voice.py`, `detect_beats.py`, `make_audio.py`, `motion_qa.py`).
- [references/storyboard-and-brand-workflow.md](./references/storyboard-and-brand-workflow.md): Brand ingredients folder standard, 1-page Brand Sheet format, Visual Numbered Storyboard Grid + Shape Check, Stills-First approval gate, and the 12 core commercial motion rules.
- [references/archetypes-and-palettes.md](./references/archetypes-and-palettes.md): OKLCH `1 primary + 1 accent + 2-3 hue-tinted neutrals` color discipline (`editorialPop`, `daylightStudioGlass`, `highEnergyCoralDark`, `draftingStudio`, `obsidianSpotlight`), 3D-to-2D hex lock, and `9:16` `900x1400` safe bounds.
- [references/3d-engine-pipeline.md](./references/3d-engine-pipeline.md): Primary **Engine A2 (`blender-stylized-25d`: EEVEE + `Standard` transform + 3-band Cel/Matte shaders + Solidify ink outlines + RGBA PNG)**, **Engine A3 (`studio-glass-25d` on bright `#F5F6F8` cyclorama)**, **Engine A1 (`photoreal-hardware` Cycles OPTIX)**, and lightweight `@remotion/three` rules.
- [references/fx-simulations-and-audio-punch.md](./references/fx-simulations-and-audio-punch.md): Stylized cel/matte Mantaflow `FLUID` splashes, height-ramped 3D block waves, 3D swirl ribbons, `HIT -> Hold -> Object-Carried Wipe` pacing, CC0 `.ogg` foley integration (`assets/sfx/`), and mandatory `>= 30%` `350-16kHz` speaker presence audit.
- [references/hybrid-footage-and-collage.md](./references/hybrid-footage-and-collage.md): **Engine B** (`Higgsfield` CLI / local fallback `Stills First` + non-destructive Remotion code overlays + dual-aspect recomposition) and **Engine D** (Vox paper-cutout collage, 12 fps cutout wobble over 30 fps camera drift, highlighter sweeps, and puppet cutouts).
- [references/motion-recipes.md](./references/motion-recipes.md): Object-carried `ObjectFloodWipe`, `EditorialCard`, `HalftoneGridAccent`, physical shape-to-shape morphing, `KineticLiquidWipe`, `RadialSwirlBurst`, `SpringWordBlurReveal`, `PromptTypingCard`, and `Resolve -> Hold -> Reflect` cadence.

## Mandatory 4-Stage Production Workflow

### Stage 1: Brand Folder, Palette Lock & Production Engine Routing
1. Populate `public/assets/` before designing (`logo.png`/`svg`, real UI screenshots `ui/*.png`, product reference `product_ref.*`, optional `brand-sheet.md` or custom `sfx/`).
2. Lock ONE OKLCH palette archetype (`archetypes-and-palettes.md`) with strict **`<= 3` hues per scene** (`1 primary + 1 accent + hue-tinted neutrals`) and ONE concept-native motion language:
   - **Clean Editorial Explainers & Brand Stories -> `coralNavyEditorial` (`#F4F2ED` ivory, `#171654` navy, `#F27457` coral, `#DDE5F7` periwinkle) or `mintApricotMinimal`** paired with **Engine A2 (`stylized-25d` smooth matte shading via `make_matte_editorial_material`, ZERO heavy neon, ZERO generic top loading bar!)**.
   - **Clean App / Frosted UI Showcases (`DiH9Pek312c` style) -> `daylightStudioGlass`** (`#F5F6F8` bright studio canvas, `#0A84FF` cobalt, clean embedded glass panes) paired with **Engine A3** or **Engine C**.
   - **High-Contrast Kinetic Launches -> `editorialPop` or `highEnergyCoralDark`** (`#0B121F` midnight navy-ink, `#F5EFE6` cream, `#FF5A1F` coral height ramps; never cyber-neon rainbow clutter!).
   - **Photoreal Hardware Products (buds/cameras) -> `obsidianSpotlight` + Engine A1 (`photoreal-hardware` Cycles OPTIX)** paired exclusively with restrained hairline callouts (`NonDestructiveSpecCallout`).
   - **Real/AI Footage Ads -> Engine B (`hybrid-footage`)**; **Paper Collage / Puppet Stories -> Engine D (`vox-collage`)**.
3. Keep `CornerMascot`, persistent top loading/progress bars, generic `01 //` eyebrow pills, and glowing halo arcs **disabled by default**. Build bespoke visuals uniquely tied to the concept of the script!

### Stage 2: Mandatory Visual Approval Gate (STOP Before Full Render)
1. **For Engines A1/A2/A3, C, and D:** Draft a numbered storyboard (`1..N`) specifying timestamps, palette per shot, shot action, and exact **Object-Carried / Physical Transition** (`"How Shot N becomes Shot N+1"`), render preview stills (plus a side-by-side **Shape Check** verifying 3D-to-2D style harmony and exact hex lock), compile via `python scripts/make_storyboard_grid.py storyboard.json out/storyboard_grid.png`, and get user approval before full sequence rendering.
2. **For Engine B (`Stills First`):** Generate hero beat stills first, assemble `--mode strip`, and get approval before animating clips.

### Stage 3: Build Visuals First (`<= 3 Hues/Scene`, Full-Frame Scene Transitions & Restraint)
1. **Unified 2D + 3D Surface Language & Clamped 3D Overlap (`ClampedBlenderFrame`):** For `Engine A2`, render Blender objects/liquids in `BLENDER_EEVEE` (`Standard` color transform, `film_transparent = True`, 3-band Cel/Matte shaders, telephoto/ortho camera) as `RGBA` PNGs. Never mount a single global unclamped 3D sequence that hard-cuts in 1 frame while a flat background wipe happens behind it. Instead, give each scene its own `<ClampedBlenderFrame minFrame={a} maxFrame={b} />` inside that scene's container so outgoing and incoming 3D props overlap across `0.60-0.66s` (`18-20 frames`), scale/glide/tilt physically with the transition, and are bridged by a full-frame multi-band editorial transition overlay at `zIndex: 45` (`Concentric Iris Portal`, `Diagonal Triple-Band Architectural Shutter`, `Multi-Layer Flowing Wave Crest`, or `Botanical Sun-Bloom Portal`).
2. **Restraint & Rhythm:** Move something within frames `0-15`. Alternate crisp `HIT` frames with calm `>= 0.3s` readability holds (`Resolve -> Beat of Stillness -> Reflect`), obeyed by one camera intent per shot (`push` OR `pan` OR `pull-back`), `1/3` distance breaks, and clear `9:16` safe margins (`top >= 150px`, `side >= 72px`, `bottom >= 260px`). Never put em dashes (`U+2014`) in copy.
3. Run `npx tsc --noEmit` and visually inspect key stills (including transition midpoint frames!) via `node scripts/render-stills.mjs --comp <MainShort|MainWide> --scale 0.75 --out out/stills <frames...>` before full encode.

### Stage 4: Sound Design Last, CC0 Foley + Transition Sweeps + Speaker Audit, Render & QA
1. **Visuals First, Sound Last:** Lock cut/landing frames first, then trigger CC0 foley SFX (`assets/sfx/` or custom kit) `2-3 frames` *before* visual impacts alongside harmonic rhythmic stems (`112-128 BPM`), stereo transition glissandos (`place_transition_gliss` + `whoosh`/`swoosh_fast`/`pop` across every scene handoff), and optional duration-locked Fish Audio `s2-pro` VO.
2. **Speaker Presence Audit (`dsp.py`):** Run `python scripts/make_audio.py` -> `public/audio/mix.wav` (`48 kHz`, `-14.0 LUFS` to `-16.0 LUFS`, True Peak `<= -1.2 dBTP`) and enforce **`SPEAKER_PRESENCE (350 Hz - 16 kHz) >= 30%`**.
3. Render video (`node scripts/render-video.mjs`), mux with `ffmpeg`, audit final MP4 via `python scripts/motion_qa.py`, inspect extracted MP4 frames directly, and clean temp caches before handoff.
