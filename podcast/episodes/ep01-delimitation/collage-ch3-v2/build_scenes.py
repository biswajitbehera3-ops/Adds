"""EP01 Chapter 3 v2 — "April fail, December pass", rebuilt shot-for-shot on the measured grammar of a reference
preview (EarnEdits "Twitter — the brand that disappeared overnight"): 12 shots, 2.5-5.5 s each, a slow push on every
shot, words building on label tape, 2-frame tint flashes on cuts, papers flying in and stacking, a cut-out with an
outline, a highlighter wipe, radiating lines, an end card. Our content: real headline screenshots (credited on screen),
PM Modi's official portrait (Government of India, GODL-India), our blue/yellow palette, English only.
Facts (all checked against the cited reports): 17 Apr 2026 defeated 298 for, 352 needed (Indian Express); 'first
failure in my 12-year career' (NDTV, 2 Dec 2026); 1 Dec Lok Sabha 363-166 (The Hindu); 3 Dec Rajya Sabha 177-65 (ThePrint).
Run: python3 build_scenes.py, then `hyperframes check`, `snapshot`, `render`."""
import wave

COMMON = """
#root{position:absolute;inset:0;overflow:hidden;font-family:'Archivo Black',sans-serif}
.ground{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,#3373CD 0%,#2456AF 36%,#193E8E 68%,#0B1F55 100%)}
.floor{position:absolute;left:0;right:0;bottom:0;height:120px;background:#0B1F55;box-shadow:0 -6px 0 rgba(4,18,55,.35) inset}
.cam{position:absolute;inset:0;transform-origin:50% 50%}
.paper{position:absolute;background:#F2EBDD url(assets/tex/paper.jpg);background-size:600px;box-shadow:14px 18px 0 rgba(4,18,55,.35)}
.clip-img{position:absolute;background:#fff;padding:14px;box-shadow:16px 20px 0 rgba(4,18,55,.38)}
.clip-img img{display:block;width:100%;height:auto}
.clip-img .src{position:absolute;left:14px;bottom:-46px;background:#111418;color:#F6F1E7;font:700 30px 'Oswald';padding:6px 14px;letter-spacing:1px}
.words{position:absolute;color:#F6F1E7;font-style:italic;font-size:64px;line-height:1.05;text-shadow:5px 6px 0 rgba(4,18,55,.45);max-width:1500px;white-space:nowrap}
.words span{display:inline-block;margin-right:16px}
.words .big{font-size:150px;color:#E2BC3F;font-style:normal;font-family:'League Gothic';letter-spacing:2px}
.words .red{color:#FF6B5E}
.tape{position:absolute;display:flex;flex-wrap:wrap;gap:10px;max-width:1300px}
.tape span{display:inline-block;background:#111418;color:#F6F1E7;font-style:italic;font-size:58px;line-height:1;padding:10px 18px 14px;transform:skewX(-6deg)}
.tape span.y{background:#E2BC3F;color:#111418}.tape span.r{background:#D23B32}
.stamp{position:absolute;font-family:'Archivo Black';font-size:130px;letter-spacing:6px;border:14px solid;border-radius:18px;padding:0 40px;opacity:0}
.flash{position:absolute;inset:0;opacity:0;pointer-events:none}
.halftone{background-image:radial-gradient(rgba(17,20,24,.5) 1.2px,transparent 1.5px);background-size:8px 8px}
"""

