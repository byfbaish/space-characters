# -*- coding: utf-8 -*-
"""Blender side of the Hunyuan3D multi-part -> web optimization pipeline.

Run from optimize_parts.py:
  blender -b --factory-startup --python blender_optimize_parts.py -- ^
      --input split.glb --out out.glb --blend out.blend --tris 100000 --manifest manifest.json

What it does:
  1. Imports the split GLB and keeps every mesh object as a separate node.
  2. Distributes the triangle budget across parts (proportional share + small minimum)
     and collapse-decimates each part independently, preserving part names.
  3. Builds one clean PBR material from the 1K baseColor / MR / normal textures.
  4. Forces double-sided materials so thin frills and hair cards survive culling.
  5. Exports all parts as separate nodes with normals/UVs and embedded textures.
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
    ap.add_argument("--name", default="DafeiyuChibi")
    return ap.parse_args(argv)


def tri_count(obj):
    return sum(len(p.vertices) - 2 for p in obj.data.polygons)


def build_material(name, images):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = False
    nt = mat.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def tex_node(role, default_cs):
        info = images.get(role)
        if not info:
            return None
        im = bpy.data.images.load(info["path"])
        im.colorspace_settings.name = info.get("colorspace", default_cs)
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = im
        node.name = "TEX_" + role
        node.label = role
        return node

    base = tex_node("base", "sRGB")
    if base:
        nt.links.new(base.outputs["Color"], bsdf.inputs["Base Color"])
    mr = tex_node("mr", "Non-Color")
    if mr:
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(mr.outputs["Color"], sep.inputs["Color"])
        nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
        nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
    nrm = tex_node("normal", "Non-Color")
    if nrm:
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(nrm.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def main():
    a = parse_args()
    manifest = json.load(open(a.manifest, encoding="utf-8"))
    images = {info.get("role"): info for info in manifest.get("images", {}).values() if info.get("role") in ("base", "mr", "normal")}
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=a.input)

    def part_key(o):
        digits = "".join(ch for ch in o.name.split(".")[0].split("_")[-1] if ch.isdigit())
        return int(digits) if digits else 0

    objs = sorted([o for o in bpy.context.scene.objects if o.type == "MESH"], key=part_key)
    if not objs:
        raise RuntimeError("no mesh in %s" % a.input)
    before = {o.name: tri_count(o) for o in objs}
    total_before = sum(before.values())
    print("PARTS_BEFORE", json.dumps(before, ensure_ascii=False), "total", total_before)

    # budget: baseline minimum per part + proportional share of the remainder
    n = len(objs)
    min_per = min(250, max(20, a.tris // (n * 8)))
    remaining = max(0, a.tris - min_per * n)
    targets = {}
    for o in objs:
        raw = before[o.name]
        share = int(round(remaining * raw / float(total_before)))
        targets[o.name] = min(raw, max(1, min_per + share))

    for o in objs:
        raw = before[o.name]
        target = targets[o.name]
        if target >= raw:
            print("PART_SKIP", o.name, "tris", raw)
            continue
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        mod = o.modifiers.new("DecimateTarget", "DECIMATE")
        mod.decimate_type = "COLLAPSE"
        mod.ratio = target / float(raw)
        mod.use_collapse_triangulate = True
        t0 = time.time()
        bpy.ops.object.modifier_apply(modifier=mod.name)
        after = tri_count(o)
        print("PART_AFTER", o.name, "target", target, "tris", after, "verts", len(o.data.vertices), "sec", round(time.time() - t0, 1))

    after_map = {o.name: tri_count(o) for o in objs}
    print("PARTS_AFTER", json.dumps(after_map, ensure_ascii=False), "total", sum(after_map.values()))

    # one clean PBR material shared by all parts
    mat = build_material(a.name, images)
    for o in objs:
        o.data.materials.clear()
        o.data.materials.append(mat)
        o.data.update()
    # remove old unused materials/images so they are not exported
    for m in list(bpy.data.materials):
        if m != mat and m.users == 0:
            bpy.data.materials.remove(m)
    for im in list(bpy.data.images):
        if im.users == 0:
            bpy.data.images.remove(im)

    os.makedirs(os.path.dirname(os.path.abspath(a.blend or a.out)), exist_ok=True)
    if a.blend:
        for im in bpy.data.images:
            if im.source == "FILE" and im.users > 0 and not im.packed_file:
                try:
                    im.pack()
                except Exception as e:
                    print("PARTS_WARN pack failed", im.name, e)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(a.blend))

    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath(a.out),
        export_format="GLB",
        use_selection=True,
        export_apply=False,
        export_yup=True,
        export_animations=False,
        export_image_format="AUTO",
        export_materials="EXPORT",
        export_texcoords=True,
        export_normals=True,
    )
    print("PARTS_EXPORTED %s bytes=%d" % (a.out, os.path.getsize(a.out)))


if __name__ == "__main__":
    main()
