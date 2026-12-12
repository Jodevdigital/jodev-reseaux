import sys, math, random, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
W,H=int(sys.argv[1]) if len(sys.argv)>1 else 2160, None
H=W*16//9; FPS=30; DUR=100.0
OUT=sys.argv[2] if len(sys.argv)>2 else '/tmp/vid3/episode3.mp4'
SH='/tmp/vid3/shots/'
k=W/2160
FONT='/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
def F(sz): return ImageFont.truetype(FONT,int(sz*k))
cache={}
import os
AFPS=12
ASTART={'o2_hatch':5.5,'g3_climb':25.5,'j3_walk':38.6,'k3_fall':45.8,'o3_lid':61.4,'p3_dog':65.6}
ADIR={'o2_hatch':'/tmp/vid2/anim/o2_hatch/'}

def img(name,t=None):
    key=name
    path=SH+name+'.png'
    ad=ADIR.get(name,f'/tmp/vid3/anim/{name}/')
    if t is not None and name in ASTART and os.path.isdir(ad):
        fr=sorted(f for f in os.listdir(ad) if f.endswith('.png'))
        if fr:
            i=min(max(int((t-ASTART[name])*AFPS),0),len(fr)-1)
            path=ad+fr[i]; key=path
            for kk in [x for x in cache if x.startswith(ad) and x!=key]: del cache[kk]
    name_=name; name=key
    if name not in cache:
        im=Image.open(path).convert('RGB')
        if key!=name_ and name_ in ('x2_street',):
            im=Image.blend(im,Image.new('RGB',im.size,(38,42,78)),0.12)
        im=ImageEnhance.Brightness(im).enhance({'i3_reveal':1.15,'j3_walk':1.15,'k3_fall':1.1,'n3_trunk':1.05}.get(name_,1.0))
        im=ImageEnhance.Contrast(im).enhance(1.16); im=ImageEnhance.Color(im).enhance(1.12)
        import numpy as np
        a=np.asarray(im).astype(np.float32)/255.0; l=a.mean(axis=2,keepdims=True)
        sh_=(1-l)**2; hi=l**2
        a=a+sh_*np.array([-0.035,0.01,0.05])+hi*np.array([0.04,0.015,-0.03])
        im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
        cache[name]=im
    return cache[name]
# shots: start,end,img,z0,z1,cx,cy
SHOTS=[(0,5.5,'b3_title',1.0,1.1,.5,.5),(5.5,15.3,'o2_hatch',1.0,1.4,.5,.4),
(15.3,19.3,'d3_hero_bat',1.0,1.15,.5,.5),(19.3,21.0,'e3_ladder',1.0,1.08,.5,.4),(21.0,25.5,'f3_lina',1.0,1.15,.5,.45),
(25.5,30.2,'g3_climb',1.0,1.12,.5,.45),(30.2,33.4,'h3_noe',1.0,1.12,.5,.45),(33.4,38.6,'i3_reveal',1.0,1.15,.5,.5),
(38.6,45.1,'j3_walk',1.0,1.1,.5,.5),(45.1,50.6,'k3_fall',1.0,1.15,.5,.5),(50.6,56.6,'m3_leg',1.5,1.9,.54,.37),
(56.6,61.4,'n3_trunk',1.0,1.15,.5,.5),(61.4,65.6,'o3_lid',1.0,1.35,.66,.45),(65.6,70.6,'p3_dog',1.25,1.4,.42,.4),
(70.6,75.5,'q3_noe_dog',1.0,1.12,.5,.5),(75.5,80.2,'r3_laugh',1.3,1.42,.42,.6),(80.2,84.0,'s3_radio',1.0,1.12,.5,.5),
(84.0,91.0,'s3_radio',1.35,1.6,.55,.45),(91.0,94.3,'u3_faces',1.0,1.12,.5,.45),(94.3,100.0,'u3_faces',1.2,1.25,.5,.45)]
SHAKES=[(46.3,30,0.8),(91.0,40,1.0)]
TREMBLE=[(47.2,50.6,3),(84.0,91.0,2),(56.6,61.4,1)]
FLASH=[(0.0,0.4,(0,0,0)),(46.3,0.25,(255,255,255)),(91.0,0.3,(255,255,255))]
SIREN=(-1,-1)
HEART=[(47.0,51.0),(59.0,61.4)]
NAR=(255,255,255); HL=(255,212,0); LINA=(255,120,170); NOE=(255,190,60); RADIO=(150,255,170)
def C(off,segs,col=None):
    return [(off+a,off+b,t,col or NAR) for a,b,t in segs]
