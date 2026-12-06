#!/usr/bin/env python3
"""EP01 explainer scenes -> HyperFrames compositions.

One spec per scene (styleframe + camera move + in-world English labels + motion).
Run:  python3 -I build.py      (writes compositions/sNN.html and index.html)
All on-screen text is English (owner rule). Numbers come from SCRIPT.md / RESEARCH_AND_PLAN.md.
"""
import os, random

HERE = os.path.dirname(os.path.abspath(__file__))
NAVY, ROYAL, GLOW, MUSTARD, CREAM = "#041237", "#193E8E", "#3373CD", "#E2BC3F", "#F6F1E7"
RED, GREEN, SLATE, INK = "#FF4D4D", "#7BC47F", "#8A8F98", "#111418"

BASE_CSS = """
#root{position:absolute;inset:0;overflow:hidden;background:#041237;font-family:Inter,sans-serif}
.cam{position:absolute;left:0;top:0;width:1920px;height:1080px}
.plate{position:absolute;left:0;top:0;width:1920px;height:1080px;display:block}
.glow{position:absolute;border-radius:50%;mix-blend-mode:screen;pointer-events:none;opacity:0}
.vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(4,18,55,0) 55%,rgba(4,18,55,.55) 100%)}
.tag{position:absolute;opacity:0;white-space:nowrap;font-family:Inter,sans-serif;font-weight:900;letter-spacing:.02em;
  color:#F6F1E7;background:rgba(4,18,55,.86);border-left:8px solid #E2BC3F;border-radius:6px;padding:12px 22px 12px 18px;
  font-size:30px;line-height:1.15;box-shadow:0 10px 30px rgba(0,0,0,.45)}
.tag small{display:block;font-weight:700;font-size:24px;color:#cfd6e6;letter-spacing:.01em;margin-top:4px}
.tag.blue{border-left-color:#3373CD}.tag.red{border-left-color:#FF4D4D}.tag.green{border-left-color:#7BC47F}
.src{position:absolute;left:96px;bottom:58px;opacity:0;font:700 22px Inter,sans-serif;color:#dfe5f2;background:rgba(4,18,55,.7);padding:6px 12px;border-radius:4px;letter-spacing:.02em}
.illus{position:absolute;left:96px;top:58px;opacity:0;font:900 22px Inter,sans-serif;color:#041237;background:#E2BC3F;padding:6px 12px;border-radius:4px;letter-spacing:.12em}
.chalk{position:absolute;opacity:0;white-space:nowrap;font-family:Nunito,sans-serif;font-weight:900;color:#F6F1E7;filter:url(#chalkf);letter-spacing:.03em}
.ink{position:absolute;opacity:0;font-family:Oswald,sans-serif;font-weight:700;color:#1b2233;text-align:center;line-height:1.05}
.brass{position:absolute;opacity:0;white-space:nowrap;font-family:Oswald,sans-serif;font-weight:700;color:#3a2606;text-align:center;line-height:1.0;text-shadow:0 1px 0 rgba(255,236,170,.65)}
.neon{position:absolute;opacity:0;white-space:nowrap;font-family:Inter,sans-serif;font-weight:900;color:#FFF4C9;text-align:center;
  text-shadow:0 0 18px rgba(226,188,63,.95),0 0 42px rgba(226,188,63,.6)}
.stamp{position:absolute;opacity:0;white-space:nowrap;font-family:Inter,sans-serif;font-weight:900;letter-spacing:.06em;text-align:center;
  border:7px solid currentColor;border-radius:10px;padding:8px 22px;background:rgba(4,18,55,.55);box-shadow:0 0 0 3px rgba(0,0,0,.15) inset}
.stamp small{display:block;font-size:.36em;letter-spacing:.04em;font-weight:800;margin-top:2px}
.reel{display:inline-block;overflow:hidden;vertical-align:top}
.reel>div>div{display:block;text-align:center}
.mote{position:absolute;border-radius:50%;background:#FFE9A8;opacity:0;mix-blend-mode:screen}
svg.over{position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:visible;pointer-events:none}
"""

CHALK_FILTER = """<svg width="0" height="0" style="position:absolute"><defs>
<filter id="chalkf" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="3.2"/></filter>
<filter id="chalkline" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="3" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="d"/><feGaussianBlur in="d" stdDeviation="0.6"/></filter>
</defs></svg>"""

# shared JS helpers, injected into every scene (ids are scene-prefixed by the caller)
HELPERS = r"""
const tl = gsap.timeline({ paused: true });
const Q = (s) => document.querySelector(s);
function center(sel, rot){ document.querySelectorAll(sel).forEach(el=>gsap.set(el,{xPercent:-50,yPercent:-50,rotation:rot||0})); }
function pop(sel,t,d){ tl.fromTo(sel,{opacity:0,y:18,scale:.92},{opacity:1,y:0,scale:1,duration:d||.45,ease:"back.out(1.8)"},t); }
function fade(sel,t,d,to){ tl.fromTo(sel,{opacity:0},{opacity:(to===undefined?1:to),duration:d||.6,ease:"power2.out"},t); }
function out(sel,t,d){ tl.to(sel,{opacity:0,duration:d||.4,ease:"power2.in"},t); }
function glowOn(sel,t,d,to){ tl.fromTo(sel,{opacity:0},{opacity:(to===undefined?1:to),duration:d||1,ease:"sine.inOut"},t); }
function pulse(sel,t,n,lo,hi,d){ for(let i=0;i<n;i++){ tl.to(sel,{opacity:hi,duration:d||.5,ease:"sine.inOut"},t+i*2*(d||.5)); tl.to(sel,{opacity:lo,duration:d||.5,ease:"sine.inOut"},t+(i*2+1)*(d||.5)); } }
function stamp(sel,t,rot,cam){ tl.fromTo(sel,{opacity:0,scale:2.6,rotation:rot||-8},{opacity:1,scale:1,rotation:rot||-8,duration:.32,ease:"power4.in"},t);
  if(cam){ tl.fromTo(cam,{x:0},{x:7,duration:.05,yoyo:true,repeat:5,ease:"none"},t+.32); } }
function count(sel,t,a,b,d,fmt){ const o={v:a}; const el=Q(sel); el.textContent=fmt?fmt(a):a;
  tl.to(o,{v:b,duration:d,ease:"power2.out",onUpdate:()=>{el.textContent=fmt?fmt(Math.round(o.v)):Math.round(o.v);}},t); }
function roll(sel,t,d){ document.querySelectorAll(sel+" .reel>div").forEach((r,i)=>{ const n=r.children.length; const h=r.children[0].offsetHeight||parseFloat(getComputedStyle(r.parentNode).height);
  tl.fromTo(r,{y:0},{y:-(n-1)*h,duration:d+i*.15,ease:"power3.out"},t); }); }
function draw(sel,t,d){ document.querySelectorAll(sel).forEach(p=>{ const L=p.getTotalLength(); p.style.strokeDasharray=L; p.style.strokeDashoffset=L;
  tl.fromTo(p,{strokeDashoffset:L},{strokeDashoffset:0,duration:d||1.2,ease:"power1.inOut"},t); }); }
function cam(sel,d,a,b){ tl.fromTo(sel,{scale:a[0],x:a[1],y:a[2],transformOrigin:(a[3]||"50% 50%")},{scale:b[0],x:b[1],y:b[2],duration:d,ease:"sine.inOut"},0); }
"""


