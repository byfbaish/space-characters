# -*- coding: utf-8 -*-
"""Hunyuan3D GLB -> lightweight web GLB pipeline (reusable for future characters).

Defaults follow the project standard: ~100,000 triangles, 1024px textures, GLB output.

Usage (system Python with Pillow; Blender 5.2.6 installed at default path):
  python tools/hunyuan/optimize_glb.py ^
      --input  C:\\Users\\...\\Downloads\\chibiv1-hunyuan.glb ^
      --out    assets/qwen-chibi-hunyuan/qwen_chibi.glb ^
      --blend  assets/qwen-chibi-hunyuan/qwen_chibi_hunyuan.blend

Notes:
  * Texture roles (baseColor / metallicRoughness / normal) are resolved from the glTF
    material JSON, not from image order.
  * BaseColor stays PNG (line art / gold trim stays clean); metallicRoughness and normal
    are saved as high-quality JPEG to keep the GLB small.
  * Everything is written into a temp folder and the result is verified by re-parsing.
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

DEFAULT_BLENDER = r"C:\develop\Software\Blender\blender-5.2.6-windows-x64\blender.exe"


def read_glb(path):
    data = open(path, "rb").read()
    magic, ver, length = struct.unpack_from("<III", data, 0)
    if magic != 0x46546C67:
        raise ValueError("not a GLB: %s" % path)
    off = 12
    js, binc = None, None
    while off < length:
        clen, ctype = struct.unpack_from("<II", data, off)
        chunk = data[off + 8:off + 8 + clen]
        off += 8 + clen
        if ctype == 0x4E4F534A:
            js = json.loads(chunk.decode("utf-8"))
        elif ctype == 0x004E4942:
            binc = chunk
    return js, binc


def glb_stats(path):
    js, _ = read_glb(path)
    tris = 0
    for m in js.get("meshes", []):
        for pr in m.get("primitives", []):
            if "indices" in pr:
                tris += js["accessors"][pr["indices"]]["count"] // 3
            else:
                tris += js["accessors"][pr["attributes"]["POSITION"]]["count"] // 3
    imgs = []
    for im in js.get("images", []):
        bv = js["bufferViews"][im["bufferView"]]
        imgs.append({"mime": im.get("mimeType"), "kb": round(bv["byteLength"] / 1024)})
    return {
        "bytes": os.path.getsize(path),
        "mb": round(os.path.getsize(path) / 1048576, 2),
        "nodes": len(js.get("nodes", [])),
        "meshes": len(js.get("meshes", [])),
        "materials": len(js.get("materials", [])),
        "images": imgs,
        "animations": len(js.get("animations", [])),
        "tris": tris,
    }


def texture_roles(js):
    """map image index -> ('base'|'mr'|'normal') using the material definitions"""
    roles = {}
    for mat in js.get("materials", []):
        pbr = mat.get("pbrMetallicRoughness", {})
        for key, role in (("baseColorTexture", "base"), ("metallicRoughnessTexture", "mr")):
            t = pbr.get(key)
            if t is not None:
                src = js["textures"][t["index"]].get("source")
                if src is not None:
                    roles[src] = role
        t = mat.get("normalTexture")
        if t is not None:
            src = js["textures"][t["index"]].get("source")
            if src is not None:
                roles[src] = "normal"
        for extra in mat.get("extensions", {}).values():
            if isinstance(extra, dict):
                for key, role in (("baseColorTexture", "base"), ("metallicRoughnessTexture", "mr")):
                    t = extra.get(key)
                    if t is not None:
                        src = js["textures"][t["index"]].get("source")
                        if src is not None:
                            roles.setdefault(src, role)
    return roles


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True, help="source GLB from Hunyuan3D")
    ap.add_argument("--out", required=True, help="destination lightweight GLB")
    ap.add_argument("--blend", default="", help="optional destination .blend source file")
    ap.add_argument("--tris", type=int, default=100000, help="target triangle count (default 100000)")
    ap.add_argument("--tex", type=int, default=1024, help="texture edge in pixels (default 1024)")
    ap.add_argument("--blender", default=DEFAULT_BLENDER)
    ap.add_argument("--name", default="QwenChibiHunyuan", help="material name in the output")
    ap.add_argument("--keep-temp", action="store_true")
    a = ap.parse_args()

    js, binc = read_glb(a.input)
    roles = texture_roles(js)
    print("SOURCE", json.dumps(glb_stats(a.input), ensure_ascii=False))

    tmp = tempfile.mkdtemp(prefix="hy3d_opt_")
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
    blender_script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "blender_optimize.py")
    cmd = [a.blender, "-b", "--factory-startup", "--python", blender_script, "--",
           "--input", os.path.abspath(a.input), "--out", out, "--tris", str(a.tris),
           "--manifest", mpath, "--name", a.name]
    if a.blend:
        cmd += ["--blend", os.path.abspath(a.blend)]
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
    print("RESULT", json.dumps(result, ensure_ascii=False))
    if not a.keep_temp:
        shutil.rmtree(tmp, ignore_errors=True)
    else:
        print("TEMP_KEPT", tmp)


if __name__ == "__main__":
    main()
