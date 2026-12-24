import json,glob,re,sys
from PIL import Image
lin=lambda v:v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4
lum=lambda c:sum(k*lin(x/255) for k,x in zip((.2126,.7152,.0722),c))
bad=[];n=0;low={}
for f in sorted(glob.glob(sys.argv[1]+"/*.json")):
    J=json.load(open(f)); im=Image.open(f[:-5]+".png").convert("RGB"); name=f.split("/")[-1][:-5]
    if J["gold"]>1 or J["deep"]>1 or J["side"]: bad.append((name,"RULE",J["gold"],J["deep"],J["side"]))
    for t in J["d"]:
        m=[float(x) for x in re.findall(r"[\d.]+",t["c"])]
        if t["c"].startswith("color("): m=[float(x)*255 for x in re.findall(r"[\d.]+",t["c"].split("srgb")[1])[:3]]+([float(re.findall(r"[\d.]+",t["c"])[-1])] if "/" in t["c"] else [])
        a=(m[3] if len(m)>3 else 1)*t["o"]; P=[]
        for i in range(9):
            for j in range(5):
                x=min(389,max(0,int(t["x"]+t["w"]*(i+.5)/9))); y=min(843,max(0,int(t["y"]+t["h"]*(.2+.6*j/4))))
                q=im.getpixel((x,y)); c=[a*m[z]+(1-a)*q[z] for z in range(3)]; A,B=sorted((lum(c),lum(q)),reverse=True); P.append((A+.05)/(B+.05))
        P.sort(); v=P[2]; need=3 if t["s"]>=24 or(t["s"]>=18.6 and t["b"]>=600) else 4.5; n+=1; th=name.split("-")[0]
        if need==4.5: low[th]=min(low.get(th,99),v)
        if v<need: bad.append((name,t["t"],round(v,2),need))
print(n,"texts measured; lowest small text:",{k:round(v,1) for k,v in low.items()},"| below the limit:",len(bad))
for x in bad[:40]: print(x)
