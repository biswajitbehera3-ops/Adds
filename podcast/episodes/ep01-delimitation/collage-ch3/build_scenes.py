"""Writes compositions/*.html for the EP01 Chapter 3 collage scene ("April fail, December pass").
Grammar sampled from a reference preview (paper collage on a saturated ground, label-tape word strips, a hand-drawn
circle on a calendar, giant year type crossing the frame, newspaper props, rubber stamps), re-coloured to the show's
blue/yellow. English only on screen. Re-run after editing; then `hyperframes check`."""
COMMON = """
  #root{position:absolute;inset:0;overflow:hidden;font-family:'Archivo Black',sans-serif}
  .ground{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,#3373CD 0%,#2456AF 38%,#193E8E 70%,#0B1F55 100%)}
  .cam{position:absolute;inset:0;transform-origin:50% 50%}
  .paper{position:absolute;background:#F2EBDD url(assets/tex/paper.jpg);background-size:600px;box-shadow:14px 18px 0 rgba(4,18,55,.35),0 2px 0 rgba(0,0,0,.08)}
  .strip{position:absolute;display:flex;flex-wrap:wrap;gap:10px;max-width:1100px}
  .strip span{display:inline-block;background:#111418;color:#F6F1E7;font-style:italic;font-size:54px;line-height:1;padding:10px 18px 14px;transform:skewX(-6deg)}
  .strip span.y{background:#E2BC3F;color:#111418}
  .strip span.r{background:#D23B32;color:#F6F1E7}
  .stamp{position:absolute;font-family:'Archivo Black';font-size:150px;letter-spacing:6px;border:14px solid;border-radius:18px;padding:0 40px;mix-blend-mode:multiply;opacity:0}
  .halftone{background-image:radial-gradient(rgba(17,20,24,.55) 1.1px,transparent 1.4px);background-size:7px 7px}
"""
def scene(cid, dur, body, script, extra_css=''):
    return f"""<template>
<style>{COMMON}{extra_css}</style>
<div id="root" data-composition-id="{cid}" data-width="1920" data-height="1080" data-duration="{dur}" data-layout-allow-overflow data-layout-allow-overlap>
<div class="ground"></div>
<div class="cam" id="{cid}-cam">
{body}
</div>
</div>
<script>
const tl = gsap.timeline({{paused:true}});
const W = (sel, at, stag=0.09) => tl.fromTo(sel,{{opacity:0,filter:'blur(6px)',y:10}},{{opacity:1,filter:'blur(0px)',y:0,duration:.16,stagger:stag,ease:'power3.out'}},at);
{script}
window.__timelines["{cid}"] = tl;
</script>
</template>
"""
def strip(id_, x, y, words, rot=-2):
    sp=''.join(f'<span class="{c}">{w}</span>' for w,c in words)
    return f'<div class="strip" id="{id_}" style="left:{x}px;top:{y}px;transform:rotate({rot}deg)">{sp}</div>'

