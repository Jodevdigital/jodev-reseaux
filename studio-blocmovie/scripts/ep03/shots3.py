import sys; sys.path.insert(0,'/tmp/vid3')
import bpy, math, random, os
from lib import *
from set2 import build_night, chair, bat
from set3 import *
import anim
args=sys.argv[sys.argv.index('--')+1:]
shot=args[0]; W=int(args[1]) if len(args)>1 else 1440; SAMPLES=int(args[2]) if len(args)>2 else 40
ANIM=len(args)>3 and args[3]=='anim'
N=int(args[4]) if ANIM else 0; FPS=int(args[5]) if ANIM else 12
FRAME=int(args[6]) if len(args)>6 else None   # draft: render a single frame of an anim
PI=math.pi
HERO=dict(shirt=(0.12,0.3,0.7),pants=(0.12,0.12,0.18),hair=(0.12,0.07,0.03),face='hero',hairstyle='short')
NOE=dict(shirt=(0.95,0.75,0.1),pants=(0.2,0.25,0.5),hair=(0.55,0.3,0.1),face='noe',hairstyle='messy')
LINA=dict(shirt=(0.85,0.2,0.4),pants=(0.15,0.15,0.2),hair=(0.08,0.05,0.04),face='lina',hairstyle='ponytail',skin=(0.72,0.5,0.36))
def cam(loc,tgt,lens=30,fstop=8):
    s=bpy.context.scene
    bpy.ops.object.camera_add(location=loc); c=bpy.context.object; s.camera=c
    t=bpy.data.objects.new('tgt',None); bpy.context.collection.objects.link(t); t.location=tgt
    k=c.constraints.new('TRACK_TO'); k.target=t
    c.data.lens=lens; c.data.dof.use_dof=True; c.data.dof.focus_object=t; c.data.dof.aperture_fstop=fstop
    return c,t
def kids(root): return {o.name.split(root.name+'_')[-1]:o for o in bpy.data.objects if o.name.startswith(root.name+'_')}
def K(o,f,loc=False,scale=False):
    o.keyframe_insert('rotation_euler',frame=f)
    if loc: o.keyframe_insert('location',frame=f)
    if scale: o.keyframe_insert('scale',frame=f)
def sm(x): x=min(max(x,0),1); return x*x*(3-2*x)
def hero_bat(loc,rotz,raised=True):
    h=character('hero',loc,rotz=rotz,scale=0.75,pose='stand',**HERO); bat(h)
    if raised: kids(h)['armp1'].rotation_euler=(math.radians(-150),0,0)
    else: kids(h)['armp1'].rotation_euler=(math.radians(-40),0,0)
    return h
def lina_flash(loc,rotz,aim=-80,energy=1800):
    l=character('lina',loc,rotz=rotz,scale=0.75,pose='stand',**LINA); 
    kids(l)['armp-1'].rotation_euler=(math.radians(aim),0,0); sp=flashlight(l,energy); return l,sp
TOP=(0,3.1,12.0); BOT=(0,8.0,0.0); A=math.atan2(BOT[1]-TOP[1],TOP[2]-BOT[2])
VV=(0,-math.sin(A),math.cos(A)); NC=(0,math.cos(A),math.sin(A))
LL=math.hypot(BOT[1]-TOP[1],TOP[2]-BOT[2])
def onlad(s,off=0.0):
    return (BOT[0],BOT[1]+VV[1]*s+NC[1]*off,BOT[2]+VV[2]*s+NC[2]*off)
def room(mode='evening'):
    s,sofa,h=build_night(mode,ceiling=True)
    WALL=bpy.data.materials['iwall']
    box('backwall',(20.6,0.6,12.6),(0,12.3,6.0),WALL,0.02)
    box('backskirt',(20,0.2,0.5),(0,11.9,0.25),bpy.data.materials['base'],0.02)
    box('shelf',(5,0.9,0.2),(-5,11.6,5.5),mat('shelfw',(0.3,0.18,0.09),0.5),0.03)
    for i,c in enumerate([(0.6,0.2,0.15),(0.2,0.35,0.55),(0.7,0.6,0.3),(0.25,0.45,0.25),(0.5,0.5,0.5)]):
        box(f'book{i}',(0.35,0.7,1.0+0.15*(i%3)),(-6.8+i*0.45,11.6,6.1+0.07*(i%3)),mat(f'bookc{i}',c,0.7),0.02)
    box('frame2',(2.8,0.1,2.0),(4,11.95,6.8),mat('pframe',(0.15,0.1,0.05),0.5),0.03)
    box('pict2',(2.4,0.05,1.6),(4,11.88,6.8),mat('pict2m',(0.55,0.45,0.3),0.6),0)
    return s,sofa,h