def scene(cid, dur, body, js, css='', flash='#E2BC3F'):
    return f"""<template>
<style>{COMMON}{css}</style>
<div id="root" data-composition-id="{cid}" data-width="1920" data-height="1080" data-duration="{dur}" data-layout-allow-overflow data-layout-allow-overlap>
<div class="ground"></div>
<div class="cam" id="{cid}-cam">
{body}
</div>
<div class="flash" id="{cid}-flash" style="background:{flash}"></div>
</div>
<script>
const tl = gsap.timeline({{paused:true}});
// word-by-word build: each word lands from a blur in 0.13 s, 0.08 s apart (measured on the reference)
const W = (sel, at, stag=0.08) => tl.fromTo(sel,{{opacity:0,filter:'blur(6px)',y:8}},{{opacity:1,filter:'blur(0px)',y:0,duration:.13,stagger:stag,ease:'power3.out'}},at);
// tape boxes: the empty box lands first, then its word fades in (reference 23.0-23.5 s)
const T = (sel, at) => {{ tl.fromTo(sel,{{scaleX:0,transformOrigin:'0 50%'}},{{scaleX:1,duration:.12,stagger:.07,ease:'power3.out'}},at);
  tl.fromTo(sel+' b',{{opacity:0}},{{opacity:1,duration:.08,stagger:.07}},at+.12); }};
// 2-frame tint flash on the cut (reference 6.25 / 6.5 s)
tl.fromTo('#{cid}-flash',{{opacity:.75}},{{opacity:0,duration:.07,ease:'none'}},0);
// slow push on every shot (reference: constant 3-6 % push inside each shot)
tl.fromTo('#{cid}-cam',{{scale:1}},{{scale:1.05,duration:{dur},ease:'none'}},0);
{js}
window.__timelines["{cid}"] = tl;
</script>
</template>
"""

def tape(id_, x, y, words, rot=-2, size=None):
    st = f'font-size:{size}px;' if size else ''
    sp = ''.join(f'<span class="{c}" style="{st}"><b style="font-weight:inherit">{w}</b></span>' for w, c in words)
    return f'<div class="tape" id="{id_}" style="left:{x}px;top:{y}px;transform:rotate({rot}deg)">{sp}</div>'

def words(id_, x, y, parts):
    sp = ''.join(f'<span class="{c}">{w}</span>' for w, c in parts)
    return f'<div class="words" id="{id_}" style="left:{x}px;top:{y}px">{sp}</div>'

def clip(id_, src, x, y, w, rot, credit):
    return (f'<div class="clip-img" id="{id_}" style="left:{x}px;top:{y}px;width:{w}px;transform:rotate({rot}deg)">'
            f'<img src="assets/img/{src}" alt=""><div class="src">{credit}</div></div>')

