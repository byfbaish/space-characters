# -*- coding: utf-8 -*-
"""
Qwen Daxiaojie chibi — v2 reference-grounded Blender build.
Canonical reference: chibi.jpg front illustration (600x810).
Mapping used for calibration: s=0.0022 u/px, x=(px-300)*s, z=(772-py)*s.
Run: blender.exe -b --factory-startup --python build_qwen_v2.py -- --stage head|full --out DIR
Axes: Z up, character faces -Y. Total height ~1.62 (hat top).
"""
import bpy, bmesh, math, os, sys, random
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    if name in argv:
        i = argv.index(name)
        return argv[i + 1] if i + 1 < len(argv) else default
    return default
STAGE = arg("--stage", "full")
OUT_DIR = arg("--out", os.path.join(os.environ.get("TEMP", "."), "qwen_v2"))
os.makedirs(OUT_DIR, exist_ok=True)

# ---------------------------------------------------------------- colour helpers
def srgb_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def hexcol(h, a=1.0):
    h = h.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    return (srgb_lin(r), srgb_lin(g), srgb_lin(b), a)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x, scene.render.resolution_y = 900, 1240
scene.render.film_transparent = False
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "None"
scene.world = bpy.data.worlds.new("W"); scene.world.use_nodes = True
bgn = scene.world.node_tree.nodes["Background"]
bgn.inputs[0].default_value = (0.55, 0.57, 0.62, 1)
bgn.inputs[1].default_value = 0.40
col = bpy.data.collections.new("QwenV2")
scene.collection.children.link(col)

def link(o):
    for c in list(o.users_collection):
        c.objects.unlink(o)
    col.objects.link(o)
    return o

# ---------------------------------------------------------------- materials (sampled from reference)
MATS = {}
def mat(name, hexc, rough=0.72, metallic=0.0, emit=0.06, spec=0.22, alpha=1.0):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    c = hexcol(hexc)
    b.inputs["Base Color"].default_value = c
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Specular IOR Level"].default_value = spec
    if emit > 0:
        b.inputs["Emission Color"].default_value = c
        b.inputs["Emission Strength"].default_value = emit
    if alpha < 1.0:
        b.inputs["Alpha"].default_value = alpha
        m.surface_render_method = "DITHERED"
    m.diffuse_color = c
    MATS[name] = m
    return m

M = dict(
    skin=mat("Skin", "#FFE7DE", 0.74, emit=0.26),
    skin_shade=mat("SkinShade", "#EFC6BE", 0.76, emit=0.05),
    blush=mat("Blush", "#F6A2B1", 0.86, emit=0.05, alpha=0.76),
    white=mat("WhiteCloth", "#FBFBFD", 0.72, emit=0.07),
    white_shade=mat("WhiteShade", "#E9ECF8", 0.78, emit=0.05),
    lace=mat("Lace", "#F4F4FB", 0.7, emit=0.07),
    robe=mat("RobeNavy", "#302F66", 0.76, emit=0.03),
    robe_dark=mat("RobeDark", "#211F4E", 0.8, emit=0.02),
    robe_lining=mat("RobeLining", "#C9CDE8", 0.74, emit=0.05),
    blue=mat("AccentBlue", "#4252C4", 0.6, emit=0.07),
    skirt_blue=mat("SkirtBlue", "#6F7DD3", 0.72, emit=0.05),
    skirt_blue_light=mat("SkirtBlueLight", "#8A96DF", 0.72, emit=0.06),
    gold=mat("Gold", "#D7B577", 0.42, metallic=0.45, emit=0.06),
    gold_thread=mat("GoldThread", "#C9A86E", 0.52, metallic=0.25, emit=0.06),
    hair=mat("Hair", "#6F77C6", 0.64, emit=0.018, spec=0.20),
    hair_light=mat("HairLight", "#8A92DA", 0.62, emit=0.022, spec=0.20),
    hair_dark=mat("HairDeep", "#565DAE", 0.68, emit=0.012, spec=0.18),
    hair_hi=mat("HairHighlight", "#B9C2F0", 0.54, emit=0.08),
    beret=mat("BeretNavy", "#3B3A70", 0.74, emit=0.03),
    beret_hi=mat("BeretLight", "#4A4984", 0.72, emit=0.04),
    eye_white=mat("EyeWhite", "#FCFAFF", 0.36, emit=0.12),
    iris=mat("Iris", "#6452B4", 0.32, emit=0.07),
    iris_dark=mat("IrisDark", "#4A3A98", 0.34, emit=0.06),
    iris_light=mat("IrisLight", "#9F8FE4", 0.32, emit=0.09),
    iris_glow=mat("IrisGlow", "#C9BDF8", 0.3, emit=0.16),
    iris_ring=mat("IrisRing", "#30226C", 0.36, emit=0.03),
    pupil=mat("Pupil", "#1C0E3C", 0.36, emit=0.0),
    eye_hi=mat("EyeHi", "#FFFFFF", 0.22, emit=0.8),
    lash=mat("Lash", "#2C2342", 0.72, emit=0.02),
    brow=mat("Brow", "#6B63A8", 0.72, emit=0.05),
    mouth=mat("Mouth", "#8A4E63", 0.68, emit=0.06),
    lip=mat("LipSoft", "#E9A7A9", 0.72, emit=0.06),
    badge_blue=mat("BadgeBlue", "#2F3FC2", 0.35, emit=0.16),
    badge_deep=mat("BadgeDeep", "#22329E", 0.4, emit=0.1),
    gem=mat("GemBlue", "#3D58E0", 0.2, emit=0.18),
    tassel=mat("Tassel", "#586ACA", 0.66, emit=0.06),
    shoe=mat("Shoe", "#2F3A86", 0.5, emit=0.04),
    sock=mat("Sock", "#F8F8FD", 0.74, emit=0.05),
    embroidery=mat("Embroidery", "#B4BCE8", 0.72, emit=0.07),
    smoke=mat("Smoke", "#C8CEE8", 0.7, emit=0.04),
)

# ---------------------------------------------------------------- mesh helpers
def empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None); link(e)
    e.empty_display_size = 0.05; e.location = loc; e.rotation_euler = rot
    if parent is not None: e.parent = parent
    return e

def finish(name, verts, faces, material, smooth=True, parent=None):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); link(ob)
    if material is not None: me.materials.append(material)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    if parent is not None: ob.parent = parent
    return ob

def ellipsoid(name, loc, scale, material, rot=(0, 0, 0), seg=32, rings=18, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=1.0, location=loc, rotation=rot)
    ob = bpy.context.object; ob.name = name; ob.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for p in ob.data.polygons: p.use_smooth = True
    ob.data.materials.append(material); link(ob)
    if parent is not None: ob.parent = parent
    return ob

def torus(name, loc, major, minor, material, rot=(0, 0, 0), scale=(1, 1, 1), major_seg=48, minor_seg=10, parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=major_seg, minor_segments=minor_seg, location=loc, rotation=rot)
    ob = bpy.context.object; ob.name = name; ob.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for p in ob.data.polygons: p.use_smooth = True
    ob.data.materials.append(material); link(ob)
    if parent is not None: ob.parent = parent
    return ob

def ring_at(name, loc, tangent, major, minor, material, parent=None, major_seg=40, minor_seg=8, scale_y=1.0):
    t = Vector(tangent).normalized()
    rot = t.to_track_quat("Z", "Y").to_euler()
    ob = torus(name, loc, major, minor, material, rot=rot, major_seg=major_seg, minor_seg=minor_seg, parent=parent)
    if scale_y != 1.0: ob.scale = (1, scale_y, 1)
    return ob

def disc(name, loc, r, depth, material, rot=(0, 0, 0), seg=32, parent=None, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=depth, location=loc, rotation=rot)
    ob = bpy.context.object; ob.name = name; ob.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for p in ob.data.polygons: p.use_smooth = True
    ob.data.materials.append(material); link(ob)
    if parent is not None: ob.parent = parent
    return ob

def catmull(ps, steps=6):
    out = []
    for i in range(len(ps) - 1):
        p0 = ps[max(i - 1, 0)]; p1 = ps[i]; p2 = ps[i + 1]; p3 = ps[min(i + 2, len(ps) - 1)]
        for s in range(steps):
            t = s / steps; t2 = t * t; t3 = t2 * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(Vector(ps[-1]))
    return out

def catmull_radii(vals, steps=6, power=1.0):
    out = []
    for i in range(len(vals) - 1):
        v1, v2 = vals[i], vals[i + 1]
        for s in range(steps):
            t = s / steps
            f = 0.5 - 0.5 * math.cos(math.pi * t)
            out.append(max(1e-5, (v1 ** power + (v2 ** power - v1 ** power) * f) ** (1.0 / power)))
    out.append(vals[-1])
    return out

