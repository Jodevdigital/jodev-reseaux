import bpy, math, random
from lib import *
def build_interior(door_open=False, morning=False):
    s=reset(); random.seed(5)
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    w.node_tree.nodes['Background'].inputs['Color'].default_value=(0.01,0.012,0.02,1)
    # floor planks
    for k in range(-10,11):
        c=random.choice([(0.36,0.21,0.11),(0.33,0.19,0.1),(0.39,0.23,0.12)])
        box('plank',(1.0,24,0.2),(k*1.02,0,-0.1),mat(f'pl{k%3}',c,0.55),0.03)
    WALL=mat('iwall',(0.72,0.66,0.55),0.85); BASE=mat('base',(0.95,0.94,0.9),0.5)
    # front wall with door opening (y=-8)
    box('fw_l',(8.4,0.6,12),(-5.8,-8,6),WALL,0.02); box('fw_r',(8.4,0.6,12),(5.8,-8,6),WALL,0.02)
    box('fw_top',(3.2,0.6,5.6),(0,-8,9.2),WALL,0.02)
    for x in (-10,10): box('sidewall',(0.6,24,12),(x,0,6),WALL,0.02)
    box('skirting',(20,0.2,0.5),(0,-7.6,0.25),BASE,0.02)
    # door frame + door
    TRIM=mat('trim',(0.93,0.91,0.86),0.5); DOOR=mat('door',(0.32,0.14,0.07),0.45)
    box('frameL',(0.4,0.8,6.6),(-1.8,-7.9,3.3),TRIM,0.04); box('frameR',(0.4,0.8,6.6),(1.8,-7.9,3.3),TRIM,0.04)
    box('frameT',(4,0.8,0.4),(0,-7.9,6.5),TRIM,0.04)
    if door_open:
        d=box('door',(3.2,0.35,6.3),(-1.6+0.2,-6.3,3.15),DOOR,0.05,rot=(0,0,math.radians(-80)))
        # outside: dark blue night, fog glow
        box('outside',(30,1,20),(0,-14,8),mat('outside',(0.02,0.04,0.1),1,emit=(0.05,0.09,0.2),strength=1.5),0)
        point_light((0,-11,4),2500,(0.4,0.55,1.0),2)
    else:
        box('door',(3.2,0.35,6.3),(0,-7.85,3.15),DOOR,0.05)
        for z in (1.6,4.6): box('panel',(2.2,0.1,2.2),(0,-7.63,z),mat('doorpanel',(0.27,0.11,0.05),0.5),0.05)
    box('knob',(0.3,0.3,0.3),(1.1,-7.55,3.1),mat('gold',(0.9,0.7,0.3),0.25,metal=1),0.1)
    box('lock',(0.25,0.25,0.25),(1.1,-7.55,3.9),mat('gold',(0.9,0.7,0.3),0.25,metal=1),0.1)
    # window with closed shutters (light slits)
    box('winframe',(4.6,0.7,4.4),(6,-7.85,5.5),TRIM,0.04)
    for k in range(7):
        box('slat',(4,0.2,0.45),(6,-7.6,3.7+k*0.58),mat('slat',(0.85,0.83,0.78),0.6),0.02)
        if morning: box('slit',(3.8,0.05,0.08),(6,-7.65,3.98+k*0.58),mat('slitm',(0.7,0.85,1),0.1,emit=(0.6,0.75,1),strength=6),0)
    # furniture
    SOFA=mat('sofa',(0.45,0.12,0.1),0.85)
    sofa=bpy.data.objects.new('sofa',None); bpy.context.collection.objects.link(sofa)
    box('sofa_base',(6,2.6,1.4),(0,0,0.9),SOFA,0.25,sofa); box('sofa_back',(6,0.8,2.2),(0,1.0,2.2),SOFA,0.3,sofa)
    box('sofa_armL',(0.8,2.6,1.6),(-3.1,0,1.7),SOFA,0.3,sofa); box('sofa_armR',(0.8,2.6,1.6),(3.1,0,1.7),SOFA,0.3,sofa)
    for x in (-1.4,1.4): box('cushion',(2.6,2.0,0.5),(x,-0.15,1.8),mat('cush',(0.55,0.16,0.13),0.85),0.2,sofa)
    box('rug',(10,7,0.06),(0,1,0.03),mat('rug',(0.18,0.25,0.35),0.95),0.02)
    box('table',(3,1.8,0.25),(-6,3,1.6),mat('tablewood',(0.25,0.15,0.08),0.4),0.05)
    for x,y in ((-7.2,2.3),(-4.8,2.3),(-7.2,3.7),(-4.8,3.7)): box('tleg',(0.2,0.2,1.5),(x,y,0.75),mat('tablewood',(0.25,0.15,0.08),0.4),0.02)
    box('lampbase',(0.6,0.6,4),(8,2,2),mat('metal',(0.1,0.1,0.1),0.3,metal=1),0.05)
    box('lampshade',(1.6,1.6,1.3),(8,2,4.5),mat('shade',(1,0.85,0.6),0.6,emit=(1,0.7,0.4),strength=4),0.2)
    point_light((8,2,4.2),600,(1,0.68,0.38),0.8).visible_camera=False
    box('frame',(2.4,0.1,1.8),(-6,-7.6,6.5),mat('pframe',(0.15,0.1,0.05),0.5),0.03)
    box('pict',(2.0,0.05,1.4),(-6,-7.55,6.5),mat('pict',(0.25,0.45,0.6),0.6),0)
    box('plant_pot',(1,1,1.2),(-8.5,-6.5,0.6),mat('pot',(0.6,0.3,0.2),0.6),0.1)
    box('plant',(1.6,1.6,1.8),(-8.5,-6.5,2.1),mat('plantl',(0.1,0.3,0.1),0.9),0.4)
    # ambient
    bpy.ops.object.light_add(type='AREA',location=(0,6,11),rotation=(math.radians(30),0,0)); a=bpy.context.object
    a.data.size=10; a.data.energy=1500 if not morning else 700; a.data.color=(1,0.85,0.7) if not morning else (0.6,0.7,1)
    a.visible_camera=False
    return s, sofa