S = []
# 1 · 0.00-2.75  APRIL 2026 calendar, fast push in, circle on the 17th, giant year crosses
days = ''.join(f'<div class="d" id="c1-d{i}">{i}</div>' for i in range(1, 31))
S.append(('c1', 2.75, f"""
<div class="floor"></div>
<div class="paper" id="c1-cal" style="left:560px;top:90px;width:800px;height:820px;transform:rotate(-2deg)">
 <div class="mon">April 2026</div>
 <div class="wk"><i>S</i><i>M</i><i>T</i><i>W</i><i>T</i><i>F</i><i>S</i></div>
 <div class="grid">{''.join('<div class="d"></div>' for _ in range(3))}{days}</div>
 <svg id="c1-ring" width="800" height="820" style="position:absolute;inset:0;overflow:visible"><path d="" fill="none" stroke="#E2BC3F" stroke-width="9" stroke-linecap="round"/></svg>
</div>
<div id="c1-year">2026</div>
""", """
tl.fromTo('#c1-cal',{scale:.55,opacity:1},{scale:1,opacity:1,duration:.7,ease:'expo.out'},0);
// ring around the 17th, drawn as a loose loop that overshoots its start
const d17=document.querySelector('#c1-d17'), cal=document.querySelector('#c1-cal');
const r=d17.getBoundingClientRect ? null:null;
const cx=d17.offsetLeft+document.querySelector('#c1-cal .grid').offsetLeft+d17.offsetWidth/2, cy=d17.offsetTop+document.querySelector('#c1-cal .grid').offsetTop+d17.offsetHeight/2;
const ring=document.querySelector('#c1-ring path');
ring.setAttribute('d',`M ${cx-46} ${cy-14} C ${cx-40} ${cy-52}, ${cx+52} ${cy-50}, ${cx+54} ${cy-4} C ${cx+56} ${cy+40}, ${cx-48} ${cy+46}, ${cx-50} ${cy+4} C ${cx-51} ${cy-20}, ${cx-20} ${cy-40}, ${cx+6} ${cy-42}`);
const L=ring.getTotalLength(); ring.style.strokeDasharray=L;
tl.fromTo(ring,{strokeDashoffset:L},{strokeDashoffset:0,duration:.45,ease:'power2.inOut'},.45);
tl.fromTo('#c1-year',{x:-1700,filter:'blur(16px)'},{x:330,filter:'blur(0px)',duration:.7,ease:'expo.out'},1.0);
tl.to('#c1-year',{x:2100,filter:'blur(16px)',duration:.3,ease:'power3.in'},2.42);
""", """
#c1-cal .mon{position:absolute;left:0;right:0;top:46px;text-align:center;font:900 104px 'Playfair Display';color:#111418}
#c1-cal .wk{position:absolute;left:60px;right:60px;top:210px;display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font:500 38px 'Oswald';color:#5B5852}
#c1-cal .wk i{font-style:normal;border-left:2px solid rgba(17,20,24,.25)}
#c1-cal .grid{position:absolute;left:60px;right:60px;top:280px;display:grid;grid-template-columns:repeat(7,1fr);row-gap:30px;text-align:center;font:500 46px 'Oswald';color:#111418}
#c1-cal .grid .d{border-left:2px solid rgba(17,20,24,.25)}
#c1-year{position:absolute;top:250px;left:0;font-family:'League Gothic';font-size:560px;line-height:1;color:#111418;white-space:nowrap}
"""))
# 2 · 2.75-6.00  the government brings the bill: PM cut-out slides in, words build, TWO-THIRDS lands
S.append(('c2', 3.25, f"""
<div class="floor"></div>
<div id="c2-modi"><img src="assets/img/modi_cut.png" alt=""></div>
{words('c2-w1', 110, 80, [('The','') ,('government','') ,('brought','') ,('the','') ,('bill.','')])}
{words('c2-w2', 110, 190, [('It','') ,('needed','') ,('a','')])}
{words('c2-w3', 100, 270, [('TWO-THIRDS','big')])}
{words('c2-w4', 110, 440, [('majority.','')])}
<svg id="c2-arc" width="1920" height="1080" style="position:absolute;inset:0"><path d="M 700 520 C 820 430, 980 420, 1080 470" fill="none" stroke="#F6F1E7" stroke-width="5" stroke-linecap="round"/></svg>
<div class="credit" id="c2-cr" style="right:auto;left:40px">Photo: Government of India (GODL-India)</div>
""", """
tl.fromTo('#c2-modi',{x:-900},{x:0,duration:.32,ease:'expo.out'},0);
W('#c2-w1 span',.25); W('#c2-w2 span',.85);
tl.fromTo('#c2-w3 span',{opacity:0,scale:1.6,filter:'blur(10px)'},{opacity:1,scale:1,filter:'blur(0px)',duration:.18,ease:'power4.out'},1.1);
W('#c2-w4 span',1.35);
const arc=document.querySelector('#c2-arc path'),AL=arc.getTotalLength(); arc.style.strokeDasharray=AL;
tl.fromTo(arc,{strokeDashoffset:AL},{strokeDashoffset:0,duration:.4,ease:'power2.out'},2.4);
tl.fromTo('#c2-cr',{opacity:0},{opacity:1,duration:.2},.3);
""", """
#c2-modi{position:absolute;right:120px;bottom:0;width:720px}
#c2-modi img{width:100%;display:block;filter:drop-shadow(0 0 0 #F6F1E7) drop-shadow(14px 16px 0 rgba(4,18,55,.4))}
.credit{position:absolute;right:40px;bottom:24px;font:500 28px 'Oswald';color:rgba(246,241,231,.9)}
"""))
# 3 · 6.00-9.25  April papers fly in and stack: red tint flash, grey flash, small clip, stack, push
S.append(('c3', 3.25, f"""
{clip('c3-a','clip_ie.jpg',1150,90,520,6,'')}
{clip('c3-b','clip_ie.jpg',120,420,600,-8,'')}
{clip('c3-c','clip_ie.jpg',420,70,1080,-2,'The Indian Express · 27 Nov 2026')}
<div class="tint" id="c3-tint"></div>
""", """
tl.fromTo('#c3-tint',{opacity:0,backgroundColor:'#D23B32'},{opacity:.55,duration:.04},.3); tl.to('#c3-tint',{backgroundColor:'#8A8F98',duration:.01},.38); tl.to('#c3-tint',{opacity:0,duration:.05},.46);
tl.fromTo('#c3-a',{x:600,y:-300,rotation:30,scale:.6},{x:0,y:0,rotation:6,scale:1,duration:.35,ease:'expo.out'},.05);
tl.fromTo('#c3-b',{x:-700,y:400,rotation:-30},{x:0,y:0,rotation:-8,duration:.4,ease:'expo.out'},.5);
tl.fromTo('#c3-c',{y:1200,rotation:8},{y:0,rotation:-2,duration:.5,ease:'expo.out'},1.0);
tl.fromTo('#c3-c',{scale:1},{scale:1.12,duration:1.7,ease:'power1.inOut'},1.5);
""", """
.tint{position:absolute;inset:0;mix-blend-mode:multiply;opacity:0}
#c3-c .src{bottom:auto;top:-48px}
"""))
# 4 · 9.25-12.75  the number: 298 votes, 352 needed, 54 short
S.append(('c4', 3.5, f"""
<div class="halftone" style="position:absolute;inset:0;opacity:.35"></div>
{words('c4-l', 140, 120, [('On','') ,('17 April,','') ,('the','') ,('bill','') ,('got','')])}
<div id="c4-num">298</div>
{tape('c4-t', 1080, 330, [('votes','') ,('for','')], -3)}
{tape('c4-t2', 1080, 470, [('352','y') ,('were','') ,('needed','')], -3)}
{tape('c4-t3', 1080, 640, [('54 short','r')], -3, 84)}
""", """
tl.fromTo('#c4-cam',{x:-1920},{x:0,duration:.3,ease:'expo.out'},0);
W('#c4-l span',.3);
tl.fromTo('#c4-num',{scale:2.2,opacity:0,filter:'blur(12px)'},{scale:1,opacity:1,filter:'blur(0px)',duration:.22,ease:'power4.out'},.75);
T('#c4-t span',1.25); T('#c4-t2 span',1.8); T('#c4-t3 span',2.5);
""", """
#c4-num{position:absolute;left:150px;top:240px;font-family:'League Gothic';font-size:640px;line-height:1;color:#F6F1E7;text-shadow:18px 20px 0 rgba(4,18,55,.45)}
"""))
# 5 · 12.75-18.50  PM cut-out with an outline, paper speech bubble, his words build
S.append(('c5', 5.75, f"""
<div id="c5-frame"><img src="assets/img/modi_cut.png" alt=""></div>
<svg id="c5-bub" width="620" height="300" style="position:absolute;left:1040px;top:120px;overflow:visible"><path d="M 30 40 Q 30 10 70 10 L 560 10 Q 600 10 600 50 L 600 200 Q 600 240 560 240 L 180 240 L 90 300 L 120 240 L 70 240 Q 30 240 30 200 Z" fill="#F2EBDD" stroke="#111418" stroke-width="6"/></svg>
<div id="c5-q"><span>"First</span> <span>failure</span> <span>in</span> <span>my</span> <span class="hl">12-year</span> <span>career"</span></div>
{tape('c5-t', 1040, 470, [('Later,','') ,('the PM','y') ,('said:','')], -2)}
<div class="credit" id="c5-cr">PM Modi, Rajya Sabha, Dec 2026 · Photo: Government of India (GODL-India)</div>
""", """
tl.fromTo('#c5-frame',{scale:.4,rotation:-14,opacity:0},{scale:1.04,rotation:3,opacity:1,duration:.45,ease:'back.out(1.7)'},0);
tl.to('#c5-frame',{scale:1,rotation:2,duration:.4,ease:'power2.out'},.45);
T('#c5-t span',.6);
const b=document.querySelector('#c5-bub path'),BL=b.getTotalLength(); b.style.strokeDasharray=BL;
tl.fromTo(b,{strokeDashoffset:BL,fillOpacity:0},{strokeDashoffset:0,duration:.45,ease:'power2.out'},1.5);
tl.to(b,{fillOpacity:1,duration:.15},1.9);
W('#c5-q span',2.0,.12);
tl.fromTo('#c5-cr',{opacity:0},{opacity:1,duration:.2},.4);
// slide right and settle, like the reference's shot move at 15.75 s
tl.to('#c5-cam',{x:-60,duration:.3,ease:'power2.inOut'},3.6);
""", """
#c5-frame{position:absolute;left:260px;top:170px;width:620px;padding:16px 16px 0;background:#F6F1E7;box-shadow:0 0 0 6px #E2BC3F,18px 22px 0 6px rgba(4,18,55,.4)}
#c5-frame img{width:100%;display:block}
#c5-q{position:absolute;left:1100px;top:150px;width:470px;font:italic 52px/1.12 'Archivo Black';color:#111418}
#c5-q span{display:inline-block}
#c5-q .hl{background:#E2BC3F;padding:0 8px}
.credit{position:absolute;right:40px;bottom:24px;font:500 28px 'Oswald';color:rgba(246,241,231,.9)}
"""))
# 6+7 · 18.50-23.00  blur morph into the real NDTV clip, a highlighter swipe across the headline
S.append(('c6', 4.5, f"""
{clip('c6-c','clip_ndtv.jpg',560,60,800,-4,'NDTV · 2 Dec 2026')}
<div id="c6-hl"></div>
{tape('c6-t', 1300, 760, [('his','') ,('first','') ,('defeat','r'),('in','') ,('12 years','y')], -3)}
""", """
tl.fromTo('#c6-c',{filter:'blur(30px)',scale:1.3,opacity:0},{filter:'blur(0px)',scale:1,opacity:1,duration:.4,ease:'power3.out'},0);
tl.fromTo('#c6-hl',{scaleX:0},{scaleX:1,duration:.5,ease:'power2.inOut'},.8);
T('#c6-t span',1.8);
""", """
#c6-c .src{bottom:auto;top:-48px}
#c6-hl{position:absolute;left:612px;top:178px;width:600px;height:170px;background:#E2BC3F;mix-blend-mode:multiply;opacity:.75;transform:rotate(-4deg);transform-origin:0 50%}
"""))
# 8 · 23.00-25.00  tape boxes build, paper calendar slip flies in, torn strips
S.append(('c8', 2.0, f"""
{tape('c8-t', 160, 300, [('Then,','') ,('on','') ,('30 November,','y')], -2, 80)}
{tape('c8-t2', 160, 440, [('a','') ,('new','') ,('version','r')], -2, 80)}
<div class="paper" id="c8-cal"><b>NOV</b><span>30</span></div>
<div class="torn" id="c8-s1"></div><div class="torn" id="c8-s2"></div>
""", """
T('#c8-t span',.05); T('#c8-t2 span',.45);
tl.fromTo('#c8-cal',{x:900,y:300,rotation:30},{x:0,y:0,rotation:-6,duration:.4,ease:'expo.out'},.7);
tl.fromTo('#c8-s1',{x:700},{x:0,duration:.35,ease:'expo.out'},.9); tl.fromTo('#c8-s2',{x:900},{x:0,duration:.35,ease:'expo.out'},1.0);
""", """
#c8-cal{left:1260px;top:420px;width:380px;height:420px;text-align:center}
#c8-cal b{display:block;margin-top:30px;font:700 60px 'Oswald';letter-spacing:12px;color:#D23B32}
#c8-cal span{display:block;font-family:'League Gothic';font-size:260px;line-height:1;color:#111418}
.torn{position:absolute;height:70px;background:#F2EBDD url(assets/tex/paper.jpg);clip-path:polygon(0 12%,6% 0,14% 18%,22% 4%,31% 15%,40% 2%,52% 16%,63% 3%,74% 14%,86% 1%,100% 10%,100% 88%,92% 100%,80% 86%,68% 98%,55% 85%,43% 97%,30% 84%,18% 98%,8% 86%,0 95%)}
#c8-s1{left:1180px;top:330px;width:420px;transform:rotate(8deg)}#c8-s2{left:1320px;top:880px;width:360px;transform:rotate(-6deg)}
"""))
# 9 · 25.00-27.00  The Hindu clip on a panel + the Lok Sabha count
S.append(('c9', 2.0, f"""
<div id="c9-panel"></div>
{clip('c9-c','clip_hindu.jpg',180,80,820,-3,'The Hindu · 2 Dec 2026')}
<div class="vote" id="c9-v"><i>1 DEC · LOK SABHA</i><span class="y" id="c9-y">0</span><span class="d">–</span><span class="n" id="c9-n">0</span></div>
""", """
tl.fromTo('#c9-panel',{scaleY:0},{scaleY:1,duration:.3,ease:'expo.out'},0);
tl.fromTo('#c9-c',{y:-1100,rotation:-12},{y:0,rotation:-3,duration:.4,ease:'expo.out'},.1);
tl.fromTo('#c9-v',{x:800,opacity:0},{x:0,opacity:1,duration:.3,ease:'expo.out'},.5);
const cnt=(id,to,at,du)=>{const o={v:0},e=document.querySelector(id);tl.fromTo(o,{v:0},{v:to,duration:du,ease:'power2.out',onUpdate:()=>{e.textContent=Math.round(o.v)}},at)};
cnt('#c9-y',363,.6,.9); cnt('#c9-n',166,.6,.9);
""", """
#c9-panel{position:absolute;left:1060px;top:0;width:700px;height:1080px;background:#111418;transform-origin:50% 0}
#c9-c .src{bottom:auto;top:-48px}
.vote{position:absolute;left:1100px;top:380px;font-family:'League Gothic';font-size:230px;line-height:1;color:#F6F1E7}
.vote i{display:block;font:700 40px 'Oswald';font-style:normal;letter-spacing:4px;color:#E2BC3F;margin-bottom:12px}
.vote .y{color:#E2BC3F}.vote .d{color:#8A8F98;margin:0 14px}
"""))
# 10 · 27.00-32.50  ThePrint clip, white lines radiate, marker words
S.append(('c10', 5.5, f"""
<div class="floor" style="height:200px;background:#0B1F55"></div>
{clip('c10-c','clip_print.jpg',140,120,900,2,'ThePrint · 3 Dec 2026')}
<svg id="c10-rays" width="1920" height="1080" style="position:absolute;inset:0"></svg>
<div class="mk" id="c10-m1">3 December</div>
<div class="mk" id="c10-m2">Rajya Sabha</div>
<div class="vote2" id="c10-v"><span class="y" id="c10-y">0</span><span class="d">–</span><span class="n" id="c10-n">0</span></div>
""", """
tl.fromTo('#c10-c',{x:-1300,rotation:-10},{x:0,rotation:2,duration:.4,ease:'expo.out'},0);
const svg=document.querySelector('#c10-rays');
const RAYS=[[-70,-30],[-40,-55],[-10,-68],[25,-60],[55,-40],[75,-12],[70,20],[45,48]];
RAYS.forEach(([dx,dy],i)=>{const p=document.createElementNS('http://www.w3.org/2000/svg','line');
  p.setAttribute('x1',590);p.setAttribute('y1',520);p.setAttribute('x2',590+dx*22);p.setAttribute('y2',520+dy*22);
  p.setAttribute('stroke','#F6F1E7');p.setAttribute('stroke-width',5);p.setAttribute('stroke-linecap','round');svg.appendChild(p);
  const L=Math.hypot(dx*22,dy*22);p.style.strokeDasharray=L;tl.fromTo(p,{strokeDashoffset:L},{strokeDashoffset:0,duration:.35,ease:'power2.out'},2.2+i*.05);});
tl.set('#c10-rays',{zIndex:-1},0);
tl.fromTo('#c10-m1',{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)',duration:.4},2.9);
tl.fromTo('#c10-m2',{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)',duration:.4},3.3);
tl.fromTo('#c10-v',{opacity:0,y:40},{opacity:1,y:0,duration:.2},3.8);
const cnt=(id,to,at,du)=>{const o={v:0},e=document.querySelector(id);tl.fromTo(o,{v:0},{v:to,duration:du,ease:'power2.out',onUpdate:()=>{e.textContent=Math.round(o.v)}},at)};
cnt('#c10-y',177,3.9,.9); cnt('#c10-n',65,3.9,.9);
""", """
#c10-c{z-index:2}#c10-c .src{bottom:auto;top:-48px}
.mk{position:absolute;left:1180px;font:italic 74px 'Archivo Black';color:#F6F1E7;transform:rotate(-4deg);text-shadow:5px 6px 0 rgba(4,18,55,.45)}
#c10-m1{top:240px}#c10-m2{top:340px;color:#E2BC3F}
.vote2{position:absolute;left:1180px;top:500px;font-family:'League Gothic';font-size:250px;line-height:1;color:#F6F1E7;background:#111418;padding:6px 36px;transform:rotate(-3deg)}
.vote2 .y{color:#E2BC3F}.vote2 .d{color:#8A8F98;margin:0 14px}
"""))
# 11 · 32.50-37.75  verdict: April vs December, stamps
S.append(('c11', 5.25, f"""
{clip('c11-a','clip_ie.jpg',150,170,620,-6,'')}
{clip('c11-b','clip_hindu.jpg',1060,150,620,4,'')}
<div class="stamp" id="c11-s1" style="left:170px;top:470px;color:#D23B32;border-color:#D23B32;background:rgba(246,241,231,.85)">FAILED</div>
<div class="stamp" id="c11-s2" style="left:1080px;top:470px;color:#1F6B3A;border-color:#1F6B3A;background:rgba(246,241,231,.85)">PASSED</div>
{tape('c11-t', 160, 880, [('April:',''),('298','r'),('→',''),('December:',''),('363','y')], -1, 70)}
""", """
tl.fromTo('#c11-a',{x:-900,rotation:-20},{x:0,rotation:-6,duration:.4,ease:'expo.out'},0);
tl.fromTo('#c11-b',{x:900,rotation:20},{x:0,rotation:4,duration:.4,ease:'expo.out'},.2);
tl.fromTo('#c11-s1',{opacity:0,scale:2.4,rotation:-4},{opacity:1,scale:1,rotation:-12,duration:.16,ease:'power4.in'},.9);
tl.fromTo('#c11-s2',{opacity:0,scale:2.4,rotation:-2},{opacity:1,scale:1,rotation:-8,duration:.16,ease:'power4.in'},1.9);
tl.fromTo('#c11-cam',{x:0},{x:12,duration:.05,yoyo:true,repeat:3,ease:'none',immediateRender:false},1.06);
T('#c11-t span',2.6);
"""))
# 12 · 37.75-42.00  sources card slides in (the reference's end-card slot)
S.append(('c12', 4.25, f"""
<div id="c12-card">
 <h3>Sources</h3>
 <p>17 Apr 2026 vote: The Indian Express, 27 Nov 2026</p>
 <p>"First failure in my 12-year career": NDTV, 2 Dec 2026</p>
 <p>1 Dec Lok Sabha 363-166: The Hindu, 2 Dec 2026</p>
 <p>3 Dec Rajya Sabha 177-65: ThePrint, 3 Dec 2026</p>
 <p>Photo of PM Modi: Government of India, pmindia.gov.in (GODL-India)</p>
</div>
""", """
tl.fromTo('#c12-card',{x:-1400,scale:.6},{x:0,scale:1,duration:.5,ease:'expo.out'},.1);
tl.fromTo('#c12-card p',{opacity:0},{opacity:1,duration:.12,stagger:.12},.5);
""", """
#c12-card{position:absolute;left:330px;top:250px;width:1260px;padding:40px 54px;background:#F6F1E7;box-shadow:16px 20px 0 rgba(4,18,55,.4);font:500 34px/1.5 'Oswald';color:#111418}
#c12-card h3{font:900 60px 'Playfair Display';margin-bottom:12px}
"""))

