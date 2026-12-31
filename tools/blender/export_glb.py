# -*- coding: utf-8 -*-
"""Open built .blend and export a web-friendly GLB. Run:
blender.exe -b <blend> --python export_glb.py -- <out.glb>
"""
import bpy, sys, os

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out = argv[0] if argv else os.path.join(os.environ.get("TEMP", "."), "qwen_chibi.glb")
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)

# Remove studio helpers (backdrop, floor, lights, camera) so the asset is clean
for ob in list(bpy.data.objects):
    if ob.type in {"LIGHT", "CAMERA"} or ob.name in {"Backdrop", "Floor", "Cam"}:
        bpy.data.objects.remove(ob, do_unlink=True)

# Keep only the character hierarchy under QwenChibi
keep_root = bpy.data.objects.get("QwenChibi")
bpy.ops.object.select_all(action="DESELECT")
if keep_root:
    keep_root.select_set(True)
    for ob in keep_root.children_recursive:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = keep_root

# Triangulate not needed; exporter triangulates
bpy.ops.export_scene.gltf(
    filepath=out,
    export_format="GLB",
    use_selection=True if keep_root else False,
    export_apply=True,
    export_yup=True,
    export_materials="EXPORT",
    export_cameras=False,
    export_lights=False,
    export_animations=False,
    export_normals=True,
    export_texcoords=True,
)
print("GLB_EXPORTED", out, os.path.getsize(out))