# ---------- S1 · APRIL 2026 calendar (0-6.2)
days=''.join(f'<div class="d">{i}</div>' for i in range(1,31))
s1_body=f"""
<div class="paper" id="s1-cal" style="left:560px;top:150px;width:800px;height:760px;transform:rotate(-3deg)">
  <div class="mon" id="s1-mon">APRIL</div>
  <svg id="s1-ring" width="800" height="760" style="position:absolute;inset:0;overflow:visible"><path d="M 205 132 C 260 60, 560 52, 610 118 C 650 175, 520 214, 380 212 C 240 210, 150 180, 190 120 C 215 85, 300 70, 330 72" fill="none" stroke="#E2BC3F" stroke-width="12" stroke-linecap="round"/></svg>
  <div class="wk">S&nbsp;&nbsp;M&nbsp;&nbsp;T&nbsp;&nbsp;W&nbsp;&nbsp;T&nbsp;&nbsp;F&nbsp;&nbsp;S</div>
  <div class="grid">{''.join('<div class="d"></div>' for _ in range(3))}{days}</div>
</div>
<div id="s1-year">2026</div>
{strip('s1-strip',120,820,[('A special','') ,('session','y'),('of Parliament','')],-2)}
"""
s1_css="""
#s1-cal .mon{position:absolute;left:0;right:0;top:70px;text-align:center;font-family:'Playfair Display';font-weight:900;font-size:120px;color:#111418;letter-spacing:6px}
#s1-cal .wk{position:absolute;left:70px;right:70px;top:270px;font-family:'Oswald';font-size:36px;color:#5B5852;text-align:center;letter-spacing:12px}
#s1-cal .grid{position:absolute;left:80px;right:80px;top:330px;display:grid;grid-template-columns:repeat(7,1fr);row-gap:22px;font-family:'Oswald';font-size:40px;color:#111418;text-align:center}
#s1-year{position:absolute;top:300px;left:0;font-family:'League Gothic';font-size:620px;line-height:1;color:#111418;white-space:nowrap;mix-blend-mode:multiply}
"""
s1_js="""
tl.fromTo('#s1-cam',{scale:1.0},{scale:1.05,duration:5.9,ease:'none'},0);
tl.fromTo('#s1-cal',{y:900,rotation:-8},{y:0,rotation:-3,duration:.7,ease:'expo.out'},0.1);
tl.fromTo('#s1-mon',{opacity:0,filter:'blur(8px)'},{opacity:1,filter:'blur(0px)',duration:.2},0.6);
tl.fromTo('#s1-cal .grid .d',{opacity:0},{opacity:1,duration:.05,stagger:.012},0.7);
const ring=document.querySelector('#s1-ring path'); const L=ring.getTotalLength(); ring.style.strokeDasharray=L;
tl.fromTo(ring,{strokeDashoffset:L},{strokeDashoffset:0,duration:.6,ease:'power2.inOut'},1.5);
tl.fromTo('#s1-year',{x:-1500,filter:'blur(14px)'},{x:1950,filter:'blur(10px)',duration:2.6,ease:'power2.inOut'},2.1);
W('#s1-strip span',3.4);
tl.to('#s1-cam',{x:-1920,filter:'blur(18px)',duration:.3,ease:'power3.in'},5.9);
"""
# ---------- S2 · Constitution change needs two-thirds (6.2-12.4)
s2_body=f"""
<div class="paper" id="s2-doc" style="left:180px;top:150px;width:640px;height:820px;transform:rotate(-4deg)">
  <div class="kick">BILL</div>
  <div class="ttl">Constitution<br>(Amendment)</div>
  <div class="lines">{''.join(f'<i style="width:{w}%"></i>' for w in (92,88,95,70,90,84,93,60,88,91,76))}</div>
</div>
<div id="s2-frac"><span id="s2-num">2</span><span class="bar"></span><span id="s2-den">3</span></div>
{strip('s2-strip',980,800,[('Needs a',''),('two-thirds','y'),('majority','')],2)}
"""
s2_css="""
#s2-doc .kick{position:absolute;left:60px;top:60px;font-family:'Oswald';font-size:34px;letter-spacing:10px;color:#5B5852}
#s2-doc .ttl{position:absolute;left:60px;top:110px;font-family:'Playfair Display';font-weight:900;font-size:78px;line-height:1.05;color:#111418}
#s2-doc .lines{position:absolute;left:60px;right:60px;top:340px;display:flex;flex-direction:column;gap:26px}
#s2-doc .lines i{display:block;height:12px;background:rgba(17,20,24,.22)}
#s2-frac{position:absolute;left:1080px;top:120px;width:620px;text-align:center;font-family:'League Gothic';color:#E2BC3F;font-size:300px;line-height:.9;text-shadow:12px 14px 0 rgba(4,18,55,.45)}
#s2-frac span{display:block}
#s2-frac .bar{height:26px;background:#E2BC3F;margin:10px 60px;box-shadow:12px 14px 0 rgba(4,18,55,.45);transform-origin:0 50%}
"""
s2_js="""
tl.fromTo('#s2-cam',{x:1920,filter:'blur(18px)'},{x:0,filter:'blur(0px)',duration:.35,ease:'expo.out'},0);
tl.fromTo('#s2-cam',{scale:1},{scale:1.04,duration:5.9,ease:'none',immediateRender:false},0);
tl.fromTo('#s2-doc',{y:-40,rotation:-12,opacity:0},{y:0,rotation:-4,opacity:1,duration:.5,ease:'expo.out'},0.25);
tl.fromTo('#s2-doc .lines i',{scaleX:0,transformOrigin:'0 50%'},{scaleX:1,duration:.18,stagger:.04,ease:'power2.out'},0.6);
tl.fromTo('#s2-num',{y:-300,opacity:0},{y:0,opacity:1,duration:.45,ease:'back.out(1.6)'},1.6);
tl.fromTo('#s2-frac .bar',{scaleX:0},{scaleX:1,duration:.3,ease:'power3.out'},1.9);
tl.fromTo('#s2-den',{y:300,opacity:0},{y:0,opacity:1,duration:.45,ease:'back.out(1.6)'},2.05);
W('#s2-strip span',3.0);
tl.to('#s2-cam',{scale:1.6,opacity:0,filter:'blur(12px)',duration:.3,ease:'power3.in'},5.9);
"""
# ---------- S3 · 67 out of 100 (12.4-17.4)
dots=''.join(f'<i id="s3-d{i}"></i>' for i in range(100))
s3_body=f"""
<div class="paper" id="s3-card" style="left:250px;top:130px;width:760px;height:820px;transform:rotate(2deg)">
  <div class="dots">{dots}</div>
</div>
<div id="s3-count"><span id="s3-n">0</span><small>/100</small></div>
{strip('s3-strip',1090,700,[('67 of every 100','y'),('must vote','') ,('YES','')],-2)}
"""
s3_css="""
#s3-card .dots{position:absolute;left:60px;top:60px;right:60px;bottom:60px;display:grid;grid-template-columns:repeat(10,1fr);gap:14px}
#s3-card .dots i{display:block;aspect-ratio:1;border-radius:50%;background:#D8CFBE;box-shadow:inset 0 0 0 3px rgba(17,20,24,.18)}
#s3-count{position:absolute;left:1100px;top:190px;font-family:'League Gothic';font-size:400px;line-height:1;color:#F6F1E7;text-shadow:12px 14px 0 rgba(4,18,55,.45)}
#s3-count small{font-size:120px;color:#E2BC3F;margin-left:16px}
"""
s3_js="""
tl.fromTo('#s3-cam',{scale:.7,opacity:0,filter:'blur(12px)'},{scale:1,opacity:1,filter:'blur(0px)',duration:.4,ease:'expo.out'},0);
tl.fromTo('#s3-card .dots i',{scale:0},{scale:1,duration:.12,stagger:{each:.006,from:'start'},ease:'back.out(2)'},0.25);
const n={v:0}; const el=document.querySelector('#s3-n');
tl.fromTo(n,{v:0},{v:67,duration:1.6,ease:'power2.inOut',onUpdate:()=>{el.textContent=Math.round(n.v)}},1.2);
for(let i=0;i<67;i++){tl.fromTo('#s3-d'+i,{backgroundColor:'#D8CFBE'},{backgroundColor:'#E2BC3F',duration:.05},1.2+1.6*(i/67))}
W('#s3-strip span',2.9,.12);
tl.to('#s3-cam',{x:1920,filter:'blur(18px)',duration:.3,ease:'power3.in'},4.7);
"""
# ---------- S4 · newspaper: BILL FAILS + stamp (17.4-23.6)
def paper_np(id_, x, y, rot, mast, head, sub, w=860, h=980):
    cols=''.join('<i></i>' for _ in range(14))
    return f"""<div class="paper np" id="{id_}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;transform:rotate({rot}deg)">
  <div class="mast">{mast}</div><div class="rule"></div>
  <div class="head">{head}</div><div class="sub">{sub}</div>
  <div class="pic halftone"></div><div class="cols">{cols}</div></div>"""
