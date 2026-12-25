import sys, math, random, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
W,H=int(sys.argv[1]) if len(sys.argv)>1 else 2160, None
H=W*16//9; FPS=30; DUR=78.5
OUT=sys.argv[2] if len(sys.argv)>2 else '/tmp/vid/episode1.mp4'
SH='/tmp/vid/shots/'
k=W/2160
FONT='/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
def F(sz): return ImageFont.truetype(FONT,int(sz*k))
cache={}
import os
AFPS=12
ASTART={'s01_house':7.6,'s02_street':12.9,'s04_neighbor':24.4,'s08_lina_door':43.4,'s09_hero':47.8,'s10_dive':58.6}
def img(name,t=None):
    key=name
    path=SH+name+'.png'
    ad=f'/tmp/vid/anim/{name}/'
    if t is not None and name in ASTART and os.path.isdir(ad):
        fr=sorted(f for f in os.listdir(ad) if f.endswith('.png'))
        if fr:
            i=min(max(int((t-ASTART[name])*AFPS),0),len(fr)-1)
            path=ad+fr[i]; key=path
            for kk in [x for x in cache if x.startswith(ad) and x!=key]: del cache[kk]
    name_=name; name=key
    if name not in cache:
        im=Image.open(path).convert('RGB')
        if key!=name_ and name_ in ('s01_house','s02_street','s04_neighbor','s08_lina_door','s09_hero'):
            im=Image.blend(im,Image.new('RGB',im.size,(38,42,78)),0.12)
        im=ImageEnhance.Brightness(im).enhance({'s01_house':0.78,'s02_street':0.9}.get(name_,1.0))
        im=ImageEnhance.Contrast(im).enhance(1.16); im=ImageEnhance.Color(im).enhance(1.12)
        import numpy as np
        a=np.asarray(im).astype(np.float32)/255.0; l=a.mean(axis=2,keepdims=True)
        sh_=(1-l)**2; hi=l**2
        a=a+sh_*np.array([-0.035,0.01,0.05])+hi*np.array([0.04,0.015,-0.03])
        im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
        cache[name]=im
    return cache[name]
# shots: start,end,img,z0,z1,cx,cy
SHOTS=[(0,7.6,'s07_door',1.0,1.12,.5,.45),(7.6,12.9,'s01_house',1.12,1.0,.5,.45),(12.9,15.7,'s02_street',1.0,1.12,.5,.5),
(15.7,24.4,'s03_phone',1.0,1.18,.5,.55),(24.4,32.4,'s04_neighbor',1.0,1.25,.5,.5),(32.4,36.0,'s05_sofa',1.06,1.0,.5,.5),
(36.0,38.9,'s06_noe',1.0,1.1,.5,.45),(38.9,43.4,'s07_door',1.1,1.22,.5,.45),(43.4,47.8,'s08_lina_door',1.0,1.15,.5,.45),
(47.8,53.7,'s09_hero',1.25,1.4,.5,.47),(53.7,56.0,'s09_hero',1.4,1.8,.5,.48),(56.0,58.6,'s05_sofa',1.0,1.12,.5,.5),
(58.6,61.1,'s10_dive',1.0,1.15,.5,.5),(61.1,65.4,'s07_door',1.15,1.05,.5,.45),(65.4,67.4,'s11_lina',1.0,1.08,.5,.5),
(67.4,69.4,'s06_noe',1.1,1.22,.5,.42),(69.4,73.8,'s12_arm',1.0,1.25,.5,.5),(73.8,78.5,'s09_hero',1.3,1.4,.5,.55)]
# shake events: time, strength(px@4k), decay
SHAKES=[(29.4,14,1.2),(41.35,30,0.6),(41.8,30,0.6),(42.3,30,0.6),(43.4,22,1.5),(44.3,18,1.0),(45.5,18,1.0),(56.0,10,1.5),(61.08,70,1.2),(61.9,45,0.8),(63.0,45,0.8),(73.3,30,0.8)]
TREMBLE=[(36.0,38.9,4),(67.4,69.4,4)]
FLASH=[(61.08,0.35,(255,255,255)),(0.0,0.4,(0,0,0)),(73.3,0.5,(0,0,0))]
SIREN=(12.9,15.7)
HEART=[(53.7,56.0),(69.4,73.8)]
NAR=(255,255,255); HL=(255,212,0); LINA=(255,120,170); NOE=(255,190,60); MERE=(140,200,255)
CAPS=[(0.4,1.33,"Guide du survivant.",NAR),(2.2,2.97,"Règle numéro 1 :",NAR),(3.58,5.42,"n'ouvre jamais la porte.",NAR),(6.44,7.6,"Même si tu connais la voix.",NAR),
(9.25,10.46,"Jour 1 de l'apocalypse.",NAR),(11.55,12.2,"6 heures du matin.",NAR),(13.15,15.23,"Les sirènes hurlent dans toute la ville.",NAR),(15.9,17.9,"Ma mère m'envoie un seul message…",NAR),
(18.6,20.0,"Mon chéri… ne sors pas.",MERE),(20.1,22.3,"Ferme toutes les portes.",MERE),
(22.8,24.05,"Puis… plus de réseau.",NAR),(24.84,27.19,"Dehors, le voisin marche bizarrement.",NAR),(27.98,28.6,"Les bras ballants.",NAR),(29.35,30.12,"Il renifle l'air…",NAR),(31.14,32.13,"et se tourne vers ma maison.",NAR),
(33.06,33.63,"Je ferme les volets.",NAR),(34.27,35.34,"Je pousse le canapé contre la porte.",NAR),(36.22,38.08,"Mon petit frère Noé tremble derrière moi.",NAR),(38.96,39.5,"Midi.",NAR),(40.35,41.2,"Trois coups à la porte.",NAR),
(43.4,47.47,"Ouvre ! Vite ! Ouvre ! Ils arrivent !",LINA),
(47.9,48.55,"C'est Lina,",NAR),(48.87,49.56,"de ma classe.",NAR),(50.51,53.38,"Derrière elle, une dizaine d'ombres courent vers la maison.",NAR),(53.85,55.21,"J'ai dix secondes pour décider.",NAR),
(56.04,57.2,"Je pousse le canapé…",NAR),(57.65,58.07,"j'ouvre…",NAR),(58.68,59.8,"elle plonge à l'intérieur…",NAR),(60.18,61.08,"je claque la porte !",NAR),
(61.8,64.38,"Ils frappent. La porte tient.",NAR),(65.56,66.95,"Lina reprend son souffle.",NAR),(67.54,69.05,"Et Noé me chuchote…",NAR),
(69.4,73.17,"Pourquoi… son bras saigne ?",NOE),(74.0,76.66,"Règle numéro 2… dans le prochain épisode.",NAR)]
# split captions into chunks of <=3 words with proportional timing
CH=[]
for s,e,t,c in CAPS:
    words=[]
    for w in t.split():
        if words and w in ('!','?',':',';','…','!…','?…'): words[-1]+='\u202f'+w
        else: words.append(w)
    n=sum(len(w)+1 for w in words); acc=0; wt=[]
    for w in words:
        ws=s+(e-s)*acc/n; acc+=len(w)+1; we=s+(e-s)*acc/n; wt.append((w,ws,we))
    for i in range(0,len(wt),3):
        grp=wt[i:i+3]; gs=grp[0][1]; ge=grp[-1][2] if i+3<len(wt) else max(grp[-1][2],e+0.25)
        CH.append((gs,ge,grp,c))