def ladder_hall():
    hp=bpy.data.objects['hatchp']
    for o in bpy.data.objects:
        if o.parent==hp: o.hide_render=True; o.hide_viewport=True
    # vraie ouverture dans le plafond (avant : plaque pleine + carré noir peint)
    c=bpy.data.objects['ceiling']; CM=c.active_material; bpy.data.objects.remove(c)
    hf=bpy.data.objects['hatchframe']; TM=hf.active_material; bpy.data.objects.remove(hf)
    box('ceiling',(20.6,12.5,0.6),(0,-5.75,12.3),CM,0.0); box('ceiling_n',(20.6,8.5,0.6),(0,7.75,12.3),CM,0.0)
    box('ceiling_w',(8.8,3.0,0.6),(-5.9,2,12.3),CM,0.0); box('ceiling_e',(8.8,3.0,0.6),(5.9,2,12.3),CM,0.0)
    box('hatchframe_s',(3.6,0.3,0.2),(0,0.35,11.9),TM,0.03); box('hatchframe_n',(3.6,0.3,0.2),(0,3.65,11.9),TM,0.03)
    box('hatchframe_w',(0.3,3.0,0.2),(-1.65,2,11.9),TM,0.03); box('hatchframe_e',(0.3,3.0,0.2),(1.65,2,11.9),TM,0.03)
    box('hole',(3.0,3.0,1.0),(0,2,13.15),mat('holedark',(0.02,0.015,0.01),1),0)
    W=mat('ladderw',(0.5,0.34,0.18),0.6); MT=mat('laddermetal',(0.55,0.55,0.58),0.3,metal=1)
    lad=bpy.data.objects.new('ladder',None); bpy.context.collection.objects.link(lad)
    mid=((TOP[0]+BOT[0])/2,(TOP[1]+BOT[1])/2,(TOP[2]+BOT[2])/2)
    lad.location=mid; lad.rotation_euler=(A,0,0)
    for x in (-1.0,1.0): box('rail',(0.22,0.3,LL+0.5),(x,0,0.25),W,0.04,lad)
    for k in range(12): box('rung',(2.0,0.24,0.18),(0,0,-LL/2+0.85+k*1.0),W,0.03,lad)
    for z in (-LL/2+4.9,-LL/2+8.6):
        for x in (-1.0,1.0): box('hinge',(0.04,0.3,0.5),(x*0.87,0,z),MT,0.03,lad)
    for x in (-1.0,1.0): box('foot',(0.34,0.5,0.2),(x,0,-LL/2+0.05),mat('rubber',(0.05,0.05,0.05),0.8),0.04,lad,(-A,0,0))
    # hatch door hangs from the ladder top on the underside, part of the folding ladder
    box('hatch_open',(2.8,0.22,3.0),(0,-0.45,LL/2-1.6),mat('hatchwood',(0.45,0.3,0.18),0.6),0.05,lad)
    # crochets métalliques vissés sous le cadre nord de la trappe
    yr=TOP[1]+0.2*math.tan(A)
    for x in (-1.2,1.2): box('topbracket',(0.25,3.78-yr,0.06),(x,(yr+3.78)/2,11.77),MT,0.01)
    pl=point_light((0,2,13.5),60,(0.7,0.8,1),0.8); pl.visible_camera=False
    return lad
def noe_holder():
    # Noé côté caméra, sur le montant gauche : une main sur le montant, l'autre tient sa lampe vers le haut
    n=character('noe',(NX,NY,0),rotz=PI/2,scale=0.55,pose='stand',**NOE); kn=kids(n)
    kn['armp1'].rotation_euler=(math.radians(NA1),0,0); kn['armp-1'].rotation_euler=(math.radians(-150),0,math.radians(-10))
    flashlight(n,900); kn['headp'].rotation_euler=(math.radians(-25),0,0)
    return n
NX,NY,NA1=-1.6,7.1,-42
def climber(sf,phase=0.0):
    hr=character('hero',(0,0,0),rotz=0,scale=0.75,pose='stand',**HERO); bat_back(hr)
    place_climber(hr,sf,phase); return hr
def bat_back(h):
    W=mat('batwood',(0.55,0.36,0.18),0.45)
    box('hero_batback',(0.38,0.38,3.4),(0.6,0.62,3.4),W,0.15,h,(0,math.radians(25),0))
