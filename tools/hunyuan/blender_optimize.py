# -*- coding: utf-8 -*-
"""Blender side of the Hunyuan3D -> web optimization pipeline.

Run from optimize_glb.py:
  blender -b --factory-startup --python blender_optimize.py -- ^
      --input in.glb --out out.glb --blend out.blend --tris 100000 --manifest manifest.json

What it does:
  1. Imports the GLB and joins mesh objects if needed.
  2. Collapse-decimates to the requested triangle target (UVs interpolated).
  3. Swaps the embedded textures for the 1K images prepared by optimize_glb.py.
  4. Forces double-sided materials (thin cards like fan/ribbons survive single-sided culling).
  5. Exports a single-mesh GLB with normals/UVs and embedded textures.
"""
import argparse
import json
import os
import sys
import time

import bpy


def parse_args():
    argv = sys.argv
    argv = argv[argv.index("--") + 1:] if "--" in argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--blend", default="")
    ap.add_argument("--tris", type=int, default=100000)
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--name", default="QwenChibiHunyuan")
    return ap.parse_args(argv)


def tri_count(obj):
    return sum(len(p.vertices) - 2 for p in obj.data.polygons)


def main():
    a = parse_args()
    manifest = json.load(open(a.manifest, encoding="utf-8"))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=a.input)

    objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not objs:
        raise RuntimeError("no mesh in %s" % a.input)
    if len(objs) > 1:
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()
        objs = [bpy.context.view_layer.objects.active]
    obj = objs[0]
    before = tri_count(obj)
    print("OPT_BEFORE tris=%d verts=%d" % (before, len(obj.data.vertices)))

    target = min(a.tris, before)
    mod = obj.modifiers.new("DecimateTarget", "DECIMATE")
    mod.decimate_type = "COLLAPSE"
    mod.ratio = target / float(before)
    mod.use_collapse_triangulate = True
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    t0 = time.time()
    bpy.ops.object.modifier_apply(modifier=mod.name)
    after = tri_count(obj)
    print("OPT_AFTER tris=%d verts=%d sec=%.1f" % (after, len(obj.data.vertices), time.time() - t0))

    # swap textures with resized copies
    for old_name, info in manifest.get("images", {}).items():
        old = bpy.data.images.get(old_name)
        if old is None:
            print("OPT_WARN missing image", old_name)
            continue
        cs = old.colorspace_settings.name
        users = [n for m in bpy.data.materials if m.use_nodes
                 for n in m.node_tree.nodes if n.type == "TEX_IMAGE" and n.image == old]
        new = bpy.data.images.load(info["path"])
        new.colorspace_settings.name = info.get("colorspace", cs)
        for n in users:
            n.image = new
        print("OPT_TEX %s -> %s (%s)" % (old_name, os.path.basename(info["path"]), new.colorspace_settings.name))

    for m in bpy.data.materials:
        m.use_backface_culling = False
        if m.name.startswith("Material"):
            m.name = a.name

    for im in list(bpy.data.images):
        if im.users == 0:
            bpy.data.images.remove(im)

    os.makedirs(os.path.dirname(os.path.abspath(a.blend or a.out)), exist_ok=True)
    if a.blend:
        # pack the 1K textures into the .blend so it stays self-contained after the temp dir is gone
        for im in bpy.data.images:
            if im.source == "FILE" and im.users > 0 and not im.packed_file:
                try:
                    im.pack()
                except Exception as e:
                    print("OPT_WARN pack failed", im.name, e)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(a.blend))

    for o in bpy.context.scene.objects:
        o.select_set(o == obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath(a.out),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_animations=False,
        export_image_format="AUTO",
    )
    print("OPT_EXPORTED %s bytes=%d" % (a.out, os.path.getsize(a.out)))


if __name__ == "__main__":
    main()
