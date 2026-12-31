# -*- coding: utf-8 -*-
# 在带骨架的 blend 上写入 7 个 Action 动画片段（Idle/Walk/Wave/Fan/Bow/Hop/Spin）
# -*- coding: utf-8 -*-
import bpy, os, math
from mathutils import Vector, Quaternion
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.abspath(os.path.join(HERE,"..","..",".."))
OUT=os.path.join(ROOT,"assets","qwen-chibi-hunyuan","qwen_chibi_rigged.blend")
bpy.ops.wm.open_mainfile(filepath=OUT)
arm=bpy.data.objects["QwenChibiRig"]; mesh=bpy.data.objects["QwenChibiMesh"]
sc=bpy.context.scene; sc.render.fps=24; sc.frame_start=0
for pb in arm.pose.bones: pb.rotation_mode='QUATERNION'
restq={b.name:b.matrix_local.to_quaternion() for b in arm.data.bones}
X=(1,0,0); Y=(0,1,0); Z=(0,0,1)
def ease(u):
    u=max(0.0,min(1.0,u)); return u*u*(3-2*u)
def win(t,a,b,c,d):
    if t<=a or t>=d: return 0.0
    if t<b: return ease((t-a)/(b-a))
    if t<=c: return 1.0
    return 1.0-ease((t-c)/(d-c))
def clear_pose():
    for pb in arm.pose.bones:
        pb.rotation_quaternion=(1,0,0,0); pb.location=(0,0,0); pb.scale=(1,1,1)
def pose(spec, loc=None):
    clear_pose()
    for name,rots in spec.items():
        if abs(sum(rots.values()))<1e-9 if isinstance(rots,dict) else False: pass
        q=Quaternion()
        for axis,ang in rots:
            if abs(ang)>1e-7:
                q = Quaternion(axis,ang) @ q
        pb=arm.pose.bones[name]
        pb.rotation_quaternion = restq[name].inverted() @ q @ restq[name]
    if loc:
        for name,vec in loc.items():
            pb=arm.pose.bones[name]
            pb.location = restq[name].inverted() @ Vector(vec)
# -------- poses --------
def idle(t):
    s=math.sin(2*math.pi*t); b=math.sin(4*math.pi*t)
    return {
        "Hips":[((0,0,1),0.035*s),((1,0,0),0.010*b)],
        "Spine":[((0,0,1),-0.015*s),((1,0,0),0.010*b)],
        "Chest":[((0,0,1),-0.020*s),((1,0,0),0.020*b)],
        "Head":[((0,1,0),0.045*s),((1,0,0),0.015*b)],
        "UpperArm.L":[((0,1,0),-0.03-0.025*s)],
        "UpperArm.R":[((0,1,0),0.025+0.020*s)],
        "Forearm.L":[((0,1,0),-0.025*s)],
        "Forearm.R":[((0,1,0),0.02*s)],
        "HairBack.01":[((1,0,0),0.040*math.sin(2*math.pi*t-0.45)),((0,1,0),0.030*s)],
        "HairBack.02":[((1,0,0),0.070*math.sin(2*math.pi*t-0.9)),((0,1,0),0.050*s)],
        "HairSide.L":[((0,1,0),0.045*math.sin(2*math.pi*t-0.6)),((1,0,0),0.018*s)],
        "HairSide.R":[((0,1,0),0.045*math.sin(2*math.pi*t-0.6)),((1,0,0),0.018*s)],
        "Braid.01":[((1,0,0),0.05*math.sin(2*math.pi*t-0.5)),((0,1,0),0.03*s)],
        "Braid.02":[((1,0,0),0.08*math.sin(2*math.pi*t-0.85)),((0,1,0),0.04*s)],
        "SkirtFront.L":[((1,0,0),0.045*math.sin(2*math.pi*t-0.3))],
        "SkirtFront.R":[((1,0,0),0.045*math.sin(2*math.pi*t-0.3))],
        "SkirtBack.L":[((1,0,0),-0.030*math.sin(2*math.pi*t-0.3))],
        "SkirtBack.R":[((1,0,0),-0.030*math.sin(2*math.pi*t-0.3))],
    }, {"Root":(0,0,0.004*b)}

