# 3D Motion Pipeline: Stylized 2.5D Cel/Matte (Primary Motion) & Hardware Cycles

Choose the 3D shading style carefully so 3D elements **belong visually** inside the motion graphic rather than looking like unintegrated CGI pasted behind 2D UI.

---

## 1. Pick the Right 3D Integration Mode

| Engine Mode | Best For | Blender Engine & Color | Visual Grammar |
|---|---|---|---|
| **Engine A2 (`stylized-25d`, Default)** | Concept explainers, SaaS/AI workflows, brand promos, playful/editorial motion graphics | **`BLENDER_EEVEE`** + `view_transform = "Standard"` + `film_transparent = True` (RGBA PNG) | 3-band Cel/Toon shading (`ShaderNodeShaderToRGB -> ColorRamp`), Solidify `#0B0B10` ink outlines (optional), opaque stylized palette materials & height-ramped cube/ribbon/splash waves. Blends 100% with Remotion vector UI! |
| **Engine A3 (`studio-glass-25d`)** | Clean app/phone UI showcases (`DiH9Pek312c` / `twobase.studio`), glass cards in 3D space | **`BLENDER_EEVEE`** or `CYCLES` + **Bright `#F5F6F8` cyclorama** (`Film` opaque or pastel studio) | Clean bright studio lighting, frosted/glassy bezels, UI content embedded directly inside the 3D panels (`No dark void!`). |
| **Engine A1 (`photoreal-hardware`)** | Physical earbuds, cameras, brushed metal/glass product ads (ONLY when photorealism is needed) | **`CYCLES` (`OPTIX` GPU)** + `AgX` + One Motivated Softbox Key + `f/2.0` macro DoF | Realistic machined metal, acoustic mesh, clearcoat polymers, paired strictly with restrained minimal callouts (`NonDestructiveSpecCallout`), never cartoon cards. |

---

## 2. Engine A2 Recipe: Stylized 2.5D / Cel-Shaded Blender 5.2 (`scripts/stylized_blender_lib.py`)

### Installed Local Binary
- Windows path: `"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"`
- Engine identifier verified for Blender 5.2.3 LTS: **`BLENDER_EEVEE`** (supports GPU-fast real-time `ShaderNodeShaderToRGB` toon ramps and renders 540 frames in ~40-60s).

### 5 Mandatory Rules for Seamless 3D + 2D Compositing (`Engine A2`)
1. **Exact Hex Color Fidelity (`Standard`, NOT `AgX`/`Filmic`):**
   - `AgX` and `Filmic` desaturate and darken vibrant editorial swatches (`#FF4F1A`, `#3F48FF`, `#EDEBE4`). For stylized motion graphics, always set:
     ```python
     scene.view_settings.view_transform = "Standard"
     scene.view_settings.look = "None"
     scene.view_settings.exposure = 0.0
     ```
   - Convert CSS hex colors with proper sRGB-to-linear gamma (`((c / 255 + 0.055) / 1.055) ** 2.4`) via `srgb_hex("#FF4F1A")` so rendered PNG pixels match Remotion HTML/SVG backgrounds exactly!
2. **3-Band Quantized Cel Material (`Shader to RGB -> ColorRamp`):**
   - Route `Principled BSDF` (matte `Roughness = 0.82`, `Specular IOR Level = 0.12`) -> `ShaderNodeShaderToRGB` -> `ColorRamp (EASE or CONSTANT with soft 0.05 anti-aliased edge)`:
     - Stop `0.00`: Deep hue-shifted shadow (never muddy `#000` black!)
     - Stop `0.38`: Exact Brand Midtone (`srgb_hex`)
     - Stop `0.78`: Clean lifted Highlight tint (shifted slightly warm/light in OKLCH)
3. **Optional Crisp Ink Contour (`Inverted-Hull Solidify`):**
   - When pairing 3D shapes with bold editorial illustrations (`editorialPop`), add an unlit `#0B0B10` Emission backface material (`use_backface_culling = True` + flipped normals `SolidifyModifier`) cleanly scaled cleanly (`thickness = -0.014..-0.022`, `material_offset = 1`) for razor-sharp ink outlines with zero Freestyle post-pass jitter.
4. **Height-Ramped / Face-Shaded Geometry (`Barty-Bart` & `iart-ai` Iso Rule):**
   - Use **One Crisp Sun Light** (`angle = 2-5 deg`, high key ratio + soft ambient World `strength = 0.28` tinted toward palette cream/indigo) so top surfaces stay brightest, left faces mid, right faces darker cleanly across every prop.
   - Drive repeating geometric grids (cubes, blocks, bars) along Z-height through 3 cohesive OKLCH palette stops (e.g., Burnt Vermilion -> Bright Coral -> Warm Cream).
5. **Telephoto / Orthographic Lenses + RGBA Alpha Export:**
   - Set lens `95mm - 135mm` (or `type = 'ORTHO'`) so 3D blocks align naturally with 2D Remotion UI cards (`PerspectiveCard`) instead of warped wide-angle CGI perspective.
   - Set `scene.render.film_transparent = True`, `file_format = "PNG"`, `color_mode = "RGBA"` so Remotion's dynamic full-canvas `ColorFlood` & vector patterns sit seamlessly behind and in front of 3D elements!

---

## 3. Secondary Photoreal Hardware Rules (`Engine A1`)
When building genuine hardware product ads (earbuds, smartphones, studio cameras):
- Keep `CYCLES` + `OPTIX` GPU denoising, `AgX - Medium High Contrast`, ONE overhead/side area softbox light (`World strength 0.02-0.06`), `camera.data.dof.use_dof = True` (`f/2.0`), and render a **Shape Check** tile (`shape_check.png`) before full sequence batches.
- Pair hardware CGI only with clean editorial typography (`Instrument Serif` / `Inter` + quiet hairline callouts `NonDestructiveSpecCallout`), NEVER floating white cartoonish pills over dark reflective renders.

---

## 4. Lightweight WebGL Path (`@remotion/three` + R3F v9)
When using `<ThreeCanvas>` in Remotion under Windows Chromium ANGLE:
1. Pass `gl={{ preserveDrawingBuffer: true, antialias: true, alpha: true }}` (for transparent integration) and `chromiumOptions: { gl: "angle" }` in `render-*.mjs`.
2. Derive every camera/mesh transform deterministically from `t = useCurrentFrame() / fps` (never `useFrame` delta timers).
3. Use `<EffectComposer multisampling={0}>`, wrap async `.glb` assets in `delayRender()` / `continueRender()`, and obey `9:16` safe frustum bounds (`x in [-1.45 .. +1.45]` at `D = 5.5`, `fov = 42`).
