from PIL import Image,ImageDraw,ImageFont,ImageOps
import os
os.makedirs("out",exist_ok=True)
def F(s,w=400):
    f=ImageFont.truetype("fg.ttf",s); f.set_variation_by_axes([w]); return f
INK=(255,244,230);SUB=(214,196,178)
def phone(t,n,w):
    im=Image.open(f"hi-{t}/{n}.png").convert("RGB"); h=round(im.height*w/im.width); im=im.resize((w,h),Image.LANCZOS)
    m=Image.new("L",(w*2,h*2),0); ImageDraw.Draw(m).rounded_rectangle((0,0,w*2-1,h*2-1),w*2*52//390,fill=255); return im,m.resize((w,h),Image.LANCZOS)
def put(b,t,n,x,y,w):
    im,m=phone(t,n,w); e=ImageDraw.Draw(b); r=w*52//390; e.rounded_rectangle((x-7,y-7,x+w+6,y+im.height+6),r+7,fill=(8,4,2),outline=(110,88,70),width=2); b.paste(im,(x,y),m); return im.height
def screens(out,t,bg,title,sub,names,cols,w=560,gap=54):
    h=round(w*844/390); rows=-(-len(names)//cols); W=cols*w+(cols+1)*gap; H=250+rows*(h+110)
    b=Image.new("RGB",(W,H),bg); d=ImageDraw.Draw(b); d.text((gap,52),title,font=F(76,300),fill=INK); d.text((gap,152),sub,font=F(34),fill=SUB)
    for i,(n,l) in enumerate(names):
        x=gap+(i%cols)*(w+gap); y=250+(i//cols)*(h+110); put(b,t,n,x,y,w); d.text((x+w/2,y+h+26),l,font=F(32,500),fill=INK,anchor="ma")
    b.save(out,quality=90); print(out,b.size)
# 1: three colour combinations
w=500;gap=44;h=round(w*844/390);R=[("ember",(26,12,6),"1. Ember","Red, marigold and black: the colours in Mirror's own logo"),("leaf",(5,20,14),"2. Emerald","Deep green and gold: the leaf wall inside their salon"),("wine",(30,9,23),"3. Burgundy","Wine red and rose gold: the hair colour in their photos")]
S=["login","home","live","earnings"]; H=h+210; b=Image.new("RGB",(4*w+5*gap,H*3),0); d=ImageDraw.Draw(b)
for i,(t,bg,a,c) in enumerate(R):
    y=i*H; d.rectangle((0,y,b.width,y+H),fill=bg); d.text((gap,y+34),a,font=F(68,300),fill=INK); d.text((gap,y+116),c,font=F(32),fill=SUB)
    for j,n in enumerate(S): put(b,t,n,gap+j*(w+gap),y+178,w)
b.save("out/1-three-colour-combinations.jpg",quality=90); print(b.size)
screens("out/2-ember-staff-screens.jpg","ember",(26,12,6),"Ember: what the staff see","Same screens and steps as the app you built. Names and money are samples.",[("login","Login"),("checkin","Check-in selfie"),("home","Staff home"),("counter","Walk-in card (planned, item 4.20)"),("visit","Bill"),("receipt","Paid"),("customers","Customers"),("reminders","Reminders")],4)
screens("out/3-ember-owner-screens.jpg","ember",(26,12,6),"Ember: what the owner sees","Same screens and steps as the app you built. Names and money are samples.",[("live","Live floor"),("earnings","Earnings"),("staff","Staff"),("prices","Services and prices")],4)
# 4: guide
def grad(size,stops,ang=0):
    W,H=size; im=Image.new("RGB",(W,H)); px=im.load()
    for x in range(W):
        for y in range(H):
            t=(x/W*.45+y/H*.55); 
            for (p,c),(q,e) in zip(stops,stops[1:]):
                if t<=q: k=(t-p)/(q-p); px[x,y]=tuple(round(c[z]+(e[z]-c[z])*k) for z in range(3)); break
    return im
hx=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))
W=2000;b=Image.new("RGB",(W,1560),(20,10,6));d=ImageDraw.Draw(b)
d.text((60,46),"What I took from Panze's Kelly app",font=F(66,300),fill=INK)
d.text((60,130),"Design by Mahmudul Hasan Manik for Panze, on Dribbble. For ideas only: nothing is copied into the app.",font=F(30),fill=SUB)
for i,f in enumerate(["kelly1.png","kelly2.png"]): b.paste(ImageOps.fit(Image.open(f).convert("RGB"),(560,420)),(60+i*590,200))
for i,l in enumerate(["One glowing colour mood on every screen","Big thin numbers, small words","One rich card for the main thing","Charts made of small dots","Frosted glass for the rest"]):
    y=214+i*80; d.ellipse((1262,y+12,1276,y+26),fill=(246,163,28)); d.text((1300,y),l,font=F(33),fill=INK)
d.text((60,690),"One rule in all three colour sets",font=F(66,300),fill=INK)
M=[("Ember",["CC2B10","A81A0D","560C08"],["FFD07A","F6A31C","E08300"],["150A05","6A2D13"]),("Emerald",["0C764E","095A3C","07392A"],["FFE08A","F3B52B","D48F06"],["05110C","17442F"]),("Burgundy",["BE2257","8F1645","4C0C2C"],["FFDDBB","F8B584","E08F5E"],["150610","62213F"])]
for i,l in enumerate(["Rich colour: the main thing","Gold: tap this next","Background glow"]): d.text((330+i*560,800),l,font=F(33,500),fill=INK)
for r,(n,a,g,k) in enumerate(M):
    y=870+r*215; d.text((60,y+66),n,font=F(44,300),fill=INK)
    for i,c in enumerate([a,g,k]):
        st=[(j/(len(c)-1),hx(v)) for j,v in enumerate(c)]; st[-1]=(1.01,st[-1][1]); im=grad((520,180),st); m=Image.new("L",im.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,519,179),44,fill=255); b.paste(im,(330+i*560,y),m)
        if i==2: d.rounded_rectangle((330+i*560,y,330+i*560+519,y+179),44,outline=(120,98,80),width=2)
b.save("out/4-ideas-and-colour-rule.jpg",quality=92); print(b.size)
