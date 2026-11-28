"""Blender 5.2 VFX & Motion Compositor Library (blender_vfx_lib.py).

Upgrades raw cel stickers to After Effects / studio VFX grade:
- Native Blender 5.2 CompositorNodeTree (`Fog Glow` + subtle `Streaks` optical flare)
- Real camera thin-lens Depth of Field (`focus_object` + aperture f-stop) & EEVEE motion blur
- Machined anisotropic metal, frosted acrylic glass, emission-lit diegetic 3D UI screens
- True 3D extruded/beveled typography living IN the same light/shadow/DOF space as hero geometry
"""
import math
import bpy
from mathutils import Vector


def srgb_hex(hex_str: str) -> tuple[float, float, float, float]:
    h = hex_str.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))

    def to_lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (to_lin(r), to_lin(g), to_lin(b), 1.0)


def configure_vfx_eevee(
    scene,
    width: int = 1080,
    height: int = 1920,
    fps: int = 30,
    samples: int = 16,
    transparent: bool = False,
    shutter: float = 0.5,
) -> None:
    """Configure Blender 5.2 EEVEE with cinematic lighting, raytracing/shadows, and 180-deg shutter."""
    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = samples
    if hasattr(scene.eevee, "use_shadows"):
        scene.eevee.use_shadows = True
    if hasattr(scene.eevee, "use_raytracing"):
        scene.eevee.use_raytracing = True
    if hasattr(scene.render, "use_motion_blur"):
        scene.render.use_motion_blur = True
        scene.render.motion_blur_shutter = shutter

    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.fps = fps
    scene.render.film_transparent = transparent
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    scene.render.image_settings.compression = 15

    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.05
    scene.view_settings.gamma = 1.0


def setup_vfx_compositor_52(
    scene,
    fog_strength: float = 0.36,
    streak_strength: float = 0.16,
    threshold: float = 0.90,
) -> None:
    """Attach Blender 5.2 CompositorNodeTree with Fog Glow bloom + horizontal Streaks flare."""
    ng = bpy.data.node_groups.new("MotionVfxComp", "CompositorNodeTree")
    scene.compositing_node_group = ng
    ng.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")

    rl = ng.nodes.new("CompositorNodeRLayers")
    fog = ng.nodes.new("CompositorNodeGlare")
    fog.inputs["Type"].default_value = "Fog Glow"
    fog.inputs["Quality"].default_value = "Medium"
    fog.inputs["Threshold"].default_value = threshold
    fog.inputs["Strength"].default_value = fog_strength

    streaks = ng.nodes.new("CompositorNodeGlare")
    streaks.inputs["Type"].default_value = "Streaks"
    streaks.inputs["Quality"].default_value = "Medium"
    streaks.inputs["Threshold"].default_value = threshold + 0.15
    streaks.inputs["Strength"].default_value = streak_strength
    if "Streaks" in streaks.inputs:
        streaks.inputs["Streaks"].default_value = 2

    out = ng.nodes.new("NodeGroupOutput")
    ng.links.new(rl.outputs["Image"], fog.inputs["Image"])
    ng.links.new(fog.outputs["Image"], streaks.inputs["Image"])
    ng.links.new(streaks.outputs["Image"], out.inputs["Image"])


def make_machined_metal_material(
    name: str,
    hex_str: str = "#222836",
    roughness: float = 0.24,
    metallic: float = 0.92,
    coat: float = 0.15,
):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = srgb_hex(hex_str)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    return mat


def make_frosted_glass_material(
    name: str,
    tint_hex: str = "#DDF0FF",
    roughness: float = 0.14,
    ior: float = 1.48,
):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    if hasattr(mat, "use_raytrace_refraction"):
        mat.use_raytrace_refraction = True
    if hasattr(mat, "thickness_mode"):
        mat.thickness_mode = "SLAB"
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = srgb_hex(tint_hex)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["IOR"].default_value = ior
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = 0.92
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.75
        bsdf.inputs["Coat Roughness"].default_value = 0.03
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.65
    return mat


