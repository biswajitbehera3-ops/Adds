"""EP01 cold open beat sheet: one row per beat, times measured (ffmpeg silencedetect) on the made HeyGen clips.
Writes BEAT_SHEET_COLD_OPEN.md and beat_sheet_cold_open.jpg next to this file."""
import os, subprocess, textwrap
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); EP = os.path.dirname(H); ST = EP + '/studio-tests'
MO = EP + '/../../reference/motion-options/handdrawn'
OFF = {'c01': 0.0, 'c02': 10.56, 'c03': 16.92, 'c04': 28.72, 'c05': 34.64}
# crop boxes on the 1920x1088 studio frame
CROP = {'wide': None, 'cu_ginny': (150, 180, 1056, 594), 'cu_kenny': (780, 200, 1056, 594)}
# (id, program t0, t1, who, words, shot, shot_src (clip, sec, crop) or board frame, graphic, big word, why)
B = [
 ('1', 0.00, 2.48, 'KENNY', 'Ginny… aaj main mobile dekh raha tha —', 'wide', ('c01', 1.2, 'wide'), '—', '—',
  'Opens on the studio, Kenny scrolling: the viewer meets the show first.'),
 ('2', 2.48, 4.91, 'KENNY', 'ek delimitation bill pass hua hai. Tujhe pata hai kya?', 'wide + phone slip', ('c01', 3.4, 'wide'),
  'NEW · hand-drawn phone slip pops in at the free space top-centre (not over a face): headline "Delimitation bill PASSED"', 'PASSED',
  'Shows what he is reading; first change on screen at 2.5 s.'),
 ('3', 5.76, 10.56, 'GINNY', 'Haan bhai! Woh bill… Lok Sabha ki seats… unko badhane ke liye hai.', 'wide', ('c01', 8.0, 'wide'),
  'NEW · at "badhane" a hand-written "Lok Sabha seats ↑" writes on under the table line', 'SEATS ↑',
  'Without it the studio holds 8 s with no change (rule: change every 2-4 s).'),
 ('4', 10.56, 12.13, 'KENNY', 'Badhane ke liye? Kitni?', 'wide', ('c02', 0.9, 'wide'), '—', '—',
  'A short question: keep it wide (edit rules), the next beat answers it.'),
 ('5', 13.07, 16.92, 'GINNY', 'Abhi hain 543… aur ab hongi lagbhag 816.', 'BOARD 1 (full frame)', ('board', 'b1', 7.4),
  'Board 1, re-timed to the voice: 543 + grey seats on "543" (13.1 s), arrow in the pause, 816 + yellow seats on "816" (≈15.9 s), ring at the end',
  '816', 'The number IS the beat. CHANGE: replaces the close-up on Ginny planned at "816".'),
 ('6', 17.0, 19.41, 'KENNY', 'Itni saari?! Par kyun?', 'close-up Kenny', ('c03', 1.4, 'cu_kenny'), '—', '—',
  'Reaction straight off the board: surprise on his face (edit rules).'),
 ('7', 20.09, 28.72, 'GINNY', 'Kyunki 1971 mein… 55 crore log the. Aaj lagbhag 140 crore hain… aur seats? Ab bhi wahi 543.',
  'BOARD 2 (full frame)', ('board', 'b2', 8.7),
  'Board 2, re-timed: 1971 side on "1971" (20.1), 140 crore side on "aaj" (24.0), "still 543 seats" on "aur seats" (26.2), red circle on "543" (27.8). FIX: Kenny sticker removed (his line came before)',
  'still 543', 'The core fact. CHANGE: replaces the wide shot planned here. Three changes inside 8.6 s keep it moving.'),
 ('8', 29.05, 32.20, 'KENNY', 'Achha… toh mere vote ka kya hoga? Chhota hoga ya bada?', 'close-up Kenny', ('c04', 2.4, 'cu_kenny'),
  'NEW · at "chhota ya bada" the episode question writes on beside him: "Your vote: smaller or bigger?"', 'YOUR VOTE?',
  'The title question of the episode; it must stay on screen long enough to read.'),
 ('9', 32.84, 34.32, 'GINNY', 'Yahi toh aaj samjhenge.', 'wide', ('c04', 4.8, 'wide'), '—', '—', 'Release: back to both of them.'),
 ('10', 34.64, 36.30, 'KENNY', 'Namaste doston! Main Kenny —', 'wide (channel)', ('c05', 0.8, 'wide'),
  'NEW · hand-drawn name tag "KENNY · the questioner" (paper + tape) under him', 'KENNY', 'Channel moment = wide (your rule). New viewers learn who is who.'),
 ('11', 37.20, 41.84, 'GINNY', 'aur main Ginny. Aur ye hai Kenny and Ginny: badi news, seedhi bhasha mein.', 'wide (channel)', ('c05', 5.0, 'wide'),
  'NEW · name tag "GINNY · the genius" on "Ginny"; then the show title "Kenny & Ginny" writes on top-centre on "Kenny and Ginny", tagline "big news, simple words" underlined yellow',
  'Kenny & Ginny', 'The show\'s name, drawn in the same pen: the brand moment.'),
 ('12', 42.0, 46.0, 'KENNY', 'Seedhi bhasha? Ye toh college mein canteen ka bill bhi nahi samjha paaya tha!', 'wide → close-up Ginny on "canteen ka bill"', None,
  '— (the joke lives on the faces)', '—', 'NOT MADE YET (clip 6). Times are estimates.'),
 ('13', 46.0, 48.0, 'GINNY', 'Woh bill tune chhupaya tha!', 'wide, both laugh', None, '—', '—', 'NOT MADE YET (clip 6).'),
 ('14', 48.0, 58.0, 'GINNY', 'Aaj ke video mein… delimitation kya hota hai, 50 saal se ruka kyun tha, April mein fail, December mein pass — aur sabse important…',
  'BOARD 3 roadmap (full frame)', None,
  'NEW · hand-drawn roadmap: 4 numbered stops write on one per phrase (What is it? · 50-year freeze · April vs December · Claim check)', '1 · 2 · 3 · 4',
  'NOT MADE YET (S-2). A list = numbered items, one per phrase.'),
 ('15', 58.0, 60.5, 'KENNY', '…aur har side wala sach bol raha hai ya nahi?', 'close-up Kenny', None,
  'NEW · stop 5 "Who is telling the truth?" + the verdict words stamp once: TRUE / FALSE / HALF TRUE', 'TRUE?', 'NOT MADE YET. Teases the claim check.'),
 ('16', 60.5, 66.0, 'GINNY + KENNY', 'Exactly… dono side ki baat. / Aur mere WhatsApp uncle ki bhi!', 'wide → close-up Ginny laughing', None,
  '— (joke on faces)', '—', 'NOT MADE YET.'),
 ('17', 66.0, 69.0, 'GINNY', 'Chal — toh pehle ye samajhte hain ki aakhir delimitation hota kya hai.', 'wide → push in → Chapter 1', None,
  'Chapter 1 title writes on in the pen style', 'Chapter 1', 'NOT MADE YET. Bridge into the explainer.'),
]

