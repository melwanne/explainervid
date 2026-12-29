#!/usr/bin/env python3
"""
Assemble individually generated high-resolution character panels into a clean,
non-clipping contact sheet (with matching silhouettes & labels) using Pillow.

Usage:
  python3 core/scripts/stitch-cast.py --manifest projects/<name>/out/cast-panels/manifest.json --out projects/<name>/out/cast.png
"""
import argparse
import json
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

BG_DEFAULT = (230, 222, 208)  # #e6ded0 warm parchment
INK = (26, 21, 20)            # #1a1514
MUTED = (62, 54, 48)


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def fit_into(img: Image.Image, max_w: int, max_h: int) -> Image.Image:
    w, h = img.size
    if w <= 0 or h <= 0:
        return img
    scale = min(max_w / w, max_h / h)
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    return img.resize((nw, nh), Image.Resampling.LANCZOS)


def draw_centered_label(draw: ImageDraw.ImageDraw, cx: int, y: int, text: str, font: ImageFont.ImageFont, max_w: int):
    # Wrap cleanly so labels never clip or overflow their column
    words = text.upper().split()
    lines, cur = [], []
    for word in words:
        test = " ".join(cur + [word])
        bbox = draw.textbbox((0, 0), test, font=font)
        if cur and (bbox[2] - bbox[0]) > max_w:
            lines.append(" ".join(cur))
            cur = [word]
        else:
            cur.append(word)
    if cur:
        lines.append(" ".join(cur))
    cy = y
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=font)
        lw = bbox[2] - bbox[0]
        lh = bbox[3] - bbox[1]
        draw.text((cx - lw // 2, cy), line, fill=INK, font=font)
        cy += lh + 6
    return cy


def make_silhouette(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    alpha = rgba.split()[3]
    sil = Image.new("RGBA", rgba.size, (0, 0, 0, 0))
    solid = Image.new("RGBA", rgba.size, (*INK, 255))
    sil.paste(solid, (0, 0), alpha)
    return sil


def stitch(manifest_path: Path, out_path: Path):
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    base_dir = manifest_path.parent
    characters = data.get("characters", [])
    sheet_w = int(data.get("width", 1920))
    pad = 72
    col_gap = 40
    row_gap = 46

    title_font = load_font(86, bold=True)
    subtitle_font = load_font(30, bold=True)
    counts_font = load_font(23, bold=False)
    label_font = load_font(22, bold=True)

    bg = tuple(data.get("bg", BG_DEFAULT))

    # Measure total height first so nothing ever gets cropped at the bottom
    y_cursor = pad
    sections = []
    for ch in characters:
        poses = ch.get("poses", [])
        closeups = ch.get("closeups", [])
        n_pose_cols = max(1, len(poses))
        n_close_cols = max(1, len(closeups))
        pose_col_w = (sheet_w - 2 * pad - col_gap * (n_pose_cols - 1)) // n_pose_cols
        close_col_w = (sheet_w - 2 * pad - col_gap * (n_close_cols - 1)) // n_close_cols

        pose_h = 460
        sil_h = 310
        close_h = 360

        header_h = 185
        if ch.get("seed") is not None:
            header_h += 32
        row1_h = pose_h + 62
        row2_h = sil_h + 62
        row3_h = (close_h + 62) if closeups else 0

        sec_h = header_h + row1_h + row_gap + row2_h + (row_gap + row3_h if closeups else 0) + 40
        sections.append((ch, y_cursor, pose_col_w, close_col_w, pose_h, sil_h, close_h, header_h, row1_h, row2_h))
        y_cursor += sec_h

    total_h = y_cursor + pad
    canvas = Image.new("RGBA", (sheet_w, total_h), (*bg, 255))
    draw = ImageDraw.Draw(canvas)

    for ch, sy, pose_col_w, close_col_w, pose_h, sil_h, close_h, header_h, row1_h, row2_h in sections:
        name = ch.get("name", "CHARACTER").upper()
        subtitle = ch.get("subtitle", "CHARACTER DESIGN SHEET").upper()
        counts = ch.get("counts", "")
        seed = ch.get("seed")

        draw.text((pad, sy), name, fill=INK, font=title_font)
        draw.text((pad, sy + 94), subtitle, fill=INK, font=subtitle_font)
        cy = sy + 136
        if counts:
            max_cw = sheet_w - 2 * pad
            words = f"Counts: {counts}".split()
            lines_c, cur_c = [], []
            for word in words:
                test = " ".join(cur_c + [word])
                tb = draw.textbbox((0, 0), test, font=counts_font)
                if cur_c and (tb[2] - tb[0]) > max_cw:
                    lines_c.append(" ".join(cur_c))
                    cur_c = [word]
                else:
                    cur_c.append(word)
            if cur_c:
                lines_c.append(" ".join(cur_c))
            for lc in lines_c:
                draw.text((pad, cy), lc, fill=MUTED, font=counts_font)
                cy += 30
        if seed is not None:
            draw.text((pad, cy), f"Locked Seed: {seed}", fill=MUTED, font=counts_font)

        # Row 1: High-res pose panels
        r1_y = sy + header_h
        poses = ch.get("poses", [])
        for idx, pose in enumerate(poses):
            p_path = base_dir / pose["file"]
            img = Image.open(p_path).convert("RGBA")
            fitted = fit_into(img, pose_col_w, pose_h)
            col_x = pad + idx * (pose_col_w + col_gap)
            px = col_x + (pose_col_w - fitted.size[0]) // 2
            py = r1_y + (pose_h - fitted.size[1])
            canvas.alpha_composite(fitted, (px, py))
            draw_centered_label(draw, col_x + pose_col_w // 2, r1_y + pose_h + 16, pose["label"], label_font, pose_col_w - 8)

        # Row 2: Solid silhouette panels
        r2_y = r1_y + row1_h + row_gap
        for idx, pose in enumerate(poses):
            if pose.get("silhouetteFile"):
                sil = Image.open(base_dir / pose["silhouetteFile"]).convert("RGBA")
            else:
                sil = make_silhouette(Image.open(base_dir / pose["file"]))
            fitted = fit_into(sil, pose_col_w, sil_h)
            col_x = pad + idx * (pose_col_w + col_gap)
            px = col_x + (pose_col_w - fitted.size[0]) // 2
            py = r2_y + (sil_h - fitted.size[1])
            canvas.alpha_composite(fitted, (px, py))
            draw_centered_label(draw, col_x + pose_col_w // 2, r2_y + sil_h + 16, f"{pose['label']} silhouette", label_font, pose_col_w - 8)

        # Row 3: High-res macro close-ups
        closeups = ch.get("closeups", [])
        if closeups:
            r3_y = r2_y + row2_h + row_gap
            for idx, cu in enumerate(closeups):
                c_path = base_dir / cu["file"]
                img = Image.open(c_path).convert("RGBA")
                fitted = fit_into(img, close_col_w, close_h)
                col_x = pad + idx * (close_col_w + col_gap)
                px = col_x + (close_col_w - fitted.size[0]) // 2
                py = r3_y + (close_h - fitted.size[1])
                canvas.alpha_composite(fitted, (px, py))
                draw_centered_label(draw, col_x + close_col_w // 2, r3_y + close_h + 16, cu["label"], label_font, close_col_w - 8)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(out_path, "PNG")
    print(f"Stitched contact sheet ({sheet_w}x{total_h}): {out_path}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", required=True, type=Path)
    ap.add_argument("--out", required=True, type=Path)
    args = ap.parse_args()
    stitch(args.manifest, args.out)


if __name__ == "__main__":
    main()
