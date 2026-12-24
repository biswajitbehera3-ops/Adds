from PIL import Image, ImageDraw, ImageFont
import sys
F=lambda s,w: (lambda f:(f.set_variation_by_axes([w]),f)[1])(ImageFont.truetype("lf.ttf",s))
def rnd(im,r):
    m=Image.new("L",im.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,*im.size),r,fill=255); return m
def board(name,title,items,cols,w=600,bg="#EAE9E6"):
    h=round(w*844/390); g=56; top=190; lab=74; rows=-(-len(items)//cols)
    B=Image.new("RGB",(g+cols*(w+g),top+rows*(h+lab+g)),bg); d=ImageDraw.Draw(B); d.text((g,58),title,font=F(76,900),fill="#12100E")
    for i,(p,t) in enumerate(items):
        x=g+(i%cols)*(w+g); y=top+(i//cols)*(h+lab+g); im=Image.open(p).convert("RGB").resize((w,h),Image.LANCZOS)
        d.rounded_rectangle((x-9,y-9,x+w+9,y+h+9),76,fill="#12100E"); B.paste(im,(x,y),rnd(im,68)); d.text((x+12,y+h+22),t,font=F(38,700),fill="#12100E")
    B.save(name,quality=88); print(name,B.size)
X=lambda t,k:f"hi-{t}/{k}.png"; H=lambda k:X("black",k)
board("out/1-three-backgrounds.jpg","Three backgrounds, no white",[(X(t,k),n if k=="login" else "") for t,n in (("black","1. Black (my pick)"),("walnut","2. Walnut brown"),("sand","3. Warm sand")) for k in ("login","home","receipt","live")],4,w=480)
board("out/2-black-staff-screens.jpg","Black: what staff see",[(H("login"),"Login"),(H("checkin"),"Check-in selfie"),(H("home"),"Home"),(H("counter"),"Walk-in card (new)"),(H("visit"),"Bill"),(H("receipt"),"Paid")],3)
board("out/3-black-owner-screens.jpg","Black: what the owner sees",[(H("live"),"Live floor"),(H("live2"),"Today’s checks"),(H("earnings"),"Earnings"),(H("staff"),"Staff"),(H("customersO"),"Customers"),(H("prices"),"Services & prices")],3)
