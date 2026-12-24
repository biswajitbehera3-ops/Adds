def L(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)]; v=[x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in v]; return .2126*v[0]+.7152*v[1]+.0722*v[2]
def C(a,b): a,b=sorted((L(a),L(b)),reverse=True); return (a+.05)/(b+.05)
W,B,S,M,G,K,Y,GR,R="#FFFFFF #F6F6F4 #EAE9E6 #8F8B85 #66625D #1D1B19 #EE9C00 #23733F #BD1426".split(); bad=0
for n,f,b,m in [("black on white",K,W,4.5),("black on light grey",K,S,4.5),("black on marigold",K,Y,4.5),("dark grey on white",G,W,4.5),("dark grey on paper",G,B,4.5),("dark grey on light grey",G,S,4.5),("white on black",W,K,4.5),("light grey on black",S,K,4.5),("green on white",GR,W,4.5),("red on white",R,W,4.5),("off switch on white",M,W,3),("earlier days' bars on white",M,W,3),("marigold bulb on black",Y,K,3)]:
    c=C(f,b); ok=c>=m; bad+=not ok; print(f"{'ok  ' if ok else 'LOW '}{c:5.1f} (needs {m}) {n}")
raise SystemExit(bad)
