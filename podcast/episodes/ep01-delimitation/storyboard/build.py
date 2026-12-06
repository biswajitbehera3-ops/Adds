# Storyboard frames for EP01 claim 3 (picnic gerrymandering) -> PNGs + contact sheet
import json
Z, P = "🦁", "🌳"
def kid(t, glow=False):
    bg = "#FFC83D" if t == Z else "#7BC47F"
    return f'<div class="kid" style="background:{bg};{"box-shadow:0 0 0 8px #FF4D4D;" if glow else ""}"><span>🙂</span><b>{t}</b></div>'
def group(n, kids, win=None, glow=False, label=None):
    k = "".join(kid(x) for x in kids)
    w = f'<div class="win {"wz" if win==Z else "wp"}">{"→ ZOO 🦁" if win==Z else "→ PARK 🌳"}</div>' if win else ""
    lab = f'<div class="tag">{label}</div>' if label else ""
    return f'<div class="grp {"glow" if glow else ""}"><div class="gn">Group {n}</div><div class="row">{k}</div>{w}{lab}</div>'
def score(z, p):
    return f'<div class="score"><span class="sz">ZOO {z}</span> – <span class="sp">PARK {p}</span></div>'
frames = [
 ("8:47", "Claim #3", f'''<div class="phone"><div class="bubble">"Gerrymandering hoga, naksha ek party ke liye banega!" 😱</div></div>
   <div class="big">VIRAL CLAIM #3</div>''', "Q: Claim number 3 — sabse bada…"),
 ("8:57", "9 bachche, picnic kahan?", f'''<div class="title">Picnic kahan jaayein? 🚌</div>
   <div class="row center">{"".join(kid(Z) for _ in range(5))}<div class="gap"></div>{"".join(kid(P) for _ in range(4))}</div>
   <div class="legend"><span class="lz">5 bachche → ZOO 🦁</span><span class="lp">4 bachche → PARK 🌳</span></div>''', "G: 5 bachche bolte hain Zoo, 4 bolte hain Park."),
 ("9:23", "Teacher ka rule", f'''<div class="title">👩‍🏫 Teacher ka rule</div>
   <div class="rule">3-3 bachchon ke <b>3 group</b> · har group ka <b>1 vote</b> · <b>2 group</b> jiske = wahi picnic</div>
   <div class="row center">{group(1,[])}{group(2,[])}{group(3,[])}</div>''', "G: Main tumhe 3-3 ke 3 group mein baanti hoon…"),
 ("9:29", "Fair groups", f'''<div class="title">✅ Fair tareeka</div>
   <div class="row center">{group(1,[Z,Z,Z],Z)}{group(2,[Z,Z,P],Z)}{group(3,[P,P,P],P)}</div>{score(2,1)}
   <div class="note">Zoo jaayenge — jo zyada bachche chahte the, wahi hua.</div>''', "G: Zoo 2 group jeeta, Park 1."),
 ("9:46", "Teacher ko Park jaana hai", f'''<div class="title">😏 Teacher ko Park jaana hai… groups badle</div>
   <div class="row center">{group(1,[Z,Z,Z],Z)}{group(2,[Z,P,P],P)}{group(3,[Z,P,P],P)}</div>{score(1,2)}
   <div class="note red">"Arre! Par Zoo wale toh 5 the!"</div>''', "Q: Ab Park jeet gaya?! Par Zoo wale toh 5 the!"),
 ("10:02", "PACKING", f'''<div class="title">PACKING = vote ek jagah thoos do</div>
   <div class="row center">{group(1,[Z,Z,Z],Z,True,"3 Zoo vote ek hi group mein — extra vote bekaar")}{group(2,[Z,P,P],P)}{group(3,[Z,P,P],P)}</div>''', "G: Teacher ne 3 Zoo walon ko ek hi group mein thoos diya…"),
 ("10:11", "CRACKING", f'''<div class="title">CRACKING = vote bikhra do</div>
   <div class="row center">{group(1,[Z,Z,Z],Z)}{group(2,[Z,P,P],P,True,"1 Zoo yahan — haara")}{group(3,[Z,P,P],P,True,"1 Zoo yahan — haara")}</div>''', "G: …bache hue 2 Zoo walon ko alag-alag groups mein bikhra diya."),
 ("10:29", "Picnic = desh", f'''<div class="title">Picnic ➜ Desh</div>
   <div class="map"><div class="m">🙂 bachche</div><div class="arrow">=</div><div class="m">🗳️ VOTERS</div>
   <div class="m">⭕ group</div><div class="arrow">=</div><div class="m">🗺️ CONSTITUENCY</div>
   <div class="m">👩‍🏫 teacher</div><div class="arrow">=</div><div class="m">✏️ jo naksha kheenchta hai<br><small>Delimitation Commission ?</small></div></div>
   <div class="note">"Teacher kaun hai, aur kya woh neutral hai?"</div>''', "Q: Toh asli sawaal — teacher kaun hai?"),
 ("11:01", "Dono side + verdict", f'''<div class="split"><div class="side l"><h3>Critics kehte hain</h3>Assam (2023) aur J&K (2022) ke baad ek party ko fayda hua — wahi darr ab.<div class="tagx">ALLEGATION</div></div>
   <div class="side r"><h3>Government kehti hai</h3>Independent commission, Supreme Court judge ki adhyakshta — "zero bulldozing".</div></div>
   <div class="stamp">ABHI PATA NAHI</div><div class="note">Darr asli hai — faisla naksha aane pe.</div>''', "G: Critics… / Government…"),
]
css = """
*{box-sizing:border-box;margin:0}body{background:#222;font-family:Inter,'Noto Color Emoji',sans-serif}
.f{width:1920px;height:1080px;background:#F6F1E7;position:relative;overflow:hidden;padding:110px 90px 120px}
.tc{position:absolute;top:28px;left:36px;background:#111418;color:#FFC83D;font:800 44px Inter;padding:10px 26px;border-radius:14px}
.bn{position:absolute;top:34px;right:40px;font:700 34px Inter;color:#111418;opacity:.6}
.cap{position:absolute;bottom:0;left:0;right:0;background:#111418;color:#fff;font:600 34px Inter;padding:22px 40px}
.title{font:900 74px 'Inter Display',Inter;color:#111418;text-align:center;margin:10px 0 40px}
.big{font:900 120px 'Inter Display';color:#FF4D4D;text-align:center;margin-top:40px}
.phone{margin:40px auto 0;width:1100px;background:#fff;border-radius:40px;padding:50px;box-shadow:0 20px 60px #0003}
.bubble{background:#DCF8C6;border-radius:28px;padding:40px;font:700 58px Inter;color:#111418}
.row{display:flex;gap:26px;align-items:flex-start}.center{justify-content:center}.gap{width:80px}
.kid{width:120px;height:150px;border-radius:60px 60px 30px 30px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:56px;border:5px solid #111418}
.kid b{font-size:48px}
.legend{display:flex;justify-content:center;gap:120px;margin-top:50px;font:800 52px Inter}.lz{color:#c98a00}.lp{color:#2f7d34}
.rule{font:600 46px Inter;text-align:center;color:#111418;margin-bottom:50px}
.grp{border:8px dashed #111418;border-radius:60px;padding:30px 30px 30px;min-width:470px;min-height:300px;position:relative;background:#fff8}
.grp.glow{border:10px solid #FF4D4D;background:#FF4D4D22}
.gn{font:800 40px Inter;color:#111418;margin-bottom:18px;text-align:center}
.win{margin-top:20px;font:900 44px Inter;text-align:center;border-radius:20px;padding:8px}.wz{background:#FFC83D}.wp{background:#7BC47F}
.tag{position:absolute;left:10px;right:10px;bottom:-110px;font:800 34px Inter;color:#FF4D4D;text-align:center}
.score{text-align:center;font:900 90px 'Inter Display';margin-top:40px}.sz{color:#c98a00}.sp{color:#2f7d34}
.note{text-align:center;font:700 46px Inter;color:#111418;margin-top:26px}.red{color:#FF4D4D}
.map{display:grid;grid-template-columns:1fr 100px 1.4fr;gap:26px 10px;width:1300px;margin:0 auto;font:800 56px Inter;align-items:center}
.m{background:#fff;border:5px solid #111418;border-radius:24px;padding:22px 30px}.m small{font:600 34px Inter;color:#FF4D4D}
.arrow{text-align:center;font:900 70px Inter}
.split{display:flex;gap:40px}.side{flex:1;border-radius:30px;padding:40px;font:600 44px Inter;color:#111418;position:relative}
.side h3{font:900 54px 'Inter Display';margin-bottom:20px}.l{background:#FFE1E1}.r{background:#DDF4F2}
.tagx{display:inline-block;margin-top:20px;background:#FF4D4D;color:#fff;font:800 30px Inter;padding:6px 16px;border-radius:10px}
.stamp{margin:46px auto 0;width:760px;text-align:center;font:900 90px 'Inter Display';color:#FF4D4D;border:12px solid #FF4D4D;border-radius:24px;transform:rotate(-4deg);padding:6px}
"""
html = f"<html><head><meta charset='utf-8'><style>{css}</style></head><body>"
for i,(tc,name,body,cap) in enumerate(frames):
    html += f'<div class="f" id="f{i}"><div class="tc">⏱ {tc}</div><div class="bn">EP01 · Claim 3 · {name}</div>{body}<div class="cap">🎙 {cap}</div></div>'
open("storyboard.html","w").write(html+"</body></html>")
json.dump([f[0] for f in frames], open("times.json","w"))
