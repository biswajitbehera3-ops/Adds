"""Thumbnail 049 v5 (9:16), text stack styled on ZoneX/Arekkz tank-bunker thumbnails. Based on v4: Rockstar's official GTA VI cover art as the full background (kept as is, only a dark
fade at the bottom for legibility), 'FREE TANK' under the cover logo, the user's tank small at the bottom with a gold
glow, and a small red-ringed keypad inset with the first code. Usage: python3 thumb_v049d.py <tank_cutout.png> <out.jpg>"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
TANK, OUT = sys.argv[1], sys.argv[2]; W, H = 1080, 1920
A = lambda n: ImageFont.truetype('/home/user/Adds/remotion-overlays/public/fonts/Anton-Regular.ttf', int(n))
GOLD, RED = (255, 196, 40), (220, 35, 45)
c = Image.open('/tmp/claude-0/-home-user-Adds/2286a8c0-ed81-596f-88c3-0b00ce15c5a6/scratchpad/art/full/Official_Cover_Art/Official_Cover_Art_portrait.jpg').convert('RGB').resize((W, H)).convert('RGBA')
fade = Image.new('L', (W, H)); fd = ImageDraw.Draw(fade)
for y in range(1180, H): fd.line([(0, y), (W, y)], fill=int(225 * min(1, (y - 1180) / 380)))
c = Image.composite(Image.new('RGBA', (W, H), (14, 8, 24, 255)), c, fade); d = ImageDraw.Draw(c)
def word(txt, y, size, fill):
    f = A(size); w = d.textlength(txt, font=f)
    d.text(((W - w) / 2 + 8, y + 10), txt, font=f, fill=(0, 0, 0, 180))
    d.text(((W - w) / 2, y), txt, font=f, fill=fill, stroke_width=12, stroke_fill=(8, 8, 12))
# text stack in the style of the best tank/bunker thumbnails: small white label, huge magenta word, huge white word
def word_at(txt, x, y, size, fill, sw=12):
    f = A(size); d.text((x + 7, y + 9), txt, font=f, fill=(0, 0, 0, 180)); d.text((x, y), txt, font=f, fill=fill, stroke_width=sw, stroke_fill=(8, 8, 12))
word('SECRET BUNKER', 1215, 92, (255, 255, 255))
word('FREE TANK!', 1320, 200, (255, 60, 200))
# small tank with gold backlight
t = Image.open(TANK).convert('RGBA'); t = ImageEnhance.Contrast(t).enhance(1.1)
tw = 560; t = t.resize((tw, int(tw * t.height / t.width)), Image.LANCZOS); tx, ty = 430, 1860 - t.height
m = Image.new('L', (W, H)); m.paste(t.getchannel('A'), (tx, ty))
g = m.filter(ImageFilter.GaussianBlur(22)).point(lambda v: int(v * .7)); gl = Image.new('RGBA', (W, H), (255, 190, 70, 255)); gl.putalpha(g); c.alpha_composite(gl)
sh = Image.new('L', (W, H)); ImageDraw.Draw(sh).ellipse((tx + 20, 1820, tx + tw - 20, 1890), fill=200)
shl = Image.new('RGBA', (W, H), (0, 0, 0, 255)); shl.putalpha(sh.filter(ImageFilter.GaussianBlur(18))); c.alpha_composite(shl)
c.alpha_composite(t, (tx, ty))
edge = ImageChops.subtract(m, ImageChops.offset(m, 0, 4)).filter(ImageFilter.GaussianBlur(1.2)); el = Image.new('RGBA', (W, H), (255, 214, 130, 255)); el.putalpha(edge.point(lambda v: int(v * .8))); c.alpha_composite(el)
# small red-ringed keypad inset (code 1)
ix, iy, R = 210, 1690, 135; d = ImageDraw.Draw(c)
ins = Image.new('RGBA', (2 * R, 2 * R), (24, 26, 24, 255)); idd = ImageDraw.Draw(ins)
idd.rounded_rectangle((32, 30, 2 * R - 32, 90), 9, fill=(16, 14, 8), outline=(255, 170, 30), width=4)
f = A(46); idd.text(((2 * R - idd.textlength('010317', font=f)) / 2, 32), '010317', font=f, fill=(255, 215, 120))
for r_ in range(3):
    for k_ in range(3):
        bx = 60 + k_ * 54; by = 104 + r_ * 46; idd.rounded_rectangle((bx, by, bx + 44, by + 36), 7, fill=(70, 72, 66)); idd.text((bx + 15, by + 2), str(r_ * 3 + k_ + 1), font=A(26), fill=(220, 220, 210))
cm = Image.new('L', ins.size); ImageDraw.Draw(cm).ellipse((0, 0, 2 * R, 2 * R), fill=255)
d.ellipse((ix - R - 14, iy - R - 14, ix + R + 14, iy + R + 14), fill=RED); c.paste(ins, (ix - R, iy - R), cm)
c.convert('RGB').save(OUT, quality=93); print('saved', OUT)
