# Creative Disciplines & Non-UI Motion Styles Catalog (v13.0)

Never repeat the same "UI prompt pill -> slider drag -> macro Publish click" pattern across unrelated projects. Before writing any scene or audio script, intentionally select the **primary creative discipline** (or bold hybrid of 2-3 disciplines) from this catalog:

---

## 1. Kinetic Typography & Graphic Poster Rhythm
- **References:** Apple Creator Studio, Dia Studio, Figma Config, Anthropic *Keep Thinking*.
- **Visual Grammar:** Full-bleed high-contrast color-field flips (`#141413` <-> `#D97757` <-> `#F5F4ED`), word-slam staccato (`6-12 frames`), baseline clip-mask reveals, counter-scrolling type stacks, and bold single-phrase macro punches (`150px-196px`). Zero app chrome, zero cursors.
- **Audio Pairing:** `style="kinetic_percussive"` + `foley_wood_tick`, `foley_paper_snap`, short `mute_ranges` right before statement drops.

## 2. Geometric & Abstract Shape Morphing
- **References:** Ordinary Folk, BUCK, Google Brand Studio motion studies.
- **Visual Grammar:** Multi-ribbon Bezier curves untangling from chaotic knots into harmonic waves, continuous square -> arch -> starburst polygon/path morphs, squash-and-stretch pendulums, radial iris circle wipes.
- **Audio Pairing:** `style="kinetic_percussive"` or `style="studio_minimal"` + `foley_kinetic_pop`, `foley_magnetic_swipe`.

## 3. 3D Tactile Materiality & Sculpture (Opt-In Only)
- **When to Use:** Opt-In Only when the user explicitly requests 3D with bespoke art-directed assets. NEVER generate procedural Blender primitive cubes/spheres/bars.
- **References:** ManvsMachine, Tendril, Nike Air, Apple Hardware films.
- **Visual Grammar:** Studio-lit physical ceramic, terracotta clay, anodized aluminum, travertine stone, or smoked glass sculptures rendered cleanly (`AgX`, directional softbox + contact shadows) inside `<StudioCameraRig>` slow optical dollies paired with depth-sandwiched serif/grotesk typography.
- **Audio Pairing:** `style="studio_minimal"` or `style="kinetic_percussive"` breakdown pockets + `foley_layered_hit`, `foley_magnetic_swipe`.

## 4. Editorial Mixed-Media & Hand-Drawn Print Collage
- **References:** Oddfellows, OpenAI Research Collage, Vox Editorial.
- **Visual Grammar:** Tactile warm paper grain, animated SVG brush underlines/circles/slashes (`strokeDashoffset`), raw architectural photography/3D stills with clean magazine split framing (zero UI outlines), counter-sliding print blocks.
- **Audio Pairing:** `foley_brush_stroke`, `foley_paper_snap`, dry wooden percussion ticks.

## 4B. World-Class Showreel & Procedural Shader-Feel (`WorldClassMotionKit.tsx`)
- **References:** `@ofernandorank` dual showreels, `@calbby.mg` 60fps morph promos, `@rensei.edits` tactile SFX packs, Dia, Ordinary Folk, BUCK.
- **Visual Grammar:** Beat-synced color-field flips with `GhostWatermarkBackdrop` + `ExtrudedElasticWord`, `FlutedHeroFlower` text-as-object openers, `SwissOpArtGrid` (`3x3` live op-art -> poster letter blocks), `HalftoneMorphMatrix` (spherical dome warp), `PointCloud3DMorph` (Terrain -> Sphere -> Torus), `CylindricalTextRibbon` tilted drums, `FrostedGlassFolder` catching orbiting cards, `PixelHalftoneIrisWipe`, and `BezierHandleLockup` / `ChromaticFlashText` block-caret logo reveals.
- **Audio Pairing:** `render_showreel_kinetic_score()` (`116-124 BPM`, `--pacing showreel`) or `render_diegetic_sfx_bed()` (literal playful SFX spotlight).

## 5. Interactive Product & App Choreography (Opt-In Only)
- **References:** That's Framer, Amie 2.0, Linear Releases, Arc Max.
- **When to Use:** ONLY when the user explicitly wants a software interface walkthrough or product demo.
- **Visual Grammar:** Single cohesive tonal app shell without `1px` AI outlines (`U-S7`), labeled real UI controls (`U-S8`, zero ghost clicks on bare photos/text), `straight: true` slider drags, `exitAt` cursor fades, real `typing.ogg` & `click.ogg` on a broadband `foley_bus`.

## 6. Isometric Worlds & Living Infographics
- **References:** Kurzgesagt, IBM Think, Stripe Press.
- **Visual Grammar:** Isometric modular diagrams, living architectural cross-sections, traveling vector signal flows, dedicated heavy-type stat cards with zero badge/chip bloat.