def reel(digits_from, digits_to, h, extra_loop=True):
    """Odometer reels: each digit rolls forward from its start to its target."""
    out = []
    for a, b in zip(digits_from, digits_to):
        a, b = int(a), int(b)
        seq, k = [a], a
        steps = (b - a) % 10 + (10 if extra_loop else 0)
        for _ in range(steps):
            k = (k + 1) % 10
            seq.append(k)
        inner = "".join(f'<div style="height:{h}px;line-height:{h}px">{x}</div>' for x in seq)
        out.append(f'<span class="reel" style="height:{h}px"><div>{inner}</div></span>')
    return "".join(out)


def motes(prefix, n, box, seed, size=(3, 7)):
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    html = []
    for i in range(n):
        s = rnd.uniform(*size)
        html.append(f'<div class="mote {prefix}-m" id="{prefix}-m{i}" style="left:{rnd.uniform(x0,x1):.0f}px;top:{rnd.uniform(y0,y1):.0f}px;width:{s:.1f}px;height:{s:.1f}px"></div>')
    return "".join(html)


def mote_js(prefix, n, dur, seed, drift=(-40, -120)):
    rnd = random.Random(seed + 1)
    lines = []
    for i in range(n):
        st = rnd.uniform(0, dur * .4)
        lines.append(f'tl.fromTo("#{prefix}-m{i}",{{opacity:0,x:0,y:0}},{{opacity:{rnd.uniform(.35,.9):.2f},x:{rnd.uniform(-30,30):.0f},y:{rnd.uniform(*drift):.0f},duration:{dur-st:.2f},ease:"sine.inOut"}},{st:.2f});')
    return "\n".join(lines)


def glow(id_, x, y, w, h, color, extra=""):
    return (f'<div class="glow" id="{id_}" style="left:{x-w/2:.0f}px;top:{y-h/2:.0f}px;width:{w}px;height:{h}px;'
            f'background:radial-gradient(ellipse at 50% 50%,{color} 0%,rgba(0,0,0,0) 70%);{extra}"></div>')


SCENES = []


def scene(sid, dur, inner_cam, outer, js, title):
    SCENES.append(dict(id=sid, dur=dur, cam=inner_cam, outer=outer, js=js, title=title))


# ---------------------------------------------------------------- S01 hook: 543 -> 816
scene("s01", 8, f"""
<img class="plate" src="assets/img/s01.jpg" alt="">
{glow("s01-wing", 1630, 660, 560, 300, "rgba(255,206,90,.85)")}
{glow("s01-panelg", 1009, 205, 900, 420, "rgba(90,150,255,.55)")}
<div class="neon" id="s01-lbl" style="left:1009px;top:138px;font-size:30px;letter-spacing:.22em;color:#dbe7ff">LOK SABHA SEATS</div>
<div class="neon" id="s01-num" style="left:1009px;top:236px;font-size:132px;height:140px;line-height:140px">{reel("543","816",140)}</div>
<div class="tag" id="s01-approx" style="left:1240px;top:236px;font-size:22px;padding:6px 12px;border-left-width:5px">APPROX.</div>
""", """<div class="src" id="s01-src">Source: BBC / PRS, Dec 2026 · Lok Sabha seats, approx.</div>""", r"""
cam("#s01-cam",8,[1.0,0,10],[1.075,0,24,"52% 45%"]);
center("#s01-lbl,#s01-num"); center("#s01-approx");
glowOn("#s01-panelg",.2,1.2,.55);
fade("#s01-lbl",.6,.5); fade("#s01-num",.7,.5);
roll("#s01-num",2.3,1.6);
glowOn("#s01-wing",2.4,1.4,.9); pulse("#s01-wing",3.9,2,.7,1,.5);
pop("#s01-approx",4.1); fade("#s01-src",4.4,.5);
""", "Hook — 543 becomes 816")

# ---------------------------------------------------------------- S02 roadmap
chap = ["1 · WHAT IS IT?", "2 · THE 50-YEAR FREEZE", "3 · APRIL FAIL, DEC PASS", "4 · VIRAL CLAIMS", "5 · WHAT NEXT?"]
lanterns = [(1440, 262), (1565, 428), (1665, 507), (1750, 541), (1830, 566)]
badges = [(1440, 200), (1565, 372), (1665, 458), (1750, 495), (1830, 522)]
s02_cam = ['<img class="plate" src="assets/img/s02.jpg" alt="">']
for i, (x, y) in enumerate(lanterns):
    s = [190, 120, 95, 80, 70][i]
    s02_cam.append(glow(f"s02-l{i}", x, y, s, s, "rgba(255,214,110,.95)"))
