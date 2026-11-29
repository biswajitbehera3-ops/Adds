"""Thumbnail 049 v6 (9:16) in the PS5Trophies style: a big tank over a real Leonida scene, a purple gradient panel
with the GTA VI logo, a yellow two-level title ('SECRET BUNKER' / huge 'FREE TANK'), a white subline and the channel
name. Background: official Rockstar screenshot (Mount Kalaga forest = the Big Pine bunker area), lightly blurred.
Usage: python3 thumb_v049e.py <tank_cutout.png> <out.jpg>"""
import sys, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
TANK, OUT = sys.argv[1], sys.argv[2]; W, H = 1080, 1920
A = lambda n: ImageFont.truetype('/home/user/Adds/remotion-overlays/public/fonts/Anton-Regular.ttf', int(n))
I = lambda n: ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf', int(n))
YEL = (255, 206, 40)
SH = '/tmp/claude-0/-home-user-Adds/2286a8c0-ed81-596f-88c3-0b00ce15c5a6/scratchpad/shots/'
bgp = glob.glob(SH + '**/Mount_Kalaga_National_Park_03.jpg', recursive=True)[0]
bg = Image.open(bgp).convert('RGB'); h = bg.height; w = int(h * 9 / 16); x0 = int(bg.width * .5 - w / 2)
bg = bg.crop((x0, 0, x0 + w, h)).resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3))
bg = ImageEnhance.Brightness(bg).enhance(.85); c = bg.convert('RGBA')
# big tank, upper-middle, with ground shadow and a soft light halo so it reads against the scene
t = Image.open(TANK).convert('RGBA'); t = ImageEnhance.Contrast(t).enhance(1.12); t = ImageEnhance.Color(t).enhance(1.08)
tw = 1220; t = t.resize((tw, int(tw * t.height / t.width)), Image.LANCZOS); tx, ty = (W - tw) // 2 + 40, 1290 - t.height
m = Image.new('L', (W, H)); m.paste(t.getchannel('A'), (tx, ty))
halo = Image.new('RGBA', (W, H), (255, 240, 210, 255)); halo.putalpha(m.filter(ImageFilter.GaussianBlur(30)).point(lambda v: int(v * .45))); c.alpha_composite(halo)
sh = Image.new('L', (W, H)); ImageDraw.Draw(sh).ellipse((tx + 60, 1230, tx + tw - 60, 1340), fill=210)
s2 = Image.new('RGBA', (W, H), (0, 0, 0, 255)); s2.putalpha(sh.filter(ImageFilter.GaussianBlur(22))); c.alpha_composite(s2)
c.alpha_composite(t, (tx, ty))
# purple gradient panel (bottom), fading up into the image like the PS5Trophies left panel
panel = Image.new('RGBA', (W, H)); pd = ImageDraw.Draw(panel)
for y in range(H):
    if y > 1120:
        k = min(1, (y - 1120) / 260); r = int(70 + 40 * (y - 1120) / 800); pd.line([(0, y), (W, y)], fill=(r, 24, 120, int(245 * k)))
c.alpha_composite(panel); c.alpha_composite(t, (tx, ty)); d = ImageDraw.Draw(c)   # tank sits on the panel edge
vi = Image.open('/tmp/claude-0/-home-user-Adds/2286a8c0-ed81-596f-88c3-0b00ce15c5a6/scratchpad/th43/vi_logo.png').convert('RGBA')
vi = vi.resize((250, int(250 * vi.height / vi.width)), Image.LANCZOS); c.alpha_composite(vi, (60, 60)); d = ImageDraw.Draw(c)
def txt(t_, x, y, size, fill, sw=8):
    f = A(size); d.text((x + 5, y + 7), t_, font=f, fill=(20, 0, 40, 190)); d.text((x, y), t_, font=f, fill=fill, stroke_width=sw, stroke_fill=(40, 10, 70))
txt('SECRET BUNKER', 70, 1360, 104, YEL)
txt('FREE TANK', 70, 1470, 230, YEL, 10)
txt('ALL 3 CODES', 76, 1790, 64, (255, 255, 255), 6)
f = I(36); lab = 'Wanted Intel'; d.text((W - 70 - d.textlength(lab, font=f), 1828), lab, font=f, fill=(230, 210, 255))
c.convert('RGB').save(OUT, quality=93); print('saved', OUT)
