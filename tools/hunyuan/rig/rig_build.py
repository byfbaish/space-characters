# -*- coding: utf-8 -*-
# 从底板 blend + rig_spec.json + weights.json 生成带骨架和顶点组的 qwen_chibi_rigged.blend
# -*- coding: utf-8 -*-
import bpy, json, os, math
from mathutils import Vector, Quaternion
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.abspath(os.path.join(HERE,"..","..",".."))
ASSET=os.path.join(ROOT,"assets","qwen-chibi-hunyuan")
bpy.ops.wm.open_mainfile(filepath=os.path.join(ASSET,"qwen_chibi_hunyuan.blend"))
mesh_obj=[o for o in bpy.data.objects if o.type=="MESH"][0]; mesh_obj.name="QwenChibiMesh"; me=mesh_obj.data
spec=json.load(open(os.path.join(HERE,"rig_spec.json")))["bones"]
weights=json.load(open(os.path.join(HERE,"weights.json")))
# armature
arm_data=bpy.data.armatures.new("QwenChibiArmature")
arm_obj=bpy.data.objects.new("QwenChibiRig", arm_data)
bpy.context.scene.collection.objects.link(arm_obj)
bpy.context.view_layer.objects.active=arm_obj; arm_obj.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
ebs={}
for b in spec:
    eb=arm_data.edit_bones.new(b["name"]); eb.head=Vector(b["head"]); eb.tail=Vector(b["tail"]); eb.roll=0.0
    ebs[b["name"]]=eb
for b in spec:
    if b["parent"]:
        ebs[b["name"]].parent=ebs[b["parent"]]; ebs[b["name"]].use_connect=b["connect"]
bpy.ops.object.mode_set(mode='OBJECT')
# vertex groups from quantized buckets
groups={}
for b in spec:
    groups[b["name"]]=mesh_obj.vertex_groups.new(name=b["name"])
buckets={}
for i,items in enumerate(weights):
    for bn,w in items:
        if w<0.008: continue
        q=max(1,min(100,int(round(w*100))))
        buckets.setdefault((bn,q),[]).append(i)
for (bn,q),idxs in buckets.items():
    groups[bn].add(idxs, q/100.0, 'REPLACE')
# parent + modifier
mesh_obj.parent=arm_obj
mesh_obj.matrix_parent_inverse=arm_obj.matrix_world.inverted()
mod=mesh_obj.modifiers.new("Armature","ARMATURE"); mod.object=arm_obj; mod.use_vertex_groups=True
for pb in arm_obj.pose.bones: pb.rotation_mode='QUATERNION'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ASSET,"qwen_chibi_rigged.blend"))
print("RIG_BUILT bones",len(spec),"buckets",len(buckets))
