import bpy, math, random
from mathutils import Vector, Euler

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene
    s.render.engine='CYCLES'
    s.cycles.device='CPU'
    s.cycles.use_denoising=True
    s.cycles.denoiser='OPENIMAGEDENOISE'
    s.view_settings.view_transform='AgX'
    try: s.view_settings.look='AgX - Medium High Contrast'
    except: pass
    return s

_mats={}
def mat(name,col,rough=0.6,emit=None,strength=0,metal=0.0):
    key=(name)
    if key in _mats: return _mats[key]
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1)
    b.inputs['Roughness'].default_value=rough
    b.inputs['Metallic'].default_value=metal
    if emit:
        b.inputs['Emission Color'].default_value=(*emit,1)
        b.inputs['Emission Strength'].default_value=strength
    _mats[key]=m; return m

def box(name,size,loc,material,bevel=0.06,parent=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot)
    o=bpy.context.object; o.name=name
    o.scale=size
    bpy.ops.object.transform_apply(scale=True)
    if bevel>0:
        m=o.modifiers.new('bev','BEVEL'); m.width=bevel; m.segments=4; m.limit_method='ANGLE'
    o.data.materials.append(material)
    bpy.ops.object.shade_smooth() if bevel>0 else None
    try:
        o.data.shade_auto_smooth()  # may not exist
    except Exception: pass
    if parent: 
        o.parent=parent
    return o

