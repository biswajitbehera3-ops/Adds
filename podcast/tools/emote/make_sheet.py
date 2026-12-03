import sys
from PIL import Image, ImageDraw, ImageFont
S, D = sys.argv[1], sys.argv[2]
names = [("neutral","Neutral"),("talk","Talking"),("laugh","Laugh"),("eureka","Eureka!"),("smug","Smug / wink"),
         ("think","Thinking"),("shock","Shock"),("scared","Nervous"),("angry","Worried"),("sad","Sad"),
         ("cry","Upset"),("turn_L","3/4 left"),("turn_R","3/4 right"),("look_up","Look up"),("look_down","Look down")]
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
big, small = ImageFont.truetype(F, 54), ImageFont.truetype(F, 26)
hero = Image.open(f"{D}/reference_user.jpg").convert("RGB")
hero = hero.crop((0, 0, hero.width, hero.height - 110))          # drop the generator's corner mark
hero = hero.resize((int(hero.width * 1500 / hero.height), 1500), Image.LANCZOS)
T = 300; cols = 5
W = hero.width + 60 + cols * (T + 16) + 40; H = 1500 + 200
sheet = Image.new("RGB", (W, H), "#F6F1E7"); d = ImageDraw.Draw(sheet)
d.rectangle((0, 0, W, 110), fill="#111418")
d.text((40, 26), "THE GENIUS (candidate) — character sheet", font=big, fill="#FFC83D")
sheet.paste(hero, (40, 150)); d.text((40, 150 + 1500 - 0 + 8), "", font=small)
x0 = hero.width + 100
for i, (k, lab) in enumerate(names):
    im = Image.open(f"{S}/gent_exp/exp_{k}.jpg").convert("RGB")
    im = im.crop((460, 180, 1020, 740)).resize((T, T), Image.LANCZOS)
    x = x0 + (i % cols) * (T + 16); y = 150 + (i // cols) * (T + 70)
    sheet.paste(im, (x, y)); d.text((x, y + T + 8), lab, font=small, fill="#111418")
y = 150 + 3 * (T + 70) + 20
lock = ["LOCKS: dark wavy-curly hair swept up · round tortoiseshell glasses · thick dark brows",
        "long straight nose · clean-shaven · warm closed smile · lean, upright",
        "charcoal herringbone tweed blazer · rust-orange crew-neck sweater · light blue collar shirt",
        "dark charcoal trousers · brown leather penny loafers · spiral notepad + pen"]
for j, t in enumerate(lock): d.text((x0, y + j * 40), t, font=small, fill="#1F3B2D")
sheet.save(f"{D}/sheet/gentleman_character_sheet.jpg", quality=92); print(sheet.size)