for i, (x, y) in enumerate(badges):
    fs = [30, 24, 21, 19, 18][i]
    s02_cam.append(f'<div class="neon" id="s02-b{i}" style="left:{x}px;top:{y}px;font-size:{fs}px;color:#041237;background:#E2BC3F;border-radius:50%;width:{fs*1.6:.0f}px;height:{fs*1.6:.0f}px;line-height:{fs*1.6:.0f}px;text-shadow:none;box-shadow:0 0 18px rgba(226,188,63,.9)">{i+1}</div>')
for i, c in enumerate(chap):
    s02_cam.append(f'<div class="ink" id="s02-c{i}" style="left:1320px;top:293px;width:176px;font-size:25px;color:#2b1a08">{c.split(" · ")[1]}</div>')
s02_js = ['cam("#s02-cam",9,[1.02,0,0],[1.1,-40,10,"70% 45%"]);', 'center("#s02-cam .neon"); center("#s02-cam .ink",-1.5);']
for i in range(5):
    t = 0.6 + i * 1.55
    s02_js.append(f'glowOn("#s02-l{i}",{t},.5,1); pop("#s02-b{i}",{t+.1},.4);')
    s02_js.append(f'fade("#s02-c{i}",{t},.35);' + (f'out("#s02-c{i}",{t+1.4},.25);' if i < 4 else ""))
s02_js.append('out("#s02-c4",8.0,.3); fade("#s02-c0",8.2,.35); pulse("#s02-l0",8.0,1,.7,1,.4);')
scene("s02", 9, "\n".join(s02_cam), "", "\n".join(s02_js), "Roadmap — five lanterns, five chapters")

# ---------------------------------------------------------------- S03 classroom
scene("s03", 14, f"""
<img class="plate" src="assets/img/s03.jpg" alt="">
{glow("s03-badge", 1480, 700, 200, 200, "rgba(255,214,110,.9)")}
{glow("s03-win", 1030, 270, 640, 220, "rgba(255,230,160,.55)")}
<div class="chalk" id="s03-c1" style="left:1592px;top:150px;font-size:32px">CLASS</div>
<div class="chalk" id="s03-c1b" style="left:1592px;top:190px;font-size:25px;color:#FFE9A8">= CONSTITUENCY</div>
<div class="chalk" id="s03-c2" style="left:1592px;top:258px;font-size:32px">MONITOR</div>
<div class="chalk" id="s03-c2b" style="left:1592px;top:298px;font-size:27px;color:#FFE9A8">= YOUR MP</div>
<div class="chalk" id="s03-c3" style="left:1592px;top:368px;font-size:28px">40 TO 80 KIDS</div>
<div class="chalk" id="s03-c3b" style="left:1592px;top:406px;font-size:25px;color:#ffb3a8">STILL 1 MONITOR</div>
<div class="tag" id="s03-t1" style="left:1030px;top:150px;text-align:center">DELIMITATION<small>= redrawing the classes: how many, how big, where the lines go</small></div>
""", """<div class="illus" id="s03-il">ILLUSTRATION</div>""", r"""
cam("#s03-cam",14,[1.0,0,0],[1.12,-60,30,"75% 60%"]);
center("#s03-t1");
fade("#s03-il",.3,.4);
fade("#s03-c1",1.2,.4); fade("#s03-c1b",1.6,.4);
fade("#s03-c2",3.2,.4); fade("#s03-c2b",3.6,.4); glowOn("#s03-badge",3.4,.6,.8);
fade("#s03-c3",6.0,.4); fade("#s03-c3b",6.8,.4); pulse("#s03-badge",6.8,3,.4,1,.35);
glowOn("#s03-win",9.6,1,.8); pop("#s03-t1",9.9,.5);
""", "School = constituency")

# ---------------------------------------------------------------- S04 freeze
years = [("1971", "543 seats fixed", -10), ("1976", "Frozen for 25 years", 6), ("2001", "Frozen again, 25 more", -6), ("2026", "Freeze ends", 4)]
cards = []
for i, (y, s, r) in enumerate(years):
    cards.append(f'<div class="ink" id="s04-y{i}" style="left:1480px;top:{200+i*150}px;width:300px;padding:14px 10px 12px;background:#F3ECDD;border-radius:4px;box-shadow:0 12px 26px rgba(0,0,0,.5);font-size:58px">{y}<div style="font:700 22px Inter,sans-serif;color:#41352a;margin-top:2px">{s}</div></div>')
scene("s04", 14, f"""
<img class="plate" src="assets/img/s04.jpg" alt="">
{glow("s04-lamp", 925, 330, 700, 520, "rgba(255,200,90,.45)")}
{glow("s04-lock", 960, 680, 230, 230, "rgba(255,214,110,.95)")}
{motes("s04", 26, (720, 300, 1140, 640), 4)}
<div class="brass" id="s04-led" style="left:760px;top:600px;font-size:44px;color:#E2BC3F;text-shadow:0 2px 0 rgba(0,0,0,.6)">543</div>
{''.join(cards)}
""", """<div class="src" id="s04-src">Source: 42nd and 84th Constitution Amendments</div>""", r"""
cam("#s04-cam",14,[1.0,0,-30],[1.13,-40,10,"50% 62%"]);
center("#s04-led",-24); center("#s04-y0",-10); center("#s04-y1",6); center("#s04-y2",-6); center("#s04-y3",4);
glowOn("#s04-lamp",0,1.5,.6);
""" + mote_js("s04", 26, 14, 4, (-20, -90)) + r"""
fade("#s04-led",1.0,.6);
const yt=[1.2,3.6,6.4,9.4];
yt.forEach((t,i)=>{ tl.fromTo("#s04-y"+i,{opacity:0,x:-560,y:260,scale:.4},{opacity:1,x:0,y:0,scale:1,duration:.9,ease:"power3.out"},t); });
glowOn("#s04-lock",3.7,.5,.8); pulse("#s04-lock",4.3,2,.5,.9,.4);
glowOn("#s04-lock",9.6,.25,1); tl.fromTo("#s04-cam",{rotation:0},{rotation:.25,duration:.06,yoyo:true,repeat:5,ease:"none"},9.8);
fade("#s04-src",10.2,.5);
""", "The 50-year freeze")

