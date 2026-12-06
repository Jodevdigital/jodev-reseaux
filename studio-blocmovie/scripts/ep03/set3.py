import bpy, math, random
from lib import *
PI=math.pi

def build_attic(broken=False, light='flash'):
    s=reset()
    w=s.world or bpy.data.worlds.new('W'); s.world=w; w.use_nodes=True
    w.node_tree.nodes['Background'].inputs['Color'].default_value=(0.03,0.035,0.05,1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value=1.0
    random.seed(7)
    P=[mat(f'plank{i}',c,0.75) for i,c in enumerate([(0.36,0.23,0.13),(0.31,0.2,0.1),(0.4,0.26,0.15),(0.28,0.18,0.09)])]
    ROT=mat('rotten',(0.2,0.14,0.08),0.9)
    HW=10.0; RZ=11.0; Y0=-10.0; Y1=13.0
    for k in range(-8,9):
        x=1.2*k
        if k==0:
            box('plank_a',(1.14,11.4,0.3),(x,-4.3,-0.15),ROT,0.03)
            box('plank_c',(1.14,9.0,0.3),(x,8.5,-0.15),ROT,0.03)
            if not broken:
                box('rotplank',(1.14,3.0,0.3),(x,2.5,-0.15),ROT,0.03)
            else:
                box('brk1',(1.14,1.1,0.25),(x,1.35,-0.6),ROT,0.03,None,(math.radians(-50),0.1,0))
                box('brk2',(1.14,1.0,0.25),(x,3.6,-0.7),ROT,0.03,None,(math.radians(55),-0.1,0))
                for j in range(8):
                    box(f'splinter{j}',(0.12,random.uniform(0.3,0.7),0.08),(x+random.uniform(-0.9,0.9),2.5+random.uniform(-1.8,1.8),0.02),ROT,0.0,None,(0,0,random.uniform(0,PI)))
            box('hole_glow',(1.1,2.8,0.05),(x,2.5,-3.0),mat('holeg',(1,0.8,0.5),0.5,emit=(1,0.7,0.4),strength=3),0)
        else:
            L=(Y1-Y0)/3
            for j in range(3):
                box(f'plank{k}_{j}',(1.14,L-0.06,0.3),(x,Y0+L*j+L/2+(0.7 if k%2 else 0),-0.15),P[(k+j)%4],0.03)
    SM=mat('sub',(0.05,0.03,0.02),0.9)
    box('subfloor',(21,2,0.2),(0,-9.5,-0.45),SM,0); box('subfloor_n',(21,19,0.2),(0,4,-0.45),SM,0)
    box('subfloor_w',(4.2,3,0.2),(-8.4,-7,-0.45),SM,0); box('subfloor_e',(13.8,3,0.2),(3.6,-7,-0.45),SM,0)
    RB=mat('roofboard',(0.26,0.17,0.1),0.8); RF=mat('rafter',(0.34,0.22,0.12),0.7)
    ang=math.atan2(RZ-0.5,HW); Lr=math.hypot(HW,RZ-0.5)
    for side in (-1,1):
        box(f'roof{side}',(Lr,Y1-Y0,0.25),(side*HW/2,(Y0+Y1)/2,0.5+(RZ-0.5)/2+0.35),RB,0.02,None,(0,side*ang,0))
        for y in range(-9,13,3):
            box(f'raft{side}_{y}',(Lr,0.4,0.6),(side*HW/2*0.99,y,0.5+(RZ-0.5)/2),RF,0.04,None,(0,side*ang,0))
    box('ridge',(0.5,Y1-Y0,0.5),(0,(Y0+Y1)/2,RZ),RF,0.04)
    box('beam',(15,0.45,0.45),(0,-6,6.0),RF,0.04)
    box('post',(0.45,0.45,11),(0,-6,5.5),RF,0.04)
    box('beam2',(15,0.45,0.45),(0,6,6.0),RF,0.04)
    box('post2',(0.45,0.45,11),(-4.0,6,3.0),RF,0.04)
    for (y,side,f) in [(-4,1,0.45),(1.5,-1,0.35),(6,1,0.25),(9.5,-1,0.55),(-1,1,0.7)]:
        z=0.5+(RZ-0.5)*(1-f); x=side*HW*f
        box('slit',(1.8,0.1,0.08),(x*0.98,y,z+0.12),mat('slitm',(0.7,0.8,1),0.1,emit=(0.75,0.85,1),strength=25),0,None,(0,side*ang,0))
        sl=point_light((x*0.9,y,z-0.6),60,(0.7,0.8,1),0.4); sl.visible_camera=False
    GW=mat('gable',(0.28,0.19,0.12),0.85)
    box('gableback',(2*HW,0.3,RZ),(0,Y1-0.4,RZ/2),GW,0.02)
    box('gablewin',(2.6,0.1,1.9),(0,Y1-0.6,6.4),mat('winm',(0.7,0.8,1),0.1,emit=(0.6,0.72,1),strength=8),0.02)
    box('winbar',(0.14,0.14,1.9),(0,Y1-0.68,6.4),RF,0.0); box('winbar2',(2.6,0.14,0.14),(0,Y1-0.68,6.4),RF,0.0)
    box('gablefront',(2*HW,0.3,RZ),(0,Y0-0.4,RZ/2),GW,0.02)
    a=area_light((0,Y1-2.0,6.4),(math.radians(90),0,0),3,500,(0.6,0.7,1)); a.visible_camera=False
    fill=area_light((0,-4,10),(0,0,0),12,250,(0.55,0.62,0.85)); fill.visible_camera=False
    box('hatchrim',(3.4,0.3,0.25),(-4.8,-8.6,0.02),RF,0.03); box('hatchrim2',(3.4,0.3,0.25),(-4.8,-5.4,0.02),RF,0.03)
    box('hatchhole',(3.0,3.0,0.05),(-4.8,-7,-2.0),mat('holeg',(1,0.8,0.5),0.5,emit=(1,0.7,0.4),strength=3),0)
    pl=point_light((-4.8,-7,-1),500,(1,0.75,0.45),1.0); pl.visible_camera=False
    C=[mat(f'carton{i}',c,0.85) for i,c in enumerate([(0.6,0.44,0.27),(0.55,0.4,0.23),(0.68,0.5,0.31)])]
    TP=mat('tape',(0.78,0.68,0.48),0.5)
    for i,(x,y,sx,sy,sz,rz) in enumerate([(-7.2,-2,2.2,2,1.8,0.1),(-7.0,-2.1,1.6,1.5,1.3,-0.2),(6.8,-3.5,2.4,2.2,2,0.3),(7.0,0.5,2,1.8,1.6,-0.1),
                                       (-6.8,4.5,2.6,2.2,2.0,0.05),(-7.2,8.0,1.8,1.8,1.5,0.4),(6.6,7.0,2.2,2,1.8,-0.3),(-3.4,10.6,2,1.8,1.6,0.2),(4.2,-6.5,2.0,1.8,1.4,0.2)]):
        z=sz/2 if i!=1 else 1.8+sz/2
        box(f'carton{i}',(sx,sy,sz),(x,y,z),C[i%3],0.04,None,(0,0,rz))
        box(f'tape{i}',(sx*1.01,0.25,sz*1.01),(x,y,z),TP,0.0,None,(0,0,rz))
    box('rug',(1.1,5,1.1),(7.6,3.6,0.55),mat('rugm',(0.4,0.14,0.11),0.9),0.4)
    box('sheet',(2.6,2.6,2.6),(-6.4,1.2,1.3),mat('sheetm',(0.7,0.68,0.62),0.95),0.6)
    D=mat('mote',(1,0.95,0.85),0.5,emit=(1,0.95,0.85),strength=1.2)
    for i in range(50):
        box(f'mote{i}',(0.035,0.035,0.035),(random.uniform(-5,5),random.uniform(-8,11),random.uniform(0.5,7)),D,0)
    return s

def trunk(loc,rotz=0,lid=0.0):
    r=bpy.data.objects.new('trunk',None); bpy.context.collection.objects.link(r)
    W=mat('trunkw',(0.32,0.18,0.09),0.6); M=mat('trunkmetal',(0.55,0.45,0.3),0.35,metal=1)
    IN=mat('trunkin',(0.16,0.09,0.05),0.8)
    box('tfloor',(4,2.2,0.2),(0,0,0.1),W,0.03,r)
    box('tfront',(4,0.16,2.0),(0,-1.02,1.0),W,0.04,r); box('tback',(4,0.16,2.0),(0,1.02,1.0),W,0.04,r)
    box('tleft',(0.16,2.2,2.0),(-1.92,0,1.0),W,0.04,r); box('tright',(0.16,2.2,2.0),(1.92,0,1.0),W,0.04,r)
    for y in (-0.93,0.93): box('tinner',(3.68,0.02,1.8),(0,y,1.0),IN,0,r)
    for x in (-1.5,1.5):
        box('tbandf',(0.25,0.06,2.06),(x,-1.11,1.0),M,0.02,r); box('tbandb',(0.25,0.06,2.06),(x,1.11,1.0),M,0.02,r)
    box('trim',(4.06,0.06,0.15),(0,-1.11,1.95),M,0.02,r)
    box('blanket',(3.6,1.8,0.35),(0,0,0.37),mat('blanket',(0.42,0.12,0.1),0.95),0.15,r)
    hp=bpy.data.objects.new('lidp',None); bpy.context.collection.objects.link(hp); hp.parent=r; hp.location=(0,1.1,2.0)
    box('tlid',(4.05,2.25,0.5),(0,-1.12,0.25),W,0.1,hp)
    for x in (-1.5,1.5): box('tlband',(0.25,2.3,0.56),(x,-1.12,0.25),M,0.02,hp)
    box('tlock',(0.4,0.15,0.5),(0,-2.27,0.0),M,0.03,hp)
    hp.rotation_euler=(math.radians(-lid),0,0)
    r.location=loc; r.rotation_euler=(0,0,rotz)
    return r,hp

def dog(name,loc,rotz=0,scale=1.0):
    r=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(r)
    F=mat('dogfur',(0.55,0.36,0.2),0.85); Wt=mat('dogwhite',(0.9,0.86,0.78),0.85); B=mat('dogblack',(0.02,0.02,0.02),0.2)
    body=bpy.data.objects.new(name+'_body',None); bpy.context.collection.objects.link(body); body.parent=r; body.location=(0,0,0)
    box(name+'_torso',(0.9,1.7,0.8),(0,0,1.05),F,0.12,body)
    box(name+'_chest',(0.7,0.2,0.55),(0,-0.86,0.95),Wt,0.06,body)
    legs=[]
    for i,(x,y) in enumerate([(-0.28,-0.6),(0.28,-0.6),(-0.28,0.6),(0.28,0.6)]):
        lp=bpy.data.objects.new(f'{name}_legp{i}',None); bpy.context.collection.objects.link(lp); lp.parent=body; lp.location=(x,y,0.75)
        box(f'{name}_leg{i}',(0.26,0.26,0.75),(0,0,-0.37),F,0.05,lp)
        box(f'{name}_paw{i}',(0.28,0.32,0.12),(0,-0.03,-0.7),Wt,0.04,lp)
        legs.append(lp)
    hp=bpy.data.objects.new(name+'_headp',None); bpy.context.collection.objects.link(hp); hp.parent=body; hp.location=(0,-0.85,1.35)
    box(name+'_head',(0.8,0.75,0.72),(0,-0.25,0.25),F,0.14,hp)
    box(name+'_snout',(0.46,0.45,0.32),(0,-0.75,0.1),Wt,0.08,hp)
    box(name+'_nose',(0.18,0.08,0.13),(0,-0.98,0.2),B,0.03,hp)
    for x in (-0.2,0.2):
        box(name+'_eye',(0.13,0.05,0.15),(x,-0.63,0.38),B,0.03,hp)
        box(name+'_glint',(0.04,0.02,0.04),(x+0.03,-0.66,0.42),mat('glint',(1,1,1),0.1,emit=(1,1,1),strength=4),0,hp)
    ears=[]
    for x in (-0.38,0.38):
        ep=bpy.data.objects.new(f'{name}_earp{int(x>0)}',None); bpy.context.collection.objects.link(ep); ep.parent=hp; ep.location=(x,-0.15,0.55)
        box(f'{name}_ear{int(x>0)}',(0.18,0.3,0.5),(x*0.15,0,-0.2),mat('dogear',(0.35,0.22,0.12),0.85),0.05,ep,(0,x*0.5,0))
        ears.append(ep)
    tp=bpy.data.objects.new(name+'_tailp',None); bpy.context.collection.objects.link(tp); tp.parent=body; tp.location=(0,0.85,1.25)
    box(name+'_tail',(0.16,0.16,0.7),(0,0.1,0.3),F,0.05,tp,(math.radians(35),0,0))
    box(name+'_collar',(0.84,0.12,0.62),(0,-0.86,1.33),mat('collar',(0.7,0.08,0.08),0.4),0.03,body)
    r.location=loc; r.rotation_euler=(0,0,rotz); r.scale=(scale,)*3
    return r

def radio(loc,rotz=0,on=True,dial=4):
    r=bpy.data.objects.new('radio',None); bpy.context.collection.objects.link(r)
    WD=mat('radiowood',(0.42,0.22,0.1),0.35); GOLD=mat('radiogold',(0.85,0.65,0.3),0.25,metal=1)
    box('rbody',(2.6,1.0,1.6),(0,0,0.8),WD,0.3,r)
    box('rbase',(2.7,1.05,0.15),(0,0,0.08),mat('radiobase',(0.2,0.1,0.05),0.4),0.05,r)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.48,depth=0.08,location=(-0.6,-0.5,0.85),rotation=(math.radians(90),0,0))
    g=bpy.context.object; g.data.materials.append(mat('radiocloth',(0.55,0.45,0.3),0.95)); g.parent=r
    bpy.ops.mesh.primitive_torus_add(major_radius=0.5,minor_radius=0.04,location=(-0.6,-0.53,0.85),rotation=(math.radians(90),0,0))
    t=bpy.context.object; t.data.materials.append(GOLD); t.parent=r
    for k in range(5): box('rbar',(0.9,0.03,0.04),(-0.6,-0.55,0.6+k*0.125),GOLD,0,r)
    box('rdialframe',(1.0,0.06,0.55),(0.6,-0.5,1.05),GOLD,0.03,r)
    box('rdial',(0.88,0.05,0.44),(0.6,-0.52,1.05),mat('dialm',(1,0.75,0.4),0.3,emit=(1,0.6,0.2),strength=dial if on else 0.0),0.02,r)
    for i in range(9): box('rtick',(0.015,0.02,0.1 if i%2 else 0.16),(0.24+i*0.09,-0.55,1.18),mat('tick',(0.1,0.06,0.03),0.5),0,r)
    box('rneedle',(0.03,0.02,0.36),(0.47,-0.56,1.05),mat('needle',(0.8,0.05,0.02),0.3),0,r)
    for x in (0.3,0.9):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.14,depth=0.14,location=(x,-0.55,0.42),rotation=(math.radians(90),0,0))
        kb=bpy.context.object; kb.data.materials.append(mat('knob',(0.12,0.08,0.05),0.3)); kb.parent=r
    box('rhandle',(1.2,0.15,0.12),(0,0,1.85),mat('handle',(0.15,0.1,0.06),0.4),0.05,r)
    for x in (-0.55,0.55): box('rhpost',(0.12,0.12,0.3),(x,0,1.7),mat('handle',(0.15,0.1,0.06),0.4),0.03,r)
    box('rant',(0.04,0.04,2.4),(1.1,0.3,2.6),mat('ant',(0.75,0.75,0.78),0.2,metal=1),0,r,(0,math.radians(-22),0))
    if on:
        l=point_light((0.6,-1.4,1.1),12,(1,0.6,0.25),0.3); l.parent=r; l.visible_camera=False
    r.location=loc; r.rotation_euler=(0,0,rotz)
    return r

