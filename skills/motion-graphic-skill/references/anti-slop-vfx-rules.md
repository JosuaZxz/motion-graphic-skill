# Anti-Slop VFX Composition Architecture

Pro After Effects / VFX motion graphics **never** trap a 3D object in one empty zone beside floating text. Every shot uses the same camera, optical light space, depth-of-field rack focus, and match-cut motion physics.

## 1. Banned Slop Matrix

| Code | What Looks Like Cheap AI Template Slop | Mandatory VFX Replacement |
|---|---|---|
| **M-S1** | Split layout: isolated 3D object on one side/half + plain `HeroTitle` text column beside or above it with zero optical interaction. | Place 3D mesh, frosted glass planes, and extruded or masked display type inside ONE shared Z-axis space so they cast shadows, reflect glares, blur with focal pull, or physically overlap one another. |
| **S-C1** | Generic centered text block slammed over a soft mesh/gradient background. | Anchor off-center display type with spatial intent alongside layered Z-planes (`DepthPlane`) and motivated softbox / rim light fallout. |
| **S-C2** | Decorative fake status text in frame corners (`v1.0`, `01/05`, `REC`, fake coordinates/timecodes). | Remove corner HUD filler completely. Numeric telemetry belongs strictly inside an in-world tilted hardware panel (`OpticalGlassPanel`) if the concept calls for UI. |
| **S-C3** | Wrapped rounded card borders isolating the whole frame inside the video canvas. | Full-bleed viewport stages (`AbsoluteFill`). Glass panels float cleanly inside dark or paper 3D space with depth blur and cast shadows. |
| **S-C4** | Symmetrical dead-center static layouts repeating every shot. | Alternate foreground-near / midground-hero / deep-background Z planes across shots (`rotY`, skewed architectural slices, variable sans + serif contrast). |
| **S-C5** | Clearing the entire screen cleanly between points like PowerPoint slides. | **Transform, don't clear:** Zoom into an object, tilt a glass frame into a 3D card stack, dive through a 3D portal, or punch a foreground pill across the lens to flip polarity into the next shot. |
| **B-S6** | Repeating `01 · EYEBROW + Centered Headline + Card Below` on multiple beats, holding static UI `>3.5s`, or wrapping `<AtmosphericCanvas>` inside a `0x0` `<DepthPlane>`. | **Zero Slide Repetition:** Rotate full-bleed `16:9` (`MainWide`) split layouts (`layout="split"`, `RadialConceptOrbit`, `KineticTypeSweep`, Blender 64-piece `build_radial_burst_cloud`, `build_hero_sculpture_turntable`, `InteractiveNodeCanvas` with sidebar, `DeviceShowcaseStage`, `BentoCapabilityWall`, `InfinitePortalTunnel`). Render `<AtmosphericCanvas>` behind `<RackFocusStage>`, never inside `<DepthPlane>`. Remove `01 ·` numbering completely. |
| **U-S7** | AI-vibe UI chrome: exposed `1px solid` outlines around every card, widget, pill, and nested box; background graph-paper grids; dark `#6E7BF2` blue-purple neon glows; `MODULE //` monospace filler copy; and fake CSS rectangle bar charts. | **Borderless Agency Elevation:** Separate surfaces strictly by tonal luminance steps (`#F4F2EE` stone -> `#FFFFFF` sheet -> `#F6F4EF` inset) and 3-tier physical shadows (`SHADOW_ELEVATED`, `SHADOW_FLOATING`), with `border: none`, concentric radii (`inner = outer - gap`), bespoke editorial artwork/3D media (`public/media/`), natural human copy, and crisp macro camera push framing. |
| **U-S8** | Ghost clicks on bare photographs or static body copy with zero visible button/slider/control; cursors sitting parked motionless over empty space after clicking; lonely CTA buttons detached from real app chrome; and static end-logo holds `> 2.8s`. | **Interaction Legibility & Cohesive App Chrome:** Every mouse click or drag MUST land on an unmistakable clickable UI control (labeled horizontal slider track with `straight: true`, segmented toggle, `[ Create ]` / `[ Confirm ]` button, or real app toolbar `[ Share ] [ Publish ]`) with immediate live feedback on the shared canvas. Fade pointers cleanly via `exitAt` after interaction and cap final logo holds at `<= 2.7s`. |

## 2. The Four Integrated Composition Modes

Every reel or product film uses a deliberate mix of these four After Effects-proven spatial modes from `VfxCompositor.tsx` and `blender_vfx_lib.py`:

