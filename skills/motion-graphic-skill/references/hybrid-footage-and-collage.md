# Engine B (Hybrid Footage + Code Spec) & Engine D (Vox Paper-Cutout Collage)

Distilled from `Matteo AI (MD5VM5iqhtM)` and `Rourke Level 2 (cDb-wPq0Iyk)`.

---

## 1. Engine B: Hybrid Real/AI Footage + Non-Destructive Code Spec Overlays

Ideal for commercial hardware launches (`HALDEN` camera), macro food/craft reels (`VOLT` chilli corn), and live-action brand films where photorealistic texture matters more than procedural shapes.

### Step 1: Check Media Generation Backend (Higgsfield First, Automatic Local Fallback)
1. Check if `higgsfield` CLI is authenticated:
   ```bash
   higgsfield auth token
   ```
2. **If authenticated (`Higgsfield` available):**
   - Generate every beat as a high-resolution **STILL FIRST** (`nano_banana_2` / `nano_banana_flash` / `gpt_image_2_5`).
   - Pack all stills into an approval filmstrip via `python scripts/make_storyboard_grid.py storyboard.json out/stills_strip.png --mode strip` and wait for user approval **before** spending video credits.
   - Animate approved stills into slow-motion studio clips (`seedance_2_5` or `kling3_0` image-to-video) and save under `public/footage/shot_01.mp4` ...
3. **Automatic Local Fallback (if `Higgsfield` is not logged in or user prefers free local workflow):**
   - Generate hero beat stills using the **`image-generator` subagent** (for photorealistic macro materials, food, lifestyle, or studio scenes) OR **Headless Blender 5.2** (for multi-angle hardware/product CAD motion).
   - Pack approved stills with `make_storyboard_grid.py --mode strip`, then animate approved stills smoothly inside Remotion with calibrated sub-pixel macro zoom/pan, subtle lens drift, depth parallax layers, and crisp hard-cut rhythm!

### Step 2: Non-Destructive Code Overlays on Top of Footage (`HybridOverlays.tsx`)
**Core Rule:** Once footage cuts and timing are approved, build all typography, spec callouts, end cards, and accents purely in Remotion code **on top of `<OffthreadVideo>` / `<Img>` WITHOUT regenerating or retiming any underlying video clips!**

Two proven overlay styles:
1. **Quiet Technical Spec Callouts (`HALDEN` style, e.g. exploded hardware view):**
   - Place only `3-4` callouts total on clearly visible separated parts (`61 MP`, `MG ALLOY`, `50MM F/1.2`, `3.2" TILT`, `IP53`).
   - Use `<NonDestructiveSpecCallout>`: a thin `1px` light-grey vertical leader line draws cleanly over `0.3s` (`strokeDashoffset`), followed by small wide-spaced uppercase light sans-serif text (`letter-spacing: 0.16em`, charcoal grey `#2D3238` on light studio or crisp `#E2E8F0` on dark studio) + a short matching accent underline (`22px` wide, e.g., teal `#14B8A6` matching the rim lighting on the camera).
   - Stagger `0.3s` apart as parts float open, hold steady, and fade cleanly together right before parts reassemble. Keep labels small and quiet so the hero footage remains 90% of visual weight.
2. **High-Impact Stepped Commercial Labels (`VOLT` style, e.g. 9:16 craft/food reel):**
   - Hard cuts synced to slow-motion macro shots (`WHOLE CORN`, `STONE GROUND`, `STEP 6 / DUSTED HOT`, `SNAP`), anchoring heavy condensed display uppercase titles cleanly in the lower/upper negative space without blocking the focal material action, culminating in a bold multi-SKU packshot reveal over a clean graphic sunburst/backdrop.

### Step 3: Dual-Aspect Recomposition (`16:9` + `9:16`)
When delivering both widescreen (`MainWide: 1920x1080`) and vertical (`MainShort: 1080x1920`):
- **NEVER** blindly center-crop a horizontal exploded view or split-screen layout down the middle!
- Either generate/render dedicated vertical compositions (`9:16` stills/Blender camera) OR re-stage the subject vertically with adjusted scale, framing offset, and repositioned leader lines so every part and label sits inside `9:16` safe margins (`top >= 150px`, `side >= 70px`, `bottom >= 210px`).