def ease(x): return x*x*(3-2*x)
# precompute vignette
yy,xx=np.mgrid[0:H,0:W]; d=np.sqrt(((xx-W/2)/(W/2))**2+((yy-H/2)/(H/2))**2)
vig=np.clip((d-0.55)/0.75,0,1)**1.6
VIG=Image.fromarray((vig*200).astype(np.uint8),'L')
_yy,_xx=np.mgrid[0:H,0:W]; _r=np.sqrt((_xx-W/2)**2+(_yy-H*0.5)**2)/(W*0.47)
PEEP=Image.fromarray((np.clip((_r-0.78)/0.22,0,1)**1.6*255).astype(np.uint8),'L')
RED=Image.new('RGB',(W,H),(140,0,0))
def text_center(dr,y,txt,font,fill,stroke=12,sfill=(0,0,0)):
    w=dr.textlength(txt,font=font); dr.text(((W-w)/2,y),txt,font=font,fill=fill,stroke_width=int(stroke*k),stroke_fill=sfill)
def overlays(fr,t):
    dr=ImageDraw.Draw(fr)
    # title
    if 0.3<=t<7.4:
        a=min(1,(t-0.3)/0.3)
        text_center(dr,int(520*k),"GUIDE DU",F(150),(255,255,255),14)
        text_center(dr,int(690*k),"SURVIVANT",F(230),(220,30,30),16)
        if t>=2.2: text_center(dr,int(960*k),"RÈGLE N°1",F(120),(255,212,0),12)
        if t>=3.6: text_center(dr,int(1100*k),"N'OUVRE JAMAIS LA PORTE",F(92),(255,255,255),10)
    if 9.2<=t<12.9: text_center(dr,int(560*k),"JOUR 1  ·  06:00",F(140),(255,255,255),14)
    if 18.2<=t<22.6:
        bx0,by0,bx1,by1=int(330*k),int(560*k),int(1830*k),int(900*k)
        dr.rounded_rectangle([bx0,by0,bx1,by1],radius=int(60*k),fill=(245,245,250),outline=(0,0,0),width=int(6*k))
        dr.text((bx0+int(60*k),by0+int(40*k)),"Maman",font=F(70),fill=(90,90,110))
        dr.text((bx0+int(60*k),by0+int(140*k)),"Ne sors pas.",font=F(110),fill=(20,20,30))
    if 22.8<=t<24.4: text_center(dr,int(600*k),"AUCUN RÉSEAU",F(140),(230,40,40),14)
    if 38.9<=t<40.6: text_center(dr,int(560*k),"12:00",F(170),(255,255,255),14)
    if 53.8<=t<56.0: text_center(dr,int(560*k),f"00:{max(0,10-int((t-53.8)*4.5)):02d}",F(190),(230,40,40),16)
    if t>=73.8:
        text_center(dr,int(1250*k),"RÈGLE N°2",F(200),(255,212,0),16)
        text_center(dr,int(1500*k),"DANS LE PROCHAIN",F(120),(255,255,255),12)
        text_center(dr,int(1650*k),"ÉPISODE…",F(120),(255,255,255),12)
        if t>=76.0: text_center(dr,int(2050*k),"ABONNE-TOI POUR LA SUITE",F(118),(220,30,30),10)
    # captions
    for gs,ge,grp,c in CH:
        if gs<=t<ge and 7.4<=t<73.8 or (gs<=t<ge and t>=73.8 and False):
            f=F(155); words=[w.upper() for w,_,_ in grp]
            sp=dr.textlength(" ",font=f)*1.5; widths=[dr.textlength(w,font=f) for w in words]
            total=sum(widths)+sp*(len(words)-1)
            if total>W*0.9:
                f=F(int(155*W*0.9/total)); sp=dr.textlength(" ",font=f)*1.5; widths=[dr.textlength(w,font=f) for w in words]; total=sum(widths)+sp*(len(words)-1)
            x=(W-total)/2; y=int(2620*k)
            for (w,ws,we),wd,W_ in zip(grp,widths,words):
                active=ws<=t<we+0.05
                col=HL if (active and c==NAR) else c
                yy_=y-int(10*k) if active else y
                dr.text((x,yy_),W_,font=f,fill=col,stroke_width=int(14*k),stroke_fill=(0,0,0))
                x+=wd+sp
    return fr
