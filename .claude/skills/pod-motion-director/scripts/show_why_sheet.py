#!/usr/bin/env python3
"""Build the owner's "show why" sheet: reference frame vs our frame, the line, why it fits, why not the runner-up.

    python3 -I scripts/show_why_sheet.py rows.json out.jpg

rows.json = [
  {"beat": "0:05 · Ginny", "line": "543… lagbhag 816",
   "ref": "assets/reference-frames/ts11_race_to_majority_hemicycle.jpg", "ref_label": "Think School · race to majority",
   "ours": "path/to/our_snapshot.png",
   "why": "Growth is the point; dots make 273 new seats visible.",
   "not": "Runner-up big-number slam: shows the number, not the scale."}
]
"ours" may be omitted (planned, not built yet) — a placeholder box is drawn.
"""
import json, sys, textwrap
from PIL import Image, ImageDraw, ImageFont

W, PAD, IMG_W, IMG_H = 1920, 32, 640, 360
INK, PAPER, YES, MUTED = (17, 20, 24), (246, 241, 231), (226, 188, 63), (91, 100, 112)


def font(size, bold=False):
    for name in (["Inter-Bold.ttf", "DejaVuSans-Bold.ttf"] if bold else ["Inter-Regular.ttf", "DejaVuSans.ttf"]):
        for base in ("/usr/share/fonts/truetype/inter/", "/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/", ""):
            try:
                return ImageFont.truetype(base + name, size)
            except OSError:
                pass
    return ImageFont.load_default()


def fit(path):
    im = Image.open(path).convert("RGB")
    im.thumbnail((IMG_W, IMG_H))
    box = Image.new("RGB", (IMG_W, IMG_H), (230, 225, 214))
    box.paste(im, ((IMG_W - im.width) // 2, (IMG_H - im.height) // 2))
    return box


def main():
    rows = json.load(open(sys.argv[1]))
    row_h = IMG_H + 2 * PAD
    sheet = Image.new("RGB", (W, 120 + row_h * len(rows)), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, 36), "Why this graphic — reference vs ours", font=font(44, True), fill=INK)
    f_b, f_t, f_s = font(30, True), font(26), font(22)
    for i, r in enumerate(rows):
        y = 120 + i * row_h
        d.line([(PAD, y), (W - PAD, y)], fill=(210, 203, 188), width=2)
        sheet.paste(fit(r["ref"]), (PAD, y + PAD))
        lab = r.get("ref_label", "reference")
        d.rectangle([PAD, y + PAD + IMG_H - 36, PAD + 16 + int(d.textlength(lab, font=f_s)), y + PAD + IMG_H], fill=INK)
        d.text((PAD + 8, y + PAD + IMG_H - 32), lab, font=f_s, fill=(255, 255, 255))
        x2 = PAD * 2 + IMG_W
        if r.get("ours"):
            sheet.paste(fit(r["ours"]), (x2, y + PAD))
        else:
            d.rectangle([x2, y + PAD, x2 + IMG_W, y + PAD + IMG_H], outline=MUTED, width=3)
            d.text((x2 + 24, y + PAD + IMG_H // 2 - 14), "ours: planned, not built yet", font=f_t, fill=MUTED)
        x3, ty = x2 + IMG_W + PAD, y + PAD
        d.rectangle([x3, ty, x3 + 10, ty + 40], fill=YES)
        d.text((x3 + 20, ty), r.get("beat", ""), font=f_b, fill=INK)
        ty += 52
        for label, key, f in (("Line", "line", f_t), ("Why", "why", f_t), ("Not the runner-up", "not", f_t)):
            d.text((x3, ty), label, font=f_s, fill=MUTED)
            ty += 28
            for ln in textwrap.wrap(r.get(key, ""), 36):
                d.text((x3, ty), ln, font=f, fill=INK)
                ty += 32
            ty += 8
    sheet.save(sys.argv[2], quality=88)
    print(sys.argv[2], sheet.size)


if __name__ == "__main__":
    main()
