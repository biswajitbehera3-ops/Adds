import numpy as np, sys
from PIL import Image
from scipy import ndimage as nd
im=Image.open(sys.argv[1]).convert("RGB"); W,H=im.size
K=6; big=np.asarray(im.resize((W*K,H*K),Image.LANCZOS)).astype(int)
r,g,b=big[...,0],big[...,1],big[...,2]
lum=(r*299+g*587+b*114)/1000
black=lum<95
sat=big.max(-1)-big.min(-1)
orange=(sat>90)&(r>190)&(g>110)&(b<120)          # disc + dots + yellow line
red=(r>150)&(g<110)&(b<110)&(sat>80)
y=np.arange(H*K)[:,None]/K; x=np.arange(W*K)[None,:]/K
masks={}
lab,n=nd.label(black); obj=nd.find_objects(lab); info=[]
for i,s in enumerate(obj,1):
    a=(lab[s]==i).sum()
    if a<60*K*K/4: continue
    cx=(s[1].start+s[1].stop)/2/K; cy=(s[0].start+s[0].stop)/2/K
    info.append((cx,cy,i,a/K/K,[s[1].start/K,s[0].start/K,s[1].stop/K,s[0].stop/K]))
info.sort(); 
for t in info: print([round(v,1) if not isinstance(v,list) else [round(q) for q in v] for v in t])
names=[]
letters=[t for t in info if t[0]>125 and 80<t[1]<175 and t[3]>200]
for k,t in zip(["M","i","R1","R2","O","R3"],letters): masks[k]=lab==t[2]
masks["tools"]=black&(x<120)&(x>10)&(y<200)
disc=(orange|black)&(x<112)&(x>16); 
l2,_=nd.label(orange&(x<112)); sizes=nd.sum(np.ones_like(l2),l2,range(1,l2.max()+1)); 
# disc = fitted circle from the orange pixels' extent
ys,xs=np.where(orange&(x<112)); print("disc x",xs.min()/K,xs.max()/K,"y",ys.min()/K,ys.max()/K)
masks["dots"]=orange&(x>215)&(x<250)&(y<115)
masks["unisex"]=orange&(x>240)&(y>165)&(y<205)
masks["red"]=red&(y>195)
for k,m in masks.items():
    m=nd.binary_opening(m,iterations=1); Image.fromarray(np.where(m,0,255).astype("uint8")).save(f"m_{k}.png"); print(k,int(m.sum()/K/K))