def place_climber(hr,sf,phase,f=None):
    k=kids(hr)
    hr.location=onlad(sf,0.42); hr.rotation_euler=(A,0,0)
    la=max(0.0,math.sin(phase)); lb=max(0.0,-math.sin(phase)); lift=0.5+0.5*(la-lb)
    k['legp-1'].rotation_euler=(math.radians(-40*la),0,0); k['legp1'].rotation_euler=(math.radians(-40*lb),0,0)
    sg=lambda n_: (1 if k[n_].location.x>0 else -1)
    k['armp-1'].rotation_euler=(math.radians(-163-10*(1-lift)),sg('armp-1')*math.radians(33),0); k['armp1'].rotation_euler=(math.radians(-163-10*lift),sg('armp1')*math.radians(33),0)
    k['headp'].rotation_euler=(math.radians(-25),0,0)
    if f is not None:
        K(hr,f,True)
        for n_ in ('legp-1','legp1','armp-1','armp1','headp'): K(k[n_],f)

if shot=='b3_title':
    s,sofa,h=room('evening')
    hr=hero_bat((-1.8,7.5,0),-0.3,False); kids(hr)['headp'].rotation_euler=(math.radians(-30),0,0)
    l=character('lina',(2.4,8.2,0),rotz=0.4,scale=0.75,pose='stand',**LINA); kids(l)['headp'].rotation_euler=(math.radians(-30),0,0)
    n=character('noe',(0.6,9.6,0),rotz=0,scale=0.55,pose='scared',**NOE); kids(n)['headp'].rotation_euler=(math.radians(-35),0,0)
    cam((0.5,-1.5,2.4),(0,5.5,6.0),22,11)
elif shot=='d3_hero_bat':
    s,sofa,h=room('evening')
    hr=hero_bat((-1.8,7.5,0),-0.3,True); kids(hr)['headp'].rotation_euler=(math.radians(-22),0,0)
    point_light((-1,4.5,4.5),120,(1,0.85,0.7),0.6).visible_camera=False
    cam((-3.8,2.6,3.4),(-1.6,7.5,4.2),38,2.8)
elif shot=='e3_ladder':
    s,sofa,h=room('evening'); ladder_hall()
    cam((3.5,11.4,2.0),(0,3,8),20,11)
elif shot=='f3_lina':
    s,sofa,h=room('evening'); ladder_hall()
    l,sp=lina_flash((2.4,9.0,0),0.5,-30,600)
    point_light((3.5,5.5,4.5),120,(1,0.85,0.7),0.6).visible_camera=False
    cam((3.6,5.4,3.2),(2.4,9.0,3.9),45,2.4)
elif shot=='g3_climb':
    s,sofa,h=room('evening'); ladder_hall()
    hr=climber(0.94)
    l,sp=lina_flash((2.6,10.2,0),0.6,-125,1200)
    n=noe_holder()
    if ANIM:
        for f in range(N+1):
            t_=f/FPS; step=0.75
            st=t_/step; base=math.floor(st); fr=st-base
            sf=0.94+base*1.0+sm(fr)
            place_climber(hr,sf,math.pi*st,f)
    if os.environ.get('DBG'): cam((5.5,11.0,3.0),(0,6.0,4.0),24,8)
    else: cam((-9.2,6.0,4.6),(0.2,6.2,5.2),21,8)
elif shot=='h3_noe':
    s,sofa,h=room('evening'); ladder_hall()
    hr=climber(4.94,0.0)
    n=noe_holder(); kids(n)['headp'].rotation_euler=(math.radians(-15),0,0)
    point_light((0.5,8.5,3.2),90,(1,0.85,0.7),0.6).visible_camera=False
    cam((0.2,8.9,2.3),(-1.6,7.1,2.5),26,3.0)
elif shot=='i3_reveal':
    s=build_attic()
    hr=hero_bat((-2.3,-4.4,0),PI-0.1,True)
    l,sp=lina_flash((-4.8,-7.0,-0.8),PI-0.3,-95,3000)
    cam((-2.2,-9.4,5.2),(0,6,2.4),22,11)
