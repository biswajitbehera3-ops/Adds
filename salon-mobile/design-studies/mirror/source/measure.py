import sys,glob,numpy as np
from PIL import Image
def m(im):
    a=np.asarray(im.convert("RGB")).astype(float)/255; mx=a.max(2); mn=a.min(2); c=mx-mn; L=a@np.array([.2126,.7152,.0722])
    col=c>.16; h=np.zeros_like(mx); r,g,b=a[...,0],a[...,1],a[...,2]; d=np.where(c==0,1,c)
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    n=[("red/pink",(h<18)|(h>320)),("orange/yellow",(h>=18)&(h<70)),("green",(h>=70)&(h<170)),("blue/purple",(h>=170)&(h<=320))]
    return dict(light=((~col)&(L>.8)).mean(),mid=((~col)&(L<=.8)&(L>.25)).mean(),dark=((~col)&(L<=.25)).mean(),colour=col.mean(),**{k:(v&col).mean() for k,v in n})
if __name__=="__main__":
    A={"square take payment":("square",(645,580,882,1040)),"square balance":("square",(962,580,1194,1040)),"square sales":("square",(1277,580,1512,1040)),"square choose":("square",(1592,580,1828,1040)),"bumble match":("bumble",(645,520,876,1015)),"bumble filters":("bumble",(1275,640,1520,900)),"uber confirm":("uber",(657,565,872,1025)),"uber schedule":("uber",(1607,565,1822,1025))}
    f=lambda n,d:print(f"{n:22}"+"  ".join(f"{k} {v*100:4.1f}%" for k,v in d.items()))
    for n,(p,b) in A.items():
        im=Image.open(f"apps/{p}.jpg").crop(b); im.save(f"apps/crop-{n.replace(' ','-')}.png"); f(n,m(im))
    print("--- mine"); 
    for p in sys.argv[1:]: f(p.split("/")[-1],m(Image.open(p)))
