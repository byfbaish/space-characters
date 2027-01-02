# -*- coding: utf-8 -*-
"""Re-split Claude chibi pre-split GLB into 14 semantic part nodes.

Run inside Blender 5.x:
  blender --background --python tools/hunyuan/presplit_claude_parts.py -- \
      --input "path/to/Claude-presplit.glb" --out "path/to/claude_parts_clean.glb"

The source GLB has 11 mesh nodes. Two nodes mix unrelated shells:
  - part_1 : skin body + head/face + hands
             -> part_1 body skin / part_12 head-face / part_13 hands
  - part_6 : head-flower ribbons + left waist ribbon tail
             -> part_6 head ribbons / part_11 waist ribbon tail
All other nodes and all UVs / materials / textures are preserved.
Thresholds are calibrated to the Hunyuan3D pre-split output for this character.
"""
import argparse
import os
import sys

import bmesh
import bpy


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser(description="Re-split Claude chibi pre-split GLB into 14 parts.")
    ap.add_argument("--input", required=True, help="Source pre-split GLB")
    ap.add_argument("--out", required=True, help="Output 14-node GLB")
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

    # part_1: skin body / head-face (z min > 0.95) / hands (fully outside |x| >= 0.15)
    roots1, topoly1, bb1 = shell_info(objs["part_1"])
    g1 = {"part_1": set(), "part_12": set(), "part_13": set()}
    for i, b in bb1.items():
        if b[2] > 0.95:
            g1["part_12"].add(i)
        elif b[0] >= 0.15 or b[3] <= -0.15:
            g1["part_13"].add(i)
        else:
            g1["part_1"].add(i)
    print("GROUPS1", {k: (len(v), sum(1 for t in topoly1 if t in v)) for k, v in g1.items()})
    partition_object(objs["part_1"], g1, "part_1")

    # part_6: head-flower ribbons (z min > 0.95) / left waist ribbon tail
    roots6, topoly6, bb6 = shell_info(objs["part_6"])
    g6 = {"part_6": set(), "part_11": set()}
    for i, b in bb6.items():
        if b[2] > 0.95:
            g6["part_6"].add(i)
        else:
            g6["part_11"].add(i)
    print("GROUPS6", {k: (len(v), sum(1 for t in topoly6 if t in v)) for k, v in g6.items()})
    partition_object(objs["part_6"], g6, "part_6")

    final = sorted([o for o in bpy.data.objects if o.type == "MESH"], key=lambda o: int(o.name.split("_")[-1]))
    tot = 0
    for o in final:
        t = sum(len(p.vertices) - 2 for p in o.data.polygons)
        tot += t
        print("FINAL", o.name, t)
    print("FINAL_TOTAL", tot, "NODES", len(final))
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