elif shot=='j3_walk':
    s=build_attic()
    hr=hero_bat((0,-4.0,0),PI,True)
    l,sp=lina_flash((-2.375,-7.0,0),PI,-95,2500)
    if ANIM:
        anim.walk(hr,N,FPS,'human',speed=1.15,period=1.3)
        anim.walk(l,N,FPS,'human',speed=1.1,period=1.3)
        a1=kids(hr)['armp1']; a2=kids(l)['armp-1']
        for f in range(N+1):
            t=f/FPS
            a1.rotation_euler=(math.radians(-150+4*math.sin(t*5)),0,0); K(a1,f)
            a2.rotation_euler=(math.radians(-95+6*math.sin(t*3)),0,math.radians(8*math.sin(t*1.7))); K(a2,f)
    c,t=cam((1.4,9.0,3.4),(0.2,-1,3.0),30,5)
elif shot=='k3_fall':
    s=build_attic(broken=False)
    ROT=bpy.data.materials['rotten']
    b1=box('brk1',(1.14,1.1,0.25),(0,1.55,-0.15),ROT,0.03); b2=box('brk2',(1.14,1.0,0.25),(0,3.45,-0.15),ROT,0.03)
    rp=bpy.data.objects['rotplank']
    HX,HY=0.375,1.85   # jambe gauche du héros pile au-dessus de la planche pourrie (x=0)
    hr=hero_bat((HX,HY,0),PI,True); k=kids(hr); bat_o=bpy.data.objects['hero_bat']
    WB=mat('batwood2',(0.55,0.36,0.18),0.45)
    batf=box('batfloor',(0.32,3.4,0.32),(2.2,2.6,0.16),WB,0.12,None,(0,0,math.radians(20)))
    l,sp=lina_flash((-1.3,-1.1,0),PI-0.2,-90,2200); kl=kids(l)
    if ANIM:
        TB=0.5
        for f in range(N+1):
            t=f/FPS; p=sm((t-TB)/0.35)
            broke=t>=TB
            rp.hide_render=broke; rp.keyframe_insert('hide_render',frame=f)
            for bb in (b1,b2): bb.hide_render=not broke; bb.keyframe_insert('hide_render',frame=f)
            b1.location=(0,1.5,-0.15-1.6*p); b1.rotation_euler=(math.radians(-55*p),0,0); K(b1,f,True)
            b2.location=(0,3.5,-0.15-1.8*p); b2.rotation_euler=(math.radians(60*p),0,0); K(b2,f,True)
            bat_o.hide_render=broke; bat_o.keyframe_insert('hide_render',frame=f)
            batf.hide_render=not broke; batf.keyframe_insert('hide_render',frame=f)
            shake=0.05*math.sin(t*40)*(t<TB)
            hr.location=(HX+shake,HY,-1.12*p); K(hr,f,True)
            k['legp1'].rotation_euler=(math.radians(-90*p),0,0); K(k['legp1'],f)
            k['armp-1'].rotation_euler=(math.radians(-170*p),math.radians(-20*p),0); K(k['armp-1'],f)
            k['armp1'].rotation_euler=(math.radians(-150+125*p),0,0); K(k['armp1'],f)
            k['headp'].rotation_euler=(math.radians(-15*p),0,0); K(k['headp'],f)
            q=sm((t-TB-0.25)/0.4)
            l.location=(-1.3+0.2*q,-1.1+0.6*q,0); K(l,f,True)
            kl['armp1'].rotation_euler=(math.radians(-90-50*q),0,0); K(kl['armp1'],f)
    else:
        rp.hide_render=True; hr.location=(HX,HY,-1.12)
    cam((4.5,6.8,3.8),(0,2.0,1.2),28,6)
elif shot=='l3_grab':
    s=build_attic(broken=True)
    hr=hero_bat((0,2.5,-2.9),PI,True); k=kids(hr)
    k['armp-1'].rotation_euler=(math.radians(-170),math.radians(-20),0); k['headp'].rotation_euler=(math.radians(-15),0,0)
    l,sp=lina_flash((0,0.2,0),PI,-60,1500); l.rotation_euler=(math.radians(25),0,PI)
    kids(l)['armp1'].rotation_euler=(math.radians(-120),0,0)
    point_light((2,0,3),150,(1,0.85,0.7),0.6).visible_camera=False
    cam((3.6,5.6,3.0),(0,1.6,1.8),32,4)
