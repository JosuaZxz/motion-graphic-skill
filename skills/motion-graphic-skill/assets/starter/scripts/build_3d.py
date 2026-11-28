"""Unified Blender 5.2 VFX Stage Example (3D Glass + Diegetic 3D Typography + Rack Focus).

Demonstrates unified in-scene 3D hardware + beveled typography + studio reflections + optical DOF
so 3D meshes and typography inhabit the exact same physical light, shadow, and lens plane.

Usage:
  blender --python-exit-code 1 -b -P scripts/build_3d.py -- --mode preview --samples 16
  blender --python-exit-code 1 -b -P scripts/build_3d.py -- --mode full --samples 24 --start 1 --end 180
"""
import argparse
import math
import pathlib
import sys
import bpy
import bmesh
from mathutils import Vector

THIS_DIR = pathlib.Path(__file__).resolve().parent
if str(THIS_DIR) not in sys.path:
    sys.path.insert(0, str(THIS_DIR))

import blender_vfx_lib as vfx


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--mode", choices=["preview", "full"], default="preview")
    p.add_argument("--samples", type=int, default=16)
    p.add_argument("--start", type=int, default=1)
    p.add_argument("--end", type=int, default=180)
    p.add_argument("--out-dir", default="")
    return p.parse_args(argv)


def ease_snap(u: float) -> float:
    u = max(0.0, min(1.0, u))
    return 1.0 - (1.0 - u) ** 4


def smooth(u: float) -> float:
    u = max(0.0, min(1.0, u))
    return u * u * (3.0 - 2.0 * u)


def make_bevel_slab(name, size, bevel=0.04, mat=None, loc=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=4, profile=0.55, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector(loc)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    if mat:
        obj.data.materials.append(mat)
    return obj


def build_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    vfx.configure_vfx_eevee(scene, width=1080, height=1920, fps=30, samples=16, transparent=False, shutter=0.5)
    vfx.setup_vfx_compositor_52(scene, fog_strength=0.40, streak_strength=0.18, threshold=0.88)
    vfx.add_motivated_studio_lights("#4C82FF")
    vfx.make_studio_floor(hex_str="#060911", roughness=0.26, z=-1.05)

    m_ti = vfx.make_machined_metal_material("TitaniumDark", "#252E42", roughness=0.20, metallic=0.94, coat=0.30)
    m_glass = vfx.make_frosted_glass_material("FrostGlass", "#D6ECFF", roughness=0.07)
    m_glow = vfx.make_emissive_accent_material("CobaltCore", "#5893FF", strength=4.8)
    m_type_white = vfx.make_machined_metal_material("TypePearl", "#F4F7FC", roughness=0.22, metallic=0.12, coat=0.55)
    m_edge_rim = vfx.make_emissive_accent_material("CyanSpecular", "#8ED4FF", strength=2.4)

    # Central translucent frosted glass slab + hollow chamfered perimeter bezel
    glass_frame = make_bevel_slab("HeroGlassFrame", (1.62, 0.055, 2.15), bevel=0.025, mat=m_glass, loc=(0.0, -0.35, 0.15))
    inner_core = make_bevel_slab("CoreRibbon", (1.12, 0.035, 0.055), bevel=0.014, mat=m_glow, loc=(0.0, -0.35, -0.52))
    bezel = vfx.make_hollow_bezel_frame(
        "TitaniumBezel", outer_w=1.74, outer_h=2.27, thickness=0.11, rim_w=0.065, bevel=0.016, mat=m_ti, loc=(0.0, -0.35, 0.15)
    )
    rim_accent = make_bevel_slab("RimPinLight", (0.28, 0.04, 0.035), bevel=0.010, mat=m_edge_rim, loc=(-0.54, -0.35, 0.96))

    # True 3D depth-sandwiched typography right behind the translucent glass panel (shared DOF & lighting!)
    t_top = vfx.make_3d_text("TypeDepth", "OPTICAL", loc=(0.0, 1.05, 0.62), size=0.48, extrude=0.055, mat=m_type_white)
    t_mid = vfx.make_3d_text("TypeInFrame", "REFRACT", loc=(0.0, 1.05, -0.02), size=0.48, extrude=0.055, mat=m_glow)

    # Backlit kicker for crisp text rim highlights across dark cyclorama
    back_key = bpy.data.lights.new("TypeRimKey", type="AREA")
    back_key.energy = 140.0
    back_key.size = 3.2
    back_key.color = vfx.srgb_hex("#DDE8FF")[:3]
    back_obj = bpy.data.objects.new("TypeRimKey", back_key)
    back_obj.location = Vector((-1.4, -0.8, 2.2))
    back_obj.rotation_euler = tuple(math.radians(a) for a in (55, 0, -25))
    bpy.context.collection.objects.link(back_obj)

    cam, tgt = vfx.setup_cinema_camera("CinemaCam", loc=(-2.25, -7.85, 0.48), focus_loc=(0.0, -0.35, 0.15), lens_mm=50.0, fstop=2.2)

    def update_at(fr: int):
        u = (fr - 1) / 179.0
        cam.location = Vector((
            -2.25 + smooth(u) * 3.55,
            -7.85 + ease_snap(u) * 1.35,
            0.48 + math.sin(u * math.pi) * 0.34,
        ))
        # Rack focus mid-shot from foreground glass frame (-0.35) back to 3D type (+1.05) and forward again
        rack = math.sin(max(0.0, (u - 0.25) / 0.50) * math.pi) if 0.25 <= u <= 0.75 else 0.0
        tgt.location = Vector((0.0, -0.35 + rack * 1.40, 0.15))
        rot_z = math.radians(-16.0 + smooth(u) * 28.0)
        glass_frame.rotation_euler.z = rot_z
        bezel.rotation_euler.z = rot_z
        inner_core.rotation_euler.z = rot_z
        rim_accent.rotation_euler.z = rot_z
        t_top.location.x = -0.18 + smooth(u) * 0.32
        t_mid.location.x = 0.18 - smooth(u) * 0.32

    return scene, update_at


def main():
    args = parse_args()
    scene, update_at = build_scene()
    scene.eevee.taa_render_samples = args.samples
    out_dir = pathlib.Path(args.out_dir) if args.out_dir else (THIS_DIR.parent / "public" / "frames-vfx")
    out_dir.mkdir(parents=True, exist_ok=True)

    frames = [15, 65, 115, 160] if args.mode == "preview" else list(range(args.start, args.end + 1))
    for fr in frames:
        scene.frame_set(fr)
        update_at(fr)
        scene.render.filepath = str(out_dir / f"{fr:04d}.png")
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