CAPS=(C(0.4,[(5.15,7.91,"Toute la nuit, le grattement a continué."),(8.28,9.58,"Au-dessus de nos têtes."),(10.27,10.69,"Lent."),(11.05,11.7,"Régulier."),
 (12.02,14.48,"Comme si quelque chose cherchait une sortie."),(14.89,17.54,"Au matin, j'ai pris la batte."),(17.89,20.1,"Et j'ai déplié l'échelle du grenier.")])
 +C(21.0,[(0,0.61,"Tu montes pas seul."),(0.85,4.2,"On monte ensemble, ou personne ne monte.")],LINA)
 +C(25.7,[(0,2.09,"Noé tenait l'échelle et la lampe."),(2.65,4.07,"Lina, juste derrière moi.")])
 +C(30.2,[(0,2.8,"Si tu cries, je lâche l'échelle. Je te préviens.")],NOE)
 +C(33.6,[(0,4.84,"Le grenier sentait la poussière et le bois mouillé."),(5.56,6.09,"Des cartons partout."),(6.46,8.37,"Et le bruit… tout au fond."),(9.11,9.6,"J'ai avancé."),(10.0,10.92,"Un pas. Deux pas.")])
 +C(45.1,[(0,1.1,"Et la planche a cédé.")])
 +C(47.2,[(0,2.77,"Je te tiens ! Je te tiens ! Remonte !")],LINA)
 +C(50.7,[(0,1.39,"Ma jambe pendait dans le vide,"),(1.74,2.46,"au-dessus du salon."),(3.22,6.06,"Si j'étais monté seul… je serais passé à travers le plafond."),
 (7.7,9.4,"Le grattement venait de derrière une vieille malle."),(10.32,11.25,"J'ai levé la batte."),(12.25,13.89,"Lina a ouvert le couvercle.")])
 +C(65.6,[(0,0.46,"Un chien."),(1.47,4.39,"Un petit chien, maigre, terrorisé.")])
 +C(70.6,[(0,4.3,"Il s'appelle Pilote. C'est moi qui décide. Il s'appelle Pilote !")],NOE)
 +C(75.5,[(0,1.47,"Pour la première fois depuis des jours,"),(2.13,2.56,"on a ri."),(3.56,4.08,"Et puis,"),(4.73,5.26,"dans un carton,"),(5.97,7.92,"une vieille radio s'est allumée toute seule.")])
 +C(84.0,[(0,1.35,"Ici le camp du stade…"),(1.77,3.78,"Si quelqu'un entend ce message…"),(4.61,6.86,"il ne reste que trois jours avant que…")],RADIO)
 +C(92.2,[(0,1.13,"Trois jours avant quoi ?")]))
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
    if 0.3<=t<5.5:
        text_center(dr,int(520*k),"GUIDE DU",F(150),(255,255,255),14)
        text_center(dr,int(690*k),"SURVIVANT",F(230),(220,30,30),16)
        if t>=1.0: text_center(dr,int(960*k),"RÈGLE N°3",F(120),(255,212,0),12)
        if t>=3.2:
            text_center(dr,int(1100*k),"NE MONTE",F(100),(255,255,255),10)
            text_center(dr,int(1220*k),"JAMAIS SEUL",F(100),(255,255,255),10)
    if t>=94.3:
        text_center(dr,int(1250*k),"RÈGLE N°4",F(200),(255,212,0),16)
        text_center(dr,int(1500*k),"DANS LE PROCHAIN",F(120),(255,255,255),12)
        text_center(dr,int(1650*k),"ÉPISODE…",F(120),(255,255,255),12)
        if t>=95.9: text_center(dr,int(2050*k),"ABONNE-TOI POUR LA SUITE",F(118),(220,30,30),10)
    # captions
    for gs,ge,grp,c in CH:
        if gs<=t<ge and 5.5<=t<94.3:
            f=F(155); words=[w.upper() for w,_,_ in grp]
            sp=dr.textlength(" ",font=f)*1.5; widths=[dr.textlength(w,font=f) for w in words]
            total=sum(widths)+sp*(len(words)-1)
            if total>W*0.9:
                f=F(int(155*W*0.9/total)); sp=dr.textlength(" ",font=f)*1.5; widths=[dr.textlength(w,font=f) for w in words]; total=sum(widths)+sp*(len(words)-1)
            x=(W-total)/2; y=int((3250 if 21.0<=t<25.5 else 2620)*k)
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
    if t>=94.3: fr=fr.filter(ImageFilter.GaussianBlur(18*k)); fr=ImageEnhance.Brightness(fr).enhance(0.45)
    if 84.0<=t<91.0:
        fr=ImageEnhance.Brightness(fr).enhance(0.88+0.22*random.random()*(1 if random.random()<0.6 else 0.3))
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
        '-i','/tmp/vid3/mix.wav','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',OUT],stdin=subprocess.PIPE)
    N=int(DUR*FPS)
    prev=None
    for i in range(N):
        t=i/FPS; fr=frame(t)
        p.stdin.write(fr.tobytes())
        if i%300==0: print(i,N,flush=True)
    p.stdin.close(); p.wait(); print('ok')