elif shot=='m3_leg':
    s,sofa,h=room('evening'); ladder_hall()
    HX,HY=4.8,10.85
    # vrai trou dans le plafond = planche pourrie du grenier (1.14 x 3.0)
    cn=bpy.data.objects['ceiling_n']; CM=cn.active_material; bpy.data.objects.remove(cn)
    x0,x1,y0,y1=HX-0.57,HX+0.57,10.0,12.0
    box('ceiling_n',(20.6,y0-3.5,0.6),(0,(3.5+y0)/2,12.3),CM,0.0)
    if y1<12.0: box('ceiling_n2',(20.6,12.0-y1,0.6),(0,(y1+12.0)/2,12.3),CM,0.0)
    box('ceiling_nw',(x0+10.3,y1-y0,0.6),((x0-10.3)/2,(y0+y1)/2,12.3),CM,0.0)
    box('ceiling_ne',(10.3-x1,y1-y0,0.6),((x1+10.3)/2,(y0+y1)/2,12.3),CM,0.0)
    box('ceilhole',(1.14,y1-y0,0.6),(HX,(y0+y1)/2,13.0),mat('holedark',(0.02,0.015,0.01),1),0)
    ROT=mat('rottenb',(0.2,0.14,0.08),0.9)
    box('brkA',(1.1,0.5,0.12),(HX,11.55,11.7),ROT,0.02,None,(math.radians(62),0,0))
    P=mat('hpants',(0.12,0.12,0.18),0.85); SO=mat('hshoe',(0.05,0.05,0.05),0.5)
    box('hleg',(0.72,0.72,1.0),(HX,HY,11.95),P,0.05); box('hshoe',(0.75,0.81,0.32),(HX,HY+0.03,11.32),SO,0.06)
    D=mat('dust',(0.7,0.65,0.55),0.9); random.seed(3)
    for i in range(30): box(f'd{i}',(0.07,0.07,0.07),(HX+random.uniform(-1.2,1.2),HY+random.uniform(-1.2,1.2),random.uniform(1,11.5)),D,0)
    for i in range(7): box(f'chip{i}',(0.35,0.15,0.08),(HX+random.uniform(-1.5,1.5),HY+random.uniform(-1.5,1.5),0.05),ROT,0.0,None,(0,0,random.uniform(0,3)))
    point_light((HX,HY-1,8.0),150,(1,0.85,0.7),0.6).visible_camera=False
    cam((0.6,1.0,3.0),(4.2,10.2,8.0),22,11)
elif shot=='n3_trunk':
    s=build_attic(broken=True)
    tr,lp=trunk((2.5,9.2,0),-0.3)
    hr=hero_bat((0.9,4.6,0),PI-0.3,True)
    l,sp=lina_flash((-2.2,3.4,0),PI-0.55,-85,2600)
    cam((0.6,0.2,7.0),(2.5,9.2,1.4),30,6)
elif shot=='o3_lid':
    s=build_attic(broken=True)
    tr,lp=trunk((2.5,9.2,0),-0.3)
    d=dog('dog',(0.35,0.25,0.55),-1.05,0.8); d.parent=tr
    kd=kids(d); dh=kd['headp']
    for e in ('earp0','earp1'): kd[e].rotation_euler=(math.radians(45),0,0)
    hr=hero_bat((-0.6,7.0,0),PI-0.9,True)
    l,sp=lina_flash((5.3,7.1,0),PI+0.75,-75,2400)
    point_light((2.4,8.0,4.5),180,(1,0.92,0.8),0.8).visible_camera=False
    if ANIM:
        for f in range(N+1):
            t_=f/FPS; p=sm((t_-0.5)/1.3)
            lp.rotation_euler=(math.radians(-110*p),0,0); K(lp,f)
            q=sm((t_-2.0)/0.8)
            dh.rotation_euler=(math.radians(35-55*q)+0.05*math.sin(t_*31),0,0); K(dh,f)
            kd['body'].rotation_euler=(0,0.03*math.sin(t_*43),0); K(kd['body'],f)
    else:
        lp.rotation_euler=(math.radians(-110),0,0); dh.rotation_euler=(math.radians(-20),0,0)
    cam((1.2,4.6,6.4),(2.5,9.1,1.2),30,5)
