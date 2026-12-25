"""
Cuts the 3D salon out of its flat backdrop so it floats on the app's glow (Live tab):
  python3 scripts/make-floor.py assets/live/plate2.webp assets/live/floor.webp
The outline follows the room's walls; where the picture itself is cropped (top and bottom) it fades out.
"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
W, H = im.size
S = 4
# The room's outer edge, in picture pixels.
edge = [(12, 156), (356, 0), (526, 0), (958, 202), (958, 436), (650, 565), (356, 565), (12, 371)]
m = Image.new("L", (W * S, H * S), 0)
ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in edge], fill=255)
m = m.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.6))
fade = Image.new("L", (1, H), 255)
for y in range(H):
    t = min(1, y / 46)
    b = min(1, (H - 1 - y) / 34)
    k = min(t, b)
    fade.putpixel((0, y), round(255 * k * k * (3 - 2 * k)))
m = ImageChops.multiply(m, fade.resize((W, H)))
im.putalpha(m)
im.save(out, "WEBP", quality=88, alpha_quality=95, method=6)
print(out, im.size)
