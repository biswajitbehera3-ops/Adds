def L(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)]; v=[x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in v]; return .2126*v[0]+.7152*v[1]+.0722*v[2]
def C(a,b): a,b=sorted((L(a),L(b)),reverse=True); return (a+.05)/(b+.05)
bad=0
for n,f,b,m in [("ink on marble","#12100E","#E6E6E5",4.5),("grey text on marble","#5B5650","#E6E6E5",4.5),("grey text on card","#5B5650","#FFFFFF",4.5),("ink on marigold button","#12100E","#EE9C00",4.5),("link brown on marble","#855000","#E6E6E5",4.5),("white on black","#FFFFFF","#12100E",4.5),("dock grey on black","#D8D3CB","#12100E",4.5),("green on green wash","#2A683D","#E3F0E6",4.5),("red on red wash","#BD1426","#FBE7E8",4.5),("placeholder","#6B655E","#FFFFFF",4.5),("disabled button","#4B463F","#DAD5CD",4.5),("lit arch edge on card","#C27A00","#FFFFFF",3),("toggle off on card","#8A837A","#FFFFFF",3)]:
    c=C(f,b); ok=c>=m; bad+=not ok; print(f"{'ok  ' if ok else 'LOW '}{c:5.1f} (needs {m}) {n}")

raise SystemExit(bad)
