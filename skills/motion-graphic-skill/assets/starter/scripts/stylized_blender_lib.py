"""Reusable Blender 5.2 Stylized 2.5D / Cel-Shaded Shader & Ink Outline Library.

Matches curated Remotion palette hexes identically by locking `Standard` view transform
and routing matte Principled BSDF through `ShaderNodeShaderToRGB -> ColorRamp`.
Exported PNG sequences use `film_transparent = True` RGBA for unified 2D/3D compositing.
"""
import bpy


def srgb_hex(hex_str: str) -> tuple[float, float, float, float]:
    """Convert CSS #RRGGBB hex into linear RGBA for exact Standard view-transform matching."""
    h = hex_str.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))

    def to_lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (to_lin(r), to_lin(g), to_lin(b), 1.0)


def configure_stylized_eevee(
    scene,
    width: int = 1080,
    height: int = 1920,
    fps: int = 30,
    samples: int = 16,
    transparent: bool = True,
) -> None:
    """Configure Blender 5.2 BLENDER_EEVEE for crisp editorial cel/matte RGBA output."""
    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = samples
    if hasattr(scene.eevee, "use_shadows"):
        scene.eevee.use_shadows = True
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.fps = fps
    scene.render.film_transparent = transparent
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    scene.render.image_settings.compression = 15

    # CRITICAL: Standard transform preserves exact editorial hexes instead of AgX greying
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0


def make_cel_material(
    name: str,
    shadow_hex: str,
    mid_hex: str,
    lit_hex: str,
    softness: float = 0.04,
):
    """3-band quantized cel shader driven cleanly by lighting + ambient world fill."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.88
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.06

    s2rgb = nodes.new("ShaderNodeShaderToRGB")
    ramp = nodes.new("ShaderNodeValToRGB")
    cr = ramp.color_ramp
    cr.interpolation = "LINEAR"

    # Build crisp narrow transition bands so cel contours stay smooth without aliasing jaggedness
    e0 = cr.elements[0]
    e0.position = 0.24
    e0.color = srgb_hex(shadow_hex)

    e1 = cr.elements[1]
    e1.position = 0.24 + softness
    e1.color = srgb_hex(mid_hex)

    e2 = cr.elements.new(0.68)
    e2.color = srgb_hex(mid_hex)

    e3 = cr.elements.new(0.68 + softness)
    e3.color = srgb_hex(lit_hex)

    links.new(bsdf.outputs["BSDF"], s2rgb.inputs["Shader"])
    links.new(s2rgb.outputs["Color"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], out.inputs["Surface"])
    return mat


def make_matte_editorial_material(
    name: str,
    shadow_hex: str,
    mid_hex: str,
    lit_hex: str,
):
    """Smooth matte agency-style 3-tone shading without harsh ink borders (Photo #1/#3 & iart-ai style)."""
    return make_cel_material(name, shadow_hex, mid_hex, lit_hex, softness=0.22)


def make_flat_ink_material(name: str = "InkOutline", hex_str: str = "#0B0B10"):
    """Unlit Emission shader with backface culling enabled for Solidify inverted-hull outlines."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new("ShaderNodeOutputMaterial")
    emit = nodes.new("ShaderNodeEmission")
    emit.inputs["Color"].default_value = srgb_hex(hex_str)
    emit.inputs["Strength"].default_value = 1.0
    links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def add_ink_outline(obj, outline_mat, thickness: float = -0.016) -> None:
    """Attach inverted-hull Solidify contour outline matching 2D card stroke weights."""
    if outline_mat.name not in [m.name for m in obj.data.materials if m]:
        obj.data.materials.append(outline_mat)
    mat_idx = len(obj.data.materials) - 1
    mod = obj.modifiers.new("InkOutline", type="SOLIDIFY")
    mod.thickness = thickness
    mod.offset = 1.0
    mod.use_flip_normals = True
    mod.use_rim = False
    mod.material_offset = mat_idx
    mod.material_offset_rim = mat_idx


def make_height_ramped_material(
    name: str,
    low_hex: str,
    mid_hex: str,
    high_hex: str,
    z_min: float,
    z_max: float,
    mid_upper_hex: str | None = None,
):
    """Barty-Bart / isometric style material blending height-based palette tones with directional light."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new("ShaderNodeOutputMaterial")
    geom = nodes.new("ShaderNodeNewGeometry")
    sep = nodes.new("ShaderNodeSeparateXYZ")
    map_r = nodes.new("ShaderNodeMapRange")
    map_r.clamp = True
    map_r.inputs["From Min"].default_value = z_min
    map_r.inputs["From Max"].default_value = z_max

    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "EASE"
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = srgb_hex(low_hex)
    ramp.color_ramp.elements[1].position = 1.0
    ramp.color_ramp.elements[1].color = srgb_hex(high_hex)
    if mid_upper_hex:
        e1 = ramp.color_ramp.elements.new(0.42)
        e1.color = srgb_hex(mid_hex)
        e2 = ramp.color_ramp.elements.new(0.76)
        e2.color = srgb_hex(mid_upper_hex)
    else:
        e_mid = ramp.color_ramp.elements.new(0.48)
        e_mid.color = srgb_hex(mid_hex)

    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.82
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.08

    links.new(geom.outputs["Position"], sep.inputs["Vector"])
    links.new(sep.outputs["Z"], map_r.inputs["Value"])
    links.new(map_r.outputs["Result"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat
