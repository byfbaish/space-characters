# -*- coding: utf-8 -*-
"""
Procedural Blender build for chibi 千问大小姐 (fan tribute, non-commercial).
Run: blender.exe -b --factory-startup --python build_qwen_chibi.py -- [--stage head|full] [--out DIR]
Axes: Z up, character faces -Y. Height ~1.35 units.
"""
import bpy, bmesh, math, os, sys, json
from mathutils import Vector, Matrix, Euler

# ----------------------------------------------------------------- arguments
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    if name in argv:
        i = argv.index(name)
        return argv[i + 1] if i + 1 < len(argv) else default
    return default
STAGE = arg("--stage", "full")
OUT_DIR = arg("--out", os.path.join(os.environ.get("TEMP", "."), "qwen_blender"))
os.makedirs(OUT_DIR, exist_ok=True)
S = 1.0  # global scale multiplier


def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hexcol(h, a=1.0):
    h = h.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    return (srgb_to_lin(r), srgb_to_lin(g), srgb_to_lin(b), a)


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = 900
scene.render.resolution_y = 1200
scene.render.film_transparent = False
scene.render.image_settings.file_format = "PNG"
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "None"
scene.world = bpy.data.worlds.new("StageWorld")
scene.world.use_nodes = True
bg = scene.world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.20, 0.23, 0.30, 1)
bg.inputs[1].default_value = 0.40

# collection
col = bpy.data.collections.new("QwenChibi")
scene.collection.children.link(col)


def link(o):
    for c in list(o.users_collection):
        c.objects.unlink(o)
    col.objects.link(o)
    return o


# ----------------------------------------------------------------- materials
MATS = {}
def mat(name, hexc, rough=0.58, metallic=0.0, emit=0.0, coat=0.0, alpha=1.0, spec=0.4):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    col_ = hexcol(hexc)
    b.inputs["Base Color"].default_value = col_
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Specular IOR Level"].default_value = spec
    if emit > 0:
        b.inputs["Emission Color"].default_value = col_
        b.inputs["Emission Strength"].default_value = emit
    if coat > 0:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.25
    if alpha < 1.0:
        b.inputs["Alpha"].default_value = alpha
        m.surface_render_method = "DITHERED"
    m.diffuse_color = col_
    MATS[name] = m
    return m


M = dict(
    skin=mat("Skin", "#FADFD4", 0.62, emit=0.07, spec=0.22),
    skin_shadow=mat("SkinShade", "#F1C3B8", 0.7, emit=0.12),
    blush=mat("Blush", "#F3B3BE", 0.78, emit=0.04, alpha=0.72),
    white=mat("ClothWhite", "#F5F4FC", 0.58, emit=0.02, coat=0.08),
    white_soft=mat("ClothSoft", "#E9E7F8", 0.68, emit=0.08),
    lace=mat("Lace", "#F4F2FF", 0.5, emit=0.14),
    robe=mat("RobeNavy", "#2A3170", 0.64, emit=0.01),
    robe_dark=mat("RobeDark", "#1E2356", 0.66, emit=0.04),
    robe_lining=mat("RobeLining", "#5868C8", 0.58, emit=0.10),
    blue=mat("AccentBlue", "#4A5FD6", 0.5, emit=0.10, coat=0.12),
    blue_deep=mat("DeepBlue", "#303E9E", 0.55, emit=0.07),
    blue_light=mat("LightBlue", "#8FA5F5", 0.5, emit=0.14),
    gold=mat("Gold", "#E4BC70", 0.28, metallic=0.85, emit=0.05),
    gold_soft=mat("GoldThread", "#D7B27A", 0.45, metallic=0.45, emit=0.06),
    hair=mat("Hair", "#6370D6", 0.38, emit=0.03, coat=0.16),
    hair_dark=mat("HairDeep", "#4A55B8", 0.4, emit=0.02, coat=0.10),
    hair_light=mat("HairLight", "#8492EA", 0.36, emit=0.04, coat=0.16),
    hair_hi=mat("HairHighlight", "#BEC9FF", 0.3, emit=0.10, coat=0.16),
    eye_white=mat("EyeWhite", "#FBF9FF", 0.36, emit=0.06),
    iris=mat("Iris", "#6C56D8", 0.24, emit=0.07, coat=0.25),
    iris_light=mat("IrisLight", "#A995FF", 0.22, emit=0.12, coat=0.25),
    iris_dark=mat("IrisDark", "#3B2C93", 0.26, emit=0.15),
    iris_ring=mat("IrisRing", "#2A1E70", 0.3, emit=0.1),
    pupil=mat("Pupil", "#1D1550", 0.28, emit=0.02),
    eye_hi=mat("EyeHighlight", "#FFFFFF", 0.2, emit=0.85),
    lash=mat("Lash", "#2E2350", 0.7, emit=0.02),
    brow=mat("Brow", "#5560B8", 0.7, emit=0.06),
    mouth=mat("Mouth", "#9C4A63", 0.65, emit=0.1),
    lip=mat("Lip", "#F09AA8", 0.6, emit=0.2),
    fan=mat("FanCloth", "#5D74E4", 0.45, emit=0.14),
    fan_pale=mat("FanPale", "#C9D5FF", 0.4, emit=0.2),
    fan_wood=mat("FanWood", "#D9B27C", 0.5, emit=0.06),
    tassel=mat("Tassel", "#4F66D8", 0.5, emit=0.12),
    shoe=mat("Shoe", "#2D3A8E", 0.38, emit=0.06, coat=0.25),
    sock=mat("Sock", "#F7F6FF", 0.7, emit=0.1),
)


# ----------------------------------------------------------------- mesh helpers
def empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    link(e)
    e.empty_display_size = 0.05
    e.location = loc
    e.rotation_euler = rot
    if parent is not None:
        e.parent = parent
    return e


