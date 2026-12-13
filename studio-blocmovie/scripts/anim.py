import bpy, math, random
def pivots(root):
    return {o.name.split(root.name+'_')[-1]:o for o in bpy.data.objects if o.name.startswith(root.name+'_')}
def key(o,f,loc=False):
    o.keyframe_insert('rotation_euler',frame=f)
    if loc: o.keyframe_insert('location',frame=f)
def walk(root,N,fps,kind='zombie',speed=0.7,period=1.1,phase=None):
    k=pivots(root); rz=root.rotation_euler.z
    dx,dy=math.sin(rz),-math.cos(rz)
    L0=root.location.copy(); ph0=random.random()*6.28 if phase is None else phase
    lp=[k.get('legp-1'),k.get('legp1')]; ap=[k.get('armp-1'),k.get('armp1')]; hd=k.get('headp')
    base_arm=[a.rotation_euler.copy() for a in ap if a]; base_hd=hd.rotation_euler.copy() if hd else None
    for f in range(0,N+1):
        t=f/fps; s=math.sin(2*math.pi*t/period+ph0)
        A=22 if kind=='zombie' else 35
        if lp[0]: lp[0].rotation_euler=(math.radians(A*s),0,0); key(lp[0],f)
        if lp[1]: lp[1].rotation_euler=(math.radians(-A*s),0,0); key(lp[1],f)
        if kind=='zombie':
            for i,a in enumerate(ap):
                if a: a.rotation_euler=(math.radians(-82+7*math.sin(2*math.pi*t/period*0.5+ph0+i)),0,math.radians(4*s)); key(a,f)
            if hd: hd.rotation_euler=(math.radians(14+5*math.sin(2*math.pi*t/1.7+ph0)),math.radians(10*s),math.radians(-10+6*math.sin(2*math.pi*t/2.3))); key(hd,f)
            root.rotation_euler=(0,math.radians(5*s),rz)
        else:
            for i,a in enumerate(ap):
                if a: a.rotation_euler=(math.radians((-A if i==0 else A)*s),0,0); key(a,f)
        d=speed*t
        root.location=(L0.x+dx*d,L0.y+dy*d,L0.z+abs(s)*0.06*root.scale.x)
        key(root,f,loc=True)
def idle(root,N,fps,amp=1.0,tremble=False):
    k=pivots(root); hd=k.get('headp'); ap=[k.get('armp-1'),k.get('armp1')]
    b=[a.rotation_euler.copy() for a in ap]; bh=hd.rotation_euler.copy() if hd else None
    ph=random.random()*6
    for f in range(0,N+1):
        t=f/fps
        tr=(random.uniform(-1,1)*1.5 if tremble else 0)
        if hd: hd.rotation_euler=(bh.x+math.radians(3*amp*math.sin(t*1.3+ph)+tr),bh.y,bh.z+math.radians(6*amp*math.sin(t*0.7+ph))); key(hd,f)
        for i,a in enumerate(ap):
            a.rotation_euler=(b[i].x+math.radians(3*amp*math.sin(t*1.6+ph+i)+tr),b[i].y,b[i].z); key(a,f)
def move(root,N,fps,delta,rot=None,ease=True):
    L0=root.location.copy(); R0=root.rotation_euler.copy()
    for f in range(0,N+1):
        p=f/N; p=p*p*(3-2*p) if ease else p
        root.location=(L0.x+delta[0]*p,L0.y+delta[1]*p,L0.z+delta[2]*p)
        if rot: root.rotation_euler=(R0.x+rot[0]*p,R0.y+rot[1]*p,R0.z+rot[2]*p)
        key(root,f,loc=True)