def frame(t):
    sh=[s for s in SHOTS if s[0]<=t<s[1]] or [SHOTS[-1]]; s0,s1,name,z0,z1,cx,cy=sh[0]
    p=ease((t-s0)/(s1-s0)); z=z0+(z1-z0)*p
    src=img(name,t); sw,shh=src.size
    cw,chh=sw/z,shh/z
    ox=oy=0.0
    for st,amp,dec in SHAKES:
        if st<=t<st+dec:
            a=amp*(1-(t-st)/dec)**2; ox+=random.uniform(-a,a); oy+=random.uniform(-a,a)
    for a0,a1,amp in TREMBLE:
        if a0<=t<a1: ox+=random.uniform(-amp,amp); oy+=random.uniform(-amp,amp)
    scale=sw/W
    x0=cx*sw-cw/2+ox*scale/ z; y0=cy*shh-chh/2+oy*scale/z
    x0=min(max(x0,0),sw-cw); y0=min(max(y0,0),shh-chh)
    fr=src.resize((W,H),Image.BICUBIC,box=(x0,y0,x0+cw,y0+chh))
    if t>=73.8: fr=fr.filter(ImageFilter.GaussianBlur(18*k)); fr=ImageEnhance.Brightness(fr).enhance(0.45)
    # siren tint
    if SIREN[0]<=t<SIREN[1]:
        ph=int((t*4))%2; col=(255,0,0) if ph==0 else (0,60,255)
        fr=Image.blend(fr,Image.new('RGB',(W,H),col),0.10)
    # heartbeat red pulse
    for a0,a1 in HEART:
        if a0<=t<a1:
            ph=((t-a0)%0.85)/0.85; amt=max(0,1-ph*3)*0.55
            fr=Image.composite(RED,fr,VIG.point(lambda v:int(v*amt)))
    fr=Image.composite(Image.new('RGB',(W,H),(0,0,0)),fr,VIG)
    if 47.8<=t<56.0: fr=Image.composite(Image.new('RGB',(W,H),(0,0,0)),fr,PEEP)
    # crossfade at shot starts (6 frames)
    for st,dur,col in FLASH:
        if st<=t<st+dur:
            fr=Image.blend(fr,Image.new('RGB',(W,H),col),(1-(t-st)/dur)*0.9)
    return overlays(fr,t)
if __name__=='__main__':
    only=float(sys.argv[3]) if len(sys.argv)>3 else None
    if only is not None:
        frame(only).save(OUT); sys.exit()
    p=subprocess.Popen(['ffmpeg','-y','-hide_banner','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',
        '-i','/tmp/vid/mix.wav','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',OUT],stdin=subprocess.PIPE)
    N=int(DUR*FPS)
    prev=None
    for i in range(N):
        t=i/FPS; fr=frame(t)
        p.stdin.write(fr.tobytes())
        if i%300==0: print(i,N,flush=True)
    p.stdin.close(); p.wait(); print('ok')
