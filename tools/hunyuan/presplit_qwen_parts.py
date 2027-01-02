# -*- coding: utf-8 -*-
"""Re-split Hunyuan Qwen chibi pre-split GLB into 22 semantic part nodes.

Run inside Blender 5.x:
  blender --background --python tools/hunyuan/presplit_qwen_parts.py -- \
      --input "path/to/Qwen-presplit.glb" --out "path/to/qwen_parts_clean.glb"

The source GLB has 18 mesh nodes. Three nodes mix unrelated shells:
  - part_8  : head/face + hands + feet  -> part_8 / part_18 / part_19
  - part_16 : back flower + left eyelash -> part_16 / part_20
  - part_17 : blue hem ruffle + right earring -> part_17 / part_21
All other nodes and all UVs / materials / textures are preserved.
"""
import argparse
import os
import sys

import bmesh
import bpy


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser(description="Re-split Qwen chibi pre-split GLB into 22 parts.")
    ap.add_argument("--input", required=True, help="Source pre-split GLB")
    ap.add_argument("--out", required=True, help="Output 22-node GLB")
    return ap.parse_args(argv)


def shell_info(obj):
    me = obj.data
    n = len(me.vertices)
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for e in me.edges:
        a, b = e.vertices
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra
    tris = {}
    bb = {}
    for p in me.polygons:
        r = find(p.vertices[0])
        tris[r] = tris.get(r, 0) + len(p.vertices) - 2
    for i, v in enumerate(me.vertices):
        r = find(i)
        pt = obj.matrix_world @ v.co
        b = bb.get(r)
        if b is None:
            bb[r] = [pt.x, pt.y, pt.z, pt.x, pt.y, pt.z]
        else:
            b[0] = min(b[0], pt.x)
            b[1] = min(b[1], pt.y)
            b[2] = min(b[2], pt.z)
            b[3] = max(b[3], pt.x)
            b[4] = max(b[4], pt.y)
            b[5] = max(b[5], pt.z)
    ranked = sorted(tris.items(), key=lambda kv: -kv[1])
    roots = {r: i for i, (r, _) in enumerate(ranked)}
    topoly = [roots[find(p.vertices[0])] for p in me.polygons]
    return [r for r, _ in ranked], topoly, {i: bb[r] for i, (r, _) in enumerate(ranked)}


def partition_object(src, groups, keep_src_group):
    roots, topoly, bb = shell_info(src)
    copies = {}
    for gname in groups:
        if gname == keep_src_group:
            continue
        ob = src.copy()
        ob.data = src.data.copy()
        ob.name = gname
        ob.data.name = gname
        for coll in src.users_collection:
            coll.objects.link(ob)
        copies[gname] = ob
    all_objs = [(src, keep_src_group)] + [(copies[g], g) for g in groups if g != keep_src_group]
    for ob, gname in all_objs:
        keep = groups[gname]
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bm.faces.ensure_lookup_table()
        dead = [f for f in bm.faces if topoly[f.index] not in keep]
        if dead:
            bmesh.ops.delete(bm, geom=dead, context="FACES")
        bm.to_mesh(ob.data)
        bm.free()
        ob.data.update()
        print("SPLIT", src.name, "->", ob.name, gname, "kept_shells", len(keep), "polys", len(ob.data.polygons))


def main():
    args = parse_args()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=args.input)
    objs = {o.name.split(".")[0]: o for o in bpy.data.objects if o.type == "MESH"}
    for o in list(bpy.data.objects):
        if o.type != "MESH":
            bpy.data.objects.remove(o, do_unlink=True)

    # part_8: z partition into head/face (keep part_8), hands (part_18), feet (part_19)
    roots8, topoly8, bb8 = shell_info(objs["part_8"])
    g8 = {"part_8": set(), "part_18": set(), "part_19": set()}
    for i, b in bb8.items():
        if b[2] > 0.4:
            g8["part_8"].add(i)
        elif b[5] < 0.2:
            g8["part_19"].add(i)
        else:
            g8["part_18"].add(i)
    print("GROUPS8", {k: (len(v), sum(1 for t in topoly8 if t in v)) for k, v in g8.items()})
    partition_object(objs["part_8"], g8, "part_8")

    # part_16: left eyelash shell -> part_20, keep flower in part_16
    roots16, topoly16, bb16 = shell_info(objs["part_16"])
    g16 = {"part_16": set(), "part_20": set()}
    for i, b in bb16.items():
        if b[4] < -0.15 and b[5] > 0.53 and b[2] < 0.65:
            g16["part_20"].add(i)
        else:
            g16["part_16"].add(i)
    print("GROUPS16", {k: len(v) for k, v in g16.items()})
    partition_object(objs["part_16"], g16, "part_16")

    # part_17: right earring shell -> part_21, keep hem in part_17
    roots17, topoly17, bb17 = shell_info(objs["part_17"])
    g17 = {"part_17": set(), "part_21": set()}
    for i, b in bb17.items():
        if b[5] > 0.4 and b[3] > 0.2:
            g17["part_21"].add(i)
        else:
            g17["part_17"].add(i)
    print("GROUPS17", {k: len(v) for k, v in g17.items()})
    partition_object(objs["part_17"], g17, "part_17")

    final = sorted([o for o in bpy.data.objects if o.type == "MESH"], key=lambda o: int(o.name.split("_")[-1]))
    tot = 0
    for o in final:
        t = sum(len(p.vertices) - 2 for p in o.data.polygons)
        tot += t
        print("FINAL", o.name, t)
    print("FINAL_TOTAL", tot)
    bpy.ops.object.select_all(action="DESELECT")
    for o in final:
        o.select_set(True)
    bpy.context.view_layer.objects.active = final[0]
    bpy.ops.export_scene.gltf(
        filepath=args.out,
        export_format="GLB",
        use_selection=True,
        export_apply=False,
        export_yup=True,
        export_animations=False,
        export_materials="EXPORT",
        export_texcoords=True,
        export_normals=True,
    )
    print("EXPORTED", args.out, os.path.getsize(args.out))


if __name__ == "__main__":
    main()
