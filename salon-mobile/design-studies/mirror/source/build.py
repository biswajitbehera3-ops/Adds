import base64,json,os
A="../../../assets/live/"
b=lambda f:base64.b64encode(open(f,"rb").read()).decode()
s=open("src.html").read()
ff="".join(f'@font-face{{font-family:Fg;font-weight:300 900;src:url(data:font/woff2;base64,{b(f)}) format("woff2");unicode-range:{r}}}\n' for f,r in [("figtree-latin-wght-normal.woff2","U+0-FF,U+2000-206F,U+2122"),("figtree-latin-ext-wght-normal.woff2","U+100-2FF,U+20A0-20C0")])
art={n:"data:image/webp;base64,"+b(f) for n,f in [("plate",A+"plate2.webp")]+[(f"s{i}",A+f"s{i}.webp") for i in range(6)]+[("neha","neha.webp")]}
s=s.replace("/*FONTS*/",ff).replace("/*LOGO*/",json.dumps(json.load(open("logo.json")) if os.path.exists("logo.json") else {})).replace("/*ART*/",json.dumps(art))
open("mirror-app-preview.html","w").write(s); print(len(s)//1024,"KB")