NP_CSS="""
.np .mast{z-index:1;position:absolute;left:0;right:0;top:34px;text-align:center;font-family:'Playfair Display';font-weight:900;font-style:italic;font-size:64px;color:#111418}
.np .rule{position:absolute;left:40px;right:40px;top:122px;height:8px;border-top:3px solid #111418;border-bottom:3px solid #111418}
.np .head{position:absolute;left:40px;right:40px;top:150px;font-family:'League Gothic';font-size:150px;line-height:.92;color:#111418;text-transform:uppercase}
.np .sub{position:absolute;left:40px;right:40px;top:450px;font-family:'Oswald';font-size:32px;color:#3a3a3a}
.np .pic{position:absolute;left:40px;top:520px;width:380px;height:300px;background-color:#bdb4a4}
.np .cols{position:absolute;left:450px;right:40px;top:520px;display:flex;flex-direction:column;gap:16px}
.np .cols i{display:block;height:10px;background:rgba(17,20,24,.22)}
"""
s4_body=paper_np('s4-np1',150,150,-7,'The Daily Bulletin','Bill in special<br>session','Needs two-thirds · APRIL 2026') + \
        paper_np('s4-np2',560,60,3,'The Daily Bulletin','Delimitation<br>bill fails','Short of two-thirds in the special session') + """
<div class="stamp" id="s4-stamp" style="left:840px;top:560px;color:#D23B32;border-color:#D23B32">FAILED</div>
""" + strip('s4-strip',120,900,[('APRIL 2026','r'),('no two-thirds','')],-2)
s4_js="""
tl.fromTo('#s4-cam',{x:-1920,filter:'blur(18px)'},{x:0,filter:'blur(0px)',duration:.35,ease:'expo.out'},0);
tl.fromTo('#s4-cam',{scale:1},{scale:1.05,duration:5.85,ease:'none',immediateRender:false},0);
tl.fromTo('#s4-np1',{x:-900,rotation:-20},{x:0,rotation:-7,duration:.55,ease:'expo.out'},0.2);
tl.fromTo('#s4-np2',{x:1400,y:-200,rotation:18},{x:0,y:0,rotation:3,duration:.6,ease:'expo.out'},1.0);
tl.fromTo('#s4-stamp',{opacity:0,scale:2.4,rotation:-4},{opacity:.92,scale:1,rotation:-12,duration:.18,ease:'power4.in'},2.6);
tl.fromTo('#s4-cam',{x:0,y:0},{x:14,y:-10,duration:.05,yoyo:true,repeat:3,ease:'none',immediateRender:false},2.78);
W('#s4-strip span',3.2,.12);
tl.to('#s4-cam',{rotationX:0,y:-1100,filter:'blur(16px)',duration:.32,ease:'power3.in'},5.85);
"""
# ---------- S5 · Nov 30 -> Dec 1 -> Dec 3, two papers, PASSED (23.6-33.6)
s5_body = """
<div class="paper" id="s5-cal" style="left:110px;top:170px;width:560px;height:620px;transform:rotate(-4deg)">
  <div class="pg" id="s5-p1"><b>NOV</b><span>30</span><em>new version</em></div>
  <div class="pg" id="s5-p2"><b>DEC</b><span>1</span><em>Lok Sabha</em></div>
  <div class="pg" id="s5-p3"><b>DEC</b><span>3</span><em>Rajya Sabha</em></div>
</div>
""" + paper_np('s5-np1',760,110,-3,'The Daily Bulletin','Passes<br>Lok Sabha','1 DECEMBER 2026',w=820,h=900) + \
      paper_np('s5-np2',900,170,4,'The Daily Bulletin','Rajya Sabha<br>says yes','3 DECEMBER 2026',w=820,h=900) + """
<div class="vote" id="s5-v1"><span class="yes" id="s5-y1">0</span><span class="dash">–</span><span class="no" id="s5-n1">0</span></div>
<div class="vote" id="s5-v2"><span class="yes" id="s5-y2">0</span><span class="dash">–</span><span class="no" id="s5-n2">0</span></div>
<div class="stamp" id="s5-stamp" style="left:1060px;top:470px;font-size:124px;color:#1F6B3A;border-color:#1F6B3A">PASSED</div>
""" + strip('s5-strip',110,900,[('April:',''),('FAILED','r'),('December:',''),('PASSED','y')],-2)
s5_css = NP_CSS + """
#s5-cal .pg{position:absolute;inset:0;background:#F2EBDD url(assets/tex/paper.jpg);background-size:600px;text-align:center;transform-origin:50% 0;backface-visibility:hidden}
#s5-cal .pg b{display:block;margin-top:40px;font-family:'Oswald';font-size:70px;letter-spacing:14px;color:#D23B32}
#s5-cal .pg span{display:block;font-family:'League Gothic';font-size:330px;line-height:1;color:#111418}
#s5-cal .pg em{display:block;font-family:'Oswald';font-style:normal;font-size:42px;color:#5B5852}
.vote{position:absolute;font-family:'League Gothic';font-size:170px;line-height:1;opacity:0;background:#111418;padding:10px 34px;transform:rotate(-3deg)}
.vote .yes{color:#E2BC3F}.vote .no{color:#F6F1E7}.vote .dash{color:#8A8F98;margin:0 18px}
#s5-v1{left:820px;top:700px}#s5-v2{left:1000px;top:690px}
"""
s5_js = """
tl.fromTo('#s5-cam',{y:1100,filter:'blur(16px)'},{y:0,filter:'blur(0px)',duration:.4,ease:'expo.out'},0);
tl.fromTo('#s5-cam',{scale:1},{scale:1.04,duration:10,ease:'none',immediateRender:false},0);
tl.fromTo('#s5-cal',{y:-800,rotation:6},{y:0,rotation:-4,duration:.55,ease:'expo.out'},0.2);
tl.set('#s5-p2,#s5-p3',{opacity:0},0);
tl.fromTo('#s5-p1',{rotationX:0},{rotationX:-100,opacity:0,duration:.35,ease:'power2.in'},1.5); tl.set('#s5-p2',{opacity:1},1.5);
tl.fromTo('#s5-np1',{x:1300,rotation:15},{x:0,rotation:-3,duration:.55,ease:'expo.out'},1.9);
tl.to('#s5-v1',{opacity:1,duration:.12},2.5);
const c=(id,to,at)=>{const o={v:0},e=document.querySelector(id);tl.fromTo(o,{v:0},{v:to,duration:1.0,ease:'power2.out',onUpdate:()=>{e.textContent=Math.round(o.v)}},at)};
c('#s5-y1',363,2.6); c('#s5-n1',166,2.6);
tl.fromTo('#s5-p2',{rotationX:0},{rotationX:-100,opacity:0,duration:.35,ease:'power2.in'},4.6); tl.set('#s5-p3',{opacity:1},4.6);
tl.fromTo('#s5-np2',{x:1400,y:-200,rotation:20},{x:0,y:0,rotation:4,duration:.55,ease:'expo.out'},5.0);
tl.to('#s5-v1',{opacity:0,duration:.15},5.0);
tl.to('#s5-v2',{opacity:1,duration:.12},5.6);
c('#s5-y2',177,5.7); c('#s5-n2',65,5.7);
tl.fromTo('#s5-stamp',{opacity:0,scale:2.4,rotation:-2},{opacity:.92,scale:1,rotation:-10,duration:.18,ease:'power4.in'},7.0);
tl.fromTo('#s5-cam',{x:0},{x:12,duration:.05,yoyo:true,repeat:3,ease:'none',immediateRender:false},7.18);
W('#s5-strip span',7.5,.12);
"""
S = [('s1',6.2,s1_body,s1_js,s1_css),('s2',6.2,s2_body,s2_js,s2_css),('s3',5.0,s3_body,s3_js,s3_css),('s4',6.2,s4_body,s4_js,NP_CSS),('s5',10.0,s5_body,s5_js,s5_css)]
import os
for cid,dur,b,js,css in S:
    open(f'compositions/{cid}.html','w').write(scene(cid,dur,b,js,css))
