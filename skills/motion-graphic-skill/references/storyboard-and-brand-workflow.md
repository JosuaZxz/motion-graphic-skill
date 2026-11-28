# Visual Storyboard, Palette Gate & Anti-Slop Critique Workflow

Every commercial motion deliverable runs through a visual verification loop before final export. Never deliver unseen frames.

## Stage A: Brief, Commercial Story Arc & Camera Null Lock

Before touching scene code:
1. Pick ONE archetype palette from `[references/archetypes-and-palettes.md](archetypes-and-palettes.md)` (e.g. `obsidianSpotlight` for dark hardware/VFX optical depth, flips cleanly to `editorialPop` or `daylightStudioGlass` for match-cut contrast).
2. Size duration and visual beat density to modern SaaS launch standards:
   - **High-Density Widescreen Launch Film (`16:9` `MainWide`, Default):** Map **10 to 13 distinct non-repeating visual beats across `28s - 34s` (`1.5s - 3.0s` avg)** in `src/timeline.json` (`"aspect": "16:9"`, `totalFrames`, `fps`, `duration`, `shots`, `events`). Rotate composition grammar across every beat: orbital icon cloud + dense 64-object Blender Z-burst -> `TextToUiMorph` (`wide`) -> `RadialConceptOrbit` + frosted picker -> Blender 360-deg studio hero sculpture (`split`) -> `KineticTypeSweep` + Blender horizon portal -> full-canvas `InteractiveNodeCanvas` (`wide` + assistant sidebar + marquee drag) -> rapid Apple `layout="split"` `DeviceShowcaseStage` cuts -> `BentoCapabilityWall` (`wide` `4x2`) -> `InfinitePortalTunnel`.
   - **No Template Eyebrow+Card Slides (`B-S6`):** Never stack `UPPERCASE MONO EYEBROW + Centered Headline + Centered Card Below` across multiple beats, and never repeat themes from earlier demos. Always render `<AtmosphericCanvas>` outside `<RackFocusStage>` (never inside a `0x0` `<DepthPlane>`).
3. **Camera Variety & Continuity:** Always pass `--comp MainWide` unless vertical `9:16` (`MainShort`) was specifically requested, and rotate `CameraNullMove[]` rigs across beats (macro-to-wide pullback, split orbital pan, `quartIn -> expoOut` match cut, slanted 3D rack glide, portal dive, exponential Z-tunnel).

## Stage B: Stills & Contact-Sheet Visual Gate

Render stills directly via Remotion before rendering full motion video:

```bash
npx tsc --noEmit
node scripts/render-stills.mjs --out out/stills 10 60 115 165 235 320
python scripts/make_storyboard_grid.py storyboard.json out/storyboard_grid.png --mode grid
```

Open every rendered still (or storyboard sheet) with `read_file` and score honestly against `[references/anti-slop-vfx-rules.md](anti-slop-vfx-rules.md)`:
1. **`M-S1` Spatial Integration:** Do typography, glass planes, and 3D lighting physically overlap or interact in Z? Reject any shot where a lonely 3D box sits in one half and plain stacked headlines sit beside it.
2. **`S-C2` Clean Chrome:** Zero decorative fake badges (`v1.0`, `01/05`, `REC`, fake corner telemetry) or arbitrary rounded border frames (`S-C3`) framing the outer viewport.
3. **`S-C4` Typography & Hierarchy:** Clean safe-margin clearance, asymmetrical intentional staging, paired geometric sans + editorial serif italic contrast, high readability over translucent surfaces.
4. **Refract / Specular Optics:** Do glass surfaces catch crisp specular top-left rim highlights, subtle glare sweeps, and rack-focus blur contrast?

## Stage C: Optical Shutter Export & Motion QA

Render at cinema shutter quality and run programmatic QA checks:

```bash
node scripts/render-video.mjs --comp MainWide --shutter-samples 3 --out out/video_final.mp4 --audio public/audio/mix.wav
python scripts/motion_qa.py out/video_final.mp4 out/qa
```

Verify `MainWide` (`1920x1080` widescreen primary) cleanly clears `120px` side and `80px` vertical margins (and `MainShort` `1080x1920` when multi-format delivery is requested), and delete temporary scratch folders (`out/stills`, `_subframes_*`, `out/qa`, `out/blender_preview`) before handoff.