# ---------------------------------------------------------------- S05 cake
scene("s05", 9, f"""
<img class="plate" src="assets/img/s05.jpg" alt="">
{glow("s05-cake", 952, 545, 560, 420, "rgba(255,214,110,.55)")}
<div class="ink" id="s05-c" style="left:952px;top:520px;font-size:54px;color:#5a3307;text-shadow:0 2px 0 rgba(255,240,190,.6)">543 SEATS</div>
<div class="tag" id="s05-n" style="left:1390px;top:600px">GREW FAST<small>UP, Bihar — many more people</small></div>
<div class="tag blue" id="s05-s" style="left:470px;top:600px">CONTROLLED POPULATION<small>Kerala, Tamil Nadu — fewer people</small></div>
""", """<div class="illus" id="s05-il">ILLUSTRATION</div><div class="tag" id="s05-k" style="left:960px;top:1000px;font-size:28px">SAME CAKE. MORE PEOPLE AT ONE END.</div>""", r"""
cam("#s05-cam",9,[1.03,0,0],[1.08,0,-12,"50% 45%"]);
center("#s05-c",-3); center("#s05-n"); center("#s05-s"); center("#s05-k");
fade("#s05-il",.2,.4); glowOn("#s05-cake",.3,1,.7); fade("#s05-c",.9,.6);
pop("#s05-n",2.4); pop("#s05-s",4.2); pop("#s05-k",6.4);
""", "South vs north — one cake")

# ---------------------------------------------------------------- S06 scales
scene("s06", 10, f"""
<img class="plate" src="assets/img/s06.jpg" alt="">
{glow("s06-rp", 1616, 680, 420, 200, "rgba(255,214,110,.7)")}
<div class="ink" id="s06-d1" style="left:568px;top:462px;font-size:44px;color:#1b2233">0</div>
<div class="ink" id="s06-d1s" style="left:568px;top:505px;font-size:19px;letter-spacing:.06em;color:#3b4155">LAKH / MP</div>
<div class="ink" id="s06-d2" style="left:1368px;top:470px;font-size:44px;color:#1b2233">0</div>
<div class="ink" id="s06-d2s" style="left:1368px;top:513px;font-size:19px;letter-spacing:.06em;color:#3b4155">LAKH / MP</div>
<div class="brass" id="s06-k" style="left:568px;top:812px;font-size:36px;letter-spacing:.14em;color:#FFE9A8;text-shadow:0 2px 6px rgba(0,0,0,.9)">KERALA</div>
<div class="brass" id="s06-b" style="left:1368px;top:812px;font-size:36px;letter-spacing:.14em;color:#FFE9A8;text-shadow:0 2px 6px rgba(0,0,0,.9)">BIHAR</div>
""", """<div class="tag" id="s06-t" style="left:960px;top:96px;text-align:center">ONE MP FOR HOW MANY PEOPLE?<small>Same one vote — different weight</small></div>
<div class="src" id="s06-src">Source: Census 2011 ÷ Lok Sabha seats (approx.)</div>""", r"""
cam("#s06-cam",10,[1.04,-30,0],[1.08,30,-10,"50% 55%"]);
center("#s06-cam .ink"); center("#s06-k"); center("#s06-b"); center("#s06-t");
pop("#s06-t",.4); fade("#s06-k",1.0,.5); fade("#s06-b",1.2,.5);
fade("#s06-d1",1.8,.3); fade("#s06-d1s",1.8,.3); count("#s06-d1",1.8,0,17,1.4);
fade("#s06-d2",3.8,.3); fade("#s06-d2s",3.8,.3); count("#s06-d2",3.8,0,26,1.6);
glowOn("#s06-rp",4.6,.8,.85); pulse("#s06-rp",5.6,2,.5,.9,.5); fade("#s06-src",5.4,.5);
""", "One vote, unequal value")

# ---------------------------------------------------------------- S07 two doors
scene("s07", 14, f"""
<img class="plate" src="assets/img/s07.jpg" alt="">
{glow("s07-lg", 568, 470, 560, 520, "rgba(90,160,255,.7)")}
{glow("s07-rg", 1362, 470, 560, 520, "rgba(255,206,90,.7)")}
<div class="brass" id="s07-p1" style="left:560px;top:176px;font-size:24px;letter-spacing:.08em">DOOR 1<br><span style="font-size:18px">SPLIT BY POPULATION</span></div>
<div class="brass" id="s07-p2" style="left:1368px;top:176px;font-size:24px;letter-spacing:.08em">DOOR 2<br><span style="font-size:18px">SAME % RISE FOR ALL</span></div>
<div class="tag blue" id="s07-a" style="left:420px;top:880px">VOTE VALUE EQUALS OUT<small>but the South's share shrinks</small></div>
<div class="tag" id="s07-b" style="left:1500px;top:880px">SOUTH'S SHARE SAFE<small>but the vote-value gap stays</small></div>
""", """<div class="tag" id="s07-q" style="left:960px;top:96px">WHICH DOOR?</div>""", r"""
cam("#s07-cam",14,[1.0,0,0],[1.1,0,20,"50% 40%"]);
center("#s07-p1"); center("#s07-p2"); center("#s07-a"); center("#s07-b"); center("#s07-q");
fade("#s07-p1",.6,.5); fade("#s07-p2",.8,.5);
glowOn("#s07-lg",2.2,.8,.9); pop("#s07-a",2.6); tl.to("#s07-lg",{opacity:.3,duration:.8},5.4);
glowOn("#s07-rg",5.6,.8,.9); pop("#s07-b",6.0); tl.to("#s07-rg",{opacity:.35,duration:.8},9.0);
tl.to("#s07-lg",{opacity:.75,duration:.8},9.9); tl.to("#s07-rg",{opacity:.75,duration:.8},9.9);
pop("#s07-q",10.4,.5);
""", "The two doors")