# root
t=0; hosts=[]
for cid,dur,*_ in S:
    hosts.append(f'<div id="{cid}" data-composition-id="{cid}" data-composition-src="compositions/{cid}.html" data-start="{t:.2f}" data-duration="{dur}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>'); t+=dur
total=round(t,2)
SFX=[('scribble',1.5),('whoosh',2.1),('paper',0.1),('whoosh',5.9),('paper',6.45),('stamp',7.85),('stamp',8.3),('whoosh',12.1),('tick',13.6),('tick',14.4),('tick',15.2),('whoosh',17.3),('paper',17.6),('paper',18.4),('stamp',20.0),('whoosh',23.45),('paper',23.8),('flip',25.1),('paper',25.5),('tick',26.3),('tick',26.9),('flip',28.2),('paper',28.6),('tick',29.4),('tick',30.0),('stamp',30.6)]
import wave as _w
DUR={n:round(_w.open(f'assets/sfx/{n}.wav').getnframes()/48000,3) for n,_ in SFX}
aud=''.join(f'<audio id="sfx{i}" src="assets/sfx/{n}.wav" data-start="{s}" data-duration="{DUR[n]}" data-track-index="{3+i%4}" data-volume="{0.9 if n=="stamp" else 0.55}"></audio>\n' for i,(n,s) in enumerate(SFX))
root=f"""<!doctype html>
<html lang="en" data-composition-variables='[{{"id":"color-ground","type":"color","label":"Ground","default":"#193E8E"}},{{"id":"color-accent","type":"color","label":"Accent","default":"#E2BC3F"}}]'>
<head><meta charset="UTF-8"><meta name="viewport" content="width=1920, height=1080">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:1920px;height:1080px;overflow:hidden;background:#193E8E}}
#grain{{position:absolute;inset:0;background:url(assets/tex/grain.png);opacity:.16;mix-blend-mode:overlay;z-index:50;pointer-events:none}}
#vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(4,18,55,.55));z-index:49;pointer-events:none}}</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1920" data-height="1080">
{chr(10).join(hosts)}
<div id="vig"></div><div id="grain"></div>
{aud}</div>
<script>window.__timelines=window.__timelines||{{}};window.__timelines["main"]=gsap.timeline({{paused:true}});</script></body></html>"""
open('index.html','w').write(root); print('total',total)