def sweep(name, pts, radii, material, sides=10, ref=(0, 1, 0), flat=1.0, parent=None, cap=True, power=1.0, steps=5, closed=False):
    """Sweep elliptical tube along points. radius = half-width in the plane perpendicular to ref; flat scales thickness along ref."""
    raw = [Vector(p) for p in pts]
    n = len(raw)
    if not isinstance(radii, (list, tuple)):
        radii = [radii] * n
    elif len(radii) == 2 and n != 2:
        radii = [radii[0] + (radii[1] - radii[0]) * i / (n - 1) for i in range(n)]
    if n >= 3:
        P = catmull(raw, steps); R = catmull_radii(radii, steps, power)
    else:
        P, R = raw, radii
    m = len(P)
    tangents = []
    for i in range(m):
        a = P[max(i - 1, 0)]; b = P[min(i + 1, m - 1)]
        tangents.append((b - a).normalized())
    refv = Vector(ref).normalized()
    N = tangents[0].cross(refv)
    if N.length < 1e-4: N = tangents[0].cross(Vector((0, 0, 1)))
    N.normalize(); B = tangents[0].cross(N).normalized()
    frames = []
    for i in range(m):
        T = tangents[i]
        N2 = N - T * N.dot(T)
        if N2.length < 1e-5: N2 = B.cross(T)
        N2.normalize(); B2 = T.cross(N2).normalized()
        frames.append((N2, B2)); N, B = N2, B2
    verts, faces = [], []
    for i in range(m):
        Nn, Bb = frames[i]; rr = max(R[i], 0.0006)
        for s in range(sides):
            a = math.tau * s / sides
            verts.append(tuple(P[i] + Nn * math.cos(a) * rr * flat + Bb * math.sin(a) * rr))
    for i in range(m - 1):
        for s in range(sides):
            a = i * sides + s; b = i * sides + (s + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    if cap:
        faces.append(tuple(reversed(range(sides))))
        faces.append(tuple(range((m - 1) * sides, m * sides)))
    return finish(name, verts, faces, material, True, parent)

def lathe(name, profile, material, seg=72, y_scale=0.75, pleat_k=0, pleat_amp=0.0, arc=(0, math.tau), parent=None, hem_wave=0.0, hem_k=0, cap_top=False, cap_bottom=False):
    """Revolve around Z. profile [(z, r)]; theta=0 faces front (-Y)."""
    verts, faces = [], []
    full = abs((arc[1] - arc[0]) - math.tau) < 1e-5
    cols = seg if full else seg + 1
    for j, (z, r) in enumerate(profile):
        for i in range(cols):
            a = arc[0] + (arc[1] - arc[0]) * i / seg
            rr = r * (1.0 + pleat_amp * math.cos(pleat_k * a)) if pleat_k else r
            zz = z + (hem_wave * math.cos(hem_k * a) if (hem_wave and j == len(profile) - 1) else 0.0)
            verts.append((rr * math.sin(a), -rr * math.cos(a) * y_scale, zz))
    for j in range(len(profile) - 1):
        for i in range(cols - 1 if not full else seg):
            a = j * cols + i; b = j * cols + (i + 1) % cols
            faces.append((a, b, b + cols, a + cols))
    if cap_top:
        c = len(verts); verts.append((0, 0, profile[0][0]))
        for i in range(seg): faces.append((c, (i + 1) % cols, i))
    if cap_bottom:
        c = len(verts); verts.append((0, 0, profile[-1][0]))
        base = (len(profile) - 1) * cols
        for i in range(seg): faces.append((c, base + i, base + (i + 1) % cols))
    return finish(name, verts, faces, material, True, parent)

def panel(name, grid_fn, nu, nv, material, parent=None, solidify=0.0, subsurf=0):
    verts, faces = [], []
    for j in range(nv):
        for i in range(nu):
            u = i / (nu - 1.0); v = j / (nv - 1.0)
            verts.append(tuple(grid_fn(u, v)))
    for j in range(nv - 1):
        for i in range(nu - 1):
            a = j * nu + i
            faces.append((a, a + 1, a + nu + 1, a + nu))
    ob = finish(name, verts, faces, material, True, parent)
    if solidify:
        m = ob.modifiers.new("Sol", "SOLIDIFY"); m.thickness = solidify; m.offset = 0.0
    if subsurf:
        s = ob.modifiers.new("Sub", "SUBSURF"); s.levels = subsurf; s.render_levels = subsurf
    return ob

# ================================================================ HEAD (reference-grounded)
HC = Vector((0.0, 0.0, 1.245))
HA, HB, HZ = 0.216, 0.196, 0.234

def head_front_y(x, z, extra=0.0):
    q = max(0.0, 1.0 - (x / HA) ** 2 - ((z - HC.z) / HZ) ** 2)
    return -HB * math.sqrt(q) - extra

def build_head(parent):
    head = ellipsoid("Head", HC, (HA, HB, HZ), M["skin"], seg=72, rings=40, parent=parent)
    me = head.data
    for v in me.vertices:
        nx, ny, nz = v.co.x / HA, v.co.y / HB, v.co.z / HZ
        # egg face: cheeks full at lower-mid, chin tapers to small rounded point
        if nz < 0.05:
            t = min(1.0, (0.05 - nz) / 1.05)
            taper = 0.10 * t ** 1.8
            v.co.x *= 1.0 - taper
            if nz < -0.55:
                f = (-nz - 0.55) / 0.45
                v.co.x *= 1.0 - 0.16 * f * f
                v.co.z -= 0.010 * f * (1.0 - min(1.0, abs(nx) * 1.2))
        # slight cheek bulge
        if ny < 0.1:
            bulge = math.exp(-((nz + 0.22) / 0.38) ** 2) * math.exp(-((abs(nx) - 0.72) / 0.35) ** 2)
            v.co.x *= 1.0 + 0.035 * bulge
            v.co.y *= 1.0 - 0.025 * math.exp(-((nz + 0.05) / 0.5) ** 2) * math.exp(-(nx / 0.8) ** 2)
    me.update()
    return head

def build_eye(side):
    """Anime eye built in local coords facing -Y. Reference: iris nearly fills the eye, top lash heavy, wing at outer corner."""
    g = empty("Eye_%s" % ("L" if side > 0 else "R"))
    # eye white: slightly trapezoid/rounded; use ellipse
    ellipsoid("Sclera", (0, -0.004, 0), (0.063, 0.016, 0.074), M["eye_white"], parent=g, seg=40, rings=20)
    # iris stack
    ellipsoid("IrisRim", (0, -0.012, -0.003), (0.060, 0.010, 0.073), M["iris_ring"], parent=g, seg=40, rings=20)
    ellipsoid("IrisBase", (0, -0.015, -0.003), (0.056, 0.010, 0.069), M["iris"], parent=g, seg=40, rings=20)
    ellipsoid("IrisTopShade", (0, -0.018, 0.028), (0.054, 0.009, 0.036), M["iris_dark"], parent=g, seg=36, rings=16)
    ellipsoid("IrisBottomGlow", (0, -0.019, -0.036), (0.046, 0.008, 0.030), M["iris_light"], parent=g, seg=36, rings=16)
    # pale horizontal reflection band across lower iris (signature of reference iris)
    ellipsoid("IrisBand1", (0, -0.022, -0.040), (0.040, 0.006, 0.008), M["iris_glow"], parent=g, seg=28, rings=10)
    ellipsoid("IrisBand2", (0, -0.022, -0.024), (0.043, 0.006, 0.005), mat("IrisBand2", "#B3A6EA", 0.3, emit=0.14), parent=g, seg=28, rings=10)
    # pupil — soft vertical ellipse
    ellipsoid("Pupil", (0, -0.023, 0.004), (0.015, 0.008, 0.028), M["pupil"], parent=g, seg=28, rings=14)
    # inner glow dot at pupil bottom
    ellipsoid("PupilGlow", (0.004, -0.028, -0.030), (0.012, 0.005, 0.010), mat("PupilGlow", "#8E7DE0", 0.3, emit=0.2), parent=g, seg=18, rings=10)
    # catchlights: large at upper-right, small lower-left
    ellipsoid("HiBig", (0.022, -0.030, 0.032), (0.0150, 0.005, 0.0200), M["eye_hi"], parent=g, seg=24, rings=12)
    ellipsoid("HiSmall", (-0.021, -0.030, -0.024), (0.0065, 0.004, 0.008), M["eye_hi"], parent=g, seg=18, rings=10)
    ellipsoid("HiDot", (0.030, -0.029, -0.038), (0.004, 0.003, 0.005), M["eye_hi"], parent=g, seg=12, rings=8)
    # upper lash — thick band hugging top of eye, wing extended at outer corner (side-dependent)
    outer = side  # +1 for character-left eye (viewer right)
    pts, rs = [], []
    for i in range(15):
        t = i / 14.0
        x = -0.064 + 0.128 * t
        # arch: high at center, gentle drop; outer end sweeps up a bit
        z = 0.070 + 0.012 * math.sin(math.pi * t) - 0.006 * (abs(x) / 0.064) ** 2
        pts.append((x, -0.027 - 0.004 * math.sin(math.pi * t), z))
    for i in range(15):
        t = i / 14.0
        thick = 0.0050 + 0.0055 * (math.sin(math.pi * t) ** 0.55)
        # thicker toward outer corner
        if outer > 0: thick *= 0.80 + 0.40 * t
        else: thick *= 0.80 + 0.40 * (1 - t)
        rs.append(thick)
    sweep("UpperLash", pts, rs, M["lash"], sides=8, flat=0.58, parent=g)
    # outer wing flick up-outwards
    ox = outer * 0.064
    sweep("LashWing", [(ox, -0.026, 0.064), (ox + outer * 0.010, -0.022, 0.060), (ox + outer * 0.016, -0.018, 0.054)], [0.0055, 0.0035, 0.0008], M["lash"], sides=7, flat=0.55, parent=g)
    # lower lash — thin, outer 2/3
    pts, rs = [], []
    for i in range(9):
        t = i / 8.0
        x = (-0.030 + 0.072 * t) * outer if outer > 0 else -(-0.030 + 0.072 * t)
        # keep x increasing for both: use start = -0.030*outer? simpler symmetric partial outer
        start = 0.050 * (1 if outer > 0 else -1)
        x = start * (1 - 1.55 * t)
        z = -0.074 + 0.006 * (abs(x) / 0.06) ** 2
        pts.append((x, -0.020, z)); rs.append(0.0012 + 0.0022 * math.sin(math.pi * t))
    sweep("LowerLash", pts, rs, mat("LowerLash", "#6F5484", 0.72), sides=6, flat=0.55, parent=g)
    return g

def face_patch(name, x, z, rx, rz, depth, material, extra=0.003, parent=None, yaw=None):
    y = head_front_y(x, z, extra)
    if yaw is None:
        yaw = math.atan2(x / (HA * HA), -y / (HB * HB))
    return ellipsoid(name, (x, y, z), (rx, depth, rz), material, rot=(0, 0, yaw), seg=24, rings=12, parent=parent)

def build_face(parent):
    for side, x in ((-1, -0.108), (1, 0.103)):
        z = 1.170
        y = head_front_y(x, z, 0.0)
        yaw = math.atan2(x / (HA * HA), -y / (HB * HB))
        eg = build_eye(side); eg.parent = parent
        eg.location = (x * 1.02, y + 0.008, z)
        eg.rotation_euler = (math.radians(-1), 0, yaw)
        eg.scale = (1.05, 1.05, 1.05)
    # eyebrows — thin, soft, clearly above the eyes, outer end slightly raised
    for side, x0 in ((-1, -0.070), (1, 0.066)):
        pts, rs = [], []
        for i in range(9):
            t = i / 8.0
            x = x0 + side * 0.066 * t
            z = 1.300 + 0.007 * math.sin(math.pi * t) - 0.007 * t
            y = -0.224 - 0.004 * math.sin(math.pi * t)
            pts.append((x, y, z)); rs.append(0.0017 * (0.30 + 0.80 * math.sin(math.pi * t)))
        sweep("Brow_%d" % side, pts, rs, mat("BrowSoft", "#9A93D4", 0.80, emit=0.08), sides=7, flat=0.5, parent=parent)
    # nose: tiny soft mark
    face_patch("Nose", 0.0, 1.108, 0.006, 0.0045, 0.003, mat("NoseShade", "#EAC0B8", 0.78, emit=0.05), extra=0.0005, parent=parent)
    # blush: soft ovals + 3 tiny hatch marks
    for side, x in ((-1, -0.112), (1, 0.110)):
        z = 1.052
        y = head_front_y(x, z, 0.002)
        yaw = math.atan2(x / (HA * HA), -y / (HB * HB))
        ellipsoid("Blush_%d" % side, (x, y + 0.001, z), (0.038, 0.004, 0.016), M["blush"], rot=(0, 0, yaw), seg=24, rings=12, parent=parent)
        for k in (-1, 0, 1):
            xx = x + k * 0.016
            yy = head_front_y(xx, z, 0.010)
            sweep("BlushTick_%d_%d" % (side, k), [(xx - 0.002, yy, z - 0.007), (xx + 0.002, yy, z + 0.007)], [0.0008, 0.0018], mat("BlushTick", "#E894A4", 0.72, emit=0.03), sides=5, flat=0.55, parent=parent)
    # mouth: small closed smile, slight upward corners
    pts, rs = [], []
    for i in range(13):
        t = i / 12.0
        x = -0.028 + 0.056 * t
        z = 1.058 + 0.010 * (abs(x) / 0.028) ** 1.6
        y = head_front_y(x, z, 0.004)
        pts.append((x, y, z)); rs.append(0.0028 * (0.45 + 0.75 * math.sin(math.pi * t)))
    sweep("MouthLine", pts, rs, M["mouth"], sides=7, flat=0.55, parent=parent)
    face_patch("LowerLip", 0.002, 1.046, 0.011, 0.0035, 0.002, M["lip"], extra=0.0004, parent=parent)
    # tiny ear hint on character-left side (visible in reference at right of face)
    ellipsoid("Ear_L", (0.212, 0.004, 1.168), (0.024, 0.020, 0.040), M["skin"], rot=(0, 0.15, 0), parent=parent, seg=18, rings=12)
    # neck
    ellipsoid("Neck", (0, 0.006, 0.985), (0.043, 0.040, 0.075), M["skin"], parent=parent, seg=28, rings=16)

# ================================================================ HAIR
def hair_lock(name, pts, widths, material, flat=0.34, parent=None, sides=12, power=1.0):
    return sweep(name, pts, widths, material, sides=sides, flat=flat, parent=parent, power=power)

def build_fringe_shell(parent):
    """Sculpted fringe shell with 8 pointed locks separated by V-notches that expose the brows, like the reference."""
    centers = [(-0.94, 1.075), (-0.70, 1.125), (-0.44, 1.185), (-0.17, 1.205), (0.08, 1.228), (0.33, 1.200), (0.58, 1.160), (0.82, 1.135), (1.0, 1.085)]
    def tipz(u):
        if u <= centers[0][0]: return centers[0][1]
        if u >= centers[-1][0]: return centers[-1][1]
        for i in range(len(centers) - 1):
            u0, z0 = centers[i]; u1, z1 = centers[i + 1]
            if u0 <= u <= u1:
                mid = (u0 + u1) * 0.5
                valley = max(z0, z1) + 0.070
                if u < mid:
                    f = (u - u0) / (mid - u0)
                    f = f ** 1.35
                    return z0 + (valley - z0) * f
                else:
                    f = (u - mid) / (u1 - mid)
                    f = 1.0 - f ** 1.35
                    return z1 + (valley - z1) * f
        return centers[-1][1]
    def ridge(u):
        best = 0.0
        for cu, cz in centers:
            d = abs(u - cu) / 0.14
            w = max(0.0, 1.0 - d * d)
            best = max(best, w)
        return best
    def surf(u, v, back=False):
        th = u * math.radians(82)
        zt = tipz(u)
        phi_top = 0.40; phi_tip = math.acos(max(-0.96, min(0.96, (zt - 1.290) / 0.226)))
        phi = phi_top + (phi_tip - phi_top) * (v ** 0.95)
        Rx, Ry, Rz = 0.240, 0.218, 0.227
        r_off = 0.006 + 0.019 * ridge(u) * (0.3 + 0.7 * v)
        curl = 0.020 * (v ** 3)
        x = math.sin(phi) * math.sin(th) * Rx
        y = 0.006 - math.sin(phi) * math.cos(th) * (Ry + r_off) + curl
        z = 1.290 + math.cos(phi) * (Rz + r_off * 0.45)
        if back:
            y += 0.012
        return (x, y, z)
    nu, nv = 109, 26
    def grid(u, v):
        # concentrate columns near notches for crisp V-tips
        return surf(u * 2 - 1, v)
    ob = panel("FringeShell", grid, nu, nv, M["hair"], parent=parent, solidify=0.013)
    # thin dark groove lines along lock boundaries to read as separate strands
    for k, cu in enumerate((-0.82, -0.57, -0.305, -0.045, 0.205, 0.455, 0.70, 0.91)):
        gp, gr = [], []
        for i in range(13):
            v = i / 12.0
            u = cu + 0.015 * math.sin(v * 3.0 + k)
            x, y, z = surf(u, v, back=False)
            gp.append((x, y - 0.008, z)); gr.append(0.0042 * (0.25 + 0.75 * math.sin(math.pi * min(1.0, v * 1.05)) ** 0.7))
        sweep("FringeGroove%d" % k, gp, gr, M["hair_dark"], sides=5, flat=0.45, parent=parent, steps=2)
def build_hair(parent):
    # scalp cap
    cap = ellipsoid("HairScalp", (0, 0.012, 1.272), (0.234, 0.214, 0.248), M["hair"], seg=64, rings=36, parent=parent)
    for v in cap.data.vertices:
        lx, ly, lz = v.co.x, v.co.y, v.co.z
        if ly < 0.00 and lz < 0.060:
            q = (lx / 0.200) ** 2 + ((lz + 0.060) / 0.215) ** 2
            if q < 1.0:
                f = (1.0 - q) ** 0.55
                v.co.y = ly + 0.175 * f
                v.co.x *= 1.0 - 0.06 * f
    cap.data.update()

    # ---------------- fringe: continuous sculpted bang shell with pointed lock tips (laid over the scalp)
    build_fringe_shell(parent)
    # layered highlight locks over the shell (reference: pale streak crossing left-center + thin center lock)
    hair_lock("BangWisp", [(0.010, -0.105, 1.490), (-0.004, -0.186, 1.405), (0.004, -0.212, 1.315), (0.022, -0.208, 1.245)], [0.010, 0.019, 0.017, 0.002], M["hair_hi"], flat=0.22, parent=parent)
    hair_lock("BangHiL", [(-0.070, -0.075, 1.480), (-0.120, -0.160, 1.390), (-0.152, -0.196, 1.300), (-0.168, -0.190, 1.215)], [0.010, 0.022, 0.022, 0.002], M["hair_light"], flat=0.22, parent=parent)
    hair_lock("BangHiR", [(0.085, -0.065, 1.475), (0.140, -0.150, 1.382), (0.180, -0.182, 1.288), (0.196, -0.172, 1.205)], [0.010, 0.022, 0.022, 0.002], M["hair_light"], flat=0.22, parent=parent)
    # cheek-framing long locks curling inward near jaw (character right / viewer left + character left)
    hair_lock("FaceLock_L", [(-0.200, -0.030, 1.350), (-0.252, -0.050, 1.245), (-0.272, -0.055, 1.135), (-0.262, -0.055, 1.050), (-0.224, -0.050, 1.008), (-0.208, -0.042, 1.032)], [0.030, 0.044, 0.048, 0.040, 0.020, 0.003], M["hair"], flat=0.38, parent=parent)
    hair_lock("FaceLock_R", [(0.205, -0.025, 1.330), (0.256, -0.045, 1.230), (0.272, -0.050, 1.130), (0.262, -0.050, 1.052), (0.226, -0.045, 1.010), (0.212, -0.038, 1.034)], [0.030, 0.044, 0.046, 0.038, 0.020, 0.003], M["hair_light"], flat=0.38, parent=parent)
    # long face-framing locks in front of shoulders (reaching chest, like reference's long thin locks)
    hair_lock("ChestLock_L", [(-0.224, -0.030, 1.250), (-0.256, -0.070, 1.130), (-0.270, -0.085, 1.000), (-0.278, -0.088, 0.885), (-0.300, -0.085, 0.785), (-0.322, -0.075, 0.720)], [0.030, 0.044, 0.046, 0.042, 0.030, 0.003], M["hair"], flat=0.34, parent=parent)
    hair_lock("ChestLock_R", [(0.228, -0.025, 1.250), (0.266, -0.060, 1.130), (0.282, -0.072, 1.000), (0.292, -0.075, 0.890), (0.310, -0.072, 0.795), (0.330, -0.062, 0.725)], [0.030, 0.042, 0.044, 0.040, 0.028, 0.003], M["hair_light"], flat=0.34, parent=parent)

    # ---------------- long wavy hair mass — the dominant silhouette in the reference
    # Define each flowing ribbon by silhouette guide points traced from the illustration (world coords)
    waves = [
        # viewer-left outer S-wave: hangs beside head, swells outward in lower half, hooks at tip; front of sleeves
        ("WaveL_1", [(-0.200, -0.065, 1.330), (-0.252, -0.045, 1.200), (-0.296, -0.055, 1.060), (-0.335, -0.065, 0.920), (-0.392, -0.075, 0.790), (-0.468, -0.085, 0.690), (-0.545, -0.095, 0.610), (-0.552, -0.105, 0.520), (-0.520, -0.115, 0.470), (-0.565, -0.125, 0.430), (-0.600, -0.135, 0.405)], [0.045, 0.066, 0.076, 0.082, 0.090, 0.095, 0.094, 0.080, 0.060, 0.036, 0.004], "hair", 0.42),
        ("WaveL_2", [(-0.185, 0.080, 1.310), (-0.245, 0.110, 1.170), (-0.300, 0.110, 1.020), (-0.352, 0.100, 0.875), (-0.420, 0.090, 0.750), (-0.490, 0.080, 0.660), (-0.512, 0.070, 0.575), (-0.470, 0.065, 0.510), (-0.505, 0.060, 0.445), (-0.530, 0.055, 0.415)], [0.045, 0.064, 0.074, 0.082, 0.088, 0.086, 0.074, 0.056, 0.036, 0.004], "hair_dark", 0.42),
        ("WaveL_3", [(-0.215, -0.070, 1.300), (-0.276, -0.095, 1.160), (-0.335, -0.105, 1.010), (-0.392, -0.110, 0.870), (-0.455, -0.110, 0.750), (-0.510, -0.110, 0.660), (-0.500, -0.110, 0.580), (-0.540, -0.110, 0.500), (-0.565, -0.105, 0.465)], [0.040, 0.058, 0.068, 0.076, 0.080, 0.074, 0.060, 0.040, 0.004], "hair_light", 0.40),
        # viewer-right outer waves
        ("WaveR_1", [(0.205, -0.065, 1.330), (0.258, -0.045, 1.200), (0.304, -0.055, 1.060), (0.346, -0.065, 0.920), (0.406, -0.075, 0.790), (0.482, -0.085, 0.690), (0.558, -0.095, 0.610), (0.566, -0.105, 0.520), (0.534, -0.115, 0.470), (0.580, -0.125, 0.430), (0.614, -0.135, 0.405)], [0.045, 0.066, 0.076, 0.082, 0.090, 0.095, 0.094, 0.080, 0.060, 0.036, 0.004], "hair", 0.42),
        ("WaveR_2", [(0.190, 0.080, 1.310), (0.250, 0.110, 1.170), (0.306, 0.110, 1.020), (0.360, 0.100, 0.875), (0.430, 0.090, 0.750), (0.500, 0.080, 0.660), (0.522, 0.070, 0.575), (0.480, 0.065, 0.510), (0.516, 0.060, 0.445), (0.542, 0.055, 0.415)], [0.045, 0.064, 0.074, 0.082, 0.088, 0.086, 0.074, 0.056, 0.036, 0.004], "hair_dark", 0.42),
        ("WaveR_3", [(0.220, -0.070, 1.300), (0.282, -0.095, 1.160), (0.342, -0.105, 1.010), (0.400, -0.110, 0.870), (0.462, -0.110, 0.750), (0.518, -0.110, 0.660), (0.508, -0.110, 0.580), (0.548, -0.110, 0.500), (0.574, -0.105, 0.465)], [0.040, 0.058, 0.068, 0.076, 0.080, 0.074, 0.060, 0.040, 0.004], "hair_light", 0.40),
        # inner fill waves framing the torso (fuller hair mass, especially lower half)
        ("InnerL_1", [(-0.245, 0.080, 1.000), (-0.300, 0.070, 0.870), (-0.360, 0.060, 0.740), (-0.410, 0.050, 0.620), (-0.420, 0.040, 0.510), (-0.380, 0.030, 0.440), (-0.400, 0.020, 0.400)], [0.045, 0.065, 0.075, 0.075, 0.062, 0.040, 0.004], "hair_dark", 0.36),
        ("InnerR_1", [(0.250, 0.080, 1.000), (0.308, 0.070, 0.870), (0.370, 0.060, 0.740), (0.422, 0.050, 0.620), (0.432, 0.040, 0.510), (0.392, 0.030, 0.440), (0.412, 0.020, 0.400)], [0.045, 0.065, 0.075, 0.075, 0.062, 0.040, 0.004], "hair_dark", 0.36),
        ("InnerL_2", [(-0.330, -0.045, 0.920), (-0.395, -0.045, 0.800), (-0.455, -0.045, 0.680), (-0.480, -0.045, 0.580), (-0.462, -0.045, 0.500), (-0.490, -0.045, 0.440)], [0.040, 0.058, 0.066, 0.058, 0.040, 0.004], "hair", 0.34),
        ("InnerR_2", [(0.336, -0.045, 0.920), (0.402, -0.045, 0.800), (0.463, -0.045, 0.680), (0.488, -0.045, 0.580), (0.470, -0.045, 0.500), (0.498, -0.045, 0.440)], [0.040, 0.058, 0.066, 0.058, 0.040, 0.004], "hair", 0.34),
        # back curtain (behind body)
        ("BackL_1", [(-0.130, 0.200, 1.350), (-0.200, 0.230, 1.170), (-0.270, 0.240, 0.980), (-0.330, 0.240, 0.800), (-0.340, 0.230, 0.640), (-0.310, 0.220, 0.520), (-0.330, 0.210, 0.430)], [0.045, 0.075, 0.090, 0.095, 0.085, 0.060, 0.004], "hair_dark", 0.5),
        ("BackC_1", [(-0.010, 0.220, 1.360), (-0.030, 0.255, 1.170), (-0.050, 0.265, 0.970), (-0.040, 0.265, 0.780), (-0.060, 0.250, 0.620), (-0.045, 0.235, 0.500), (-0.075, 0.225, 0.430)], [0.045, 0.080, 0.095, 0.095, 0.085, 0.060, 0.004], "hair", 0.5),
        ("BackR_1", [(0.130, 0.200, 1.350), (0.205, 0.230, 1.170), (0.275, 0.240, 0.980), (0.335, 0.240, 0.800), (0.345, 0.230, 0.640), (0.315, 0.220, 0.520), (0.335, 0.210, 0.430)], [0.045, 0.075, 0.090, 0.095, 0.085, 0.060, 0.004], "hair_dark", 0.5),
    ]
    for nm, pts, w, mname, flat in waves:
        hair_lock(nm, pts, [x * 1.18 for x in w], M[mname], flat=flat * 0.52, parent=parent)
    # soft highlight ribbons on top/sides (thin light overlay strips)
    hair_lock("ShineL", [(-0.235, -0.045, 1.260), (-0.300, -0.060, 1.110), (-0.385, -0.065, 0.940), (-0.450, -0.065, 0.800)], [0.006, 0.016, 0.020, 0.004], M["hair_hi"], flat=0.28, parent=parent)
    hair_lock("ShineR", [(0.240, -0.040, 1.260), (0.310, -0.055, 1.110), (0.395, -0.060, 0.945), (0.465, -0.060, 0.810)], [0.006, 0.016, 0.020, 0.004], M["hair_hi"], flat=0.28, parent=parent)
    # crown shine arcs
    for k, (x0, z0) in enumerate([(-0.130, 1.390), (-0.040, 1.445), (0.055, 1.440), (0.140, 1.385)]):
        y0 = head_front_y(x0, min(z0, 1.44), 0.025)
        hair_lock("CrownShine%d" % k, [(x0 - 0.016, y0 + 0.02, z0 - 0.008), (x0, y0, z0 + 0.004), (x0 + 0.016, y0 + 0.02, z0 - 0.008)], [0.003, 0.008, 0.003], M["hair_hi"], flat=0.25, parent=parent, sides=6)

def build_braid(parent):
    """Three-strand braid: triplet helical strands around the braid centerline, from behind character-left ear to waist."""
    ctrl = [(0.222, 0.030, 1.195), (0.228, -0.060, 1.100), (0.224, -0.130, 1.000), (0.204, -0.162, 0.905), (0.162, -0.172, 0.825), (0.118, -0.168, 0.752), (0.094, -0.158, 0.690), (0.086, -0.148, 0.640)]
    C = catmull([Vector(p) for p in ctrl], 8)
    m = len(C)
    T = []
    for i in range(m):
        a = C[max(i - 1, 0)]; b = C[min(i + 1, m - 1)]
        T.append((b - a).normalized())
    F = Vector((0, 1, 0))
    mats = [M["hair"], M["hair_light"], M["hair_dark"]]
    for j in range(3):
        pts, rad = [], []
        for i in range(m):
            t = i / (m - 1.0)
            S = T[i].cross(F)
            if S.length < 1e-4: S = Vector((1, 0, 0))
            S.normalize()
            N = S.cross(T[i]).normalized()
            R = 0.027 * (1.0 - 0.25 * t)
            phase = math.tau * (2.35 * t) + j * math.tau / 3.0
            p = C[i] + S * (math.cos(phase) * R) + N * (math.sin(phase) * R * 0.85)
            pts.append(p)
            rad.append(0.0215 * (1.0 - 0.28 * t))
        sweep("BraidStrand%d" % j, pts, rad, mats[j], sides=9, flat=0.86, parent=parent, steps=1)
    # tip tuft
    end = Vector(ctrl[-1])
    sweep("BraidTuft", [(0.086, -0.148, 0.652), (0.084, -0.146, 0.615), (0.090, -0.140, 0.588)], [0.026, 0.018, 0.003], M["hair"], sides=10, flat=0.8, parent=parent)
    torus("BraidTie", end + Vector((0, 0, -0.004)), 0.028, 0.0075, M["gold"], parent=parent, major_seg=28)
    c = end + Vector((0.002, -0.012, -0.040))
    sweep("BraidCord", [tuple(end + Vector((0.0, -0.004, -0.014))), tuple(c + Vector((0, 0, 0.012)))], 0.004, M["gold_thread"], sides=6, parent=parent)
    ellipsoid("CharmCrossV", tuple(c), (0.008, 0.006, 0.022), M["gold"], parent=parent, seg=12, rings=8)
    ellipsoid("CharmCrossH", tuple(c + Vector((0, -0.001, 0.005))), (0.017, 0.006, 0.007), M["gold"], parent=parent, seg=12, rings=8)
    ellipsoid("CharmDiamond", tuple(c + Vector((0.002, -0.002, -0.042))), (0.014, 0.010, 0.023), M["gem"], parent=parent, seg=16, rings=10)
    disc("CharmCap", tuple(c + Vector((0.002, -0.002, -0.070))), 0.013, 0.017, M["gold"], parent=parent)
    for k in range(7):
        a = math.tau * k / 7
        base = c + Vector((0.002 + math.cos(a) * 0.007, -0.002 + math.sin(a) * 0.005, -0.076))
        sweep("CharmTassel%d" % k, [tuple(base), tuple(base + Vector((math.cos(a) * 0.004, 0, -0.040))), tuple(base + Vector((-math.cos(a) * 0.002, 0, -0.082)))], [0.005, 0.0065, 0.002], M["tassel"], sides=6, parent=parent)
def build_badge(name, loc, r, parent, rot=(math.radians(90), 0, 0)):
    g = empty(name, loc, rot, parent=parent)
    # in local space +Z faces outward after rot X 90 -> -Y
    disc("Rim", (0, 0, 0.0), r * 1.10, r * 0.20, M["gold"], parent=g, seg=40)
    disc("Blue", (0, 0, r * 0.070), r * 0.96, r * 0.16, M["badge_blue"], parent=g, seg=40)
    disc("Inner", (0, 0, r * 0.135), r * 0.84, r * 0.10, M["badge_deep"], parent=g, seg=40)
    zf = r * 0.20
    # Qwen mark: four rounded white arms in a pinwheel knot
    for k in range(4):
        a = math.radians(45 + k * 90)
        ellipsoid("Arm%d" % k, (math.cos(a) * r * 0.33, math.sin(a) * r * 0.33, zf), (r * 0.34, r * 0.19, r * 0.09), M["white"], rot=(0, 0, a + 0.35), parent=g, seg=18, rings=10)
    ellipsoid("Core", (0, 0, zf + r * 0.035), (r * 0.23, r * 0.23, r * 0.09), M["badge_blue"], parent=g, seg=18, rings=10)
    return g

def build_hat(parent):
    # soft tilted beret on top-left of head. Reference: crown spans x -0.42..+0.07, top z 1.62, rim slopes down-right.
    hg = empty("HatGroup", (-0.112, 0.012, 1.482), (math.radians(-5), math.radians(-18), math.radians(3)), parent=parent)
    # puffy beret dome (flattened, slightly asymmetric)
    dome = ellipsoid("BeretDome", (0.000, 0.005, 0.040), (0.256, 0.196, 0.118), M["beret"], parent=hg, seg=56, rings=28)
    # add soft lump on the left-top
    ellipsoid("BeretPuff", (-0.082, 0.010, 0.086), (0.172, 0.160, 0.098), M["beret_hi"], parent=hg, seg=40, rings=20)
    # inner rim band
    torus("BeretBand", (0, 0, -0.018), 0.225, 0.030, M["beret"], scale=(1, 0.79, 0.55), parent=hg, major_seg=64)
    # gold dashed stitch arc across the dome
    for k in range(12):
        t = k / 11.0
        a = math.radians(-150 + 150 * t)
        x = math.cos(a) * 0.205; y = math.sin(a) * 0.160 * 0.86
        z = 0.086 - 0.020 * (abs(x) / 0.21) ** 2
        ellipsoid("BeretStitch%d" % k, (x, y * 0.15 + 0.0, z), (0.012, 0.004, 0.0032), M["gold_thread"], rot=(0, 0, 0.25), parent=hg, seg=8, rings=6)
    # white fluffy trim along the front-right lower rim: row of overlapping soft clouds
    for k in range(22):
        t = k / 21.0
        a = math.radians(176 - 176 * t)   # front rim arc: from left (bow side) to right
        rx, ry = 0.218, 0.178
        xx = math.cos(a) * rx; yy = -math.sin(a) * ry
        rr = 0.034 + 0.007 * math.sin(math.pi * t) + 0.004 * math.sin(k * 2.1)
        ellipsoid("BeretFluff%d" % k, (xx, yy + 0.002, -0.010 + 0.004 * t), (rr * 1.25, rr, rr * 0.95), M["lace"], rot=(0, 0, a), parent=hg, seg=16, rings=10)
    # badge on front-left of beret
    build_badge("HatBadge", (-0.186, -0.146, 0.020), 0.064, hg, rot=(math.radians(72), math.radians(-8), math.radians(-20)))
    # white bow below badge on the left
    bow = empty("HatBow", (-0.296, -0.106, -0.070), (math.radians(6), 0, math.radians(-24)), parent=hg)
    for sx in (-1, 1):
        ellipsoid("BowLoop%d" % sx, (sx * 0.058, -0.005, 0.012), (0.058, 0.020, 0.034), M["white"], rot=(0, sx * 0.38, sx * 0.12), parent=bow, seg=24, rings=14)
        ellipsoid("BowLoopIn%d" % sx, (sx * 0.048, -0.018, 0.010), (0.032, 0.009, 0.018), M["white_shade"], rot=(0, sx * 0.38, sx * 0.12), parent=bow, seg=18, rings=10)
        # gold trim lines on loops
        sweep("BowTrim%d" % sx, [(sx * 0.022, -0.022, 0.018), (sx * 0.070, -0.022, 0.028), (sx * 0.098, -0.015, 0.012)], 0.0028, M["gold_thread"], sides=5, flat=0.6, parent=bow)
        # long ribbon tails (with gold edging) draping below-left
        sweep("BowTail%d" % sx, [(sx * 0.012, -0.006, -0.014), (sx * 0.046 + 0.010, -0.018, -0.070), (sx * 0.064 + 0.018, -0.020, -0.125), (sx * 0.070 + 0.022, -0.012, -0.175)], [0.016, 0.032, 0.032, 0.008], M["white"], sides=8, flat=0.22, parent=bow)
        sweep("BowTailTrim%d" % sx, [(sx * 0.060 + 0.012, -0.024, -0.080), (sx * 0.078 + 0.020, -0.024, -0.165)], 0.0028, M["gold_thread"], sides=5, flat=0.6, parent=bow)
    disc("BowCenter", (0, -0.024, 0.0), 0.024, 0.018, M["gold"], rot=(math.radians(90), 0, 0), parent=bow, seg=24)
    ellipsoid("BowGem", (0, -0.037, 0.0), (0.013, 0.008, 0.016), M["gem"], parent=bow, seg=14, rings=10)
    # hanging ring + blue diamond + tassel to z~1.08 (world), attached outside hat group so it hangs vertical
    hang = empty("HatHang", (-0.392, -0.118, 1.300), (0, 0, 0), parent=parent)
    sweep("HangCord", [(0, 0, 0), (0.004, -0.004, -0.030)], 0.004, M["gold_thread"], sides=6, parent=hang)
    torus("HangRing", (0.004, -0.006, -0.048), 0.024, 0.007, M["gold"], rot=(math.radians(90), 0, 0), parent=hang, major_seg=24)
    ellipsoid("HangDiamond", (0.006, -0.006, -0.100), (0.017, 0.012, 0.027), M["gem"], parent=hang, seg=16, rings=10)
    disc("HangCap", (0.006, -0.006, -0.136), 0.014, 0.017, M["gold"], parent=hang)
    for k in range(7):
        a = math.tau * k / 7
        base = (0.006 + math.cos(a) * 0.007, -0.006 + math.sin(a) * 0.004, -0.145)
        sweep("HangTassel%d" % k, [base, (base[0] + math.cos(a) * 0.003, base[1], base[2] - 0.042), (base[0] - math.cos(a) * 0.002, base[1], base[2] - 0.088)], [0.005, 0.0065, 0.002], M["tassel"], sides=6, parent=hang)
    # small blue hair tie at character-left temple
    ellipsoid("HairTie", (0.217, -0.030, 1.195), (0.020, 0.018, 0.024), M["blue"], rot=(0.1, 0.3, 0.2), parent=parent, seg=16, rings=10)

# ================================================================ BODY (reference-grounded)
def lathe_r_at(profile, z):
    for i in range(len(profile) - 1):
        z0, r0 = profile[i]; z1, r1 = profile[i + 1]
        if (z0 >= z >= z1) or (z1 >= z >= z0):
            f = (z - z0) / (z1 - z0) if z1 != z0 else 0.0
            return r0 + (r1 - r0) * f
    return profile[-1][1]

SKIRT_PROFILE = [(0.765, 0.132), (0.700, 0.175), (0.600, 0.225), (0.480, 0.268), (0.360, 0.300), (0.260, 0.320), (0.180, 0.318), (0.148, 0.306)]

def skirt_pt(theta, z, extra=0.0, y_scale=0.78):
    r = lathe_r_at(SKIRT_PROFILE, z) + extra
    return Vector((r * math.sin(theta), -r * math.cos(theta) * y_scale, z))

def meander(name, center, right, up, size, material, parent, normal_y=-1):
    """Square-spiral (回纹) gold motif as a thin polyline sweep in the XZ plane."""
    c = Vector(center); R = Vector(right).normalized(); U = Vector(up).normalized()
    s = size
    path = [(-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-0.55, 1.0), (-0.55, -0.15), (0.2, -0.15), (0.2, 0.4)]
    pts = [tuple(c + R * (x * s) + U * (y * s) + Vector((0, normal_y * 0.004, 0))) for x, y in path]
    sweep(name, pts, 0.0038, material, sides=6, parent=parent, steps=1, cap=True)

def draw_flower(name, cx, cz, rad, y_fn, material, parent, n=6, rot=0.0):
    for k in range(n):
        a = rot + math.tau * k / n
        ca, sa = math.cos(a), math.sin(a)
        # teardrop petal loop: center line then out and back
        loop = []
        for i in range(11):
            t = i / 10.0
            ang = math.tau * t
            # petal-local coordinates: along axis p (0..1), across q
            p = 0.5 - 0.5 * math.cos(ang)
            q = 0.30 * math.sin(ang) * (0.35 + 0.65 * p)
            lx = (p * rad * 1.05) * ca - (q * rad) * sa
            lz = (p * rad * 1.05) * sa + (q * rad) * ca
            loop.append((cx + lx, y_fn(cx + lx, cz + lz), cz + lz))
        sweep(name + "_%d" % k, loop, 0.0036, material, sides=6, parent=parent, steps=3)
    # stamen
    ellipsoid(name + "_core", (cx, y_fn(cx, cz) - 0.002, cz), (rad * 0.16, 0.004, rad * 0.16), material, parent=parent, seg=12, rings=8)

def build_sleeve(sx, parent):
    tag = "L" if sx < 0 else "R"
    # bare upper arm (off-shoulder robe)
    sweep("UpperArm_" + tag, [(sx * 0.150, -0.002, 0.900), (sx * 0.200, -0.008, 0.868), (sx * 0.240, -0.012, 0.836)], [0.046, 0.045, 0.043], M["skin"], sides=16, flat=0.95, parent=parent)
    # sleeve body: bell shaped, bending down to wrist
    ctrl = [(sx * 0.210, -0.006, 0.854), (sx * 0.272, -0.012, 0.808), (sx * 0.332, -0.018, 0.746), (sx * 0.378, -0.022, 0.700)]
    rad = [0.062, 0.096, 0.126, 0.140]
    sweep("Sleeve_" + tag, ctrl, rad, M["robe"], sides=22, flat=0.56, parent=parent)
    # hanging wide kimono drape under the sleeve (fills silhouette between cuff and robe tail)
    def SP(u, v):
        x = sx * (0.248 + 0.130 * u * (0.90 + 0.10 * v))
        ztop = 0.762 - 0.086 * u
        zbot = 0.548 - 0.098 * u + 0.034 * math.sin(math.pi * u)
        z = ztop + (zbot - ztop) * v
        y = -0.006 + 0.042 * v + 0.020 * math.sin(math.pi * u)
        return (x, y, z)
    panel("SleeveDrape_" + tag, SP, 14, 12, M["robe"], parent=parent, solidify=0.010)
    pts = [(SP(i / 12.0, 1.0)[0], SP(i / 12.0, 1.0)[1] - 0.004, SP(i / 12.0, 1.0)[2] - 0.004) for i in range(13)]
    sweep("SleeveDrapeHem_" + tag, pts, 0.0055, M["gold"], sides=6, flat=0.5, parent=parent, steps=2)
    for k in range(2):
        u = 0.32 + k * 0.34
        x, y, z = SP(u, 0.72)
        meander("SleeveDrapeMeander_%s%d" % (tag, k), (x, y - 0.010, z), (sx, 0, 0.22 * sx), (0.22 * sx * sx, 0, 1), 0.016, M["gold_thread"], parent)
    # sleeve cuff opening: white outer band + pink inner lining ring
    cuff = Vector(ctrl[-1]); tan = (Vector(ctrl[-1]) - Vector(ctrl[-2])).normalized()
    ring_at("CuffWhite_" + tag, tuple(cuff - tan * 0.004), tuple(tan), 0.134, 0.012, M["white"], parent=parent, scale_y=0.58)
    ring_at("CuffPink_" + tag, tuple(cuff + tan * 0.010), tuple(tan), 0.112, 0.012, mat("CuffPink", "#F2C9D2", 0.72, emit=0.06), parent=parent, scale_y=0.58)
    # cuff dark interior disk so opening doesn't look hollow-through
    disc("CuffInner_" + tag, tuple(cuff + tan * 0.002), 0.098, 0.012, M["robe_dark"], rot=tan.to_track_quat("Z", "Y").to_euler(), parent=parent, scale=(1, 0.56, 1))
    # gold trim bands on sleeve near cuff and shoulder
    for i, tpos in enumerate((0.34, 0.42, 0.90)):
        # interpolate along raw path
        f = tpos * (len(ctrl) - 1); idx = int(f); ff = f - idx
        a = Vector(ctrl[idx]); b = Vector(ctrl[min(idx + 1, len(ctrl) - 1)])
        c = a.lerp(b, ff)
        tt = (b - a).normalized()
        rr = rad[idx] + (rad[min(idx + 1, len(rad) - 1)] - rad[idx]) * ff
        ring_at("SleeveTrim_%s%d" % (tag, i), tuple(c), tuple(tt), rr + 0.004, 0.0055, M["gold"], parent=parent, scale_y=0.58)
    # decorated gold meander band running along the front of sleeve (shoulder -> cuff)
    for k in range(3):
        tt = 0.18 + k * 0.22
        f = tt * (len(ctrl) - 1); idx = int(f); ff = f - idx
        c = Vector(ctrl[idx]).lerp(Vector(ctrl[min(idx + 1, len(ctrl) - 1)]), ff)
        rr = rad[idx] + (rad[min(idx + 1, len(rad) - 1)] - rad[idx]) * ff
        cy = c.y - rr * 0.56 - 0.004
        meander("SleeveMeander_%s%d" % (tag, k), (c.x, cy - 0.008, c.z), (sx * 0.92, 0, 0.38), (-sx * 0.38, 0, 0.92), 0.018, M["gold_thread"], parent)
    # hand: palm + 4 fingers + thumb, open hand spreading outward
    wrist = cuff + tan * 0.030
    palm = Vector((sx * 0.418, -0.026, 0.678))
    ellipsoid("Palm_" + tag, tuple(palm), (0.044, 0.024, 0.038), M["skin"], rot=(0, sx * 0.5, 0), parent=parent, seg=18, rings=12)
    for i in range(4):
        ang = (-0.10 + i * 0.27)
        d = Vector((sx * math.cos(ang), -0.10, -0.34 + i * 0.13)).normalized()
        base = palm + d * 0.030
        tip = base + d * (0.064 - 0.008 * abs(i - 1.2))
        sweep("Finger_%s%d" % (tag, i), [tuple(base), tuple(base + (tip - base) * 0.55), tuple(tip)], [0.0135, 0.012, 0.009], M["skin"], sides=8, flat=0.9, parent=parent)
    # thumb pointing down-inward
    tb = palm + Vector((sx * -0.022, -0.008, -0.020)); tt2 = tb + Vector((sx * -0.018, -0.004, -0.060))
    sweep("Thumb_" + tag, [tuple(tb), tuple(tb + (tt2 - tb) * 0.5), tuple(tt2)], [0.015, 0.013, 0.010], M["skin"], sides=8, flat=0.9, parent=parent)

def build_robe_tail(sx, parent):
    tag = "L" if sx < 0 else "R"
    wide = sx < 0   # viewer-left panel is the prominent outer-robe panel (reference asymmetry)
    def P(u, v):
        if wide:
            xt = sx * (0.160 + 0.195 * u)
            xb = sx * (0.210 + 0.245 * u)
            zt = 0.660 - 0.060 * u
            zb = 0.238 + 0.030 * math.cos(u * math.pi * 0.9)
            yoff = 0.135
        else:
            xt = sx * (0.295 + 0.080 * u)
            xb = sx * (0.352 + 0.090 * u)
            zt = 0.660 - 0.040 * u
            zb = 0.262 + 0.025 * math.cos(u * math.pi * 0.9)
            yoff = -0.168
        x = xt + (xb - xt) * v ** 0.85
        z = zt + (zb - zt) * v
        y = yoff + (0.045 if wide else 0.012) * math.sin(math.pi * min(1.0, u * 0.95)) * (0.25 + 0.75 * v) + (0.02 if wide else 0.0) * v
        return (x, y, z)
    panel("RobeTail_" + tag, P, 16, 18, M["robe"], parent=parent, solidify=0.012)
    for j, vv in enumerate((0.58, 0.70)):
        if not wide and j == 0: continue
        pts = [P(u / 10.0, vv) for u in range(11)]
        pts = [(x, y - 0.004, z) for x, y, z in pts]
        sweep("RobeTailBand_%s%d" % (tag, j), pts, 0.0055, M["gold"], sides=6, flat=0.5, parent=parent, steps=2)
    pts = [P(u / 12.0, 1.0) for u in range(13)]
    pts = [(x, y - 0.004, z - 0.004) for x, y, z in pts]
    sweep("RobeTailHem_" + tag, pts, 0.0065, M["gold"], sides=6, flat=0.5, parent=parent, steps=2)
    nm = 4 if wide else 0
    for k in range(nm):
        u = 0.16 + k * 0.23
        x, y, z = P(u, 0.76)
        meander("RobeTailMeander_%s%d" % (tag, k), (x, y - 0.012, z), (sx * 1, 0, 0), (0, 0, 1), 0.020, M["gold_thread"], parent)

def build_body(parent):
    body = empty("Body", parent=parent)

    # ---------- white pleated underskirt
    prof = [(0.765, 0.132), (0.700, 0.175), (0.600, 0.225), (0.480, 0.268), (0.360, 0.300), (0.260, 0.320), (0.185, 0.318), (0.150, 0.305)]
    lathe("Underskirt", prof, M["white"], seg=112, y_scale=0.78, pleat_k=28, pleat_amp=0.030, parent=body, hem_wave=0.012, hem_k=28, cap_bottom=True)
    # ---------- blue overskirt side panels (left & right arcs)
    blue_prof = [(0.758, 0.142), (0.690, 0.190), (0.585, 0.244), (0.460, 0.284), (0.345, 0.312), (0.268, 0.324), (0.246, 0.324), (0.222, 0.328), (0.200, 0.331)]
    for sx, arc in ((-1, (-1.95, -0.52)), (1, (0.52, 1.95))):
        lathe("BlueSkirt_%s" % ("L" if sx < 0 else "R"), blue_prof, M["skirt_blue"], seg=44, y_scale=0.78, arc=arc, parent=body)
        # gold hem line + upper border on side panel
        for j, (z, extra) in enumerate(((0.232, 0.006), (0.320, 0.005))):
            pts = [tuple(skirt_pt(arc[0] + (arc[1] - arc[0]) * i / 16.0, z, extra)) for i in range(17)]
            sweep("BlueSkirtTrim_%s%d" % ("L" if sx < 0 else "R", j), pts, 0.005, M["gold"], sides=6, flat=0.5, parent=body, steps=1)
        # X-lattice gold pattern near hem (diamond criss-cross like the reference blue skirt panel)
        for j in range(3):
            thA = arc[0] + 0.16 + j * 0.50
            thB = thA + 0.42
            zH, zL = 0.385, 0.262
            for sgn, tagp in ((1, "a"), (-1, "b")):
                pts = []
                for i in range(13):
                    f = i / 12.0
                    th = thA + (thB - thA) * f
                    zz = (zH + (zL - zH) * (f * 2)) if f <= 0.5 else (zL + (zH - zL) * ((f - 0.5) * 2))
                    pts.append(tuple(skirt_pt(th, zz, 0.007)))
                sweep("SkirtX_%s%d_%s" % ("L" if sx < 0 else "R", j, tagp), pts, 0.0042, M["gold_thread"], sides=6, flat=0.5, parent=body, steps=1)

    # ---------- navy robe back/side skirt panel behind everything
    back_prof = [(0.745, 0.150), (0.660, 0.212), (0.540, 0.262), (0.420, 0.304), (0.325, 0.330), (0.290, 0.336)]
    lathe("RobeBack", back_prof, M["robe_dark"], seg=48, y_scale=0.80, arc=(0.95, 2.20 + math.pi), parent=body)
    pts = [tuple(Vector((r * math.sin(0.95 + (2.20) * i / 20.0), -r * math.cos(0.95 + (2.20) * i / 20.0) * 0.80, 0.298))) for i, r in enumerate([0.334] * 21)]
    sweep("RobeBackHem", pts, 0.007, M["gold"], sides=6, flat=0.5, parent=body, steps=1)

    # ---------- white apron front panel with curved hem + piping
    def apron_r(z): return lathe_r_at(SKIRT_PROFILE, z) + 0.016
    def apron_pt(u, v, extra=0.0):
        half = 0.32 + 0.42 * v   # angular half-width grows downward
        th = (u * 2 - 1) * half - 0.125 - 0.085 * v
        ztop = 0.760; zbot = 0.238 + 0.030 * ((u * 2 - 1) ** 2)
        z = ztop + (zbot - ztop) * v
        r = apron_r(z) + extra
        return Vector((r * math.sin(th), -r * math.cos(th) * 0.80, z))
    panel("Apron", lambda u, v: tuple(apron_pt(u, v)), 32, 22, M["white"], parent=body, solidify=0.012)
    # piping along apron edges
    for tag, fn in (("L", lambda t: apron_pt(0.0, t, 0.004)), ("R", lambda t: apron_pt(1.0, t, 0.004))):
        sweep("ApronPipe_" + tag, [tuple(fn(i / 14.0)) for i in range(15)], 0.0046, M["embroidery"], sides=6, flat=0.5, parent=body, steps=2)
    sweep("ApronHem", [tuple(apron_pt(i / 24.0, 1.0, 0.004)) for i in range(25)], 0.0052, M["embroidery"], sides=6, flat=0.5, parent=body, steps=2)
    # small scallop lace under apron hem
    for k in range(13):
        u = 0.06 + 0.88 * k / 12.0
        p = apron_pt(u, 1.0, 0.006)
        ellipsoid("ApronScallop%d" % k, (p.x, p.y, p.z - 0.006), (0.016, 0.005, 0.011), M["lace"], parent=body, seg=12, rings=8)

    # ---------- apron floral line-art embroidery (pale blue lilies)
    def apron_y_at(x, z):
        # search along surface for closest x
        best = None
        for i in range(61):
            u = i / 60.0
            for j in range(41):
                v = j / 40.0
                p = apron_pt(u, v, 0.007)
                d = abs(p.x - x) + abs(p.z - z) * 3.0
                if best is None or d < best[0]: best = (d, p.y)
        return best[1]
    emb = M["embroidery"]
    draw_flower("LilyBig", -0.090, 0.352, 0.088, apron_y_at, emb, body, n=6, rot=0.3)
    draw_flower("LilySmall", 0.010, 0.300, 0.064, apron_y_at, emb, body, n=5, rot=0.9)
    # stems & leaves from flowers up toward waist
    for k, (sx0, z0, z1, bend) in enumerate([(-0.090, 0.352, 0.60, -0.03), (0.012, 0.300, 0.56, 0.04)]):
        pts = []
        for i in range(10):
            t = i / 9.0
            x = sx0 + bend * math.sin(math.pi * t) + 0.02 * t * (1 if k else -1)
            z = z0 + (z1 - z0) * t
            pts.append((x, apron_y_at(x, z) - 0.002, z))
        sweep("LilyStem%d" % k, pts, 0.0042, emb, sides=6, parent=body, steps=3)
        for j in range(3):
            t = 0.35 + j * 0.22
            x = sx0 + bend * math.sin(math.pi * t) + 0.02 * t * (1 if k else -1)
            z = z0 + (z1 - z0) * t
            sgn = 1 if (j + k) % 2 == 0 else -1
            leaf = [(x, apron_y_at(x, z), z), (x + sgn * 0.045, apron_y_at(x + sgn * 0.045, z + 0.022) - 0.002, z + 0.022), (x + sgn * 0.085, apron_y_at(x + sgn * 0.085, z + 0.035) - 0.003, z + 0.035), (x + sgn * 0.05, apron_y_at(x + sgn * 0.05, z + 0.04) - 0.002, z + 0.040), (x, apron_y_at(x, z), z + 0.008)]
            sweep("LilyLeaf%d_%d" % (k, j), leaf, [0.003, 0.007, 0.002, 0.007, 0.003], emb, sides=6, parent=body, steps=3)
    # small embroidery dots near apron top
    for k, (x, z) in enumerate([(-0.115, 0.60), (-0.095, 0.545), (-0.125, 0.49), (0.09, 0.47), (0.105, 0.525)]):
        ellipsoid("EmbDot%d" % k, (x, apron_y_at(x, z) - 0.002, z), (0.007, 0.003, 0.007), emb, parent=body, seg=10, rings=6)

    # ---------- white bodice
    torso_prof = [(0.755, 0.128), (0.800, 0.132), (0.850, 0.140), (0.898, 0.148), (0.925, 0.138), (0.945, 0.105), (0.955, 0.070)]
    lathe("Bodice", torso_prof, M["white"], seg=64, y_scale=0.74, parent=body, cap_top=True)
    # breast shaping hint (subtle) and center placket
    sweep("Placket", [(0.0, -0.108, 0.775), (0.0, -0.112, 0.84), (0.0, -0.110, 0.90), (0.0, -0.095, 0.935)], 0.006, M["white_shade"], sides=6, flat=0.4, parent=body)
    # gold frog buttons (4 pairs) down the chest
    for k, (z, w) in enumerate([(0.884, 0.020), (0.854, 0.022), (0.824, 0.022), (0.794, 0.020)]):
        y = -0.109 - 0.004 * math.cos((z - 0.86) * 20)
        for sx in (-1, 1):
            torus("FrogLoop_%d_%d" % (k, sx), (sx * w * 0.55, y - 0.002, z), 0.0085, 0.0028, M["gold"], rot=(math.radians(90), 0, 0), parent=body, major_seg=16, minor_seg=6)
        sweep("FrogBar_%d" % k, [(-w * 0.9, y - 0.004, z), (w * 0.9, y - 0.004, z)], 0.0028, M["gold"], sides=6, parent=body)
        ellipsoid("FrogKnot_%d" % k, (0, y - 0.007, z), (0.006, 0.004, 0.006), M["gold"], parent=body, seg=10, rings=6)
    # stand collar + pointed white lapels
    torus("CollarBand", (0, 0.004, 0.950), 0.060, 0.014, M["white"], scale=(1, 0.88, 0.95), parent=body, major_seg=40)
    for sx in (-1, 1):
        pts = [(sx * 0.016, -0.086, 0.946), (sx * 0.078, -0.090, 0.918), (sx * 0.086, -0.100, 0.898), (sx * 0.036, -0.114, 0.860)]
        sweep("Lapel_%d" % sx, pts, [0.012, 0.022, 0.020, 0.003], M["lace"], sides=10, flat=0.30, parent=body, steps=3, cap=True)
    # necklace: V cord + blue bead at throat + gold diamond pendant with blue gem
    for sx in (-1, 1):
        sweep("NeckCord_%d" % sx, [(sx * 0.052, -0.062, 0.946), (sx * 0.030, -0.086, 0.930), (0.0, -0.100, 0.914)], 0.0032, M["blue"], sides=6, parent=body, steps=3)
    ellipsoid("ThroatBead", (0, -0.086, 0.938), (0.010, 0.007, 0.010), M["gem"], parent=body, seg=14, rings=8)
    ellipsoid("PendantGold", (0, -0.100, 0.916), (0.022, 0.007, 0.026), M["gold"], rot=(0, math.radians(45), 0), parent=body, seg=4, rings=2)
    ellipsoid("PendantGem", (0, -0.106, 0.916), (0.011, 0.005, 0.013), M["gem"], rot=(0, math.radians(45), 0), parent=body, seg=4, rings=2)

    # ---------- sleeves & hands, robe tails
    for sx in (-1, 1):
        build_sleeve(sx, body)
        build_robe_tail(sx, body)

    # ---------- waist sash + badge + bows + hanging charms
    torus("Sash", (0, 0.002, 0.762), 0.138, 0.022, M["blue"], scale=(1, 0.76, 0.72), parent=body, major_seg=56)
    torus("SashTrimT", (0, 0.002, 0.778), 0.137, 0.006, M["white"], scale=(1, 0.76, 0.6), parent=body, major_seg=56)
    torus("SashTrimB", (0, 0.002, 0.746), 0.139, 0.006, M["white"], scale=(1, 0.76, 0.6), parent=body, major_seg=56)
    # navy bow loops behind waist badge (character right/viewer left)
    for k, (dx, dz, rot) in enumerate([(-0.050, 0.028, -0.55), (-0.092, -0.004, -1.05), (-0.040, -0.030, 0.65)]):
        ellipsoid("WaistBowLoop%d" % k, (-0.090 + dx, -0.104, 0.762 + dz), (0.062, 0.022, 0.034), M["robe"], rot=(0, 0, rot), parent=body, seg=20, rings=12)
    # ribbon tails hanging from waist badge (viewer left)
    for k, (x0, x1, z1, mname) in enumerate([(-0.115, -0.150, 0.575, "blue"), (-0.098, -0.118, 0.615, "white")]):
        sweep("WaistRibbon%d" % k, [(x0, -0.112, 0.748), ((x0 + x1) * 0.5 - 0.008, -0.150, 0.68), (x1, -0.176, 0.63), (x1 - 0.006, -0.190, z1)], [0.016, 0.028, 0.028, 0.007], M[mname], sides=8, flat=0.22, parent=body)
        ellipsoid("WaistRibbonTip%d" % k, (x1 - 0.006, -0.191, z1 + 0.006), (0.020, 0.005, 0.010), M["gold"], parent=body, seg=10, rings=6)
    build_badge("WaistBadge", (-0.086, -0.132, 0.764), 0.044, body, rot=(math.radians(90), 0, math.radians(-8)))
    # small blue-white striped bow at center-right
    bowp = Vector((0.055, -0.118, 0.766))
    for sx in (-1, 1):
        ellipsoid("MiniBowLoop%d" % sx, tuple(bowp + Vector((sx * 0.026, -0.006, 0.006))), (0.028, 0.014, 0.018), M["skirt_blue_light"], rot=(0, sx * 0.35, 0), parent=body, seg=16, rings=10)
        sweep("MiniBowStripe%d" % sx, [tuple(bowp + Vector((sx * 0.010, -0.018, 0.004))), tuple(bowp + Vector((sx * 0.036, -0.018, 0.010)),), tuple(bowp + Vector((sx * 0.050, -0.012, 0.008)))], 0.003, M["white"], sides=5, flat=0.5, parent=body)
        sweep("MiniBowTail%d" % sx, [tuple(bowp + Vector((sx * 0.006, -0.004, -0.010))), tuple(bowp + Vector((sx * 0.020, -0.012, -0.045))), tuple(bowp + Vector((sx * 0.032, -0.014, -0.078)))], [0.008, 0.015, 0.004], M["skirt_blue_light"], sides=7, flat=0.25, parent=body)
    ellipsoid("MiniBowKnot", tuple(bowp + Vector((0, -0.010, 0.0))), (0.013, 0.010, 0.014), M["blue"], parent=body, seg=14, rings=10)
    # thin dark blue cord swag from badge to right, ending in cross + diamond + tassel charm
    swag = [(-0.050, -0.134, 0.752), (-0.015, -0.146, 0.722), (0.030, -0.152, 0.706), (0.072, -0.148, 0.722), (0.082, -0.146, 0.745)]
    sweep("WaistCord", swag, 0.0048, M["blue"], sides=6, parent=body, steps=4)
    # small gold bead on cord + drop to charm
    ellipsoid("CordBead", (0.020, -0.154, 0.712), (0.009, 0.008, 0.009), M["gold"], parent=body, seg=12, rings=8)
    sweep("CharmDrop", [(0.082, -0.148, 0.748), (0.086, -0.152, 0.700), (0.090, -0.158, 0.660)], 0.0042, M["blue"], sides=6, parent=body, steps=3)
    cc = Vector((0.090, -0.162, 0.640))
    ellipsoid("WaistCharmCrossV", tuple(cc), (0.008, 0.006, 0.021), M["gold"], parent=body, seg=12, rings=8)
    ellipsoid("WaistCharmCrossH", tuple(cc + Vector((0, -0.001, 0.005))), (0.016, 0.006, 0.007), M["gold"], parent=body, seg=12, rings=8)
    ellipsoid("WaistCharmDiamond", tuple(cc + Vector((0.002, -0.002, -0.040))), (0.014, 0.010, 0.022), M["gem"], parent=body, seg=14, rings=10)
    disc("WaistCharmCap", tuple(cc + Vector((0.002, -0.002, -0.066))), 0.013, 0.017, M["gold"], parent=body)
    for k in range(7):
        a = math.tau * k / 7
        base = cc + Vector((0.002 + math.cos(a) * 0.007, -0.002 + math.sin(a) * 0.005, -0.072))
        sweep("WaistTassel%d" % k, [tuple(base), tuple(base + Vector((math.cos(a) * 0.004, 0, -0.040))), tuple(base + Vector((-math.cos(a) * 0.002, 0, -0.082)))], [0.005, 0.0065, 0.002], M["tassel"], sides=6, parent=body)

    # ---------- legs, socks, shoes
    for sx in (-1, 1):
        tag = "L" if sx < 0 else "R"
        sweep("Leg_" + tag, [(sx * 0.070, 0.004, 0.30), (sx * 0.070, 0.002, 0.16), (sx * 0.072, 0.0, 0.10)], 0.036, M["skin"], sides=12, flat=0.95, parent=body, steps=2)
        sweep("Sock_" + tag, [(sx * 0.070, 0.0, 0.155), (sx * 0.070, -0.002, 0.105), (sx * 0.070, -0.008, 0.062)], [0.038, 0.037, 0.039], M["sock"], sides=16, flat=0.95, parent=body, steps=2)
        torus("SockRuffle_" + tag, (sx * 0.070, 0.0, 0.153), 0.037, 0.010, M["lace"], scale=(1, 0.95, 0.9), parent=body, major_seg=24)
        # shoe: rounded toe pointing forward (-Y)
        ellipsoid("Shoe_" + tag, (sx * 0.070, -0.032, 0.038), (0.044, 0.075, 0.038), M["shoe"], parent=body, seg=28, rings=18)
        ellipsoid("Sole_" + tag, (sx * 0.070, -0.032, 0.011), (0.046, 0.077, 0.011), M["robe_dark"], parent=body, seg=24, rings=10)
        # strap over instep + gold buckle
        band = []
        for i in range(9):
            a = math.pi * i / 8.0
            band.append((sx * 0.070 + 0.043 * math.cos(a), -0.020, 0.056 + 0.026 * math.sin(a) - 0.010 * (1 - math.sin(a))))
        sweep("ShoeStrap_" + tag, band, 0.0072, M["skirt_blue_light"], sides=7, flat=0.6, parent=body)
        ellipsoid("ShoeBuckle_" + tag, (sx * 0.070, -0.060, 0.056), (0.012, 0.007, 0.010), M["gold"], parent=body, seg=12, rings=8)
        # toe bow tiny
        ellipsoid("ShoeBow_" + tag, (sx * 0.070, -0.098, 0.050), (0.017, 0.009, 0.010), M["skirt_blue"], parent=body, seg=14, rings=8)
# ================================================================ STUDIO
def setup_studio():
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 3.0, 0.0), rotation=(math.radians(90), 0, 0))
    bd = bpy.context.object; bd.name = "Backdrop"; link(bd); bd.data.materials.append(mat("BackdropMat", "#9AA1AE", 0.9, emit=0.15))
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0.0))
    fl = bpy.context.object; fl.name = "Floor"; link(fl); fl.data.materials.append(mat("FloorMat", "#8C93A2", 0.9, emit=0.12))
    def area(name, loc, target, energy, size, color):
        bpy.ops.object.light_add(type="AREA", location=loc)
        l = bpy.context.object; l.name = name; l.data.energy = energy; l.data.size = size; l.data.color = color
        l.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); link(l)
    area("Key", (-2.2, -3.6, 3.0), (0, 0, 0.95), 118, 3.2, (1.0, 0.97, 0.94))
    area("Fill", (2.6, -3.0, 1.7), (0, 0, 0.9), 54, 2.8, (0.88, 0.92, 1.0))
    area("Rim", (1.2, 2.8, 2.6), (0, 0, 1.0), 55, 2.4, (0.85, 0.90, 1.0))
    area("Back", (-2.0, 2.6, 1.8), (0, 0, 0.9), 32, 2.4, (1.0, 0.9, 0.86))
    area("Front", (0, -3.4, 1.4), (0, 0, 1.0), 26, 2.0, (1.0, 1.0, 1.0))
    area("Warm", (1.2, -3.2, 2.4), (0, 0, 1.3), 22, 2.0, (1.0, 0.88, 0.84))
    bpy.ops.object.camera_add(); cam = bpy.context.object; cam.name = "Cam"; link(cam)
    cam.data.type = "ORTHO"; scene.camera = cam
    return cam

