"""Headless Blender 5.2 EEVEE Matte 2.5D Editorial Agency Pipeline
for "Programmer Beralih ke AI Agent" (Preset: coralNavyEditorial - ZERO NEON).

Renders soft-matte 3-band agency 2.5D illustrations (`film_transparent = True`,
`Standard` view transform, zero harsh ink outlines, zero dark cyber voids):
  Shot 1 (f1..108)   : Warm Coral Desk Monitor + Self-Aligning Code Bars + Stylus
  Shot 2 (f109..222) : Floating Architectural Blueprint Layers & Bookmark Tab
  Shot 3 (f223..336) : Bottom-Up 4-Stage Modular Block Tower Assembly (Mint/Cobalt/Coral/Marigold)
  Shot 4 (f337..444) : Sculpted Geometric Discs Surfing Diagonal Wave Flow
  Shot 5 (f445..540) : Calm Poised Architectural Monument Resolve

Usage:
  blender --python-exit-code 1 -b -P scripts/build_3d.py -- --mode storyboard
  blender --python-exit-code 1 -b -P scripts/build_3d.py -- --mode full --samples 16 --start 1 --end 540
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

import stylized_blender_lib as sbl


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--mode", choices=["storyboard", "full"], default="storyboard")
    p.add_argument("--samples", type=int, default=16)
    p.add_argument("--start", type=int, default=1)
    p.add_argument("--end", type=int, default=540)
    return p.parse_args(argv)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_smooth(obj):
    for p in obj.data.polygons:
        p.use_smooth = True


def make_bevel_box(name, size, bevel=0.05, mat=None, loc=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=4, profile=0.55, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    set_smooth(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def make_cylinder(name, radius=0.45, depth=0.18, vertices=40, mat=None, loc=(0, 0, 0), bevel=0.025):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=vertices,
        radius1=radius,
        radius2=radius,
        depth=depth,
    )
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=3, profile=0.55, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    set_smooth(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def make_sphere(name, radius=0.22, mat=None, loc=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=20, radius=radius)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    set_smooth(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def make_stylus_pen(name, mat_body, mat_tip, loc=(0, 0, 0)):
    pen_root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(pen_root)
    pen_root.location = loc

    barrel = make_cylinder(f"{name}_Barrel", radius=0.09, depth=1.35, vertices=28, mat=mat_body, loc=(0, 0, 0.72), bevel=0.015)
    barrel.parent = pen_root

    mesh = bpy.data.meshes.new(f"{name}_Tip")
    tip = bpy.data.objects.new(f"{name}_Tip", mesh)
    bpy.context.collection.objects.link(tip)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=28, radius1=0.008, radius2=0.09, depth=0.32)
    bm.to_mesh(mesh)
    bm.free()
    tip.location = (0, 0, -0.10)
    set_smooth(tip)
    tip.data.materials.append(mat_tip)
    tip.parent = pen_root
    return pen_root


def create_editorial_materials():
    """Soft Matte Agency 3-tone shading strictly calibrated to Photo #1 + Photo #3 swatches."""
    m = {}
    m["alabaster"] = sbl.make_matte_editorial_material("MatteAlabaster", "#CFD4E2", "#F4F2ED", "#FFFFFF")
    m["white"] = sbl.make_matte_editorial_material("MattePureWhite", "#D6DCEB", "#F7F8FC", "#FFFFFF")
    m["periwinkle"] = sbl.make_matte_editorial_material("MattePeriwinkle", "#B5C4E8", "#DDE5F7", "#F2F6FF")
    m["navy"] = sbl.make_matte_editorial_material("MatteRoyalNavy", "#0D0C38", "#171654", "#312F8C")
    m["coral"] = sbl.make_matte_editorial_material("MatteCoralPeach", "#BF4830", "#F27457", "#FAA490")
    m["cobalt"] = sbl.make_matte_editorial_material("MatteCobalt", "#2236A8", "#3754E6", "#7B92FA")
    m["mint"] = sbl.make_matte_editorial_material("MatteAquaMint", "#46A899", "#7FE3D3", "#BDF7ED")
    m["marigold"] = sbl.make_matte_editorial_material("MatteMarigold", "#C97B12", "#F5A638", "#FAD082")
    return m


