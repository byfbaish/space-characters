# -*- coding: utf-8 -*-
"""Hunyuan component-split GLB -> lightweight multi-node web GLB pipeline.

Keeps the split parts as separate named nodes (part_0 ... part_N), decimates each
part with a shared triangle budget, swaps in 1K textures and exports a compact GLB.

Usage (system Python with Pillow; Blender 5.2.6):
  python tools/hunyuan/optimize_parts.py ^
      --input  C:\\Users\\...\\Downloads\\split_parts.glb ^
      --out    assets/dafeiyu-chibi/dafeiyu_chibi.glb ^
      --blend  assets/dafeiyu-chibi/dafeiyu_chibi.blend ^
      --tris 100000 --tex 1024 --name DafeiyuChibi
"""
import argparse
import json
import os
import shutil
import struct
import subprocess
import sys
import tempfile

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from optimize_glb import DEFAULT_BLENDER, glb_stats, read_glb, texture_roles  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True, help="component-split GLB from Hunyuan3D")
    ap.add_argument("--out", required=True, help="destination lightweight multi-part GLB")
    ap.add_argument("--blend", default="", help="optional destination .blend source file")
    ap.add_argument("--tris", type=int, default=100000, help="total triangle budget (default 100000)")
    ap.add_argument("--tex", type=int, default=1024, help="texture edge in pixels (default 1024)")
    ap.add_argument("--blender", default=DEFAULT_BLENDER)
    ap.add_argument("--name", default="DafeiyuChibi", help="material name in the output")
    ap.add_argument("--split-shells", action="append", default=[],
                    help="pass through SRC:DST:IDX,IDX,... shell split to Blender")
    ap.add_argument("--keep-temp", action="store_true")
    a = ap.parse_args()

    js, binc = read_glb(a.input)
    roles = texture_roles(js)
    print("SOURCE", json.dumps(glb_stats(a.input), ensure_ascii=False))

    tmp = tempfile.mkdtemp(prefix="hy3d_parts_")
    manifest = {"images": {}}
    for idx, im in enumerate(js.get("images", [])):
        bv = js["bufferViews"][im["bufferView"]]
        raw = binc[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]]
        src_path = os.path.join(tmp, "src_%d.png" % idx)
        open(src_path, "wb").write(raw)
        role = roles.get(idx, "other")
        pic = Image.open(src_path).convert("RGB")
        if max(pic.size) > a.tex:
            pic = pic.resize((a.tex, a.tex), Image.LANCZOS)
        if role == "base":
            dst = os.path.join(tmp, "tex_%d_base.png" % idx)
            pic.save(dst, optimize=True)
            colorspace = "sRGB"
        elif role in ("mr", "normal"):
            dst = os.path.join(tmp, "tex_%d_%s.jpg" % (idx, role))
            pic.save(dst, quality=92, optimize=True)
            colorspace = "Non-Color"
        else:
            dst = os.path.join(tmp, "tex_%d_other.png" % idx)
            pic.save(dst, optimize=True)
            colorspace = "sRGB"
        manifest["images"]["Image_%d" % idx] = {"path": dst, "colorspace": colorspace, "role": role}
        print("IMAGE", idx, role, tuple(pic.size), os.path.basename(dst), os.path.getsize(dst) // 1024, "KB")

    mpath = os.path.join(tmp, "manifest.json")
    json.dump(manifest, open(mpath, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    out = os.path.abspath(a.out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    blender_script = os.path.join(HERE, "blender_optimize_parts.py")
    cmd = [a.blender, "-b", "--factory-startup", "--python", blender_script, "--",
           "--input", os.path.abspath(a.input), "--out", out, "--tris", str(a.tris),
           "--manifest", mpath, "--name", a.name]
    if a.blend:
        cmd += ["--blend", os.path.abspath(a.blend)]
    for spec in a.split_shells:
        cmd += ["--split-shells", spec]
    print("RUN", " ".join(cmd))
    env = dict(os.environ)
    env["PYTHONIOENCODING"] = "utf-8"
    r = subprocess.run(cmd, env=env)
    if r.returncode != 0:
        shutil.rmtree(tmp, ignore_errors=True)
        sys.exit("Blender failed with code %d" % r.returncode)
    if not os.path.exists(out):
        shutil.rmtree(tmp, ignore_errors=True)
        sys.exit("output GLB was not created: %s" % out)

    result = glb_stats(out)
    # verify nodes are preserved
    out_js, _ = read_glb(out)
    result["node_names"] = [n.get("name") for n in out_js.get("nodes", [])]
    print("RESULT", json.dumps(result, ensure_ascii=False))
    if not a.keep_temp:
        shutil.rmtree(tmp, ignore_errors=True)
    else:
        print("TEMP_KEPT", tmp)


if __name__ == "__main__":
    main()