def finish_mesh(name, verts, faces, material, smooth=True, parent=None, recalc=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    if recalc:
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    link(ob)
    if material is not None:
        me.materials.append(material)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    if parent is not None:
        ob.parent = parent
    return ob


def ellipsoid(name, loc, scale, material, rot=(0, 0, 0), seg=32, rings=18, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=1.0, location=loc, rotation=rot)
    ob = bpy.context.object
    ob.name = name
    ob.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for p in ob.data.polygons:
        p.use_smooth = True
    ob.data.materials.append(material)
    link(ob)
    if parent is not None:
        ob.parent = parent
    return ob


def cube_round(name, loc, scale, material, rot=(0, 0, 0), bevel=0.02, segs=4, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    ob = bpy.context.object; ob.name = name
    ob.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mod = ob.modifiers.new("Bevel", "BEVEL"); mod.width = bevel; mod.segments = segs
    for p in ob.data.polygons: p.use_smooth = True
    ob.data.materials.append(material)
    link(ob)
    if parent is not None: ob.parent = parent
    return ob


def capsule(name, p0, p1, r, material, sides=14, parent=None, spherical=True):
    """Capsule / tube between two points."""
    p0 = Vector(p0); p1 = Vector(p1)
    d = p1 - p0; L = d.length; T = d.normalized()
    ref = Vector((0, 0, 1)) if abs(T.z) < 0.9 else Vector((0, 1, 0))
    N = T.cross(ref).normalized(); B = T.cross(N).normalized()
    verts, faces = [], []
    rings = []
    if spherical: rings += [(0.0, 0.35 * r), (0.05, 0.72 * r)]
    rings += [(0.12, r), (0.5, r), (0.88, r)]
    if spherical: rings += [(0.95, 0.72 * r), (1.0, 0.35 * r)]
    for k, rr in rings:
        c = p0 + d * k
        for i in range(sides):
            a = math.pi * 2 * i / sides
            verts.append(tuple(c + N * math.cos(a) * rr + B * math.sin(a) * rr))
    for j in range(len(rings) - 1):
        for i in range(sides):
            a = j * sides + i; b = j * sides + (i + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    faces.append(tuple(reversed(range(sides))))
    faces.append(tuple(range((len(rings) - 1) * sides, len(rings) * sides)))
    return finish_mesh(name, verts, faces, material, True, parent)


def sweep(name, pts, radii, material, sides=10, ref=(0, 1, 0), flat=1.0, parent=None, cap=True, smooth_iters=0):
    """Sweep an elliptical tube along 3D points. radii: list matching pts (or two values)."""
    pts = [Vector(p) for p in pts]
    n = len(pts)
    if not isinstance(radii, (list, tuple)):
        radii = [radii] * n
    elif len(radii) == 2 and n != 2:
        a, b = radii
        radii = [a + (b - a) * i / (n - 1) for i in range(n)]
    # resample smooth (Catmull-Rom) for silky curves
    def catmull(ps, steps=6):
        out = []
        for i in range(len(ps) - 1):
            p0 = ps[max(i - 1, 0)]; p1 = ps[i]; p2 = ps[i + 1]; p3 = ps[min(i + 2, len(ps) - 1)]
            for s in range(steps):
                t = s / steps
                t2 = t * t; t3 = t2 * t
                out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
        out.append(ps[-1])
        return out
    def catmull1(vals, steps=6):
        out = []
        for i in range(len(vals) - 1):
            v0 = vals[max(i - 1, 0)]; v1 = vals[i]; v2 = vals[i + 1]; v3 = vals[min(i + 2, len(vals) - 1)]
            for s in range(steps):
                t = s / steps
                # cosine-ish smooth interpolation is fine for radii
                out.append(max(0.0, v1 + (v2 - v1) * (0.5 - 0.5 * math.cos(math.pi * t))))
        out.append(vals[-1])
        return out
    if n >= 3:
        P = catmull(pts, 5); R = catmull1(radii, 5)
    else:
        P, R = pts, radii
    m = len(P)
    # parallel-transport frames
    tangents = []
    for i in range(m):
        a = P[max(i - 1, 0)]; b = P[min(i + 1, m - 1)]
        tangents.append((b - a).normalized())
    refv = Vector(ref).normalized()
    N = tangents[0].cross(refv)
    if N.length < 1e-4:
        N = tangents[0].cross(Vector((0, 0, 1)))
    N.normalize()
    B = tangents[0].cross(N).normalized()
    frames = []
    for i in range(m):
        T = tangents[i]
        N2 = (N - T * N.dot(T))
        if N2.length < 1e-5:
            N2 = B.cross(T)
        N2.normalize()
        B2 = T.cross(N2).normalized()
        frames.append((N2, B2))
        N, B = N2, B2
    verts, faces = [], []
    for i in range(m):
        Nn, Bb = frames[i]
        rr = max(R[i], 0.0008)
        for s in range(sides):
            a = math.pi * 2 * s / sides
            # flat = thickness along N (ref direction), 1 along B
            verts.append(tuple(P[i] + Nn * math.cos(a) * rr * flat + Bb * math.sin(a) * rr))
    for i in range(m - 1):
        for s in range(sides):
            a = i * sides + s; b = i * sides + (s + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    if cap:
        faces.append(tuple(reversed(range(sides))))
        faces.append(tuple(range((m - 1) * sides, m * sides)))
    return finish_mesh(name, verts, faces, material, True, parent)


def lathe(name, profile, material, seg=64, y_scale=0.85, pleat_k=0, pleat_amp=0.0, arc=(0, math.tau), parent=None, cap_top=False, cap_bottom=False, hem_wave=0.0, hem_k=0):
    """Surface of revolution around Z. profile: [(z, r, y_offset)]"""
    verts, faces = [], []
    full = abs((arc[1] - arc[0]) - math.tau) < 1e-5
    nseg = seg if full else seg + 1
    for j, item in enumerate(profile):
        z, r = item[0], item[1]
        yoff = item[2] if len(item) > 2 else 0.0
        for i in range(nseg):
            a = arc[0] + (arc[1] - arc[0]) * i / seg
            rr = r
            if pleat_k:
                rr *= 1.0 + pleat_amp * math.cos(pleat_k * a)
            zz = z
            if hem_wave and j == len(profile) - 1:
                zz += hem_wave * math.cos(hem_k * a)
            verts.append((rr * math.sin(a), -rr * math.cos(a) * y_scale + yoff, zz))
    cols = nseg
    for j in range(len(profile) - 1):
        for i in range(cols - 1 if not full else seg):
            a = j * cols + i; b = j * cols + (i + 1) % cols
            faces.append((a, b, b + cols, a + cols))
    if cap_top:
        z, r = profile[0][0], 0.0001
        c = len(verts); verts.append((0, profile[0][2] if len(profile[0]) > 2 else 0, z))
        for i in range(seg):
            faces.append((c, (i + 1) % cols, i))
    if cap_bottom:
        z = profile[-1][0]; c = len(verts); verts.append((0, profile[-1][2] if len(profile[-1]) > 2 else 0, z))
        base = (len(profile) - 1) * cols
        for i in range(seg):
            faces.append((c, base + i, base + (i + 1) % cols))
    return finish_mesh(name, verts, faces, material, True, parent)


def torus(name, loc, major, minor, material, rot=(0, 0, 0), scale=(1, 1, 1), major_seg=40, minor_seg=10, parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=major_seg, minor_segments=minor_seg, location=loc, rotation=rot)
    ob = bpy.context.object; ob.name = name; ob.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for p in ob.data.polygons: p.use_smooth = True
    ob.data.materials.append(material)
    link(ob)
    if parent is not None: ob.parent = parent
    return ob


def disc(name, loc, r, depth, material, rot=(0, 0, 0), seg=32, parent=None, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=depth, location=loc, rotation=rot)
    ob = bpy.context.object; ob.name = name; ob.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mod = ob.modifiers.new("Bevel", "BEVEL"); mod.width = min(depth * 0.35, 0.006); mod.segments = 3
    for p in ob.data.polygons: p.use_smooth = True
    ob.data.materials.append(material)
    link(ob)
    if parent is not None: ob.parent = parent
    return ob


# ================================================================ HEAD
HC = Vector((0, 0, 0.995))          # head center
HA, HB, HCZ = 0.300, 0.262, 0.282     # head radii x, y(depth), z


def head_surface_y(x, z, extra=0.0):
    """front (-Y) surface y of the head ellipsoid at world x,z"""
    q = 1.0 - ((x) / HA) ** 2 - ((z - HC.z) / HCZ) ** 2
    q = max(q, 0.0)
    return -HB * math.sqrt(q) - extra


def face_patch(name, x, z, rx, rz, depth, material, extra=0.004, parent=None):
    """Place an ellipsoid flush on the front of the face."""
    y = head_surface_y(x, z, extra)
    yaw = math.atan2(x / (HA * HA), -y / (HB * HB))
    ob = ellipsoid(name, (x, y, z), (rx, depth, rz), material, rot=(0, 0, yaw), seg=28, rings=14, parent=parent)
    return ob


def build_head(parent):
    head = ellipsoid("Head", HC, (HA, HB, HCZ), M["skin"], seg=64, rings=36, parent=parent)
    # soften / sculpt: slightly flatten the face plane, fill cheeks, gentle chin
    me = head.data
    for v in me.vertices:
        nx, ny, nz = v.co.x / HA, v.co.y / HB, v.co.z / HCZ
        # cheek fullness: widen x for lower-mid region on face side (ny<0)
        if ny < 0.15:
            cheek = math.exp(-((nz + 0.30) / 0.45) ** 2) * math.exp(-((nx) / 0.85) ** 2)
            v.co.x *= 1.0 + 0.035 * cheek
            # slightly flatten face front around eye line
            flat = math.exp(-((nz + 0.02) / 0.55) ** 2) * math.exp(-((nx) / 0.9) ** 2)
            v.co.y *= 1.0 - 0.035 * flat
        # chin: subtle narrow at very bottom
        if nz < -0.72:
            f = (-nz - 0.72) / 0.28
            v.co.x *= 1.0 - 0.10 * f
            v.co.z -= 0.010 * f * (1 - abs(nx))
    me.update()
    return head


def build_eye(side):
    """Build one eye group at local origin (facing -Y), then position on face."""
    g = empty("Eye_%s" % ("L" if side > 0 else "R"))
    # subtle socket rim
    ellipsoid("EyeSocket", (0, 0.006, 0.000), (0.084, 0.010, 0.091), M["skin"], parent=g, seg=28, rings=14)
    # sclera: tall rounded oval
    ellipsoid("Sclera", (0, -0.004, 0), (0.081, 0.018, 0.088), M["eye_white"], parent=g, seg=36, rings=18)
    # iris gradient stack
    ellipsoid("IrisRim", (0, -0.013, -0.006), (0.064, 0.011, 0.078), M["iris_ring"], parent=g, seg=36, rings=18)
    ellipsoid("IrisBase", (0, -0.016, -0.006), (0.059, 0.011, 0.073), M["iris"], parent=g, seg=36, rings=18)
    ellipsoid("IrisUpperShade", (0, -0.019, 0.030), (0.056, 0.010, 0.036), M["iris_dark"], parent=g, seg=32, rings=14)
    ellipsoid("IrisLowerGlow", (0, -0.020, -0.035), (0.047, 0.009, 0.035), mat("IrisGlow", "#BCA9FF", 0.22, emit=0.25, coat=0.2), parent=g, seg=32, rings=14)
    # radial light streaks in lower iris
    for k in range(7):
        a = math.radians(-63 + k * 21)
        x = math.sin(a) * 0.034
        z = -0.052 + abs(math.sin(a)) * 0.012
        ellipsoid("IrisStreak%d" % k, (x, -0.025, z), (0.0045, 0.004, 0.015), M["iris_light"], parent=g, seg=12, rings=8)
    # pupil
    ellipsoid("Pupil", (0, -0.024, -0.002), (0.021, 0.008, 0.035), M["pupil"], parent=g, seg=28, rings=14)
    ellipsoid("PupilCore", (0, -0.027, -0.006), (0.011, 0.005, 0.020), mat("PupilCore", "#1B1352", 0.3), parent=g, seg=20, rings=10)
    # catchlights
    ellipsoid("HiBig", (-0.024, -0.031, 0.034), (0.019, 0.006, 0.024), M["eye_hi"], parent=g, seg=24, rings=12)
    ellipsoid("HiSmall", (0.022, -0.031, -0.032), (0.008, 0.004, 0.011), M["eye_hi"], parent=g, seg=18, rings=10)
    ellipsoid("HiTiny", (0.027, -0.030, 0.018), (0.0045, 0.003, 0.006), M["eye_hi"], parent=g, seg=12, rings=8)
    # upper lash: thick tapered curved band hugging top of eye
    for sx in (-1, 1):
        pts, rs = [], []
        for i in range(13):
            t = i / 12.0
            x = -0.092 + 0.184 * t
            z = 0.068 + 0.028 * math.sin(math.pi * t) + 0.008 * (abs(x) / 0.09) ** 2
            pts.append((x, -0.027 - 0.003 * math.sin(math.pi * t), z))
        for i in range(13):
            t = i / 12.0
            base = math.sin(math.pi * t) ** 0.55
            thick = 0.008 + 0.010 * base
            if sx > 0:
                thick *= 0.85 + 0.35 * t
            else:
                thick *= 0.85 + 0.35 * (1 - t)
            rs.append(thick)
        sweep("UpperLash_%d" % sx, pts, rs, M["lash"], sides=8, ref=(0, 1, 0), flat=0.62, parent=g)
    # outer lash flick
    for sx in (-1, 1):
        sweep("LashFlick_%d" % sx, [(sx * 0.086, -0.026, 0.072), (sx * 0.102, -0.022, 0.081), (sx * 0.113, -0.015, 0.094)], [0.010, 0.007, 0.001], M["lash"], sides=7, flat=0.6, parent=g)
    # lower lash line (soft plum, thin)
    pts, rs = [], []
    for i in range(9):
        t = i / 8.0
        x = -0.052 + 0.104 * t
        z = -0.082 + 0.006 * (abs(x) / 0.052) ** 2
        pts.append((x, -0.016, z)); rs.append(0.0012 + 0.0018 * math.sin(math.pi * t))
    sweep("LowerLash", pts, rs, mat("LowerLash", "#7A577F", 0.7), sides=6, flat=0.6, parent=g)
    return g


def build_face(parent):
    # eyes
    for side in (-1, 1):
        x = side * 0.120
        z = 0.972
        y = head_surface_y(x, z, extra=0.000)
        yaw = math.atan2(x / (HA * HA), -y / (HB * HB))
        eg = build_eye(side)
        eg.parent = parent
        eg.location = (x, y + 0.004, z)
        eg.rotation_euler = (math.radians(-2), 0, yaw)
        # baby-fat lower lid subtle highlight
    # eyebrows (soft arcs on forehead)
    for side in (-1, 1):
        pts, rs = [], []
        for i in range(9):
            t = i / 8.0
            x = side * (0.070 + 0.092 * t)
            z = 1.090 + 0.015 * math.sin(math.pi * t) + 0.008 * t
            y = head_surface_y(x, z, extra=0.012)
            pts.append((x, y, z)); rs.append(0.0042 * (0.4 + 0.75 * math.sin(math.pi * t)))
        sweep("Brow_%d" % side, pts, rs, mat("Brow", "#6F7AD2", 0.72), sides=7, flat=0.55, parent=parent)
    # nose: tiny soft shadow dot + highlight
    face_patch("NoseShadow", 0.0, 0.918, 0.008, 0.006, 0.004, mat("NoseShadow", "#E9B6AC", 0.7, emit=0.04), extra=0.001, parent=parent)
    # blush: two soft ovals on cheeks
    for side in (-1, 1):
        x = side * 0.200; z = 0.900
        y = head_surface_y(x, z, extra=0.002)
        yaw = math.atan2(x / (HA * HA), -y / (HB * HB))
        ellipsoid("Blush_%d" % side, (x, y + 0.004, z), (0.046, 0.004, 0.024), M["blush"], rot=(0, 0, yaw), seg=24, rings=12, parent=parent)
        # 3 tiny blush lines
        for k in (-1, 0, 1):
            xx = x + k * 0.020 + side * 0.004
            yy = head_surface_y(xx, z + 0.002, extra=0.006)
            sweep("BlushTick_%d_%d" % (side, k), [(xx - 0.003, yy, z - 0.011), (xx + 0.003, yy, z + 0.012)], [0.0012, 0.0028], mat("BlushTick", "#E99AA9", 0.7, emit=0.03), sides=5, flat=0.6, parent=parent)
    # mouth: gentle closed smile (corners UP)
    pts, rs = [], []
    for i in range(13):
        t = i / 12.0
        x = -0.038 + 0.076 * t
        z = 0.852 - 0.013 * math.sin(math.pi * t)
        y = head_surface_y(x, z, extra=0.004)
        pts.append((x, y, z)); rs.append(0.0038 * (0.35 + 0.85 * math.sin(math.pi * t)))
    sweep("MouthLine", pts, rs, M["mouth"], sides=7, flat=0.65, parent=parent)
    # soft lower-lip highlight
    face_patch("LowerLip", 0.0, 0.846, 0.013, 0.0038, 0.002, mat("LipSoft", "#EFB0B6", 0.7, emit=0.04), extra=0.0002, parent=parent)
    # ears (mostly hidden, small hint)
    for side in (-1, 1):
        ellipsoid("Ear_%d" % side, (side * 0.292, 0.01, 0.955), (0.030, 0.022, 0.050), M["skin"], rot=(0, side * 0.2, 0), parent=parent, seg=18, rings=12)
    # neck
    capsule("Neck", (0, 0.005, 0.70), (0, 0.0, 0.79), 0.070, M["skin"], sides=24, parent=parent)


# ================================================================ HAIR
def strand(name, pts, radii, material, flat=0.62, sides=10, parent=None, ref=(0, 1, 0)):
    return sweep(name, pts, radii, material, sides=sides, ref=ref, flat=flat, parent=parent)


def build_hair_cap(parent):
    # scalp mass: slightly larger than head, shifted back/up, opening for face
    cap = ellipsoid("HairScalp", (0, 0.018, 1.022), (0.320, 0.285, 0.300), M["hair"], seg=64, rings=32, parent=parent)
    # cut away front-lower region so the face stays clear: shrink verts inside face window
    for v in cap.data.vertices:
        # local coords (already applied scale) -> world offsets from origin at loc? sphere created at loc with scale applied, verts are local around origin
        lx, ly, lz = v.co.x, v.co.y, v.co.z
        if ly < -0.02 and lz < 0.03:
            # pull inward/back in an elliptical window around face
            q = (lx / 0.27) ** 2 + ((lz + 0.08) / 0.24) ** 2
            if q < 1.0:
                f = (1.0 - q) ** 0.6
                # move backward (+y) and shrink to hide inside head
                v.co.y = ly + 0.20 * f
                v.co.x *= 1.0 - 0.10 * f
                v.co.z *= 1.0 - 0.04 * f
    cap.data.update()
    return cap


def build_hair(parent):
    build_hair_cap(parent)
    # ---------------- bangs (front fringe) — thick tapered locks sweeping from crown to just above eyes
    # each lock: (root near crown, mid points, tip), max radius
    # thin, ribbon-like overlapping fringe locks sweeping from crown to brow level
    bang_specs = [
        # name, [4 centerline points], width radius, material
        ("BangL_inner", [(0.020, -0.135, 1.306), (-0.025, -0.250, 1.228), (-0.050, -0.286, 1.135), (-0.036, -0.288, 1.052)], 0.032, "hair_light"),
        ("BangL_mid", [(-0.020, -0.128, 1.308), (-0.085, -0.240, 1.222), (-0.118, -0.282, 1.128), (-0.128, -0.284, 1.040)], 0.036, "hair"),
        ("BangL_mid2", [(-0.068, -0.115, 1.304), (-0.145, -0.224, 1.214), (-0.190, -0.272, 1.116), (-0.204, -0.278, 1.012)], 0.039, "hair_light"),
        ("BangL_temple", [(-0.120, -0.095, 1.298), (-0.205, -0.195, 1.200), (-0.258, -0.242, 1.092), (-0.272, -0.240, 0.975)], 0.041, "hair"),
        ("BangL_outer", [(-0.170, -0.070, 1.285), (-0.260, -0.160, 1.180), (-0.302, -0.205, 1.070), (-0.312, -0.200, 0.960)], 0.040, "hair_dark"),
        ("BangC", [(0.052, -0.132, 1.307), (0.070, -0.248, 1.228), (0.070, -0.286, 1.135), (0.052, -0.289, 1.048)], 0.033, "hair"),
        ("BangR_inner", [(0.092, -0.122, 1.306), (0.130, -0.238, 1.222), (0.152, -0.280, 1.126), (0.150, -0.284, 1.045)], 0.035, "hair_light"),
        ("BangR_mid", [(0.132, -0.108, 1.302), (0.198, -0.220, 1.212), (0.236, -0.268, 1.115), (0.245, -0.272, 1.020)], 0.039, "hair"),
        ("BangR_mid2", [(0.175, -0.092, 1.294), (0.258, -0.195, 1.198), (0.300, -0.240, 1.092), (0.308, -0.240, 0.985)], 0.041, "hair_light"),
        ("BangR_outer", [(0.215, -0.070, 1.278), (0.300, -0.158, 1.172), (0.338, -0.196, 1.060), (0.338, -0.185, 0.955)], 0.039, "hair_dark"),
        # signature wispy highlight strand crossing the forehead
        ("BangWisp", [(0.008, -0.175, 1.300), (-0.008, -0.268, 1.210), (0.002, -0.297, 1.128), (-0.018, -0.296, 1.072)], 0.016, "hair_hi"),
    ]
    for nm, pts, rmax, mname in bang_specs:
        rmax *= 1.28
        p0 = pts[0]
        tip = (pts[-1][0] + (pts[-1][0] - pts[-2][0]) * 0.45, pts[-1][1] - 0.002, pts[-1][2] - 0.050)
        pts2 = [(p0[0] * 0.55, p0[1] + 0.105, min(p0[2] + 0.028, 1.326))] + list(pts) + [tip]
        radii = [rmax * 0.15, rmax * 0.55, rmax * 0.92, rmax * 1.0, rmax * 0.74, rmax * 0.32, rmax * 0.02]
        strand(nm, pts2, radii, M[mname], flat=0.42, sides=12, parent=parent)
    # filler locks between main fringe strands (cover scalp gaps near the part)
    fillers = [
        ("FillL1", [(-0.045, -0.110, 1.318), (-0.075, -0.225, 1.240), (-0.088, -0.272, 1.165), (-0.082, -0.276, 1.105)], 0.028, "hair_dark"),
        ("FillL2", [(0.030, -0.108, 1.318), (0.035, -0.230, 1.238), (0.028, -0.276, 1.160), (0.020, -0.279, 1.100)], 0.026, "hair_light"),
        ("FillR1", [(0.105, -0.100, 1.315), (0.150, -0.222, 1.235), (0.170, -0.268, 1.160), (0.168, -0.273, 1.095)], 0.030, "hair_dark"),
        ("FillR2", [(0.180, -0.086, 1.305), (0.240, -0.205, 1.228), (0.268, -0.250, 1.145), (0.272, -0.255, 1.075)], 0.028, "hair"),
    ]
    for nm, pts, rmax, mname in fillers:
        strand(nm, pts, [rmax * 0.3, rmax * 0.9, rmax * 1.0, rmax * 0.6, 0.004], M[mname], flat=0.40, sides=10, parent=parent)
    # subtle shine streaks on fringe
    for sx, z0, z1, yy in [(-0.085, 1.225, 1.175, -0.286), (0.110, 1.235, 1.185, -0.284), (0.020, 1.240, 1.190, -0.282), (-0.170, 1.190, 1.145, -0.272)]:
        strand("BangShine", [(sx - 0.022, yy, z0), (sx, yy - 0.012, (z0 + z1) / 2), (sx + 0.020, yy, z1)], [0.002, 0.007, 0.002], M["hair_hi"], flat=0.30, sides=7, parent=parent)

    # crown-to-back locks covering the top/back of the scalp
    for sx in (-1, 1):
        strand("BackTop_%d_in" % sx, [(sx * 0.075, -0.060, 1.320), (sx * 0.095, 0.130, 1.288), (sx * 0.115, 0.270, 1.160), (sx * 0.125, 0.320, 0.960), (sx * 0.070, 0.318, 0.770), (sx * 0.095, 0.300, 0.610)], [0.040, 0.085, 0.095, 0.090, 0.070, 0.006], M["hair"], flat=0.55, sides=12, parent=parent)
        strand("BackTop_%d_out" % sx, [(sx * 0.150, -0.030, 1.305), (sx * 0.200, 0.140, 1.250), (sx * 0.235, 0.270, 1.110), (sx * 0.245, 0.305, 0.920), (sx * 0.220, 0.300, 0.730), (sx * 0.250, 0.275, 0.570)], [0.040, 0.086, 0.096, 0.088, 0.068, 0.006], M["hair_dark"], flat=0.58, sides=12, parent=parent)
    strand("BackTop_C", [(0.0, -0.060, 1.322), (0.0, 0.150, 1.300), (0.0, 0.295, 1.170), (0.0, 0.335, 0.980), (0.0, 0.330, 0.790), (0.0, 0.310, 0.620)], [0.040, 0.090, 0.100, 0.090, 0.070, 0.006], M["hair_light"], flat=0.55, sides=12, parent=parent)

    # ---------------- side locks framing the face, falling to chest with inward curl
    for side in (-1, 1):
        strand("SideLock_front_%d" % side, [
            (side * 0.275, -0.105, 1.200), (side * 0.338, -0.122, 1.080), (side * 0.350, -0.130, 0.930),
            (side * 0.332, -0.120, 0.790), (side * 0.305, -0.110, 0.660), (side * 0.320, -0.100, 0.590)], [0.045, 0.058, 0.062, 0.055, 0.040, 0.004], M["hair"], flat=0.62, sides=12, parent=parent)
        strand("SideLock_mid_%d" % side, [
            (side * 0.290, -0.050, 1.190), (side * 0.350, -0.070, 1.060), (side * 0.365, -0.080, 0.900),
            (side * 0.350, -0.090, 0.760), (side * 0.330, -0.085, 0.620), (side * 0.360, -0.060, 0.530)], [0.050, 0.064, 0.070, 0.062, 0.044, 0.004], M["hair_dark"], flat=0.66, sides=12, parent=parent)

    # ---------------- long wavy back hair: multiple big waves spreading left/right/back
    # outer left waves (viewer left)
    back_wave_specs = [
        # viewer-left outer silhouette (two flowing wings)
        dict(name="WaveL_outer1", pts=[(-0.260, 0.110, 1.000), (-0.350, 0.090, 0.880), (-0.430, 0.060, 0.760), (-0.455, 0.030, 0.630), (-0.400, 0.010, 0.520), (-0.430, -0.010, 0.430), (-0.470, -0.010, 0.360)], r=0.090, mat="hair"),
        dict(name="WaveL_outer2", pts=[(-0.285, 0.170, 0.960), (-0.380, 0.160, 0.840), (-0.450, 0.140, 0.710), (-0.465, 0.110, 0.580), (-0.390, 0.080, 0.480), (-0.420, 0.060, 0.385), (-0.450, 0.050, 0.320)], r=0.080, mat="hair_dark"),
        dict(name="WaveL_outer3", pts=[(-0.305, 0.060, 0.920), (-0.410, 0.020, 0.800), (-0.500, -0.020, 0.680), (-0.505, -0.040, 0.550), (-0.440, -0.055, 0.470), (-0.475, -0.065, 0.385)], r=0.070, mat="hair_light"),
        # viewer-right outer silhouette
        dict(name="WaveR_outer1", pts=[(0.265, 0.110, 1.000), (0.350, 0.090, 0.880), (0.435, 0.060, 0.755), (0.455, 0.030, 0.625), (0.405, 0.010, 0.520), (0.435, -0.010, 0.430), (0.475, -0.010, 0.360)], r=0.090, mat="hair"),
        dict(name="WaveR_outer2", pts=[(0.290, 0.170, 0.960), (0.385, 0.160, 0.840), (0.455, 0.140, 0.710), (0.465, 0.110, 0.580), (0.395, 0.080, 0.480), (0.425, 0.060, 0.385), (0.455, 0.050, 0.320)], r=0.080, mat="hair_dark"),
        dict(name="WaveR_outer3", pts=[(0.310, 0.060, 0.920), (0.412, 0.020, 0.800), (0.505, -0.020, 0.680), (0.510, -0.040, 0.550), (0.445, -0.055, 0.470), (0.480, -0.065, 0.385)], r=0.070, mat="hair_light"),
        # back curtain locks (behind body, in +Y plane)
        dict(name="BackL1", pts=[(-0.220, 0.235, 1.020), (-0.275, 0.270, 0.880), (-0.300, 0.285, 0.740), (-0.270, 0.285, 0.600), (-0.230, 0.275, 0.480), (-0.255, 0.260, 0.390)], r=0.085, mat="hair_dark"),
        dict(name="BackC1", pts=[(-0.080, 0.255, 1.020), (-0.100, 0.300, 0.860), (-0.115, 0.315, 0.700), (-0.090, 0.310, 0.560), (-0.060, 0.295, 0.450), (-0.090, 0.280, 0.365)], r=0.085, mat="hair"),
        dict(name="BackC2", pts=[(0.075, 0.255, 1.020), (0.095, 0.300, 0.860), (0.110, 0.315, 0.700), (0.085, 0.310, 0.560), (0.055, 0.295, 0.450), (0.085, 0.280, 0.365)], r=0.085, mat="hair"),
        dict(name="BackR1", pts=[(0.220, 0.235, 1.020), (0.280, 0.270, 0.880), (0.305, 0.285, 0.740), (0.275, 0.285, 0.600), (0.235, 0.275, 0.480), (0.260, 0.260, 0.390)], r=0.085, mat="hair_dark"),
        # front-shoulder flowing locks (over sleeves)
        dict(name="FrontL1", pts=[(-0.240, -0.060, 1.050), (-0.330, -0.100, 0.900), (-0.390, -0.110, 0.770), (-0.335, -0.120, 0.650), (-0.380, -0.110, 0.540), (-0.430, -0.090, 0.470)], r=0.062, mat="hair_light"),
        dict(name="FrontR1", pts=[(0.245, -0.060, 1.050), (0.335, -0.100, 0.900), (0.395, -0.110, 0.770), (0.345, -0.120, 0.650), (0.390, -0.110, 0.540), (0.440, -0.090, 0.470)], r=0.062, mat="hair_light"),
    ]
    for w in back_wave_specs:
        n = len(w["pts"])
        rr = [w["r"] * 0.60, w["r"] * 0.95, w["r"] * 1.0, w["r"] * 0.92, w["r"] * 0.72, w["r"] * 0.42, w["r"] * 0.04] if n == 7 else [w["r"] * 0.62, w["r"] * 0.98, w["r"] * 0.98, w["r"] * 0.85, w["r"] * 0.62, w["r"] * 0.05]
        strand(w["name"], w["pts"], rr[:n], M[w["mat"]], flat=0.72, sides=12, parent=parent)
    # hair shine arcs on the crown
    for k in range(5):
        x = -0.16 + k * 0.08
        z = 1.255 - abs(x) * 0.35
        y = -0.20 + abs(x) * 0.45
        strand("CrownShine%d" % k, [(x - 0.025, y - 0.02, z + 0.01), (x, y - 0.045, z + 0.02), (x + 0.025, y - 0.02, z + 0.01)], [0.003, 0.008, 0.003], M["hair_hi"], flat=0.35, sides=7, parent=parent)


# ================================================================ HAT
def build_badge(name, loc, r, parent, rot=(math.radians(90), 0, 0), with_qwen=True):
    """Round Qwen emblem: blue enamel disc, white stylized swirl/loop mark."""
    g = empty(name, loc, rot, parent=parent)
    disc("BadgeRim", (0, 0, 0), r * 1.10, r * 0.18, M["gold"], parent=g)
    disc("BadgeBlue", (0, 0, r * 0.055), r * 0.96, r * 0.16, M["blue"], parent=g)
    disc("BadgeInner", (0, 0, r * 0.125), r * 0.84, r * 0.09, mat("BadgeEnamel", "#3F55D0", 0.25, emit=0.12, coat=0.4), parent=g)
    if with_qwen:
        # Qwen mark: stylized white knot — 4 loops + center diamond
        zoff = r * 0.19
        for k in range(4):
            a = math.radians(45 + k * 90)
            ellipsoid("QwenLoop%d" % k, (math.cos(a) * r * 0.34, math.sin(a) * r * 0.34, zoff), (r * 0.32, r * 0.185, r * 0.085), M["white"], rot=(0, 0, a), parent=g, seg=18, rings=10)
        ellipsoid("QwenCore", (0, 0, zoff + r * 0.03), (r * 0.24, r * 0.24, r * 0.09), M["blue"], parent=g, seg=18, rings=10)
    return g


def build_hat(parent):
    """Tilted navy beret/cap on viewer-left top of head, white ruffled brim, gold trim, badge + bow + tassel."""
    hg = empty("HatGroup", (-0.085, 0.015, 1.282), (math.radians(-6), math.radians(-24), math.radians(8)), parent=parent)
    # cap body: flattened dome built from lathe-like curved shell (local, tilted with group)
    prof = [(0.010, 0.010), (0.012, 0.095), (0.020, 0.155), (0.045, 0.192), (0.085, 0.200), (0.125, 0.170), (0.150, 0.095), (0.158, 0.020)]
    cap = lathe("HatCap", prof, M["robe"], seg=48, y_scale=0.86, parent=hg)
    # gold piping along top and bottom
    torus("HatTrimBase", (0, 0, 0.020), 0.158, 0.007, M["gold"], scale=(1, 0.86, 1), parent=hg)
    torus("HatTrimTop", (0, 0, 0.122), 0.168, 0.005, M["gold_soft"], scale=(1, 0.86, 1), parent=hg)
    # dashed gold decoration around crown
    for k in range(18):
        a = math.tau * k / 18
        xx, yy = math.cos(a) * 0.168, math.sin(a) * 0.145
        ellipsoid("HatDash%d" % k, (xx, yy, 0.088), (0.007, 0.013, 0.004), M["gold"], rot=(0, 0, a + math.pi / 2), parent=hg, seg=8, rings=6)
    # white ruffled brim (front-left sweep of scalloped puffs)
    for k in range(11):
        t = k / 10.0
        a = math.radians(-150 + 170 * t)
        rx, ry = 0.178, 0.152
        xx, yy = math.cos(a) * rx, math.sin(a) * ry
        rp = 0.023 + 0.006 * math.sin(math.pi * t)
        ellipsoid("HatRuffle%d" % k, (xx, yy, 0.012 - 0.006 * math.sin(math.pi * t)), (rp, rp * 0.95, rp * 0.78), M["white"], rot=(0, 0, a), parent=hg, seg=16, rings=10)
    # inner white crown band
    torus("HatBand", (0, 0, 0.004), 0.148, 0.018, M["white"], scale=(1, 0.86, 0.8), parent=hg)
    # badge on front-left side of cap (faces front -Y)
    build_badge("HatBadge", (-0.118, -0.142, 0.050), 0.062, hg, rot=(math.radians(84), math.radians(-4), math.radians(-38)))
    # white bow below-left of badge
    bow = empty("HatBow", (-0.195, -0.105, -0.018), (0, 0, math.radians(-30)), parent=hg)
    for sx in (-1, 1):
        ellipsoid("BowLoop%d" % sx, (sx * 0.052, 0, 0.012 - sx * 0.006), (0.050, 0.022, 0.030), M["white"], rot=(0, sx * 0.35, sx * 0.15), parent=bow, seg=20, rings=12)
        ellipsoid("BowLoopIn%d" % sx, (sx * 0.040, -0.014, 0.008), (0.026, 0.010, 0.016), M["white_soft"], rot=(0, sx * 0.35, sx * 0.15), parent=bow, seg=16, rings=8)
        # ribbon tails
        sweep("BowTail%d" % sx, [(sx * 0.012, -0.002, -0.010), (sx * 0.045, -0.012, -0.075), (sx * 0.085, -0.020, -0.135), (sx * 0.095, -0.015, -0.175)], [0.016, 0.024, 0.022, 0.006], M["white"], sides=8, flat=0.35, parent=bow)
        # gold edging on tail tip
    disc("BowCenter", (0, -0.024, 0.0), 0.026, 0.018, M["gold"], rot=(math.radians(90), 0, 0), parent=bow)
    disc("BowGem", (0, -0.036, 0.0), 0.013, 0.012, M["blue"], rot=(math.radians(90), 0, 0), parent=bow)
    # dangling blue diamond + tassel from hat bow (hangs outside tilt: make separate top-level group)
    hang = empty("HatHang", (-0.345, -0.115, 1.235), (0, 0, 0), parent=parent)
    sweep("HangString", [(0.0, 0, 0), (0.005, -0.005, -0.055), (0.0, -0.005, -0.095)], 0.0055, M["gold"], sides=6, parent=hang)
    ellipsoid("HangRing", (0.0, -0.006, -0.115), (0.028, 0.010, 0.032), M["gold"], parent=hang, seg=20, rings=10)
    ellipsoid("HangRingIn", (0.0, -0.014, -0.115), (0.016, 0.006, 0.019), M["white"], parent=hang, seg=16, rings=10)
    ellipsoid("HangDiamond", (0.005, -0.008, -0.175), (0.022, 0.014, 0.034), M["blue"], parent=hang, seg=16, rings=10)
    disc("HangCap", (0.005, -0.008, -0.225), 0.018, 0.022, M["gold"], parent=hang)
    for k in range(7):
        a = math.tau * k / 7
        x0, y0 = 0.005 + math.cos(a) * 0.010, -0.008 + math.sin(a) * 0.008
        sweep("HangTassel%d" % k, [(x0, y0, -0.235), (x0 + math.cos(a) * 0.004, y0 + math.sin(a) * 0.002, -0.30), (x0 - math.cos(a) * 0.002, y0, -0.365)], [0.006, 0.008, 0.002], M["tassel"], sides=6, parent=hang)


# ================================================================ BODY & OUTFIT
def interp_profile(prof, z):
    """prof: list of (z, r) sorted ascending z or descending; linear interp."""
    pts = sorted(prof)
    if z <= pts[0][0]:
        return pts[0][1]
    if z >= pts[-1][0]:
        return pts[-1][1]
    for i in range(len(pts) - 1):
        z0, r0 = pts[i]; z1, r1 = pts[i + 1]
        if z0 <= z <= z1:
            t = (z - z0) / (z1 - z0)
            return r0 + (r1 - r0) * t
    return pts[-1][1]


UNDER_PROF = [(0.135, 0.358), (0.17, 0.350), (0.24, 0.326), (0.34, 0.276), (0.44, 0.212), (0.52, 0.152)]
BLUE_PROF = [(0.210, 0.362), (0.26, 0.336), (0.34, 0.296), (0.44, 0.226), (0.52, 0.160)]
Y_SQUASH = 0.88


def apron_y(x, z, extra=0.0):
    r = max(interp_profile(UNDER_PROF, z), interp_profile(BLUE_PROF, z)) + 0.022
    return -Y_SQUASH * math.sqrt(max(r * r - x * x, 0.0)) - 0.006 - extra


def ring_at(name, loc, tangent, major, minor, material, parent=None, minor_seg=8, major_seg=48):
    t = Vector(tangent).normalized()
    rot = t.to_track_quat("Z", "Y").to_euler()
    return torus(name, loc, major, minor, material, rot=rot, major_seg=major_seg, minor_seg=minor_seg, parent=parent)


def build_legs_and_shoes(parent):
    for sx in (-1, 1):
        x = sx * 0.095
        # sock / ankle
        capsule("Sock_%d" % sx, (x, 0.0, 0.085), (x, 0.01, 0.20), 0.052, M["sock"], sides=18, parent=parent)
        # sock cuff ruffle
        torus("SockFrill_%d" % sx, (x, 0.0, 0.135), 0.055, 0.012, M["lace"], scale=(1, 1, 0.8), parent=parent, major_seg=24)
        # shoe body
        ellipsoid("Shoe_%d" % sx, (x, -0.040, 0.045), (0.070, 0.108, 0.050), M["shoe"], parent=parent, seg=28, rings=14)
        ellipsoid("ShoeToe_%d" % sx, (x, -0.105, 0.036), (0.058, 0.055, 0.036), M["shoe"], parent=parent, seg=20, rings=10)
        # sole
        ellipsoid("Sole_%d" % sx, (x, -0.045, 0.010), (0.072, 0.112, 0.012), M["robe_dark"], parent=parent, seg=24, rings=8)
        # strap across instep
        sweep("ShoeStrap_%d" % sx, [(x - 0.060, -0.035, 0.062), (x, -0.060, 0.088), (x + 0.060, -0.035, 0.062)], [0.010, 0.012, 0.010], M["blue_deep"], sides=8, flat=0.6, parent=parent)
        # gold flower buckle
        disc("ShoeGem_%d" % sx, (x, -0.083, 0.082), 0.017, 0.010, M["gold"], rot=(math.radians(28), 0, 0), parent=parent)
        for k in range(5):
            a = k * math.tau / 5
            ellipsoid("ShoePetal_%d_%d" % (sx, k), (x + math.cos(a) * 0.014, -0.086, 0.084 + math.sin(a) * 0.014), (0.009, 0.006, 0.009), M["white"], parent=parent, seg=8, rings=6)


def build_skirt(parent):
    # ---- white pleated underdress
    prof_under = [(z, r) for z, r in sorted(UNDER_PROF, reverse=True)] + [(0.125, 0.356)]
    lathe("SkirtWhitePleated", prof_under, M["white"], seg=96, y_scale=Y_SQUASH, pleat_k=18, pleat_amp=0.030, hem_wave=0.008, hem_k=18, parent=parent)
    # white hem lace line
    # ---- blue pleated overskirt
    prof_blue = [(z, r) for z, r in sorted(BLUE_PROF, reverse=True)]
    lathe("SkirtBluePleated", prof_blue, M["blue_deep"], seg=96, y_scale=Y_SQUASH, pleat_k=14, pleat_amp=0.036, hem_wave=0.006, hem_k=14, parent=parent)
    # white + gold hem bands (follow the blue skirt hem)
    torus("BlueHemWhite", (0, 0, 0.214), 0.356, 0.011, M["white"], scale=(1, Y_SQUASH, 0.75), parent=parent, major_seg=96)
    torus("BlueHemGold", (0, 0, 0.232), 0.345, 0.0045, M["gold"], scale=(1, Y_SQUASH, 0.8), parent=parent, major_seg=96)
    torus("BlueHemGold2", (0, 0, 0.246), 0.339, 0.0035, M["gold"], scale=(1, Y_SQUASH, 0.8), parent=parent, major_seg=96)
    # white lace trim on underdress
    torus("WhiteHemLace", (0, 0, 0.132), 0.357, 0.012, M["lace"], scale=(1, Y_SQUASH, 0.8), parent=parent, major_seg=96)
    for k in range(36):
        a = math.tau * k / 36
        xx = 0.360 * math.sin(a); yy = -0.360 * Y_SQUASH * math.cos(a)
        ellipsoid("WhiteHemScallop%d" % k, (xx, yy, 0.120), (0.022, 0.018, 0.014), M["lace"], rot=(0, 0, a), parent=parent, seg=10, rings=6)

    # ---- white apron front panel (custom curved grid)
    rows, cols = 16, 11
    verts, faces = [], []
    for j in range(rows):
        tz = j / (rows - 1)
        z = 0.520 + (0.185 - 0.520) * tz
        w = 0.095 + (0.190 - 0.095) * (tz ** 1.15)
        for i in range(cols):
            tx = -1 + 2 * i / (cols - 1)
            x = w * tx
            # slight scalloped bottom edge
            zz = z + (0.010 * math.cos(tx * math.pi * 2.0) if j == rows - 1 else 0)
            verts.append((x, apron_y(x, z), zz))
    for j in range(rows - 1):
        for i in range(cols - 1):
            a = j * cols + i
            faces.append((a, a + 1, a + cols + 1, a + cols))
    apron = finish_mesh("ApronPanel", verts, faces, M["white"], True, parent)
    mod = apron.modifiers.new("Solidify", "SOLIDIFY"); mod.thickness = 0.008; mod.offset = 0.0
    sub = apron.modifiers.new("Subsurf", "SUBSURF"); sub.levels = 1; sub.render_levels = 1

    # apron gold/white border piping
    def strip(name, pts, r, m):
        sweep(name, pts, r, m, sides=7, flat=0.7, parent=parent)
    for sx in (-1, 1):
        edge = []
        for j in range(10):
            tz = j / 9.0
            z = 0.518 + (0.188 - 0.518) * tz
            w = 0.095 + (0.190 - 0.095) * (tz ** 1.15)
            x = sx * w
            edge.append((x, apron_y(x, z, 0.006), z))
        strip("ApronEdge_%d" % sx, edge, 0.0065, M["gold_soft"])
    hem = []
    for i in range(13):
        tx = -1 + 2 * i / 12.0
        x = 0.190 * tx
        z = 0.186 + 0.010 * math.cos(tx * math.pi * 2.0)
        hem.append((x, apron_y(x, z, 0.006), z))
    strip("ApronHem", hem, 0.007, M["gold_soft"])

    # ---- blue floral embroidery (line-art geometry on the apron)
    thread = mat("EmbroideryBlue", "#8194E8", 0.55, emit=0.06)
    thread2 = mat("EmbroideryBlue2", "#9CACF2", 0.55, emit=0.06)

    def emb_line(name, pts_xz, r=0.0036, m=thread):
        pts = [(x, apron_y(x, z, 0.014), z) for x, z in pts_xz]
        sweep(name, pts, r, m, sides=6, flat=0.55, parent=parent)

    def flower(name, cx, cz, s, rot=0.0, m=thread):
        for k in range(5):
            a = rot + k * math.tau / 5
            ox, oz = cx + math.cos(a) * s * 0.62, cz + math.sin(a) * s * 0.62
            loop = []
            for i in range(11):
                th = math.tau * i / 10.0
                # teardrop petal pointing outward
                px = math.cos(th) * 0.34 * s
                pz = math.sin(th) * 0.26 * s + 0.30 * s
                # rotate petal radially
                rx = ox + px * math.cos(a) - pz * math.sin(a)
                rz = oz + px * math.sin(a) + pz * math.cos(a)
                loop.append((rx, rz))
            emb_line(name + "_p%d" % k, loop, 0.0032, m)
        emb_line(name + "_c", [(cx + math.cos(t) * s * 0.16, cz + math.sin(t) * s * 0.16) for t in [i * math.tau / 8 for i in range(9)]], 0.003, m)

    # stems and leaves
    emb_line("EmbStemA", [(-0.145, 0.215), (-0.125, 0.250), (-0.115, 0.285), (-0.100, 0.320), (-0.090, 0.355)], 0.0042, thread2)
    emb_line("EmbStemB", [(-0.070, 0.215), (-0.065, 0.245), (-0.050, 0.270), (-0.040, 0.300)], 0.0036, thread2)
    emb_line("EmbStemC", [(0.130, 0.225), (0.118, 0.262), (0.105, 0.300), (0.090, 0.328)], 0.0042, thread2)
    emb_line("EmbStemD", [(0.055, 0.215), (0.050, 0.245), (0.040, 0.275), (0.028, 0.300)], 0.0034, thread2)
    for nm, cx, cz, s, rot in [("EmbFlowerL", -0.100, 0.335, 0.042, 0.2), ("EmbFlowerL2", -0.060, 0.265, 0.032, 0.6), ("EmbFlowerR", 0.095, 0.330, 0.040, 0.9), ("EmbFlowerR2", 0.035, 0.272, 0.030, 0.3), ("EmbFlowerMini", -0.140, 0.250, 0.024, 0.4)]:
        flower(nm, cx, cz, s, rot)
    # leaves
    for nm, cx, cz, ang in [("Leaf1", -0.130, 0.255, -0.9), ("Leaf2", -0.082, 0.300, 0.6), ("Leaf3", 0.120, 0.270, -2.2), ("Leaf4", 0.072, 0.300, 2.4)]:
        loop = [(cx + math.cos(t) * 0.026 * math.cos(ang) - math.sin(t) * 0.010 * math.sin(ang) * 2, cz + math.cos(t) * 0.026 * math.sin(ang) + math.sin(t) * 0.010 * math.cos(ang) * 2) for t in [i * math.tau / 8 for i in range(9)]]
        emb_line(nm, loop, 0.003, thread2)


def build_torso_and_collar(parent):
    # white bodice
    prof = [(0.72, 0.100), (0.70, 0.130), (0.66, 0.145), (0.60, 0.153), (0.54, 0.150), (0.48, 0.154)]
    lathe("Bodice", prof, M["white"], seg=64, y_scale=0.82, parent=parent)
    # navy corset-ish side panels? skip; front placket
    for z, hh in [(0.64, 0.055), (0.60, 0.050), (0.56, 0.050)]:
        pass
    # center placket strip with gold lines
    plk = []
    for z in [0.69, 0.65, 0.61, 0.57, 0.53, 0.50]:
        r = interp_profile([(0.48, 0.154), (0.54, 0.150), (0.60, 0.153), (0.66, 0.145), (0.70, 0.130)], z)
        plk.append((0.0, -0.82 * r - 0.010, z))
    sweep("Placket", plk, 0.032, M["white"], sides=10, flat=0.28, parent=parent)
    for sx in (-1, 1):
        pts = [(sx * 0.028, p[1] - 0.008, p[2]) for p in plk]
        sweep("PlacketGold_%d" % sx, pts, 0.0045, M["gold"], sides=6, flat=0.7, parent=parent)
    # tiny gold frog buttons across chest
    for k, z in enumerate([0.665, 0.625, 0.585, 0.548]):
        r = interp_profile([(0.48, 0.154), (0.54, 0.150), (0.60, 0.153), (0.66, 0.145), (0.70, 0.130)], z)
        yy = -0.82 * r - 0.022
        sweep("FrogButton_%d" % k, [(-0.040, yy + 0.008, z), (0.0, yy, z), (0.040, yy + 0.008, z)], [0.006, 0.009, 0.006], M["gold"], sides=8, parent=parent)
        ellipsoid("FrogKnot_%d" % k, (0, yy - 0.002, z), (0.012, 0.008, 0.010), M["blue"], parent=parent, seg=12, rings=8)

    # stand collar
    lathe("StandCollar", [(0.705, 0.100), (0.735, 0.090), (0.760, 0.084), (0.768, 0.080)], M["white"], seg=48, y_scale=0.92, parent=parent)
    torus("CollarGold", (0, 0, 0.762), 0.084, 0.006, M["gold"], scale=(1, 0.92, 1), parent=parent, major_seg=48)
    # V-split front on collar: tiny white fold collar wings
    for sx in (-1, 1):
        sweep("CollarWing_%d" % sx, [(sx * 0.070, -0.080, 0.745), (sx * 0.085, -0.118, 0.715), (sx * 0.040, -0.140, 0.688), (sx * 0.008, -0.150, 0.678)], [0.020, 0.032, 0.024, 0.012], M["white"], sides=8, flat=0.32, parent=parent)
        sweep("CollarWingTrim_%d" % sx, [(sx * 0.076, -0.115, 0.720), (sx * 0.040, -0.140, 0.694), (sx * 0.010, -0.152, 0.684)], 0.0055, M["gold"], sides=6, flat=0.6, parent=parent)
    # necklace chain + blue gem pendant
    for sx in (-1, 1):
        sweep("NeckChain_%d" % sx, [(sx * 0.078, -0.065, 0.735), (sx * 0.062, -0.115, 0.710), (sx * 0.030, -0.150, 0.688), (0, -0.163, 0.676)], 0.0055, M["gold"], sides=6, parent=parent)
    ellipsoid("NeckGem", (0, -0.166, 0.660), (0.022, 0.012, 0.028), mat("GemBlue", "#4462EF", 0.18, emit=0.25, coat=0.4), parent=parent, seg=20, rings=12)
    torus("NeckGemFrame", (0, -0.166, 0.660), 0.026, 0.005, M["gold"], rot=(math.radians(90), 0, 0), scale=(1, 1.15, 1), parent=parent, major_seg=24, minor_seg=8)


def build_cape(parent):
    # navy outer robe back / side panels, open at the front
    arc0, arc1 = math.radians(42), math.radians(318)
    prof = [(0.705, 0.160), (0.66, 0.205), (0.58, 0.245), (0.48, 0.280), (0.38, 0.310), (0.295, 0.332)]
    lathe("NavyCape", prof, M["robe"], seg=84, y_scale=0.86, arc=(arc0, arc1), parent=parent)
    # navy shoulder mantle collar (short, with gold edge)
    prof2 = [(0.71, 0.165), (0.675, 0.215), (0.63, 0.235), (0.60, 0.240)]
    lathe("NavyMantle", prof2, M["robe_dark"], seg=72, y_scale=0.85, arc=(math.radians(30), math.radians(330)), parent=parent)
    # gold trim along mantle bottom and cape outer edges + hem
    for nm, z, r in [("MantleTrim", 0.602, 0.242), ("CapeHemGold", 0.300, 0.334), ("CapeHemGold2", 0.322, 0.324)]:
        pts = []
        for i in range(49):
            a = arc0 + (arc1 - arc0) * i / 48.0
            # keep trim on back/side only for mantle
            if nm == "MantleTrim":
                a = math.radians(34) + math.radians(292) * i / 48.0
            pts.append((r * math.sin(a), -r * math.cos(a) * 0.86, z))
        sweep(nm, pts, 0.0075 if "Trim" in nm or "Gold" in nm else 0.006, M["gold"], sides=7, flat=0.55, parent=parent)
    # gold cloud/meander motifs on the cape hem: small arcs
    for k in range(10):
        a = math.radians(60 + k * 24)
        x = 0.31 * math.sin(a); y = -0.31 * math.cos(a) * 0.86
        nx, ny = math.sin(a), -math.cos(a)
        tang = (math.cos(a), math.sin(a) * 0.86, 0)
        # little squared spiral approximated by short polyline projected slightly outside
        base = Vector((x, y, 0.350))
        nrm = Vector((math.sin(a), -math.cos(a) * 0.86, 0)).normalized()
        tg = Vector((math.cos(a), math.sin(a) * 0.86, 0)).normalized()
        path = []
        for u, v in [(-0.030, 0), (-0.030, 0.028), (0.020, 0.028), (0.020, -0.022), (-0.012, -0.022), (-0.012, 0.006), (0.004, 0.006)]:
            p = base + tg * u + Vector((0, 0, 1)) * v + nrm * 0.010
            path.append(tuple(p))
        sweep("CapeMeander%d" % k, path, 0.0042, M["gold_soft"], sides=5, parent=parent)


def build_sleeves(parent):
    for sx in (-1, 1):
        # bell sleeve body
        pts = [(sx * 0.150, 0.010, 0.665), (sx * 0.255, 0.000, 0.635), (sx * 0.360, -0.015, 0.560), (sx * 0.435, -0.035, 0.475), (sx * 0.465, -0.045, 0.415)]
        radii = [0.082, 0.112, 0.132, 0.150, 0.162]
        sleeve = sweep("Sleeve_%d" % sx, pts, radii, M["robe"], sides=24, flat=0.85, parent=parent)
        # upper sleeve band (navy dark + gold) near shoulder
        T1 = Vector((sx * 0.68, -0.05, -0.73)).normalized()
        ring_at("SleeveBandDark_%d" % sx, (sx * 0.235, 0.008, 0.642), T1, 0.116, 0.010, M["robe_dark"], parent)
        ring_at("SleeveBandGold_%d" % sx, (sx * 0.300, 0.000, 0.612), T1, 0.128, 0.006, M["gold"], parent)
        # cuff opening facing outward-down
        Tc = Vector((sx * 0.50, -0.12, -0.86)).normalized()
        cuff_c = Vector((sx * 0.465, -0.045, 0.415))
        ring_at("SleeveCuffGold_%d" % sx, cuff_c - Tc * 0.002, Tc, 0.160, 0.008, M["gold"], parent)
        ring_at("SleeveCuffBlue_%d" % sx, cuff_c - Tc * 0.020, Tc, 0.165, 0.012, M["blue"], parent)
        ring_at("SleeveCuffGold2_%d" % sx, cuff_c - Tc * 0.014, Tc, 0.163, 0.005, M["gold"], parent)
        # white inner lining visible inside cuff
        sweep("SleeveLining_%d" % sx, [tuple(cuff_c + Tc * 0.006), tuple(cuff_c - Tc * 0.055)], [0.152, 0.120], M["white"], sides=24, flat=0.85, parent=parent)
        # long draped sleeve tail hanging down under the cuff
        tpts = [(sx * 0.440, 0.000, 0.430), (sx * 0.470, 0.005, 0.350), (sx * 0.480, 0.005, 0.270), (sx * 0.450, 0.000, 0.225)]
        sweep("SleeveTail_%d" % sx, tpts, [0.140, 0.150, 0.130, 0.020], M["robe"], sides=20, flat=0.52, parent=parent)
        # wide white inner band near wrist
        ring_at("SleeveInnerWhiteBand_%d" % sx, cuff_c - Tc * 0.032, Tc, 0.164, 0.007, M["white"], parent)
        # hand (palm + thumb)
        hand_c = (sx * 0.468, -0.085, 0.408)
        ellipsoid("Hand_%d" % sx, hand_c, (0.050, 0.038, 0.058), M["skin"], rot=(0.1, sx * 0.25, 0), parent=parent, seg=22, rings=12)
        ellipsoid("Thumb_%d" % sx, (sx * 0.430, -0.118, 0.425), (0.022, 0.018, 0.032), M["skin"], rot=(0, sx * 0.6, 0), parent=parent, seg=14, rings=8)


def build_waist(parent):
    # blue sash
    torus("WaistSash", (0, 0, 0.505), 0.158, 0.022, M["blue"], scale=(1, 0.84, 0.72), parent=parent, major_seg=64)
    torus("WaistSashGold", (0, 0, 0.505), 0.170, 0.005, M["gold"], scale=(1, 0.84, 0.72), parent=parent, major_seg=64)
    # big bow at front
    for sx in (-1, 1):
        ellipsoid("WaistBowLoop_%d" % sx, (sx * 0.090, -0.182, 0.512), (0.088, 0.036, 0.054), M["blue"], rot=(0.05, sx * -0.18, sx * 0.28), parent=parent, seg=24, rings=14)
        ellipsoid("WaistBowLoopIn_%d" % sx, (sx * 0.082, -0.205, 0.508), (0.050, 0.020, 0.030), M["blue_light"], rot=(0.05, sx * -0.18, sx * 0.28), parent=parent, seg=20, rings=12)
        # tails
        sweep("WaistBowTail_%d" % sx, [(sx * 0.020, -0.196, 0.492), (sx * 0.060, -0.215, 0.420), (sx * 0.085, -0.230, 0.345), (sx * 0.105, -0.235, 0.290)], [0.030, 0.040, 0.036, 0.008], M["blue"], sides=10, flat=0.30, parent=parent)
        sweep("WaistBowTailTrim_%d" % sx, [(sx * 0.090, -0.240, 0.315), (sx * 0.102, -0.241, 0.292)], 0.010, M["gold"], sides=6, flat=0.4, parent=parent)
    # center Qwen medallion
    build_badge("WaistBadge", (0, -0.222, 0.505), 0.055, parent, rot=(math.radians(90), 0, math.radians(0)))
    # thin gold cord around apron waistline
    torus("ApronGoldCord", (0, -0.005, 0.478), 0.170, 0.0055, M["gold"], scale=(1, 0.84, 1), parent=parent, major_seg=64)
    # hanging gold chain with blue tassel on viewer-right
    chain_pts = [(0.105, -0.190, 0.490), (0.155, -0.215, 0.435), (0.150, -0.230, 0.360), (0.135, -0.235, 0.300)]
    sweep("WaistChain", chain_pts, 0.006, M["gold"], sides=6, parent=parent)
    ellipsoid("ChainDiamond", (0.135, -0.238, 0.288), (0.020, 0.012, 0.030), M["blue"], parent=parent, seg=14, rings=10)
    disc("ChainCap", (0.135, -0.238, 0.250), 0.017, 0.020, M["gold"], parent=parent)
    for k in range(7):
        a = math.tau * k / 7
        x0, y0 = 0.135 + math.cos(a) * 0.009, -0.238 + math.sin(a) * 0.006
        sweep("ChainTassel%d" % k, [(x0, y0, 0.242), (x0 + math.cos(a) * 0.004, y0, 0.195), (x0 - math.cos(a) * 0.003, y0, 0.152)], [0.006, 0.008, 0.002], M["tassel"], sides=6, parent=parent)


def build_braid(parent):
    # thick side braid falling from character-left (viewer right) ear over shoulder to waist
    ctrl = [(0.250, -0.140, 0.960), (0.250, -0.195, 0.870), (0.235, -0.225, 0.770), (0.210, -0.238, 0.670), (0.185, -0.240, 0.575), (0.170, -0.238, 0.490)]
    # resample polyline smooth
    pts = []
    for i in range(len(ctrl) - 1):
        p0 = Vector(ctrl[max(i - 1, 0)]); p1 = Vector(ctrl[i]); p2 = Vector(ctrl[i + 1]); p3 = Vector(ctrl[min(i + 2, len(ctrl) - 1)])
        for s in range(4):
            t = s / 4.0
            pts.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    pts.append(Vector(ctrl[-1]))
    n = 10
    for k in range(n):
        t = k / (n - 1.0)
        idx = t * (len(pts) - 1)
        i0 = int(idx); f = idx - i0
        p = pts[i0].lerp(pts[min(i0 + 1, len(pts) - 1)], f)
        side = 1 if k % 2 == 0 else -1
        p = p + Vector((side * 0.015, -0.003 * side, 0.0))
        sc = 1.0 - 0.22 * t
        matname = ["hair", "hair_light", "hair", "hair_dark"][k % 4]
        ellipsoid("BraidLobe%02d" % k, tuple(p), (0.046 * sc, 0.036 * sc, 0.076 * sc), M[matname], rot=(0.12, side * 0.62, 0.1 * side), parent=parent, seg=20, rings=12)
    # end tie + dangling ornament
    end = Vector(ctrl[-1]) + Vector((0, 0, -0.020))
    torus("BraidTie", end, 0.028, 0.008, M["gold"], rot=(0, 0, 0), parent=parent, major_seg=24)
    sweep("BraidString", [tuple(end + Vector((0, 0, -0.020))), tuple(end + Vector((0.005, -0.008, -0.080)))], 0.005, M["gold"], sides=6, parent=parent)
    ellipsoid("BraidDiamond", tuple(end + Vector((0.005, -0.010, -0.095))), (0.018, 0.012, 0.028), M["blue"], parent=parent, seg=14, rings=10)
    disc("BraidCap", tuple(end + Vector((0.005, -0.010, -0.130))), 0.016, 0.018, M["gold"], parent=parent)
    for k in range(7):
        a = math.tau * k / 7
        x0 = 0.005 + math.cos(a) * 0.008; y0 = -0.010 + math.sin(a) * 0.006
        pos = end + Vector((x0, y0, -0.138))
        sweep("BraidTassel%d" % k, [tuple(pos), tuple(pos + Vector((math.cos(a) * 0.004, 0, -0.050))), tuple(pos + Vector((-math.cos(a) * 0.003, 0, -0.095)))], [0.006, 0.008, 0.002], M["tassel"], sides=6, parent=parent)


def build_earring(parent):
    # earring on character-left ear (viewer right)
    x, y = 0.292, -0.030
    sweep("EarringHook", [(x, y, 0.955), (x + 0.008, y - 0.010, 0.925), (x + 0.004, y - 0.014, 0.895)], 0.0045, M["gold"], sides=6, parent=parent)
    ellipsoid("EarringGem", (x + 0.004, y - 0.016, 0.882), (0.014, 0.010, 0.019), M["blue"], parent=parent, seg=14, rings=10)
    ellipsoid("EarringDrop", (x + 0.004, y - 0.016, 0.850), (0.011, 0.008, 0.022), M["gold"], parent=parent, seg=14, rings=10)


def build_fan(parent):
    """Open folding fan in character's right hand (viewer left)."""
    pivot = Vector((-0.462, -0.175, 0.438))
    R = 0.240
    a0, a1 = math.radians(24), math.radians(122)
    N = 26
    # helper point in fan plane (plane tilted slightly towards camera and leaned right)
    tilt = math.radians(-10)
    def fp(r, a, dy=0.0):
        # local: x = r*cos(a-tilt)?? rotate sector around Y so fan leans toward center
        ang = a + math.radians(-8)
        x = pivot.x + math.cos(ang) * r + 0.30 * r * 0.0
        z = pivot.z + math.sin(ang) * r
        y = pivot.y - 0.02 * (r / R) + dy
        return (x, y, z)

    def sector(name, R0, R1, m, dy=0.0, seg_a=N):
        verts, faces = [], []
        # apex fan construction with radial subdivisions
        rings = 4
        for j in range(rings):
            r = R0 + (R1 - R0) * j / (rings - 1)
            for i in range(seg_a + 1):
                a = a0 + (a1 - a0) * i / seg_a
                verts.append(fp(r, a, dy))
        for j in range(rings - 1):
            for i in range(seg_a):
                a = j * (seg_a + 1) + i
                faces.append((a, a + 1, a + seg_a + 2, a + seg_a + 1))
        return finish_mesh(name, verts, faces, m, True, parent)

    sector("FanLeafOuter", 0.02, R, M["fan"], 0.0)
    sector("FanLeafInner", 0.03, R * 0.76, M["fan_pale"], -0.006)
    # ribs
    for i in range(13):
        a = a0 + (a1 - a0) * i / 12.0
        r_in = R if i in (0, 12) else R * 0.97
        pts = [fp(0.02, a, 0.008), fp(R * 0.45, a, 0.010), fp(r_in, a, 0.010)]
        sweep("FanRib%02d" % i, pts, [0.007, 0.0055, 0.004], M["fan_wood"] if i not in (0, 12) else M["gold"], sides=6, parent=parent)
        if i % 2 == 0:
            # decorative tip bead
            ellipsoid("FanTip%02d" % i, fp(R + 0.012, a, 0.006), (0.010, 0.008, 0.010), M["gold"], parent=parent, seg=10, rings=8)
    # top arc band
    arc_pts = [fp(R * 0.97, a0 + (a1 - a0) * i / 24.0, 0.006) for i in range(25)]
    sweep("FanTopArc", arc_pts, 0.008, M["blue_deep"], sides=6, flat=0.7, parent=parent)
    # inner arc
    arc_pts2 = [fp(R * 0.76, a0 + (a1 - a0) * i / 24.0, -0.004) for i in range(25)]
    sweep("FanInnerArc", arc_pts2, 0.0045, M["white"], sides=6, flat=0.6, parent=parent)
    # stars + moon dots on pale leaf
    for k, (rr, aa, ss) in enumerate([(0.52, 62, 0.020), (0.62, 88, 0.014), (0.45, 95, 0.012), (0.58, 44, 0.012), (0.38, 72, 0.016)]):
        p = fp(R * rr, math.radians(aa), -0.012)
        # 4-point star via two crossed thin ellipsoids
        ellipsoid("FanStarA%d" % k, p, (ss, 0.004, ss * 0.25), M["white"], parent=parent, seg=10, rings=6)
        ellipsoid("FanStarB%d" % k, p, (ss * 0.25, 0.004, ss), M["white"], parent=parent, seg=10, rings=6)
    # pivot rivet + tassel hanging from fan base
    ellipsoid("FanPivot", tuple(pivot + Vector((0, -0.012, 0))), (0.020, 0.014, 0.020), M["gold"], parent=parent, seg=14, rings=10)
    sweep("FanTasselCord", [tuple(pivot + Vector((0.02, 0, -0.01))), tuple(pivot + Vector((0.05, 0.0, -0.06))), tuple(pivot + Vector((0.06, 0.0, -0.10)))], 0.005, M["gold"], sides=6, parent=parent)
    ellipsoid("FanTasselDiamond", tuple(pivot + Vector((0.06, 0, -0.115))), (0.017, 0.011, 0.028), M["blue"], parent=parent, seg=12, rings=8)
    disc("FanTasselCap", tuple(pivot + Vector((0.06, 0, -0.152))), 0.015, 0.018, M["gold"], parent=parent)
    for k in range(7):
        a = math.tau * k / 7
        x0, z0 = 0.06 + math.cos(a) * 0.008, -0.162
        sweep("FanTassel%d" % k, [(pivot.x + x0, pivot.y, pivot.z + z0), (pivot.x + x0 + math.cos(a) * 0.004, pivot.y, pivot.z + z0 - 0.045), (pivot.x + x0 - math.cos(a) * 0.003, pivot.y, pivot.z + z0 - 0.085)], [0.005, 0.007, 0.002], M["tassel"], sides=6, parent=parent)


def build_pouch(parent):
    """Qwen drawstring pouch hanging from character's left hand (viewer right)."""
    hand = Vector((0.468, -0.100, 0.405))
    pc = Vector((0.475, -0.120, 0.245))
    # drawstrings from hand to pouch neck
    for sx in (-1, 1):
        sweep("PouchCord_%d" % sx, [tuple(hand + Vector((sx * 0.018, 0, -0.01))), tuple(pc + Vector((sx * 0.035, -0.01, 0.115))), tuple(pc + Vector((sx * 0.030, -0.016, 0.085)))], 0.0055, M["gold"], sides=6, parent=parent)
    # pouch body: rounded teardrop
    prof = [(pc.z + 0.090, 0.030), (pc.z + 0.065, 0.072), (pc.z + 0.020, 0.098), (pc.z - 0.030, 0.100), (pc.z - 0.075, 0.078), (pc.z - 0.098, 0.030), (pc.z - 0.102, 0.004)]
    ob = lathe("PouchBody", prof, M["white"], seg=40, y_scale=0.78, parent=parent)
    ob.location = (pc.x, pc.y, 0)
    # blue bottom trim
    torus("PouchTrim", (pc.x, pc.y, pc.z - 0.070), 0.082, 0.010, M["white"], scale=(1, 0.78, 0.7), parent=parent, major_seg=40)
    torus("PouchBand", (pc.x, pc.y, pc.z + 0.050), 0.079, 0.008, M["gold"], scale=(1, 0.78, 0.8), parent=parent, major_seg=40)
    # ruffled gathered top
    for k in range(9):
        a = math.tau * k / 9
        ellipsoid("PouchFrill%d" % k, (pc.x + math.cos(a) * 0.055, pc.y + math.sin(a) * 0.043, pc.z + 0.072), (0.026, 0.020, 0.022), M["white"], parent=parent, seg=12, rings=8)
    # Qwen badge on front
    build_badge("PouchBadge", (pc.x, pc.y - 0.078, pc.z + 0.005), 0.045, parent, rot=(math.radians(90), 0, 0))
    # side blue tassels
    for sx in (-1, 1):
        sweep("PouchSideCord_%d" % sx, [(pc.x + sx * 0.070, pc.y, pc.z + 0.040), (pc.x + sx * 0.095, pc.y - 0.01, pc.z - 0.010), (pc.x + sx * 0.090, pc.y - 0.012, pc.z - 0.045)], 0.005, M["gold"], sides=6, parent=parent)
        ellipsoid("PouchSideBead_%d" % sx, (pc.x + sx * 0.090, pc.y - 0.012, pc.z - 0.058), (0.013, 0.010, 0.018), M["blue"], parent=parent, seg=10, rings=8)
        for k in range(4):
            a = k * 1.5
            sweep("PouchTassel_%d_%d" % (sx, k), [(pc.x + sx * 0.090 + 0.005 * math.cos(a), pc.y - 0.012, pc.z - 0.070), (pc.x + sx * 0.090 + 0.008 * math.cos(a), pc.y - 0.012, pc.z - 0.135)], [0.005, 0.002], M["tassel"], sides=6, parent=parent)


def build_body(parent):
    g = empty("BodyGroup", parent=parent)
    build_legs_and_shoes(g)
    build_skirt(g)
    build_torso_and_collar(g)
    build_cape(g)
    build_sleeves(g)
    build_waist(g)
    build_braid(g)
    build_earring(g)
    build_fan(g)
    build_pouch(g)
    return g


# ================================================================ STUDIO
def setup_studio(camera_target=(0, 0, 0.68), ortho_scale=1.62):
    # backdrop plane / curve
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 2.2, 0.0), rotation=(math.radians(90), 0, 0))
    bd = bpy.context.object; bd.name = "Backdrop"
    link(bd)
    m = mat("BackdropMat", "#5A6478", 0.9, emit=0.25)
    bd.data.materials.append(m)
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0.0))
    fl = bpy.context.object; fl.name = "Floor"
    link(fl)
    fl.data.materials.append(mat("FloorMat", "#4B5367", 0.85, emit=0.18))

    def area(name, loc, target, energy, size, color):
        bpy.ops.object.light_add(type="AREA", location=loc)
        l = bpy.context.object; l.name = name; l.data.energy = energy; l.data.size = size; l.data.color = color
        l.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        link(l)
        return l
    area("KeyLight", (-2.6, -3.4, 3.2), (0, 0, 0.9), 190, 3.0, (1.0, 0.96, 0.92))
    area("FillLight", (2.8, -2.6, 1.6), (0, 0, 0.8), 70, 2.6, (0.84, 0.90, 1.0))
    area("RimLight", (1.4, 2.8, 2.8), (0, 0, 1.0), 140, 2.0, (0.82, 0.88, 1.0))
    area("BackFill", (-2.2, 2.4, 1.8), (0, 0, 0.8), 60, 2.4, (1.0, 0.86, 0.82))
    area("EyeLight", (0, -3.2, 1.15), (0, 0, 1.0), 35, 1.6, (1.0, 1.0, 1.0))

    bpy.ops.object.camera_add()
    cam = bpy.context.object; cam.name = "Cam"; link(cam)
    cam.data.type = "ORTHO"; cam.data.ortho_scale = ortho_scale
    scene.camera = cam
    return cam


