"""EP01 motion-graphics options sheet: what HyperFrames (HF) and Remotion (RM) can do, per script moment."""
from PIL import Image, ImageDraw, ImageFont
import os, textwrap
H = os.path.dirname(os.path.abspath(__file__)); FR = H + '/frames'; LEMO = H + '/../lemo-styles/frames'
NAVY, ROYAL, YEL, CREAM, SLATE = '#041237', '#193E8E', '#E2BC3F', '#F6F1E7', '#8A8F98'
def font(sz, bold=False):
    p = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(p, sz)
ROWS = [
 ('0:05 · cold open', 'GINNY: "Abhi hain 543… aur ab hongi lagbhag 816."', [
   (FR+'/rm_captions.jpg', 'RM · push-in + word caption', '816 lights up yellow as she says it; we stay on her face.', True),
   (FR+'/hf_progress_stat.png', 'HF · mk-progress-stat', 'Number counts up, bar fills to 816 of 850.', False)],
  'Pick RM: in the first 5 s the faces sell the hook. Not the counter yet: it hides the studio. Save it for Chapter 4.'),
 ('0:12 · greeting', 'KENNY: "Namaste doston! Main Kenny" / GINNY: "aur main Ginny"', [
   (FR+'/hf_kicker_name.png', 'HF · lt-kicker-name', 'Yellow kicker "THE GENIUS" + name, wipes in and out.', True),
   (FR+'/rm_wide.png', 'RM · wide shot, no tag', 'Just the whole studio (channel rule).', False)],
  'Pick the name tag ON the wide shot: the channel line stays wide (your rule) and new viewers learn who is who.'),
 ('1:00 · chapter titles', 'Roadmap: 1. Matlab kya? · 2. 50 saal ka freeze · 3. April vs December…', [
   (FR+'/hf_hw_title.png', 'HF · hw-title', 'Handwritten words write on, yellow underline sweeps.', True),
   (LEMO+'/whiteboard_1.jpg', 'Lemo · whiteboard', 'A full drawn-board film for the whole chapter.', False)],
  'Pick hw-title: a 3-second stamp between chapters. Not whiteboard: a full film, too heavy for a title card.'),
 ('4:30 · April fail', 'GINNY: "April 2026 — government ek special session mein bill laayi…"', [
   (FR+'/hf_lower_third_bild.png', 'HF · lower-third-bild', 'Hard tabloid date slam: APRIL 2026 / BILL FAILS.', True),
   (LEMO+'/news-package_1.jpg', 'Lemo · news-package', 'Full TV-news film with a calendar flip and lower-thirds.', False)],
  'Pick bild for the date stamp: fast and loud. Use news-package only if the whole chapter becomes a news film.'),
 ('5:10 · December pass', 'GINNY: "1 December — Lok Sabha: 363 haan, 166 na. Pass."', [
   (FR+'/hf_news_ticker.png', 'HF · news-ticker', 'LIVE strip, headline + scrolling vote counts.', True),
   (FR+'/hf_lower_third_bild.png', 'HF · lower-third-bild', 'Same stamp as April, now "PASSED".', False)],
  'Pick ticker: a pass is breaking news and the vote numbers scroll. Still fix: the "passes" word and the BREAKING tab are red, to go yellow.'),
 ('6:00 · every state +50%', 'GINNY: "har state ki seats 50% badhengi… UP 80 se 120, Tamil Nadu 39 se 59."', [
   (FR+'/hf_bar_chart_race.png', 'HF · bar-chart-race', 'Bars grow from Now to After bill; UP leads in yellow.', True),
   (FR+'/hf_data_chart_demo.png', 'HF · data-chart (demo)', 'Bars + line chart, drawn on.', False),
   (LEMO+'/dataviz_1.jpg', 'Lemo · dataviz', 'Designed data film (stripes, charts).', False)],
  'Pick the race: the growth itself is the story, numbers are from the script. Not data-chart: a line adds nothing here.'),
 ('7:00 · viral claim check', 'KENNY reads WhatsApp forwards → verdict TRUE / FALSE / HALF TRUE…', [
   (FR+'/hf_message_thread_demo.png', 'HF · message-thread-reveal (demo)', 'A phone; chat bubbles pop in one by one.', True),
   (FR+'/hf_claim_post.png', 'HF · x-post card', 'The claim as a social post card.', False)],
  'Pick the phone thread: the script says WhatsApp bubbles and Kenny\'s phone is the running joke. A verdict stamp goes on top of each bubble. Use the post card only for claims from X.'),
 ('11:10 · comment ask', 'GINNY: "sahi hai, galat hai, ya abhi pata nahi? Comment mein ek shabd likho."', [
   (FR+'/hf_comment_card.png', 'HF · yt-comment-card', 'Example comments slide in under the hosts.', True),
   (FR+'/rm_wide.png', 'RM · wide shot', 'Channel moment: whole studio (your rule).', False)],
  'Pick both together: the card sits on the wide shot. The comments shown are examples of the 3 answer words, not real users.'),
]
TW, TH, LW, PAD = 520, 292, 560, 24
W = LW + 3 * (TW + PAD) + PAD
rowh = TH + 150
img = Image.new('RGB', (W, 260 + len(ROWS) * rowh + 330), NAVY); d = ImageDraw.Draw(img)
d.text((PAD, 30), 'EP01 · what HyperFrames (HF) and Remotion (RM) can do for our graphics', font=font(44, True), fill=CREAM)
d.text((PAD, 96), 'Every HF frame below is a real render of a registry block with our EP01 text and blue/yellow colours, except the ones marked (demo). ★ = my pick.', font=font(24), fill=SLATE)
d.text((PAD, 134), 'RM = Remotion: puts the HeyGen studio, camera cuts and push-ins, word captions and all graphics together into the final video.', font=font(24), fill=SLATE)
d.text((PAD, 172), 'HF = HyperFrames: about 450 ready-made blocks (titles, tickers, charts, chat, tags), each one restyled and rendered as a transparent overlay.', font=font(24), fill=SLATE)
y = 240
for when, line, opts, why in ROWS:
    d.rectangle([0, y - 10, W, y + rowh - 22], fill=ROYAL if ROWS.index((when, line, opts, why)) % 2 == 0 else NAVY)
    d.text((PAD, y), when.upper(), font=font(30, True), fill=YEL)
    for i, l in enumerate(textwrap.wrap(line, 34)[:4]): d.text((PAD, y + 48 + i * 32), l, font=font(24), fill=CREAM)
    for i, l in enumerate(textwrap.wrap(why, 44)[:5]): d.text((PAD, y + 190 + i * 30), l, font=font(21), fill=YEL if i == 0 else CREAM)
    for k, (p, name, does, pick) in enumerate(opts):
        x = LW + PAD + k * (TW + PAD)
        t = Image.open(p).convert('RGB').resize((TW, TH)); img.paste(t, (x, y))
        if pick: d.rectangle([x - 4, y - 4, x + TW + 3, y + TH + 3], outline=YEL, width=6)
        d.text((x, y + TH + 12), ('★ ' if pick else '') + name, font=font(23, True), fill=YEL if pick else CREAM)
        for i, l in enumerate(textwrap.wrap(does, 44)[:2]): d.text((x, y + TH + 44 + i * 28), l, font=font(20), fill=SLATE)
    y += rowh
d.text((PAD, y + 10), 'Honest notes', font=font(30, True), fill=YEL)
notes = ['No India map block exists in the HyperFrames registry (world-map is world-level and did not load its data offline). For maps: Lemo map-explainer or pod-manim shapes.',
 'Blocks are templates: text and colours are edited per use (done here for 8 of them). Still to restyle: the red bits in news-ticker, the dark x-post card.',
 'Remotion captions now use the brand host colours (Ginny yellow #E2BC3F, Kenny blue #3373CD). They were the old amber/teal.',
 'All of this is free (local render). Nothing here costs credits.']
for i, n in enumerate(notes):
    for j, l in enumerate(textwrap.wrap('• ' + n, 150)): d.text((PAD, y + 56 + i * 64 + j * 28), l, font=font(22), fill=CREAM)
img.save(H + '/ep01_motion_options.jpg', quality=88); print(img.size)
