# Unified 3D Pipeline (Blender 5.2 & R3F)

3D assets fail when rendered like floating toy stickers pasted beside HTML text. In both Blender and React Three Fiber (`@remotion/three`), 3D hardware and typography MUST share the same optical space, reflections, depth of field, and studio lighting.

## 1. Blender 5.2 VFX Pipeline (`scripts/blender_vfx_lib.py` & `scripts/build_3d.py`)

Blender 5.2 replaces legacy `scene.use_nodes` with `scene.compositing_node_group`. Always use `scripts/blender_vfx_lib.py` rather than hand-rolling boilerplate:

- **`configure_vfx_eevee(scene, width, height, fps, samples, transparent=False, shutter=0.5)`:** Sets `BLENDER_EEVEE`, `AgX` (`AgX - Medium High Contrast`), raytracing/shadows, and true 180-deg EEVEE motion blur.
- **`setup_vfx_compositor_52(scene, fog_strength=0.36, streak_strength=0.16)`:** Attaches a Blender 5.2 `CompositorNodeTree` chaining `CompositorNodeRLayers` -> `CompositorNodeGlare` (`Fog Glow`) -> `CompositorNodeGlare` (`Streaks`) -> `NodeGroupOutput`.
- **`make_hollow_bezel_frame(...)`:** Builds an actual 4-bar chamfered perimeter bezel in `bmesh` (never place a solid metal slab behind frosted glass or it blocks background objects/typography).
- **`make_frosted_glass_material(...)`:** Configures Principled BSDF frosted acrylic (`Transmission Weight = 0.92`, clearcoat highlight, and `mat.use_raytrace_refraction = True`) so 3D elements behind the glass refract authentically.
- **`make_3d_text(...)` + `setup_cinema_camera(...)`:** Spawns extruded beveled 3D text behind the glass card and racks camera DOF (`dof.focus_object`) from the front titanium edge back to the illuminated 3D type and across reflective dark studio floor (`make_studio_floor`).

### Mandatory Preview Before Sequence Bake
Never wait 5 minutes on a 180-frame render with broken camera framing. Always run a fast 4-frame test first and inspect every image via `read_file`:

```bash
blender --python-exit-code 1 -b -P scripts/build_3d.py -- --mode preview --samples 16 --out-dir out/blender-preview
```

Verify nothing is clipped off the 9:16 horizontal edges and refracted text behind glass reads clearly before running `--mode full`.

## 2. React Three Fiber Full-Bleed Stage (`src/components/Scene3DPrimitives.tsx`)

When combining interactive Three.js meshes with Remotion UI layers:
1. Mount `<ThreeCanvas width={width} height={height} style={{ width: "100%", height: "100%" }}>` as a **full-bleed spatial environment**, NEVER boxed inside a narrow HTML column.
2. Put `<CameraRig3D waypoints={[...]} />` inside `<ThreeCanvas>`: it reads `useTimelineSec()` so R3F camera orbits synchronize seamlessly with `--shutter-samples` optical motion blur.
3. Layer `<OpticalGlassPanel>` and `<DepthPlane>` directly in front of `<ThreeCanvas>` so translucent CSS frosted glass blurs and catches specular glints right off the orbiting 3D meshes behind it.