# ---------------------------------------------------------------- S08 women 33%
scene("s08", 10, f"""
<img class="plate" src="assets/img/s08.jpg" alt="">
{glow("s08-w", 330, 690, 820, 620, "rgba(255,206,90,.65)")}
{glow("s08-scr", 1192, 384, 620, 330, "rgba(255,240,200,.45)")}
<div class="neon" id="s08-n" style="left:1192px;top:352px;font-size:120px;color:#7a5200;text-shadow:0 0 14px rgba(226,188,63,.6)">0%</div>
<div class="ink" id="s08-l" style="left:1192px;top:440px;font-size:30px;letter-spacing:.12em;color:#1b2233">SEATS FOR WOMEN</div>
""", """<div class="tag" id="s08-t" style="left:420px;top:150px">LAW PASSED · SEPT 2023<small>Lok Sabha and state assemblies</small></div>
<div class="tag red" id="s08-c" style="left:1500px;top:150px">CONDITION<small>new census, then delimitation — first</small></div>""", r"""
cam("#s08-cam",10,[1.02,0,10],[1.09,-20,-10,"60% 45%"]);
center("#s08-n"); center("#s08-l"); center("#s08-t"); center("#s08-c");
tl.fromTo("#s08-w",{opacity:0,x:-260},{opacity:.85,x:0,duration:2.2,ease:"sine.inOut"},.6);
glowOn("#s08-scr",.8,1,.7);
fade("#s08-n",1.2,.3); count("#s08-n",1.2,0,33,1.8,v=>v+"%"); fade("#s08-l",2.2,.5);
pop("#s08-t",3.2); pop("#s08-c",6.0); pulse("#s08-w",3.4,3,.55,.9,.6);
""", "Women's 33% reservation")

# ---------------------------------------------------------------- S09 April fail / December pass
scene("s09", 16, f"""
<img class="plate" src="assets/img/s09.jpg" alt="">
{glow("s09-lg", 760, 376, 600, 380, "rgba(255,90,80,.55)")}
{glow("s09-rg", 1152, 376, 640, 400, "rgba(255,214,110,.7)")}
<div class="neon" id="s09-ad" style="left:758px;top:300px;font-size:30px;letter-spacing:.14em;color:#ffe2dc;text-shadow:0 0 12px rgba(255,80,60,.8)">APRIL 2026</div>
<div class="stamp" id="s09-f" style="left:758px;top:392px;font-size:64px;color:#FFE2DC">FAILED<small>needed two-thirds</small></div>
<div class="ink" id="s09-r1a" style="left:1152px;top:292px;font-size:24px;letter-spacing:.08em;color:#3a2606">1 DEC · LOK SABHA</div>
<div class="ink" id="s09-r1" style="left:1152px;top:345px;font-size:62px;height:66px;color:#1b1206">{reel("000","363",66,False)}<span style="padding:0 14px">–</span>{reel("000","166",66,False)}</div>
<div class="ink" id="s09-r2a" style="left:1152px;top:404px;font-size:24px;letter-spacing:.08em;color:#3a2606">3 DEC · RAJYA SABHA</div>
<div class="ink" id="s09-r2" style="left:1152px;top:457px;font-size:62px;height:66px;color:#1b1206">{reel("000","177",66,False)}<span style="padding:0 14px">–</span>{reel("00","65",66,False)}</div>
""", """<div class="stamp" id="s09-p" style="left:1500px;top:640px;font-size:70px;color:#7BC47F">PASSED<small>YES – NO</small></div>
<div class="src" id="s09-src">Source: BBC, The Hindu · Dec 2026</div>""", r"""
cam("#s09-cam",16,[1.0,0,40],[1.12,-30,90,"50% 35%"]);
["#s09-ad","#s09-f","#s09-r1a","#s09-r1","#s09-r2a","#s09-r2","#s09-p"].forEach(s=>center(s));
glowOn("#s09-lg",.4,.8,.9); fade("#s09-ad",.8,.4); stamp("#s09-f",2.0,-6,"#s09-cam");
tl.to("#s09-lg",{opacity:.35,duration:1},5.2); tl.to("#s09-f",{opacity:.45,duration:1},5.2);
glowOn("#s09-rg",5.8,1,.9);
fade("#s09-r1a",6.4,.4); fade("#s09-r1",6.6,.3); roll("#s09-r1",6.6,1.4);
fade("#s09-r2a",9.4,.4); fade("#s09-r2",9.6,.3); roll("#s09-r2",9.6,1.4);
stamp("#s09-p",12.0,-5,"#s09-cam"); fade("#s09-src",12.4,.5);
""", "April fail, December pass")

# ---------------------------------------------------------------- S10 what the bill does
papers = [  # x, y, rot, number, title, sub
    (395, 505, -20, "1", "LOK SABHA<br>543 → 816", "approx.<br>max 850"),
    (628, 420, -8, "2", "EVERY STATE<br>+50%", "UP 80 → 120<br>TN 39 → 59"),
    (888, 392, -1, "3", "SHARE FROZEN<br>TILL 2051", "each state's %"),
    (1146, 400, 8, "4", "NEW LINES<br>FROM CENSUS 2011", "boundaries"),
    (1418, 486, 14, "5", "33% SEATS<br>FOR WOMEN", "from 2029, rotating"),
]
s10 = ['<img class="plate" src="assets/img/s10.jpg" alt="">', glow("s10-lamp", 260, 160, 700, 520, "rgba(255,206,90,.45)")]
for i, (x, y, r, n, t, s) in enumerate(papers):
    s10.append(f'<div class="ink" id="s10-p{i}" style="left:{x}px;top:{y}px;width:220px;font-size:30px"><div style="font:900 22px Inter,sans-serif;color:#E2BC3F;letter-spacing:.1em;margin-bottom:6px">{n}</div>{t}<div style="font:700 21px Inter,sans-serif;color:#5b5145;margin-top:8px;line-height:1.25">{s}</div></div>')
    sx, sy = [(500, 752), (680, 702), (936, 678), (1176, 696), (1440, 800)][i]
    s10.append(glow(f"s10-s{i}", sx, sy, 160, 160, "rgba(255,214,110,.95)"))
s10_js = ['cam("#s10-cam",18,[1.03,-20,0],[1.08,20,-10,"50% 50%"]);', 'glowOn("#s10-lamp",0,1.5,.7);']
for i, (x, y, r, *_rest) in enumerate(papers):
    t = 1.0 + i * 3.0
    s10_js.append(f'center("#s10-p{i}",{r}); glowOn("#s10-s{i}",{t},.15,1); tl.to("#s10-s{i}",{{opacity:.25,duration:.6}},{t+.2}); fade("#s10-p{i}",{t+.1},.5);')
