"""Thumbnail 049 v3 (9:16) around the user's supplied tank image (cut out with BiRefNet), styled on this week's top
tank/bunker thumbnails (research/thumbnails-tank-2026-11-28.md): tank big and front-on, a bunker doorway glowing with
golden light behind it, light rays + haze, 2 words, a red-ringed keypad inset with the first code, VI logo.
The background is kept dark and graphic (door silhouettes, glow) so the rendered tank sits naturally in it.
Usage: python3 thumb_v049c.py <tank_cutout.png> <out.jpg>"""
import sys, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
TANK, OUT = sys.argv[1], sys.argv[2]; W, H = 1080, 1920
A = lambda n: ImageFont.truetype('/home/user/Adds/remotion-overlays/public/fonts/Anton-Regular.ttf', int(n))
GOLD, RED = (255, 196, 40), (220, 35, 45); random.seed(4)
def vgrad(top, bot, y0, y1):
    g = Image.new('RGB', (1, H))
    for y in range(H):
        k = min(1, max(0, (y - y0) / max(y1 - y0, 1))); g.putpixel((0, y), tuple(int(top[i] + (bot[i] - top[i]) * k) for i in range(3)))
    return g.resize((W, H))
c = vgrad((14, 18, 24), (8, 9, 10), 0, H).convert('RGBA')
def add(col, m): l = Image.new('RGBA', (W, H), col); l.putalpha(m); c.alpha_composite(l)
# warm backlight from inside the bunker
g = Image.new('L', (W, H)); ImageDraw.Draw(g).ellipse((120, 640, 960, 1400), fill=255); add((255, 170, 60, 255), g.filter(ImageFilter.GaussianBlur(120)).point(lambda v: int(v * .95)))
g = Image.new('L', (W, H)); ImageDraw.Draw(g).ellipse((300, 780, 780, 1220), fill=255); add((255, 226, 150, 255), g.filter(ImageFilter.GaussianBlur(80)).point(lambda v: int(v * .8)))
r = Image.new('L', (W, H)); rd = ImageDraw.Draw(r)                          # light rays
for k in range(16):
    a = k * math.pi / 8 + 0.1; rd.polygon([(540, 1000), (540 + 1500 * math.cos(a - .05), 1000 + 1500 * math.sin(a - .05)), (540 + 1500 * math.cos(a + .05), 1000 + 1500 * math.sin(a + .05))], fill=70)
add((255, 210, 120, 255), r.filter(ImageFilter.GaussianBlur(14)))
# bunker doorway in silhouette: thick concrete frame + half-open blast doors, hazard stripes catching the light
d = ImageDraw.Draw(c)
frame = Image.new('L', (W, H)); fd = ImageDraw.Draw(frame)
fd.rectangle((0, 560, 150, 1500), fill=255); fd.rectangle((930, 560, W, 1500), fill=255); fd.rectangle((0, 560, W, 680), fill=255)
add((26, 28, 30, 255), frame)
for side in (-1, 1):                                                        # opened blast doors (perspective)
    x0 = 150 if side < 0 else 930; x1 = x0 - side * 120
    d.polygon([(x0, 680), (x1, 720), (x1, 1460), (x0, 1500)], fill=(40, 42, 44))
    for y in (840, 1000, 1160, 1320): d.line([(x0, y), (x1, y + 30)], fill=(58, 60, 62), width=4)
    d.line([(x1, 720), (x1, 1460)], fill=(255, 190, 90), width=5)          # rim light on the door edge
for x in range(0, W, 64):                                                   # hazard stripe on the lintel
    d.polygon([(x, 650), (x + 32, 650), (x + 52, 680), (x + 20, 680)], fill=(230, 180, 40))