elif shot=='p3_dog':
    s=build_attic(broken=True)
    tr,lp=trunk((2.5,9.2,0),-0.3,110)
    d=dog('dog',(0.35,0.25,0.55),-1.05,0.8); d.parent=tr
    kd=kids(d); dh=kd['headp']
    for e in ('earp0','earp1'): kd[e].rotation_euler=(math.radians(45),0,0)
    point_light((2.2,7.4,4.6),260,(1,0.92,0.8),0.8).visible_camera=False
    if ANIM:
        for f in range(N+1):
            t_=f/FPS
            dh.rotation_euler=(math.radians(-20)+0.04*math.sin(t_*33),0,math.radians(14*math.sin(t_*1.3))); K(dh,f)
            w=sm((t_-1.8)/0.6)
            kd['tailp'].rotation_euler=(0,math.radians(40*math.sin(t_*14)*w),0); K(kd['tailp'],f)
            kd['body'].rotation_euler=(0,0.025*math.sin(t_*41)*(1-w*0.7),0); K(kd['body'],f)
            for e in ('earp0','earp1'): kd[e].rotation_euler=(math.radians(45-30*w),0,0); K(kd[e],f)
    cam((1.6,5.9,4.8),(2.45,8.95,1.6),40,2.8)
elif shot=='q3_noe_dog':
    s,sofa,h=room('evening'); ladder_hall()
    n=character('noe',(2.0,8.0,0),rotz=0.3,scale=0.55,pose='stand',**NOE); k=kids(n)
    for a in ('armp-1','armp1'): k[a].rotation_euler=(math.radians(-75),0,0)
    k['armp-1'].rotation_euler=(math.radians(-62),0,math.radians(22)); k['armp1'].rotation_euler=(math.radians(-48),0,math.radians(-22)); k['headp'].rotation_euler=(math.radians(18),0,0)
    d=dog('dog',(1.92,6.84,0.5),0.3,0.6)
    point_light((2.5,4.0,4.0),150,(1,0.85,0.7),0.6).visible_camera=False
    cam((3.2,2.6,2.6),(2.0,7.4,2.0),40,3)
elif shot=='r3_laugh':
    s,sofa,h=room('evening'); ladder_hall()
    for nm,loc,rz,sc,kw in [('hero',(-2.6,7.0,0.09),-0.25,0.75,HERO),('lina',(2.8,7.6,0.09),-0.95,0.75,LINA),('noe',(0.4,6.0,0.19),-0.6,0.55,NOE)]:
        c=character(nm,loc,rotz=rz,scale=sc,pose='stand',**kw); extra_pose(c,'sit')
    dog('dog',(-0.6,4.4,0),-0.9,0.7)
    cam((-6.0,-2.2,3.6),(0.3,5.6,4.6),18,11)
elif shot=='s3_radio':
    s,sofa,h=room('late')
    carton_open((4.6,4.2,0),-0.5); box('books',(2.4,1.4,0.6),(4.6,4.2,0.38),mat('booksm',(0.4,0.3,0.25),0.8),0.03,None,(0,0,-0.5))
    radio((4.6,4.2,0.68),-0.5,on=True,dial=5)
    cam((2.3,0.6,2.6),(4.6,4.2,1.5),40,4)
elif shot=='u3_faces':
    s,sofa,h=room('late')
    hr=character('hero',(1.2,6.0,0),rotz=1.17,scale=0.75,pose='stand',**HERO)
    l=character('lina',(2.0,8.4,0),rotz=0.6,scale=0.75,pose='stand',**LINA)
    carton_open((4.6,4.2,0),-0.5); box('books',(2.4,1.4,0.6),(4.6,4.2,0.38),mat('booksm',(0.4,0.3,0.25),0.8),0.03,None,(0,0,-0.5))
    radio((4.6,4.2,0.68),-0.5,on=True,dial=5)
    point_light((4.0,5.5,2.5),90,(1,0.55,0.2),0.6).visible_camera=False
    cam((5.0,3.2,3.4),(1.6,7.0,3.6),30,4)

s=bpy.context.scene
if ANIM and FRAME is None:
    s.frame_start=0; s.frame_end=N; s.render.fps=FPS
if FRAME is not None: s.frame_set(FRAME)
s.render.resolution_x=W; s.render.resolution_y=int(W*16/9); s.cycles.samples=SAMPLES; s.cycles.max_bounces=6
if ANIM and FRAME is None:
    import os; os.makedirs(f'/tmp/vid3/anim/{shot}',exist_ok=True)
    s.render.filepath=f'/tmp/vid3/anim/{shot}/f'
    s.render.image_settings.file_format='PNG'
    bpy.ops.render.render(animation=True)
else:
    import os; os.makedirs('/tmp/vid3/shots',exist_ok=True); os.makedirs('/tmp/vid3/draft',exist_ok=True)
    s.render.filepath=(f'/tmp/vid3/draft/{shot}.png' if W<800 else f'/tmp/vid3/shots/{shot}.png')
    bpy.ops.render.render(write_still=True)
print('DONE',shot)