def walk(t):
    p=2*math.pi*t
    return {
        "Hips":[((0,0,1),0.055*math.sin(p)),((1,0,0),0.020*math.sin(2*p))],
        "Chest":[((0,0,1),-0.045*math.sin(p)),((1,0,0),-0.012*math.sin(2*p))],
        "Head":[((0,1,0),0.030*math.sin(p)),((0,0,1),0.030*math.sin(p))],
        "Leg.L":[((1,0,0),-0.050*math.sin(p))],
        "Leg.R":[((1,0,0),0.050*math.sin(p))],
        "SkirtFront.L":[((1,0,0),-0.060*math.sin(p))],
        "SkirtFront.R":[((1,0,0),0.060*math.sin(p))],
        "SkirtBack.L":[((1,0,0),0.055*math.sin(p))],
        "SkirtBack.R":[((1,0,0),-0.055*math.sin(p))],
        "HairBack.01":[((1,0,0),0.050*math.sin(p-0.6)),((0,1,0),0.02*math.sin(p))],
        "HairBack.02":[((1,0,0),0.090*math.sin(p-1.0)),((0,1,0),0.03*math.sin(p))],
        "HairSide.L":[((1,0,0),0.055*math.sin(p-0.5)),((0,1,0),0.035*math.sin(p-0.5))],
        "HairSide.R":[((1,0,0),-0.045*math.sin(p-0.5)),((0,1,0),0.035*math.sin(p-0.5))],
        "Braid.01":[((1,0,0),0.070*math.sin(p-0.4))],
        "Braid.02":[((1,0,0),0.110*math.sin(p-0.75))],
        "UpperArm.L":[((1,0,0),0.10*math.sin(p))],
        "UpperArm.R":[((1,0,0),-0.050*math.sin(p))],
        "Forearm.L":[((1,0,0),0.05*math.sin(p))],
    }, {"Root":(0,0,-0.006*math.cos(2*p)+0.004)}

def wave(t):
    w=win(t,0.05,0.22,0.78,0.95)
    osc=math.sin(2*math.pi*2.25*(t-0.18))*w
    return {
        "UpperArm.L":[((0,1,0),-0.42*w),((0,0,1),0.06*w)],
        "Forearm.L":[((0,1,0),-0.85*w-0.08*osc),((0,0,1),0.06*w)],
        "Hand.L":[((0,1,0),-0.20*w),((0,0,1),0.36*osc)],
        "Head":[((0,1,0),0.11*w),((1,0,0),-0.03*w)],
        "Chest":[((0,1,0),-0.04*w),((0,0,1),0.03*w)],
        "Hips":[((0,0,1),-0.025*w)],
        "HairBack.01":[((1,0,0),0.04*osc),((0,1,0),0.03*w)],
        "HairBack.02":[((1,0,0),0.07*osc),((0,1,0),0.05*w)],
        "HairSide.L":[((0,1,0),0.05*w+0.04*osc)],
        "HairSide.R":[((0,1,0),0.05*w)],
        "Braid.01":[((1,0,0),0.04*osc)],
        "Braid.02":[((1,0,0),0.06*osc)],
        "SkirtFront.L":[((1,0,0),0.03*w)],
        "SkirtFront.R":[((1,0,0),0.03*w)],
    }, None

def fan(t):
    w=win(t,0.05,0.25,0.75,0.95)
    osc=math.sin(2*math.pi*2.0*(t-0.22))*w
    return {
        "UpperArm.R":[((0,1,0),0.48*w+0.06*osc),((1,0,0),-0.06*w)],
        "Forearm.R":[((0,1,0),0.30*w+0.04*osc)],
        "Hand.R":[((0,1,0),0.10*w+0.10*osc),((0,0,1),0.08*w)],
        "Head":[((0,1,0),-0.08*w),((0,0,1),-0.035*w)],
        "Chest":[((0,1,0),0.03*w),((0,0,1),0.025*w)],
        "Hips":[((0,0,1),0.02*w)],
        "HairBack.01":[((1,0,0),0.03*osc),((0,1,0),0.025*w)],
        "HairBack.02":[((1,0,0),0.06*osc),((0,1,0),0.04*w)],
        "HairSide.L":[((0,1,0),0.035*w)],
        "HairSide.R":[((0,1,0),0.035*w+0.03*osc)],
        "Braid.01":[((1,0,0),0.04*osc)],
        "Braid.02":[((1,0,0),0.07*osc)],
        "SkirtFront.L":[((1,0,0),0.025*w)],
        "SkirtBack.R":[((1,0,0),0.025*w)],
    }, None

def bow(t):
    w=win(t,0.05,0.30,0.62,0.95)
    return {
        "Hips":[((1,0,0),0.025*w)],
        "Spine":[((1,0,0),0.20*w)],
        "Chest":[((1,0,0),0.15*w)],
        "Neck":[((1,0,0),0.09*w)],
        "Head":[((1,0,0),0.11*w)],
        "HairBack.01":[((1,0,0),-0.10*w)],
        "HairBack.02":[((1,0,0),-0.12*w)],
        "HairSide.L":[((1,0,0),-0.04*w)],
        "HairSide.R":[((1,0,0),-0.04*w)],
        "SkirtFront.L":[((1,0,0),-0.025*w)],
        "SkirtFront.R":[((1,0,0),-0.025*w)],
        "UpperArm.L":[((0,1,0),-0.05*w)],
        "UpperArm.R":[((0,1,0),0.04*w)],
    }, {"Root":(0,0,-0.006*w)}