def aim_camera(cam, loc, target, ortho_scale=None):
    cam.location = loc
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if ortho_scale:
        cam.data.ortho_scale = ortho_scale


def render(name, cam, loc, target, res=(900, 1200), ortho=None):
    scene.render.resolution_x, scene.render.resolution_y = res
    aim_camera(cam, loc, target, ortho)
    scene.render.filepath = os.path.join(OUT_DIR, name + ".png")
    bpy.ops.render.render(write_still=True)
    print("RENDERED", name, scene.render.filepath)


# ================================================================ MAIN
def main():
    root = empty("QwenChibi")
    head_grp = empty("HeadGroup", parent=root)
    build_head(head_grp)
    build_face(head_grp)
    build_hair(head_grp)
    build_hat(head_grp)
    if STAGE == "full":
        build_body(root)
    cam = setup_studio()
    if STAGE == "head":
        render("head_front", cam, (0, -5.0, 1.02), (0, 0, 1.02), (900, 1100), 1.02)
        render("head_34", cam, (2.6, -4.2, 1.10), (0, 0, 1.02), (900, 1100), 1.05)
        render("head_side", cam, (5.0, 0, 1.02), (0, 0, 1.02), (900, 1100), 1.02)
    else:
        render("char_front", cam, (0, -5.0, 0.70), (0, 0, 0.68), (900, 1200), 1.58)
        render("char_34", cam, (2.9, -4.3, 0.86), (0, 0, 0.67), (900, 1200), 1.62)
        render("char_face", cam, (0, -5.0, 0.96), (0, 0, 0.96), (1000, 1000), 0.80)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_DIR, "qwen_chibi_%s.blend" % STAGE))
    print("SAVED", OUT_DIR)


main()