def make_hollow_bezel_frame(
    name: str,
    outer_w: float = 1.75,
    outer_h: float = 2.25,
    thickness: float = 0.11,
    rim_w: float = 0.075,
    bevel: float = 0.018,
    mat=None,
    loc=(0.0, 0.0, 0.0),
):
    """Build a genuine open-center beveled metallic perimeter frame (not a solid blocking slab)."""
    import bmesh

    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()

    hw = outer_w * 0.5
    hh = outer_h * 0.5
    bars = [
        ((outer_w, thickness, rim_w), (0.0, 0.0, hh - rim_w * 0.5)),
        ((outer_w, thickness, rim_w), (0.0, 0.0, -hh + rim_w * 0.5)),
        ((rim_w, thickness, max(0.05, outer_h - rim_w * 2.0)), (-hw + rim_w * 0.5, 0.0, 0.0)),
        ((rim_w, thickness, max(0.05, outer_h - rim_w * 2.0)), (hw - rim_w * 0.5, 0.0, 0.0)),
    ]
    for size_vec, center_vec in bars:
        ret = bmesh.ops.create_cube(bm, size=1.0)
        verts = ret["verts"]
        bmesh.ops.scale(bm, vec=Vector(size_vec), verts=verts)
        bmesh.ops.translate(bm, vec=Vector(center_vec), verts=verts)

    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=3, profile=0.55, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector(loc)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    if mat:
        obj.data.materials.append(mat)
    return obj


def make_emissive_accent_material(name: str, hex_str: str = "#4C82FF", strength: float = 3.2):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    col = srgb_hex(hex_str)
    bsdf.inputs["Base Color"].default_value = col
    bsdf.inputs["Roughness"].default_value = 0.18
    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = col
        bsdf.inputs["Emission Strength"].default_value = strength
    return mat


def make_studio_floor(name: str = "StudioFloor", hex_str: str = "#070B13", roughness: float = 0.32, z: float = -0.9):
    bpy.ops.mesh.primitive_plane_add(size=40.0, location=(0.0, 0.0, z))
    fl = bpy.context.active_object
    fl.name = name
    mat = make_machined_metal_material(f"{name}Mat", hex_str=hex_str, roughness=roughness, metallic=0.12, coat=0.35)
    fl.data.materials.append(mat)
    return fl


def make_3d_text(
    name: str,
    text: str,
    loc=(0.0, 0.0, 0.0),
    rot_deg=(90.0, 0.0, 0.0),
    size: float = 0.72,
    extrude: float = 0.045,
    bevel: float = 0.008,
    mat=None,
):
    """Spawn beveled extruded typography directly inside the 3D scene so lights, DOF, and props interact."""
    bpy.ops.object.text_add(location=loc, rotation=tuple(math.radians(a) for a in rot_deg))
    obj = bpy.context.active_object
    obj.name = name
    obj.data.body = text
    obj.data.align_x = "CENTER"
    obj.data.align_y = "CENTER"
    obj.data.size = size
    obj.data.extrude = extrude
    obj.data.bevel_depth = bevel
    obj.data.bevel_resolution = 3
    if mat:
        obj.data.materials.append(mat)
    return obj


def setup_cinema_camera(
    name: str = "CinemaCam",
    loc=(0.0, -4.6, 0.35),
    focus_loc=(0.0, 0.0, 0.2),
    lens_mm: float = 75.0,
    fstop: float = 2.0,
):
    """Create cinema camera with Track-To target + optical Depth-of-Field focus empty."""
    tgt = bpy.data.objects.new(f"{name}_Target", None)
    tgt.location = Vector(focus_loc)
    bpy.context.collection.objects.link(tgt)

    cam_data = bpy.data.cameras.new(name)
    cam_data.lens = lens_mm
    cam_data.clip_start = 0.05
    cam_data.clip_end = 120.0
    cam_data.dof.use_dof = True
    cam_data.dof.focus_object = tgt
    cam_data.dof.aperture_fstop = fstop

    cam = bpy.data.objects.new(name, cam_data)
    cam.location = Vector(loc)
    bpy.context.collection.objects.link(cam)
    con = cam.constraints.new("TRACK_TO")
    con.target = tgt
    con.track_axis = "TRACK_NEGATIVE_Z"
    con.up_axis = "UP_Y"
    bpy.context.scene.camera = cam
    return cam, tgt


