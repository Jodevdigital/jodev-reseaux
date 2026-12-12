import bpy, math, random
from lib import *
from interior_set import build_interior
PI=math.pi

def build_night(mode='evening', bath_angle=0.0, ceiling=False):
    s,sofa=build_interior()
    # sofa barricades the front door (continuity with episode 1)
    sofa.location=(0,-5.4,0); sofa.rotation_euler=(0,0,PI)
    O=bpy.data.objects
    for o in list(O):
        if o.name.startswith(('lampbase','lampshade')) or (o.type=='LIGHT' and o.data.type=='POINT' and abs(o.location.x-8)<0.1 and abs(o.location.y-2)<0.1):
            o.location.y+=6.5; o.location.x-=16.5
    # ---- right wall with bathroom door opening ----
    for o in [o for o in O if o.name.startswith('sidewall') and sum(v.co.x for v in o.data.vertices)>0]:
        bpy.data.objects.remove(o)
    WALL=bpy.data.materials['iwall']
    box('rw_a',(0.6,13.3,12),(10,-5.35,6),WALL,0.02)
    box('rw_b',(0.6,7.1,12),(10,8.45,6),WALL,0.02)
    box('rw_top',(0.6,3.6,5.4),(10,3.1,9.3),WALL,0.02)
    TRIM=bpy.data.materials['trim']
    box('bframeA',(0.8,0.4,6.6),(9.9,1.1,3.3),TRIM,0.04); box('bframeB',(0.8,0.4,6.6),(9.9,5.1,3.3),TRIM,0.04)
    box('bframeT',(0.8,4.4,0.4),(9.9,3.1,6.5),TRIM,0.04)
    hinge=bpy.data.objects.new('bhinge',None); bpy.context.collection.objects.link(hinge)
    hinge.location=(9.8,1.5,0); hinge.rotation_euler=(0,0,math.radians(bath_angle))
    BD=mat('bathdoor',(0.86,0.86,0.83),0.45)
    box('bdoor',(0.3,3.2,6.3),(0,1.6,3.15),BD,0.05,hinge)
    for z in (1.6,4.6): box('bpanel',(0.1,2.2,2.2),(-0.17,1.6,z),mat('bpanelm',(0.8,0.8,0.77),0.5),0.05,hinge)
    box('bknob',(0.3,0.3,0.3),(-0.3,2.8,3.1),mat('gold',(0.9,0.7,0.3),0.25,metal=1),0.1,hinge)
    # bathroom behind
    TILE=mat('tile',(0.78,0.84,0.86),0.25)
    box('bath_floor',(8,8,0.2),(14.3,3,-0.05),mat('btfloor',(0.55,0.6,0.62),0.3),0.02)
    box('bath_back',(0.4,8,12),(18.3,3,6),TILE,0.02)
    box('bath_l',(8,0.4,12),(14.3,-1,6),TILE,0.02); box('bath_r',(8,0.4,12),(14.3,7,6),TILE,0.02)
    box('bath_top',(8,8,0.4),(14.3,3,12),TILE,0.02)
    box('sink',(1.6,2.4,0.8),(17.2,4.8,3.6),mat('ceramic',(0.95,0.95,0.95),0.15),0.15)
    box('sinkleg',(0.6,0.6,3.2),(17.4,4.8,1.6),mat('ceramic',(0.95,0.95,0.95),0.15),0.1)
    box('mirror',(0.1,2.2,2.6),(18.05,4.8,6.6),mat('mirrorm',(0.8,0.85,0.9),0.02,metal=1),0.02)
    box('towel',(0.2,1.6,2.2),(18.0,1.2,5),mat('towelm',(0.2,0.4,0.6),0.9),0.1)
    bl=point_light((14,3,9),900 if mode=='evening' else 700,(1,0.95,0.85),1.0); bl.visible_camera=False
    # light leaking under the closed door
    box('leak',(0.12,3.0,0.12),(9.65,3.1,0.06),mat('leakm',(1,0.9,0.7),0.5,emit=(1,0.85,0.6),strength=6),0)
    if ceiling:
        box('ceiling',(20.6,24,0.6),(0,0,12.3),mat('ceilm',(0.8,0.78,0.72),0.9),0.02)
        hp=bpy.data.objects.new('hatchp',None); bpy.context.collection.objects.link(hp); hp.location=(0,2,11.95)
        box('hatchframe',(3.6,3.6,0.2),(0,2,11.95),TRIM,0.04)
        box('hatch',(3.0,3.0,0.25),(0,0,-0.08),mat('hatchwood',(0.45,0.3,0.18),0.6),0.05,hp)
        box('hatchcord',(0.06,0.06,1.6),(1.1,0,-0.9),mat('cord',(0.1,0.1,0.1),0.8),0.0,hp)
        box('hatchring',(0.3,0.08,0.3),(1.1,0,-1.75),mat('gold',(0.9,0.7,0.3),0.25,metal=1),0.03,hp)
    if mode=='late':
        # lamp off, cold moonlight through shutters
        for o in list(O):
            if o.type=='LIGHT' and o.data.type=='POINT' and abs(o.location.x+8.5)<0.1 and abs(o.location.y-8.5)<0.1: o.data.energy=0
            if o.type=='LIGHT' and o.data.type=='AREA': o.data.energy=160; o.data.color=(0.45,0.55,1.0)
        sh=bpy.data.materials['shade']; sh.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=0
        for k in range(7):
            box('mslit',(3.8,0.05,0.08),(6,-7.65,3.98+k*0.58),mat('mslitm',(0.5,0.6,1),0.1,emit=(0.45,0.55,1),strength=5),0)
        point_light((6,-6.5,5.5),300,(0.45,0.55,1.0),1.5).visible_camera=False
    return s,sofa,hinge

def chair(name,loc,rotz=0,tilt=0):
    r=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(r)
    W=mat('chairwood',(0.35,0.2,0.1),0.55)
    box(name+'_seat',(2,2,0.3),(0,0,2.3),W,0.05,r)
    for x,y in ((-0.8,-0.8),(0.8,-0.8),(-0.8,0.8),(0.8,0.8)): box(name+'_leg',(0.25,0.25,2.2),(x,y,1.1),W,0.03,r)
    box(name+'_back',(2,0.25,2.6),(0,0.9,3.7),W,0.05,r)
    r.location=loc; r.rotation_euler=(tilt,0,rotz)
    return r

def bat(root):
    kids={o.name.split(root.name+'_')[-1]:o for o in bpy.data.objects if o.name.startswith(root.name+'_')}
    arm=kids['armp1']
    W=mat('batwood',(0.55,0.36,0.18),0.45)
    b=box(root.name+'_bat',(0.38,0.38,3.4),(0,-0.9,-2.0),W,0.15,arm,(math.radians(-70),0,0))
    return b