def render(name, cam, loc, target, ortho, res=(900, 1240)):
    scene.render.resolution_x, scene.render.resolution_y = res
    cam.location = loc
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    cam.data.ortho_scale = ortho
    scene.render.filepath = os.path.join(OUT_DIR, name + ".png")
    bpy.ops.render.render(write_still=True)
    print("RENDERED", name)

def main():
    root = empty("QwenChibi")
    hg = empty("HeadGroup", parent=root)
    build_head(hg); build_face(hg); build_hair(hg); build_braid(hg); build_hat(hg)
    if STAGE == "full":
        build_body(root)
    cam = setup_studio()
    scene.render.film_transparent = True
    for nm in ("Backdrop", "Floor"):
        ob = bpy.data.objects.get(nm)
        if ob: ob.hide_render = True
    if STAGE == "head":
        render("v2_head_front", cam, (0, -5.0, 1.17), (0, 0, 1.17), 1.16, (1000, 1000))
        render("v2_head_34", cam, (2.4, -4.4, 1.22), (0, 0, 1.17), 1.18, (1000, 1000))
    else:
        render("v2_front", cam, (0, -5.0, 0.81), (0, 0, 0.81), 1.72, (900, 1240))
        render("v2_34", cam, (2.7, -4.4, 0.95), (0, 0, 0.80), 1.76, (900, 1240))
        render("v2_face", cam, (0, -5.0, 1.16), (0, 0, 1.16), 0.62, (1000, 1000))
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_DIR, "qwen_v2_%s.blend" % STAGE))
    print("SAVED", OUT_DIR)

main()






