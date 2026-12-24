import json
def L(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)]; v=[x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in v]; return .2126*v[0]+.7152*v[1]+.0722*v[2]
def C(a,b): a,b=sorted((L(a),L(b)),reverse=True); return (a+.05)/(b+.05)
bad=0
for k,t in json.load(open("themes.json")).items():
    c=t["c"]; onink=c["bg"] if t["dark"] else c["card"]; onsun=c["bg"] if t["dark"] else c["ink"]; wall=c["bg"] if t["dark"] else c["ink"]
    P=[(f"{a} on {b}",c[a],c[b],4.5) for a in("ink","grey") for b in("bg","card","soft")]+[(f"{a} on {b}",c[a],c[b],4.5) for a in("good","bad") for b in("card","bg")]+[("words on chosen",onink,c["ink"],4.5),("words on marigold",onsun,c["sun"],4.5),("off switch",c["mid"],c["card"],3),("bulb on wall",c["sun"],wall,3)]
    R=[(n,C(f,b),m) for n,f,b,m in P]; low=[(n,round(x,1)) for n,x,m in R if x<m]; bad+=len(low); print(k,len(R),"pairs, lowest text",round(min(x for n,x,m in R if m==4.5),1),"| marigold button against background",round(C(c["sun"],c["bg"]),1),"| LOW:",low)
raise SystemExit(bad)
