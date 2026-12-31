# -*- coding: utf-8 -*-
# 把含骨架与 7 段 Action 的 qwen_chibi_rigged.blend 导出为 GLB（ACTIONS 模式，AnimationMixer 可直接播放）
# -*- coding: utf-8 -*-
import bpy, os
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.abspath(os.path.join(HERE,"..","..",".."))
REPO=os.path.join(ROOT,"assets","qwen-chibi-hunyuan")
bpy.ops.wm.open_mainfile(filepath=os.path.join(REPO,"qwen_chibi_rigged.blend"))
arm=bpy.data.objects["QwenChibiRig"]; mesh=bpy.data.objects["QwenChibiMesh"]
sc=bpy.context.scene; sc.frame_set(0)
arm.animation_data.action=None
bpy.ops.object.select_all(action="DESELECT")
arm.select_set(True); mesh.select_set(True); bpy.context.view_layer.objects.active=arm
out=os.path.join(REPO,"qwen_chibi_rigged.glb")
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", use_selection=True,
    export_animations=True, export_animation_mode="ACTIONS", export_force_sampling=True,
    export_frame_step=1, export_anim_single_armature=True, export_optimize_animation_size=True,
    export_optimize_animation_keep_anim_armature=True, export_anim_slide_to_zero=True,
    export_skins=True, export_morph=False, export_apply=False, export_yup=True,
    export_materials="EXPORT", export_image_format="AUTO", export_texcoords=True, export_normals=True,
    export_tangents=False)
print("EXPORTED", out, os.path.getsize(out))