def carton_open(loc,rotz=0):
    r=bpy.data.objects.new('carton',None); bpy.context.collection.objects.link(r)
    C=mat('cartonc',(0.62,0.46,0.28),0.85)
    box('cfl',(3.0,2.0,0.08),(0,0,0.04),C,0.01,r)
    box('cfr',(3.0,0.08,1.0),(0,-1.0,0.5),C,0.01,r); box('cbk',(3.0,0.08,1.0),(0,1.0,0.5),C,0.01,r)
    box('cl',(0.08,2.0,1.0),(-1.5,0,0.5),C,0.01,r); box('cr',(0.08,2.0,1.0),(1.5,0,0.5),C,0.01,r)
    box('flapf',(3.0,0.9,0.06),(0,-1.35,1.12),C,0.01,r,(math.radians(-55),0,0))
    box('flapb',(3.0,0.9,0.06),(0,1.35,1.12),C,0.01,r,(math.radians(55),0,0))
    box('flapl',(0.9,2.0,0.06),(-1.85,0,1.12),C,0.01,r,(0,math.radians(55),0))
    box('flapr',(0.9,2.0,0.06),(1.85,0,1.12),C,0.01,r,(0,math.radians(-55),0))
    box('ctape',(3.02,0.25,0.02),(0,-1.04,0.95),mat('tape',(0.78,0.68,0.48),0.5),0,r)
    r.location=loc; r.rotation_euler=(0,0,rotz)
    return r

def flashlight(root,energy=1800):
    kids={o.name.split(root.name+'_')[-1]:o for o in bpy.data.objects if o.name.startswith(root.name+'_')}
    arm=kids['armp-1']
    box(root.name+'_flash',(0.35,0.35,0.9),(0,0,-2.15),mat('flashb',(0.1,0.1,0.12),0.3,metal=0.6),0.05,arm)
    box(root.name+'_lens',(0.36,0.36,0.04),(0,0,-2.61),mat('lens',(1,1,0.9),0.1,emit=(1,0.95,0.85),strength=20),0,arm)
    bpy.ops.object.light_add(type='SPOT',location=(0,0,-2.7))
    sp=bpy.context.object; sp.data.energy=energy; sp.data.spot_size=math.radians(42); sp.data.spot_blend=0.6; sp.data.color=(1,0.93,0.8)
    sp.data.shadow_soft_size=0.1; sp.parent=arm; sp.rotation_euler=(0,0,0); sp.visible_camera=False
    return sp