s10_js.append('pop("#s10-rs",15.2); fade("#s10-src",16.2,.5); center("#s10-rs");')
scene("s10", 18, "\n".join(s10), """<div class="tag blue" id="s10-rs" style="left:1560px;top:960px">RAJYA SABHA: NO CHANGE<small>stays at 245</small></div>
<div class="src" id="s10-src">Source: BBC / PRS, Dec 2026</div>""", "\n".join(s10_js), "What the bill does — 5 points")

# ---------------------------------------------------------------- S11 viral claim check
claims = [
    ("“South will LOSE seats!”", "FALSE", "not in this bill", RED),
    ("“Women get 33% of seats!”", "TRUE", "from 2029, if all steps finish", GREEN),
    ("“The map will favour one party!”", "NOT KNOWN YET", "fear is real · wait for the map", MUSTARD),
    ("“More MPs = more cost!”", "TRUE", "amount not official yet", GREEN),
    ("“Opposition MPs were bought!”", "ALLEGATION", "no proof made public · govt denies", RED),
]
s11_out = ['<div class="tag" id="s11-h" style="left:96px;top:58px;font-size:26px">VIRAL CLAIM CHECK <span id="s11-n" style="color:#E2BC3F;padding-left:10px">1/5</span></div>']
for i, (c, v, s, col) in enumerate(claims):
    s11_out.append(f'<div id="s11-q{i}" style="position:absolute;left:1060px;top:250px;opacity:0;white-space:nowrap;background:#F6F1E7;color:#111418;font:900 44px Inter,sans-serif;padding:26px 38px;border-radius:30px;box-shadow:0 16px 40px rgba(0,0,0,.55)">{c}<div style="position:absolute;left:46%;bottom:-26px;width:0;height:0;border-left:22px solid transparent;border-right:22px solid transparent;border-top:28px solid #F6F1E7"></div></div>')
    s11_out.append(f'<div class="stamp" id="s11-v{i}" style="left:1300px;top:420px;font-size:58px;color:{col}">{v}<small>{s}</small></div>')
s11_js = ['cam("#s11-cam",24,[1.0,0,0],[1.06,10,0,"55% 60%"]);', 'center("[id^=s11-q]"); center("[id^=s11-v]",-7); pop("#s11-h",.2);']
for i in range(5):
    t = 0.6 + i * 4.7
    s11_js.append(f'tl.call(()=>{{}},[],{t}); tl.set("#s11-n",{{textContent:"{i+1}/5"}},{t});')
    s11_js.append(f'pop("#s11-q{i}",{t},.45); pulse("#s11-ph",{t},1,.2,.9,.3); stamp("#s11-v{i}",{t+1.6},-7,"#s11-cam");')
    if i < 4:
        s11_js.append(f'out("#s11-q{i}",{t+4.2},.3); out("#s11-v{i}",{t+4.2},.3);')
scene("s11", 24, f"""
<img class="plate" src="assets/img/s11.jpg" alt="">
{glow("s11-ph", 1000, 720, 360, 460, "rgba(140,190,255,.8)")}
{glow("s11-bulb", 1170, 120, 380, 300, "rgba(255,214,110,.6)")}
""", "\n".join(s11_out), "\n".join(s11_js) + '\npulse("#s11-bulb",0,6,.3,.7,2);', "Viral claim check")

# ---------------------------------------------------------------- S12 picnic (gerrymandering)
E = lambda cx, cy, rx, ry: f"M{cx-rx},{cy} a{rx},{ry} 0 1,0 {2*rx},0 a{rx},{ry} 0 1,0 {-2*rx},0"
fair = [E(542, 608, 238, 203), E(1030, 620, 235, 208), E(1523, 611, 241, 211)]
g1 = E(542, 608, 236, 200)
g2 = "M858,700 C960,682 1260,676 1500,700 C1560,712 1560,840 1490,848 C1260,866 960,866 880,850 C820,836 812,712 858,700 Z"
g3 = "M990,560 C1000,505 1560,500 1600,540 C1640,575 1735,640 1735,720 C1738,820 1600,850 1580,812 C1560,760 1575,700 1530,680 C1400,672 1100,676 1010,672 C960,665 980,610 990,560 Z"
chips = {  # id: (x, y, text, colour)
    "rf1": (542, 862, "GROUP 1: ZOO", MUSTARD), "rf2": (1030, 878, "GROUP 2: ZOO", MUSTARD), "rf3": (1523, 872, "GROUP 3: PARK", "#8FB4FF"),
    "ru1": (542, 862, "GROUP 1: ZOO", MUSTARD), "ru2": (1130, 905, "GROUP 2: PARK", "#8FB4FF"), "ru3": (1745, 905, "GROUP 3: PARK", "#9BE7FF"),
}
chip_html = "".join(
    f'<div class="chalk" id="s12-{k}" style="left:{x}px;top:{y}px;font-size:32px;color:{c};text-shadow:0 0 10px rgba(0,0,0,.85),0 0 3px rgba(0,0,0,.9)">{t}</div>'
    for k, (x, y, t, c) in chips.items())
