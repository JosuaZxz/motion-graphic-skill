# Visual Archetypes, OKLCH Color Discipline & Typography Spec

Every professional motion graphic obeys two strict rules (`iart-ai/color-motion` & `Barty-Bart/explainer-high-energy`):
1. **Max 3 Hues Per Scene (`1 primary + 1 accent + 2-3 hue-tinted neutrals`):** Depth comes from lightness and chroma steps in the same family, never random rainbow colors. Never pair muddy pure black/grey next to saturated UI; tint neutrals subtly toward the primary/ink family (`C = 0.005-0.02`).
2. **OKLCH Interpolation (`mixOklchHex` / CSS `in oklch`):** Never interpolate gradients or color washes in raw sRGB (blue -> orange crosses muddy grey/brown). When brightening accents on dark backgrounds, use **high lightness (`L 0.70-0.85`) and moderate chroma (`C 0.12-0.18`)** rather than 100% vibrating neon.

---

## 1. Curated Studio & Editorial Palettes (`ARCHETYPES` in `src/lib/motion.ts`)

| Archetype ID | Ground Hex | Color Flip | Surface / Card | Primary Ink | Muted Ink | Hero Accent | Mood & Best Use Case |
|---|---|---|---|---|---|---|---|
| `coralNavyEditorial` | `#F4F2ED` | `#171654` | `#FFFFFF` | `#171654` | `#5B618A` | `#F27457` (`#DDE5F7` soft tint) | **Default Non-Neon Editorial Studio.** Soft ivory paper, deep royal navy ink, warm coral terracotta, and dusty botanical periwinkle |
| `mintApricotMinimal` | `#F6F2EC` | `#1B1B1F` | `#FFFFFF` | `#1B1B1F` | `#64646D` | `#F5A638` (`#7FE3D3` pastel mint) | **Clean Minimal Geometric.** Playful cel/matte scenes pairing warm alabaster with apricot marigold and soft aqua mint |
| `daylightStudioGlass` | `#F5F6F8` | `#E8F0FE` | `rgba(255,255,255,0.88)` | `#111114` | `#6B7280` | `#0A84FF` | **Bright 3D Glass UI (`DiH9Pek312c` / `explainer-default`).** Airy off-white studio cyclorama, pastel micro-bokeh, frosted UI planes |
| `editorialPop` | `#EDEBE4` | `#3F48FF` / `#FF4F1A` | `#FFFFFF` | `#0B0B10` | `#565564` | `#FF4F1A` | High-contrast poster mode (`#EDEBE4`, bold indigo, vermilion) for punchy graphic launches only |
| `highEnergyCoralDark` | `#0B121F` | `#FF5A1F` | `#161E2E` | `#F5EFE6` | `#8F9BB0` | `#FF5A1F` | Dark editorial hype (`explainer-high-energy`). Midnight navy-ink, matte cream-to-coral 3D height ramps, zero neon glow soup |
| `draftingStudio` | `#E9E7E2` / `#D3CCBD` | `#272018` | `#FFFFFF` / `#F5F2EC` | `#181615` | `#5E5852` | `#C9674F` | Tactile paper/collage explainers, horizontal whip-pans, highlighter sweeps, and cursor UI morphs |
| `obsidianSpotlight` | `#090D16` | `#1F21CC` | `rgba(248,250,252,0.06)` | `#F8FAFC` | `#94A3B8` | `#4C82FF` | Photoreal hardware commercial mode (`Engine A1`) paired strictly with restrained overhead spotlight and hairline callouts |

---

## 2. Stylized 3D-to-2D Unification Rules
To stop 3D models from looking like isolated dark CGI stickers pasted behind flat 2D text:
1. **Shared Palette Hex Lock (`Standard` Transform):** Set Blender `scene.view_settings.view_transform = "Standard"` and `look = "None"`, feed exact hex swatches via `srgb_hex()` into quantized 3-band Cel/Matte shaders (`Lit Highlight`, `Brand Mid`, `Tinted Shadow`), and export transparent `RGBA` PNG frames (`film_transparent = True`).
2. **Consistent Silhouette & Stroke Grammar:** When using bold vector/illustrated UI (`editorialPop`, `draftingStudio`), apply matching `Solidify` inverted-hull ink contours (`#0B0B10`) or crisp 3-face shading (`top lightest / left mid / right darkest`) to 3D objects, ribbons, and stylized liquid splashes.
3. **Controlled Focal Length:** Shoot stylized 2.5D/3D objects with `Orthographic` or telephoto focal lengths (`95-135mm`) so edges align naturally with 2D Remotion typography.
4. **Bright Studio Integration (`daylightStudioGlass`):** When photoreal glass is desired (`DiH9Pek312c` style), stage inside a **bright `#F5F6F8` cyclorama**, never an empty black `#000` void.

---

## 3. Typography Pairings (`@remotion/google-fonts`)
Keep maximum `2-3` font families per piece:
1. **Bold Geometric Grotesk + Editorial Italic (`editorialPop`, `highEnergyCoralDark`):**
   - Headline Display: Heavy `Inter` (`800`/`900`) or `Syne` (`800`), paired with `Instrument Serif` italic (`400`) on 1-2 human/contrast phrases.
   - Display Size on `1080x1920`: `82px - 112px`, tight tracking `-0.025em`, `lineHeight: 0.98 - 1.04`.
2. **Tactile Print & Collage Stack (`draftingStudio`):**
   - Display Hero: `Fraunces` (`600`/`700`, normal + italic) + `Space Grotesk` (`500`/`700`) + `Space Mono` (`400`/`700`).
3. **Clean Studio UI Sans + Code Mono (`daylightStudioGlass`, `obsidianSpotlight`):**
   - Display & UI: `Inter` (`600`/`800`), telemetry/code labels: `JetBrains Mono` (`500`/`700`, `16-20px`, `letterSpacing: 0.08em`).

---

## 4. Contrast, Restraint & Safe Area Locks
- **WCAG Contrast:** Maintain `>= 4.5:1` for body/labels and `>= 3:1` for large headlines across every background color flip (`Cream <-> Indigo <-> Vermilion`).
- **9:16 Safe Zone (`1080x1920`):** Keep critical hooks, hero subjects, cards, and captions inside center **`900x1400`**:
  - Top clear `>= 150px` (leave top clean; NO persistent progress/loading bars)
  - Sides clear `>= 72px` (leave extra breathing room right edge `>= 100px` for UI rails on heavy card layouts)
  - Bottom clear `>= 260px` (`bottom: 265px+` for synced bottom labels/CTA buttons so TikTok/Shorts/Reels overlays never cover text).
- **No Unsolicited AI Slop (Strictly Banned):**
  - **NEVER** add top loading progress bars or boilerplate `DEV / 2026 / 30FPS` HUD eyebrows.
  - **NEVER** default to dark neon voids, glowing halo arcs behind every object, or recycling generic keycaps/cubes/2x2 stat pills across videos.
  - **NEVER** add fake metrics (`10K+ active`), decorative sparkles, or em dash (`U+2014`) punctuation.
