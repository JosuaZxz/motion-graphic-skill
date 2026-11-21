#!/usr/bin/env python3
"""Compile preview shot frames into a Visual Numbered Storyboard Grid or Stills-First Approval Strip.

Usage:
  python scripts/make_storyboard_grid.py storyboard.json out/storyboard_grid.png --mode grid
  python scripts/make_storyboard_grid.py storyboard.json out/stills_strip.png --mode strip

Manifest schema (storyboard.json):
{
  "title": "Product Launch Storyboard",
  "subtitle": "Approve every shot and morph transition before animating.",
  "columns": 4,
  "shape_check": {
    "reference": "public/assets/product_ref.png",
    "render": "out/stills/shape_check.png",
    "note": "Same outline, seam, lid, and LED placement"
  },
  "shots": [
    {
      "number": 1,
      "time": "0.0-2.5s",
      "title": "Logo in the dark",
      "image": "out/stills/shot_01.jpg",
      "description": "Hero disc floats in over glossy floor with slow right orbit.",
      "transition": "Now: lines sweep forward, coin flips to reveal album art."
    }
  ]
}
"""
import argparse
import json
import math
import pathlib
import textwrap
from PIL import Image, ImageDraw, ImageFont, ImageOps


def load_font(size: int, bold: bool = False):
    candidates = (
        ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf", "DejaVuSans-Bold.ttf"]
        if bold
        else ["C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf", "DejaVuSans.ttf"]
    )
    for path in candidates:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def fit_cover(img_path: pathlib.Path, target_w: int, target_h: int) -> Image.Image:
    if img_path and img_path.exists():
        im = Image.open(img_path).convert("RGB")
        return ImageOps.fit(im, (target_w, target_h), method=Image.Resampling.LANCZOS)
    placeholder = Image.new("RGB", (target_w, target_h), (24, 28, 36))
    draw = ImageDraw.Draw(placeholder)
    draw.rectangle([2, 2, target_w - 3, target_h - 3], outline=(72, 84, 104), width=2)
    draw.text((16, target_h // 2 - 8), f"Missing: {img_path.name if img_path else 'frame'}", fill=(160, 174, 192))
    return placeholder


def render_grid(manifest: dict, base_dir: pathlib.Path, out_path: pathlib.Path):
    shots = manifest.get("shots", [])
    shape_check = manifest.get("shape_check")
    tiles = []

    if shape_check:
        tiles.append({
            "badge": "REF",
            "badge_bg": (59, 130, 246),
            "time": "REFERENCE PHOTO",
            "title": "Real Product Ground Truth",
            "image": shape_check.get("reference", ""),
            "description": "Physical reference used to verify silhouette and details.",
            "transition": "",
        })
        tiles.append({
            "badge": "CHK",
            "badge_bg": (34, 197, 94),
            "time": "SHAPE CHECK",
            "title": "Our 3D / Brand Model Check",
            "image": shape_check.get("render", ""),
            "description": shape_check.get("note", "Verify exact proportions before full render."),
            "transition": "Compare silhouette, seams, and material roll-off against REF.",
        })

    for idx, s in enumerate(shots, start=1):
        tiles.append({
            "badge": str(s.get("number", idx)),
            "badge_bg": (34, 197, 94),
            "time": s.get("time", ""),
            "title": s.get("title", f"Shot {idx}"),
            "image": s.get("image", ""),
            "description": s.get("description", ""),
            "transition": s.get("transition", ""),
        })

    cols = max(1, min(int(manifest.get("columns", 4)), max(1, len(tiles))))
    rows = max(1, math.ceil(len(tiles) / cols))

    tile_w = 460
    thumb_h = 260
    text_h = 152
    tile_h = thumb_h + text_h
    pad = 28
    gap = 20
    header_h = 98

    canvas_w = pad * 2 + cols * tile_w + (cols - 1) * gap
    canvas_h = header_h + pad + rows * tile_h + (rows - 1) * gap + pad

    canvas = Image.new("RGB", (canvas_w, canvas_h), (11, 14, 19))
    draw = ImageDraw.Draw(canvas)

    f_title = load_font(30, bold=True)
    f_sub = load_font(16, bold=False)
    f_badge = load_font(16, bold=True)
    f_time = load_font(13, bold=True)
    f_card_title = load_font(17, bold=True)
    f_body = load_font(13, bold=False)

    draw.text((pad, 22), manifest.get("title", "Numbered Visual Storyboard"), fill=(248, 250, 252), font=f_title)
    draw.text(
        (pad, 62),
        manifest.get("subtitle", "Each numbered shot lists its physical transition into the next shot. Approve before animating."),
        fill=(148, 163, 184),
        font=f_sub,
    )

    for i, tile in enumerate(tiles):
        r, c = divmod(i, cols)
        x = pad + c * (tile_w + gap)
        y = header_h + r * (tile_h + gap)

        draw.rounded_rectangle([x, y, x + tile_w, y + tile_h], radius=14, fill=(18, 23, 31), outline=(38, 48, 63), width=1)

        img_path = (base_dir / tile["image"]).resolve() if tile["image"] else None
        thumb = fit_cover(img_path, tile_w - 16, thumb_h - 12)
        canvas.paste(thumb, (x + 8, y + 8))

        bx, by = x + 18, y + 18
        bw = 34 if len(tile["badge"]) <= 2 else 50
        draw.rounded_rectangle([bx, by, bx + bw, by + 28], radius=14, fill=tile["badge_bg"])
        draw.text((bx + (11 if len(tile["badge"]) == 1 else 7), by + 4), tile["badge"], fill=(9, 13, 18), font=f_badge)

        ty = y + thumb_h + 6
        if tile["time"]:
            draw.text((x + 14, ty), tile["time"], fill=(134, 239, 172), font=f_time)
            ty += 19
        draw.text((x + 14, ty), tile["title"][:48], fill=(248, 250, 252), font=f_card_title)
        ty += 24

        for line in textwrap.wrap(tile["description"], width=58)[:3]:
            draw.text((x + 14, ty), line, fill=(203, 213, 225), font=f_body)
            ty += 17

        if tile["transition"]:
            ty += 4
            for line in textwrap.wrap(tile["transition"], width=58)[:2]:
                draw.text((x + 14, ty), line, fill=(74, 222, 128), font=f_body)
                ty += 17

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path, quality=92)
    print(f"Saved storyboard grid ({len(tiles)} tiles, {canvas_w}x{canvas_h}) -> {out_path}")


def render_strip(manifest: dict, base_dir: pathlib.Path, out_path: pathlib.Path):
    shots = manifest.get("shots", [])
    count = max(1, len(shots))
    aspect = manifest.get("aspect", "9:16")
    thumb_w, thumb_h = (250, 444) if aspect == "9:16" else (384, 216)

    pad = 28
    gap = 16
    header_h = 104
    footer_h = 84
    canvas_w = pad * 2 + count * thumb_w + (count - 1) * gap
    canvas_h = header_h + thumb_h + footer_h + pad

    canvas = Image.new("RGB", (canvas_w, canvas_h), (242, 245, 250))
    draw = ImageDraw.Draw(canvas)

    f_title = load_font(30, bold=True)
    f_sub = load_font(16, bold=False)
    f_step = load_font(15, bold=True)
    f_desc = load_font(13, bold=False)

    draw.text((pad, 20), manifest.get("title", "STILLS FIRST: Frame Approval Strip"), fill=(15, 23, 42), font=f_title)
    draw.text(
        (pad, 60),
        manifest.get("subtitle", "Inspect every still before spending video credits or rendering animation."),
        fill=(71, 85, 105),
        font=f_sub,
    )

    for idx, s in enumerate(shots):
        x = pad + idx * (thumb_w + gap)
        y = header_h
        img_path = (base_dir / s.get("image", "")).resolve() if s.get("image") else None
        thumb = fit_cover(img_path, thumb_w, thumb_h)
        canvas.paste(thumb, (x, y))
        draw.rectangle([x, y, x + thumb_w, y + thumb_h], outline=(203, 213, 225), width=2)

        badge_text = f"{s.get('number', idx + 1)}"
        draw.rounded_rectangle([x + 10, y + 10, x + 40, y + 36], radius=13, fill=(16, 185, 129))
        draw.text((x + 19, y + 14), badge_text, fill=(255, 255, 255), font=f_step)

        label = f"{s.get('number', idx + 1)}  {s.get('title', '').upper()}"
        draw.text((x + 2, y + thumb_h + 12), label[:26], fill=(15, 23, 42), font=f_step)
        note = s.get("description", "")
        if note:
            for li, line in enumerate(textwrap.wrap(note, width=30)[:2]):
                draw.text((x + 2, y + thumb_h + 36 + li * 17), line, fill=(71, 85, 105), font=f_desc)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path, quality=92)
    print(f"Saved stills-first strip ({count} stills, {canvas_w}x{canvas_h}) -> {out_path}")


def main():
    parser = argparse.ArgumentParser(description="Build Visual Storyboard Grid or Stills-First Approval Strip.")
    parser.add_argument("manifest", help="Path to storyboard.json")
    parser.add_argument("output", help="Output PNG/JPG path")
    parser.add_argument("--mode", choices=["grid", "strip"], default="grid")
    args = parser.parse_args()

    manifest_path = pathlib.Path(args.manifest).resolve()
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    out_path = pathlib.Path(args.output).resolve()

    if args.mode == "strip":
        render_strip(manifest, manifest_path.parent, out_path)
    else:
        render_grid(manifest, manifest_path.parent, out_path)


if __name__ == "__main__":
    main()
