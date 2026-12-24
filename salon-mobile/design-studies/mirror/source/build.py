import base64,json,os
b=lambda f:base64.b64encode(open(f,"rb").read()).decode()
s=open("src.html").read()
ff="".join(f'@font-face{{font-family:Lf;font-weight:100 900;src:url(data:font/woff2;base64,{b(f)}) format("woff2");unicode-range:{r}}}\n' for f,r in [("libre-franklin-latin-wght-normal.woff2","U+0-FF,U+2000-206F,U+2122"),("libre-franklin-latin-ext-wght-normal.woff2","U+100-2FF,U+20A0-20C0")])
s=s.replace("/*FONTS*/",ff).replace("/*MARBLE*/","data:image/webp;base64,"+b("marble.webp")).replace("/*LOGO*/",json.dumps(json.load(open("logo.json")) if os.path.exists("logo.json") else {}))
open("mirror-app-preview.html","w").write(s); print(len(s)//1024,"KB")