def thumb(src, w, h):
    if src is None:
        im = Image.new('RGB', (w, h), '#1B2A55'); d = ImageDraw.Draw(im)
        d.text((w // 2, h // 2), 'not made yet', font=F(26, True), fill='#8A8F98', anchor='mm'); return im
    if src[0] == 'board':
        b, t = src[1], src[2]; start = {'b1': 0, 'b2': 225}[b]
        p = '/tmp/claude-0/-home-user-Adds/97b38670-2909-5ef5-a9fc-0224a7bb610a/scratchpad/mot/f/%05d.jpg' % (start + int(t * 30))
        return Image.open(p).convert('RGB').resize((w, h))
    clip, sec, crop = src
    out = H + '/frames/%s_%.1f_%s.jpg' % (clip, sec, crop)
    if not os.path.exists(out):
        os.makedirs(H + '/frames', exist_ok=True)
        vf = 'crop=1920:1080:0:4' if CROP[crop] is None else 'crop=%d:%d:%d:%d,scale=1920:1080' % (CROP[crop][2], CROP[crop][3], CROP[crop][0], CROP[crop][1])
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(sec), '-i', f'{ST}/intro_{clip}.mp4', '-frames:v', '1', '-vf', vf, '-q:v', '3', out], check=True)
    return Image.open(out).convert('RGB').resize((w, h))