scene("s12", 40, f"""
<img class="plate" src="assets/img/s12_plate.jpg" alt="">
<svg class="over" viewBox="0 0 1920 1080">
  <path id="s12-g1f" d="{g1}" fill="rgba(226,188,63,.45)" opacity="0"/>
  <path id="s12-g2f" d="{g2}" fill="rgba(51,115,205,.50)" opacity="0"/>
  <path id="s12-g3f" d="{g3}" fill="rgba(120,215,255,.45)" opacity="0"/>
  <g filter="url(#chalkline)" fill="none" stroke="#F6F1E7" stroke-width="7" stroke-linecap="round" opacity=".92">
    <path id="s12-f1" d="{fair[0]}"/><path id="s12-f2" d="{fair[1]}"/><path id="s12-f3" d="{fair[2]}"/>
  </g>
  <g filter="url(#chalkline)" fill="none" stroke-width="8" stroke-linecap="round">
    <path id="s12-g1" d="{g1}" stroke="#FFE08A"/><path id="s12-g2" d="{g2}" stroke="#8FB4FF"/><path id="s12-g3" d="{g3}" stroke="#9BE7FF"/>
  </g>
</svg>
<img class="plate" src="assets/img/s12_kids.png" alt="" style="position:absolute">
{chip_html}
<div class="chalk" id="s12-b0" style="left:1178px;top:212px;font-size:34px;line-height:1.1;text-align:center">ZOO 5<br><span style="font-size:30px">PARK 4</span></div>
<div class="chalk" id="s12-b1" style="left:1178px;top:212px;font-size:34px;line-height:1.1;text-align:center">ZOO 2<br><span style="font-size:30px">PARK 1</span></div>
<div class="chalk" id="s12-b2" style="left:1178px;top:212px;font-size:34px;line-height:1.1;text-align:center;color:#ffd9a0">ZOO 1<br><span style="font-size:30px">PARK 2</span></div>
""", """<div class="illus" id="s12-il">ILLUSTRATION — FOR EXPLAINING ONLY</div>
<div class="tag" id="s12-t0" style="left:960px;top:150px">5 WANT THE ZOO · 4 WANT THE PARK</div>
<div class="tag" id="s12-t1" style="left:960px;top:150px">FAIR GROUPS → ZOO WINS</div>
<div class="tag red" id="s12-t2" style="left:960px;top:150px">SAME KIDS. NEW LINES. → PARK WINS</div>
<div class="tag" id="s12-pk" style="left:560px;top:290px">PACKING<small>squeeze one side into one group</small></div>
<div class="tag blue" id="s12-cr" style="left:1420px;top:1000px">CRACKING<small>spread the rest so they lose everywhere</small></div>
<div class="tag" id="s12-m1" style="left:1160px;top:150px">KIDS = VOTERS · GROUPS = CONSTITUENCIES</div>
<div class="tag red" id="s12-m2" style="left:600px;top:1000px">TEACHER = WHOEVER DRAWS THE MAP</div>""", r"""
cam("#s12-cam",40,[1.0,0,0],[1.06,0,10,"50% 60%"]);
["#s12-t0","#s12-t1","#s12-t2","#s12-pk","#s12-cr","#s12-m1","#s12-m2","#s12-b0","#s12-b1","#s12-b2"].forEach(s=>center(s));
["#s12-rf1","#s12-rf2","#s12-rf3","#s12-ru1","#s12-ru2","#s12-ru3"].forEach(s=>center(s,-4));
fade("#s12-il",.2,.4);
pop("#s12-t0",1.0); fade("#s12-b0",1.4,.5);
// fair grouping
out("#s12-t0",5.4,.3); draw("#s12-f1",5.6,1.1); draw("#s12-f2",6.2,1.1); draw("#s12-f3",6.8,1.1);
pop("#s12-rf1",9.0,.4); pop("#s12-rf2",9.6,.4); pop("#s12-rf3",10.2,.4);
out("#s12-b0",11.0,.3); fade("#s12-b1",11.3,.5); pop("#s12-t1",11.6);
// teacher wipes the lines
out("#s12-t1",15.0,.3); tl.to(["#s12-f1","#s12-f2","#s12-f3"],{opacity:0,duration:.9},15.2);
out("#s12-rf1",15.2,.4); out("#s12-rf2",15.2,.4); out("#s12-rf3",15.2,.4); out("#s12-b1",15.4,.3);
// unfair grouping
draw("#s12-g1",17.0,1.0); draw("#s12-g2",17.8,1.3); draw("#s12-g3",18.8,1.5);
fade("#s12-g1f",18.0,.5,.55); fade("#s12-g2f",19.1,.5,.55); fade("#s12-g3f",20.3,.5,.55);
pop("#s12-ru1",21.0,.4); pop("#s12-ru2",21.6,.4); pop("#s12-ru3",22.2,.4);
fade("#s12-b2",23.0,.5); pop("#s12-t2",23.3);
// packing / cracking
out("#s12-t2",26.4,.3); tl.to("#s12-g1f",{opacity:1,duration:.5},26.6); tl.to(["#s12-g2f","#s12-g3f"],{opacity:.25,duration:.5},26.6); pop("#s12-pk",26.8);
tl.to("#s12-g1f",{opacity:.4,duration:.5},29.8); tl.to(["#s12-g2f","#s12-g3f"],{opacity:1,duration:.5},30.0); pop("#s12-cr",30.4);
// the mapping
out("#s12-pk",34.0,.3); out("#s12-cr",34.0,.3); pop("#s12-m1",34.4); pop("#s12-m2",36.2);
""", "Picnic example — gerrymandering")

# ---------------------------------------------------------------- S13 who draws the map
scene("s13", 12, f"""
<img class="plate" src="assets/img/s13.jpg" alt="">
{glow("s13-map", 900, 760, 1000, 420, "rgba(255,206,90,.45)")}
{glow("s13-gv", 1392, 816, 240, 200, "rgba(255,90,80,.7)")}
<svg class="over" viewBox="0 0 1920 1080"><g stroke="#FF4D4D" stroke-width="12" stroke-linecap="round" opacity="0" id="s13-x">
<line x1="1312" y1="742" x2="1472" y2="890"/><line x1="1472" y1="742" x2="1312" y2="890"/></g></svg>
""", """<div class="tag" id="s13-c" style="left:1020px;top:130px">CHAIR: SUPREME COURT JUDGE<small>serving or retired</small></div>
<div class="tag blue" id="s13-e" style="left:420px;top:300px">CHIEF ELECTION COMMISSIONER<small>or a commissioner they pick</small></div>
<div class="tag blue" id="s13-s" style="left:1600px;top:330px">STATE ELECTION<br>COMMISSIONER</div>
<div class="tag" id="s13-a" style="left:560px;top:990px;font-size:26px">+ 5 MPs AND 5 MLAs PER STATE · ADVISE, NO VOTE</div>
<div class="tag red" id="s13-g" style="left:1460px;top:990px">FINAL MAP: NO COURT CHALLENGE<small>once published in the gazette</small></div>""", r"""
cam("#s13-cam",12,[1.0,0,0],[1.08,0,15,"50% 55%"]);
["#s13-c","#s13-e","#s13-s","#s13-a","#s13-g"].forEach(s=>center(s));
glowOn("#s13-map",0,1.2,.6);
pop("#s13-c",.8); pop("#s13-e",2.2); pop("#s13-s",3.4); pop("#s13-a",5.0);
glowOn("#s13-gv",7.2,.5,.9); tl.fromTo("#s13-x",{opacity:0,scale:1.6,transformOrigin:"1392px 816px"},{opacity:1,scale:1,duration:.3,ease:"power4.in"},7.6);
pop("#s13-g",8.0);
""", "Who draws the map")