d.line([(150, 680), (930, 680)], fill=(255, 200, 100), width=4)
# floor: dark concrete with a warm light pool
c.alpha_composite(Image.merge('RGBA', (*[Image.new('L', (W, H), v) for v in (20, 20, 22)], Image.new('L', (W, H), 0).point(lambda v: 0))))
fl = Image.new('L', (W, H)); ImageDraw.Draw(fl).rectangle((0, 1400, W, H), fill=255); add((18, 18, 20, 255), fl)
pool = Image.new('L', (W, H)); ImageDraw.Draw(pool).ellipse((60, 1360, 1020, 1700), fill=255); add((190, 140, 70, 255), pool.filter(ImageFilter.GaussianBlur(70)).point(lambda v: int(v * .55)))
# ---- the tank ----
t = Image.open(TANK).convert('RGBA'); t = ImageEnhance.Contrast(t).enhance(1.12); t = ImageEnhance.Color(t).enhance(1.1)
tw = 1060; t = t.resize((tw, int(tw * t.height / t.width)), Image.LANCZOS)
tx, ty = (W - tw) // 2, 1470 - t.height
sh = Image.new('L', (W, H)); ImageDraw.Draw(sh).ellipse((60, 1400, 1020, 1530), fill=255); add((0, 0, 0, 255), sh.filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * .85)))
a = t.getchannel('A')
rim = Image.new('L', (W, H)); rim.paste(a, (tx, ty))
glow = rim.filter(ImageFilter.GaussianBlur(20)).point(lambda v: int(v * .55)); add((255, 196, 80, 255), glow)   # gold backlight halo
c.alpha_composite(t, (tx, ty))
edge = ImageChops.subtract(rim, ImageChops.offset(rim, 0, 5)).filter(ImageFilter.GaussianBlur(1.5)); add((255, 214, 130, 255), edge.point(lambda v: int(v * .8)))
# warm haze / dust at ground level in front of the tank
hz = Image.new('L', (W, H)); hd = ImageDraw.Draw(hz)
for _ in range(26):
    x = random.uniform(-80, 1160); y = random.uniform(1380, 1560); rr = random.uniform(80, 200); hd.ellipse((x - rr, y - rr * .4, x + rr, y + rr * .4), fill=random.randint(30, 70))
add((210, 180, 140, 255), hz.filter(ImageFilter.GaussianBlur(30)))
# vignette
v = Image.new('L', (W, H)); ImageDraw.Draw(v).ellipse((-260, -160, W + 260, H + 160), fill=255); v = v.filter(ImageFilter.GaussianBlur(200))
c = Image.composite(c, Image.new('RGBA', (W, H), (0, 0, 0, 255)), v); d = ImageDraw.Draw(c)
# ---- text ----
def word(txt, y, size, fill):
    f = A(size); w = d.textlength(txt, font=f)
    d.text(((W - w) / 2 + 8, y + 10), txt, font=f, fill=(0, 0, 0, 170))
    d.text(((W - w) / 2, y), txt, font=f, fill=fill, stroke_width=12, stroke_fill=(8, 8, 12))
word('FREE', 150, 230, (255, 255, 255)); word('TANK', 370, 280, GOLD)
# ---- red-ringed keypad inset ----
ix, iy, R = 860, 1715, 155
ins = Image.new('RGBA', (2 * R, 2 * R), (24, 26, 24, 255)); idd = ImageDraw.Draw(ins)
idd.rounded_rectangle((40, 36, 2 * R - 40, 104), 10, fill=(16, 14, 8), outline=(255, 170, 30), width=4)
f = A(54); idd.text(((2 * R - idd.textlength('010317', font=f)) / 2, 36), '010317', font=f, fill=(255, 215, 120))
for rr_ in range(3):
    for kk in range(3):
        bx = 68 + kk * 62; by = 122 + rr_ * 54; idd.rounded_rectangle((bx, by, bx + 50, by + 42), 8, fill=(70, 72, 66)); idd.text((bx + 17, by + 3), str(rr_ * 3 + kk + 1), font=A(30), fill=(220, 220, 210))
cm = Image.new('L', ins.size); ImageDraw.Draw(cm).ellipse((0, 0, 2 * R, 2 * R), fill=255)
d.ellipse((ix - R - 16, iy - R - 16, ix + R + 16, iy + R + 16), fill=RED); c.paste(ins, (ix - R, iy - R), cm); d = ImageDraw.Draw(c)
d.line([(560, 1640), (660, 1690)], fill=RED, width=18); d.polygon([(640, 1720), (690, 1668), (700, 1722)], fill=RED)
# ---- official VI logo ----
vi = Image.open('/tmp/claude-0/-home-user-Adds/2286a8c0-ed81-596f-88c3-0b00ce15c5a6/scratchpad/th43/vi_logo.png').convert('RGBA')
vi = vi.resize((200, int(200 * vi.height / vi.width)), Image.LANCZOS); c.alpha_composite(vi, (40, 40))
c.convert('RGB').save(OUT, quality=93); print('saved', OUT)