import os
os.makedirs('compositions', exist_ok=True)
t = 0; hosts = []
for cid, dur, body, js, *rest in S:
    css = rest[0] if rest else ''
    kw = rest[1:] if len(rest) > 1 else []
    flash = {'c2': '#F6F1E7', 'c3': '#D23B32'}.get(cid, '#E2BC3F')
    open(f'compositions/{cid}.html', 'w').write(scene(cid, dur, body, js, css, flash))
    hosts.append(f'<div id="{cid}" data-composition-id="{cid}" data-composition-src="compositions/{cid}.html" data-start="{t:.2f}" data-duration="{dur}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>')
    t = round(t + dur, 2)
total = t
# sound on the visible actions (all synthesised in assets/sfx)
SFX = [('whoosh', .0), ('scribble', .45), ('whoosh', 1.0), ('whoosh', 2.75), ('tick', 3.0), ('tick', 3.6), ('stamp', 3.85),
       ('flip', 6.25), ('paper', 6.5), ('paper', 6.75), ('paper', 7.0), ('whoosh', 9.25), ('stamp', 10.0), ('tick', 10.5), ('tick', 11.05), ('stamp', 11.75),
       ('whoosh', 12.75), ('paper', 13.35), ('scribble', 14.25), ('whoosh', 16.35), ('whoosh', 18.5), ('scribble', 19.3), ('tick', 20.3),
       ('tick', 23.05), ('tick', 23.5), ('paper', 23.7), ('paper', 25.1), ('tick', 25.6), ('tick', 26.0),
       ('whoosh', 27.0), ('scribble', 29.2), ('tick', 30.9), ('tick', 31.3), ('whoosh', 32.5), ('stamp', 33.4), ('stamp', 34.4), ('tick', 35.1),
       ('whoosh', 37.85)]
DUR = {n: round(wave.open(f'assets/sfx/{n}.wav').getnframes() / 48000, 3) for n, _ in SFX}
aud = ''.join(f'<audio id="sfx{i}" src="assets/sfx/{n}.wav" data-start="{s}" data-duration="{DUR[n]}" data-track-index="{3 + i % 4}" data-volume="{0.9 if n == "stamp" else 0.55}"></audio>\n' for i, (n, s) in enumerate(SFX))
open('index.html', 'w').write(f"""<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=1920, height=1080">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:1920px;height:1080px;overflow:hidden;background:#193E8E}}
#grain{{position:absolute;inset:0;background:url(assets/tex/grain.png);opacity:.18;mix-blend-mode:overlay;z-index:50;pointer-events:none}}
#vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(4,18,55,.55));z-index:49;pointer-events:none}}</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1920" data-height="1080">
{chr(10).join(hosts)}
<div id="vig"></div><div id="grain"></div>
{aud}</div>
<script>window.__timelines=window.__timelines||{{}};window.__timelines["main"]=gsap.timeline({{paused:true}});</script></body></html>""")
print('total', total)