def collect_hierarchy(root):
    out = [root]
    for c in root.children:
        out.extend(collect_hierarchy(c))
    return out


def set_hierarchy_visibility(root, hidden: bool, frame: int):
    for obj in collect_hierarchy(root):
        obj.hide_render = hidden
        obj.keyframe_insert(data_path="hide_render", frame=frame)


def build_props(m):
    # -------------------------------------------------------------------------
    # PROP 1 (Shot 1): Sculpted Coral Monitor + Navy Bezel + Self-Aligning Code Bars + Stylus
    # -------------------------------------------------------------------------
    mon_root = bpy.data.objects.new("MonitorGroup", None)
    bpy.context.collection.objects.link(mon_root)

    # Coral outer shell + navy inner trim + sunlit alabaster viewport
    frame_box = make_bevel_box("MonitorShell", (2.55, 0.22, 1.68), bevel=0.07, mat=m["coral"], loc=(0, 0, 0.85))
    frame_box.parent = mon_root
    bezel = make_bevel_box("MonitorBezel", (2.32, 0.24, 1.44), bevel=0.05, mat=m["navy"], loc=(0, -0.015, 0.85))
    bezel.parent = mon_root
    viewport = make_bevel_box("MonitorViewport", (2.06, 0.26, 1.18), bevel=0.04, mat=m["white"], loc=(0, -0.025, 0.85))
    viewport.parent = mon_root
    neck = make_bevel_box("MonitorNeck", (0.34, 0.14, 0.48), bevel=0.03, mat=m["navy"], loc=(0, 0.02, -0.10))
    neck.parent = mon_root
    foot = make_bevel_box("MonitorFoot", (1.12, 0.56, 0.09), bevel=0.03, mat=m["navy"], loc=(0, -0.04, -0.34))
    foot.parent = mon_root

    # Four physical code-bar strips inside screen that untangle smoothly!
    code_bars = []
    bar_colors = [m["navy"], m["coral"], m["cobalt"], m["mint"]]
    for idx, (bz, bw, bmat) in enumerate([(1.15, 1.25, bar_colors[0]), (0.95, 1.50, bar_colors[1]), (0.75, 1.05, bar_colors[2]), (0.55, 1.38, bar_colors[3])]):
        bar = make_bevel_box(f"ScreenBar_{idx}", (bw, 0.08, 0.10), bevel=0.02, mat=bmat, loc=(0.0, -0.17, bz))
        bar.parent = mon_root
        code_bars.append(bar)

    stylus = make_stylus_pen("DraftStylus", m["navy"], m["coral"], loc=(1.35, -0.45, 0.45))
    stylus.parent = mon_root

    # -------------------------------------------------------------------------
    # PROP 2 (Shot 2): Layered Floating Workspace Sheets + Bookmark Tab
    # -------------------------------------------------------------------------
    sheets_root = bpy.data.objects.new("BlueprintSheetsGroup", None)
    bpy.context.collection.objects.link(sheets_root)

    s_back = make_bevel_box("SheetBack", (2.15, 1.55, 0.08), bevel=0.035, mat=m["periwinkle"], loc=(-0.18, 0.22, -0.14))
    s_back.parent = sheets_root
    s_mid = make_bevel_box("SheetMid", (2.15, 1.55, 0.08), bevel=0.035, mat=m["white"], loc=(0.0, 0.0, 0.0))
    s_mid.parent = sheets_root
    s_tab = make_bevel_box("SheetTabCoral", (0.75, 0.34, 0.11), bevel=0.03, mat=m["coral"], loc=(0.75, 0.45, 0.12))
    s_tab.parent = sheets_root
    s_pill = make_bevel_box("SheetPillCobalt", (1.35, 0.22, 0.10), bevel=0.03, mat=m["cobalt"], loc=(-0.22, -0.12, 0.12))
    s_pill.parent = sheets_root
    s_pen = make_stylus_pen("PromptStylus", m["navy"], m["coral"], loc=(0.92, -0.35, 0.25))
    s_pen.parent = sheets_root

    # -------------------------------------------------------------------------
    # PROP 3 (Shots 3 & 5): Modular 4-Stage Isometric Architectural Tower
    # -------------------------------------------------------------------------
    tower_root = bpy.data.objects.new("TowerGroup", None)
    bpy.context.collection.objects.link(tower_root)

    mod1 = make_bevel_box("Mod1_Plinth", (1.92, 1.92, 0.24), bevel=0.05, mat=m["white"], loc=(0, 0, -0.42))
    mod1.parent = tower_root
    mod2 = make_bevel_box("Mod2_MintPavilion", (1.42, 1.42, 0.42), bevel=0.06, mat=m["mint"], loc=(0, 0, -0.06))
    mod2.parent = tower_root
    mod3 = make_bevel_box("Mod3_CobaltPillar", (0.98, 0.98, 0.54), bevel=0.06, mat=m["cobalt"], loc=(0, 0, 0.46))
    mod3.parent = tower_root
    mod4_cap = make_cylinder("Mod4_CoralCap", radius=0.46, depth=0.22, vertices=42, mat=m["coral"], loc=(0, 0, 0.88), bevel=0.03)
    mod4_cap.parent = tower_root
    mod4_orb = make_sphere("Mod4_SunOrb", radius=0.20, mat=m["marigold"], loc=(0.68, -0.55, 1.15))
    mod4_orb.parent = tower_root

    # -------------------------------------------------------------------------
    # PROP 4 (Shot 4): Sculpted Coral/White/Marigold Wave Discs & Capsules
    # -------------------------------------------------------------------------
    wave_root = bpy.data.objects.new("WaveDiscsGroup", None)
    bpy.context.collection.objects.link(wave_root)

    disc1 = make_cylinder("WaveDisc_White", radius=0.62, depth=0.18, vertices=48, mat=m["white"], loc=(-0.75, 0.0, -0.25), bevel=0.03)
    disc1.parent = wave_root
    disc2 = make_cylinder("WaveDisc_Coral", radius=0.46, depth=0.22, vertices=44, mat=m["coral"], loc=(0.15, -0.15, 0.22), bevel=0.03)
    disc2.parent = wave_root
    disc3 = make_bevel_box("WaveBlock_Mint", (0.68, 0.68, 0.34), bevel=0.06, mat=m["mint"], loc=(0.85, 0.10, 0.68))
    disc3.parent = wave_root
    orb_w = make_sphere("WaveOrb_Marigold", radius=0.22, mat=m["marigold"], loc=(-0.12, -0.58, 0.80))
    orb_w.parent = wave_root

    return (
        mon_root,
        code_bars,
        stylus,
        sheets_root,
        s_tab,
        s_pill,
        s_pen,
        tower_root,
        (mod1, mod2, mod3, mod4_cap, mod4_orb),
        wave_root,
        (disc1, disc2, disc3, orb_w),
    )