### Mode 1: In-Engine Unified 3D World (Blender 5.2 / R3F)
- Extruded beveled 3D typography (`vfx.make_3d_text`) sits at `y = +1.05` directly behind a hollow machined bezel + frosted acrylic window (`y = -0.35`) over a reflective studio sweep floor (`z = -1.05`).
- Camera `dof.focus_object` racks smoothly from front hardware bezel to backlit typography so both inhabit the exact same physical lights, floor reflections, softbox speculars, and Blender 5.2 `Fog Glow` + `Streaks` bloom.

### Mode 2: Multi-Plane Z-Tunnel & Rack Focus (`RackFocusStage` + `DepthPlane`)
- Build scenes across real depth coordinates (`z = -520` blueprint/backdrop, `z = -110` giant kinetic type, `z = +130` angled `OpticalGlassPanel`, `z = +520` soft blurred lens foreground element).
- Animate `focalZ` inside `Camera3DKey[]` so foreground panels blur out smoothly as the camera pushes into sharp display type, then refocus cleanly forward during match cuts.

### Mode 3: Depth-Sandwiched Typography & Optical Glass
- Giant typographic statements (`SYNE_FONT` + `SERIF_ITALIC_FONT` or `FRAUNCES_ITALIC_FONT`) intentionally sit **partially occluded behind** translucent frosted panels (`OpticalGlassPanel`) or diagonal matte cutout ribbons.
- Combine `sheenProgress` specular glare sweeps with `VelocityMotionBlur` on sliding tiles so frames look optical, never flat CSS rectangles.

### Mode 4: Camera-Carried Match Cuts & 180-Deg Optical Shutter Blur
- Drive transitions with `logZoom(z0, z1, u)` and `EASE_WHIP` (`cubic-bezier(0.84, 0, 0.16, 1)`) peaks, briefly lighting `CinemaPostGrade` anamorphic streaks only on peak kinetic transitions.
- Render final deliverables with `node scripts/render-video.mjs --shutter-samples 4` so fast Z-pushes and card sweeps blend across sub-frames via true 180-degree optical shutter averaging (`ffmpeg tmix`).

## 3. Optical Separation & Anti-Clutter Rules (R-OS)

Integrated depth (`M-S1`) does **not** mean colliding foreground UI across noisy bright text or translucent ghost crossfades. After Effects / VFX reels keep optical overlap crisp via four separation rules:

1. **No High-Contrast Stem Noise Under Small UI Copy:** Never park giant bright display headlines (`90px+`) directly behind small frosted UI labels (`12-20px` buttons, nav bars, prompt text) at high opacity. If giant type shares depth behind glass, keep it **either** cleanly separated above/below the card edge **or** blurred and dimmed to `<= 0.16-0.25` opacity over a deep matte backdrop.
2. **Dim Deep Parallax Planes (`Bohdan / Kram Focal Isolation`):** Background wireframes, watermarks, or secondary depth layers behind focal typography or UI chrome must stay subtle (`0.10-0.24` opacity) with soft `filter: blur(...)` when the camera focuses on the foreground plane, leaving bright luminance strictly on the active subject.
3. **Opaque Snap Wipes Over Cross-Dissolve Ghosting:** Never overlap two full-scene text compositions across a slow `0.4-0.8s` opacity fade (`ghosting double-exposure`). Swap scenes across `<= 5-6 frames` **behind** a fast solid coral/ink sweep ribbon, an opaque zoom punch (`logZoom` <= `1.25x` inside safe margins so card edges never clip), or an expanding UI card that covers the frame edge-to-edge.
4. **In-Chrome Controls & Zero Duplicate Labels:** Keep CTAs (`Refine theme ->`, `Run`, `Share`) inside the product window footer or cleanly seated below the bezel. Never stick crooked floating badge stickers across card borders or print duplicate filenames/titles above and below the same panel.
5. **Prevent `preserve-3d` Z-Buffer Diagonal Slicing on Tilted Cards:** Whenever a tilted UI panel (`rotY` or `rotX != 0`) floats over a background `<DepthPlane>` or full-bleed `<Img>`, enable `useRealZ` on BOTH layers with explicit depth separation (background plane at `z <= -120` scaled by `1.10x` to match perspective, foreground tilted UI at `z >= +110`) so no rotated card edge swings behind `z = 0` and slices diagonally through the backdrop.
