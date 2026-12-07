"""EP01 graphic picks sheet: for each explainer beat, the chosen style's frame + why."""
from PIL import Image, ImageDraw, ImageFont
import textwrap
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
fB=ImageFont.truetype(B,26); fS=ImageFont.truetype(B,19); fR=ImageFont.truetype(R,18); fT=ImageFont.truetype(B,40)
P=[ # scene, line, style slug, why, not
("Hook 0:00","543 seats then → 816 now","swiss-motion","Big bold numbers that slam and morph — the 543→816 jump must hit in 2 s.","not news-package: too 'TV channel' for a hook"),
("Ch.1 · What is delimitation","'Ek school socho…'","whiteboard","One diagram that grows step by step — class = constituency, monitor = MP.","not chalkboard: we need a drawing that grows, not a word lesson"),
("Ch.2 · 50-year freeze","1971 → 1976 → 2001 → 2026","halftone-dossier","Old official files and stamps say 'government records, decades ago'.","not newsreel: black-and-white 1920s, wrong era"),
("Ch.2 · South vs North","Kerala/TN vs UP/Bihar population","map-explainer","A 3D map where states rise by population — the 'where' and 'how much' together.","not satellite-briefing: real imagery shows borders we must avoid"),
("Why it hurts","1 MP = 17 lakh vs 26 lakh","pictogram-motion","People shown as icons — a kid can count that one MP has more people.","not dataviz: two bars are less human than crowds of people"),
("The two doors","Door 1 vs Door 2","iso-infographic","Isometric little worlds behind each door show how each system works.","not whiteboard: we need two worlds side by side, not one diagram"),
("Ch.3 · April fail, Dec pass","363–166 · 177–65","news-package","It IS news: straps, vote counters, dates — viewers read it as a real report.","not caption-news: we need counters, not just captions"),
("What the bill does","UP 80→120 · TN 39→59","dataviz","Exact bars growing +50% per state; the chart itself is the explanation.","not data-physical: 6 states × 2 numbers is clearer as a chart"),
("Ch.4 · Viral claims","5 claims → TRUE / FALSE","game-show","A quiz round with verdicts matches the hosts' banter and keeps people guessing.","not visual-investigation: these are text claims, not a clip"),
("Gerrymandering","9 kids, 3 groups","pip-simulation","Little characters run the experiment — same kids, new lines, result flips (made).","not whiteboard: you must SEE nobody move"),
("Who draws the map","Commission table","iso-infographic","Same isometric family as the doors → 'how the system works' scenes look related.","not stick-explainer: too simple for real institutions"),
("Ch.5 · What next","states → President → 2029","transit-map","A metro line with stations done and to go = 'aage kya?' at a glance.","not countdown: there is no exact clock to 2029"),
]
W=1800; rowh=250; H=150+rowh*len(P)
im=Image.new('RGB',(W,H),(4,18,55)); d=ImageDraw.Draw(im)
d.text((40,40),"EP01 — which graphic style for which beat, and why",font=fT,fill=(226,188,63))
d.text((40,95),"Frames from each style's demo film (podcast/reference/lemo-styles). Our content and blue/yellow palette replace theirs.",font=fR,fill=(246,241,231))
y=150
for sc,line,slug,why,no in P:
    fr=Image.open(f'frames/{slug}_1.jpg').convert('RGB').resize((380,214))
    im.paste(fr,(40,y+10))
    d.text((450,y+14),sc,font=fB,fill=(226,188,63)); d.text((450,y+50),line,font=fS,fill=(246,241,231))
    d.text((450,y+86),f"STYLE: {slug}",font=fS,fill=(120,170,240))
    yy=y+120
    for ln in textwrap.wrap("WHY: "+why,105): d.text((450,yy),ln,font=fR,fill=(246,241,231)); yy+=24
    for ln in textwrap.wrap(no,105): d.text((450,yy),ln,font=fR,fill=(150,160,180)); yy+=24
    d.line((40,y+rowh-6,W-40,y+rowh-6),fill=(25,62,142),width=2)
    y+=rowh
im.save('ep01_style_picks.jpg',quality=88)
print(im.size)