def F(s, b=False): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)

# ---- markdown
md = ['# EP01 cold open — beat sheet (for approval, nothing animated or generated yet)', '',
      'Times are program seconds. Beats 1-11 are measured on the HeyGen clips already made (c01-c05); 12-17 are estimates for clips not made yet.',
      'Graphics: the hand-drawn notebook style (dot paper, black pen, grey marker, one yellow). English only on screen. Captions (Remotion, word by word) run on every studio beat.', '',
      '| # | time | who | words | shot | graphic | big word | why |', '|---|---|---|---|---|---|---|---|']
for b in B:
    md.append('| %s | %.1f–%.1f | %s | %s | %s | %s | %s | %s |' % (b[0], b[1], b[2], b[3], b[4], b[5], b[7], b[8], b[9]))
md += ['', '## Changes against STUDIO_EDIT_RULES.md (need your yes)',
       '- Beat 5: the board replaces the planned close-up on Ginny at "816".',
       '- Beat 7: the board replaces the planned wide shot on the 1971 line.',
       '- Beats 2, 3, 8, 10, 11: new small hand-drawn items over the studio (phone slip, "seats ↑", episode question, name tags, show title).', '',
       '## Pacing check (rule from talking-head-reels: something changes every 2-4 s)',
       '- Longest stretch with no change after these additions: about 4.8 s (beat 3), down from about 8 s.',
       '- The 1971 fact lands at 20 s and the show name at 37 s. That is late for a hook; OPENING.md Hook A puts the 543 → 816 question first. Worth deciding before the rest is made.']
open(H + '/BEAT_SHEET_COLD_OPEN.md', 'w').write('\n'.join(md) + '\n')

# ---- image
TW, TH = 400, 225; W = 1920; RH = TH + 30
img = Image.new('RGB', (W, 170 + len(B) * RH + 40), '#041237'); d = ImageDraw.Draw(img)
d.text((30, 24), 'EP01 cold open · beat sheet', font=F(44, True), fill='#F6F1E7')
d.text((30, 84), 'Times measured on the made HeyGen clips (1-11); 12-17 not made yet. Yellow = new graphic. Approve before anything is animated.', font=F(23), fill='#8A8F98')
d.text((30, 126), '#   time          who / words', font=F(21, True), fill='#E2BC3F'); d.text((960, 126), 'shot', font=F(21, True), fill='#E2BC3F'); d.text((1380, 126), 'graphic · big word · why', font=F(21, True), fill='#E2BC3F')
y = 170
for i, b in enumerate(B):
    d.rectangle([0, y - 8, W, y + RH - 14], fill='#0B1C48' if i % 2 else '#041237')
    d.text((30, y), b[0], font=F(34, True), fill='#E2BC3F')
    d.text((100, y + 4), '%.1f–%.1f s' % (b[1], b[2]), font=F(21, True), fill='#F6F1E7')
    d.text((100, y + 34), b[3], font=F(21, True), fill='#3373CD' if 'KENNY' == b[3] else '#E2BC3F')
    for j, l in enumerate(textwrap.wrap('"' + b[4] + '"', 50)[:5]): d.text((100, y + 64 + j * 28), l, font=F(20), fill='#F6F1E7')
    img.paste(thumb(b[6], TW, TH), (960, y)); d.text((965, y + TH - 30), b[5], font=F(18, True), fill='#FFFFFF', stroke_width=3, stroke_fill='#000000')
    g = b[7]; col = '#E2BC3F' if g.startswith('NEW') or g.startswith('Board') else '#8A8F98'
    yy = y
    for l in textwrap.wrap(g, 52)[:4]: d.text((1380, yy), l, font=F(19), fill=col); yy += 25
    if b[8] != '—': d.text((1380, yy + 4), 'BIG WORD: ' + b[8], font=F(20, True), fill='#F6F1E7'); yy += 30
    for l in textwrap.wrap(b[9], 52)[:3]: d.text((1380, yy + 6), l, font=F(18), fill='#8A8F98'); yy += 24
    y += RH
img.save(H + '/beat_sheet_cold_open.jpg', quality=86); print(img.size)