def add_motivated_studio_lights(accent_hex: str = "#4C82FF"):
    """One motivated softbox key light + grazing rim kicker + subtle dark ambient."""
    world = bpy.data.worlds.new("VfxWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = srgb_hex("#050810")
    bg.inputs["Strength"].default_value = 0.45

    def area(name, loc, energy, size, color_hex, rot_deg):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = srgb_hex(color_hex)[:3]
        lo = bpy.data.objects.new(name, ld)
        lo.location = Vector(loc)
        lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        bpy.context.collection.objects.link(lo)
        return lo

    # Overhead-right key softbox + cobalt rear rim streak
    key = area("KeySoftbox", (2.4, -2.6, 3.8), 220.0, 2.8, "#F8FAFF", (48, 8, 36))
    rim = area("CobaltRim", (-2.6, 2.8, 1.4), 160.0, 2.2, accent_hex, (78, 0, -135))
    return key, rim


def build_radial_burst_cloud(
    count: int = 64,
    seed: int = 7,
    hexes: tuple[str, ...] = ("#B8F85B", "#D97757", "#C855F7", "#F5F1E8", "#22242C"),
    wide: bool = True,
    radial_streaks: bool = True,
):
    """Spawn dense chamfered 3D primitives plus optional white speed streaks for widescreen Z-burst explosions."""
    import random
    import bmesh

    rng = random.Random(seed)
    mats = [make_machined_metal_material(f"BurstMat_{i}", hex_str=hx, roughness=0.20, metallic=0.68, coat=0.60) for i, hx in enumerate(hexes)]
    streak_mat = make_emissive_accent_material("BurstStreakWhite", "#F8FAFC", strength=4.8) if radial_streaks else None
    items = []
    x_spread = 1.65 if wide else 1.0
    z_spread = 0.92 if wide else 1.25

    for idx in range(count):
        kind = idx % 5
        name = f"BurstItem_{idx:02d}"
        mesh = bpy.data.meshes.new(name)
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        bm = bmesh.new()
        sz = rng.uniform(0.16, 0.36)
        if kind == 0:
            bmesh.ops.create_cube(bm, size=sz)
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=sz * 0.16, segments=2, affect="EDGES", clamp_overlap=True)
        elif kind == 1:
            bmesh.ops.create_icosphere(bm, subdivisions=3, radius=sz * 0.56)
        elif kind == 2:
            bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=24, radius1=sz * 0.44, radius2=sz * 0.44, depth=sz * 1.10)
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=sz * 0.08, segments=2, affect="EDGES", clamp_overlap=True)
        elif kind == 3:
            bmesh.ops.create_cube(bm, size=1.0)
            bmesh.ops.scale(bm, vec=Vector((sz * 1.38, sz * 0.36, sz * 1.02)), verts=list(bm.verts))
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=sz * 0.08, segments=2, affect="EDGES", clamp_overlap=True)
        else:
            bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=8, radius1=sz * 0.52, radius2=sz * 0.24, depth=sz * 0.95)
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=sz * 0.06, segments=2, affect="EDGES", clamp_overlap=True)
        bm.to_mesh(mesh)
        bm.free()
        for poly in obj.data.polygons:
            poly.use_smooth = True
        obj.data.materials.append(mats[idx % len(mats)])

        theta = (idx / max(1, count)) * math.tau * 3.0 + rng.uniform(-0.22, 0.22)
        dir_vec = Vector((
            math.cos(theta) * x_spread + rng.uniform(-0.28, 0.28),
            rng.uniform(-1.35, -0.18),
            math.sin(theta) * z_spread + rng.uniform(-0.22, 0.22),
        )).normalized()
        spin_vec = Vector((rng.uniform(-3.0, 3.0), rng.uniform(-3.0, 3.0), rng.uniform(-3.0, 3.0)))
        speed = rng.uniform(1.8, 4.8)
        obj.location = dir_vec * rng.uniform(0.08, 0.32)
        items.append((obj, dir_vec, spin_vec, speed))

    streaks = []
    if radial_streaks and streak_mat is not None:
        for s_idx in range(44):
            mesh = bpy.data.meshes.new(f"BurstStreak_{s_idx:02d}")
            so = bpy.data.objects.new(f"BurstStreak_{s_idx:02d}", mesh)
            bpy.context.collection.objects.link(so)
            bm = bmesh.new()
            bmesh.ops.create_cube(bm, size=1.0)
            bmesh.ops.scale(bm, vec=Vector((0.007, 0.45, 0.007)), verts=list(bm.verts))
            bm.to_mesh(mesh)
            bm.free()
            so.data.materials.append(streak_mat)
            ang = (s_idx / 44.0) * math.tau + rng.uniform(-0.06, 0.06)
            dvec = Vector((math.cos(ang) * x_spread, rng.uniform(-0.75, -0.25), math.sin(ang) * z_spread)).normalized()
            so.rotation_euler = dvec.to_track_quat("Y", "Z").to_euler()
            so.location = dvec * rng.uniform(0.5, 1.3)
            streaks.append((so, dvec, rng.uniform(2.2, 4.4)))

    return items, streaks


