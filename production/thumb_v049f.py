"""Thumbnail 049 v7 (9:16): the tank parked on a real GTA 6 road (official Extended Look frame 12:48, sunlit palm
boulevard, zoomed so the game's own car/HUD are out of frame), grounded with contact shadow, matching warm light and
road reflection; then the agreed design: 'SECRET BUNKER' / 'FREE TANK!' stack, red-ringed keypad inset with the
first code, official VI logo. Usage: python3 thumb_v049f.py <road_frame.png> <tank_cutout.png> <out.jpg>"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
ROAD, TANK, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; W, H = 1080, 1920
A = lambda n: ImageFont.truetype('/home/user/Adds/remotion-overlays/public/fonts/Anton-Regular.ttf', int(n))
GOLD, RED, PINK = (255, 196, 40), (220, 35, 45), (255, 60, 200)
src = Image.open(ROAD).convert('RGB'); ch = int(src.height * 0.78); cw = int(ch * 9 / 16); x0 = int(src.width * 0.5 - cw / 2)
bg = src.crop((x0, 0, x0 + cw, ch)).resize((W, H), Image.LANCZOS)            # top of frame: road, palms, skyline
bg = ImageEnhance.Contrast(bg).enhance(1.08); bg = ImageEnhance.Color(bg).enhance(1.12)
c = bg.convert('RGBA')
# hide the game's own car (it sits where the tank goes): clone the empty road just above it, feathered
for y_dst in (1300, 1400, 1500):
    patch = c.crop((200, 1160, 990, 1320)); fm = Image.new('L', patch.size, 0); ImageDraw.Draw(fm).rectangle((50, 45, patch.width - 50, patch.height - 45), fill=255)
    c.paste(patch, (200, y_dst), fm.filter(ImageFilter.GaussianBlur(34)))
# tank on the road
t = Image.open(TANK).convert('RGBA'); t = ImageEnhance.Contrast(t).enhance(1.1)
r, g, b, a = t.split(); t = Image.merge('RGBA', (r.point(lambda v: min(255, int(v * 1.06))), g, b.point(lambda v: int(v * .92)), a))   # warm to match the sun
tw = 1180; t = t.resize((tw, int(tw * t.height / t.width)), Image.LANCZOS); tx, ty = (W - tw) // 2 + 20, 1890 - t.height
m = Image.new('L', (W, H)); m.paste(t.getchannel('A'), (tx, ty))
sh = Image.new('L', (W, H)); sd = ImageDraw.Draw(sh); sd.polygon([(tx + 40, 1810), (tx + tw - 10, 1760), (tx + tw + 40, 1920), (tx + 10, 1920)], fill=235)
s2 = Image.new('RGBA', (W, H), (0, 0, 0, 255)); s2.putalpha(sh.filter(ImageFilter.GaussianBlur(26))); c.alpha_composite(s2)
refl = t.transpose(Image.FLIP_TOP_BOTTOM); ra = refl.getchannel('A').point(lambda v: int(v * .18)); refl.putalpha(ra)

c.alpha_composite(t, (tx, ty))
rim = ImageChops.subtract(m, ImageChops.offset(m, 6, 4)).filter(ImageFilter.GaussianBlur(2))   # sun rim on the top-left edges
rl = Image.new('RGBA', (W, H), (255, 230, 170, 255)); rl.putalpha(rim.point(lambda v: int(v * .7))); c.alpha_composite(rl)
# ground shade under/around the tracks (hides the leftover tail-lights, seats the tank)
gs = Image.new('L', (W, H)); gd = ImageDraw.Draw(gs)
for y in range(1740, H): gd.line([(0, y), (W, y)], fill=int(235 * min(1, (y - 1740) / 120)))
c = Image.composite(Image.new('RGBA', (W, H), (14, 12, 12, 255)), c, gs); c.alpha_composite(t, (tx, ty))
# ---- unified Vice City sunset grade (teal shadows, warm pink/orange highlights), like the official GTA VI art ----
import numpy as np
arr = np.asarray(c.convert('RGB')).astype(np.float32) / 255.0
lum = (0.3 * arr[..., 0] + 0.59 * arr[..., 1] + 0.11 * arr[..., 2])[..., None]
shadow = np.array([0.10, 0.22, 0.32]); high = np.array([1.00, 0.62, 0.55])
graded = arr + (1 - lum) * (shadow - arr) * 0.22 + lum * (high - arr) * 0.18
graded = np.clip((graded - 0.5) * 1.08 + 0.5, 0, 1)
c = Image.fromarray((graded * 255).astype(np.uint8)).convert('RGBA')
# soft sun light-leak from the top-left + vignette
lk = Image.new('L', (W, H)); ImageDraw.Draw(lk).ellipse((-500, -300, 700, 900), fill=255)
ll = Image.new('RGBA', (W, H), (255, 150, 110, 255)); ll.putalpha(lk.filter(ImageFilter.GaussianBlur(160)).point(lambda v: int(v * .45))); c.alpha_composite(ll)
vg = Image.new('L', (W, H)); ImageDraw.Draw(vg).ellipse((-300, -200, W + 300, H + 200), fill=255)
c = Image.composite(c, Image.new('RGBA', (W, H), (20, 6, 30, 255)), vg.filter(ImageFilter.GaussianBlur(220)))
# top shade for text
shade = Image.new('L', (W, H)); dd = ImageDraw.Draw(shade)
for y in range(720): dd.line([(0, y), (W, y)], fill=int(170 * (1 - y / 720)))
c = Image.composite(Image.new('RGBA', (W, H), (10, 8, 20, 255)), c, shade); d = ImageDraw.Draw(c)
def word(txt, y, size, fill, sw=12):
    f = A(size); w = d.textlength(txt, font=f)
    d.text(((W - w) / 2 + 7, y + 9), txt, font=f, fill=(0, 0, 0, 180)); d.text(((W - w) / 2, y), txt, font=f, fill=fill, stroke_width=sw, stroke_fill=(8, 8, 12))
def grad_word(txt, y, size, top, bot, sw=13):
    global c, d
    f = A(size); w = d.textlength(txt, font=f); x = (W - w) / 2
    d.text((x + 8, y + 10), txt, font=f, fill=(20, 0, 30, 190)); d.text((x, y), txt, font=f, fill=(20, 6, 34), stroke_width=sw, stroke_fill=(20, 6, 34))
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).text((x, y), txt, font=f, fill=255)
    bb = m.getbbox(); g = Image.new('RGB', (1, H))
    for yy in range(H):
        k = min(1, max(0, (yy - bb[1]) / max(bb[3] - bb[1], 1))); g.putpixel((0, yy), tuple(int(top[i] + (bot[i] - top[i]) * k) for i in range(3)))
    gl = g.resize((W, H)).convert('RGBA'); gl.putalpha(m); c.alpha_composite(gl)
    hl = Image.new('RGBA', (W, H), (255, 255, 255, 255)); hl.putalpha(ImageChops.subtract(m, ImageChops.offset(m, 0, 5)).point(lambda v: int(v * .5))); c.alpha_composite(hl)
    d = ImageDraw.Draw(c)
word('SECRET BUNKER', 250, 96, (255, 255, 255), 10)
grad_word('FREE TANK!', 360, 232, (255, 120, 220), (255, 150, 60))
# keypad inset (code 1), top-right of the tank
ix, iy, R = 870, 1040, 140
ins = Image.new('RGBA', (2 * R, 2 * R), (24, 26, 24, 255)); idd = ImageDraw.Draw(ins)
idd.rounded_rectangle((34, 30, 2 * R - 34, 92), 9, fill=(16, 14, 8), outline=(255, 170, 30), width=4)
f = A(48); idd.text(((2 * R - idd.textlength('010317', font=f)) / 2, 32), '010317', font=f, fill=(255, 215, 120))
for r_ in range(3):
    for k_ in range(3):
        bx = 62 + k_ * 56; by = 106 + r_ * 48; idd.rounded_rectangle((bx, by, bx + 46, by + 38), 7, fill=(70, 72, 66)); idd.text((bx + 15, by + 2), str(r_ * 3 + k_ + 1), font=A(28), fill=(220, 220, 210))
cm = Image.new('L', ins.size); ImageDraw.Draw(cm).ellipse((0, 0, 2 * R, 2 * R), fill=255)
gw = Image.new('L', (W, H)); ImageDraw.Draw(gw).ellipse((ix - R - 30, iy - R - 30, ix + R + 30, iy + R + 30), fill=255)
gl2 = Image.new('RGBA', (W, H), (255, 80, 160, 255)); gl2.putalpha(gw.filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * .55))); c.alpha_composite(gl2); d = ImageDraw.Draw(c)
d.ellipse((ix - R - 14, iy - R - 14, ix + R + 14, iy + R + 14), fill=(255, 70, 170)); c.paste(ins, (ix - R, iy - R), cm)
vi = Image.open('/tmp/claude-0/-home-user-Adds/2286a8c0-ed81-596f-88c3-0b00ce15c5a6/scratchpad/th43/vi_logo.png').convert('RGBA')
vi = vi.resize((190, int(190 * vi.height / vi.width)), Image.LANCZOS); c.alpha_composite(vi, (40, 40))
c.convert('RGB').save(OUT, quality=93); print('saved', OUT)
