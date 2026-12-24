from PIL import Image, ImageDraw, ImageFont
import sys
F=lambda s,w: (lambda f:(f.set_variation_by_axes([w]),f)[1])(ImageFont.truetype("lf.ttf",s))
def rnd(im,r):
    m=Image.new("L",im.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,*im.size),r,fill=255); return m
def board(name,title,items,cols,w=600,bg="#EE9C00"):
    h=round(w*844/390); g=56; top=190; lab=74; rows=-(-len(items)//cols)
    B=Image.new("RGB",(g+cols*(w+g),top+rows*(h+lab+g)),bg); d=ImageDraw.Draw(B); d.text((g,58),title,font=F(76,900),fill="#12100E")
    for i,(p,t) in enumerate(items):
        x=g+(i%cols)*(w+g); y=top+(i//cols)*(h+lab+g); im=Image.open(p).convert("RGB").resize((w,h),Image.LANCZOS)
        d.rounded_rectangle((x-9,y-9,x+w+9,y+h+9),76,fill="#12100E"); B.paste(im,(x,y),rnd(im,68)); d.text((x+12,y+h+22),t,font=F(38,700),fill="#12100E")
    B.save(name,quality=88); print(name,B.size)
O=sys.argv[1]; H=lambda k:f"hi/{k}.png"
board("out/mirror-staff-screens.jpg","Mirror: what staff see",[(H("login"),"Login"),(H("checkin"),"Check-in selfie"),(H("home"),"Home"),(H("counter"),"Walk-in card (new)"),(H("visit"),"Bill"),(H("receipt"),"Paid")],3)
board("out/mirror-owner-screens.jpg","Mirror: what the owner sees",[(H("live"),"Live floor"),(H("earnings"),"Earnings"),(H("staff"),"Staff"),(H("live2"),"Today’s checks"),(H("customersO"),"Customers"),(H("prices"),"Services & prices")],3)
board("out/before-after.jpg","Same app, two looks",[(f"{O}/C1-live-floor.jpg","Now"),(H("live"),"Mirror"),(f"{O}/D1-earnings.jpg","Now"),(H("earnings"),"Mirror"),(f"{O}/E1-staff.jpg","Now"),(H("staff"),"Mirror"),(f"{O}/I2-receipt-cash.jpg","Now"),(H("receipt"),"Mirror")],4,w=480,bg="#F4F4F3")