def build_hero_sculpture_turntable(
    clay_hex: str = "#F4F2EE",
    metal_hex: str = "#D97757",
    accent_hex: str = "#A855F7",
):
    """Build an intricate tactile studio hero totem (turntable pedestal + hardware/acoustic sculpture) for 16:9 splits."""
    import bmesh

    m_clay = make_machined_metal_material("SculptClayMat", hex_str=clay_hex, roughness=0.38, metallic=0.04, coat=0.18)
    m_metal = make_machined_metal_material("SculptAnodizedMat", hex_str=metal_hex, roughness=0.22, metallic=0.88, coat=0.55)
    m_dark = make_machined_metal_material("SculptDarkTrim", hex_str="#18181D", roughness=0.26, metallic=0.82, coat=0.30)
    m_glow = make_emissive_accent_material("SculptRingGlow", hex_str=accent_hex, strength=3.4)

    root = bpy.data.objects.new("SculptureTurntableRoot", None)
    bpy.context.collection.objects.link(root)

    # Stepped circular studio pedestal
    bpy.ops.mesh.primitive_cylinder_add(vertices=72, radius=1.12, depth=0.14, location=(0.0, 0.0, -1.05))
    base = bpy.context.active_object
    base.data.materials.append(m_dark)
    base.parent = root

    bpy.ops.mesh.primitive_cylinder_add(vertices=72, radius=0.92, depth=0.10, location=(0.0, 0.0, -0.94))
    plinth = bpy.context.active_object
    plinth.data.materials.append(m_clay)
    plinth.parent = root

    # Main contoured spatial totem body
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=0.68, location=(0.0, 0.0, 0.10))
    head = bpy.context.active_object
    head.scale = (1.05, 0.92, 1.32)
    head.data.materials.append(m_clay)
    head.parent = root

    # Acoustic wave collar rings
    for idx, zoff in enumerate((-0.42, 0.12, 0.62)):
        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.76 - abs(zoff) * 0.22,
            minor_radius=0.055 if idx != 1 else 0.032,
            major_segments=72,
            minor_segments=22,
            location=(0.0, 0.0, zoff),
            rotation=(math.radians(14 * (idx - 1)), math.radians(10 * idx), 0.0),
        )
        ring = bpy.context.active_object
        ring.data.materials.append(m_glow if idx == 1 else m_metal)
        ring.parent = root

    # Machined side dials / rotary encoders & top dome
    for side in (-1.0, 1.0):
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=36,
            radius=0.26,
            depth=0.22,
            location=(side * 0.72, 0.0, 0.12),
            rotation=(0.0, math.radians(90), 0.0),
        )
        dial = bpy.context.active_object
        dial.data.materials.append(m_dark)
        dial.parent = root

        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.27,
            minor_radius=0.025,
            major_segments=48,
            minor_segments=14,
            location=(side * 0.80, 0.0, 0.12),
            rotation=(0.0, math.radians(90), 0.0),
        )
        rim = bpy.context.active_object
        rim.data.materials.append(m_metal)
        rim.parent = root

    # Floating geometric satellite cubes around sculpture
    for s_idx in range(6):
        ang = (s_idx / 6.0) * math.tau
        mesh = bpy.data.meshes.new(f"SculptSat_{s_idx}")
        sat = bpy.data.objects.new(f"SculptSat_{s_idx}", mesh)
        bpy.context.collection.objects.link(sat)
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=0.16)
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.028, segments=2, affect="EDGES", clamp_overlap=True)
        bm.to_mesh(mesh)
        bm.free()
        for p in sat.data.polygons:
            p.use_smooth = True
        sat.data.materials.append(m_metal if s_idx % 2 == 0 else m_clay)
        sat.location = Vector((math.cos(ang) * 1.15, math.sin(ang) * 0.95, -0.35 + (s_idx % 3) * 0.45))
        sat.rotation_euler = (s_idx * 0.4, s_idx * 0.6, ang)
        sat.parent = root

    for o in bpy.context.scene.objects:
        if o.type == "MESH":
            for p in o.data.polygons:
                p.use_smooth = True

    return root