def build_stage_and_cam():
    world = bpy.data.worlds.new("StudioIvoryWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    wn = world.node_tree.nodes
    wl = world.node_tree.links
    wn.clear()
    wo = wn.new("ShaderNodeOutputWorld")
    wb = wn.new("ShaderNodeBackground")
    wb.inputs["Color"].default_value = sbl.srgb_hex("#FAF9F6")
    wb.inputs["Strength"].default_value = 0.45
    wl.new(wb.outputs["Background"], wo.inputs["Surface"])

    # Soft directional Sun for refined editorial face contrast
    sun_data = bpy.data.lights.new("StudioSun", type="SUN")
    sun_data.energy = 2.4
    sun_data.angle = math.radians(14.0)
    sun_data.color = (1.0, 0.99, 0.97)
    sun_obj = bpy.data.objects.new("StudioSun", sun_data)
    bpy.context.collection.objects.link(sun_obj)
    sun_obj.rotation_euler = (math.radians(42), math.radians(24), math.radians(34))

    focus = bpy.data.objects.new("CamFocus", None)
    bpy.context.collection.objects.link(focus)
    focus.location = (0, 0, 0.65)

    cam_data = bpy.data.cameras.new("MainCam")
    cam_data.lens = 82.0
    cam_data.dof.use_dof = False
    cam_obj = bpy.data.objects.new("MainCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    ct = cam_obj.constraints.new("TRACK_TO")
    ct.target = focus
    ct.track_axis = "TRACK_NEGATIVE_Z"
    ct.up_axis = "UP_Y"
    bpy.context.scene.camera = cam_obj
    return cam_obj, focus


def kf(obj, path, val, frame):
    setattr(obj, path, val)
    obj.keyframe_insert(data_path=path, frame=frame)


def animate_all(
    mon_root,
    code_bars,
    stylus,
    sheets_root,
    s_tab,
    s_pill,
    s_pen,
    tower_root,
    tower_parts,
    wave_root,
    wave_parts,
    cam_obj,
    focus,
):
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = 540

    # Clean visibility choreography across 5 distinct scenes
    vis_tracks = [
        # (frame, mon_h, sheet_h, tower_h, wave_h)
        (1,   False, True,  True,  True),
        (107, False, True,  True,  True),
        (108, True,  False, True,  True),
        (221, True,  False, True,  True),
        (222, True,  True,  False, True),
        (335, True,  True,  False, True),
        (336, True,  True,  True,  False),
        (443, True,  True,  True,  False),
        (444, True,  True,  False, True),
        (540, True,  True,  False, True),
    ]
    for f, mh, sh, th, wh in vis_tracks:
        set_hierarchy_visibility(mon_root, mh, f)
        set_hierarchy_visibility(sheets_root, sh, f)
        set_hierarchy_visibility(tower_root, th, f)
        set_hierarchy_visibility(wave_root, wh, f)

    # 1. Monitor + Tangled -> Crisp Code Bars + Drafting Stylus (f1..108)
    for f, rot in [
        (1,   (0.0, 0.0, math.radians(-18))),
        (36,  (math.radians(-4), 0.0, math.radians(6))),
        (108, (math.radians(-3), 0.0, math.radians(12))),
    ]:
        kf(mon_root, "rotation_euler", rot, f)

    # Tangled bars straighten right after stylus tap at f48!
    tangle_offsets = [(-0.22, 9.0), (0.24, -11.0), (-0.18, 7.5), (0.20, -8.5)]
    for idx, bar in enumerate(code_bars):
        ox, rdeg = tangle_offsets[idx]
        bz = 1.15 - idx * 0.20
        kf(bar, "location", (ox, -0.17, bz), 1)
        kf(bar, "rotation_euler", (0.0, math.radians(rdeg), 0.0), 1)
        kf(bar, "location", (ox * 1.1, -0.17, bz), 44)
        kf(bar, "rotation_euler", (0.0, math.radians(-rdeg * 0.8), 0.0), 44)
        # Snap cleanly straight after untangle beat (f56)!
        kf(bar, "location", (0.0, -0.17, bz), 58)
        kf(bar, "rotation_euler", (0.0, 0.0, 0.0), 58)

    for f, ploc, prot in [
        (1,   (1.55, -0.55, 0.85), (math.radians(15), math.radians(-28), 0)),
        (46,  (0.65, -0.45, 0.65), (math.radians(24), math.radians(-40), 0)),
        (56,  (0.55, -0.35, 0.58), (math.radians(22), math.radians(-35), 0)),
        (108, (1.15, -0.50, 0.78), (math.radians(18), math.radians(-26), 0)),
    ]:
        kf(stylus, "location", ploc, f)
        kf(stylus, "rotation_euler", prot, f)

    # 2. Floating Architectural Sheets (f108..222)
    for f, rot in [
        (108, (math.radians(24), math.radians(-10), math.radians(-22))),
        (132, (math.radians(28), math.radians(-4),  math.radians(-8))),
        (222, (math.radians(26), math.radians(4),   math.radians(12))),
    ]:
        kf(sheets_root, "rotation_euler", rot, f)
    kf(s_tab, "location", (0.75, 0.45, 0.12), 130)
    kf(s_tab, "location", (0.75, 0.62, 0.24), 175)
    kf(s_pill, "scale", (0.25, 1.0, 1.0), 125)
    kf(s_pill, "scale", (1.0, 1.0, 1.0), 175)
    for f, loc in [(108, (1.1, -0.4, 0.6)), (165, (0.2, -0.2, 0.35)), (222, (0.8, -0.35, 0.55))]:
        kf(s_pen, "location", loc, f)
        kf(s_pen, "rotation_euler", (math.radians(24), math.radians(-35), 0), f)

    # 3 & 5. Modular Architectural Tower: Bottom-Up Assembly (f222..335) & Calm Monument Resolve (f444..540)
    mod1, mod2, mod3, mod4_cap, mod4_orb = tower_parts
    rest_pos = [
        (mod1,     (0.0, 0.0, -0.42), 228),
        (mod2,     (0.0, 0.0, -0.06), 244),
        (mod3,     (0.0, 0.0,  0.46), 260),
        (mod4_cap, (0.0, 0.0,  0.88), 276),
    ]
    for obj, (rx, ry, rz), st_f in rest_pos:
        kf(obj, "location", (rx, ry, rz + 2.2), max(222, st_f - 4))
        kf(obj, "scale", (0.35, 0.35, 0.35), max(222, st_f - 4))
        kf(obj, "location", (rx, ry, rz), st_f + 14)
        kf(obj, "scale", (1.0, 1.0, 1.0), st_f + 14)
        kf(obj, "location", (rx, ry, rz), 540)
        kf(obj, "scale", (1.0, 1.0, 1.0), 540)

    # Sun orb gentle float around capstone
    kf(mod4_orb, "location", (0.68, -0.55, 2.50), 278)
    kf(mod4_orb, "location", (0.68, -0.55, 1.15), 298)
    kf(mod4_orb, "location", (0.74, -0.48, 1.24), 335)
    kf(mod4_orb, "location", (0.68, -0.55, 1.14), 444)
    kf(mod4_orb, "location", (0.68, -0.55, 1.22), 540)

    for f, rot in [
        (222, (0, 0, math.radians(-14))),
        (335, (0, 0, math.radians(24))),
        (444, (0, 0, math.radians(32))),
        (540, (0, 0, math.radians(38))),
    ]:
        kf(tower_root, "rotation_euler", rot, f)

    # 4. Sculpted Discs & Wave Shapes surfing across lower-middle frame (f336..443)
    disc1, disc2, disc3, orb_w = wave_parts
    for f, wrot in [(336, (math.radians(14), math.radians(-8), math.radians(-22))), (443, (math.radians(8), math.radians(6), math.radians(18)))]:
        kf(wave_root, "rotation_euler", wrot, f)
    for f, d1y, d2z, d3r, oz in [
        (336, -0.25, 0.15, math.radians(-20), 0.70),
        (388,  0.15, 0.42, math.radians(35),  0.98),
        (443, -0.10, 0.28, math.radians(70),  0.82),
    ]:
        kf(disc1, "location", (-0.82, d1y, -0.20), f)
        kf(disc1, "rotation_euler", (math.radians(28), math.radians(18), d3r), f)
        kf(disc2, "location", (0.12, -0.15, d2z), f)
        kf(disc2, "rotation_euler", (math.radians(-18), math.radians(32), -d3r), f)
        kf(disc3, "location", (0.86, 0.12, d2z + 0.35), f)
        kf(disc3, "rotation_euler", (math.radians(14), math.radians(20), d3r * 1.2), f)
        kf(orb_w, "location", (-0.10, -0.62, oz), f)

    # Portrait 9:16 Telephoto Framing seating 2.5D illustrations neatly in lower-center (y ~ 980..1620)
    cam_keys = [
        (1,   (-3.6, -10.8, 4.2), (0.0, 0.0, 1.05), 76.0),
        (46,  (-1.8, -10.2, 3.8), (0.0, 0.0, 1.05), 78.0),
        (107, (-1.0, -10.4, 3.9), (0.0, 0.0, 1.05), 78.0),
        # Shot 2: Blueprint sheets lower-center beneath prompt card
        (109, ( 0.0, -10.6, 5.8), (0.0, 0.0, 0.78), 78.0),
        (221, ( 0.8, -10.6, 5.9), (0.0, 0.0, 0.78), 78.0),
        # Shot 3: Modular Architectural Tower framed with generous breathing room
        (223, (-3.6, -10.4, 4.6), (0.0, 0.0, 0.72), 76.0),
        (335, (-2.6, -10.4, 4.8), (0.0, 0.0, 0.72), 76.0),
        # Shot 4: Sculpted Wave Shapes diagonal composition
        (337, ( 0.0, -10.6, 4.2), (0.0, 0.0, 0.72), 76.0),
        (443, ( 0.6, -10.4, 4.5), (0.0, 0.0, 0.72), 76.0),
        # Shot 5: Calm poised Architectural Tower resolve
        (445, (-3.2, -10.8, 4.8), (0.0, 0.0, 0.82), 78.0),
        (540, (-2.8, -10.8, 4.8), (0.0, 0.0, 0.82), 78.0),
    ]
    for f, cpos, fpos, lens in cam_keys:
        kf(cam_obj, "location", cpos, f)
        kf(focus, "location", fpos, f)
        kf(cam_obj.data, "lens", lens, f)


def main():
    args = parse_args()
    proj = pathlib.Path(__file__).resolve().parent.parent
    clear_scene()
    scene = bpy.context.scene

    w, h = (540, 960) if args.mode == "storyboard" else (1080, 1920)
    sbl.configure_stylized_eevee(scene, width=w, height=h, fps=30, samples=args.samples, transparent=True)
    m = create_editorial_materials()
    (
        mon_root,
        code_bars,
        stylus,
        sheets_root,
        s_tab,
        s_pill,
        s_pen,
        tower_root,
        tower_parts,
        wave_root,
        wave_parts,
    ) = build_props(m)
    cam_obj, focus = build_stage_and_cam()
    animate_all(
        mon_root,
        code_bars,
        stylus,
        sheets_root,
        s_tab,
        s_pill,
        s_pen,
        tower_root,
        tower_parts,
        wave_root,
        wave_parts,
        cam_obj,
        focus,
    )

    if args.mode == "storyboard":
        out = proj / "out" / "storyboard_v3"
        out.mkdir(parents=True, exist_ok=True)
        for fname, fnum in [("shot_01.png", 32), ("shot_02.png", 160), ("shot_03.png", 295), ("shot_04.png", 388), ("shot_05.png", 495)]:
            scene.frame_set(fnum)
            scene.render.filepath = str(out / fname)
            bpy.ops.render.render(write_still=True)
            print(f"[STORYBOARD_V3] Rendered f={fnum} -> {fname}")
    else:
        out = proj / "public" / "frames-shaded"
        out.mkdir(parents=True, exist_ok=True)
        for fnum in range(args.start, args.end + 1):
            scene.frame_set(fnum)
            scene.render.filepath = str(out / f"{fnum:04d}.png")
            bpy.ops.render.render(write_still=True)
            if fnum % 60 == 0 or fnum == args.end:
                print(f"[EEVEE_V3] Saved frames-shaded/{fnum:04d}.png", flush=True)


if __name__ == "__main__":
    main()
