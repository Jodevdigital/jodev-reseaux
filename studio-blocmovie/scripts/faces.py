from PIL import Image, ImageDraw
W=512
def base():
    return Image.new('RGBA',(W,W),(0,0,0,0))
def eye(d,cx,cy,r,col=(20,20,25,255),hl=True,scale_y=1.25):
    d.ellipse([cx-r,cy-r*scale_y,cx+r,cy+r*scale_y],fill=col)
    if hl:
        d.ellipse([cx-r*0.15,cy-r*0.85,cx+r*0.45,cy-r*0.25],fill=(255,255,255,255))
def brow(d,x0,y0,x1,y1,w=14,col=(40,28,20,255)):
    d.line([x0,y0,x1,y1],fill=col,width=w)
def save(img,name):
    img.save(f'/tmp/vid/tex/{name}.png')

# Hero: determined, slightly worried
im=base(); d=ImageDraw.Draw(im)
eye(d,180,270,34); eye(d,332,270,34)
brow(d,135,205,220,190); brow(d,292,190,377,205)
d.arc([206,330,306,400],start=200,end=340,fill=(60,30,25,255),width=10)
save(im,'hero')
# Noe: scared, big eyes, small open mouth
im=base(); d=ImageDraw.Draw(im)
eye(d,180,265,42); eye(d,332,265,42)
brow(d,140,190,215,175,12); brow(d,297,175,372,190,12)
d.ellipse([236,350,276,395],fill=(70,25,25,255))
save(im,'noe')
# Lina: brave, lashes
im=base(); d=ImageDraw.Draw(im)
eye(d,180,272,34); eye(d,332,272,34)
for cx,s in ((180,-1),(332,1)):
    d.line([cx+s*28,232,cx+s*48,218],fill=(20,20,25,255),width=9)
brow(d,140,200,220,198,11); brow(d,292,198,372,200,11)
d.arc([206,325,306,395],start=200,end=340,fill=(140,40,50,255),width=10)
save(im,'lina')
# Zombie: glowing red eyes, jagged mouth
im=base(); d=ImageDraw.Draw(im)
for cx in (180,332):
    d.ellipse([cx-40,232,cx+40,300],fill=(15,5,5,255))
    d.ellipse([cx-22,250,cx+22,284],fill=(255,40,30,255))
    d.ellipse([cx-9,258,cx+9,276],fill=(255,210,170,255))
pts=[(196,350),(316,350),(306,400),(290,380),(274,405),(256,382),(238,405),(222,380),(206,400)]
d.polygon(pts,fill=(35,8,8,255))
brow(d,140,215,225,240,16,(20,30,15,255)); brow(d,287,240,372,215,16,(20,30,15,255))
save(im,'zombie')
print('faces ok')