def face_mat(tex):
    name='face_'+tex
    if name in _mats: return _mats[name]
    m=bpy.data.materials.new(name); m.use_nodes=True
    nt=m.node_tree; b=nt.nodes['Principled BSDF']
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f'/tmp/vid/tex/{tex}.png')
    nt.links.new(t.outputs['Color'],b.inputs['Base Color'])
    nt.links.new(t.outputs['Alpha'],b.inputs['Alpha'])
    b.inputs['Roughness'].default_value=0.35
    if tex=='zombie':
        nt.links.new(t.outputs['Color'],b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value=2.0
    m.blend_method='HASHED' if hasattr(m,'blend_method') else None
    _mats[name]=m; return m

def character(name,loc,rotz=0,skin=(0.85,0.62,0.45),shirt=(0.2,0.4,0.8),pants=(0.1,0.1,0.15),
              shoes=(0.05,0.05,0.05),hair=(0.15,0.08,0.04),face='hero',scale=1.0,pose='stand',
              hairstyle='short',torn=False):
    root=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(root)
    S=mat(name+'_skin',skin,0.55); SH=mat(name+'_shirt',shirt,0.8); P=mat(name+'_pants',pants,0.85)
    SO=mat(name+'_shoes',shoes,0.5); H=mat(name+'_hair',hair,0.7)
    # legs (pants + shoes)
    parts=[]
    for side in (-1,1):
        leg_pivot=bpy.data.objects.new(f'{name}_legp{side}',None); bpy.context.collection.objects.link(leg_pivot)
        leg_pivot.parent=root; leg_pivot.location=(0.5*side,0,2.0)
        box(f'{name}_leg{side}',(0.96,0.96,1.6),(0,0,-0.8),P,0.05,leg_pivot)
        box(f'{name}_shoe{side}',(1.0,1.08,0.42),(0,-0.04,-1.79),SO,0.08,leg_pivot)
        parts.append(leg_pivot)
    # torso
    box(name+'_torso',(2.0,1.0,2.0),(0,0,3.0),SH,0.08,root)
    box(name+'_belt',(2.02,1.02,0.18),(0,0,2.1),P,0.03,root)
    if torn:
        T=mat(name+'_tear',(0.08,0.12,0.05),0.9)
        box(name+'_tear1',(0.6,0.05,0.5),(0.45,-0.51,3.2),T,0.0,root,(0,0,0))
        box(name+'_tear2',(0.4,0.05,0.35),(-0.55,-0.51,2.6),T,0.0,root,(0,0,0))
        B=mat(name+'_blood',(0.25,0.02,0.02),0.4)
        box(name+'_blood1',(0.35,0.05,0.25),(-0.3,-0.515,3.55),B,0.0,root)
    # arms
    arms=[]
    for side in (-1,1):
        ap=bpy.data.objects.new(f'{name}_armp{side}',None); bpy.context.collection.objects.link(ap)
        ap.parent=root; ap.location=(1.5*side,0,3.85)
        box(f'{name}_sleeve{side}',(0.96,0.96,0.9),(0,0,-0.4),SH,0.06,ap)
        box(f'{name}_arm{side}',(0.92,0.92,1.15),(0,0,-1.42),S,0.06,ap)
        arms.append(ap)
    # head
    head=bpy.data.objects.new(name+'_headp',None); bpy.context.collection.objects.link(head)
    head.parent=root; head.location=(0,0,4.0)
    box(name+'_head',(1.25,1.15,1.15),(0,0,0.62),S,0.22,head)
    # face plane
    bpy.ops.mesh.primitive_plane_add(size=1.05,location=(0,-0.585,0.6),rotation=(math.radians(90),0,0))
    f=bpy.context.object; f.name=name+'_face'; f.data.materials.append(face_mat(face)); f.parent=head
    # hair
    if hairstyle=='short':
        box(name+'_hair',(1.32,1.22,0.38),(0,0.03,1.18),H,0.15,head)
        box(name+'_hairback',(1.32,0.3,0.7),(0,0.5,0.85),H,0.1,head)
        box(name+'_fringe',(1.0,0.25,0.22),(0.12,-0.52,1.02),H,0.08,head)
    elif hairstyle=='ponytail':
        box(name+'_hair',(1.34,1.24,0.4),(0,0.03,1.2),H,0.15,head)
        box(name+'_hairback',(1.34,0.35,1.05),(0,0.48,0.72),H,0.12,head)
        box(name+'_tail',(0.45,0.45,0.9),(0,0.8,0.65),H,0.15,head,(math.radians(-20),0,0))
        box(name+'_fringe',(1.2,0.22,0.25),(0,-0.53,1.04),H,0.08,head)
    elif hairstyle=='messy':
        box(name+'_hair',(1.3,1.2,0.3),(0,0.03,1.15),H,0.12,head)
        for i,(x,y) in enumerate([(-0.35,0.1),(0.3,-0.2),(0.05,0.35),(0.4,0.3)]):
            box(f'{name}_tuft{i}',(0.35,0.35,0.3),(x,y,1.35),H,0.1,head,(0.3*i,0.2,0))
    # pose
    if pose=='zombie':
        for ap in arms: ap.rotation_euler=(math.radians(-80),0,0)
        head.rotation_euler=(math.radians(12),math.radians(8),math.radians(-10))
        parts[0].rotation_euler=(math.radians(18),0,0); parts[1].rotation_euler=(math.radians(-14),0,0)
    elif pose=='walk':
        arms[0].rotation_euler=(math.radians(28),0,0); arms[1].rotation_euler=(math.radians(-28),0,0)
        parts[0].rotation_euler=(math.radians(-22),0,0); parts[1].rotation_euler=(math.radians(22),0,0)
    elif pose=='scared':
        arms[0].rotation_euler=(math.radians(-40),math.radians(-25),0); arms[1].rotation_euler=(math.radians(-40),math.radians(25),0)
    elif pose=='push':
        for ap in arms: ap.rotation_euler=(math.radians(-90),0,0)
    root.location=loc; root.rotation_euler=(0,0,rotz); root.scale=(scale,scale,scale)
    return root

def area_light(loc,rot,size,energy,col):
    bpy.ops.object.light_add(type='AREA',location=loc,rotation=rot)
    l=bpy.context.object; l.data.size=size; l.data.energy=energy; l.data.color=col; return l
def point_light(loc,energy,col,radius=0.3):
    bpy.ops.object.light_add(type='POINT',location=loc)
    l=bpy.context.object; l.data.energy=energy; l.data.color=col; l.data.shadow_soft_size=radius; return l

def extra_pose(root, pose):
    """apply extra poses after creation: finds children by suffix"""
    import math
    kids={o.name.split(root.name+'_')[-1]:o for o in bpy.data.objects if o.name.startswith(root.name+'_')}
    if pose=='sit':
        for k in ('legp-1','legp1'):
            kids[k].rotation_euler=(math.radians(-90),0,0)
        root.location.z-=1.2
    if pose=='knock':
        kids['armp1'].rotation_euler=(math.radians(-150),0,0)
        kids['armp-1'].rotation_euler=(math.radians(-60),0,0)
    if pose=='phone':
        kids['armp1'].rotation_euler=(math.radians(-70),math.radians(18),0)
        kids['armp-1'].rotation_euler=(math.radians(-70),math.radians(-18),0)
        kids['headp'].rotation_euler=(math.radians(25),0,0)
    if pose=='dive':
        root.rotation_euler.x=math.radians(60)
        for k in ('armp-1','armp1'): kids[k].rotation_euler=(math.radians(-170),0,0)
        kids['legp-1'].rotation_euler=(math.radians(25),0,0); kids['legp1'].rotation_euler=(math.radians(-10),0,0)
    return kids

def blood_arm(root, side=1):
    kids={o.name.split(root.name+'_')[-1]:o for o in bpy.data.objects if o.name.startswith(root.name+'_')}
    arm=kids['armp%d'%side]
    B=mat('bloodarm',(0.35,0.0,0.0),0.25)
    box(root.name+'_wound',(0.97,0.97,0.55),(0,0,-1.2),B,0.04,arm)
    box(root.name+'_drip',(0.3,0.96,0.45),(0.2,0,-1.6),B,0.03,arm)
    box(root.name+'_scratch1',(0.08,0.97,0.5),(-0.2,0,-1.0),B,0.0,arm,(0,0.4,0))

def phone_prop(root):
    kids={o.name.split(root.name+'_')[-1]:o for o in bpy.data.objects if o.name.startswith(root.name+'_')}
    arm=kids['armp1']
    ph=box(root.name+'_phone',(0.75,1.25,0.12),(-0.5,0,-2.1),mat('phonecase',(0.05,0.05,0.06),0.3),0.05,arm)
    scr=box(root.name+'_screen',(0.62,1.08,0.02),(-0.5,0,-2.17),mat('phonescreen',(0.6,0.8,1),0.1,emit=(0.6,0.8,1),strength=8),0.0,arm)
    return ph
