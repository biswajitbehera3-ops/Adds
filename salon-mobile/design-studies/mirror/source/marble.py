import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, zoom
rng=np.random.default_rng(23); H,W=1100,520
def noise(cells):
    a=rng.standard_normal((cells*H//W+4,cells+4)); z=zoom(a,(H/(a.shape[0]-3),W/(a.shape[1]-3)),order=3)[:H,:W]; return z/z.std()
def fbm(c,o=5): return sum(noise(c*2**i)*.5**i for i in range(o))
yy,xx=np.mgrid[0:H,0:W]/W
warp=fbm(1,3)*.17; warp2=fbm(3,4)*.035
def vein(fx,fy,w,sharp,ph):
    t=np.sin((xx*fx+yy*fy+warp*w+warp2*w*.6)*np.pi+ph); return np.exp(-np.abs(t)*sharp)
v=vein(1.5,1.0,2.6,30,.4)*np.clip(fbm(2)*.4+.5,0,1)+.6*vein(2.6,1.5,2.9,60,1.9)*np.clip(fbm(3)*.45+.3,0,1)
soft=G(v,14)*1.5+G(v,3)*.5
cloud=G(fbm(2),20); cloud=(cloud-cloud.min())/(cloud.max()-cloud.min())
base=np.array([246,246,245.]); 
im=base[None,None]-(v[...,None]*np.array([19,18,16.]))-(soft[...,None]*np.array([13,13,12.]))-(cloud[...,None]*np.array([6,5.5,5.]))
im+=rng.normal(0,.6,(H,W,1)); im=np.clip(im,0,255).astype("uint8")
Image.fromarray(im).save("marble.webp",quality=90,method=6); Image.fromarray(im).save("marble.png"); print(im.min(),im.mean())