def hop(t):
    if t<0.18:
        z=-0.032*ease(t/0.18)
    elif t<=0.75:
        u=(t-0.18)/0.57
        z=0.13*math.sin(math.pi*u)-0.032*(1-u)
    else:
        z=-0.026*math.sin(math.pi*(t-0.75)/0.25)
    env=math.sin(math.pi*min(1.0,t/0.75)) if t<0.75 else 0.0
    return {
        "UpperArm.L":[((0,1,0),-0.55*env)],
        "UpperArm.R":[((0,1,0),0.35*env)],
        "Forearm.L":[((0,1,0),-0.25*env)],
        "Head":[((1,0,0),-0.05*env)],
        "HairBack.01":[((1,0,0),-0.10*math.sin(math.pi*t))],
        "HairBack.02":[((1,0,0),-0.16*math.sin(math.pi*t))],
        "HairSide.L":[((0,1,0),0.10*math.sin(math.pi*t))],
        "HairSide.R":[((0,1,0),0.10*math.sin(math.pi*t))],
        "SkirtFront.L":[((1,0,0),0.08*math.sin(math.pi*t))],
        "SkirtFront.R":[((1,0,0),0.08*math.sin(math.pi*t))],
        "SkirtBack.L":[((1,0,0),-0.06*math.sin(math.pi*t))],
        "SkirtBack.R":[((1,0,0),-0.06*math.sin(math.pi*t))],
        "Braid.01":[((1,0,0),-0.05*math.sin(math.pi*t))],
        "Braid.02":[((1,0,0),-0.09*math.sin(math.pi*t))],
    }, {"Root":(0,0,z)}

def spin(t):
    e=ease(t)
    env=math.sin(math.pi*t)
    return {
        "UpperArm.L":[((0,1,0),-0.30*env)],
        "UpperArm.R":[((0,1,0),0.25*env)],
        "Head":[((0,1,0),0.04*env)],
        "HairBack.01":[((1,0,0),0.10*env)],
        "HairBack.02":[((1,0,0),0.16*env),((0,1,0),0.05*env)],
        "HairSide.L":[((0,1,0),0.16*env)],
        "HairSide.R":[((0,1,0),0.16*env)],
        "SkirtFront.L":[((1,0,0),0.09*env)],
        "SkirtFront.R":[((1,0,0),0.09*env)],
        "SkirtBack.L":[((1,0,0),-0.07*env)],
        "SkirtBack.R":[((1,0,0),-0.07*env)],
        "Braid.01":[((1,0,0),0.06*env)],
        "Braid.02":[((1,0,0),0.10*env)],
    }, {"Root":(0,0,0.035*env)}

# build actions
if arm.animation_data is None: arm.animation_data_create()
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
CLIPS=[("Idle",96,idle,True),("Walk",32,walk,True),("Wave",56,wave,False),("Fan",64,fan,False),("Bow",56,bow,False),("Hop",30,hop,False),("Spin",36,spin,False)]
actions={}
for name,n,fn,loop in CLIPS:
    act=bpy.data.actions.new(name); act.use_fake_user=True
    arm.animation_data.action=act
    try:
        slot=act.slots.new(id_type='OBJECT', name=arm.name) if len(act.slots)==0 else act.slots[0]
        arm.animation_data.action_slot=slot
    except Exception as e:
        print("SLOT_NOTE",name,repr(e))
    for f in range(0,n+1):
        t=f/n
        spec,loc=fn(t)
        if name=="Spin":
            # Root spin around world Z plus loc
            q=Quaternion(Z,2*math.pi*ease(t))
            pb=arm.pose.bones["Root"]
            # apply other channels via pose, then root rotation
            pose(spec,loc)
            pb.rotation_quaternion = restq["Root"].inverted() @ q @ restq["Root"]
        else:
            pose(spec,loc)
        for pb in arm.pose.bones:
            pb.keyframe_insert("rotation_quaternion", frame=f)
            if pb.name=="Root": pb.keyframe_insert("location", frame=f)
    actions[name]=act
    print("ACTION",name,"frames",n,"range",tuple(act.frame_range),"slots",len(act.slots),"fcurves",len(act.fcurves) if hasattr(act,"fcurves") else "n/a")
arm.animation_data.action=None
bpy.context.scene.frame_end=96
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print("SAVED qwen_chibi_rigged.blend", len(bpy.data.actions))