# ---------------------------------------------------------------- S14 what next
stations = [(205, 448, "LOK SABHA", True), (378, 464, "RAJYA SABHA", True), (520, 483, "HALF THE STATES", False),
            (637, 499, "PRESIDENT", False), (730, 512, "COMMISSION", False), (806, 517, "2029 ELECTION", False)]
s14 = ['<img class="plate" src="assets/img/s14.jpg" alt="">', glow("s14-you", 456, 475, 140, 140, "rgba(255,230,140,1)")]
for i, (x, y, n, done) in enumerate(stations):
    up = i % 2 == 0
    yy = y - 62 if up else y + 58
    s14.append(f'<div class="chalk" id="s14-s{i}" style="left:{x}px;top:{yy}px;font:800 {22 if i<5 else 24}px Inter,sans-serif;filter:none;color:{"#FFE9A8" if done else "#dfe7ff"}">{n}{" ✓" if done else ""}</div>')
s14.append('<div class="neon" id="s14-yh" style="left:456px;top:548px;font-size:20px;color:#041237;background:#E2BC3F;padding:4px 10px;border-radius:4px;text-shadow:none">YOU ARE HERE</div>')
s14.append(glow("s14-end", 806, 517, 160, 160, "rgba(255,230,140,1)"))
s14_js = ['cam("#s14-cam",12,[1.06,120,20],[1.14,40,30,"25% 45%"]);', 'center("#s14-cam .chalk"); center("#s14-yh");']
for i in range(6):
    s14_js.append(f'fade("#s14-s{i}",{0.6+i*1.1},.4);')
s14_js += ['glowOn("#s14-you",2.6,.4,1); pulse("#s14-you",3.0,5,.4,1,.4); pop("#s14-yh",2.8);',
           'glowOn("#s14-end",7.4,.6,.9); pop("#s14-big",8.4,.6); center("#s14-big");']
scene("s14", 12, "\n".join(s14), """<div class="neon" id="s14-big" style="left:1440px;top:170px;font-size:150px;letter-spacing:.04em">2029</div>
<div class="tag" id="s14-n" style="left:1440px;top:290px;font-size:24px">NEW MAP · MORE SEATS · 33% WOMEN</div>""",
      "\n".join(s14_js) + '\ncenter("#s14-n"); pop("#s14-n",9.2);', "What happens next")

# ---------------------------------------------------------------- S15 payoff
scene("s15", 7, f"""
<img class="plate" src="assets/img/s15.jpg" alt="">
{glow("s15-p", 1408, 566, 360, 160, "rgba(255,206,90,.9)")}
{glow("s15-f", 330, 1010, 900, 200, "rgba(255,214,110,.6)")}
""", """<div class="neon" id="s15-l1" style="left:1150px;top:200px;font-size:86px;letter-spacing:.01em">ONE MAP.</div>
<div class="neon" id="s15-l2" style="left:1150px;top:300px;font-size:86px;letter-spacing:.01em">25 YEARS.</div>
<div class="neon" id="s15-l3" style="left:1150px;top:400px;font-size:86px;letter-spacing:.01em;color:#E2BC3F;text-shadow:0 0 22px rgba(226,188,63,.7)">YOUR VOTE.</div>""", r"""
cam("#s15-cam",7,[1.1,40,-20,"70% 55%"],[1.0,0,0]);
center("#s15-l1"); center("#s15-l2"); center("#s15-l3");
glowOn("#s15-p",.2,1.2,.9); pulse("#s15-f",0,3,.4,.8,1);
pop("#s15-l1",1.0,.5); pop("#s15-l2",1.8,.5); pop("#s15-l3",2.6,.6);
""", "Payoff — one map, 25 years, your vote")


def write():
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    t = 0
    hosts = []
    for s in SCENES:
        sid = s["id"]
        html = f"""<template>
<style>
{BASE_CSS}
</style>
<div id="root" data-composition-id="{sid}" data-width="1920" data-height="1080" data-layout-allow-overflow data-layout-allow-overlap>
{CHALK_FILTER}
<div class="cam" id="{sid}-cam">
{s["cam"]}
</div>
<div class="vig"></div>
{s["outer"]}
</div>
<script>
(function(){{
{HELPERS}
{s["js"]}
tl.to({{}},{{duration:{s["dur"]}}},0);
window.__timelines["{sid}"] = tl;
}})();
</script>
</template>
"""
        with open(os.path.join(HERE, "compositions", f"{sid}.html"), "w") as f:
            f.write(html)
        hosts.append(f'      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" '
                     f'data-start="{t}" data-duration="{s["dur"]}" data-track-index="1" data-track-kind="graphics" '
                     f'data-width="1920" data-height="1080"></div>  <!-- {s["title"]} -->')
        s["start"] = t
        t += s["dur"]
    index = f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="assets/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #041237; }}
      #root {{ position: relative; width: 100%; height: 100%; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{t}" data-width="1920" data-height="1080">
{chr(10).join(hosts)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      tl.to({{}}, {{ duration: {t} }}, 0);
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
"""
    with open(os.path.join(HERE, "index.html"), "w") as f:
        f.write(index)
    with open(os.path.join(HERE, "SCENES.tsv"), "w") as f:
        f.write("id\tstart\tduration\ttitle\n")
        for s in SCENES:
            f.write(f'{s["id"]}\t{s["start"]}\t{s["dur"]}\t{s["title"]}\n')
    print("total", t, "s,", len(SCENES), "scenes")


if __name__ == "__main__":
    write()
