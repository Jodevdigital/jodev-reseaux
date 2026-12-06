import bpy, math, random
from lib import *
def build_street(hide_house=True):
    s=reset()
    random.seed(3)
    # ---------- world ----------
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    w.node_tree.nodes['Background'].inputs['Color'].default_value=(0.02,0.03,0.07,1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value=0.6
    # ---------- ground ----------
    def paving(name,col1,col2,mortar,scale,loc,size):
        bpy.ops.mesh.primitive_plane_add(size=1,location=loc); o=bpy.context.object; o.scale=(size[0],size[1],1)
        bpy.ops.object.transform_apply(scale=True)
        m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
        tc=nt.nodes.new('ShaderNodeTexCoord'); br=nt.nodes.new('ShaderNodeTexBrick')
        br.inputs['Color1'].default_value=(*col1,1); br.inputs['Color2'].default_value=(*col2,1)
        br.inputs['Mortar'].default_value=(*mortar,1); br.inputs['Scale'].default_value=scale
        br.inputs['Mortar Size'].default_value=0.03; br.inputs['Brick Width'].default_value=0.5; br.inputs['Row Height'].default_value=0.25
        br.offset=0.5
        nt.links.new(tc.outputs['Object'],br.inputs['Vector']); nt.links.new(br.outputs['Color'],b.inputs['Base Color'])
        bump=nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=0.4
        nt.links.new(br.outputs['Fac'],bump.inputs['Height']); nt.links.new(bump.outputs['Normal'],b.inputs['Normal'])
        b.inputs['Roughness'].default_value=0.8
        o.data.materials.append(m); return o
    # road (asphalt)
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-6,0)); r=bpy.context.object; r.scale=(80,16,1)
    am=bpy.data.materials.new('asphalt'); am.use_nodes=True; nt=am.node_tree; b=nt.nodes['Principled BSDF']
    nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=60
    cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(0.035,0.037,0.042,1); cr.color_ramp.elements[1].color=(0.08,0.08,0.09,1)
    nt.links.new(nz.outputs['Fac'],cr.inputs['Fac']); nt.links.new(cr.outputs['Color'],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=0.55
    r.data.materials.append(am)
    # road markings
    W=mat('paint',(0.75,0.72,0.6),0.6)
    for x in range(-30,31,6): box('mark',(3,0.35,0.02),(x,-6,0.01),W,0)
    # sidewalk paving (raised)
    side=paving('pav',(0.42,0.41,0.4),(0.34,0.33,0.33),(0.18,0.18,0.18),2.2,(0,7,0.3),(80,14))
    box('curb',(80,0.6,0.32),(0,1.7,0.16),mat('curb',(0.5,0.5,0.5),0.7),0.04)
    side.location.z=0.31
    # ---------- house ----------
    WALL=mat('wall',(0.62,0.5,0.4),0.85); TRIM=mat('trim',(0.9,0.88,0.84),0.6)
    DOOR=mat('door',(0.32,0.14,0.07),0.45); ROOF=mat('roof',(0.18,0.1,0.09),0.7)
    GLASS=mat('glass',(1,0.6,0.3),0.2,emit=(1,0.55,0.22),strength=2.5)
    hx=0
    box('wall',(26,1,14),(hx,11,7.3),WALL,0.05)
    box('door',(3.2,0.4,6),(hx,10.45,3.3),DOOR,0.06)
    box('doorframe',(4,0.3,6.6),(hx,10.55,3.6),TRIM,0.05)
    box('knob',(0.3,0.3,0.3),(hx+1.1,10.2,3.3),mat('gold',(0.9,0.7,0.3),0.25,metal=1),0.1)
    box('step',(6,2,0.4),(hx,9.6,0.5),mat('stone',(0.45,0.44,0.43),0.8),0.05)
    for wx in (-7.5,7.5):
        box('winframe',(5,0.4,4.2),(wx,10.5,5.3),TRIM,0.05)
        box('win',(4.2,0.3,3.4),(wx,10.4,5.3),GLASS,0.0)
        box('shutterL',(1.1,0.25,4.2),(wx-3.1,10.45,5.3),mat('shut',(0.12,0.22,0.18),0.6),0.04)
        box('shutterR',(1.1,0.25,4.2),(wx+3.1,10.45,5.3),mat('shut',(0.12,0.22,0.18),0.6),0.04)
    box('roofedge',(28,3,1),(hx,10.2,14.6),ROOF,0.1)
    # neighbouring hedge / fence
    HED=mat('hedge',(0.06,0.16,0.06),0.9)
    for x in (-18,18): box('hedge',(9,2,2.4),(x,9,1.5),HED,0.3)
    # porch lamp
    pl=point_light((hx,9.6,7.2),220,(1,0.65,0.35),0.4); pl.visible_camera=False
    box('lampbox',(0.6,0.6,0.8),(hx,10.2,7.2),mat('lampg',(1,0.8,0.5),0.3,emit=(1,0.7,0.4),strength=15),0.05)
    # window light spill
    for wx in (-7.5,7.5): point_light((wx,9,5.3),250,(1,0.6,0.3),1.5)
    # street lamp
    POLE=mat('pole',(0.08,0.08,0.09),0.4,metal=0.8)
    box('pole',(0.35,0.35,12),(13,3,6.3),POLE,0.05)
    box('arm',(3,0.3,0.3),(11.8,3,12.2),POLE,0.05)
    box('bulb',(1.2,0.8,0.4),(10.6,3,11.9),mat('bulbm',(1,0.9,0.6),0.2,emit=(1,0.75,0.45),strength=25),0.1)
    bpy.ops.object.light_add(type='SPOT',location=(10.6,3,11.6),rotation=(0,0,0)); sp=bpy.context.object
    sp.data.energy=9000; sp.data.color=(1,0.7,0.42); sp.data.spot_size=math.radians(95); sp.data.shadow_soft_size=0.6
    # car parked
    CAR=mat('car',(0.5,0.05,0.05),0.3)
    box('carbody',(9,4,2),(-14,-1.5,1.4),CAR,0.4); box('cartop',(5,3.6,1.6),(-14.5,-1.5,3),CAR,0.4)
    box('carglass',(5.05,3.65,1.0),(-14.5,-1.5,3.1),mat('cglass',(0.02,0.03,0.05),0.05),0.3)
    for cx in (-17,-11):
        for cy in (-3.4,0.4): box('wheel',(1.6,0.6,1.6),(cx,cy,0.8),mat('tire',(0.02,0.02,0.02),0.8),0.3)
    # trash bins
    for i,x in enumerate((6,7.4)): box(f'bin{i}',(1.2,1.2,1.8),(x,8.2,1.25),mat('bin',(0.1,0.25,0.12),0.6),0.12)
    # moonlight
    bpy.ops.object.light_add(type='SUN',rotation=(math.radians(50),math.radians(-20),math.radians(-30)))
    sun=bpy.context.object; sun.data.energy=2.0; sun.data.color=(0.55,0.65,1.0); sun.data.angle=math.radians(3)
    for x,c in ((-28,(1,0.05,0.05)),(-24,(0.1,0.25,1))):
        point_light((x,-9,3),6000,c,1.0)
    box('fog',(90,40,14),(0,-4,7),bpy.data.materials.new('fogm'),0)
    fm=bpy.data.materials['fogm']; fm.use_nodes=True; nt=fm.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF']); pv=nt.nodes.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value=0.012
    pv.inputs['Color'].default_value=(0.6,0.7,0.9,1)
    nt.links.new(pv.outputs[0],nt.nodes['Material Output'].inputs['Volume'])
    
    # ---------- opposite side ----------
    OPP=[(0.55,0.42,0.36),(0.45,0.5,0.55),(0.6,0.55,0.45),(0.4,0.35,0.42)]
    paving('pav2',(0.4,0.39,0.38),(0.32,0.31,0.31),(0.17,0.17,0.17),2.2,(0,-19,0.31),(80,10))
    box('curb2',(80,0.6,0.32),(0,-14,0.16),mat('curb',(0.5,0.5,0.5),0.7),0.04)
    for i,x in enumerate(range(-36,37,14)):
        c=OPP[i%4]
        box(f'oh{i}',(12,8,9),(x,-28,4.8),mat(f'oh{i}',c,0.85),0.05)
        box(f'ohr{i}',(13,9,1),(x,-28,9.6),ROOF,0.1)
        box(f'ohd{i}',(2.2,0.3,4),(x,-23.9,2.3),DOOR,0.04)
        for wx in (-3.5,3.5):
            lit = random.random()<0.4
            box(f'ohw{i}{wx}',(2.4,0.3,2.2),(x+wx,-23.9,5.6),mat('owl' if lit else 'owd',(1,0.6,0.3) if lit else (0.03,0.04,0.06),0.1,emit=(1,0.55,0.25) if lit else None,strength=2 if lit else 0),0.02)
    # blocky trees
    TRUNK=mat('trunk',(0.2,0.12,0.06),0.9); LEAF=mat('leaf',(0.08,0.22,0.08),0.9); LEAF2=mat('leaf2',(0.12,0.28,0.1),0.9)
    for x,y in ((-22,-17),(9,-17),(24,-17),(-30,6)):
        box('trunk',(0.9,0.9,4),(x,y,2.3),TRUNK,0.05)
        box('crown',(4.5,4.5,3.5),(x,y,5.6),LEAF,0.4); box('crown2',(3,3,2.5),(x+0.5,y-0.4,7.6),LEAF2,0.4)
    # burning crashed car on the road
    CAR2=mat('car2',(0.05,0.05,0.06),0.6)
    box('car2b',(8.5,4,2),(9,-9.5,1.3),CAR2,0.4,rot=(0,0,0.5)); box('car2t',(4.5,3.6,1.5),(8.6,-9.7,2.8),CAR2,0.4,rot=(0,0,0.5))
    FIRE=mat('fire',(1,0.15,0.0),0.5,emit=(1,0.12,0.0),strength=2.2)
    FIRE2=mat('fire2',(1,0.45,0.02),0.5,emit=(1,0.38,0.02),strength=3.2)
    for k in range(9):
        h=1.4+random.random()*1.6
        box('flame',(0.9,0.9,h),(7.3+random.random()*3.2,-10.3+random.random()*1.8,3.4+h/2-0.3),FIRE,0.3,rot=(random.random()*0.4,random.random()*0.4,random.random()))
    for k in range(5):
        h=0.8+random.random()*0.8
        box('flamec',(0.5,0.5,h),(7.8+random.random()*2.4,-10+random.random()*1.2,3.5+h/2),FIRE2,0.2,rot=(random.random()*0.3,random.random()*0.3,random.random()))
    point_light((8.8,-9.6,5),5000,(1,0.45,0.12),1.5)
    # debris & papers
    PAPER=mat('paper',(0.85,0.85,0.8),0.8)
    for k in range(30):
        box('paper',(0.6,0.45,0.02),(random.uniform(-15,15),random.uniform(-13,6),0.33 if random.random()<0.5 else 0.02),PAPER,0,rot=(0,0,random.random()*3))
    for k in range(8):
        box('brick',(0.7,0.35,0.3),(random.uniform(-12,12),random.uniform(-12,4),0.17),mat('brk',(0.5,0.2,0.12),0.8),0.05,rot=(0,0,random.random()*3))
    # porch wood floor under camera
    WOOD=mat('wood',(0.35,0.2,0.1),0.6)
    for k in range(10): box('plank',(16,0.9,0.15),(0,10.5+k*0.95,0.72),WOOD,0.03)
    
    HOUSE=('wall','door','doorframe','knob','winframe','win','shutterL','shutterR','roofedge','lampbox')
    for o in bpy.data.objects:
        if o.type=='LIGHT': o.visible_camera=False
        if hide_house and o.name.split('.')[0] in HOUSE: o.visible_camera=False
    return s