def build_portal_arch_stage(
    ring_hex: str = "#C855F7",
    accent_hex: str = "#FF8E6E",
    floor_hex: str = "#0B0614",
):
    """Build an iridescent 3D portal ring over a dark reflective floor with floating tiles along the dive axis."""
    import random
    import bmesh

    floor = make_studio_floor(name="PortalFloor", hex_str=floor_hex, roughness=0.16, z=-1.45)
    m_ring = make_machined_metal_material("PortalBodyMat", hex_str="#241638", roughness=0.14, metallic=0.92, coat=0.75)
    m_rim = make_emissive_accent_material("PortalGlowRim", hex_str=ring_hex, strength=4.2)
    m_tile = make_frosted_glass_material("PortalTileGlass", tint_hex=accent_hex, roughness=0.06)

    bpy.ops.mesh.primitive_torus_add(
        major_radius=1.85,
        minor_radius=0.14,
        major_segments=96,
        minor_segments=28,
        location=(0.0, 0.0, 0.65),
        rotation=(math.radians(90), 0.0, 0.0),
    )
    outer_ring = bpy.context.active_object
    outer_ring.name = "PortalOuterRing"
    for p in outer_ring.data.polygons:
        p.use_smooth = True
    outer_ring.data.materials.append(m_ring)

    bpy.ops.mesh.primitive_torus_add(
        major_radius=1.64,
        minor_radius=0.036,
        major_segments=96,
        minor_segments=20,
        location=(0.0, -0.08, 0.65),
        rotation=(math.radians(90), 0.0, 0.0),
    )
    inner_glow = bpy.context.active_object
    inner_glow.name = "PortalInnerGlow"
    for p in inner_glow.data.polygons:
        p.use_smooth = True
    inner_glow.data.materials.append(m_rim)

    rng = random.Random(42)
    tiles = []
    for idx in range(10):
        name = f"PortalTile_{idx:02d}"
        mesh = bpy.data.meshes.new(name)
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.scale(bm, vec=Vector((rng.uniform(0.45, 0.85), 0.06, rng.uniform(0.28, 0.52))), verts=list(bm.verts))
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.018, segments=2, affect="EDGES", clamp_overlap=True)
        bm.to_mesh(mesh)
        bm.free()
        for p in obj.data.polygons:
            p.use_smooth = True
        obj.data.materials.append(m_tile if idx % 2 == 0 else m_ring)
        ang = (idx / 10.0) * math.tau + 0.35
        rad = rng.uniform(1.15, 2.35)
        obj.location = Vector((math.cos(ang) * rad, rng.uniform(-3.6, 2.2), 0.65 + math.sin(ang) * (rad * 0.72)))
        obj.rotation_euler = (rng.uniform(-0.35, 0.35), rng.uniform(-0.35, 0.35), ang * 0.25)
        tiles.append(obj)

    return {"floor": floor, "outer_ring": outer_ring, "inner_glow": inner_glow, "tiles": tiles}