---

## 2. Engine D: Handmade Paper-Cutout Collage (`Vox`) & Cutout Puppet (`GenHQ`)

Ideal for editorial explainers (`FOLLOW THE SUN / BEIJING TIME / UTC +5:45`) and vibrant illustrated SaaS ads (`GenHQ`).

### Asset Preparation (Real Data + Plain-Ground Cutouts)
- **Illustrations & Archival Photos:** Generate every visual element (globes, mountains, vintage clocks, characters, landmarks) via `image-generator` subagent or `Higgsfield Nano Banana Pro` on a **solid plain background** (*"vintage painted-illustration / halftone-print style on pure solid white/chroma background so it cuts out cleanly"*) -> remove background cleanly in Python (`PIL` / alpha threshold + soft white paper sticker border `4-6px`!).
- **Real Map Geometry:** When showing geography or borders, use genuine simplified GeoJSON/SVG country outlines rather than blobs.

### Tactile Paper-Craft Aesthetics (`Vox` Recipe)
- **Background Surfaces:** Off-white warm paper (`#F5F0E6`) with faint grey drafting grid lines, subtle tactile paper grain, light diagonal paper creases, and faint coffee-stain edge vignette; swap to aged sepia newsprint or dark chalkboard/slate (`#2C2E33`) when a beat pivots mood.
- **Cutout Finishing:** Torn/deckled paper edge masks (`clipPath` / SVG serrated polygon), translucent masking tape strips (`#E8DFC5`, `opacity: 0.78`, rotated `+/- 28deg`) pinning corners, and physical paper drop shadows (`0 8px 18px rgba(15,12,8,0.28)`).
- **Color Discipline:** Muted tactile paper tones (`#F5F0E6`, `#D8CCB8`, `#2B2A29`), with **editorial red (`#C92A2A`)** as the primary focal accent and **highlighter yellow (`#F4D03F`)** used sparingly for key phrase sweeps.

### Signature Motion Rules (`PaperCutout` in `HybridOverlays.tsx`)
1. **12 fps Stop-Motion Cutout Jitter + 30 fps Smooth Camera Drift:**
   - Quantize cutout micro-wobble to `12 fps` (`stepFrame = Math.floor(frame / 2.5)` -> deterministic `+/- 1.5px` XY and `+/- 0.4deg` rotation) so paper elements feel tactile and handmade, while the overarching camera pan/zoom glides silky smooth at `30 fps`!
2. **Hand-Placed Entrances:** Cutouts slide or drop onto the board with a crisp overshoot and quick settle (`rotation` settling by `2-4deg` as if placed by hand).
3. **Editorial Typography & Annotations:**
   - **Stamp-In Headlines:** Quick scale-down hit (`1.18 -> 1.0`) in bold condensed grotesque/slab type.
   - **Highlighter Reveal:** Yellow highlighter bar sweeps left-to-right behind key narration phrases as words appear.
   - **Wobbling Hand-Drawn Red Marker Circles:** Draw SVG oval strokes (`strokeDashoffset`) around critical numbers (e.g., `+5:45`) with a subtle `12 fps` `feTurbulence`/`feDisplacementMap` or 3-variant hand-drawn path cycle so it feels sketched with real marker ink, never a sterile geometric ring.
4. **Physical Paper Transitions:** Replace standard wipes with paper moves: a page tearing in half to reveal the next beat, a fresh taped sheet sliding over the previous sheet, or a smooth optical camera push straight into a cutout map/object.
5. **Puppet Cutout Characters (`GenHQ` Level 2):** Split illustrated characters/props into clean layered PNG cutouts (body, head, arm/telescope, floating UI badges) and animate subtle rotational hinges, parallax depth, and clean word-by-word slide-up captions over bold graphic color blocks.
