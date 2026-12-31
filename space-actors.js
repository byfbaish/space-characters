/*!
 * SpaceActors v1.3.1
 * Reusable procedural 3D character library for Three.js (r158).
 * Archetypes: humanoid / quadruped / spirit / mech / qwen / qwenChibi (fan tribute).
 * MIT License. Built by byfbaish.
 * Runtime usage: SpaceActors.createLibrary({ THREE, scene, camera, renderer, bubbleRoot })
 */


/* ===== 00_head.js ===== */

(function (global) {
  'use strict';

  var VERSION = '1.3.1';
  var TYPE = 'space-actors';
  var THREE_PIN = '0.158.0';

  var COMMON_ACTIONS = ['idle', 'move', 'run', 'sit', 'wave', 'bow', 'clap', 'talk', 'listen', 'think', 'sleep', 'dance', 'use', 'pickUp', 'ride', 'happy', 'sad', 'angry', 'surprised', 'click'];

  var ACTION_LABELS = {
    idle: '待机', move: '行走', run: '奔跑', sit: '坐下', wave: '挥手', bow: '鞠躬', clap: '鼓掌', talk: '说话', listen: '倾听', think: '思考', sleep: '睡觉', dance: '跳舞', use: '使用', pickUp: '拾取', ride: '骑乘', happy: '开心', sad: '难过', angry: '生气', surprised: '惊讶', click: '点击回应',
    lie: '伏卧', tailWag: '摇尾', sniff: '嗅探', hover: '漂浮', swirl: '旋绕', pulse: '脉冲', gather: '聚散', scan: '扫描', charge: '充能', armExtend: '伸展', roll: '滚动', nod: '点头', point: '指向', jump: '跳跃',
    fan: '展扇', curtsy: '提裙礼', spin: '旋身', sip: '品奶茶', wink: '眨眼'
  };

  var ACTION_DURATION = {
    idle: 0, move: 0, run: 0, hover: 0, lie: 0, tailWag: 0,
    wave: 2.3, bow: 2.1, clap: 2.5, talk: 2.9, listen: 2.6, think: 3.0, sleep: 3.6, dance: 4.4, use: 2.5, pickUp: 2.4, ride: 3.0,
    happy: 2.5, sad: 3.0, angry: 2.5, surprised: 2.1, click: 1.5,
    swirl: 3.2, pulse: 2.4, gather: 3.0, scan: 3.2, charge: 2.8, armExtend: 2.4, roll: 3.2, nod: 1.8, point: 2.2, jump: 2.2, sniff: 2.4,
    fan: 3.2, curtsy: 3.2, spin: 3.4, sip: 3.0, wink: 2.2
  };

  var LOOP_ACTIONS = { idle: 1, walk: 1, run: 1, hover: 1, lie: 1, tailWag: 1 };

  var DEFAULT_PALETTE = {
    primary: 0xe7e0d2,
    secondary: 0x39434f,
    accent: 0xc97f48,
    metal: 0xbaa27c,
    skin: 0xd9ab8d,
    hair: 0x2b3038,
    glow: 0x63ddd4,
    dark: 0x161a20,
    cloth: 0x6d7983,
    glass: 0x8bd4d8,
    hairLight: 0x8fa4f2, hairDeep: 0x3f49a6,
    robe: 0x262c63, ribbon: 0x2f3b8f, porcelain: 0xf6f7fc,
    iris: 0x6b66d9, irisDark: 0x3a2f8f, lip: 0xd98b94, blush: 0xf3a7ae,
    sock: 0xf5f4fb, shoe: 0x2e3675, fan: 0x5d6fd6, fanLight: 0xbcc9fa, pattern: 0x6d7fd6
  };

  var PALETTES = {
    mist: {
      name: '晨雾', label: 'MIST', note: '暖白 / 石板灰 / 湖水青',
      primary: 0xe7e0d2, secondary: 0x39434f, accent: 0xc97f48, metal: 0xbaa27c, skin: 0xd9ab8d, hair: 0x2b3038, glow: 0x63ddd4, dark: 0x161a20, cloth: 0x6d7983, glass: 0x8bd4d8
    },
    ember: {
      name: '余烬', label: 'EMBER', note: '骨白 / 赤陶 / 琥珀光',
      primary: 0xefe0cd, secondary: 0x4b2f2b, accent: 0xd25732, metal: 0xc5975c, skin: 0xd5a07f, hair: 0x2c1d1c, glow: 0xffb24c, dark: 0x1b1211, cloth: 0x8b5c4f, glass: 0xf3b36f
    },
    aurora: {
      name: '极光', label: 'AURORA', note: '霜白 / 深青 / 薄荷绿',
      primary: 0xdcf1ec, secondary: 0x223c45, accent: 0x7a67d8, metal: 0xa8c8c9, skin: 0xcfa993, hair: 0x1c2b35, glow: 0x69f0bd, dark: 0x0d1a23, cloth: 0x4e7c84, glass: 0x9ef0dc
    },
    graphite: {
      name: '石墨', label: 'GRAPHITE', note: '冷银 / 石墨黑 / 电光蓝',
      primary: 0xd3d8dd, secondary: 0x262b31, accent: 0xef863b, metal: 0x8f98a2, skin: 0xc99f88, hair: 0x171b20, glow: 0x76b6ff, dark: 0x0f1216, cloth: 0x4b535d, glass: 0x8ab7e8
    },
    qwen: {
      name: '青花', label: 'QINGHUA', note: '月白 / 青花蓝 / 蓝紫发 / 鎏金',
      primary: 0xf3f5fd, secondary: 0x4f5fc4, accent: 0x6c7fe0, metal: 0xd8b56e, skin: 0xf5ded2, hair: 0x5a6ac9, glow: 0x9db2ff, dark: 0x222a5e, cloth: 0x4a59b5, glass: 0x9bb0ff,
      hairLight: 0x93a6f4, hairDeep: 0x3c46a3, robe: 0x262c64, ribbon: 0x2e3a90, porcelain: 0xf7f8fd,
      iris: 0x6d68dc, irisDark: 0x372c8b, lip: 0xd98a95, blush: 0xf2a6b0,
      sock: 0xf6f5fb, shoe: 0x2c3474, fan: 0x5b6dd8, fanLight: 0xc2ceff, pattern: 0x6d80da
    }
  };

  var ARCHETYPES = {
    humanoid: {
      id: 'humanoid', name: '行者', code: 'WAYFARER · H-01', title: '通用人形', tag: '人形 / HUMANOID',
      desc: '可换装、可做表情的中性人形模板，适合访客、住客、Muse 新形象槽位。',
      actions: COMMON_ACTIONS.concat(['nod', 'point', 'jump']),
      extras: ['nod', 'point', 'jump'],
      height: 1.75
    },
    quadruped: {
      id: 'quadruped', name: '灵兽', code: 'STARHOUND · Q-02', title: '四足动物', tag: '四足 / QUADRUPED',
      desc: '带鞍具与蓬松鬃尾的四足模板，可巡游、伏卧、被骑乘。',
      actions: COMMON_ACTIONS.concat(['lie', 'tailWag', 'sniff']),
      extras: ['lie', 'tailWag', 'sniff'],
      height: 1.28
    },
    spirit: {
      id: 'spirit', name: '星灯', code: 'LUMINA · S-03', title: '悬浮灵体', tag: '灵体 / SPIRIT',
      desc: '瓷面、金环与半透明纱幕构成的悬浮灵体，靠光色与姿态表达情绪。',
      actions: COMMON_ACTIONS.concat(['hover', 'swirl', 'pulse', 'gather']),
      extras: ['hover', 'swirl', 'pulse', 'gather'],
      height: 1.85
    },
    mech: {
      id: 'mech', name: '机偶', code: 'KITE · M-04', title: '机械体', tag: '机械 / MECH',
      desc: '带 LED 面屏、外露关节与能量核心的紧凑机偶，适合工具型智能体。',
      actions: COMMON_ACTIONS.concat(['scan', 'charge', 'armExtend', 'roll']),
      extras: ['scan', 'charge', 'armExtend', 'roll'],
      height: 1.68
    },
    qwen: {
      id: 'qwen', name: '千问大小姐', code: 'DAXIAOJIE · Q-05', title: '限定还原', tag: '国风 / FAN TRIBUTE',
      desc: '社区同人形象「千问大小姐」的程序化 3D 致敬还原：蓝紫长卷发、侧戴青花小帽、粗麻花辫、白底立领长裙与藏蓝大袖，执折扇、携千金锦囊。非官方作品。',
      actions: COMMON_ACTIONS.concat(['fan', 'curtsy', 'spin', 'sip', 'wink']),
      extras: ['fan', 'curtsy', 'spin', 'sip', 'wink'],
      height: 1.70
    },
    qwenChibi: {
      id: 'qwenChibi', name: '千问大小姐·Q版', code: 'CHIBI · Q-06', title: 'Q版限定', tag: 'Q版 / CHIBI TRIBUTE',
      desc: '千问大小姐 Q 版程序化致敬：约 2.2 头身、圆脸大眼、蓝紫长卷发、斜戴青花小帽与白色大蝴蝶结、白裙藏蓝大袖、蓝裙白围裙、折扇与千金锦囊。非官方作品。',
      actions: COMMON_ACTIONS.concat(['fan', 'curtsy', 'spin', 'sip', 'wink']),
      extras: ['fan', 'curtsy', 'spin', 'sip', 'wink'],
      height: 1.30
    }
  };

  var ACTION_ALIASES = { walk: 'move', run: 'run', float: 'hover', idle2: 'idle' };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function fract(v) { return v - Math.floor(v); }
  function damp(a, b, lambda, dt) { return a + (b - a) * (1 - Math.exp(-lambda * dt)); }
  function dampAngle(a, b, lambda, dt) {
    var d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    return a + d * (1 - Math.exp(-lambda * dt));
  }
  function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function pulse(t) { return Math.sin(Math.PI * clamp(t, 0, 1)); }
  function bounceOut(t) {
    t = clamp(t, 0, 1);
    var n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) { t -= 1.5 / d1; return n1 * t * t + 0.75; }
    if (t < 2.5 / d1) { t -= 2.25 / d1; return n1 * t * t + 0.9375; }
    t -= 2.625 / d1; return n1 * t * t + 0.984375;
  }
  function toHexNumber(v, fallback) {
    if (typeof v === 'number' && isFinite(v)) return v;
    if (typeof v === 'string') {
      var s = v.replace('#', '').trim();
      if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
      if (/^[0-9a-fA-F]{6}$/.test(s)) return parseInt(s, 16);
    }
    return fallback;
  }
  function mergePalette(base, patch) {
    var out = {};
    for (var k in base) out[k] = base[k];
    for (var kk in patch) {
      if (kk in base || kk === 'name') out[kk] = (kk === 'name') ? patch[kk] : toHexNumber(patch[kk], base[kk] || 0xffffff);
    }
    return out;
  }
  function clonePalette(p) { var o = {}; for (var k in p) o[k] = p[k]; return o; }

  function resolvePalette(p) {
    if (!p) return clonePalette(DEFAULT_PALETTE);
    if (typeof p === 'string') {
      var named = PALETTES[p];
      return named ? mergePalette(DEFAULT_PALETTE, named) : clonePalette(DEFAULT_PALETTE);
    }
    return mergePalette(DEFAULT_PALETTE, p);
  }


/* ===== 10_helpers.js ===== */

  function makeHelpers(THREE, initialPalette) {
    var H = {
      THREE: THREE,
      palette: resolvePalette(initialPalette),
      materials: [],
      geometries: [],
      textures: [],
      extraMaterials: [],
      paletteCbs: []
    };

    H.mat = function (role, opts) {
      opts = opts || {};
      var isPalette = Object.prototype.hasOwnProperty.call(H.palette, role);
      var base = {
        color: isPalette ? H.palette[role] : (opts.color != null ? opts.color : 0xffffff),
        roughness: 0.52,
        metalness: 0.02
      };
      if (role === 'metal') { base.metalness = 0.92; base.roughness = 0.26; }
      if (role === 'glow') { base.color = H.palette.glow; base.emissive = H.palette.glow; base.emissiveIntensity = 1.35; base.roughness = 0.3; base.metalness = 0.05; }
      if (role === 'skin') { base.roughness = 0.58; base.metalness = 0.0; }
      if (role === 'hair') { base.roughness = 0.42; base.metalness = 0.04; }
      if (role === 'glass') { base.roughness = 0.06; base.metalness = 0.0; base.transparent = true; base.opacity = opts.opacity != null ? opts.opacity : 0.3; base.depthWrite = false; base.side = THREE.DoubleSide; }
      if (role === 'dark') { base.roughness = 0.62; }
      if (role === 'accent') { base.roughness = 0.46; }
      var physical = !!opts.physical || role === 'glass';
      var params = Object.assign({}, base, opts);
      delete params.physical;
      var m = physical ? new THREE.MeshPhysicalMaterial(params) : new THREE.MeshStandardMaterial(params);
      if (physical) {
        m.clearcoat = opts.clearcoat != null ? opts.clearcoat : 0.55;
        m.clearcoatRoughness = opts.clearcoatRoughness != null ? opts.clearcoatRoughness : 0.2;
      }
      H.materials.push({ mat: m, role: role, isPalette: isPalette });
      H.extraMaterials.push(m);
      return m;
    };

    H.fixed = function (color, opts) {
      opts = opts || {};
      var params = Object.assign({ color: color, roughness: 0.5, metalness: 0.02 }, opts);
      var m = opts.physical ? new THREE.MeshPhysicalMaterial(params) : new THREE.MeshStandardMaterial(params);
      H.extraMaterials.push(m);
      return m;
    };

    H.add = function (parent, geo, material, pos, rot, scale) {
      if (geo && !geo.boundingSphere) geo.computeBoundingSphere();
      var mesh = new THREE.Mesh(geo, material);
      if (pos) mesh.position.set(pos[0] || 0, pos[1] || 0, pos[2] || 0);
      if (rot) mesh.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
      if (typeof scale === 'number') mesh.scale.setScalar(scale);
      else if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
      var radius = geo && geo.boundingSphere ? geo.boundingSphere.radius : 0.1;
      var transparent = !!(material.transparent || material.opacity < 0.75 || (material.isMeshBasicMaterial && material.blending === THREE.AdditiveBlending));
      mesh.castShadow = !transparent && radius >= 0.055;
      mesh.receiveShadow = !transparent && !material.isSpriteMaterial;
      parent.add(mesh);
      H.geometries.push(geo);
      return mesh;
    };

    H.group = function (parent, pos, name) {
      var g = new THREE.Group();
      if (pos) g.position.set(pos[0] || 0, pos[1] || 0, pos[2] || 0);
      if (name) g.name = name;
      if (parent) parent.add(g);
      return g;
    };

    H.sphere = function (parent, r, material, pos, scale, seg) {
      var s = seg || 24;
      var geo = new THREE.SphereGeometry(r, s, Math.max(8, Math.round(s * 0.7)));
      return H.add(parent, geo, material, pos, null, scale || [1, 1, 1]);
    };

    H.capsule = function (parent, r, len, material, pos, rot, scale, radial) {
      var geo = new THREE.CapsuleGeometry(r, len, 6, radial || 14);
      return H.add(parent, geo, material, pos, rot, scale || [1, 1, 1]);
    };

    H.cyl = function (parent, rt, rb, h, material, pos, rot, radial) {
      var geo = new THREE.CylinderGeometry(rt, rb, h, radial || 26, 1, false);
      return H.add(parent, geo, material, pos, rot, [1, 1, 1]);
    };

    H.torus = function (parent, R, r, material, pos, rot, arc, tubular) {
      var geo = new THREE.TorusGeometry(R, r, 10, tubular || 40, arc == null ? Math.PI * 2 : arc);
      return H.add(parent, geo, material, pos, rot, [1, 1, 1]);
    };

    H.cone = function (parent, r, h, material, pos, rot, radial) {
      var geo = new THREE.ConeGeometry(r, h, radial || 18, 1, false);
      return H.add(parent, geo, material, pos, rot, [1, 1, 1]);
    };

    H.roundedBoxGeo = function (w, h, d, r) {
      r = Math.min(r || 0.02, w * 0.45, h * 0.45, d * 0.45);
      var bevel = Math.min(r * 0.42, w * 0.1, h * 0.1, d * 0.2);
      var sw = Math.max(0.002, w - bevel * 2), sh = Math.max(0.002, h - bevel * 2);
      var sr = Math.max(0.001, r - bevel);
      var shape = new THREE.Shape();
      shape.moveTo(-sw / 2 + sr, -sh / 2);
      shape.lineTo(sw / 2 - sr, -sh / 2);
      shape.quadraticCurveTo(sw / 2, -sh / 2, sw / 2, -sh / 2 + sr);
      shape.lineTo(sw / 2, sh / 2 - sr);
      shape.quadraticCurveTo(sw / 2, sh / 2, sw / 2 - sr, sh / 2);
      shape.lineTo(-sw / 2 + sr, sh / 2);
      shape.quadraticCurveTo(-sw / 2, sh / 2, -sw / 2, sh / 2 - sr);
      shape.lineTo(-sw / 2, -sh / 2 + sr);
      shape.quadraticCurveTo(-sw / 2, -sh / 2, -sw / 2 + sr, -sh / 2);
      var depth = Math.max(0.002, d - bevel * 2);
      var geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 5 });
      geo.translate(0, 0, -depth / 2);
      geo.computeVertexNormals();
      return geo;
    };

    H.box = function (parent, w, h, d, material, pos, rot, round) {
      var geo = round ? H.roundedBoxGeo(w, h, d, round) : new THREE.BoxGeometry(w, h, d);
      return H.add(parent, geo, material, pos, rot, [1, 1, 1]);
    };

    H.tube = function (parent, pts, radius, material, tubularSeg, radialSeg, closed) {
      var v = pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); });
      var curve = new THREE.CatmullRomCurve3(v, !!closed, 'catmullrom', 0.45);
      var geo = new THREE.TubeGeometry(curve, tubularSeg || 40, radius, radialSeg || 7, !!closed);
      return H.add(parent, geo, material, null, null, [1, 1, 1]);
    };

    H.lathe = function (parent, profile, material, pos, rot, seg, phiStart, phiLength) {
      var pts = profile.map(function (p) { return new THREE.Vector2(Math.max(0.0001, p[0]), p[1]); });
      var geo = new THREE.LatheGeometry(pts, seg || 36, phiStart || 0, phiLength == null ? Math.PI * 2 : phiLength);
      return H.add(parent, geo, material, pos, rot, [1, 1, 1]);
    };

    H.extrude = function (parent, shape, depth, material, pos, rot, bevel) {
      var b = bevel == null ? 0.008 : bevel;
      var geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 8 });
      geo.translate(0, 0, -depth / 2);
      geo.computeVertexNormals();
      return H.add(parent, geo, material, pos, rot, [1, 1, 1]);
    };

    H.glowTexture = function () {
      if (H._glowTex) return H._glowTex;
      var c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      var g = c.getContext('2d');
      var grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, 'rgba(255,255,255,1)');
      grd.addColorStop(0.22, 'rgba(255,255,255,0.82)');
      grd.addColorStop(0.5, 'rgba(255,255,255,0.25)');
      grd.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
      var tex = new THREE.CanvasTexture(c);
      H._glowTex = tex; H.textures.push(tex);
      return tex;
    };

    H.glowSprite = function (parent, pos, scale, opacity) {
      var m = new THREE.SpriteMaterial({ map: H.glowTexture(), color: H.palette.glow, transparent: true, opacity: opacity == null ? 0.55 : opacity, blending: THREE.AdditiveBlending, depthWrite: false });
      var sp = new THREE.Sprite(m);
      sp.position.set(pos[0] || 0, pos[1] || 0, pos[2] || 0);
      var s = typeof scale === 'number' ? [scale, scale] : scale;
      sp.scale.set(s[0], s[1], 1);
      sp.raycast = function () {};
      parent.add(sp);
      H.extraMaterials.push(m);
      H.paletteCbs.push(function (p) { m.color.setHex(p.glow); });
      return sp;
    };

    H.onPalette = function (cb) { H.paletteCbs.push(cb); };

    H.applyPalette = function (next) {
      var merged = mergePalette(H.palette, next || {});
      H.palette = merged;
      for (var i = 0; i < H.materials.length; i++) {
        var e = H.materials[i];
        if (!e.isPalette) continue;
        var c = merged[e.role];
        if (c == null) continue;
        e.mat.color.setHex(c);
        if (e.role === 'glow' && e.mat.emissive) e.mat.emissive.setHex(c);
      }
      for (var j = 0; j < H.paletteCbs.length; j++) {
        try { H.paletteCbs[j](merged); } catch (err) {}
      }
      return merged;
    };

    H.applyShadows = function (root) {
      root.traverse(function (o) {
        if (o.isMesh) {
          var m = o.material;
          var transparent = !!(m.transparent || m.opacity < 0.7 || m.blending === THREE.AdditiveBlending);
          if (transparent) { o.castShadow = false; o.receiveShadow = false; }
        }
      });
    };

    H.dispose = function () {
      var gs = new Set(H.geometries);
      gs.forEach(function (g) { try { g.dispose(); } catch (e) {} });
      var ms = new Set(H.extraMaterials);
      ms.forEach(function (m) { try { m.dispose(); } catch (e) {} });
      H.textures.forEach(function (t) { try { t.dispose(); } catch (e) {} });
    };

    return H;
  }


/* ===== 20_humanoid.js ===== */

  function buildHumanoid(H, spec) {
    var T = H.THREE;
    var root = new T.Group();
    root.name = 'humanoid';
    var rig = {};

    var mPrimary = H.mat('primary', { physical: true, roughness: 0.48, clearcoat: 0.32, clearcoatRoughness: 0.3 });
    var mSecondary = H.mat('secondary', { roughness: 0.72 });
    var mAccent = H.mat('accent', { roughness: 0.45 });
    var mMetal = H.mat('metal');
    var mSkin = H.mat('skin', { roughness: 0.56 });
    var mHair = H.mat('hair', { roughness: 0.4 });
    var mDark = H.mat('dark', { roughness: 0.68 });
    var mCloth = H.mat('cloth', { roughness: 0.82 });
    var mBoot = H.mat('secondary', { physical: true, roughness: 0.42, clearcoat: 0.22 });
    var mEyeWhite = H.fixed(0xf4f0e8, { roughness: 0.24 });
    var mIris = H.fixed(0x3a2a22, { roughness: 0.2 });
    var mPupil = H.fixed(0x08090b, { roughness: 0.15 });
    var mGlint = H.fixed(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.1 });
    var mMouth = H.fixed(0x6a3f38, { roughness: 0.5 });

    // ---------- body ----------
    var body = H.group(root, [0, 0, 0], 'body');
    var hips = H.group(body, [0, 0.90, 0], 'hips');
    rig.hips = hips; rig.body = body;

    // pelvis / trousers
    H.sphere(hips, 0.15, mSecondary, [0, 0.0, 0], [1.03, 0.72, 0.78]);
    H.box(hips, 0.31, 0.05, 0.215, mDark, [0, 0.062, 0], null, 0.02);
    H.box(hips, 0.062, 0.056, 0.022, mMetal, [0, 0.062, 0.113], null, 0.012);
    H.box(hips, 0.03, 0.03, 0.012, mDark, [0, 0.062, 0.126], null, 0.004);
    for (var bi = -1; bi <= 1; bi += 2) {
      H.box(hips, 0.022, 0.07, 0.018, mSecondary, [bi * 0.11, 0.062, 0.108], null, 0.006);
      H.sphere(hips, 0.012, mMetal, [bi * 0.11, 0.062, 0.12]);
    }

    var spine = H.group(hips, [0, 0.08, 0], 'spine');
    rig.spine = spine;
    H.capsule(spine, 0.108, 0.12, mCloth, [0, 0.075, 0], null, [1.1, 1, 0.82]);

    var chest = H.group(spine, [0, 0.17, 0], 'chest');
    rig.chest = chest;

    // tailored jacket shell
    var jacket = H.lathe(chest, [
      [0.01, -0.075], [0.155, -0.062], [0.168, -0.02], [0.172, 0.05], [0.182, 0.13],
      [0.168, 0.215], [0.13, 0.265], [0.08, 0.285], [0.01, 0.292]
    ], mPrimary, [0, 0, 0], null, 40);
    jacket.scale.z = 0.78;

    // jacket bottom hem
    H.torus(chest, 0.148, 0.016, mCloth, [0, -0.065, 0], [Math.PI / 2, 0, 0]);
    // collar layers
    H.torus(chest, 0.072, 0.03, mPrimary, [0, 0.275, 0], [Math.PI / 2, 0, 0]);
    H.torus(chest, 0.058, 0.018, mCloth, [0, 0.292, 0], [Math.PI / 2, 0, 0]);
    // shoulder caps
    for (var si = -1; si <= 1; si += 2) {
      H.sphere(chest, 0.095, mPrimary, [si * 0.195, 0.21, 0], [1.0, 0.66, 0.92]);
      H.torus(chest, 0.065, 0.012, mAccent, [si * 0.215, 0.195, 0], [0, 0, si * 1.05]);
    }

    // zipper / placket
    H.tube(chest, [[-0.05, -0.06, 0.118], [-0.025, 0.03, 0.142], [0.008, 0.14, 0.143], [0.035, 0.245, 0.108]], 0.0075, mMetal, 30, 6);
    for (var zi = 0; zi < 11; zi++) {
      var zu = zi / 10;
      H.sphere(chest, 0.0045, mDark, [lerp(-0.05, 0.035, zu), lerp(-0.055, 0.24, zu), lerp(0.121, 0.113, zu) + 0.015 * Math.sin(zu * Math.PI)], [1, 1, 0.7]);
    }
    H.box(chest, 0.018, 0.036, 0.014, mMetal, [0.036, 0.225, 0.119], [0, 0, 0.25], 0.006);
    // chest pockets
    for (var pi = -1; pi <= 1; pi += 2) {
      H.box(chest, 0.074, 0.076, 0.022, mCloth, [pi * 0.083, 0.075, 0.128], [-0.05, pi * 0.18, 0], 0.012);
      H.box(chest, 0.08, 0.022, 0.028, mAccent, [pi * 0.083, 0.119, 0.131], [-0.05, pi * 0.18, 0], 0.008);
      H.sphere(chest, 0.0085, mMetal, [pi * 0.083, 0.112, 0.148]);
    }
    // subtle chest panel stitch
    H.tube(chest, [[-0.135, 0.03, 0.108], [-0.12, 0.15, 0.11], [-0.07, 0.25, 0.083]], 0.0045, mCloth, 24, 5);
    H.tube(chest, [[0.135, 0.03, 0.108], [0.12, 0.15, 0.11], [0.07, 0.25, 0.083]], 0.0045, mCloth, 24, 5);
    // diagonal satchel strap + buckle
    H.tube(chest, [[0.145, 0.235, 0.08], [0.07, 0.15, 0.148], [-0.02, 0.045, 0.15], [-0.115, -0.04, 0.105]], 0.017, mDark, 34, 7);
    H.box(chest, 0.05, 0.036, 0.02, mMetal, [0.085, 0.158, 0.151], [0, 0, -0.78], 0.006);
    // lapel folds (thin accent piping)
    H.tube(chest, [[-0.07, 0.25, 0.09], [-0.095, 0.16, 0.12], [-0.085, 0.05, 0.132]], 0.006, mAccent, 24, 6);
    H.tube(chest, [[0.07, 0.25, 0.09], [0.095, 0.16, 0.12], [0.085, 0.05, 0.132]], 0.006, mAccent, 24, 6);
    // hip pouch
    H.box(hips, 0.1, 0.135, 0.06, mCloth, [-0.175, 0.005, 0.015], [0, 0.2, 0.05], 0.024);
    H.box(hips, 0.105, 0.052, 0.066, mAccent, [-0.178, 0.055, 0.018], [0, 0.2, 0.05], 0.018);
    H.sphere(hips, 0.012, mMetal, [-0.178, 0.04, 0.058]);

    // scarf
    var scarfTailA = H.group(chest, [-0.06, 0.265, 0.055]);
    rig.scarfTailA = scarfTailA;
    H.tube(scarfTailA, [[0, 0, 0.02], [-0.055, -0.1, 0.07], [-0.02, -0.23, 0.08], [0.02, -0.36, 0.055]], 0.025, mAccent, 26, 8);
    H.tube(scarfTailA, [[0.01, -0.01, 0.035], [-0.02, -0.12, 0.078], [0.01, -0.27, 0.07]], 0.013, mPrimary, 24, 6);
    var scarfTailB = H.group(chest, [0.055, 0.26, -0.07]);
    rig.scarfTailB = scarfTailB;
    H.tube(scarfTailB, [[0, 0, -0.01], [0.07, -0.12, -0.09], [0.03, -0.27, -0.12], [-0.03, -0.42, -0.08]], 0.022, mAccent, 26, 8);
    H.scarfNeck = H.torus(chest, 0.075, 0.034, mAccent, [0, 0.268, 0], [Math.PI / 2, 0, 0]);

    // neck & head
    var neck = H.group(chest, [0, 0.285, 0], 'neck');
    rig.neck = neck;
    H.cyl(neck, 0.05, 0.058, 0.095, mSkin, [0, 0.038, 0], null, 24);
    var head = H.group(neck, [0, 0.09, 0], 'head');
    rig.head = head;

    H.sphere(head, 0.105, mSkin, [0, 0.10, 0], [1.02, 1.14, 0.98], 32);
    H.sphere(head, 0.072, mSkin, [0, 0.04, 0.026], [1.06, 0.82, 0.9], 24);
    H.sphere(head, 0.04, mSkin, [0.052, 0.074, 0.062], [0.9, 0.95, 0.76], 18);
    H.sphere(head, 0.04, mSkin, [-0.052, 0.074, 0.062], [0.9, 0.95, 0.76], 18);
    for (var ei = -1; ei <= 1; ei += 2) {
      H.sphere(head, 0.03, mSkin, [ei * 0.104, 0.095, -0.002], [0.42, 1, 0.68], 18);
      H.torus(head, 0.018, 0.005, mSkin, [ei * 0.118, 0.095, 0.005], [0, Math.PI / 2, 0], Math.PI * 1.4, 16);
    }
    // nose
    H.sphere(head, 0.017, mSkin, [0, 0.082, 0.112], [0.78, 1.25, 1.0], 18);
    H.sphere(head, 0.019, mSkin, [0, 0.07, 0.117], [1.0, 0.78, 0.8], 18);
    H.sphere(head, 0.006, mDark, [0.01, 0.064, 0.123]);
    H.sphere(head, 0.006, mDark, [-0.01, 0.064, 0.123]);

    // eyes
    function makeEye(side) {
      var g = H.group(head, [side * 0.043, 0.108, 0.098]);
      H.sphere(g, 0.023, mEyeWhite, [0, 0, 0], [1.0, 0.82, 0.55], 20);
      H.sphere(g, 0.0125, mIris, [0, 0, 0.009], [1, 1, 0.45], 18);
      H.sphere(g, 0.0065, mPupil, [0, 0, 0.0145], [1, 1, 0.4], 14);
      H.sphere(g, 0.0036, mGlint, [side * 0.006 + 0.003, 0.005, 0.0175]);
      // upper lash line
      H.tube(g, [[-0.024, 0.012, 0.004], [-0.01, 0.021, 0.012], [0.01, 0.021, 0.012], [0.024, 0.011, 0.004]], 0.0034, mHair, 18, 5);
      return g;
    }
    rig.eyeL = makeEye(1);
    rig.eyeR = makeEye(-1);

    rig.browL = H.box(head, 0.046, 0.0085, 0.012, mHair, [0.045, 0.143, 0.104], [0, 0, -0.1], 0.004);
    rig.browR = H.box(head, 0.046, 0.0085, 0.012, mHair, [-0.045, 0.143, 0.104], [0, 0, 0.1], 0.004);

    // mouth
    var mouth = H.group(head, [0, 0.042, 0.108]);
    rig.mouth = mouth;
    H.tube(mouth, [[-0.029, 0.0, 0.002], [-0.014, -0.008, 0.008], [0, -0.011, 0.01], [0.014, -0.008, 0.008], [0.029, 0.0, 0.002]], 0.0046, mMouth, 20, 6);
    H.sphere(mouth, 0.011, mMouth, [0, -0.016, 0.006], [1.6, 0.32, 0.5]);

    // hair
    var hairG = H.group(head, [0, 0, 0], 'hair');
    rig.hair = hairG;
    H.sphere(hairG, 0.107, mHair, [0, 0.135, -0.025], [1.06, 0.9, 1.0], 32);
    H.capsule(hairG, 0.058, 0.11, mHair, [0.0, 0.19, 0.02], [0.35, 0, 0.2], [1.25, 1, 0.8], 18);
    H.capsule(hairG, 0.038, 0.085, mHair, [0.045, 0.18, 0.06], [0.9, 0.2, -0.55], [1, 1, 0.8], 16);
    // swept fringe strands
    for (var hi = 0; hi < 7; hi++) {
      var u = hi / 6;
      var x0 = lerp(-0.078, 0.045, u);
      var x1 = lerp(-0.094, 0.07, u);
      var x2 = lerp(-0.086, 0.098, u) + (u > 0.55 ? 0.02 : 0);
      H.tube(hairG, [
        [x0, 0.2 - 0.02 * Math.abs(u - 0.4), 0.025],
        [x1 + 0.012, 0.172 - 0.022 * Math.abs(u - 0.5), 0.084],
        [x2, 0.118 - 0.025 * u, 0.09 + 0.012 * Math.sin(u * 3.14)]
      ], 0.0135, mHair, 18, 7);
    }
    // temple and side locks
    for (var hj = -1; hj <= 1; hj += 2) {
      H.capsule(hairG, 0.021, 0.07, mHair, [hj * 0.1, 0.105, 0.0], [0.08, 0, hj * 0.1], [0.75, 1, 1], 14);
      H.tube(hairG, [[hj * 0.096, 0.17, -0.02], [hj * 0.108, 0.105, 0.03], [hj * 0.101, 0.06, 0.03]], 0.017, mHair, 16, 6);
      H.tube(hairG, [[hj * 0.085, 0.18, -0.07], [hj * 0.098, 0.09, -0.09], [hj * 0.07, 0.04, -0.095]], 0.023, mHair, 18, 7);
    }
    // back hair
    for (var hk = 0; hk < 7; hk++) {
      var bu = hk / 6;
      H.tube(hairG, [
        [lerp(-0.075, 0.075, bu), 0.2, -0.035],
        [lerp(-0.09, 0.09, bu), 0.12, -0.102],
        [lerp(-0.07, 0.07, bu), 0.045, -0.092 - 0.01 * Math.sin(bu * 3.14)]
      ], 0.018, mHair, 16, 6);
    }

    // ---------- arms ----------
    function makeArm(side, name) {
      var arm = H.group(chest, [side * 0.225, 0.2, 0], name + 'Arm');
      H.sphere(arm, 0.075, mPrimary, [0, 0, 0], [1.0, 0.88, 0.95]);
      H.capsule(arm, 0.058, 0.22, mPrimary, [0, -0.15, 0], null, [1.03, 1, 0.96], 18);
      H.torus(arm, 0.06, 0.01, mCloth, [0, -0.045, 0], [Math.PI / 2, 0, 0]);
      H.torus(arm, 0.058, 0.01, mCloth, [0, -0.24, 0], [Math.PI / 2, 0, 0]);
      // sleeve pocket detail
      H.box(arm, 0.045, 0.06, 0.02, mCloth, [side * 0.045, -0.135, 0.012], [0, side * 0.1, 0], 0.008);
      H.sphere(arm, 0.007, mMetal, [side * 0.054, -0.115, 0.025]);

      var elbow = H.group(arm, [0, -0.30, 0], name + 'Elbow');
      H.sphere(elbow, 0.052, mCloth, [0, 0, 0], [0.94, 0.9, 0.94]);
      H.capsule(elbow, 0.048, 0.21, mPrimary, [0, -0.135, 0], null, [1.02, 1, 0.95], 18);
      H.torus(elbow, 0.05, 0.011, mAccent, [0, -0.255, 0], [Math.PI / 2, 0, 0]);
      H.box(elbow, 0.012, 0.034, 0.012, mAccent, [side * 0.052, -0.09, 0.005], null, 0.004);
      H.sphere(elbow, 0.0075, mMetal, [side * 0.058, -0.115, 0.008]);

      var wrist = H.group(elbow, [0, -0.275, 0], name + 'Wrist');
      H.torus(wrist, 0.038, 0.009, mCloth, [0, 0.006, 0], [Math.PI / 2, 0, 0]);
      // hand + fingers
      H.box(wrist, 0.068, 0.08, 0.038, mSkin, [0, -0.05, 0], null, 0.016);
      var fx = [-0.025, -0.0085, 0.0085, 0.025];
      for (var fi = 0; fi < 4; fi++) {
        var fl = 0.038 - Math.abs(fi - 1.4) * 0.004;
        H.capsule(wrist, 0.0105, fl, mSkin, [fx[fi], -0.105 - (fi === 1 ? 0.004 : 0), 0.003], [0.08, 0, 0], [1, 1, 1], 12);
      }
      H.capsule(wrist, 0.0125, 0.028, mSkin, [-side * 0.04, -0.047, 0.012], [0.25, 0, -side * 0.68], [1, 1, 1], 12);
      // knuckle ridge
      H.box(wrist, 0.064, 0.012, 0.04, mSkin, [0, -0.084, 0], null, 0.005);
      return { arm: arm, elbow: elbow, wrist: wrist };
    }
    var armL = makeArm(1, 'left');
    var armR = makeArm(-1, 'right');
    rig.armL = armL.arm; rig.elbowL = armL.elbow; rig.wristL = armL.wrist;
    rig.armR = armR.arm; rig.elbowR = armR.elbow; rig.wristR = armR.wrist;

    // ---------- legs ----------
    function makeLeg(side, name) {
      var leg = H.group(hips, [side * 0.092, -0.02, 0], name + 'Leg');
      H.capsule(leg, 0.081, 0.27, mSecondary, [0, -0.19, 0], null, [1.05, 1, 1], 18);
      // cargo pocket
      H.box(leg, 0.032, 0.108, 0.1, mCloth, [side * 0.074, -0.195, 0.01], [0, 0, 0], 0.012);
      H.box(leg, 0.036, 0.03, 0.105, mAccent, [side * 0.077, -0.145, 0.01], [0, 0, 0], 0.008);
      H.sphere(leg, 0.008, mMetal, [side * 0.095, -0.158, 0.042]);
      // thigh strap
      H.torus(leg, 0.079, 0.011, mDark, [0, -0.3, 0], [Math.PI / 2, 0, 0]);

      var knee = H.group(leg, [0, -0.38, 0], name + 'Knee');
      H.sphere(knee, 0.068, mCloth, [0, 0, 0], [0.96, 0.92, 0.96]);
      H.sphere(knee, 0.066, mPrimary, [0, -0.006, 0.052], [1.05, 0.98, 0.58]);
      H.torus(knee, 0.064, 0.011, mAccent, [0, 0.005, 0.02], [0.14, 0, 0]);
      H.capsule(knee, 0.06, 0.25, mSecondary, [0, -0.17, 0], null, [1.03, 1, 1], 18);
      H.torus(knee, 0.062, 0.01, mDark, [0, -0.27, 0], [Math.PI / 2, 0, 0]);

      var ankle = H.group(knee, [0, -0.35, 0], name + 'Ankle');
      H.cyl(ankle, 0.071, 0.083, 0.14, mBoot, [0, -0.015, 0], null, 26);
      H.torus(ankle, 0.08, 0.015, mAccent, [0, 0.052, 0], [Math.PI / 2, 0, 0]);
      H.box(ankle, 0.112, 0.068, 0.25, mBoot, [0, -0.098, 0.052], null, 0.032);
      H.box(ankle, 0.12, 0.032, 0.265, mDark, [0, -0.123, 0.055], null, 0.014);
      H.sphere(ankle, 0.066, mBoot, [0, -0.088, 0.14], [1.0, 0.62, 1.02]);
      H.sphere(ankle, 0.06, mDark, [0, -0.118, 0.155], [1.04, 0.34, 1.05]);
      // instep straps
      for (var bi = 0; bi < 3; bi++) {
        H.box(ankle, 0.115, 0.014, 0.02, mCloth, [0, -0.058 - bi * 0.012, 0.085 + bi * 0.035], [0, 0, 0], 0.006);
        H.sphere(ankle, 0.0065, mMetal, [side * 0.058, -0.056 - bi * 0.012, 0.085 + bi * 0.035]);
      }
      // heel tab
      H.box(ankle, 0.04, 0.05, 0.018, mAccent, [0, 0.012, -0.085], null, 0.008);
      return { leg: leg, knee: knee, ankle: ankle };
    }
    var legL = makeLeg(1, 'left');
    var legR = makeLeg(-1, 'right');
    rig.legL = legL.leg; rig.kneeL = legL.knee; rig.ankleL = legL.ankle;
    rig.legR = legR.leg; rig.kneeR = legR.knee; rig.ankleR = legR.ankle;

    H.applyShadows(root);

    function dr(o, x, y, z, k, dt) {
      o.rotation.x = damp(o.rotation.x, x, k || 12, dt);
      o.rotation.y = damp(o.rotation.y, y, k || 12, dt);
      o.rotation.z = damp(o.rotation.z, z, k || 12, dt);
    }

    function tick(dt, time, st) {
      var act = st.action || 'idle';
      var at = st.actionTime || 0;
      var dur = ACTION_DURATION[act] || 2.2;
      var u = clamp(at / dur, 0, 1);
      var breath = Math.sin(time * 1.7);
      var tr = {
        hipY: 0.90, hipRX: 0, hipRY: 0, hipRZ: 0,
        spineRX: 0, spineRY: 0, spineRZ: 0, chestRX: 0, chestRY: 0, chestRZ: 0,
        neckRX: 0, neckRY: 0, neckRZ: 0, headRX: 0, headRY: 0, headRZ: 0,
        armLX: 0, armLY: 0, armLZ: 0.07, elbowLX: 0, elbowLZ: 0, wristLX: 0, wristLZ: 0,
        armRX: 0, armRY: 0, armRZ: -0.07, elbowRX: 0, elbowRZ: 0, wristRX: 0, wristRZ: 0,
        legLX: 0, legLY: 0, legLZ: 0.025, kneeLX: 0, kneeLZ: 0, ankleLX: 0,
        legRX: 0, legRY: 0, legRZ: -0.025, kneeRX: 0, kneeRZ: 0, ankleRX: 0,
        eyeOpen: 1, browUp: 0, browTilt: 0, smile: 0.05, mouthOpen: 0.02,
        scarfX: 0, scarfZ: 0, breathAmp: 1
      };
      // emotion base face
      var em = st.emotion || 'neutral';
      if (em === 'happy') { tr.eyeOpen = 0.42; tr.smile = 0.95; tr.browUp = 0.006; }
      else if (em === 'sad') { tr.eyeOpen = 0.74; tr.smile = -0.85; tr.browTilt = -0.85; tr.browUp = 0.004; }
      else if (em === 'angry') { tr.eyeOpen = 0.72; tr.smile = -0.45; tr.browTilt = 0.9; }
      else if (em === 'surprised') { tr.eyeOpen = 1.22; tr.mouthOpen = 0.72; tr.smile = 0.1; tr.browUp = 0.02; }
      else if (em === 'sleepy') { tr.eyeOpen = 0.2; tr.smile = -0.1; }

      // idle overlay
      tr.chestRX += breath * 0.012;
      tr.headRY += Math.sin(time * 0.55) * 0.11 + Math.sin(time * 0.23) * 0.06;
      tr.headRZ += Math.sin(time * 0.7 + 1.1) * 0.028;
      tr.hipRZ += Math.sin(time * 0.8) * 0.018;
      tr.hipY += breath * 0.006;
      tr.armLZ += breath * 0.012;
      tr.armRZ -= breath * 0.012;
      tr.scarfX = Math.sin(time * 1.35) * 0.07;
      tr.scarfZ = Math.sin(time * 1.1 + 0.5) * 0.1;

      if (act === 'walk') {
        var ph = at * 7.0;
        var sw = Math.sin(ph);
        tr.legLX = sw * 0.56; tr.legRX = -sw * 0.56;
        tr.kneeLX = Math.max(0, -Math.sin(ph + 0.55)) * 0.72;
        tr.kneeRX = Math.max(0, Math.sin(ph + 0.55)) * 0.72;
        tr.ankleLX = -sw * 0.16; tr.ankleRX = sw * 0.16;
        tr.armLX = -sw * 0.42; tr.armRX = sw * 0.42;
        tr.elbowLX = -0.26 - Math.max(0, sw) * 0.16;
        tr.elbowRX = -0.26 - Math.max(0, -sw) * 0.16;
        tr.hipY = 0.90 + Math.abs(Math.cos(ph)) * 0.022 - 0.006;
        tr.hipRY = sw * 0.055;
        tr.chestRY = -sw * 0.07;
        tr.hipRZ = sw * 0.018;
        tr.headRY += -sw * 0.025;
        tr.armLZ = 0.07; tr.armRZ = -0.07;
        tr.scarfX += 0.16; tr.scarfZ = -0.14 + Math.sin(ph * 2) * 0.05;
      } else if (act === 'run') {
        var rp = at * 10.2;
        var rs = Math.sin(rp);
        tr.legLX = rs * 0.92; tr.legRX = -rs * 0.92;
        tr.kneeLX = 0.25 + Math.max(0, -Math.sin(rp + 0.4)) * 1.1;
        tr.kneeRX = 0.25 + Math.max(0, Math.sin(rp + 0.4)) * 1.1;
        tr.ankleLX = -rs * 0.2; tr.ankleRX = rs * 0.2;
        tr.armLX = -rs * 0.85 - 0.15; tr.armRX = rs * 0.85 - 0.15;
        tr.elbowLX = -1.15 - rs * 0.22; tr.elbowRX = -1.15 + rs * 0.22;
        tr.spineRX = 0.2; tr.chestRX = 0.08; tr.headRX = -0.15;
        tr.hipY = 0.89 + Math.abs(Math.cos(rp)) * 0.042;
        tr.hipRY = rs * 0.08; tr.chestRY = -rs * 0.1;
        tr.scarfX = 0.55; tr.scarfZ = -0.25 + Math.sin(rp * 2) * 0.08;
      } else if (act === 'wave') {
        var wv = Math.sin(at * 10.5);
        tr.armLZ = 2.12 + 0.26 * wv;
        tr.armLX = -0.18;
        tr.elbowLZ = 0.35 + 0.34 * Math.sin(at * 10.5 + 0.8);
        tr.elbowLX = -0.25;
        tr.wristLZ = 0.22 * Math.sin(at * 10.5 + 1.4);
        tr.armRZ = -0.08;
        tr.headRZ = 0.09; tr.headRY = -0.08; tr.headRX = -0.04;
        tr.hipRZ = -0.035;
        tr.smile = 0.75; tr.eyeOpen = 0.86;
      } else if (act === 'bow') {
        var b = pulse(u);
        tr.spineRX = 0.58 * b; tr.chestRX = 0.26 * b; tr.neckRX = 0.1 * b; tr.headRX = 0.12 * b;
        tr.armLX = 0.26 * b; tr.armRX = 0.26 * b;
        tr.armLZ = 0.12; tr.armRZ = -0.12;
        tr.hipY = 0.90 - 0.03 * b;
        tr.smile = 0.2;
      } else if (act === 'clap') {
        var cl = Math.abs(Math.sin(at * 8.5));
        tr.armLX = -1.05; tr.armRX = -1.05;
        tr.armLZ = -0.34 - 0.1 * cl; tr.armRZ = 0.34 + 0.1 * cl;
        tr.elbowLX = -0.95; tr.elbowRX = -0.95;
        tr.elbowLZ = 0.25 * cl; tr.elbowRZ = -0.25 * cl;
        tr.chestRX = -0.05; tr.headRX = 0.04;
        tr.smile = 0.85; tr.eyeOpen = 0.6; tr.chestRX += breath * 0.01;
      } else if (act === 'talk') {
        tr.headRX = 0.05 + Math.sin(at * 6.5) * 0.045;
        tr.headRY += Math.sin(at * 2.2) * 0.12;
        tr.headRZ += Math.sin(at * 3.7) * 0.04;
        tr.armLX = -0.38 - 0.1 * Math.sin(at * 7); tr.armLZ = 0.32 + 0.12 * Math.sin(at * 6);
        tr.elbowLX = -1.05; tr.wristLZ = 0.25 * Math.sin(at * 7);
        tr.chestRY = Math.sin(at * 3) * 0.03;
        tr.mouthOpen = 0.2 + 0.58 * Math.abs(Math.sin(at * 12.5));
        tr.smile = 0.35; tr.browUp = 0.005 * Math.sin(at * 5);
      } else if (act === 'listen') {
        tr.headRZ = 0.19; tr.headRX = -0.07; tr.headRY += 0.15 + Math.sin(time * 0.9) * 0.06;
        tr.armRX = -0.55; tr.armRZ = 0.4; tr.elbowRX = -1.8; tr.elbowRZ = 0.15;
        tr.armLZ = 0.1; tr.spineRZ = -0.03;
        tr.eyeOpen = 1.03; tr.browUp = 0.006;
      } else if (act === 'think') {
        tr.headRZ = 0.14; tr.headRX = 0.07; tr.headRY += -0.12 + Math.sin(time * 0.7) * 0.05;
        tr.armRX = -1.15; tr.armRZ = 0.58; tr.elbowRX = -1.95; tr.elbowRZ = -0.25; tr.wristRX = -0.2;
        tr.armLZ = 0.04; tr.spineRZ = 0.03; tr.chestRX = 0.03;
        tr.eyeOpen = 0.86; tr.smile = -0.1; tr.browTilt = 0.2; tr.browUp = 0.004;
      } else if (act === 'sleep') {
        tr.headRX = 0.36; tr.headRZ = 0.16; tr.neckRX = 0.16;
        tr.spineRX = 0.14; tr.chestRX = 0.08;
        tr.armLZ = 0.02; tr.armRZ = -0.02; tr.elbowLX = -0.12; tr.elbowRX = -0.12;
        tr.hipY = 0.885; tr.eyeOpen = 0.06; tr.smile = 0.05; tr.mouthOpen = 0.08;
        tr.breathAmp = 2.0;
      } else if (act === 'dance') {
        var d = at * 6.4;
        var ds = Math.sin(d);
        tr.hipY = 0.90 + Math.abs(Math.sin(d)) * 0.045 - 0.02;
        tr.hipRZ = 0.1 * ds; tr.hipRY = 0.07 * Math.sin(d * 0.5);
        tr.spineRZ = -0.12 * ds; tr.headRZ = 0.12 * ds; tr.headRY = 0.2 * Math.sin(d * 0.5);
        tr.armLZ = 1.3 + 0.7 * Math.sin(d); tr.armLX = -0.35 * ds;
        tr.elbowLX = -0.55; tr.elbowLZ = 0.3 + 0.2 * Math.sin(d + 1);
        tr.armRZ = -1.25 - 0.65 * Math.sin(d); tr.armRX = 0.35 * ds;
        tr.elbowRX = -0.55; tr.elbowRZ = -0.3 + 0.2 * Math.sin(d + 1);
        var liftL = Math.max(0, ds), liftR = Math.max(0, -ds);
        tr.legLX = -0.32 * liftL; tr.kneeLX = 0.62 * liftL;
        tr.legRX = -0.32 * liftR; tr.kneeRX = 0.62 * liftR;
        tr.smile = 0.9; tr.eyeOpen = 0.72;
      } else if (act === 'use') {
        tr.spineRX = 0.1; tr.headRX = 0.16;
        tr.armLX = -0.86; tr.armRX = -0.86;
        tr.armLZ = -0.22; tr.armRZ = 0.22;
        tr.elbowLX = -1.1; tr.elbowRX = -1.1;
        tr.wristLZ = 0.25 * Math.sin(at * 6); tr.wristRZ = -0.25 * Math.sin(at * 6);
        tr.hipY = 0.895;
      } else if (act === 'pickUp') {
        var pb = pulse(u);
        tr.hipY = 0.90 - 0.23 * pb;
        tr.legLX = -0.82 * pb; tr.legRX = -0.82 * pb;
        tr.kneeLX = 1.36 * pb; tr.kneeRX = 1.36 * pb;
        tr.ankleLX = -0.5 * pb; tr.ankleRX = -0.5 * pb;
        tr.legLZ = 0.06; tr.legRZ = -0.06;
        tr.spineRX = 0.5 * pb; tr.chestRX = 0.2 * pb; tr.headRX = 0.16 * pb;
        tr.armLX = -0.82 * pb; tr.armRX = -0.82 * pb;
        tr.armLZ = -0.12 * pb; tr.armRZ = 0.12 * pb;
        tr.elbowLX = -0.3 * pb; tr.elbowRX = -0.3 * pb;
        tr.smile = 0.15;
      } else if (act === 'ride') {
        tr.hipY = 0.68 + Math.sin(at * 5.2) * 0.02;
        tr.legLX = -0.76; tr.legRX = -0.76; tr.legLZ = 0.28; tr.legRZ = -0.28;
        tr.kneeLX = 1.15; tr.kneeRX = 1.15; tr.ankleLX = -0.1; tr.ankleRX = -0.1;
        tr.spineRX = 0.16; tr.chestRX = 0.05; tr.headRX = -0.08;
        tr.armLX = -0.95; tr.armRX = -0.95; tr.armLZ = -0.16; tr.armRZ = 0.16;
        tr.elbowLX = -0.55; tr.elbowRX = -0.55;
        tr.smile = 0.5;
      } else if (act === 'sit') {
        tr.hipY = 0.53 + breath * 0.004;
        tr.legLX = -1.35; tr.legRX = -1.35; tr.legLZ = 0.12; tr.legRZ = -0.12;
        tr.kneeLX = 1.45; tr.kneeRX = 1.45; tr.ankleLX = 0.08; tr.ankleRX = 0.08;
        tr.spineRX = 0.06; tr.chestRX = 0.02; tr.headRX = 0.02;
        tr.armLX = -0.35; tr.armRX = -0.35; tr.armLZ = 0.16; tr.armRZ = -0.16;
        tr.elbowLX = -0.78; tr.elbowRX = -0.78;
        tr.smile = 0.35;
      } else if (act === 'happy') {
        var hp = clamp(at / dur, 0, 1);
        var hop = Math.max(0, Math.sin(hp * Math.PI * 3)) * 0.085 * (1 - hp * 0.35);
        tr.hipY = 0.90 + hop;
        tr.armLZ = 1.55 + 0.18 * Math.sin(at * 9); tr.armRZ = -1.55 - 0.18 * Math.sin(at * 9);
        tr.armLX = -0.25; tr.armRX = -0.25;
        tr.elbowLX = -0.35; tr.elbowRX = -0.35;
        tr.headRZ = 0.09 * Math.sin(at * 8.5); tr.headRX = -0.04;
        tr.kneeLX = Math.max(0, -Math.cos(hp * Math.PI * 3)) * 0.25;
        tr.kneeRX = tr.kneeLX;
        tr.smile = 1.0; tr.eyeOpen = 0.38;
      } else if (act === 'sad') {
        tr.spineRX = 0.2; tr.chestRX = 0.12; tr.neckRX = 0.16; tr.headRX = 0.24; tr.headRZ = 0.05;
        tr.armLX = 0.04; tr.armRX = 0.04; tr.armLZ = 0.015; tr.armRZ = -0.015;
        tr.elbowLX = -0.06; tr.elbowRX = -0.06;
        tr.hipY = 0.888;
        tr.eyeOpen = 0.72; tr.smile = -0.9; tr.browTilt = -0.9; tr.browUp = 0.005;
      } else if (act === 'angry') {
        tr.spineRX = 0.08; tr.chestRX = 0.05; tr.headRX = 0.1;
        tr.armLX = -0.16; tr.armRX = -0.16; tr.armLZ = 0.2; tr.armRZ = -0.2;
        tr.elbowLX = -0.95; tr.elbowRX = -0.95;
        tr.headRZ += Math.sin(at * 26) * 0.012;
        tr.smile = -0.55; tr.browTilt = 1.0; tr.eyeOpen = 0.68;
      } else if (act === 'surprised') {
        var sb = pulse(u);
        tr.hipY = 0.90 + 0.085 * sb;
        tr.spineRX = -0.11 * sb; tr.headRX = -0.13 * sb;
        tr.armLZ = 0.55 + 0.55 * sb; tr.armRZ = -0.55 - 0.55 * sb;
        tr.armLX = -0.25 * sb; tr.armRX = -0.25 * sb;
        tr.elbowLX = -0.5 * sb; tr.elbowRX = -0.5 * sb;
        tr.kneeLX = 0.15 * sb; tr.kneeRX = 0.15 * sb;
        tr.eyeOpen = 1.25; tr.mouthOpen = 0.75; tr.browUp = 0.022; tr.smile = 0.1;
      } else if (act === 'click') {
        var cenv = pulse(clamp(at / 0.85, 0, 1));
        tr.hipY = 0.90 + 0.055 * pulse(clamp(at / 0.55, 0, 1));
        tr.headRZ = 0.13 * Math.sin(at * 4.2) * (1 - u * 0.4);
        tr.headRY += 0.1 * cenv;
        tr.armLZ = 0.25 + 0.75 * cenv;
        tr.elbowLX = -0.65 * cenv; tr.elbowRX = -0.25 * cenv;
        tr.armRZ = -0.25 - 0.3 * cenv;
        tr.smile = 0.8; tr.eyeOpen = 0.82;
      } else if (act === 'nod') {
        var nb = pulse(u);
        tr.headRX = 0.22 * Math.sin(at * 9) * nb;
        tr.neckRX = 0.08 * Math.sin(at * 9) * nb;
        tr.smile = 0.4;
      } else if (act === 'point') {
        tr.armLX = -1.3; tr.armLZ = 0.14; tr.elbowLX = -0.12; tr.wristLZ = 0.0;
        tr.headRY += 0.16; tr.spineRY = -0.08;
        tr.smile = 0.4;
      } else if (act === 'jump') {
        var jp = clamp(at / dur, 0, 1);
        var fl = Math.sin(Math.PI * clamp((at - 0.24) / 1.3, 0, 1));
        tr.hipY = 0.90 + 0.34 * fl;
        tr.legLX = -0.4 * fl; tr.legRX = -0.4 * fl;
        tr.kneeLX = 0.8 * fl; tr.kneeRX = 0.8 * fl;
        tr.armLZ = 0.3 + 1.4 * fl; tr.armRZ = -0.3 - 1.4 * fl;
        tr.armLX = -0.3 * fl; tr.armRX = -0.3 * fl;
        tr.headRX = -0.08 * fl; tr.eyeOpen = 1.05; tr.smile = 0.6;
      }

      // blink
      var bt = fract(time * 0.36 + 0.17);
      var blink = bt > 0.945 ? clamp(Math.abs((bt - 0.975) / 0.03), 0.06, 1) : 1;

      // damp joints
      hips.position.y = damp(hips.position.y, tr.hipY, 14, dt);
      dr(hips, tr.hipRX, tr.hipRY, tr.hipRZ, 12, dt);
      dr(spine, tr.spineRX, tr.spineRY, tr.spineRZ, 12, dt);
      dr(chest, tr.chestRX, tr.chestRY, tr.chestRZ, 12, dt);
      chest.scale.y = damp(chest.scale.y, 1 + 0.009 * breath * tr.breathAmp, 8, dt);

      dr(neck, tr.neckRX, tr.neckRY, tr.neckRZ, 12, dt);
      dr(head, tr.headRX, tr.headRY, tr.headRZ, 12, dt);

      dr(rig.armL, tr.armLX, tr.armLY, tr.armLZ, 12, dt);
      dr(rig.armR, tr.armRX, tr.armRY, tr.armRZ, 12, dt);
      dr(rig.elbowL, tr.elbowLX, 0, tr.elbowLZ, 13, dt);
      dr(rig.elbowR, tr.elbowRX, 0, tr.elbowRZ, 13, dt);
      dr(rig.wristL, tr.wristLX, 0, tr.wristLZ, 13, dt);
      dr(rig.wristR, tr.wristRX, 0, tr.wristRZ, 13, dt);

      dr(rig.legL, tr.legLX, tr.legLY, tr.legLZ, 13, dt);
      dr(rig.legR, tr.legRX, tr.legRY, tr.legRZ, 13, dt);
      dr(rig.kneeL, tr.kneeLX, 0, tr.kneeLZ, 13, dt);
      dr(rig.kneeR, tr.kneeRX, 0, tr.kneeRZ, 13, dt);
      dr(rig.ankleL, tr.ankleLX, 0, 0, 13, dt);
      dr(rig.ankleR, tr.ankleRX, 0, 0, 13, dt);

      // face
      var eo = tr.eyeOpen * blink;
      rig.eyeL.scale.y = damp(rig.eyeL.scale.y, eo, 22, dt);
      rig.eyeR.scale.y = damp(rig.eyeR.scale.y, eo, 22, dt);
      var ex = 1 + (tr.eyeOpen > 1.1 ? 0.1 : 0);
      rig.eyeL.scale.x = damp(rig.eyeL.scale.x, ex, 18, dt);
      rig.eyeR.scale.x = damp(rig.eyeR.scale.x, ex, 18, dt);
      rig.browL.position.y = 0.143 + tr.browUp;
      rig.browR.position.y = 0.143 + tr.browUp;
      rig.browL.rotation.z = -0.1 + tr.browTilt * 0.32;
      rig.browR.rotation.z = 0.1 - tr.browTilt * 0.32;
      var msign = tr.smile < -0.08 ? -1 : 1;
      rig.mouth.scale.y = damp(rig.mouth.scale.y, msign * (1 + Math.abs(tr.smile) * 0.62 + tr.mouthOpen * 1.8), 16, dt);
      rig.mouth.scale.x = damp(rig.mouth.scale.x, 1 - tr.mouthOpen * 0.2 + Math.abs(tr.smile) * 0.06, 16, dt);

      // scarf secondary motion
      rig.scarfTailA.rotation.x = damp(rig.scarfTailA.rotation.x, tr.scarfX, 6, dt);
      rig.scarfTailA.rotation.z = damp(rig.scarfTailA.rotation.z, tr.scarfZ, 6, dt);
      rig.scarfTailB.rotation.x = damp(rig.scarfTailB.rotation.x, tr.scarfX * 1.2 + 0.12, 6, dt);
      rig.scarfTailB.rotation.z = damp(rig.scarfTailB.rotation.z, -tr.scarfZ * 1.2, 6, dt);
    }

    return {
      root: root, rig: rig, tick: tick, H: H,
      actions: ARCHETYPES.humanoid.actions,
      bubbleOffset: new T.Vector3(0, 2.02, 0),
      applyPalette: function (p) { return H.applyPalette(p); },
      dispose: H.dispose
    };
  }


/* ===== 30_quadruped.js ===== */

  function buildQuadruped(H, spec) {
    var T = H.THREE;
    var root = new T.Group();
    root.name = 'quadruped';
    var rig = {};

    var mCoat = H.mat('primary', { roughness: 0.72, metalness: 0.0 });
    var mCoatDark = H.mat('secondary', { roughness: 0.76 });
    var mChest = H.mat('cloth', { roughness: 0.86 });
    var mAccent = H.mat('accent', { roughness: 0.44 });
    var mMetal = H.mat('metal');
    var mDark = H.mat('dark', { roughness: 0.55 });
    var mEyeWhite = H.fixed(0xefe4d2, { roughness: 0.22 });
    var mIris = H.fixed(0xc58a3a, { roughness: 0.18, emissive: 0x5a3608, emissiveIntensity: 0.4 });
    var mPupil = H.fixed(0x08090b, { roughness: 0.12 });
    var mGlint = H.fixed(0xffffff, { roughness: 0.1, emissive: 0xffffff, emissiveIntensity: 0.4 });
    var mInnerEar = H.fixed(0x8f645c, { roughness: 0.7 });
    var mClaw = H.fixed(0x2a2520, { roughness: 0.35 });
    var mPad = H.fixed(0x2c2724, { roughness: 0.62 });

    function tuft(parent, mat, pos, scale, rot, profile) {
      var pts = profile || [[0.001, 0.07], [0.034, 0.045], [0.05, 0.005], [0.038, -0.04], [0.015, -0.085], [0.001, -0.105]];
      var m = H.lathe(parent, pts, mat, pos, rot || [0, 0, 0], 10);
      m.scale.set(scale[0], scale[1], scale[2]);
      return m;
    }

    // ---------- body ----------
    var body = H.group(root, [0, 0.82, 0], 'body');
    rig.body = body;

    H.sphere(body, 0.235, mCoat, [0, 0.025, -0.02], [1.0, 0.98, 1.58], 32);
    H.sphere(body, 0.225, mCoat, [0, 0.01, 0.21], [1.04, 1.06, 0.88], 28);
    H.sphere(body, 0.215, mCoat, [0, 0.0, -0.3], [1.05, 0.98, 0.98], 28);
    H.sphere(body, 0.19, mChest, [0, -0.095, 0.06], [0.9, 0.62, 1.38], 26);
    // shoulders / haunches
    for (var bi = -1; bi <= 1; bi += 2) {
      H.sphere(body, 0.152, mCoat, [bi * 0.115, -0.005, 0.265], [0.86, 1.12, 0.98], 22);
      H.sphere(body, 0.165, mCoat, [bi * 0.11, 0.0, -0.325], [0.88, 1.08, 0.95], 22);
    }
    // spine ridge tufts
    var spineZ = [0.2, 0.12, 0.04, -0.04, -0.12, -0.2, -0.28];
    for (var sr = 0; sr < spineZ.length; sr++) {
      var sz = spineZ[sr];
      tuft(body, sr % 2 ? mCoat : mCoatDark, [0, 0.235 - Math.abs(sz + 0.04) * 0.09, sz], [0.85, 0.72, 0.85], [-0.55, 0, 0]);
    }
    // chest ruff
    var ruffRows = [
      { y: 0.155, z: 0.37, xs: [-0.17, -0.085, 0, 0.085, 0.17], s: 0.9 },
      { y: 0.075, z: 0.405, xs: [-0.175, -0.09, 0.09, 0.175], s: 1.05 },
      { y: -0.02, z: 0.425, xs: [-0.145, -0.05, 0.05, 0.145], s: 1.15 },
      { y: -0.105, z: 0.41, xs: [-0.095, 0, 0.095], s: 1.05 }
    ];
    for (var rr = 0; rr < ruffRows.length; rr++) {
      var row = ruffRows[rr];
      for (var rx = 0; rx < row.xs.length; rx++) {
        var rx0 = row.xs[rx];
        tuft(body, rr % 2 ? mCoat : mChest, [rx0, row.y, row.z + (rx0 * rx0) * 0.9], [row.s * 0.95, row.s * 1.08, row.s * 0.85], [-0.28, 0, rx0 * 1.6]);
      }
    }
    // shoulder feathering
    for (var sf = -1; sf <= 1; sf += 2) {
      tuft(body, mCoat, [sf * 0.215, 0.07, 0.24], [0.9, 1.05, 0.8], [0.1, 0, sf * 0.85]);
      tuft(body, mCoatDark, [sf * 0.225, -0.06, 0.17], [0.8, 0.9, 0.75], [0.2, 0, sf * 1.1]);
      tuft(body, mCoat, [sf * 0.205, -0.02, -0.32], [0.95, 1.1, 0.85], [0.15, 0, sf * 0.95]);
    }

    // harness and saddle pad
    H.torus(body, 0.238, 0.022, mAccent, [0, 0.015, 0.17], [0, 0, 0], Math.PI * 2, 48).scale.set(1, 1.02, 1);
    H.torus(body, 0.235, 0.018, mDark, [0, 0.01, -0.14], [0, 0, 0], Math.PI * 2, 48).scale.set(1, 1.02, 1);
    // saddle pad
    var pad = H.box(body, 0.31, 0.038, 0.42, mChest, [0, 0.252, -0.105], null, 0.04);
    H.box(body, 0.322, 0.026, 0.035, mAccent, [0, 0.268, -0.292], null, 0.012);
    H.box(body, 0.322, 0.026, 0.035, mAccent, [0, 0.27, 0.078], null, 0.012);
    H.box(body, 0.28, 0.022, 0.09, mCoatDark, [0, 0.278, -0.11], null, 0.012);
    H.torus(body, 0.235, 0.015, mAccent, [0, 0.01, -0.1], null, Math.PI * 2, 48).scale.set(1.0, 1.01, 1);
    H.torus(body, 0.056, 0.014, mMetal, [0, 0.296, 0.03], [0.1, 0, 0], Math.PI, 24);
    // chest buckle + studs
    H.box(body, 0.088, 0.07, 0.03, mMetal, [0, 0.018, 0.416], null, 0.015);
    H.sphere(body, 0.025, mAccent, [0, 0.018, 0.436]);
    for (var st = 0; st < 10; st++) {
      var ang = (st / 10) * Math.PI * 2;
      H.sphere(body, 0.012, mMetal, [Math.cos(ang) * 0.245, 0.015 + Math.sin(ang) * 0.246, 0.17]);
    }
    H.sphere(body, 0.018, mAccent, [0, 0.252, 0.17]);

    // neck & head
    var neckMesh = H.capsule(body, 0.1, 0.2, mCoat, [0, 0.145, 0.385], [0.74, 0, 0], [1.02, 1, 0.95], 20);
    for (var nt = 0; nt < 5; nt++) {
      var nu = nt / 4;
      tuft(body, nt % 2 ? mCoat : mChest, [lerp(-0.115, 0.115, nu), 0.21, 0.37 - Math.abs(nu - 0.5) * 0.07], [0.78, 0.8, 0.75], [-0.5, 0, lerp(-0.6, 0.6, nu)]);
    }

    var head = H.group(body, [0, 0.24, 0.5], 'head');
    rig.head = head;
    H.sphere(head, 0.148, mCoat, [0, 0.025, 0.025], [1.08, 0.96, 0.98], 30);
    H.sphere(head, 0.098, mCoat, [0, -0.03, 0.145], [0.88, 0.76, 1.16], 26);
    H.sphere(head, 0.072, mCoat, [0, 0.035, 0.11], [0.88, 0.78, 0.95], 22);
    // cheek fluff
    for (var ci = -1; ci <= 1; ci += 2) {
      tuft(head, mCoat, [ci * 0.13, -0.015, 0.055], [0.9, 1.0, 0.8], [0.1, 0, ci * 1.15]);
      tuft(head, mCoatDark, [ci * 0.12, -0.075, 0.07], [0.75, 0.85, 0.7], [0.15, 0, ci * 1.4]);
      H.sphere(head, 0.045, mCoat, [ci * 0.052, -0.04, 0.205], [1.0, 0.8, 0.95], 18);
      // whiskers
      for (var wi = 0; wi < 3; wi++) {
        H.tube(head, [[ci * 0.06, -0.032 + wi * 0.012, 0.235], [ci * 0.145, -0.02 + wi * 0.03, 0.245], [ci * 0.205, -0.03 + wi * 0.055, 0.22]], 0.0024, mDark, 14, 4);
      }
    }
    // nose and bridge
    H.sphere(head, 0.037, mDark, [0, -0.002, 0.268], [1.12, 0.78, 0.82], 20);
    H.sphere(head, 0.013, mDark, [0, 0.01, 0.292], [1.6, 0.6, 0.6], 12);
    H.sphere(head, 0.02, mCoatDark, [0, 0.072, 0.18], [0.9, 0.45, 1.1], 16);
    // forehead crest
    var crest = H.add(head, new T.OctahedronGeometry(0.033, 0), mAccent, [0, 0.128, 0.1], [0.2, 0, 0], [0.7, 1.15, 0.5]);

    // jaw
    var jaw = H.group(head, [0, -0.075, 0.095], 'jaw');
    rig.jaw = jaw;
    H.sphere(jaw, 0.064, mCoat, [0, -0.012, 0.075], [0.9, 0.46, 1.12], 20);
    H.sphere(jaw, 0.052, mDark, [0, 0.008, 0.08], [0.85, 0.34, 1.05], 16);
    H.sphere(jaw, 0.034, H.fixed(0xc97370, { roughness: 0.5 }), [0, -0.005, 0.095], [0.8, 0.28, 1.05], 14);

    // eyes
    function makeEye(side) {
      var g = H.group(head, [side * 0.082, 0.045, 0.134]);
      H.sphere(g, 0.032, mEyeWhite, [0, 0, 0], [1.0, 0.94, 0.6], 20);
      H.sphere(g, 0.021, mIris, [0, 0, 0.011], [1, 1, 0.5], 18);
      H.sphere(g, 0.011, mPupil, [0, 0, 0.021], [1, 1.15, 0.45], 14);
      H.sphere(g, 0.0055, mGlint, [side * 0.008 + 0.004, 0.01, 0.025]);
      // eye rim / upper lid
      H.torus(g, 0.031, 0.0065, mCoatDark, [0, 0.004, 0.002], [0, 0, 0], Math.PI * 1.15, 24).rotation.z = side > 0 ? -0.15 : Math.PI + 0.15;
      return g;
    }
    rig.eyeL = makeEye(1);
    rig.eyeR = makeEye(-1);
    rig.browL = H.capsule(head, 0.012, 0.058, mCoatDark, [0.078, 0.096, 0.13], [0.05, 0, -0.25], [1, 1, 0.7], 10);
    rig.browR = H.capsule(head, 0.012, 0.058, mCoatDark, [-0.078, 0.096, 0.13], [0.05, 0, 0.25], [1, 1, 0.7], 10);

    // ears
    function makeEar(side) {
      var g = H.group(head, [side * 0.102, 0.14, -0.015]);
      var outer = H.cone(g, 0.068, 0.17, mCoat, [0, 0.065, 0], null, 12);
      outer.scale.set(0.92, 1, 0.6);
      outer.rotation.z = -side * 0.1;
      var inner = H.cone(g, 0.044, 0.115, mInnerEar, [0, 0.052, 0.022], null, 10);
      inner.scale.set(0.85, 1, 0.38);
      inner.rotation.z = -side * 0.1;
      H.sphere(g, 0.036, mCoat, [0, -0.005, 0], [0.95, 0.7, 0.7]);
      // ear tufts
      tuft(g, mChest, [0, 0.115, 0.0], [0.55, 0.6, 0.5], [0, 0, 0]);
      return g;
    }
    rig.earL = makeEar(1);
    rig.earR = makeEar(-1);

    // tail
    var tail0 = H.group(body, [0, 0.09, -0.43], 'tail0');
    rig.tail0 = tail0;
    H.capsule(tail0, 0.055, 0.14, mCoat, [0, 0, -0.08], [Math.PI / 2, 0, 0], [1, 1, 1], 16);
    var tail1 = H.group(tail0, [0, 0, -0.17], 'tail1');
    rig.tail1 = tail1;
    H.capsule(tail1, 0.05, 0.12, mCoat, [0, 0, -0.06], [Math.PI / 2, 0, 0], [1, 1, 1], 16);
    var tail2 = H.group(tail1, [0, 0, -0.14], 'tail2');
    rig.tail2 = tail2;
    H.capsule(tail2, 0.043, 0.1, mCoatDark, [0, 0, -0.055], [Math.PI / 2, 0, 0], [1, 1, 1], 14);
    var tail3 = H.group(tail2, [0, 0, -0.12], 'tail3');
    rig.tail3 = tail3;
    H.capsule(tail3, 0.055, 0.09, mChest, [0, 0, -0.065], [Math.PI / 2, 0, 0], [1, 1, 1.3], 14);
    for (var tt = 0; tt < 4; tt++) {
      tuft(tail3, tt % 2 ? mCoat : mChest, [(tt - 1.5) * 0.028, 0.025 * Math.sin(tt * 2), -0.085 - (tt % 2) * 0.025], [0.6, 0.85, 0.6], [Math.PI - 0.55, 0, (tt - 1.5) * 0.35]);
    }

    // ---------- legs ----------
    function makeLeg(side, isFront, name) {
      var px = side * (isFront ? 0.16 : 0.17);
      var py = isFront ? -0.035 : -0.025;
      var pz = isFront ? 0.275 : -0.33;
      var leg = H.group(body, [px, py, pz], name + 'Leg');
      H.sphere(leg, 0.074, mCoat, [0, 0, 0], [0.88, 1.0, 0.95], 18);
      H.capsule(leg, 0.061, 0.25, mCoat, [0, -0.18, 0], null, [1.0, 1, 0.95], 16);
      // leg feathering
      tuft(leg, mChest, [0, -0.12, -0.055], [0.68, 0.8, 0.55], [0.45, 0, 0]);
      tuft(leg, mCoat, [side * 0.045, -0.16, -0.03], [0.58, 0.7, 0.5], [0.3, 0, side * 0.55]);

      var knee = H.group(leg, [0, -0.36, 0], name + 'Knee');
      H.sphere(knee, 0.052, mCoatDark, [0, 0, 0], [0.95, 0.92, 0.95], 16);
      H.capsule(knee, 0.046, 0.27, mCoat, [0, -0.185, 0], null, [1.0, 1, 0.95], 14);
      H.torus(knee, 0.052, 0.009, mCoat, [0, -0.02, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 20);
      H.torus(knee, 0.046, 0.008, mAccent, [0, -0.31, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 20);
      tuft(knee, mChest, [0, -0.18, -0.045], [0.6, 0.9, 0.5], [0.35, 0, 0]);

      var pawG = H.group(knee, [0, -0.37, 0], name + 'Paw');
      H.sphere(pawG, 0.056, mCoat, [0, 0.005, 0.035], [1.0, 0.8, 1.05], 16);
      H.box(pawG, 0.112, 0.07, 0.17, mCoat, [0, -0.025, 0.045], null, 0.03);
      H.box(pawG, 0.102, 0.018, 0.16, mPad, [0, -0.057, 0.045], null, 0.008);
      for (var ti = -1; ti <= 1; ti++) {
        H.sphere(pawG, 0.028, mCoat, [ti * 0.037, -0.036, 0.125], [0.9, 0.72, 1.15], 14);
        H.cone(pawG, 0.012, 0.045, mClaw, [ti * 0.037, -0.048, 0.165], [Math.PI / 2, 0, 0], 8);
      }
      return { up: leg, low: knee, paw: pawG };
    }
    rig.legFL = makeLeg(1, true, 'FL'); rig.legFR = makeLeg(-1, true, 'FR');
    rig.legBL = makeLeg(1, false, 'BL'); rig.legBR = makeLeg(-1, false, 'BR');

    // tail base defaults
    rig.tail0.rotation.x = 0.42;
    rig.tail1.rotation.x = -0.26;
    rig.tail2.rotation.x = -0.24;

    H.applyShadows(root);

    function dr(o, x, y, z, k, dt) {
      o.rotation.x = damp(o.rotation.x, x, k || 12, dt);
      o.rotation.y = damp(o.rotation.y, y, k || 12, dt);
      o.rotation.z = damp(o.rotation.z, z, k || 12, dt);
    }

    function tick(dt, time, st) {
      var act = st.action || 'idle';
      var at = st.actionTime || 0;
      var dur = ACTION_DURATION[act] || 2.4;
      var u = clamp(at / dur, 0, 1);
      var breath = Math.sin(time * 1.5);
      var tr = {
        bodyY: 0.82, bodyX: 0, bodyYRot: 0, bodyZ: 0,
        headX: 0, headY: 0, headZ: 0, jaw: 0,
        earLZ: 0.2, earRZ: -0.2, earLX: -0.05, earRX: -0.05,
        tail0x: 0.42, tail1x: -0.26, tail2x: -0.24, tail3x: 0.18,
        tailY: 0, tailCurl: 0,
        eyeOpen: 1, brow: 0, browTilt: 0,
        legs: {
          FL: { ux: 0, uz: 0.03, lx: 0, px: 0 },
          FR: { ux: 0, uz: -0.03, lx: 0, px: 0 },
          BL: { ux: 0, uz: 0.03, lx: 0, px: 0 },
          BR: { ux: 0, uz: -0.03, lx: 0, px: 0 }
        }
      };
      var em = st.emotion || 'neutral';
      if (em === 'happy') { tr.eyeOpen = 0.48; tr.brow = 0.012; tr.tail0x = 0.5; tr.earLZ = 0.28; tr.earRZ = -0.28; }
      else if (em === 'sad') { tr.eyeOpen = 0.72; tr.browTilt = -0.9; tr.headX = 0.25; tr.earLX = 0.65; tr.earRX = 0.65; tr.earLZ = 0.45; tr.earRZ = -0.45; tr.tail0x = 0.12; tr.tail1x = -0.5; tr.tail2x = -0.4; }
      else if (em === 'angry') { tr.eyeOpen = 0.68; tr.browTilt = 0.95; tr.earLX = 0.75; tr.earRX = 0.75; tr.earLZ = 0.35; tr.earRZ = -0.35; tr.tail0x = 0.72; tr.tail1x = -0.05; tr.tail2x = -0.05; tr.jaw = 0.16; }
      else if (em === 'surprised') { tr.eyeOpen = 1.2; tr.brow = 0.025; tr.earLZ = 0.02; tr.earRZ = -0.02; tr.tail0x = 0.68; tr.tail1x = -0.1; tr.jaw = 0.2; }

      // idle overlay
      tr.bodyY += breath * 0.007;
      tr.bodyX += Math.sin(time * 0.7) * 0.008;
      tr.bodyZ += Math.sin(time * 0.62) * 0.016;
      tr.headY += Math.sin(time * 0.52) * 0.15 + Math.sin(time * 0.21) * 0.07;
      tr.headZ += Math.sin(time * 0.78 + 0.5) * 0.04;
      tr.headX += breath * 0.012;
      tr.tailY = Math.sin(time * 1.45) * 0.26 + Math.sin(time * 2.35) * 0.07;
      tr.earLZ += Math.sin(time * 1.1) * 0.025;
      tr.earRZ -= Math.sin(time * 1.24 + 0.6) * 0.025;
      // occasional ear flick
      var flick = Math.max(0, Math.sin(time * 0.43 + 0.4) - 0.96) * 8;
      tr.earLX += flick * 0.2; tr.earRX += flick * 0.15;

      var L = tr.legs;

      if (act === 'walk') {
        var ph = at * 6.6;
        var seq = { FL: ph, BR: ph, FR: ph + Math.PI, BL: ph + Math.PI };
        ['FL', 'FR', 'BL', 'BR'].forEach(function (k) {
          var p = seq[k];
          var sw = Math.sin(p);
          L[k].ux = -sw * 0.42;
          L[k].lx = Math.max(0, Math.sin(p + 0.85)) * 0.62;
          L[k].px = -(L[k].ux + L[k].lx) * 0.25;
        });
        tr.bodyY = 0.82 + Math.abs(Math.sin(ph)) * 0.016;
        tr.bodyZ = Math.sin(ph) * 0.028;
        tr.headX += Math.sin(ph * 2) * 0.025;
        tr.tailY = Math.sin(ph * 1.0 + 0.5) * 0.34;
        tr.earLZ += Math.sin(ph) * 0.03; tr.earRZ -= Math.sin(ph) * 0.03;
      } else if (act === 'run') {
        var rp = at * 10.4;
        var seqR = { FL: rp, FR: rp + 0.15, BL: rp + Math.PI * 0.86, BR: rp + Math.PI * 0.86 + 0.15 };
        ['FL', 'FR', 'BL', 'BR'].forEach(function (k) {
          var p = seqR[k];
          var sw = Math.sin(p);
          L[k].ux = -sw * 0.74;
          L[k].lx = 0.14 + Math.max(0, Math.sin(p + 0.9)) * 0.9;
          L[k].px = -(L[k].ux + L[k].lx) * 0.25;
        });
        tr.bodyY = 0.82 + Math.abs(Math.sin(rp)) * 0.036;
        tr.bodyX = 0.07 + Math.sin(rp * 2) * 0.03;
        tr.headX = -0.08 + Math.sin(rp * 2) * 0.025;
        tr.tail0x = 0.22; tr.tail1x = -0.05; tr.tail2x = -0.08;
        tr.tailY = Math.sin(rp * 2) * 0.14;
        tr.earLX = -0.35; tr.earRX = -0.35;
      } else if (act === 'sit') {
        tr.bodyY = 0.58 + breath * 0.004; tr.bodyX = -0.5;
        L.FL.ux = 0.5; L.FR.ux = 0.5; L.FL.lx = 0.08; L.FR.lx = 0.08;
        L.BL.ux = -0.95; L.BR.ux = -0.95; L.BL.lx = 1.3; L.BR.lx = 1.3;
        L.BL.px = 0.3; L.BR.px = 0.3; L.BL.uz = 0.14; L.BR.uz = -0.14;
        L.FL.uz = 0.16; L.FR.uz = -0.16;
        tr.headX = 0.44; tr.headY += Math.sin(time * 0.8) * 0.1;
        tr.tail0x = 0.22; tr.tail1x = -0.55; tr.tail2x = -0.5; tr.tailCurl = 0.75;
      } else if (act === 'wave') {
        var wv = Math.sin(at * 10.5);
        L.FL.ux = -1.12; L.FL.lx = 0.28 + 0.22 * wv; L.FL.uz = 0.22 + 0.18 * wv; L.FL.px = 0.2;
        tr.bodyY = 0.835; tr.bodyZ = -0.03;
        tr.headZ = 0.14; tr.headY = -0.08; tr.headX = -0.06;
        tr.earLZ = 0.3; tr.earRZ = -0.18;
        tr.tailY = Math.sin(at * 10) * 0.42;
        tr.eyeOpen = 0.72;
      } else if (act === 'bow') {
        var bb = pulse(u);
        tr.bodyX = 0.3 * bb; tr.bodyY = 0.82 - 0.08 * bb;
        L.FL.ux = -0.15 * bb + 0.2 * bb; L.FR.ux = L.FL.ux;
        L.FL.lx = 0.35 * bb; L.FR.lx = 0.35 * bb;
        L.BL.ux = -0.3 * bb; L.BR.ux = -0.3 * bb;
        tr.headX = -0.22 * bb; tr.headZ = 0.04 * bb;
        tr.tail0x = 0.42 + 0.25 * bb; tr.tailY = Math.sin(at * 8) * 0.35;
      } else if (act === 'clap') {
        var cl = Math.abs(Math.sin(at * 8.5));
        L.FL.ux = -1.1; L.FR.ux = -1.1;
        L.FL.lx = 0.42; L.FR.lx = 0.42;
        L.FL.uz = -0.4 - 0.14 * cl; L.FR.uz = 0.4 + 0.14 * cl;
        tr.bodyY = 0.845; tr.headZ = 0.1; tr.headX = -0.06;
        tr.tailY = Math.sin(at * 8.5) * 0.45;
        tr.eyeOpen = 0.55;
      } else if (act === 'talk') {
        tr.jaw = 0.12 + 0.24 * Math.abs(Math.sin(at * 12));
        tr.headX = 0.04 + Math.sin(at * 6.2) * 0.055;
        tr.headY += Math.sin(at * 2.3) * 0.16; tr.headZ += Math.sin(at * 4) * 0.05;
        tr.earLZ = 0.28; tr.earRZ = -0.28;
        tr.tailY = Math.sin(at * 4.2) * 0.32;
      } else if (act === 'listen') {
        tr.headZ = 0.25; tr.headX = -0.06; tr.headY += 0.16 + Math.sin(time * 0.9) * 0.05;
        tr.earLZ = 0.03; tr.earRZ = -0.03; tr.earLX = -0.18; tr.earRX = -0.18;
        tr.tailY = Math.sin(time * 0.8) * 0.1;
        tr.eyeOpen = 1.04;
      } else if (act === 'think') {
        tr.headZ = -0.18; tr.headX = 0.08; tr.headY += -0.14 + Math.sin(time * 0.7) * 0.05;
        tr.earLZ = 0.06; tr.earRZ = -0.5; tr.earRX = 0.35;
        tr.browTilt = 0.15; tr.eyeOpen = 0.86;
        tr.tail0x = 0.2; tr.tail1x = -0.5; tr.tail2x = -0.3;
        L.FL.ux = -0.28; L.FL.lx = 0.55;
      } else if (act === 'sleep' || act === 'lie') {
        tr.bodyY = 0.345 + breath * 0.007; tr.bodyX = 0;
        var fold = act === 'sleep' ? 1 : 0.85;
        L.FL.ux = -0.78 * fold; L.FR.ux = -0.78 * fold; L.BL.ux = -0.82 * fold; L.BR.ux = -0.82 * fold;
        L.FL.lx = 1.42 * fold; L.FR.lx = 1.42 * fold; L.BL.lx = 1.42 * fold; L.BR.lx = 1.42 * fold;
        L.FL.px = -0.4; L.FR.px = -0.4; L.BL.px = -0.4; L.BR.px = -0.4;
        L.FL.uz = 0.24; L.FR.uz = -0.24; L.BL.uz = 0.25; L.BR.uz = -0.25;
        tr.headX = act === 'sleep' ? 0.28 : 0.06;
        tr.headZ = 0.06;
        tr.tail0x = 0.12; tr.tail1x = -0.55; tr.tail2x = -0.5; tr.tailCurl = act === 'sleep' ? 1.05 : 0.75;
        tr.earLZ = 0.34; tr.earRZ = -0.34; tr.earLX = 0.3; tr.earRX = 0.3;
        tr.eyeOpen = act === 'sleep' ? 0.05 : 0.26;
      } else if (act === 'dance') {
        var d = at * 6.6;
        var ds = Math.sin(d);
        tr.bodyY = 0.82 + Math.abs(Math.sin(d)) * 0.075 - 0.015;
        tr.bodyZ = ds * 0.09; tr.bodyYRot = Math.sin(d * 0.5) * 0.12;
        tr.headZ = -ds * 0.16; tr.headX = -0.08 + Math.sin(d * 2) * 0.05; tr.headY = Math.sin(d * 0.5) * 0.2;
        L.FL.ux = -0.55 * Math.max(0, ds); L.FL.lx = 0.85 * Math.max(0, ds);
        L.FR.ux = -0.55 * Math.max(0, -ds); L.FR.lx = 0.85 * Math.max(0, -ds);
        L.BL.ux = -0.35 * Math.max(0, -ds); L.BL.lx = 0.55 * Math.max(0, -ds);
        L.BR.ux = -0.35 * Math.max(0, ds); L.BR.lx = 0.55 * Math.max(0, ds);
        tr.tailY = Math.sin(d * 2) * 0.55;
        tr.earLZ = 0.3 + 0.1 * ds; tr.earRZ = -0.3 + 0.1 * ds;
        tr.eyeOpen = 0.62; tr.jaw = 0.12;
      } else if (act === 'use' || act === 'sniff') {
        var sn = act === 'sniff' ? Math.sin(at * 7) * 0.05 : 0;
        tr.bodyX = 0.13; tr.bodyY = 0.805 + sn * 0.3;
        tr.headX = 0.4 + sn; tr.headY += Math.sin(at * 3.2) * 0.22;
        L.FL.ux = -0.28; L.FL.lx = 0.35 + Math.max(0, Math.sin(at * 7)) * 0.35;
        tr.tail0x = 0.5; tr.tailY = Math.sin(at * 6) * 0.35;
        tr.earLZ = 0.27; tr.earRZ = -0.27;
        tr.jaw = 0.06;
      } else if (act === 'pickUp') {
        var pb = pulse(u);
        tr.bodyX = 0.28 * pb; tr.bodyY = 0.82 - 0.11 * pb;
        L.FL.ux = -0.2 * pb; L.FR.ux = -0.2 * pb; L.BL.ux = 0.22 * pb; L.BR.ux = 0.22 * pb;
        L.FL.lx = 0.3 * pb; L.FR.lx = 0.3 * pb; L.BL.lx = 0.2 * pb; L.BR.lx = 0.2 * pb;
        tr.headX = 0.1 * pb; tr.jaw = 0.18 + 0.22 * Math.abs(Math.sin(at * 7)) * pb;
        tr.tail0x = 0.55; tr.tailY = Math.sin(at * 7) * 0.4;
      } else if (act === 'ride') {
        var tp = at * 9.2;
        var seqT = { FL: tp, BR: tp, FR: tp + Math.PI, BL: tp + Math.PI };
        ['FL', 'FR', 'BL', 'BR'].forEach(function (k) {
          var p = seqT[k]; var sw = Math.sin(p);
          L[k].ux = -sw * 0.44; L[k].lx = Math.max(0, Math.sin(p + 0.85)) * 0.66; L[k].px = -(L[k].ux + L[k].lx) * 0.25;
        });
        tr.bodyY = 0.83 + Math.abs(Math.sin(tp)) * 0.036;
        tr.bodyX = 0.015;
        tr.headX = -0.06 + Math.sin(tp * 2) * 0.035; tr.headZ = 0.04;
        tr.tail0x = 0.34; tr.tailY = Math.sin(tp) * 0.42;
        tr.earLZ = 0.16; tr.earRZ = -0.16;
      } else if (act === 'happy') {
        var hp = clamp(at / dur, 0, 1);
        var hop = Math.max(0, Math.sin(hp * Math.PI * 3)) * 0.1 * (1 - hp * 0.35);
        tr.bodyY = 0.82 + hop;
        L.FL.ux = -0.75 * Math.max(0, hop * 8); L.FR.ux = L.FL.ux;
        L.FL.lx = 0.5 * Math.max(0, hop * 8); L.FR.lx = L.FL.lx;
        tr.tailY = Math.sin(at * 14) * 0.6;
        tr.earLZ = 0.3; tr.earRZ = -0.3;
        tr.headZ = 0.08 * Math.sin(at * 8.5); tr.headX = -0.05;
        tr.eyeOpen = 0.42; tr.jaw = 0.08 + 0.08 * Math.abs(Math.sin(at * 8));
      } else if (act === 'sad') {
        tr.bodyY = 0.77; tr.headX = 0.38; tr.headZ = 0.08;
        L.FL.ux = -0.1; L.FR.ux = -0.1; L.BL.ux = 0.1; L.BR.ux = 0.1;
        L.FL.lx = 0.25; L.FR.lx = 0.25; L.BL.lx = 0.2; L.BR.lx = 0.2;
        tr.earLX = 0.7; tr.earRX = 0.7; tr.earLZ = 0.48; tr.earRZ = -0.48;
        tr.tail0x = 0.08; tr.tail1x = -0.58; tr.tail2x = -0.45;
        tr.eyeOpen = 0.65; tr.browTilt = -0.95; tr.brow = 0.004;
      } else if (act === 'angry') {
        tr.bodyY = 0.81; tr.bodyX = 0.06; tr.headX = 0.14;
        tr.headZ += Math.sin(at * 26) * 0.012;
        tr.earLX = 0.85; tr.earRX = 0.85; tr.earLZ = 0.34; tr.earRZ = -0.34;
        tr.jaw = 0.22 + 0.08 * Math.sin(at * 18);
        tr.tail0x = 0.82; tr.tail1x = 0.05; tr.tail2x = -0.05;
        tr.eyeOpen = 0.62; tr.browTilt = 1.0;
        L.FL.lx = 0.2; L.FR.lx = 0.2; L.FL.ux = -0.25; L.FR.ux = -0.25;
      } else if (act === 'surprised') {
        var sbb = pulse(u);
        tr.bodyY = 0.82 + 0.09 * sbb; tr.bodyX = -0.13 * sbb;
        tr.headX = -0.15 * sbb; tr.headZ = 0.04;
        tr.earLZ = 0.01; tr.earRZ = -0.01; tr.earLX = -0.2; tr.earRX = -0.2;
        tr.tail0x = 0.72; tr.tail1x = -0.05; tr.tail2x = -0.1;
        tr.jaw = 0.3 * sbb; tr.eyeOpen = 1.22; tr.brow = 0.025;
        L.FL.ux = -0.2 * sbb; L.FR.ux = -0.2 * sbb; L.BL.ux = 0.15 * sbb; L.BR.ux = 0.15 * sbb;
      } else if (act === 'click') {
        var ce = pulse(clamp(at / 0.9, 0, 1));
        tr.bodyY = 0.82 + 0.05 * pulse(clamp(at / 0.55, 0, 1));
        tr.headZ = 0.22 * Math.sin(at * 4.2) * (1 - u * 0.35);
        tr.headY += 0.14 * ce;
        tr.earLZ = 0.3 + 0.12 * ce; tr.earRZ = -0.3 - 0.12 * ce;
        tr.tailY = Math.sin(at * 12) * 0.55;
        tr.eyeOpen = 0.72;
        L.FL.ux = -0.35 * ce; L.FL.lx = 0.55 * ce;
      } else if (act === 'tailWag') {
        tr.tailY = Math.sin(at * 12) * 0.62;
        tr.headZ = 0.1; tr.earLZ = 0.3; tr.earRZ = -0.3;
        tr.eyeOpen = 0.72;
      }

      // blink
      var bt = fract(time * 0.35 + 0.21);
      var blink = bt > 0.95 ? clamp(Math.abs((bt - 0.975) / 0.03), 0.06, 1) : 1;

      // apply body
      body.position.y = damp(body.position.y, tr.bodyY, 14, dt);
      dr(body, tr.bodyX, tr.bodyYRot, tr.bodyZ, 12, dt);
      dr(head, tr.headX, tr.headY, tr.headZ, 12, dt);
      dr(jaw, tr.jaw, 0, 0, 16, dt);
      dr(rig.earL, tr.earLX, 0, tr.earLZ, 12, dt);
      dr(rig.earR, tr.earRX, 0, tr.earRZ, 12, dt);

      // legs
      ['FL', 'FR', 'BL', 'BR'].forEach(function (k) {
        var leg = rig['leg' + k]; var l = tr.legs[k];
        dr(leg.up, l.ux, 0, l.uz, 13, dt);
        dr(leg.low, l.lx, 0, 0, 13, dt);
        dr(leg.paw, l.px, 0, 0, 13, dt);
      });

      // tail
      rig.tail0.rotation.x = damp(rig.tail0.rotation.x, tr.tail0x, 10, dt);
      rig.tail1.rotation.x = damp(rig.tail1.rotation.x, tr.tail1x, 10, dt);
      rig.tail2.rotation.x = damp(rig.tail2.rotation.x, tr.tail2x, 10, dt);
      rig.tail3.rotation.x = damp(rig.tail3.rotation.x, tr.tail3x, 10, dt);
      var curl = tr.tailCurl || 0;
      rig.tail0.rotation.y = damp(rig.tail0.rotation.y, tr.tailY * 0.4 + curl * 0.45, 12, dt);
      rig.tail1.rotation.y = damp(rig.tail1.rotation.y, tr.tailY * 0.7 + curl * 0.4, 12, dt);
      rig.tail2.rotation.y = damp(rig.tail2.rotation.y, tr.tailY * 0.95 + curl * 0.35, 12, dt);
      rig.tail3.rotation.y = damp(rig.tail3.rotation.y, tr.tailY * 1.15 + curl * 0.3, 12, dt);

      // face
      var eo = tr.eyeOpen * blink;
      rig.eyeL.scale.y = damp(rig.eyeL.scale.y, eo, 20, dt);
      rig.eyeR.scale.y = damp(rig.eyeR.scale.y, eo, 20, dt);
      var ex = 1 + (tr.eyeOpen > 1.1 ? 0.08 : 0);
      rig.eyeL.scale.x = damp(rig.eyeL.scale.x, ex, 16, dt);
      rig.eyeR.scale.x = damp(rig.eyeR.scale.x, ex, 16, dt);
      rig.browL.position.y = 0.096 + tr.brow;
      rig.browR.position.y = 0.096 + tr.brow;
      rig.browL.rotation.z = -0.25 + tr.browTilt * 0.3;
      rig.browR.rotation.z = 0.25 - tr.browTilt * 0.3;
    }

    return {
      root: root, rig: rig, tick: tick, H: H,
      actions: ARCHETYPES.quadruped.actions,
      bubbleOffset: new T.Vector3(0, 1.62, 0),
      applyPalette: function (p) { return H.applyPalette(p); },
      dispose: H.dispose
    };
  }


/* ===== 40_spirit.js ===== */

  function buildSpirit(H, spec) {
    var T = H.THREE;
    var root = new T.Group();
    root.name = 'spirit';
    var rig = {};

    var mPorcelain = H.mat('primary', { physical: true, roughness: 0.26, clearcoat: 0.85, clearcoatRoughness: 0.12 });
    var mVeil = H.mat('primary', { physical: true, transparent: true, opacity: 0.36, roughness: 0.1, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.04, depthWrite: false, side: T.DoubleSide });
    var mVeilDeep = H.mat('secondary', { physical: true, transparent: true, opacity: 0.52, roughness: 0.3, metalness: 0.16, depthWrite: false, side: T.DoubleSide });
    var mShell = H.mat('glass', { physical: true, opacity: 0.34, roughness: 0.05, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.02, side: T.DoubleSide });
    var mMetal = H.mat('metal', { roughness: 0.22 });
    var mAccent = H.mat('accent', { roughness: 0.35 });
    var mDark = H.mat('dark');
    var mGlowCore = H.mat('glow', { emissiveIntensity: 2.2, roughness: 0.18 });
    var mGlow = H.mat('glow', { emissiveIntensity: 1.45, roughness: 0.25 });
    var mGlowSoft = H.mat('glow', { emissiveIntensity: 0.85, roughness: 0.35 });
    var mSocket = H.fixed(0x18212b, { roughness: 0.32 });
    var mMouth = H.fixed(0x6f4a54, { roughness: 0.48 });
    var mWisp = new T.MeshBasicMaterial({ color: H.palette.glow, transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    H.extraMaterials.push(mWisp);
    H.paletteCbs.push(function (p) { mWisp.color.setHex(p.glow); });

    var floatG = H.group(root, [0, 1.05, 0], 'float');
    rig.floatG = floatG;

    // ---------- flowing veil layers ----------
    var veilG = H.group(floatG, [0, 0, 0], 'veil');
    rig.veilG = veilG;
    var veil = H.lathe(veilG, [
      [0.012, -0.68], [0.045, -0.59], [0.11, -0.45], [0.19, -0.27], [0.248, -0.1],
      [0.242, 0.035], [0.18, 0.125], [0.085, 0.168]
    ], mVeil, [0, 0, 0], null, 48);
    veil.scale.z = 0.9;
    var innerVeil = H.lathe(veilG, [
      [0.01, -0.57], [0.06, -0.44], [0.13, -0.25], [0.178, -0.07], [0.168, 0.055], [0.105, 0.125]
    ], mVeilDeep, [0, 0.015, 0], null, 40);
    innerVeil.scale.z = 0.86;

    // petal panels (outer + offset inner)
    var petalProfileA = [[0.04, -0.62], [0.1, -0.47], [0.17, -0.27], [0.225, -0.09], [0.21, 0.04], [0.15, 0.115]];
    var petalProfileB = [[0.025, -0.52], [0.085, -0.36], [0.15, -0.17], [0.188, 0.01], [0.16, 0.1]];
    for (var p1 = 0; p1 < 6; p1++) {
      var petalA = H.lathe(veilG, petalProfileA, mVeil, [0, 0, 0], [0, p1 * Math.PI / 3 + 0.2, 0], 10, 0, Math.PI * 0.44);
      petalA.scale.z = 0.9;
      var petalB = H.lathe(veilG, petalProfileB, mVeilDeep, [0, 0, 0], [0, p1 * Math.PI / 3 + 0.72, 0], 10, 0, Math.PI * 0.4);
      petalB.scale.z = 0.88;
    }
    // gold waist / collar
    H.torus(veilG, 0.158, 0.026, mMetal, [0, 0.15, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 56);
    H.torus(veilG, 0.174, 0.009, mAccent, [0, 0.115, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 56);
    for (var cs = 0; cs < 10; cs++) {
      var ca = cs / 10 * Math.PI * 2;
      H.sphere(veilG, 0.015, cs % 2 ? mAccent : mGlowSoft, [Math.cos(ca) * 0.158, 0.152, Math.sin(ca) * 0.158]);
    }
    // scalloped lower hem hints
    for (var hmi = 0; hmi < 8; hmi++) {
      var ha = hmi / 8 * Math.PI * 2;
      H.sphere(veilG, 0.022, mAccent, [Math.cos(ha) * 0.21, -0.25 + Math.sin(hmi * 1.7) * 0.025, Math.sin(ha) * 0.185], [1, 1.25, 0.7]);
    }

    // ---------- core ----------
    var core = H.group(floatG, [0, 0.02, 0], 'core');
    rig.core = core;
    H.sphere(core, 0.118, mGlowCore, [0, 0, 0], [1, 1.08, 1], 32);
    H.sphere(core, 0.165, mShell, [0, 0, 0], [1, 1.05, 1], 36);
    H.torus(core, 0.178, 0.009, mMetal, [0, 0, 0], [0.4, 0.2, 0], Math.PI * 2, 48);
    H.torus(core, 0.182, 0.006, mMetal, [0, 0, 0], [1.3, 0.8, 0.3], Math.PI * 2, 48);
    for (var cb = 0; cb < 6; cb++) {
      var cba = cb / 6 * Math.PI * 2;
      H.sphere(core, 0.014, mAccent, [Math.cos(cba) * 0.178, Math.sin(cba) * 0.08, Math.sin(cba) * 0.12]);
    }
    rig.coreSprite = H.glowSprite(core, [0, 0, 0.03], [0.92, 0.92], 0.5);
    rig.underSprite = H.glowSprite(floatG, [0, -0.36, 0], [1.35, 1.55], 0.2);
    rig.haloSprite = H.glowSprite(floatG, [0, 0.46, -0.1], [1.35, 1.35], 0.22);

    // ---------- sleeves / arms ----------
    function makeArm(side, name) {
      var arm = H.group(floatG, [side * 0.285, 0.035, 0.015], name + 'Sleeve');
      var prof = [[0.032, 0.045], [0.058, 0.02], [0.075, -0.08], [0.105, -0.22], [0.128, -0.33], [0.098, -0.35], [0.07, -0.25], [0.045, -0.09], [0.025, 0.03]];
      var sl = H.lathe(arm, prof, mVeil, [0, 0, 0], null, 24);
      sl.scale.z = 0.82;
      H.torus(arm, 0.108, 0.012, mMetal, [0, -0.315, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 30);
      H.sphere(arm, 0.012, mAccent, [side * 0.07, -0.23, 0.065]);
      // glowing hand + tiny fingers
      H.sphere(arm, 0.054, mGlow, [0, -0.385, 0.005], [0.95, 1.08, 0.85], 20);
      H.sphere(arm, 0.03, mGlowCore, [0, -0.386, 0.012], [1, 1, 0.8], 14);
      for (var f = -1; f <= 1; f++) {
        H.capsule(arm, 0.012, 0.035, mGlowSoft, [f * 0.026, -0.438, 0.012 + Math.abs(f) * -0.004], [0.2, 0, f * -0.16], [1, 1, 0.8], 8);
      }
      H.sphere(arm, 0.012, mAccent, [0, -0.325, 0.11]);
      return arm;
    }
    rig.armL = makeArm(1, 'left');
    rig.armR = makeArm(-1, 'right');

    // ---------- mask / head ----------
    var headG = H.group(floatG, [0, 0.39, 0.02], 'maskHead');
    rig.headG = headG;
    H.sphere(headG, 0.155, mPorcelain, [0, 0.03, 0.012], [0.94, 1.12, 0.72], 36);
    H.sphere(headG, 0.103, mPorcelain, [0, -0.065, 0.047], [0.83, 0.8, 0.7], 28);
    H.sphere(headG, 0.024, mPorcelain, [0, 0.012, 0.132], [0.7, 1.2, 0.75], 16);
    // eye sockets + glowing eyes
    function makeEye(side) {
      H.sphere(headG, 0.054, mSocket, [side * 0.061, 0.035, 0.11], [0.8, 1.04, 0.24], 22);
      var g = H.group(headG, [side * 0.061, 0.035, 0.129]);
      H.sphere(g, 0.034, mGlow, [0, 0, 0], [0.7, 1.0, 0.2], 20);
      H.sphere(g, 0.016, mGlowCore, [0, 0.001, 0.006], [0.72, 1.05, 0.24], 14);
      // gold rim around socket
      H.torus(headG, 0.055, 0.0055, mMetal, [side * 0.061, 0.038, 0.122], [0, 0, 0], Math.PI * 2, 26).scale.set(0.83, 1.05, 1);
      return g;
    }
    rig.eyeL = makeEye(1);
    rig.eyeR = makeEye(-1);
    // brow pieces
    rig.browL = H.capsule(headG, 0.0055, 0.052, mMetal, [0.061, 0.101, 0.13], [0, 0, Math.PI / 2 - 0.18], [1, 1, 0.8], 8);
    rig.browR = H.capsule(headG, 0.0055, 0.052, mMetal, [-0.061, 0.101, 0.13], [0, 0, Math.PI / 2 + 0.18], [1, 1, 0.8], 8);

    // forehead gem + filigree
    H.add(headG, new T.OctahedronGeometry(0.044, 0), mGlow, [0, 0.15, 0.118], [0.12, 0, 0], [0.62, 1.12, 0.4]);
    H.torus(headG, 0.05, 0.008, mMetal, [0, 0.15, 0.116], [0, 0, 0], Math.PI * 2, 26);
    for (var fi = -1; fi <= 1; fi += 2) {
      H.tube(headG, [[fi * 0.142, 0.07, 0.068], [fi * 0.118, 0.108, 0.102], [fi * 0.06, 0.139, 0.121], [fi * 0.012, 0.147, 0.124]], 0.0048, mMetal, 26, 5);
      H.tube(headG, [[fi * 0.123, -0.008, 0.088], [fi * 0.11, -0.052, 0.102], [fi * 0.077, -0.079, 0.116], [fi * 0.035, -0.088, 0.121]], 0.0044, mMetal, 24, 5);
      H.tube(headG, [[fi * 0.147, 0.018, 0.058], [fi * 0.152, -0.03, 0.052], [fi * 0.132, -0.085, 0.06]], 0.0045, mAccent, 20, 5);
      H.sphere(headG, 0.009, mAccent, [fi * 0.118, 0.106, 0.108]);
      H.sphere(headG, 0.0075, mAccent, [fi * 0.11, -0.05, 0.108]);
    }
    // mouth
    var mouth = H.group(headG, [0, -0.073, 0.131]);
    rig.mouth = mouth;
    H.tube(mouth, [[-0.027, 0, 0], [-0.012, -0.006, 0.006], [0, -0.009, 0.008], [0.012, -0.006, 0.006], [0.027, 0, 0]], 0.0038, mMouth, 18, 5);
    H.sphere(mouth, 0.012, mGlowSoft, [0, -0.015, 0.004], [1.5, 0.25, 0.45]);

    // halo
    var halo = H.group(headG, [0, 0.05, -0.12], 'halo');
    rig.halo = halo;
    H.torus(halo, 0.32, 0.015, mMetal, [0, 0, 0], [0, 0, 0], Math.PI * 2, 64);
    H.torus(halo, 0.255, 0.0065, mAccent, [0, 0, 0.005], [0, 0, 0], Math.PI * 2, 56);
    H.torus(halo, 0.405, 0.0045, mAccent, [0, 0, -0.01], [0, 0, 0], Math.PI * 2, 64);
    for (var ri = 0; ri < 20; ri++) {
      var ra = ri / 20 * Math.PI * 2;
      var long = ri % 2 === 0;
      var rr = long ? 0.375 : 0.352;
      var ray = H.add(halo, new T.OctahedronGeometry(long ? 0.02 : 0.014, 0), long ? mMetal : mAccent, [Math.cos(ra) * rr, Math.sin(ra) * rr, 0], [0, 0, ra - Math.PI / 2], [0.55, long ? 1.7 : 1.05, 0.32]);
      if (ri % 5 === 0) H.sphere(halo, 0.017, mGlow, [Math.cos(ra) * 0.436, Math.sin(ra) * 0.436, 0], [1, 1, 0.5]);
    }
    H.sphere(headG, 0.032, mGlow, [0, 0.265, -0.02], [0.55, 1.2, 0.45]);
    H.torus(headG, 0.036, 0.005, mMetal, [0, 0.265, -0.02], [0.2, 0, 0], Math.PI * 2, 24);

    // head side chains / ribbons
    for (var sc = -1; sc <= 1; sc += 2) {
      for (var bj = 0; bj < 5; bj++) {
        H.sphere(headG, 0.011 - bj * 0.0012, bj % 2 ? mMetal : mAccent, [sc * (0.16 + bj * 0.004), -0.005 - bj * 0.042, 0.015 - bj * 0.012]);
      }
      var chainRib = H.tube(headG, [[sc * 0.16, 0.02, -0.02], [sc * 0.19, -0.12, -0.07], [sc * 0.16, -0.27, -0.09], [sc * 0.13, -0.4, -0.08]], 0.012, mWisp, 22, 6);
      rig['chainRib' + (sc > 0 ? 'L' : 'R')] = chainRib;
    }

    // ---------- orbiting rings ----------
    var orbiters = [];
    function makeOrbiter(R, tube, tiltX, tiltZ, speed, gemCount, mat) {
      var outer = H.group(floatG, [0, 0.12, 0], 'orbiter');
      outer.rotation.set(tiltX, 0, tiltZ);
      var spin = H.group(outer, [0, 0, 0], 'orbiterSpin');
      H.torus(spin, R, tube, mat || mMetal, [0, 0, 0], [0, 0, 0], Math.PI * 2, 72);
      var gems = [];
      for (var g = 0; g < gemCount; g++) {
        var ga = g / gemCount * Math.PI * 2;
        var gem = H.add(spin, new T.OctahedronGeometry(0.024, 0), g % 2 ? mAccent : mGlow, [Math.cos(ga) * R, Math.sin(ga) * R, 0], [0, 0, ga], [1, 1.25, 0.85]);
        gems.push(gem);
      }
      orbiters.push({ outer: outer, spin: spin, speed: speed, phase: orbiters.length * 0.37 });
      return outer;
    }
    makeOrbiter(0.365, 0.0075, 0.92, 0.18, 0.35, 3, mMetal);
    makeOrbiter(0.44, 0.006, 1.42, 0.35, -0.22, 2, mAccent);
    makeOrbiter(0.3, 0.005, 0.28, -0.45, 0.5, 2, mMetal);
    rig.orbiters = orbiters;

    // ---------- ribbons / wisps ----------
    var wisps = [];
    function makeWisp(angleDeg, length, radius, phase, startY) {
      var a = angleDeg * Math.PI / 180;
      var g = H.group(floatG, [Math.cos(a) * 0.16, startY == null ? -0.02 : startY, Math.sin(a) * 0.14 - 0.02]);
      var dx = Math.cos(a) * 0.13 * length, dz = Math.sin(a) * 0.11 * length - 0.07 * length;
      H.tube(g, [[0, 0, 0], [dx * 0.45, -0.15 * length, dz * 0.35], [dx, -0.34 * length, dz * 0.85], [dx * 1.1 + 0.05, -0.54 * length, dz * 1.15]], 0.021 * radius, mWisp, 28, 6);
      H.sphere(g, 0.024 * radius, mGlowSoft, [dx * 1.1 + 0.05, -0.56 * length, dz * 1.15]);
      g.rotation.x = -0.1; g.rotation.z = 0;
      wisps.push({ g: g, ph: phase, bx: -0.1, bz: 0, baseY: startY == null ? -0.02 : startY });
      return g;
    }
    makeWisp(35, 1.0, 1.1, 0.2);
    makeWisp(82, 1.18, 1.0, 1.4);
    makeWisp(128, 0.95, 0.9, 2.2);
    makeWisp(232, 0.95, 0.9, 0.9);
    makeWisp(278, 1.2, 1.05, 2.8);
    makeWisp(325, 1.02, 1.0, 1.9);
    // central tail
    var tailG = H.group(floatG, [0, -0.42, -0.01], 'tailWisp');
    H.tube(tailG, [[0, 0, 0], [0.035, -0.16, -0.025], [-0.025, -0.31, 0.035], [-0.005, -0.46, 0.015], [0.02, -0.55, -0.035]], 0.032, mWisp, 30, 7);
    H.sphere(tailG, 0.036, mGlowSoft, [0.02, -0.56, -0.035]);
    wisps.push({ g: tailG, ph: 0.6, bx: 0, bz: 0, baseY: -0.42 });
    rig.wisps = wisps;

    // ---------- orbiting shards ----------
    var shardData = [];
    var shardRoot = H.group(floatG, [0, 0, 0], 'shards');
    rig.shardRoot = shardRoot;
    for (var sh = 0; sh < 14; sh++) {
      var sa = (sh / 14) * Math.PI * 2 + (sh % 3) * 0.33;
      var sr = 0.46 + (sh % 4) * 0.075;
      var sy = -0.5 + (sh % 7) * 0.155;
      var size = 0.02 + (sh % 4) * 0.008;
      var smat = sh % 4 === 0 ? mGlow : (sh % 3 === 0 ? mAccent : mMetal);
      var mesh = H.add(shardRoot, new T.OctahedronGeometry(size, 0), smat, [Math.cos(sa) * sr, sy, Math.sin(sa) * sr], [sa, sa * 0.5, sa * 0.3], [0.7, 1.55, 0.55]);
      shardData.push({ mesh: mesh, angle: sa, radius: sr, y: sy, speed: 0.22 + (sh % 5) * 0.055, phase: sh * 1.31, spin: 0.5 + (sh % 3) * 0.22, size: size });
    }
    rig.shards = shardData;

    // ---------- sparkles ----------
    var sparkGeo = new T.BufferGeometry();
    var sparkPos = [];
    for (var sp = 0; sp < 56; sp++) {
      var spa = sp * 2.39996;
      var spr = 0.32 + ((sp * 37) % 100) / 100 * 0.62;
      var spy = -0.68 + ((sp * 53) % 100) / 100 * 1.5;
      sparkPos.push(Math.cos(spa) * spr, spy, Math.sin(spa) * spr * 0.8);
    }
    sparkGeo.setAttribute('position', new T.Float32BufferAttribute(sparkPos, 3));
    var mSpark = new T.PointsMaterial({ color: H.palette.glow, size: 0.042, map: H.glowTexture(), transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    H.extraMaterials.push(mSpark);
    H.geometries.push(sparkGeo);
    H.paletteCbs.push(function (p) { mSpark.color.setHex(p.glow); });
    var sparkles = new T.Points(sparkGeo, mSpark);
    sparkles.raycast = function () {};
    floatG.add(sparkles);
    rig.sparkles = sparkles; rig.mSpark = mSpark;

    H.applyShadows(root);

    function dr(o, x, y, z, k, dt) {
      o.rotation.x = damp(o.rotation.x, x, k || 10, dt);
      o.rotation.y = damp(o.rotation.y, y, k || 10, dt);
      o.rotation.z = damp(o.rotation.z, z, k || 10, dt);
    }

    var orbitCur = 1;
    function tick(dt, time, st) {
      var act = st.action || 'idle';
      var at = st.actionTime || 0;
      var dur = ACTION_DURATION[act] || 2.4;
      var u = clamp(at / dur, 0, 1);
      var breath = Math.sin(time * 1.35);

      var tr = {
        fy: 1.05, fx: 0, fyRot: 0, fz: 0,
        headX: 0, headY: 0, headZ: 0,
        armLX: -0.05, armLZ: 0.22, armRX: -0.05, armRZ: -0.22,
        eyeOpen: 1, browUp: 0, browTilt: 0, smile: 0.05, mouthOpen: 0.02,
        glow: 1.0, haloScale: 1, haloSpin: 1, orbitMul: 1, shardR: 1, shardSpin: 1, tailX: 0, tailZ: 0, wispTrail: 0
      };
      var em = st.emotion || 'neutral';
      if (em === 'happy') { tr.eyeOpen = 0.42; tr.smile = 0.95; tr.glow = 1.25; tr.haloSpin = 1.6; }
      else if (em === 'sad') { tr.eyeOpen = 0.72; tr.smile = -0.85; tr.browTilt = -0.85; tr.glow = 0.55; tr.fy = 0.98; tr.headX = 0.16; }
      else if (em === 'angry') { tr.eyeOpen = 0.68; tr.smile = -0.5; tr.browTilt = 0.9; tr.glow = 1.25; tr.haloSpin = 1.8; }
      else if (em === 'surprised') { tr.eyeOpen = 1.22; tr.mouthOpen = 0.72; tr.glow = 1.35; tr.haloScale = 1.08; }

      // idle overlay
      tr.fy += breath * 0.052;
      tr.fyRot += Math.sin(time * 0.42) * 0.13;
      tr.fz += Math.sin(time * 0.7 + 0.4) * 0.022;
      tr.headY += Math.sin(time * 0.52) * 0.1 + Math.sin(time * 0.21) * 0.05;
      tr.headZ += Math.sin(time * 0.66) * 0.035;
      tr.armLZ += Math.sin(time * 1.1) * 0.045;
      tr.armRZ -= Math.sin(time * 1.1 + 0.7) * 0.045;
      tr.haloSpin += 0.1 * Math.sin(time * 0.5);
      tr.glow += 0.12 * Math.sin(time * 2.2);
      tr.tailX = Math.sin(time * 1.2) * 0.12;

      if (act === 'walk') {
        tr.fx = 0.16; tr.fy = 1.07 + Math.sin(at * 4.6) * 0.035; tr.fyRot = Math.sin(at * 2.3) * 0.08;
        tr.headX = -0.1; tr.armLX = 0.3; tr.armRX = 0.3; tr.armLZ = 0.32; tr.armRZ = -0.32;
        tr.tailX = 0.32; tr.wispTrail = 0.18;
      } else if (act === 'run') {
        tr.fx = 0.32; tr.fy = 1.08 + Math.sin(at * 5.6) * 0.045; tr.fyRot = Math.sin(at * 2.8) * 0.06;
        tr.headX = -0.22; tr.armLX = 0.55; tr.armRX = 0.55; tr.armLZ = 0.36; tr.armRZ = -0.36;
        tr.tailX = 0.55; tr.wispTrail = 0.36; tr.haloSpin = 1.4; tr.orbitMul = 1.5;
      } else if (act === 'hover') {
        tr.fy = 1.1 + Math.sin(at * 1.9) * 0.085;
        tr.fyRot = at * 0.4;
        tr.armLZ = 0.45; tr.armRZ = -0.45; tr.headZ = 0.04;
        tr.haloSpin = 1.2; tr.orbitMul = 1.25; tr.wispTrail = 0.12;
      } else if (act === 'sit') {
        tr.fy = 0.86 + breath * 0.025; tr.fx = 0.05;
        tr.armLX = -0.2; tr.armRX = -0.2; tr.armLZ = 0.12; tr.armRZ = -0.12;
        tr.headX = 0.08; tr.glow = 0.85; tr.haloSpin = 0.5; tr.orbitMul = 0.55; tr.shardR = 0.88;
        tr.eyeOpen = 0.82; tr.smile = 0.45;
      } else if (act === 'wave') {
        var wv = Math.sin(at * 10.5);
        tr.armLZ = 2.05 + 0.28 * wv; tr.armLX = -0.2;
        tr.armRZ = -0.3;
        tr.headZ = 0.08; tr.headY = -0.08; tr.headX = -0.04;
        tr.glow = 1.18 + 0.12 * Math.sin(at * 10.5); tr.haloSpin = 1.5;
        tr.eyeOpen = 0.86; tr.smile = 0.8;
      } else if (act === 'bow') {
        var bb = pulse(u);
        tr.fx = 0.38 * bb; tr.fy = 1.05 - 0.13 * bb;
        tr.headX = 0.16 * bb; tr.armLX = -0.55 * bb; tr.armRX = -0.55 * bb;
        tr.glow = 0.95; tr.smile = 0.25;
      } else if (act === 'clap') {
        var cl = Math.abs(Math.sin(at * 8.5));
        tr.armLX = -1.12; tr.armRX = -1.12;
        tr.armLZ = -0.42 - 0.12 * cl; tr.armRZ = 0.42 + 0.12 * cl;
        tr.fy = 1.07; tr.headX = 0.04;
        tr.glow = 1.15 + 0.25 * cl; tr.haloScale = 1 + 0.04 * cl; tr.haloSpin = 1.6;
        tr.eyeOpen = 0.55; tr.smile = 0.9;
      } else if (act === 'talk') {
        tr.headX = 0.04 + Math.sin(at * 6.5) * 0.045; tr.headY += Math.sin(at * 2.2) * 0.12; tr.headZ += Math.sin(at * 3.8) * 0.04;
        tr.armLX = -0.5 - 0.1 * Math.sin(at * 7); tr.armLZ = 0.38 + 0.1 * Math.sin(at * 6);
        tr.mouthOpen = 0.2 + 0.58 * Math.abs(Math.sin(at * 12.5));
        tr.glow = 1.05 + 0.18 * Math.abs(Math.sin(at * 12.5)); tr.smile = 0.4;
      } else if (act === 'listen') {
        tr.headZ = -0.14; tr.headX = 0.02; tr.headY += 0.12;
        tr.armRZ = -1.85; tr.armRX = -0.2; tr.armLZ = 0.28;
        tr.glow = 0.95; tr.orbitMul = 0.7; tr.eyeOpen = 1.04;
      } else if (act === 'think') {
        tr.headZ = 0.13; tr.headX = 0.06; tr.headY += -0.1 + Math.sin(time * 0.7) * 0.05;
        tr.armLZ = 1.85; tr.armLX = -0.55;
        tr.armRZ = -0.12;
        tr.glow = 0.9; tr.orbitMul = 0.7; tr.eyeOpen = 0.82; tr.browTilt = 0.18; tr.smile = -0.08;
      } else if (act === 'sleep') {
        tr.fy = 0.88 + breath * 0.02; tr.fx = 0.1; tr.fz = 0.12;
        tr.headX = 0.3; tr.headZ = 0.16;
        tr.armLZ = 0.1; tr.armRZ = -0.1;
        tr.eyeOpen = 0.05; tr.smile = 0.06; tr.mouthOpen = 0.08;
        tr.glow = 0.34; tr.haloSpin = 0.15; tr.orbitMul = 0.2; tr.shardR = 0.86; tr.shardSpin = 0.25;
      } else if (act === 'dance') {
        var d = at * 6.4;
        tr.fyRot = at * 2.4 + Math.sin(d) * 0.35;
        tr.fy = 1.05 + Math.abs(Math.sin(d)) * 0.075;
        tr.fz = Math.sin(d) * 0.1; tr.fx = Math.sin(d * 0.5) * 0.08;
        tr.headZ = -Math.sin(d) * 0.14; tr.headY += 0.2;
        tr.armLZ = 1.35 + 0.75 * Math.sin(d);
        tr.armRZ = -1.35 + 0.75 * Math.sin(d + Math.PI);
        tr.armLX = -0.35 * Math.sin(d); tr.armRX = 0.35 * Math.sin(d);
        tr.glow = 1.35 + 0.18 * Math.sin(d * 2); tr.haloSpin = 2.4; tr.orbitMul = 2.0;
        tr.shardR = 1.06 + 0.08 * Math.sin(d * 2); tr.shardSpin = 1.8;
        tr.eyeOpen = 0.62; tr.smile = 0.9;
      } else if (act === 'use') {
        tr.fx = 0.12; tr.fy = 1.02; tr.headX = 0.18;
        tr.armLX = -0.85; tr.armRX = -0.85; tr.armLZ = -0.3; tr.armRZ = 0.3;
        tr.wispTrail = 0.1; tr.glow = 1.05 + 0.12 * Math.sin(at * 7); tr.orbitMul = 1.2;
        tr.smile = 0.2;
      } else if (act === 'pickUp') {
        var pb = pulse(u);
        tr.fy = 1.05 - 0.25 * pb; tr.fx = 0.35 * pb; tr.headX = 0.22 * pb;
        tr.armLX = -0.72 * pb; tr.armRX = -0.72 * pb; tr.armLZ = -0.32 * pb; tr.armRZ = 0.32 * pb;
        tr.shardR = 1 - 0.45 * Math.sin(Math.PI * u); tr.glow = 1 + 0.3 * pb;
      } else if (act === 'ride') {
        tr.fy = 1.22 + Math.sin(at * 5.2) * 0.03; tr.fx = 0.12;
        tr.armLX = -0.95; tr.armRX = -0.95; tr.armLZ = -0.18; tr.armRZ = 0.18;
        tr.headX = -0.06; tr.haloScale = 1.03; tr.glow = 1.1; tr.smile = 0.5;
      } else if (act === 'happy') {
        var hp = clamp(at / dur, 0, 1);
        var hop = Math.max(0, Math.sin(hp * Math.PI * 3)) * 0.1 * (1 - hp * 0.35);
        tr.fy = 1.05 + hop; tr.fyRot = Math.sin(at * 4) * 0.2;
        tr.armLZ = 1.55 + 0.2 * Math.sin(at * 9); tr.armRZ = -1.55 - 0.2 * Math.sin(at * 9);
        tr.armLX = -0.2; tr.armRX = -0.2;
        tr.headZ = 0.08 * Math.sin(at * 8.5);
        tr.glow = 1.45 + 0.2 * Math.sin(at * 9); tr.haloSpin = 2.2; tr.orbitMul = 1.8;
        tr.shardR = 1.08 + 0.05 * Math.sin(at * 9); tr.eyeOpen = 0.38; tr.smile = 1.0;
      } else if (act === 'sad') {
        tr.fy = 0.95 + breath * 0.025; tr.fx = 0.14; tr.headX = 0.25; tr.headZ = 0.05;
        tr.armLX = 0.08; tr.armRX = 0.08; tr.armLZ = 0.12; tr.armRZ = -0.12;
        tr.glow = 0.42; tr.haloSpin = 0.25; tr.orbitMul = 0.35; tr.shardR = 0.85; tr.shardSpin = 0.3;
        tr.eyeOpen = 0.68; tr.smile = -0.9; tr.browTilt = -0.9;
      } else if (act === 'angry') {
        tr.fy = 1.07 + Math.sin(at * 30) * 0.012; tr.fx = 0.08; tr.headX = 0.12;
        tr.armLZ = 0.75 + 0.1 * Math.sin(at * 24); tr.armRZ = -0.75 - 0.1 * Math.sin(at * 24);
        tr.armLX = -0.25; tr.armRX = -0.25;
        tr.glow = 1.35 + 0.35 * Math.abs(Math.sin(at * 22)); tr.haloSpin = 2.6; tr.orbitMul = 2.1;
        tr.shardSpin = 2.4; tr.shardR = 1.08 + 0.04 * Math.sin(at * 22);
        tr.eyeOpen = 0.62; tr.smile = -0.6; tr.browTilt = 1.0;
      } else if (act === 'surprised') {
        var sb = pulse(u);
        tr.fy = 1.05 + 0.18 * sb; tr.fx = -0.1 * sb;
        tr.armLZ = 0.62 + 0.55 * sb; tr.armRZ = -0.62 - 0.55 * sb;
        tr.armLX = -0.25 * sb; tr.armRX = -0.25 * sb;
        tr.headX = -0.12 * sb; tr.haloScale = 1 + 0.26 * sb;
        tr.glow = 1.25 + 0.5 * sb; tr.orbitMul = 1 + 1.2 * sb; tr.shardR = 1 + 0.35 * sb;
        tr.eyeOpen = 1.25; tr.mouthOpen = 0.75; tr.browUp = 0.02; tr.smile = 0.1;
      } else if (act === 'click') {
        var ce = pulse(clamp(at / 0.9, 0, 1));
        tr.fy = 1.05 + 0.08 * pulse(clamp(at / 0.55, 0, 1));
        tr.fyRot = 0.25 * Math.sin(at * 4.2) * (1 - u * 0.3);
        tr.haloScale = 1 + 0.15 * ce; tr.haloSpin = 1 + 3 * ce;
        tr.armLZ = 0.55 + 0.55 * ce; tr.armRZ = -0.55 - 0.55 * ce;
        tr.glow = 1.1 + 0.45 * ce; tr.shardR = 1 + 0.22 * ce; tr.shardSpin = 1 + 1.6 * ce;
        tr.eyeOpen = 0.8; tr.smile = 0.8;
      } else if (act === 'swirl') {
        tr.fyRot = at * 4.6; tr.fy = 1.08 + Math.sin(at * 3.2) * 0.05;
        tr.armLZ = 1.15; tr.armRZ = -1.15; tr.armLX = -0.15; tr.armRX = -0.15;
        tr.haloSpin = 2.6; tr.orbitMul = 2.4; tr.shardSpin = 2.4;
        tr.shardR = 1.05 + 0.1 * Math.sin(at * 3); tr.glow = 1.25; tr.smile = 0.7;
      } else if (act === 'pulse') {
        var pu = pulse(u);
        tr.fy = 1.05 + 0.08 * pu;
        tr.glow = 0.8 + 2.0 * pu; tr.haloScale = 1 + 0.22 * pu;
        tr.orbitMul = 1 + 1.0 * pu; tr.shardR = 1 + 0.3 * pu; tr.shardSpin = 1 + 1.5 * pu;
        tr.armLZ = 0.22 + 0.5 * pu; tr.armRZ = -0.22 - 0.5 * pu;
        tr.eyeOpen = 1 + 0.1 * pu; tr.smile = 0.4;
      } else if (act === 'gather') {
        var gu = clamp(u / 0.62, 0, 1);
        var gb = u > 0.62 ? easeOutCubic((u - 0.62) / 0.38) : 0;
        tr.shardR = u <= 0.62 ? lerp(1, 0.12, easeInOut(gu)) : lerp(0.12, 1.55, gb);
        tr.fy = 1.05 + (u > 0.62 ? 0.1 * pulse((u - 0.62) / 0.38) : -0.04 * gu);
        tr.fx = 0.14 * gu;
        tr.glow = u <= 0.62 ? 0.7 + 0.9 * gu : 1.6 - 0.5 * gb;
        tr.haloScale = u <= 0.62 ? 1 - 0.14 * gu : 1 + 0.3 * gb;
        tr.orbitMul = u <= 0.62 ? 1 + 1.8 * gu : 1.8 - 0.8 * gb;
        tr.shardSpin = 1 + 2.5 * gu;
        tr.armLX = -0.5 * gu; tr.armRX = -0.5 * gu; tr.armLZ = -0.2 * gu; tr.armRZ = 0.2 * gu;
        tr.eyeOpen = 0.9; tr.smile = 0.3;
      }

      // blink
      var bt = fract(time * 0.37 + 0.13);
      var blink = bt > 0.947 ? clamp(Math.abs((bt - 0.975) / 0.028), 0.06, 1) : 1;

      floatG.position.y = damp(floatG.position.y, tr.fy, 8, dt);
      dr(floatG, tr.fx, tr.fyRot, tr.fz, 9, dt);
      dr(headG, tr.headX, tr.headY, tr.headZ, 12, dt);
      dr(rig.armL, tr.armLX, 0, tr.armLZ, 11, dt);
      dr(rig.armR, tr.armRX, 0, tr.armRZ, 11, dt);

      // face
      var eo = tr.eyeOpen * blink;
      rig.eyeL.scale.y = damp(rig.eyeL.scale.y, eo, 20, dt);
      rig.eyeR.scale.y = damp(rig.eyeR.scale.y, eo, 20, dt);
      var ex = 1 + (tr.eyeOpen > 1.1 ? 0.1 : 0);
      rig.eyeL.scale.x = damp(rig.eyeL.scale.x, ex, 16, dt);
      rig.eyeR.scale.x = damp(rig.eyeR.scale.x, ex, 16, dt);
      rig.browL.position.y = 0.101 + tr.browUp;
      rig.browR.position.y = 0.101 + tr.browUp;
      rig.browL.rotation.z = (Math.PI / 2 - 0.18) + tr.browTilt * 0.34;
      rig.browR.rotation.z = (Math.PI / 2 + 0.18) - tr.browTilt * 0.34;
      var msign = tr.smile < -0.08 ? -1 : 1;
      rig.mouth.scale.y = damp(rig.mouth.scale.y, msign * (1 + Math.abs(tr.smile) * 0.6 + tr.mouthOpen * 1.6), 16, dt);
      rig.mouth.scale.x = damp(rig.mouth.scale.x, 1 - tr.mouthOpen * 0.2, 16, dt);

      // halo
      var hsc = damp(rig.halo.scale.x, tr.haloScale, 10, dt);
      rig.halo.scale.setScalar(hsc);
      rig.halo.rotation.z = time * 0.32 * tr.haloSpin;

      // orbiters
      orbitCur = damp(orbitCur, tr.orbitMul, 6, dt);
      for (var oi = 0; oi < orbiters.length; oi++) {
        var ob = orbiters[oi];
        ob.spin.rotation.z = time * ob.speed * orbitCur + oi * 1.7;
        ob.outer.position.y = 0.12 + Math.sin(time * 0.8 + oi * 2.1) * 0.025;
      }

      // shards
      for (var si = 0; si < shardData.length; si++) {
        var shd = shardData[si];
        var a = shd.angle + time * shd.speed * tr.shardSpin;
        var rr = shd.radius * tr.shardR;
        shd.mesh.position.set(Math.cos(a) * rr, shd.y + Math.sin(time * 1.0 + shd.phase) * 0.045, Math.sin(a) * rr * 0.86);
        shd.mesh.rotation.y = time * shd.spin + shd.phase;
        shd.mesh.rotation.x = Math.sin(time * 0.8 + shd.phase) * 0.4;
        var shrink = clamp(tr.shardR, 0.2, 1.6);
        shd.mesh.scale.set(0.7 * (0.9 + 0.2 * shrink), 1.55 * (0.9 + 0.2 * shrink), 0.55);
      }

      // wisps
      for (var wi = 0; wi < wisps.length; wi++) {
        var w = wisps[wi];
        w.g.rotation.x = w.bx + Math.sin(time * 1.25 + w.ph) * 0.08 + tr.tailX * 0.65 + tr.wispTrail;
        w.g.rotation.z = w.bz + Math.sin(time * 1.05 + w.ph) * 0.1 + tr.tailZ;
      }
      rig.sparkles.rotation.y = time * 0.1 * orbitCur;
      rig.mSpark.opacity = 0.48 + 0.14 * Math.sin(time * 1.8) + 0.12 * clamp(tr.glow - 1, -0.5, 1.2);
      rig.mSpark.size = 0.038 + 0.008 * Math.sin(time * 1.3);

      // glow
      var g = clamp(tr.glow, 0.2, 2.6);
      mGlowCore.emissiveIntensity = damp(mGlowCore.emissiveIntensity, 1.7 * g, 8, dt);
      mGlow.emissiveIntensity = damp(mGlow.emissiveIntensity, 1.25 * g, 8, dt);
      mGlowSoft.emissiveIntensity = damp(mGlowSoft.emissiveIntensity, 0.7 * g, 8, dt);
      mWisp.opacity = damp(mWisp.opacity, clamp(0.26 + 0.2 * g, 0.2, 0.72), 6, dt);
      rig.coreSprite.material.opacity = damp(rig.coreSprite.material.opacity, clamp(0.3 + 0.18 * g, 0.18, 0.75), 6, dt);
      rig.underSprite.material.opacity = damp(rig.underSprite.material.opacity, clamp(0.12 + 0.09 * g, 0.1, 0.35), 6, dt);
      var sscale = 0.9 + 0.1 * g;
      rig.coreSprite.scale.set(sscale, sscale, 1);
    }

    return {
      root: root, rig: rig, tick: tick, H: H,
      actions: ARCHETYPES.spirit.actions,
      bubbleOffset: new T.Vector3(0, 2.05, 0),
      applyPalette: function (p) { return H.applyPalette(p); },
      dispose: H.dispose
    };
  }


/* ===== 50_mech.js ===== */

  function buildMech(H, spec) {
    var T = H.THREE;
    var root = new T.Group();
    root.name = 'mech';
    var rig = {};

    var mArmor = H.mat('primary', { physical: true, roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.2 });
    var mArmorDark = H.mat('secondary', { physical: true, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 });
    var mMetal = H.mat('metal', { roughness: 0.24 });
    var mAccent = H.mat('accent', { roughness: 0.4 });
    var mDark = H.mat('dark', { roughness: 0.55 });
    var mJoint = H.fixed(0x1b1f25, { roughness: 0.38, metalness: 0.65 });
    var mRubber = H.fixed(0x121417, { roughness: 0.82, metalness: 0.05 });
    var mGlowCore = H.mat('glow', { emissiveIntensity: 2.1, roughness: 0.18 });
    var mGlow = H.mat('glow', { emissiveIntensity: 1.45, roughness: 0.25 });
    var mGlowSoft = H.mat('glow', { emissiveIntensity: 0.9, roughness: 0.35 });
    var mVisor = H.fixed(0x05080c, { roughness: 0.12, metalness: 0.4, physical: true, clearcoat: 1, clearcoatRoughness: 0.04 });

    // LED visor canvas
    var visorCanvas = document.createElement('canvas');
    visorCanvas.width = 512; visorCanvas.height = 256;
    var vctx = visorCanvas.getContext('2d');
    var visorTex = new T.CanvasTexture(visorCanvas);
    visorTex.colorSpace = T.SRGBColorSpace;
    visorTex.minFilter = T.LinearFilter;
    visorTex.magFilter = T.LinearFilter;
    H.textures.push(visorTex);
    var mVisorFace = new T.MeshBasicMaterial({ map: visorTex, transparent: true, depthWrite: false, toneMapped: false });
    H.extraMaterials.push(mVisorFace);
    var ledColor = '#63ddd4';
    var visorSig = '';

    function hexCss(num) {
      var s = num.toString(16);
      while (s.length < 6) s = '0' + s;
      return '#' + s;
    }
    function rr(c, x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      c.beginPath();
      c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
      c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
      c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
    }

    function drawVisor(expr, blink, mouthOpen, look, scanPhase) {
      var sig = expr + '|' + Math.round(blink * 4) + '|' + Math.round(mouthOpen * 6) + '|' + Math.round((look || 0) * 4) + '|' + (scanPhase != null ? Math.round(scanPhase * 24) : '');
      if (sig === visorSig) return;
      visorSig = sig;
      var c = vctx;
      c.clearRect(0, 0, 512, 256);
      c.save();
      c.strokeStyle = ledColor; c.fillStyle = ledColor; c.shadowColor = ledColor; c.shadowBlur = 32;
      c.lineWidth = 26; c.lineCap = 'round'; c.lineJoin = 'round';
      var lx = 176 + (look || 0) * 20, rx = 336 + (look || 0) * 20, ey = 112;
      var closed = blink < 0.55;
      if (expr === 'happy') {
        // ^ ^
        c.beginPath(); c.moveTo(lx - 44, ey + 18); c.quadraticCurveTo(lx, ey - 46, lx + 44, ey + 18); c.stroke();
        c.beginPath(); c.moveTo(rx - 44, ey + 18); c.quadraticCurveTo(rx, ey - 46, rx + 44, ey + 18); c.stroke();
      } else if (expr === 'sad') {
        if (closed) {
          c.beginPath(); c.moveTo(lx - 40, ey + 6); c.lineTo(lx + 40, ey + 6); c.stroke();
          c.beginPath(); c.moveTo(rx - 40, ey + 6); c.lineTo(rx + 40, ey + 6); c.stroke();
        } else {
          c.save(); c.translate(lx, ey + 8); c.rotate(0.22); c.beginPath(); c.ellipse(0, 0, 24, 34, 0, 0, Math.PI * 2); c.fill(); c.restore();
          c.save(); c.translate(rx, ey + 8); c.rotate(-0.22); c.beginPath(); c.ellipse(0, 0, 24, 34, 0, 0, Math.PI * 2); c.fill(); c.restore();
          c.lineWidth = 15;
          c.beginPath(); c.moveTo(lx - 42, ey - 36); c.lineTo(lx + 34, ey - 50); c.stroke();
          c.beginPath(); c.moveTo(rx - 34, ey - 50); c.lineTo(rx + 42, ey - 36); c.stroke();
        }
      } else if (expr === 'angry') {
        c.beginPath(); c.moveTo(lx - 44, ey - 24); c.lineTo(lx + 40, ey + 16); c.stroke();
        c.beginPath(); c.moveTo(lx - 44, ey + 22); c.lineTo(lx + 38, ey + 28); c.stroke();
        c.beginPath(); c.moveTo(rx + 44, ey - 24); c.lineTo(rx - 40, ey + 16); c.stroke();
        c.beginPath(); c.moveTo(rx + 44, ey + 22); c.lineTo(rx - 38, ey + 28); c.stroke();
      } else if (expr === 'surprised') {
        c.lineWidth = 20;
        c.beginPath(); c.arc(lx, ey, 34, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(rx, ey, 34, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(lx, ey, 8, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(rx, ey, 8, 0, Math.PI * 2); c.fill();
      } else if (expr === 'sleep') {
        c.beginPath(); c.moveTo(lx - 42, ey); c.quadraticCurveTo(lx, ey + 30, lx + 42, ey); c.stroke();
        c.beginPath(); c.moveTo(rx - 42, ey); c.quadraticCurveTo(rx, ey + 30, rx + 42, ey); c.stroke();
      } else if (expr === 'think') {
        c.lineWidth = 22;
        for (var di = -1; di <= 1; di++) {
          var dx = 256 + di * 52;
          c.beginPath(); c.moveTo(dx, 118); c.lineTo(dx + 1, 120); c.stroke();
        }
      } else if (closed) {
        c.beginPath(); c.moveTo(lx - 42, ey); c.lineTo(lx + 42, ey); c.stroke();
        c.beginPath(); c.moveTo(rx - 42, ey); c.lineTo(rx + 42, ey); c.stroke();
      } else {
        rr(c, lx - 32, ey - 52, 64, 104, 32); c.fill();
        rr(c, rx - 32, ey - 52, 64, 104, 32); c.fill();
      }
      // mouth waveform / bar
      if (expr !== 'think') {
        if (mouthOpen > 0.12) {
          var mw = 36 + mouthOpen * 72, mh = 8 + mouthOpen * 42;
          rr(c, 256 - mw / 2, 196 - mh / 2, mw, mh, mh / 2);
          c.globalAlpha = 0.9; c.fill(); c.globalAlpha = 1;
        } else if (expr === 'happy') {
          c.lineWidth = 13;
          c.beginPath(); c.moveTo(226, 186); c.quadraticCurveTo(256, 208, 286, 186); c.stroke();
        } else if (expr === 'sad' || expr === 'angry') {
          c.lineWidth = 13;
          c.beginPath(); c.moveTo(226, 198); c.quadraticCurveTo(256, 180, 286, 198); c.stroke();
        } else if (expr === 'surprised') {
          c.lineWidth = 14; c.beginPath(); c.arc(256, 190, 16, 0, Math.PI * 2); c.stroke();
        }
      }
      if (scanPhase != null) {
        var sy = 34 + (0.5 + 0.5 * Math.sin(scanPhase * Math.PI * 2)) * 188;
        c.globalAlpha = 0.55; c.fillRect(38, sy, 436, 4);
        c.globalAlpha = 1;
      }
      c.restore();
      visorTex.needsUpdate = true;
    }
    H.paletteCbs.push(function (p) { ledColor = hexCss(p.glow); visorSig = ''; });
    drawVisor('neutral', 1, 0, 0, null);
    rig.drawVisor = drawVisor;

    // ---------- pelvis ----------
    var pelvis = H.group(root, [0, 0.82, 0], 'pelvis');
    rig.pelvis = pelvis;
    H.box(pelvis, 0.32, 0.17, 0.24, mArmorDark, [0, 0.0, 0], null, 0.07);
    H.box(pelvis, 0.21, 0.06, 0.02, mArmor, [0, 0.035, 0.128], null, 0.02);
    H.box(pelvis, 0.11, 0.012, 0.012, mGlow, [0, 0.038, 0.142], null, 0.004);
    H.cyl(pelvis, 0.055, 0.055, 0.07, mMetal, [0, 0.105, 0], null, 20);
    for (var wr = 0; wr < 2; wr++) {
      H.torus(pelvis, 0.062, 0.01, mBodyRingMat(), [0, 0.08 + wr * 0.035, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 24);
    }
    function mBodyRingMat() { return mDark; }
    // hip sockets
    for (var hp = -1; hp <= 1; hp += 2) {
      H.cyl(pelvis, 0.078, 0.078, 0.1, mJoint, [hp * 0.14, -0.015, 0], [0, 0, Math.PI / 2], 24);
      H.torus(pelvis, 0.08, 0.012, mMetal, [hp * 0.19, -0.015, 0], [0, Math.PI / 2, 0], Math.PI * 2, 28);
      H.sphere(pelvis, 0.02, mAccent, [hp * 0.2, -0.015, 0.045]);
      H.box(pelvis, 0.085, 0.13, 0.2, mArmor, [hp * 0.18, 0.0, 0.0], null, 0.03);
    }

    // ---------- torso ----------
    var torso = H.group(pelvis, [0, 0.11, 0], 'torso');
    rig.torso = torso;
    H.cyl(torso, 0.115, 0.125, 0.11, mJoint, [0, 0.0, 0], null, 24);
    H.torus(torso, 0.12, 0.014, mMetal, [0, 0.035, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 28);
    H.torus(torso, 0.12, 0.01, mAccent, [0, -0.02, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 28);

    H.box(torso, 0.47, 0.42, 0.3, mArmor, [0, 0.22, 0], null, 0.105);
    // chest plate layers
    H.box(torso, 0.37, 0.26, 0.055, mArmor, [0, 0.26, 0.158], null, 0.052);
    H.box(torso, 0.3, 0.035, 0.035, mDark, [0, 0.145, 0.176], null, 0.012);
    H.box(torso, 0.23, 0.012, 0.016, mAccent, [0, 0.345, 0.185], null, 0.005);
    H.box(torso, 0.1, 0.022, 0.018, mAccent, [-0.115, 0.205, 0.187], [0, 0, -0.15], 0.008);
    H.box(torso, 0.1, 0.022, 0.018, mAccent, [0.115, 0.205, 0.187], [0, 0, 0.15], 0.008);
    // central core
    var coreG = H.group(torso, [0, 0.255, 0.188]);
    H.torus(coreG, 0.066, 0.015, mMetal, [0, 0, 0], null, Math.PI * 2, 40);
    H.cyl(coreG, 0.048, 0.048, 0.026, mJoint, [0, 0, 0.002], [Math.PI / 2, 0, 0], 28);
    H.cyl(coreG, 0.037, 0.037, 0.03, mGlowCore, [0, 0, 0.011], [Math.PI / 2, 0, 0], 28);
    H.torus(coreG, 0.043, 0.006, mAccent, [0, 0, 0.02], null, Math.PI * 2, 32);
    for (var ck = 0; ck < 8; ck++) {
      var cka = ck / 8 * Math.PI * 2;
      H.box(coreG, 0.008, 0.018, 0.012, mMetal, [Math.cos(cka) * 0.084, Math.sin(cka) * 0.084, 0], [0, 0, cka], 0.002);
    }
    // panel seams / bolts / side vents
    for (var bs = -1; bs <= 1; bs += 2) {
      H.box(torso, 0.016, 0.22, 0.012, mDark, [bs * 0.15, 0.25, 0.184], null, 0.004);
      H.box(torso, 0.055, 0.16, 0.045, mArmorDark, [bs * 0.225, 0.21, 0.085], null, 0.02);
      for (var vt = 0; vt < 4; vt++) {
        H.box(torso, 0.04, 0.012, 0.018, mDark, [bs * 0.247, 0.16 + vt * 0.032, 0.085], null, 0.004);
      }
      H.cyl(torso, 0.011, 0.011, 0.014, mMetal, [bs * 0.145, 0.365, 0.185], [Math.PI / 2, 0, 0], 12);
      H.cyl(torso, 0.011, 0.011, 0.014, mMetal, [bs * 0.145, 0.165, 0.185], [Math.PI / 2, 0, 0], 12);
      H.cyl(torso, 0.013, 0.013, 0.016, mMetal, [bs * 0.2, 0.1, 0.14], [Math.PI / 2, 0, 0], 12);
      H.sphere(torso, 0.026, mGlowSoft, [bs * 0.185, 0.37, 0.07]);
      H.cyl(torso, 0.09, 0.09, 0.09, mJoint, [bs * 0.265, 0.325, 0], [0, 0, Math.PI / 2], 20);
    }
    // collar
    H.torus(torso, 0.095, 0.024, mArmorDark, [0, 0.425, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 36);
    H.torus(torso, 0.104, 0.01, mAccent, [0, 0.44, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 36);

    // backpack + power unit
    var pack = H.group(torso, [0, 0.24, -0.2], 'backpack');
    H.box(pack, 0.34, 0.3, 0.15, mArmorDark, [0, 0, 0], null, 0.05);
    H.box(pack, 0.28, 0.042, 0.17, mAccent, [0, 0.118, 0], null, 0.018);
    for (var pc = -1; pc <= 1; pc += 2) {
      H.cyl(pack, 0.052, 0.052, 0.2, mMetal, [pc * 0.095, -0.005, -0.075], null, 24);
      H.cyl(pack, 0.058, 0.058, 0.024, mAccent, [pc * 0.095, 0.105, -0.075], null, 24);
      H.cyl(pack, 0.058, 0.058, 0.024, mAccent, [pc * 0.095, -0.115, -0.075], null, 24);
      H.box(pack, 0.014, 0.115, 0.02, mGlow, [pc * 0.095, -0.005, -0.13], null, 0.005);
      H.cyl(pack, 0.045, 0.052, 0.07, mJoint, [pc * 0.12, -0.205, 0.01], [0.2, 0, pc * -0.15], 20);
      H.torus(pack, 0.045, 0.01, mMetal, [pc * 0.12, -0.245, 0.015], [Math.PI / 2, 0, 0], Math.PI * 2, 24);
      H.sphere(pack, 0.04, mGlowSoft, [pc * 0.12, -0.25, 0.016], [1, 0.5, 1]);
      // cables
      H.tube(pack, [[pc * 0.16, 0.07, 0], [pc * 0.24, 0.12, 0.12], [pc * 0.265, 0.16, 0.16], [pc * 0.25, 0.27, 0.1]], 0.016, mDark, 28, 7);
      H.tube(pack, [[pc * 0.11, -0.14, 0.02], [pc * 0.16, -0.24, 0.095], [pc * 0.18, -0.13, 0.14], [pc * 0.15, 0.02, 0.12]], 0.01, mAccent, 26, 6);
    }
    for (var pf = 0; pf < 5; pf++) {
      H.box(pack, 0.13, 0.012, 0.02, mDark, [0, -0.07 + pf * 0.032, -0.158], null, 0.004);
    }
    H.tube(torso, [[-0.17, 0.36, -0.13], [-0.22, 0.39, -0.02], [-0.25, 0.37, 0.06]], 0.014, mAccent, 24, 6);
    H.tube(torso, [[0.17, 0.36, -0.13], [0.22, 0.39, -0.02], [0.25, 0.37, 0.06]], 0.014, mAccent, 24, 6);

    // ---------- head ----------
    var headG = H.group(torso, [0, 0.49, 0.01], 'head');
    rig.headG = headG;
    H.cyl(headG, 0.07, 0.078, 0.075, mJoint, [0, 0.015, 0], null, 24);
    H.torus(headG, 0.076, 0.011, mMetal, [0, 0.02, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 28);
    H.box(headG, 0.335, 0.25, 0.28, mArmor, [0, 0.145, 0], null, 0.1);
    H.box(headG, 0.318, 0.18, 0.04, mDark, [0, 0.135, 0.128], null, 0.045);
    H.box(headG, 0.29, 0.152, 0.03, mVisor, [0, 0.135, 0.148], null, 0.03);
    // LED plane
    var facePlane = H.add(headG, new T.PlaneGeometry(0.272, 0.136), mVisorFace, [0, 0.135, 0.166]);
    facePlane.castShadow = false; facePlane.receiveShadow = false;
    // visor brow strip + chin guard
    H.box(headG, 0.24, 0.022, 0.045, mArmorDark, [0, 0.228, 0.12], null, 0.01);
    H.box(headG, 0.055, 0.014, 0.02, mAccent, [0, 0.228, 0.145], null, 0.005);
    H.box(headG, 0.16, 0.05, 0.06, mArmorDark, [0, 0.002, 0.105], null, 0.022);
    H.box(headG, 0.075, 0.014, 0.015, mDark, [0, 0.002, 0.137], null, 0.004);
    // top rail / camera / vents
    H.tube(headG, [[-0.075, 0.275, -0.03], [-0.075, 0.295, -0.01], [0.075, 0.295, -0.01], [0.075, 0.275, -0.03]], 0.012, mMetal, 26, 7);
    H.cyl(headG, 0.024, 0.024, 0.036, mDark, [0.055, 0.272, 0.07], [0.35, 0, 0], 18);
    H.sphere(headG, 0.018, mGlowSoft, [0.055, 0.277, 0.092], [1, 1, 0.5]);
    for (var hv = 0; hv < 4; hv++) H.box(headG, 0.07, 0.01, 0.018, mDark, [-0.11, 0.24 + hv * 0.018, -0.02], null, 0.003);
    // ear sensors
    for (var es = -1; es <= 1; es += 2) {
      H.cyl(headG, 0.052, 0.052, 0.03, mMetal, [es * 0.178, 0.14, 0], [0, 0, Math.PI / 2], 26);
      H.cyl(headG, 0.036, 0.036, 0.034, mJoint, [es * 0.184, 0.14, 0], [0, 0, Math.PI / 2], 22);
      H.torus(headG, 0.029, 0.008, mGlow, [es * 0.203, 0.14, 0], [0, Math.PI / 2, 0], Math.PI * 2, 22);
      H.cyl(headG, 0.012, 0.012, 0.022, mAccent, [es * 0.206, 0.14, 0], [0, 0, Math.PI / 2], 14);
      H.sphere(headG, 0.009, mMetal, [es * 0.16, 0.245, 0.06]);
    }
    // antenna
    var antennaG = H.group(headG, [-0.125, 0.26, -0.04]);
    H.cyl(antennaG, 0.009, 0.013, 0.18, mDark, [0, 0.085, 0], [0, 0, 0.1], 14);
    H.torus(antennaG, 0.022, 0.007, mAccent, [0, 0.02, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 20);
    H.sphere(antennaG, 0.026, mGlow, [0.018, 0.185, 0], [1, 1, 1], 18);
    H.sphere(antennaG, 0.012, mMetal, [0.018, 0.185, 0]);

    // ---------- arms ----------
    function makeArm(side, name) {
      var arm = H.group(torso, [side * 0.315, 0.33, 0], name + 'Arm');
      // pauldron
      H.sphere(arm, 0.105, mArmor, [side * 0.012, 0.025, 0], [0.95, 0.82, 1.0], 24);
      H.torus(arm, 0.078, 0.011, mAccent, [side * 0.036, 0.018, 0], [0, 0, Math.PI / 2 - side * 0.18], Math.PI * 2, 28);
      H.cyl(arm, 0.038, 0.038, 0.02, mMetal, [side * 0.095, 0.035, 0], [0, 0, Math.PI / 2], 18);
      H.sphere(arm, 0.072, mJoint, [0, 0, 0], [0.95, 0.95, 0.95], 20);
      // upper arm
      H.capsule(arm, 0.045, 0.19, mJoint, [0, -0.17, 0], null, [1, 1, 1], 16);
      H.box(arm, 0.115, 0.2, 0.13, mArmor, [side * 0.02, -0.16, 0.022], null, 0.04);
      H.box(arm, 0.02, 0.13, 0.09, mAccent, [side * 0.078, -0.16, 0.02], null, 0.008);
      H.cyl(arm, 0.018, 0.018, 0.17, mMetal, [side * -0.045, -0.17, -0.04], [0, 0, 0.08 * side], 12);
      H.torus(arm, 0.022, 0.005, mDark, [side * -0.045, -0.1, -0.04], [Math.PI / 2, 0, 0], Math.PI * 2, 14);
      H.sphere(arm, 0.009, mMetal, [side * 0.05, -0.075, 0.086]);
      H.sphere(arm, 0.009, mMetal, [side * 0.05, -0.24, 0.086]);

      var elbow = H.group(arm, [0, -0.3, 0], name + 'Elbow');
      H.cyl(elbow, 0.062, 0.062, 0.135, mJoint, [0, 0, 0], [0, 0, Math.PI / 2], 24);
      H.cyl(elbow, 0.036, 0.036, 0.148, mMetal, [0, 0, 0], [0, 0, Math.PI / 2], 20);
      H.torus(elbow, 0.052, 0.008, mAccent, [side * 0.064, 0, 0], [0, Math.PI / 2, 0], Math.PI * 2, 24);
      // forearm
      H.capsule(elbow, 0.038, 0.16, mJoint, [0, -0.15, 0], null, [1, 1, 1], 14);
      H.box(elbow, 0.125, 0.225, 0.14, mArmor, [side * 0.012, -0.145, 0.012], null, 0.045);
      H.box(elbow, 0.055, 0.11, 0.02, mArmorDark, [side * 0.012, -0.15, 0.088], null, 0.012);
      H.box(elbow, 0.032, 0.012, 0.016, mGlow, [side * 0.012, -0.12, 0.101], null, 0.004);
      H.cyl(elbow, 0.016, 0.016, 0.16, mMetal, [side * -0.052, -0.15, -0.035], [0, 0, 0.08 * side], 12);
      H.sphere(elbow, 0.009, mMetal, [side * 0.045, -0.06, 0.082]);
      H.sphere(elbow, 0.009, mMetal, [side * 0.045, -0.23, 0.082]);
      // hand
      var wrist = H.group(elbow, [0, -0.285, 0], name + 'Wrist');
      H.torus(wrist, 0.049, 0.012, mJoint, [0, 0, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 24);
      H.box(wrist, 0.075, 0.07, 0.065, mArmorDark, [0, -0.045, 0], null, 0.022);
      var fingers = H.group(wrist, [0, -0.075, 0.004], name + 'Fingers');
      H.capsule(fingers, 0.016, 0.04, mMetal, [-0.024, -0.032, 0.015], [0.15, 0, 0], [1, 1, 1], 10);
      H.capsule(fingers, 0.016, 0.04, mMetal, [0.024, -0.032, 0.015], [0.15, 0, 0], [1, 1, 1], 10);
      H.capsule(fingers, 0.013, 0.032, mMetal, [0, -0.035, 0.032], [0.35, 0, 0], [1, 1, 1], 10);
      H.capsule(fingers, 0.017, 0.032, mAccent, [side * -0.052, -0.025, 0.006], [0.2, 0, -side * 0.7], [1, 1, 1], 10);
      return { arm: arm, elbow: elbow, wrist: wrist, fingers: fingers };
    }
    var armL = makeArm(1, 'left');
    var armR = makeArm(-1, 'right');
    rig.armL = armL.arm; rig.elbowL = armL.elbow; rig.wristL = armL.wrist; rig.fingersL = armL.fingers;
    rig.armR = armR.arm; rig.elbowR = armR.elbow; rig.wristR = armR.wrist; rig.fingersR = armR.fingers;

    // ---------- legs ----------
    function makeLeg(side, name) {
      var leg = H.group(pelvis, [side * 0.14, -0.015, 0], name + 'Leg');
      H.sphere(leg, 0.08, mJoint, [0, 0, 0], [0.95, 0.95, 0.95], 20);
      H.capsule(leg, 0.042, 0.19, mJoint, [0, -0.16, 0], null, [1, 1, 1], 14);
      H.box(leg, 0.145, 0.26, 0.17, mArmor, [side * 0.012, -0.17, 0.012], null, 0.055);
      H.box(leg, 0.03, 0.16, 0.125, mAccent, [side * 0.086, -0.16, 0.01], null, 0.01);
      H.box(leg, 0.1, 0.055, 0.02, mArmorDark, [side * 0.012, -0.1, 0.095], null, 0.012);
      H.sphere(leg, 0.01, mMetal, [side * 0.05, -0.055, 0.098]);
      H.sphere(leg, 0.01, mMetal, [side * 0.05, -0.28, 0.098]);
      H.cyl(leg, 0.014, 0.014, 0.17, mMetal, [side * -0.08, -0.17, -0.02], [0, 0, 0.06 * side], 10);

      var knee = H.group(leg, [0, -0.32, 0], name + 'Knee');
      H.cyl(knee, 0.064, 0.064, 0.155, mJoint, [0, 0, 0], [0, 0, Math.PI / 2], 26);
      H.cyl(knee, 0.036, 0.036, 0.17, mMetal, [0, 0, 0], [0, 0, Math.PI / 2], 20);
      H.sphere(knee, 0.072, mArmor, [0, -0.005, 0.042], [1.0, 0.95, 0.74], 22);
      H.torus(knee, 0.05, 0.009, mAccent, [side * 0.083, 0, 0], [0, Math.PI / 2, 0], Math.PI * 2, 24);
      H.torus(knee, 0.034, 0.012, mGlow, [side * 0.083, 0, 0], [0, Math.PI / 2, 0], Math.PI * 2, 22);
      H.sphere(knee, 0.011, mMetal, [0, 0.03, 0.095]);
      H.sphere(knee, 0.011, mMetal, [0, -0.04, 0.095]);

      // shin
      H.capsule(knee, 0.04, 0.2, mJoint, [0, -0.18, 0], null, [1, 1, 1], 14);
      H.box(knee, 0.135, 0.27, 0.155, mArmor, [side * 0.006, -0.18, 0.015], null, 0.05);
      H.box(knee, 0.1, 0.14, 0.025, mArmorDark, [side * 0.006, -0.16, 0.092], null, 0.015);
      H.box(knee, 0.042, 0.014, 0.02, mGlow, [side * 0.006, -0.105, 0.108], null, 0.004);
      H.cyl(knee, 0.015, 0.015, 0.18, mMetal, [0, -0.18, -0.08], [0, 0, 0], 12);
      H.torus(knee, 0.02, 0.006, mAccent, [0, -0.11, -0.08], [Math.PI / 2, 0, 0], Math.PI * 2, 16);
      H.torus(knee, 0.02, 0.006, mAccent, [0, -0.26, -0.08], [Math.PI / 2, 0, 0], Math.PI * 2, 16);
      H.sphere(knee, 0.009, mMetal, [side * 0.05, -0.06, 0.095]);
      H.sphere(knee, 0.009, mMetal, [side * 0.05, -0.29, 0.095]);

      var ankle = H.group(knee, [0, -0.37, 0], name + 'Ankle');
      H.sphere(ankle, 0.062, mJoint, [0, 0, 0], [0.95, 0.95, 0.95], 18);
      H.cyl(ankle, 0.035, 0.035, 0.15, mMetal, [0, 0, 0], [0, 0, Math.PI / 2], 20);
      // foot
      H.box(ankle, 0.165, 0.088, 0.27, mArmor, [0, -0.035, 0.055], null, 0.04);
      H.box(ankle, 0.175, 0.034, 0.29, mRubber, [0, -0.088, 0.055], null, 0.014);
      H.box(ankle, 0.1, 0.03, 0.08, mAccent, [0, -0.025, 0.185], [0.12, 0, 0], 0.012);
      H.sphere(ankle, 0.06, mArmorDark, [0, -0.03, 0.155], [1.0, 0.68, 0.95], 20);
      H.box(ankle, 0.11, 0.05, 0.025, mArmorDark, [0, -0.02, -0.072], null, 0.014);
      H.sphere(ankle, 0.009, mGlow, [0, -0.045, -0.088]);

      // heel wheel
      var wheel = H.group(ankle, [0, -0.035, -0.11], name + 'Wheel');
      H.cyl(wheel, 0.068, 0.068, 0.055, mRubber, [0, 0, 0], [0, 0, Math.PI / 2], 26);
      H.cyl(wheel, 0.04, 0.04, 0.06, mMetal, [0, 0, 0], [0, 0, Math.PI / 2], 20);
      H.cyl(wheel, 0.02, 0.02, 0.064, mAccent, [0, 0, 0], [0, 0, Math.PI / 2], 16);
      for (var ts = 0; ts < 8; ts++) {
        var ta = ts / 8 * Math.PI * 2;
        H.box(wheel, 0.058, 0.022, 0.032, mRubber, [0, Math.cos(ta) * 0.068, Math.sin(ta) * 0.068], [ta, 0, 0], 0.006);
      }
      for (var spk = 0; spk < 3; spk++) {
        var spa = spk / 3 * Math.PI;
        H.box(wheel, 0.062, 0.012, 0.13, mMetal, [0, 0, 0], [spa, 0, 0], 0.004);
      }
      return { leg: leg, knee: knee, ankle: ankle, wheel: wheel };
    }
    var legL = makeLeg(1, 'left');
    var legR = makeLeg(-1, 'right');
    rig.legL = legL.leg; rig.kneeL = legL.knee; rig.ankleL = legL.ankle; rig.wheelL = legL.wheel;
    rig.legR = legR.leg; rig.kneeR = legR.knee; rig.ankleR = legR.ankle; rig.wheelR = legR.wheel;

    H.applyShadows(root);

    function dr(o, x, y, z, k, dt) {
      o.rotation.x = damp(o.rotation.x, x, k || 12, dt);
      o.rotation.y = damp(o.rotation.y, y, k || 12, dt);
      o.rotation.z = damp(o.rotation.z, z, k || 12, dt);
    }

    var wheelAngle = 0;
    function tick(dt, time, st) {
      var act = st.action || 'idle';
      var at = st.actionTime || 0;
      var dur = ACTION_DURATION[act] || 2.4;
      var u = clamp(at / dur, 0, 1);
      var breath = Math.sin(time * 1.55);

      var tr = {
        pelvisY: 0.82, pelvisRX: 0, pelvisRY: 0, pelvisRZ: 0,
        torsoX: 0, torsoY: 0, torsoZ: 0,
        headX: 0, headY: 0, headZ: 0,
        armLX: 0, armLZ: 0.08, armLY: 0, elbowLX: -0.08, elbowLZ: 0, wristLZ: 0,
        armRX: 0, armRZ: -0.08, armRY: 0, elbowRX: -0.08, elbowRZ: 0, wristRZ: 0,
        legLX: 0, legLZ: 0.025, kneeLX: 0, ankleLX: 0,
        legRX: 0, legRZ: -0.025, kneeRX: 0, ankleRX: 0,
        visor: 'neutral', mouth: 0, look: 0, blink: true,
        glow: 0.95, antenna: 0.8, wheelSpeed: 0
      };
      var em = st.emotion || 'neutral';
      if (em === 'happy') { tr.visor = 'happy'; tr.glow = 1.15; }
      else if (em === 'sad') { tr.visor = 'sad'; tr.glow = 0.5; }
      else if (em === 'angry') { tr.visor = 'angry'; tr.glow = 1.2; tr.antenna = 1.2; }
      else if (em === 'surprised') { tr.visor = 'surprised'; tr.glow = 1.2; }
      else if (em === 'think') { tr.visor = 'think'; }
      else if (em === 'sleep') { tr.visor = 'sleep'; tr.glow = 0.3; }

      // idle overlay
      tr.pelvisY += breath * 0.007;
      tr.torsoX += breath * 0.014;
      tr.torsoY += Math.sin(time * 0.42) * 0.09;
      tr.headY += Math.sin(time * 0.52) * 0.3 + Math.sin(time * 0.23) * 0.12;
      tr.headX += breath * 0.014;
      tr.headZ += Math.sin(time * 0.7) * 0.045;
      tr.armLZ += Math.sin(time * 1.1) * 0.04;
      tr.armRZ -= Math.sin(time * 1.1 + 0.6) * 0.04;
      tr.glow += 0.16 * Math.sin(time * 2.1);
      tr.antenna += 0.3 * Math.max(0, Math.sin(time * 1.7)) * Math.max(0, Math.sin(time * 0.31));

      if (act === 'walk') {
        var ph = at * 7.1;
        var sw = Math.sin(ph);
        tr.legLX = -sw * 0.5; tr.legRX = sw * 0.5;
        tr.kneeLX = Math.max(0, Math.sin(ph + 0.55)) * 0.72;
        tr.kneeRX = Math.max(0, -Math.sin(ph + 0.55)) * 0.72;
        tr.ankleLX = sw * 0.12; tr.ankleRX = -sw * 0.12;
        tr.armLX = sw * 0.42; tr.armRX = -sw * 0.42;
        tr.elbowLX = -0.28 - Math.max(0, -sw) * 0.2; tr.elbowRX = -0.28 - Math.max(0, sw) * 0.2;
        tr.pelvisY = 0.82 + Math.abs(Math.cos(ph)) * 0.02;
        tr.torsoX = 0.06; tr.torsoY = -sw * 0.08; tr.torsoZ = sw * 0.02;
        tr.headY += sw * 0.04; tr.headX = -0.04;
        tr.wheelSpeed = 4.5;
      } else if (act === 'run') {
        var rp = at * 10.4;
        var rs = Math.sin(rp);
        tr.legLX = -rs * 0.84; tr.legRX = rs * 0.84;
        tr.kneeLX = 0.18 + Math.max(0, Math.sin(rp + 0.5)) * 1.0;
        tr.kneeRX = 0.18 + Math.max(0, -Math.sin(rp + 0.5)) * 1.0;
        tr.ankleLX = rs * 0.16; tr.ankleRX = -rs * 0.16;
        tr.armLX = rs * 0.8 - 0.1; tr.armRX = -rs * 0.8 - 0.1;
        tr.elbowLX = -1.0; tr.elbowRX = -1.0;
        tr.pelvisY = 0.82 + Math.abs(Math.cos(rp)) * 0.036;
        tr.torsoX = 0.18; tr.torsoY = -rs * 0.1; tr.headX = -0.13;
        tr.glow = 1.15; tr.wheelSpeed = 9;
      } else if (act === 'sit') {
        tr.pelvisY = 0.52 + breath * 0.003;
        tr.legLX = -1.34; tr.legRX = -1.34; tr.legLZ = 0.13; tr.legRZ = -0.13;
        tr.kneeLX = 1.44; tr.kneeRX = 1.44; tr.ankleLX = 0.08; tr.ankleRX = 0.08;
        tr.torsoX = 0.06; tr.armLX = -0.32; tr.armRX = -0.32; tr.armLZ = 0.16; tr.armRZ = -0.16;
        tr.elbowLX = -0.72; tr.elbowRX = -0.72; tr.headX = 0.02;
        tr.glow = 0.75;
      } else if (act === 'wave') {
        var wv = Math.sin(at * 10.5);
        tr.armLZ = 2.08 + 0.26 * wv; tr.armLX = -0.2;
        tr.elbowLZ = 0.38 + 0.35 * Math.sin(at * 10.5 + 0.8);
        tr.wristLZ = 0.2 * Math.sin(at * 10.5 + 1.3);
        tr.headZ = 0.09; tr.headY = -0.08; tr.headX = -0.04;
        tr.torsoZ = -0.03; tr.visor = 'happy'; tr.glow = 1.05; tr.blink = false;
      } else if (act === 'bow') {
        var bb = pulse(u);
        tr.torsoX = 0.62 * bb; tr.headX = 0.22 * bb; tr.pelvisY = 0.82 - 0.03 * bb;
        tr.armLX = 0.2 * bb; tr.armRX = 0.2 * bb; tr.elbowLX = -0.1; tr.elbowRX = -0.1;
        tr.glow = 0.85;
      } else if (act === 'clap') {
        var cl = Math.abs(Math.sin(at * 8.5));
        tr.armLX = -1.04; tr.armRX = -1.04;
        tr.armLZ = -0.35 - 0.1 * cl; tr.armRZ = 0.35 + 0.1 * cl;
        tr.elbowLX = -0.95; tr.elbowRX = -0.95;
        tr.torsoX = -0.04; tr.headX = 0.04; tr.visor = 'happy'; tr.glow = 1.1 + 0.15 * cl; tr.blink = false;
      } else if (act === 'talk') {
        tr.headX = 0.04 + Math.sin(at * 6.5) * 0.045; tr.headY += Math.sin(at * 2.2) * 0.12; tr.headZ += Math.sin(at * 3.8) * 0.04;
        tr.armLX = -0.5 - 0.1 * Math.sin(at * 7); tr.armLZ = 0.32 + 0.08 * Math.sin(at * 6);
        tr.elbowLX = -1.08; tr.wristLZ = 0.25 * Math.sin(at * 7);
        tr.mouth = 0.16 + 0.62 * Math.abs(Math.sin(at * 12.5));
        tr.glow = 1.0 + 0.16 * Math.abs(Math.sin(at * 12.5)); tr.blink = false;
      } else if (act === 'listen') {
        tr.headZ = 0.18; tr.headX = 0.0; tr.headY += 0.15;
        tr.armRZ = 1.68; tr.armRX = -0.35; tr.elbowRZ = -0.9; tr.elbowRX = -0.25;
        tr.torsoZ = -0.025; tr.glow = 0.95; tr.antenna = 1.2; tr.look = 0.4;
      } else if (act === 'think') {
        tr.headZ = 0.13; tr.headX = 0.06; tr.headY += -0.12 + Math.sin(time * 0.7) * 0.05;
        tr.armLX = -1.18; tr.armLZ = -0.42; tr.elbowLX = -1.92; tr.elbowLZ = 0.1;
        tr.visor = 'think'; tr.blink = false; tr.glow = 0.9; tr.look = -0.2;
      } else if (act === 'sleep') {
        tr.pelvisY = 0.80; tr.torsoX = 0.15; tr.headX = 0.36; tr.headZ = 0.1;
        tr.kneeLX = 0.16; tr.kneeRX = 0.16; tr.legLX = -0.1; tr.legRX = -0.1;
        tr.armLZ = 0.02; tr.armRZ = -0.02; tr.elbowLX = -0.12; tr.elbowRX = -0.12;
        tr.visor = 'sleep'; tr.blink = false; tr.glow = 0.32; tr.antenna = 0.22;
      } else if (act === 'dance') {
        var d = at * 6.5;
        var ds = Math.sin(d);
        tr.pelvisY = 0.82 + Math.abs(Math.sin(d)) * 0.05 - 0.02;
        tr.torsoZ = ds * 0.12; tr.torsoY = Math.sin(d * 0.5) * 0.12; tr.headZ = 0.1 * ds;
        tr.armLZ = 1.2 + 0.7 * Math.sin(d); tr.armLX = -0.3 * ds; tr.elbowLX = -0.95;
        tr.armRZ = -1.2 - 0.7 * Math.sin(d); tr.armRX = 0.3 * ds; tr.elbowRX = -0.95;
        tr.legLX = -0.32 * Math.max(0, ds); tr.kneeLX = 0.62 * Math.max(0, ds);
        tr.legRX = -0.32 * Math.max(0, -ds); tr.kneeRX = 0.62 * Math.max(0, -ds);
        tr.visor = 'happy'; tr.blink = false; tr.glow = 1.15;
      } else if (act === 'use') {
        tr.torsoX = 0.08; tr.headX = 0.15;
        tr.armRX = -1.18; tr.armRZ = 0.08; tr.elbowRX = -0.32; tr.wristRX = 0.18 * Math.sin(at * 7);
        tr.armLX = -0.82; tr.armLZ = -0.25; tr.elbowLX = -1.1; tr.wristLZ = 0.2 * Math.sin(at * 7 + 1);
        tr.glow = 1.08 + 0.1 * Math.sin(at * 7); tr.look = 0.3;
      } else if (act === 'pickUp') {
        var pb = pulse(u);
        tr.pelvisY = 0.82 - 0.17 * pb;
        tr.legLX = -0.82 * pb; tr.legRX = -0.82 * pb;
        tr.kneeLX = 1.35 * pb; tr.kneeRX = 1.35 * pb;
        tr.ankleLX = -0.5 * pb; tr.ankleRX = -0.5 * pb;
        tr.torsoX = 0.5 * pb; tr.headX = 0.14 * pb;
        tr.armRX = -0.8 * pb; tr.armLX = -0.8 * pb; tr.armRZ = 0.12 * pb; tr.armLZ = -0.12 * pb;
        tr.elbowRX = -0.32 * pb; tr.elbowLX = -0.32 * pb;
        tr.look = 0.2 * pb;
      } else if (act === 'ride') {
        tr.pelvisY = 0.72 + Math.sin(at * 5.2) * 0.02;
        tr.legLX = -0.66; tr.legRX = -0.66; tr.legLZ = 0.24; tr.legRZ = -0.24;
        tr.kneeLX = 1.12; tr.kneeRX = 1.12; tr.ankleLX = -0.1; tr.ankleRX = -0.1;
        tr.torsoX = 0.15; tr.headX = -0.07;
        tr.armLX = -0.95; tr.armRX = -0.95; tr.armLZ = -0.16; tr.armRZ = 0.16;
        tr.elbowLX = -0.6; tr.elbowRX = -0.6; tr.visor = 'happy'; tr.blink = false;
        tr.wheelSpeed = 6; tr.glow = 1.05;
      } else if (act === 'happy') {
        var hp = clamp(at / dur, 0, 1);
        var hop = Math.max(0, Math.sin(hp * Math.PI * 3)) * 0.085 * (1 - hp * 0.35);
        tr.pelvisY = 0.82 + hop;
        tr.armLZ = 2.0 + 0.25 * Math.sin(at * 9); tr.armRZ = -2.0 - 0.25 * Math.sin(at * 9);
        tr.armLX = -0.2; tr.armRX = -0.2; tr.elbowLX = -0.35; tr.elbowRX = -0.35;
        tr.headZ = 0.08 * Math.sin(at * 8.5); tr.headX = -0.05;
        tr.kneeLX = Math.max(0, -Math.cos(hp * Math.PI * 3)) * 0.22; tr.kneeRX = tr.kneeLX;
        tr.visor = 'happy'; tr.blink = false; tr.glow = 1.25 + 0.15 * Math.sin(at * 9);
      } else if (act === 'sad') {
        tr.torsoX = 0.16; tr.headX = 0.25; tr.headZ = 0.05;
        tr.armLZ = 0.025; tr.armRZ = -0.025; tr.elbowLX = -0.05; tr.elbowRX = -0.05;
        tr.kneeLX = 0.14; tr.kneeRX = 0.14; tr.legLX = -0.08; tr.legRX = -0.08;
        tr.visor = 'sad'; tr.blink = false; tr.glow = 0.42; tr.antenna = 0.3;
      } else if (act === 'angry') {
        tr.torsoX = 0.08; tr.headX = 0.1;
        tr.armLX = -0.2; tr.armRX = -0.2; tr.armLZ = 0.22; tr.armRZ = -0.22;
        tr.elbowLX = -0.95; tr.elbowRX = -0.95;
        tr.headZ += Math.sin(at * 28) * 0.01; tr.torsoZ += Math.sin(at * 28) * 0.008;
        tr.visor = 'angry'; tr.blink = false; tr.glow = 1.2 + 0.22 * Math.abs(Math.sin(at * 22)); tr.antenna = 1.2;
      } else if (act === 'surprised') {
        var sb = pulse(u);
        tr.pelvisY = 0.82 + 0.08 * sb; tr.torsoX = -0.1 * sb; tr.headX = -0.13 * sb;
        tr.armLZ = 0.55 + 0.5 * sb; tr.armRZ = -0.55 - 0.5 * sb;
        tr.armLX = -0.22 * sb; tr.armRX = -0.22 * sb; tr.elbowLX = -0.45 * sb; tr.elbowRX = -0.45 * sb;
        tr.kneeLX = 0.15 * sb; tr.kneeRX = 0.15 * sb;
        tr.visor = 'surprised'; tr.blink = false; tr.glow = 1.3 + 0.3 * sb; tr.antenna = 1.3;
      } else if (act === 'click') {
        var ce = pulse(clamp(at / 0.9, 0, 1));
        tr.pelvisY = 0.82 + 0.05 * pulse(clamp(at / 0.55, 0, 1));
        tr.headZ = 0.12 * Math.sin(at * 4.2) * (1 - u * 0.35);
        tr.headY += 0.1 * ce;
        tr.armLZ = 0.25 + 0.55 * ce; tr.elbowLX = -0.55 * ce;
        tr.armRZ = -0.2 - 0.25 * ce;
        tr.visor = 'happy'; tr.glow = 1.05 + 0.25 * ce; tr.look = 0.3 * ce;
        tr.blink = false;
      } else if (act === 'scan') {
        var sp = at * 3.1;
        tr.headY += Math.sin(sp) * 0.62; tr.torsoY = Math.sin(sp) * 0.2; tr.headX = 0.02;
        tr.armLX = -1.32; tr.armLZ = 0.15; tr.elbowLX = -0.12; tr.armRX = 0.02;
        tr.visor = 'neutral'; tr.blink = false; tr.look = Math.sin(sp) * 0.8;
        tr.glow = 1.05; tr.antenna = 1.25;
      } else if (act === 'charge') {
        var cu = clamp(u, 0, 1);
        tr.pelvisY = 0.82 - 0.1 * cu + Math.sin(at * 42) * 0.006 * cu;
        tr.legLX = -0.45 * cu; tr.legRX = -0.45 * cu; tr.kneeLX = 0.9 * cu; tr.kneeRX = 0.9 * cu;
        tr.ankleLX = -0.35 * cu; tr.ankleRX = -0.35 * cu;
        tr.torsoX = 0.2 * cu; tr.headX = 0.14 * cu;
        tr.armLX = -0.55 * cu; tr.armRX = -0.55 * cu; tr.armLZ = 0.45 * cu; tr.armRZ = -0.45 * cu;
        tr.elbowLX = -0.85 * cu; tr.elbowRX = -0.85 * cu;
        tr.glow = 0.95 + 2.1 * cu * cu; tr.antenna = 0.7 + 1.0 * cu;
        tr.visor = cu > 0.55 ? 'angry' : 'neutral'; tr.blink = false;
      } else if (act === 'armExtend') {
        tr.armRX = -1.42; tr.armRZ = 0.12; tr.elbowRX = -0.05; tr.armRY = 0.0;
        tr.armLX = 0.25; tr.armLZ = 0.25; tr.elbowLX = -0.3;
        tr.torsoY = 0.18; tr.headY = 0.14; tr.torsoX = 0.05;
        tr.glow = 1.05; tr.look = 0.5;
      } else if (act === 'roll') {
        tr.pelvisY = 0.63 + Math.sin(at * 16) * 0.012;
        tr.torsoX = 0.44; tr.headX = 0.22;
        tr.legLX = -1.0; tr.legRX = -1.0; tr.legLZ = 0.16; tr.legRZ = -0.16;
        tr.kneeLX = 1.9; tr.kneeRX = 1.9; tr.ankleLX = -0.8; tr.ankleRX = -0.8;
        tr.armLX = -0.75; tr.armRX = -0.75; tr.armLZ = -0.25; tr.armRZ = 0.25;
        tr.elbowLX = -1.4; tr.elbowRX = -1.4;
        tr.visor = 'happy'; tr.blink = false; tr.glow = 1.15; tr.wheelSpeed = 16;
      }

      // blink
      var bt = fract(time * 0.36 + 0.22);
      var blink = bt > 0.946 ? clamp(Math.abs((bt - 0.975) / 0.029), 0.04, 1) : 1;
      if (tr.blink) drawVisor(tr.visor, blink, tr.mouth, tr.look, act === 'scan' ? (time * 0.9) : null);
      else drawVisor(tr.visor, 1, tr.mouth, tr.look, act === 'scan' ? (time * 0.9) : null);

      // apply transforms
      pelvis.position.y = damp(pelvis.position.y, tr.pelvisY, 14, dt);
      dr(pelvis, tr.pelvisRX, tr.pelvisRY, tr.pelvisRZ, 12, dt);
      dr(torso, tr.torsoX, tr.torsoY, tr.torsoZ, 12, dt);
      dr(headG, tr.headX, tr.headY, tr.headZ, 12, dt);
      dr(rig.armL, tr.armLX, tr.armLY, tr.armLZ, 12, dt);
      dr(rig.armR, tr.armRX, tr.armRY, tr.armRZ, 12, dt);
      dr(rig.elbowL, tr.elbowLX, 0, tr.elbowLZ, 13, dt);
      dr(rig.elbowR, tr.elbowRX, 0, tr.elbowRZ, 13, dt);
      dr(rig.wristL, 0, 0, tr.wristLZ, 13, dt);
      dr(rig.wristR, 0, 0, tr.wristRZ, 13, dt);
      dr(rig.legL, tr.legLX, 0, tr.legLZ, 13, dt);
      dr(rig.legR, tr.legRX, 0, tr.legRZ, 13, dt);
      dr(rig.kneeL, tr.kneeLX, 0, 0, 13, dt);
      dr(rig.kneeR, tr.kneeRX, 0, 0, 13, dt);
      dr(rig.ankleL, tr.ankleLX, 0, 0, 13, dt);
      dr(rig.ankleR, tr.ankleRX, 0, 0, 13, dt);

      // wheels
      wheelAngle += dt * tr.wheelSpeed;
      rig.wheelL.rotation.x = wheelAngle;
      rig.wheelR.rotation.x = wheelAngle;

      // glow
      var g = clamp(tr.glow, 0.2, 3.0);
      mGlowCore.emissiveIntensity = damp(mGlowCore.emissiveIntensity, 1.65 * g, 8, dt);
      mGlow.emissiveIntensity = damp(mGlow.emissiveIntensity, 1.25 * g, 8, dt);
      mGlowSoft.emissiveIntensity = damp(mGlowSoft.emissiveIntensity, 0.8 * g, 8, dt);
      var ant = clamp(tr.antenna, 0.2, 2.0);
      antennaG.children[2].scale.setScalar(0.85 + 0.25 * ant);
    }

    return {
      root: root, rig: rig, tick: tick, H: H,
      actions: ARCHETYPES.mech.actions,
      bubbleOffset: new T.Vector3(0, 1.98, 0),
      applyPalette: function (p) { visorSig = ''; return H.applyPalette(p); },
      dispose: H.dispose
    };
  }


/* ===== 55_qwen.js ===== */

  /* =====================================================================
   * 千问大小姐 · DAXIAOJIE (Q-05) — fan-made procedural 3D tribute
   * Based on the community design "千问大小姐 / 千问娘" (original full-body
   * illustration by ZipZipPipe, CC BY-NC-SA 4.0). This is an unofficial
   * fan interpretation built entirely from code for SpaceActors.
   * ===================================================================== */
  function buildQwen(H, spec) {
    var T = H.THREE;
    var root = new T.Group();
    root.name = 'qwen';
    var body = H.group(root, [0, 0, 0], 'qwenBody');
    var rig = { root: root, body: body };
    var tassels = [];
    var AN = Math.PI * 2;

    // ---------------------------------------------------------------- materials
    var mSkin = H.mat('skin', { physical: true, roughness: 0.72, clearcoat: 0.02, clearcoatRoughness: 0.6, emissive: 0x2a1512, emissiveIntensity: 0.28 });
    var mWhite = H.mat('primary', { physical: true, roughness: 0.58, clearcoat: 0.16, clearcoatRoughness: 0.48 });
    var mWhiteSoft = H.fixed(0xfaf8ff, { roughness: 0.82, metalness: 0.0 });
    var mPorcelain = H.mat('porcelain', { physical: true, roughness: 0.42, clearcoat: 0.48, clearcoatRoughness: 0.28 });
    var mBlue = H.mat('accent', { physical: true, roughness: 0.5, clearcoat: 0.22 });
    var mSash = H.mat('secondary', { physical: true, roughness: 0.46, clearcoat: 0.22 });
    var mGold = H.mat('metal', { roughness: 0.23, metalness: 0.94 });
    var mRobe = H.mat('robe', { roughness: 0.84, metalness: 0.0, side: T.DoubleSide });
    var mRobeLight = H.mat('ribbon', { physical: true, roughness: 0.48, clearcoat: 0.24, clearcoatRoughness: 0.35, side: T.DoubleSide });
    var mRibbon = mRobeLight;
    var mHair = H.mat('hair', { physical: true, roughness: 0.36, clearcoat: 0.45, clearcoatRoughness: 0.24, side: T.DoubleSide });
    var mHairLight = H.mat('hairLight', { physical: true, roughness: 0.32, clearcoat: 0.52, clearcoatRoughness: 0.2, side: T.DoubleSide });
    var mHairDeep = H.mat('hairDeep', { physical: true, roughness: 0.42, clearcoat: 0.32, clearcoatRoughness: 0.3 });
    var mShoe = H.mat('shoe', { physical: true, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.18 });
    var mSock = H.mat('sock', { roughness: 0.82, side: T.DoubleSide });
    var mDarkWood = H.fixed(0x332d4d, { roughness: 0.42, metalness: 0.15 });
    var mTasselBlue = H.fixed(0x5266cf, { roughness: 0.5 });
    var mTasselPale = H.fixed(0xa8b9f5, { roughness: 0.55 });
    var mTasselDeep = H.fixed(0x2d3a91, { roughness: 0.5 });
    var mEyeLine = H.fixed(0x2a2360, { roughness: 0.45 });

    // ---------------------------------------------------------------- canvas textures
    function canvasTex(w, h, draw) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      var ctx = c.getContext('2d');
      draw(ctx, w, h);
      var tex = new T.CanvasTexture(c);
      if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 4;
      H.textures.push(tex);
      return tex;
    }

    // Official Qwen glyph (Simple Icons, CC0) as a Path2D, drawn on badge discs.
    var QWEN_PATH = 'M19.92 2.826h-5.906c0-.251-.065-.503-.195-.727l-.791-1.37A1.454 1.454 0 0 0 11.768 0h-1.58a1.454 1.454 0 0 0-1.26.727L6.506 4.92a1.454 1.454 0 0 0 0 1.455l.791 1.37a1.454 1.454 0 0 0 1.26.727h11.361a1.454 1.454 0 0 0 1.26-.727l.791-1.37a1.454 1.454 0 0 0 0-1.455l-.791-1.37a1.454 1.454 0 0 0-1.26-.727ZM.398 9.906l2.952 5.115a1.454 1.454 0 0 0-.533.533l-.791 1.37a1.454 1.454 0 0 0 0 1.455l.791 1.37a1.454 1.454 0 0 0 1.26.727h4.84a1.454 1.454 0 0 0 1.26-.727l.791-1.37a1.454 1.454 0 0 0 0-1.455L5.287 7.085a1.454 1.454 0 0 0-1.26-.727h-1.58a1.454 1.454 0 0 0-1.26.727l-.791 1.37a1.454 1.454 0 0 0 0 1.455Zm15.894 13.368 2.952-5.115c.218.126.467.195.727.195h1.58a1.454 1.454 0 0 0 1.26-.727l.791-1.37a1.454 1.454 0 0 0 0-1.455L21.18 10.61a1.454 1.454 0 0 0-1.26-.727h-1.58a1.454 1.454 0 0 0-1.26.727l-5.681 9.839a1.454 1.454 0 0 0 0 1.455l.791 1.37a1.454 1.454 0 0 0 1.26.726h1.58a1.454 1.454 0 0 0 1.26-.726Z';
    function drawQwenMark(ctx, cx, cy, size, color) {
      try {
        var path = new Path2D(QWEN_PATH);
        var s = size / 24;
        ctx.save();
        ctx.translate(cx - size / 2, cy - size / 2);
        ctx.scale(s, s);
        ctx.fillStyle = color || '#ffffff';
        ctx.fill(path);
        ctx.restore();
      } catch (e) {
        ctx.save();
        ctx.fillStyle = color || '#ffffff';
        ctx.beginPath();
        ctx.arc(cx, cy, size * 0.36, 0, AN);
        ctx.fill();
        ctx.restore();
      }
    }
    function drawPlum(ctx, x, y, s, color, center) {
      ctx.save();
      ctx.translate(x, y); ctx.rotate(0.3);
      ctx.fillStyle = color;
      for (var k = 0; k < 5; k++) {
        ctx.rotate(AN / 5);
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.62, s * 0.36, s * 0.52, 0, 0, AN);
        ctx.fill();
      }
      if (center) {
        ctx.fillStyle = center;
        ctx.beginPath(); ctx.arc(0, 0, s * 0.24, 0, AN); ctx.fill();
      }
      ctx.restore();
    }
    function drawMeander(ctx, x, y, w, h, color, lineW, repeat) {
      // geometric key pattern band
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineW;
      ctx.lineJoin = 'miter';
      var step = w / repeat;
      for (var i = 0; i < repeat; i++) {
        var ox = x + i * step;
        ctx.beginPath();
        ctx.moveTo(ox, y + h);
        ctx.lineTo(ox, y);
        ctx.lineTo(ox + step * 0.82, y);
        ctx.lineTo(ox + step * 0.82, y + h * 0.72);
        ctx.lineTo(ox + step * 0.34, y + h * 0.72);
        ctx.lineTo(ox + step * 0.34, y + h * 0.34);
        ctx.lineTo(ox + step * 0.58, y + h * 0.34);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ox + step * 0.82, y + h);
        ctx.lineTo(ox + step, y + h);
        ctx.stroke();
      }
      ctx.restore();
    }
    function drawCloudCurl(ctx, x, y, s, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha == null ? 0.5 : alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.2, s * 0.12);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - s, y + s * 0.25);
      ctx.bezierCurveTo(x - s * 0.8, y - s * 0.5, x - s * 0.1, y - s * 0.45, x - s * 0.1, y + s * 0.1);
      ctx.bezierCurveTo(x - s * 0.1, y + s * 0.45, x + s * 0.38, y + s * 0.45, x + s * 0.42, y);
      ctx.bezierCurveTo(x + s * 0.72, y - s * 0.3, x + s, y + s * 0.08, x + s * 0.9, y + s * 0.4);
      ctx.stroke();
      ctx.restore();
    }

    var hatBadgeTex = canvasTex(256, 256, function (ctx) {
      var g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#3350cf'); g.addColorStop(0.55, '#2233a4'); g.addColorStop(1, '#141d70');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = 0.85; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(128, 128, 110, 0, AN); ctx.stroke();
      ctx.strokeStyle = '#e9c780'; ctx.lineWidth = 3; ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(128, 128, 100, 0, AN); ctx.stroke();
      drawQwenMark(ctx, 128, 128, 142, '#ffffff');
    });
    var pouchBadgeTex = canvasTex(256, 256, function (ctx) {
      ctx.fillStyle = '#f8f9ff'; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#3346b4'; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.arc(128, 128, 106, 0, AN); ctx.stroke();
      ctx.strokeStyle = '#d7b46c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(128, 128, 117, 0, AN); ctx.stroke();
      drawQwenMark(ctx, 128, 128, 132, '#2f43b6');
    });

    var eyeOpenTex = canvasTex(256, 256, function (ctx) {
      ctx.clearRect(0, 0, 256, 256);
      var sclera = new Path2D();
      sclera.moveTo(34, 142);
      sclera.bezierCurveTo(48, 82, 92, 48, 132, 48);
      sclera.bezierCurveTo(178, 48, 214, 82, 224, 130);
      sclera.bezierCurveTo(228, 162, 204, 196, 168, 204);
      sclera.bezierCurveTo(126, 214, 74, 200, 52, 170);
      sclera.closePath();
      ctx.fillStyle = '#fcfbff'; ctx.fill(sclera);
      ctx.save(); ctx.clip(sclera);
      var sh = ctx.createLinearGradient(0, 42, 0, 128);
      sh.addColorStop(0, 'rgba(70,58,140,0.42)'); sh.addColorStop(0.55, 'rgba(110,98,190,0.12)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sh; ctx.fillRect(0, 30, 256, 140);
      var ix = 128, iy = 132, ir = 67;
      var grad = ctx.createLinearGradient(0, iy - ir, 0, iy + ir);
      grad.addColorStop(0, '#261d6c'); grad.addColorStop(0.32, '#4336b0'); grad.addColorStop(0.62, '#6d65dd'); grad.addColorStop(0.86, '#9d96f5'); grad.addColorStop(1, '#d2ceff');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.ellipse(ix, iy, ir * 0.86, ir, 0, 0, AN); ctx.fill();
      ctx.strokeStyle = '#241c66'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.ellipse(ix, iy, ir * 0.86, ir, 0, 0, AN); ctx.stroke();
      ctx.fillStyle = 'rgba(214,219,255,0.42)';
      ctx.beginPath(); ctx.ellipse(ix, iy + 36, ir * 0.52, ir * 0.34, 0, 0, AN); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (var k = 0; k < 7; k++) {
        var a = 0.2 + k * 0.42;
        ctx.beginPath(); ctx.arc(ix + Math.cos(a) * 38, iy + 22 + Math.sin(a) * 26, 2.6, 0, AN); ctx.fill();
      }
      ctx.fillStyle = '#171043';
      ctx.beginPath(); ctx.ellipse(ix, iy + 2, ir * 0.33, ir * 0.39, 0, 0, AN); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.ellipse(ix - 12, iy - 16, 13, 10, -0.5, 0, AN); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(ix - 28, iy - 30, 18, 0, AN); ctx.fill();
      ctx.beginPath(); ctx.arc(ix + 27, iy + 27, 8, 0, AN); ctx.fill();
      ctx.beginPath(); ctx.arc(ix - 42, iy + 12, 4, 0, AN); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#251e5c'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(34, 141); ctx.bezierCurveTo(52, 82, 92, 46, 134, 46); ctx.bezierCurveTo(178, 46, 212, 78, 226, 126); ctx.stroke();
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(222, 124); ctx.quadraticCurveTo(238, 112, 247, 94); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(214, 104); ctx.quadraticCurveTo(231, 92, 238, 76); ctx.stroke();
      ctx.strokeStyle = 'rgba(58,48,126,0.55)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(64, 181); ctx.quadraticCurveTo(120, 212, 186, 190); ctx.stroke();
    });
    var eyeClosedTex = canvasTex(256, 256, function (ctx) {
      ctx.clearRect(0, 0, 256, 256);
      ctx.strokeStyle = '#2a2360'; ctx.lineCap = 'round';
      ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(38, 138); ctx.quadraticCurveTo(128, 176, 218, 134); ctx.stroke();
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(214, 136); ctx.quadraticCurveTo(238, 150, 248, 166); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(223, 126); ctx.quadraticCurveTo(244, 130, 254, 142); ctx.stroke();
      ctx.strokeStyle = 'rgba(180,170,240,0.6)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(62, 152); ctx.quadraticCurveTo(128, 180, 198, 148); ctx.stroke();
    });
    var eyeSmileTex = canvasTex(256, 256, function (ctx) {
      ctx.clearRect(0, 0, 256, 256);
      ctx.strokeStyle = '#2a2360'; ctx.lineCap = 'round';
      ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(38, 162); ctx.quadraticCurveTo(128, 92, 218, 160); ctx.stroke();
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(216, 158); ctx.quadraticCurveTo(238, 150, 250, 134); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(224, 146); ctx.quadraticCurveTo(242, 136, 250, 120); ctx.stroke();
      ctx.strokeStyle = 'rgba(190,182,240,0.75)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(64, 152); ctx.quadraticCurveTo(128, 108, 194, 148); ctx.stroke();
    });
    var blushTex = canvasTex(128, 128, function (ctx) {
      ctx.clearRect(0, 0, 128, 128);
      var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
      g.addColorStop(0, 'rgba(244,128,148,0.72)');
      g.addColorStop(0.45, 'rgba(244,138,158,0.4)');
      g.addColorStop(1, 'rgba(244,150,168,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    });
    function makeMouthTex(mode) {
      return canvasTex(128, 96, function (ctx) {
        ctx.clearRect(0, 0, 128, 96);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (mode === 'open') {
          ctx.fillStyle = '#9c4a61';
          ctx.beginPath(); ctx.moveTo(30, 38); ctx.quadraticCurveTo(64, 22, 98, 38); ctx.quadraticCurveTo(90, 82, 64, 84); ctx.quadraticCurveTo(38, 82, 30, 38); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#e58c9b';
          ctx.beginPath(); ctx.ellipse(64, 68, 20, 11, 0, 0, AN); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath(); ctx.moveTo(38, 36); ctx.quadraticCurveTo(64, 27, 90, 36); ctx.quadraticCurveTo(64, 42, 38, 36); ctx.fill();
          ctx.strokeStyle = '#a6586d'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(30, 38); ctx.quadraticCurveTo(64, 22, 98, 38); ctx.stroke();
        } else if (mode === 'o') {
          ctx.fillStyle = '#9c4a61';
          ctx.beginPath(); ctx.ellipse(64, 54, 15, 19, 0, 0, AN); ctx.fill();
          ctx.fillStyle = '#e58c9b';
          ctx.beginPath(); ctx.ellipse(64, 63, 8, 7, 0, 0, AN); ctx.fill();
        } else if (mode === 'sad') {
          ctx.strokeStyle = '#ad5d70'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(36, 62); ctx.quadraticCurveTo(64, 40, 92, 62); ctx.stroke();
        } else if (mode === 'neutral') {
          ctx.strokeStyle = '#ad5d70'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(44, 52); ctx.quadraticCurveTo(64, 58, 84, 51); ctx.stroke();
        } else {
          ctx.strokeStyle = '#ad5d70'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(34, 42); ctx.quadraticCurveTo(64, 68, 94, 40); ctx.stroke();
          ctx.fillStyle = 'rgba(226,135,150,0.7)';
          ctx.beginPath(); ctx.ellipse(64, 68, 13, 4, 0, 0, AN); ctx.fill();
        }
      });
    }
    var mouthTex = { smile: makeMouthTex('smile'), open: makeMouthTex('open'), o: makeMouthTex('o'), sad: makeMouthTex('sad'), neutral: makeMouthTex('neutral') };

    var fanTex = canvasTex(640, 640, function (ctx) {
      var cx = 320, cy = 605, R = 540;
      ctx.clearRect(0, 0, 640, 640);
      var a0 = 25 * Math.PI / 180, a1 = 155 * Math.PI / 180;
      function fanPath(r) {
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a0) * r, cy - Math.sin(a0) * r);
        for (var i = 0; i <= 40; i++) {
          var a = a0 + (a1 - a0) * i / 40;
          ctx.lineTo(cx + Math.cos(a) * r, cy - Math.sin(a) * r);
        }
        ctx.closePath();
      }
      ctx.save(); fanPath(R); ctx.clip();
      var g = ctx.createRadialGradient(cx, cy, 10, cx, cy, R);
      g.addColorStop(0, '#f0f4ff'); g.addColorStop(0.28, '#cfd9ff'); g.addColorStop(0.58, '#8b9ff0'); g.addColorStop(0.84, '#5368d0'); g.addColorStop(1, '#32439f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 640);
      // soft rays
      for (var k = 0; k < 20; k++) {
        var a = a0 + (a1 - a0) * k / 19;
        ctx.strokeStyle = k % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)';
        ctx.lineWidth = k % 2 ? 7 : 14;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R, cy - Math.sin(a) * R); ctx.stroke();
      }
      // distant mist band
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 10;
      for (var m = 0; m < 3; m++) {
        ctx.beginPath();
        for (var t = 0; t <= 24; t++) {
          var a = a0 + (a1 - a0) * t / 24;
          var r = R * (0.58 + m * 0.08) + Math.sin(t * 0.7 + m) * 9;
          var x = cx + Math.cos(a) * r, y = cy - Math.sin(a) * r;
          if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // plum blossoms
      var blooms = [[0.58, 0.20, 30], [0.88, 0.42, 22], [0.52, 0.36, 20], [0.80, 0.86, 28], [0.72, 1.0, 18], [0.55, 0.10, 20], [0.92, 0.36, 17]];
      for (var bi = 0; bi < blooms.length; bi++) {
        var br = blooms[bi][0] * R, ba = a0 + (a1 - a0) * blooms[bi][1];
        var bx = cx + Math.cos(ba) * br, by = cy - Math.sin(ba) * br;
        drawPlum(ctx, bx, by, blooms[bi][2], 'rgba(248,250,255,0.92)', 'rgba(240,210,140,0.95)');
      }
      // tiny stars
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (var si = 0; si < 16; si++) {
        var sr = R * (0.45 + (si % 5) * 0.1), sa = a0 + (a1 - a0) * ((si * 0.618 + 0.11) % 1);
        var sx = cx + Math.cos(sa) * sr, sy = cy - Math.sin(sa) * sr;
        ctx.beginPath(); ctx.arc(sx, sy, 2 + (si % 3), 0, AN); ctx.fill();
      }
      // golden arcs
      ctx.strokeStyle = 'rgba(235,208,145,0.9)'; ctx.lineWidth = 4;
      fanPath(R * 0.955); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.5;
      fanPath(R * 0.925); ctx.stroke();
      ctx.strokeStyle = 'rgba(235,208,145,0.55)'; ctx.lineWidth = 2;
      fanPath(R * 0.42); ctx.stroke();
      ctx.restore();
      // sector outline
      ctx.strokeStyle = '#e6c37a'; ctx.lineWidth = 5;
      fanPath(R * 0.99); ctx.stroke();
    });

    var skirtTex = canvasTex(1024, 1024, function (ctx) {
      var g = ctx.createLinearGradient(0, 0, 0, 1024);
      g.addColorStop(0, '#3d4dac'); g.addColorStop(0.45, '#4658bd'); g.addColorStop(0.8, '#5264c9'); g.addColorStop(1, '#5e70d2');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 1024);
      // vertical pleat shading
      for (var i = 0; i < 18; i++) {
        var x = i * 1024 / 18;
        var sg = ctx.createLinearGradient(x, 0, x + 57, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0.08)'); sg.addColorStop(0.5, 'rgba(20,25,80,0.14)'); sg.addColorStop(1, 'rgba(255,255,255,0.05)');
        ctx.fillStyle = sg; ctx.fillRect(x, 0, 58, 1024);
      }
      // pale cloud motifs in body
      for (var c = 0; c < 9; c++) {
        drawCloudCurl(ctx, 70 + c * 118 + (c % 2) * 30, 440 + (c % 3) * 90, 30, '#dfe6ff', 0.22);
      }
      // lower decorative border
      ctx.fillStyle = 'rgba(28,34,105,0.36)'; ctx.fillRect(0, 760, 1024, 264);
      ctx.fillStyle = '#cdd7ff'; ctx.globalAlpha = 0.9; ctx.fillRect(0, 792, 1024, 10); ctx.fillRect(0, 828, 1024, 5);
      ctx.globalAlpha = 1;
      drawMeander(ctx, 0, 845, 1024, 68, '#e7cd8a', 4.5, 16);
      ctx.strokeStyle = 'rgba(231,205,138,0.95)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 932); ctx.lineTo(1024, 932); ctx.stroke();
      // diamond lattice band
      ctx.strokeStyle = 'rgba(205,216,255,0.8)'; ctx.lineWidth = 3;
      for (var d = 0; d < 16; d++) {
        var ox = d * 64;
        ctx.beginPath();
        ctx.moveTo(ox + 32, 944); ctx.lineTo(ox + 58, 968); ctx.lineTo(ox + 32, 992); ctx.lineTo(ox + 6, 968); ctx.closePath();
        ctx.stroke();
      }
      ctx.fillStyle = '#edf1ff'; ctx.globalAlpha = 0.85; ctx.fillRect(0, 1002, 1024, 10);
      ctx.globalAlpha = 1;
    });

    var frontPanelTex = canvasTex(512, 1024, function (ctx) {
      var g = ctx.createLinearGradient(0, 0, 512, 0);
      g.addColorStop(0, '#e9edfb'); g.addColorStop(0.16, '#fafbff'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(0.84, '#fafbff'); g.addColorStop(1, '#e9edfb');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 1024);
      // soft fabric shading
      var sg = ctx.createLinearGradient(0, 0, 0, 1024);
      sg.addColorStop(0, 'rgba(120,135,200,0.14)'); sg.addColorStop(0.25, 'rgba(255,255,255,0)'); sg.addColorStop(0.8, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(125,140,210,0.16)');
      ctx.fillStyle = sg; ctx.fillRect(0, 0, 512, 1024);
      // side piping
      ctx.strokeStyle = '#d7b56a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(22, 1024); ctx.moveTo(482, 0); ctx.lineTo(490, 1024); ctx.stroke();
      ctx.strokeStyle = '#7184d8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(45, 0); ctx.lineTo(37, 1024); ctx.moveTo(467, 0); ctx.lineTo(475, 1024); ctx.stroke();
      // blue-white porcelain floral spray (branch + blossoms)
      ctx.strokeStyle = '#8d9ee0'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(120, 960); ctx.bezierCurveTo(170, 860, 140, 790, 230, 720); ctx.bezierCurveTo(280, 680, 300, 630, 352, 580); ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(175, 838); ctx.quadraticCurveTo(235, 830, 280, 780); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(200, 760); ctx.quadraticCurveTo(150, 715, 100, 700); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(282, 674); ctx.quadraticCurveTo(350, 690, 400, 660); ctx.stroke();
      var pts = [[175, 838, 26], [232, 790, 22], [280, 780, 28], [150, 712, 24], [100, 700, 19], [230, 720, 22], [352, 580, 20], [400, 660, 22], [300, 640, 18], [105, 900, 22]];
      for (var i = 0; i < pts.length; i++) drawPlum(ctx, pts[i][0], pts[i][1], pts[i][2], 'rgba(104,127,222,0.85)', 'rgba(245,249,255,0.95)');
      // subtle blue cloud motifs
      drawCloudCurl(ctx, 380, 880, 32, '#93a5e5', 0.35);
      drawCloudCurl(ctx, 130, 520, 26, '#93a5e5', 0.28);
      // golden center ornaments
      function diamond(x, y, s, gem) {
        ctx.save(); ctx.translate(x, y);
        ctx.strokeStyle = '#d3ae63'; ctx.lineWidth = 4; ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.72, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.72, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (gem) {
          ctx.fillStyle = '#5a70d8';
          ctx.beginPath(); ctx.moveTo(0, -s * 0.46); ctx.lineTo(s * 0.33, 0); ctx.lineTo(0, s * 0.46); ctx.lineTo(-s * 0.33, 0); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      diamond(256, 470, 42, true); diamond(256, 515, 16, false);
      diamond(256, 705, 32, false); diamond(256, 742, 14, true);
      diamond(256, 258, 30, true);
      ctx.strokeStyle = 'rgba(211,174,99,0.75)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(256, 280); ctx.lineTo(256, 690); ctx.stroke();
      drawMeander(ctx, 60, 985, 392, 27, 'rgba(211,174,99,0.85)', 2.6, 14);
    });

    var robeTex = canvasTex(1024, 512, function (ctx) {
      var g = ctx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, '#222959'); g.addColorStop(0.55, '#282f68'); g.addColorStop(1, '#1e2454');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
      for (var i = 0; i < 16; i++) {
        var x = i * 64;
        var sg = ctx.createLinearGradient(x, 0, x + 64, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0.055)'); sg.addColorStop(0.5, 'rgba(0,0,12,0.16)'); sg.addColorStop(1, 'rgba(255,255,255,0.035)');
        ctx.fillStyle = sg; ctx.fillRect(x, 0, 64, 512);
      }
      for (var c = 0; c < 8; c++) drawCloudCurl(ctx, 90 + c * 125, 230 + (c % 2) * 45, 28, '#aebcf2', 0.16);
      // bottom border
      ctx.fillStyle = 'rgba(14,18,52,0.5)'; ctx.fillRect(0, 368, 1024, 144);
      ctx.fillStyle = '#d9b56c'; ctx.fillRect(0, 372, 1024, 5);
      ctx.fillStyle = 'rgba(200,212,255,0.9)'; ctx.fillRect(0, 388, 1024, 8);
      drawMeander(ctx, 0, 406, 1024, 72, '#d8bd80', 4.6, 16);
      ctx.fillStyle = '#d9b56c'; ctx.fillRect(0, 492, 1024, 5);
      // front-edge gold bands
      ctx.fillStyle = 'rgba(216,182,110,0.92)'; ctx.fillRect(0, 0, 18, 512); ctx.fillRect(1006, 0, 18, 512);
      ctx.fillStyle = 'rgba(180,196,255,0.75)'; ctx.fillRect(26, 0, 6, 512); ctx.fillRect(992, 0, 6, 512);
    });

    var drapeTex = canvasTex(320, 640, function (ctx) {
      var g = ctx.createLinearGradient(0, 0, 320, 0);
      g.addColorStop(0, '#252c60'); g.addColorStop(0.5, '#2d356f'); g.addColorStop(1, '#1f2656');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 640);
      for (var i = 0; i < 5; i++) {
        var x = i * 64;
        var sg = ctx.createLinearGradient(x, 0, x + 64, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0.06)'); sg.addColorStop(0.55, 'rgba(0,0,15,0.16)'); sg.addColorStop(1, 'rgba(255,255,255,0.03)');
        ctx.fillStyle = sg; ctx.fillRect(x, 0, 64, 640);
      }
      drawCloudCurl(ctx, 160, 300, 42, '#aebcf2', 0.18);
      ctx.fillStyle = 'rgba(15,19,54,0.55)'; ctx.fillRect(0, 488, 320, 152);
      ctx.fillStyle = '#d9b56c'; ctx.fillRect(0, 492, 320, 6);
      ctx.fillStyle = 'rgba(200,212,255,0.9)'; ctx.fillRect(0, 512, 320, 8);
      drawMeander(ctx, 0, 532, 320, 66, '#d8bd80', 4.2, 5);
      ctx.fillStyle = '#d9b56c'; ctx.fillRect(0, 626, 320, 7);
      ctx.fillStyle = 'rgba(216,182,110,0.9)'; ctx.fillRect(0, 0, 12, 640); ctx.fillRect(308, 0, 12, 640);
    });

    var plaidTex = canvasTex(128, 128, function (ctx) {
      ctx.fillStyle = '#5265c8'; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = 'rgba(235,240,255,0.78)';
      for (var i = 0; i < 4; i++) { ctx.fillRect(i * 32 + 8, 0, 11, 128); ctx.fillRect(0, i * 32 + 8, 128, 11); }
      ctx.fillStyle = 'rgba(47,60,155,0.7)';
      for (var j = 0; j < 4; j++) { ctx.fillRect(j * 32 + 21, 0, 4, 128); ctx.fillRect(0, j * 32 + 21, 128, 4); }
      ctx.strokeStyle = 'rgba(225,197,130,0.8)'; ctx.lineWidth = 2;
      for (var k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(k * 32 + 14, 0); ctx.lineTo(k * 32 + 14, 128); ctx.moveTo(0, k * 32 + 14); ctx.lineTo(128, k * 32 + 14); ctx.stroke(); }
    });

    var pouchTex = canvasTex(512, 512, function (ctx) {
      var g = ctx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, '#fdfdff'); g.addColorStop(0.55, '#f5f6fd'); g.addColorStop(1, '#e8ebf8');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
      for (var i = 0; i < 12; i++) {
        var x = 44 + (i * 137) % 430, y = 90 + (i * 83) % 330;
        drawCloudCurl(ctx, x, y, 20, '#9caee8', 0.5);
        if (i % 2 === 0) drawPlum(ctx, x + 26, y - 18, 12, 'rgba(110,132,220,0.75)', '#f5f8ff');
      }
      ctx.strokeStyle = 'rgba(208,174,104,0.85)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 46); ctx.lineTo(512, 46); ctx.moveTo(0, 472); ctx.lineTo(512, 472); ctx.stroke();
    });

    var pocketBagTex = pouchTex;

    // textured mats (fixed palette so signature patterns stay on-model)
    var mSkirtMap = H.fixed(0xffffff, { map: skirtTex, roughness: 0.62, metalness: 0.0, side: T.DoubleSide });
    var mFrontMap = H.fixed(0xffffff, { map: frontPanelTex, roughness: 0.58, metalness: 0.0, side: T.DoubleSide });
    var mRobeMap = H.fixed(0xffffff, { map: robeTex, roughness: 0.84, metalness: 0.0, side: T.DoubleSide });
    var mDrapeMap = H.fixed(0xffffff, { map: drapeTex, roughness: 0.84, metalness: 0.0, side: T.DoubleSide });
    var mPlaid = H.fixed(0xffffff, { map: plaidTex, roughness: 0.46, clearcoat: 0.22, side: T.DoubleSide });
    var mPouchMap = H.fixed(0xffffff, { map: pouchTex, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3 });
    var mFanMap = H.fixed(0xffffff, { map: fanTex, roughness: 0.56, metalness: 0.02, side: T.DoubleSide });
    var mBadge = H.fixed(0xffffff, { map: hatBadgeTex, roughness: 0.34, metalness: 0.18 });
    var mPouchBadge = H.fixed(0xffffff, { map: pouchBadgeTex, roughness: 0.4, metalness: 0.12 });

    // props for the sip action (face rendering now uses one unified Canvas atlas)
    var cupGlassMat = H.fixed(0xf4eee4, { transparent: true, opacity: 0.48, roughness: 0.12, metalness: 0.0, clearcoat: 0.5, depthWrite: false });
    var teaMat = H.fixed(0xbe8d64, { roughness: 0.3, metalness: 0.0 });

    // ---------------------------------------------------------------- geometry helpers
    function pleatedShellGeo(o) {
      var segU = o.segU || 64, segV = o.segV || 10;
      var startA = o.startA == null ? 0 : o.startA;
      var endA = o.endA == null ? AN : o.endA;
      var folds = o.folds || 14, amp = o.amp || 0.012, phase = o.phase || 0;
      var flare = o.flarePow || 1.08;
      var pos = [], uv = [], idx = [];
      for (var j = 0; j <= segV; j++) {
        var v = j / segV;
        var y = lerp(o.topY, o.bottomY, v);
        var baseR = lerp(o.topR, o.bottomR, Math.pow(v, flare));
        for (var i = 0; i <= segU; i++) {
          var u = i / segU;
          var a = lerp(startA, endA, u);
          var fold = Math.sin(a * folds + phase + v * 0.6) * amp * Math.pow(v, 0.85);
          var r = baseR + fold;
          var x = Math.sin(a) * r, z = Math.cos(a) * r;
          var yy = y + Math.sin(a * folds * 0.5 + phase) * amp * 0.35 * Math.pow(v, 2.4);
          pos.push(x, yy, z);
          uv.push(u, 1 - v);
        }
      }
      for (var jj = 0; jj < segV; jj++) {
        for (var ii = 0; ii < segU; ii++) {
          var a0 = jj * (segU + 1) + ii, b0 = a0 + 1, c0 = a0 + segU + 1, d0 = c0 + 1;
          idx.push(a0, c0, b0, b0, c0, d0);
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    function addShell(parent, o) {
      var mesh = H.add(parent, pleatedShellGeo(o), o.material, o.pos || null, null, [1, 1, 1]);
      mesh.frustumCulled = false;
      return mesh;
    }
    function panelPoint(o, u, v, out) {
      var w = lerp(o.wTop, o.wBottom, Math.pow(v, 0.92));
      var y = lerp(o.topY, o.bottomY, v);
      var z = lerp(o.zTop, o.zBottom, Math.pow(v, 1.08)) + (o.bulge || 0) * Math.sin(Math.PI * clamp(v, 0, 1));
      var x = (u - 0.5) * w;
      var arc = (o.zArc || 0) * Math.pow((u - 0.5) * 2, 2) * (0.35 + 0.65 * v);
      out[0] = x + (o.x || 0);
      out[1] = y;
      out[2] = z - arc + (o.z || 0);
      return out;
    }
    function panelGeo(o) {
      var segU = o.segU || 14, segV = o.segV || 18;
      var pos = [], uv = [], idx = [], tmp = [0, 0, 0];
      for (var j = 0; j <= segV; j++) {
        var v = j / segV;
        for (var i = 0; i <= segU; i++) {
          var u = i / segU;
          panelPoint(o, u, v, tmp);
          pos.push(tmp[0], tmp[1], tmp[2]);
          uv.push(u, 1 - v);
        }
      }
      for (var jj = 0; jj < segV; jj++) {
        for (var ii = 0; ii < segU; ii++) {
          var a0 = jj * (segU + 1) + ii, b0 = a0 + 1, c0 = a0 + segU + 1, d0 = c0 + 1;
          idx.push(a0, c0, b0, b0, c0, d0);
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    function addPanel(parent, o, material) {
      var mesh = H.add(parent, panelGeo(o), material, null, null, [1, 1, 1]);
      mesh.frustumCulled = false;
      return mesh;
    }
    function lockGeo(pts, width, thick, opts) {
      opts = opts || {};
      var curve = new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }), false, 'catmullrom', 0.5);
      var segs = opts.segs || 18, radial = opts.radial || 6;
      var pos = [], uv = [], idx = [];
      var ref = opts.ref ? new T.Vector3(opts.ref[0], opts.ref[1], opts.ref[2]) : new T.Vector3(0, 0, 1);
      var P = new T.Vector3(), tan = new T.Vector3(), side = new T.Vector3(), out = new T.Vector3();
      var taper = opts.taper || 2.2;
      for (var i = 0; i <= segs; i++) {
        var t = i / segs;
        curve.getPointAt(t, P); curve.getTangentAt(t, tan); tan.normalize();
        var r = ref.clone();
        if (Math.abs(tan.dot(r)) > 0.93) r.set(0, 1, 0);
        side.crossVectors(tan, r).normalize();
        out.crossVectors(side, tan).normalize();
        var prof = (0.56 + 0.44 * Math.sin(Math.PI * Math.min(1, t * 1.16))) * (1 - Math.pow(t, taper));
        if (i === segs) prof = 0.035;
        var w = width * prof, th = thick * prof;
        for (var j = 0; j <= radial; j++) {
          var ang = j / radial * AN;
          var cx = Math.cos(ang) * w, cy = Math.sin(ang) * th;
          pos.push(P.x + side.x * cx + out.x * cy, P.y + side.y * cx + out.y * cy, P.z + side.z * cx + out.z * cy);
          uv.push(j / radial, t);
        }
      }
      for (var ii = 0; ii < segs; ii++) {
        for (var jj = 0; jj < radial; jj++) {
          var a = ii * (radial + 1) + jj, b = a + 1, c = a + radial + 1, d = c + 1;
          idx.push(a, c, b, b, c, d);
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    function addLock(parent, pts, width, thick, material, opts) {
      var mesh = H.add(parent, lockGeo(pts, width, thick, opts), material, opts && opts.pos ? opts.pos : null, null, [1, 1, 1]);
      mesh.frustumCulled = false;
      return mesh;
    }
    function makeTassel(parent, pos, len, mat, opt) {
      opt = opt || {};
      var s = opt.scale || 1;
      var g = H.group(parent, pos || [0, 0, 0], 'tassel');
      H.tube(g, [[0, 0, 0], [0, -0.022 * s, 0]], 0.0022 * s, mGold, 2, 5);
      H.sphere(g, 0.0075 * s, mGold, [0, -0.026 * s, 0], [1, 0.85, 1], 12);
      H.cyl(g, 0.007 * s, 0.009 * s, 0.024 * s, mGold, [0, -0.044 * s, 0], null, 12);
      H.sphere(g, 0.011 * s, opt.beadMat || mBlue, [0, -0.058 * s, 0], [1, 0.92, 1], 12);
      H.cyl(g, 0.0075 * s, 0.0105 * s, 0.016 * s, mGold, [0, -0.072 * s, 0], null, 12);
      H.cone(g, 0.021 * s, len * s, mat || mTasselBlue, [0, -0.090 * s - len * 0.5 * s, 0], null, 14);
      // a couple of thin strand cylinders for depth
      for (var k = 0; k < 3; k++) {
        var a = k / 3 * AN;
        H.cyl(g, 0.0018 * s, 0.0045 * s, len * 0.82 * s, mat || mTasselBlue, [Math.cos(a) * 0.011 * s, -0.095 * s - len * 0.42 * s, Math.sin(a) * 0.011 * s], null, 5);
      }
      if (!opt.noSway) tassels.push(g);
      return g;
    }
    function makeDiamondBadge(parent, pos, r, mat, opt) {
      opt = opt || {};
      var g = H.group(parent, pos, 'badge');
      var c = H.add(g, new T.CircleGeometry(r, 28), mat, [0, 0, 0], null, [1, 1, 1]);
      c.renderOrder = 1;
      H.torus(g, r * 1.03, r * 0.15, mGold, [0, 0, 0.001], null, AN, 28);
      if (opt.spikes) {
        for (var k = 0; k < 4; k++) {
          var a = k * Math.PI / 2 + Math.PI / 4;
          H.add(g, new T.OctahedronGeometry(r * 0.2, 0), mGold, [Math.cos(a) * r * 1.17, Math.sin(a) * r * 1.17, 0], [0, 0, a], [1.2, 0.7, 0.35]);
        }
        for (var k2 = 0; k2 < 4; k2++) {
          var a2 = k2 * Math.PI / 2 + Math.PI / 4;
          H.add(g, new T.OctahedronGeometry(r * 0.16, 0), mGold, [Math.cos(a2) * r * 1.17, Math.sin(a2) * r * 1.17, 0.001], [0, 0, a2 + Math.PI / 2], [1.3, 0.7, 0.35]);
        }
      }
      return g;
    }

    // ================================================================ FEET / LEGS
    function buildFoot(side, name) {
      var g = H.group(body, [side * 0.072, 0, 0], name);
      // shoe body
      H.box(g, 0.092, 0.045, 0.165, mShoe, [0, 0.044, 0.035], null, 0.032);
      H.sphere(g, 0.052, mShoe, [0, 0.043, 0.095], [0.92, 0.62, 1.25], 20);
      H.box(g, 0.096, 0.013, 0.205, mGold, [0, 0.013, 0.038], null, 0.022);
      // block heel
      H.box(g, 0.055, 0.052, 0.05, mShoe, [0, 0.030, -0.052], null, 0.016);
      // instep strap + buckle
      var strap = H.torus(g, 0.047, 0.0075, mGold, [0, 0.072, 0.048], [1.15, 0, 0], Math.PI * 1.2, 20);
      strap.scale.set(1.0, 1.0, 1.0);
      H.sphere(g, 0.012, mGold, [0.045, 0.070, 0.052], [0.7, 1, 0.9], 12);
      H.sphere(g, 0.008, mBlue, [0.047, 0.070, 0.060], [0.8, 1, 0.6], 12);
      // toe bow + gem
      H.sphere(g, 0.015, mBlue, [0, 0.069, 0.102], [1.25, 0.55, 0.55], 14);
      H.sphere(g, 0.011, mGold, [0, 0.070, 0.107], [0.85, 0.85, 0.55], 12);
      H.add(g, new T.OctahedronGeometry(0.012, 0), mBlue, [0, 0.075, 0.109], null, [0.9, 1.15, 0.38]);
      // white sock + ruffle
      H.cyl(g, 0.040, 0.046, 0.095, mSock, [0, 0.150, -0.008], null, 18);
      H.torus(g, 0.046, 0.013, mSock, [0, 0.196, -0.008], [Math.PI / 2, 0, 0], AN, 26);
      H.torus(g, 0.050, 0.008, mWhiteSoft, [0, 0.186, -0.008], [Math.PI / 2, 0, 0], AN, 26);
      H.torus(g, 0.049, 0.009, mWhiteSoft, [0, 0.207, -0.008], [Math.PI / 2, 0, 0], AN, 24);
      // pearl anklet
      for (var p = 0; p < 9; p++) {
        var a = p / 9 * AN;
        H.sphere(g, 0.0062, mPorcelain, [Math.cos(a) * 0.043, 0.101, Math.sin(a) * 0.043 - 0.008], [1, 1, 1], 10);
      }
      // shin (mostly hidden under gown; visible when lifted)
      H.capsule(g, 0.035, 0.24, mSkin, [0, 0.335, -0.008], null, [1, 1, 0.9], 14);
      return g;
    }
    rig.footL = buildFoot(1, 'footL');
    rig.footR = buildFoot(-1, 'footR');

    // ================================================================ SKIRT / GOWN
    var skirtG = H.group(body, [0, 0, 0], 'skirtG');
    rig.skirt = skirtG;

    // ruffled white underskirt tiers
    addShell(skirtG, { topR: 0.31, bottomR: 0.372, topY: 0.235, bottomY: 0.128, folds: 32, amp: 0.018, flarePow: 1.12, segU: 128, segV: 10, material: mSock, phase: 0.4 });
    addShell(skirtG, { topR: 0.295, bottomR: 0.352, topY: 0.285, bottomY: 0.158, folds: 26, amp: 0.013, flarePow: 1.16, segU: 120, segV: 9, material: mPorcelain, phase: 1.7 });
    addShell(skirtG, { topR: 0.25, bottomR: 0.33, topY: 0.42, bottomY: 0.215, folds: 24, amp: 0.008, flarePow: 1.15, segU: 110, segV: 8, material: mSock, phase: 2.6 });
    // blue pleated main skirt
    var mainSkirt = addShell(skirtG, { topR: 0.112, bottomR: 0.318, topY: 1.006, bottomY: 0.168, folds: 18, amp: 0.012, flarePow: 1.1, segU: 128, segV: 24, material: mSkirtMap, phase: 0.2 });
    // hem rings
    var hemRing = H.torus(skirtG, 0.314, 0.0048, mGold, [0, 0.178, 0], [Math.PI / 2, 0, 0], AN, 96);
    hemRing.scale.z = 1.0;
    var hemRing2 = H.torus(skirtG, 0.318, 0.0032, mBlue, [0, 0.192, 0], [Math.PI / 2, 0, 0], AN, 96);

    // white front apron panel with porcelain floral print
    var panelSpec = { topY: 1.004, bottomY: 0.196, wTop: 0.112, wBottom: 0.262, zTop: 0.096, zBottom: 0.338, bulge: 0.018, zArc: 0.012, segU: 16, segV: 24 };
    addPanel(skirtG, panelSpec, mFrontMap);
    // gold + blue borders of the front panel
    var tmpP = [0, 0, 0];
    var leftEdge = [], rightEdge = [], bottomEdge = [];
    for (var ev = 0; ev <= 18; ev++) {
      var evv = ev / 18;
      panelPoint(panelSpec, 0.0, evv, tmpP); leftEdge.push([tmpP[0], tmpP[1], tmpP[2] + 0.005]);
      panelPoint(panelSpec, 1.0, evv, tmpP); rightEdge.push([tmpP[0], tmpP[1], tmpP[2] + 0.005]);
    }
    for (var eu = 0; eu <= 14; eu++) { panelPoint(panelSpec, eu / 14, 1.0, tmpP); bottomEdge.push([tmpP[0], tmpP[1] + 0.002, tmpP[2] + 0.006]); }
    H.tube(skirtG, leftEdge, 0.0045, mGold, 34, 6);
    H.tube(skirtG, rightEdge, 0.0045, mGold, 34, 6);
    H.tube(skirtG, bottomEdge, 0.0045, mGold, 26, 6);
    // front ornaments (gold diamonds + gem + tassel)
    function addPanelOrnament(yAbs, size, withGem) {
      // approximate z on panel for given y
      var vv = clamp((panelSpec.topY - yAbs) / (panelSpec.topY - panelSpec.bottomY), 0, 1);
      panelPoint(panelSpec, 0.5, vv, tmpP);
      var g = H.group(skirtG, [0, tmpP[1], tmpP[2] + 0.012]);
      H.add(g, new T.OctahedronGeometry(size, 0), mGold, [0, 0, 0], null, [0.78, 1.22, 0.26]);
      if (withGem) H.add(g, new T.OctahedronGeometry(size * 0.52, 0), mBlue, [0, 0, 0.003], null, [0.74, 1.16, 0.3]);
      H.sphere(g, size * 0.16, mGold, [0, size * 1.25, 0], [1, 1, 0.5], 10);
    }
    addPanelOrnament(0.80, 0.022, true);
    addPanelOrnament(0.745, 0.013, false);
    addPanelOrnament(0.535, 0.018, true);
    // small blue tassel hanging from lower front ornament
    (function () {
      var vv = clamp((panelSpec.topY - 0.50) / (panelSpec.topY - panelSpec.bottomY), 0, 1);
      panelPoint(panelSpec, 0.5, vv, tmpP);
      makeTassel(skirtG, [0, tmpP[1] - 0.01, tmpP[2] + 0.016], 0.10, mTasselBlue, { scale: 0.9 });
    })();

    // outer indigo robe shell (open at front, wraps sides + back)
    var robeA0 = 0.68, robeA1 = AN - 0.68;
    var robeMesh = addShell(skirtG, { topR: 0.142, bottomR: 0.462, topY: 1.322, bottomY: 0.150, startA: robeA0, endA: robeA1, folds: 13, amp: 0.012, flarePow: 1.08, segU: 96, segV: 26, material: mRobeMap, phase: 0.9 });
    robeMesh.renderOrder = 0;
    // edge trims + hem trim
    function robeEdgePoints(angle) {
      var arr = [];
      for (var k = 0; k <= 22; k++) {
        var v = k / 22;
        var r = lerp(0.142, 0.462, Math.pow(v, 1.08)) + 0.006;
        arr.push([Math.sin(angle) * r, lerp(1.322, 0.150, v), Math.cos(angle) * r]);
      }
      return arr;
    }
    H.tube(skirtG, robeEdgePoints(robeA0), 0.0055, mGold, 40, 6);
    H.tube(skirtG, robeEdgePoints(robeA1), 0.0055, mGold, 40, 6);
    var hemArcA = [], hemArcB = [];
    for (var ha = 0; ha <= 44; ha++) {
      var aa = lerp(robeA0, robeA1, ha / 44);
      hemArcA.push([Math.sin(aa) * 0.462, 0.154, Math.cos(aa) * 0.462]);
      hemArcB.push([Math.sin(aa) * 0.470, 0.178, Math.cos(aa) * 0.470]);
    }
    H.tube(skirtG, hemArcA, 0.0048, mGold, 70, 5);
    H.tube(skirtG, hemArcB, 0.0030, mTasselPale, 70, 5);
    // tassels at robe front corners + sides
    var robeCornerL = [Math.sin(robeA0) * 0.36, 0.26, Math.cos(robeA0) * 0.36];
    var robeCornerR = [Math.sin(robeA1) * 0.36, 0.26, Math.cos(robeA1) * 0.36];
    makeTassel(skirtG, [Math.sin(robeA0) * 0.466, 0.158, Math.cos(robeA0) * 0.466], 0.11, mTasselBlue, { scale: 1.05 });
    makeTassel(skirtG, [Math.sin(robeA1) * 0.466, 0.158, Math.cos(robeA1) * 0.466], 0.11, mTasselBlue, { scale: 1.05 });
    makeTassel(skirtG, [Math.sin(0.68 + 0.9) * 0.455, 0.16, Math.cos(0.68 + 0.9) * 0.455], 0.085, mTasselPale, { scale: 0.85 });
    makeTassel(skirtG, [Math.sin(robeA1 - 0.9) * 0.455, 0.16, Math.cos(robeA1 - 0.9) * 0.455], 0.085, mTasselPale, { scale: 0.85 });

    // ================================================================ TORSO
    var torso = H.group(body, [0, 1.0, 0], 'torso');
    rig.torso = torso;

    // waist sash (deep blue wide belt)
    var sashLathe = H.lathe(torso, [[0.111, -0.032], [0.121, -0.016], [0.121, 0.042], [0.113, 0.076], [0.108, 0.078]], mSash, [0, 0, 0], null, 44);
    sashLathe.scale.z = 0.78;
    var sashTrimA = H.torus(torso, 0.121, 0.0045, mGold, [0, -0.014, 0], [Math.PI / 2, 0, 0], AN, 44); sashTrimA.scale.z = 0.78;
    var sashTrimB = H.torus(torso, 0.118, 0.004, mGold, [0, 0.040, 0], [Math.PI / 2, 0, 0], AN, 44); sashTrimB.scale.z = 0.78;
    // sash front ornament
    H.add(torso, new T.OctahedronGeometry(0.021, 0), mGold, [0, 0.012, 0.096], null, [1.1, 1.05, 0.32]);
    H.add(torso, new T.OctahedronGeometry(0.012, 0), mBlue, [0, 0.012, 0.103], null, [1.0, 1.0, 0.34]);

    // bodice (white high-collar long dress)
    var bodice = H.lathe(torso, [
      [0.003, -0.045], [0.106, -0.035], [0.107, 0.005], [0.102, 0.045], [0.108, 0.095],
      [0.126, 0.155], [0.146, 0.215], [0.153, 0.262], [0.145, 0.300], [0.100, 0.332], [0.058, 0.350], [0.003, 0.352]
    ], mWhite, [0, 0, 0], null, 44);
    bodice.scale.z = 0.74;

    // shoulder caps + subtle puff sleeves
    for (var sd = -1; sd <= 1; sd += 2) {
      H.sphere(torso, 0.06, mWhite, [sd * 0.156, 0.302, 0], [1.0, 0.82, 0.92], 22);
    }

    // front placket piping & frog closures
    H.tube(torso, [[0, 0.340, 0.060], [0, 0.300, 0.094], [0, 0.250, 0.103], [0, 0.200, 0.102], [0, 0.140, 0.094], [0, 0.080, 0.082], [0, 0.020, 0.079]], 0.0042, mBlue, 30, 6);
    H.tube(torso, [[0.006, 0.340, 0.061], [0.006, 0.300, 0.095], [0.006, 0.250, 0.104], [0.006, 0.200, 0.103], [0.006, 0.140, 0.095], [0.006, 0.080, 0.083]], 0.0022, mGold, 28, 5);
    function addFrog(gy, gz, half) {
      H.tube(torso, [[-half, gy, gz], [-half * 0.45, gy + 0.003, gz + 0.003], [0, gy, gz + 0.005], [half * 0.45, gy + 0.003, gz + 0.003], [half, gy, gz]], 0.0042, mGold, 16, 5);
      H.sphere(torso, 0.0078, mGold, [-half * 0.82, gy + 0.001, gz + 0.002], [1, 1, 0.7], 12);
      H.sphere(torso, 0.0078, mGold, [half * 0.82, gy + 0.001, gz + 0.002], [1, 1, 0.7], 12);
      H.sphere(torso, 0.0062, mBlue, [0, gy, gz + 0.008], [1, 1, 0.6], 12);
    }
    addFrog(0.300, 0.098, 0.046);
    addFrog(0.158, 0.099, 0.042);
    addFrog(0.100, 0.084, 0.038);
    addFrog(0.045, 0.079, 0.034);

    // chest brooch: gold filigree + sapphire drop
    var brooch = H.group(torso, [0, 0.242, 0.112], 'brooch');
    H.torus(brooch, 0.020, 0.0042, mGold, [0, 0, 0], null, 6, 6);
    H.add(brooch, new T.OctahedronGeometry(0.018, 0), mGold, [0, 0, 0.002], null, [1.0, 1.25, 0.32]);
    H.sphere(brooch, 0.0085, mBlue, [0, 0, 0.011], [1, 1.15, 0.6], 14);
    H.sphere(brooch, 0.0042, mGold, [0, 0.003, 0.017], [1, 1, 0.6], 10);
    H.tube(torso, [[0, 0.226, 0.112], [0, 0.208, 0.111], [0, 0.196, 0.108]], 0.0024, mGold, 3, 5);
    H.add(torso, new T.OctahedronGeometry(0.011, 0), mBlue, [0, 0.184, 0.109], null, [0.78, 1.28, 0.42]);
    H.sphere(torso, 0.005, mGold, [0, 0.167, 0.107], [1, 1, 0.7], 10);
    H.tube(torso, [[0, 0.163, 0.106], [0, 0.140, 0.102]], 0.0018, mGold, 2, 4);

    // front plaid side bow (at waist, character's left / screen right)
    var sideBow = H.group(torso, [0.086, 0.022, 0.101], 'sideBow');
    sideBow.rotation.set(0.02, 0.30, -0.38);
    H.sphere(sideBow, 0.036, mPlaid, [0.036, 0.016, 0], [1.25, 0.72, 0.46], 18);
    H.sphere(sideBow, 0.036, mPlaid, [-0.036, 0.016, 0], [1.25, 0.72, 0.46], 18);
    H.sphere(sideBow, 0.018, mSash, [0, 0.002, 0.012], [1.0, 0.95, 0.7], 16);
    H.sphere(sideBow, 0.007, mGold, [0, 0.002, 0.024], [1, 1, 0.6], 10);
    addLock(sideBow, [[-0.018, -0.006, 0.004], [-0.060, -0.09, 0.02], [-0.05, -0.19, 0.035], [-0.075, -0.27, 0.035]], 0.032, 0.006, mPlaid, { ref: [0, 0, 1], segs: 14 });
    addLock(sideBow, [[0.018, -0.006, 0.004], [0.055, -0.10, 0.02], [0.048, -0.21, 0.03], [0.068, -0.30, 0.028]], 0.032, 0.006, mPlaid, { ref: [0, 0, 1], segs: 14 });
    H.sphere(sideBow, 0.006, mGold, [-0.076, -0.275, 0.035], [1, 1, 0.8], 10);
    H.sphere(sideBow, 0.006, mGold, [0.069, -0.305, 0.028], [1, 1, 0.8], 10);
    makeTassel(sideBow, [0.070, -0.312, 0.03], 0.075, mTasselBlue, { scale: 0.85 });

    // back big bow (dark navy, white tails, tassels)
    var backBow = H.group(torso, [0, -0.045, -0.198], 'backBow');
    var loopMat = mRobeLight;
    var blL = H.torus(backBow, 0.066, 0.023, loopMat, [0.076, 0.030, -0.014], [0, 0, 0.38], AN, 30); blL.scale.set(1.34, 0.84, 0.36);
    var blR = H.torus(backBow, 0.066, 0.023, loopMat, [-0.076, 0.030, -0.014], [0, 0, -0.38], AN, 30); blR.scale.set(1.34, 0.84, 0.36);
    // gold rim loops (slightly larger, tube thinner)
    H.torus(backBow, 0.066, 0.023, mGold, [0.076, 0.030, -0.014], [0, 0, 0.38], AN, 30).scale.set(1.38, 0.88, 0.30);
    H.torus(backBow, 0.066, 0.023, mGold, [-0.076, 0.030, -0.014], [0, 0, -0.38], AN, 30).scale.set(1.38, 0.88, 0.30);
    H.sphere(backBow, 0.036, mSash, [0, 0.018, -0.004], [1.05, 0.92, 0.64], 18);
    H.sphere(backBow, 0.011, mGold, [0, 0.018, 0.006], [1, 1, 0.7], 12);
    addLock(backBow, [[-0.022, -0.01, -0.008], [-0.085, -0.10, -0.01], [-0.07, -0.24, -0.004], [-0.115, -0.37, -0.002]], 0.044, 0.006, mRobeLight, { ref: [0, 0, -1], segs: 18 });
    addLock(backBow, [[0.022, -0.01, -0.008], [0.085, -0.10, -0.01], [0.07, -0.24, -0.004], [0.115, -0.37, -0.002]], 0.044, 0.006, mRobeLight, { ref: [0, 0, -1], segs: 18 });
    addLock(backBow, [[-0.008, -0.01, 0.006], [-0.03, -0.12, 0.012], [-0.02, -0.26, 0.012], [-0.046, -0.40, 0.008]], 0.03, 0.006, mWhite, { ref: [0, 0, -1], segs: 16 });
    addLock(backBow, [[0.008, -0.01, 0.006], [0.03, -0.12, 0.012], [0.02, -0.26, 0.012], [0.046, -0.40, 0.008]], 0.03, 0.006, mWhite, { ref: [0, 0, -1], segs: 16 });
    makeTassel(backBow, [-0.115, -0.375, 0], 0.085, mTasselBlue, { scale: 0.85 });
    makeTassel(backBow, [0.115, -0.375, 0], 0.085, mTasselBlue, { scale: 0.85 });

    // collar & neck
    var neck = H.group(torso, [0, 0.335, 0], 'neck');
    rig.neck = neck;
    H.cyl(neck, 0.043, 0.049, 0.105, mSkin, [0, 0.045, 0], null, 22);
    H.cyl(neck, 0.052, 0.058, 0.064, mWhite, [0, 0.038, 0], null, 26);
    H.torus(neck, 0.052, 0.0042, mBlue, [0, 0.070, 0], [Math.PI / 2, 0, 0], AN, 28);
    H.torus(neck, 0.058, 0.0042, mGold, [0, 0.006, 0], [Math.PI / 2, 0, 0], AN, 28);
    H.sphere(neck, 0.0075, mBlue, [0, 0.040, 0.058], [1, 1.2, 0.55], 12);
    H.sphere(neck, 0.0062, mGold, [0, 0.022, 0.057], [1, 1, 0.6], 12);

    // ================================================================ HEAD
    var head = H.group(torso, [0, 0.390, 0], 'head');
    rig.head = head;

    // Lofted anime head shell (v2): smooth jaw taper into a soft pointed chin.
    // Profile keys: [y, halfWidth, frontZ, backZ]; replaces the old sphere + chin-ball stack.
    var HEAD_KEYS = [
      [0.026, 0.014, 0.062, 0.016], [0.030, 0.028, 0.073, 0.024], [0.036, 0.044, 0.082, 0.034],
      [0.044, 0.059, 0.088, 0.044], [0.054, 0.073, 0.092, 0.055], [0.066, 0.083, 0.096, 0.064],
      [0.080, 0.090, 0.099, 0.074], [0.098, 0.094, 0.102, 0.082], [0.120, 0.097, 0.104, 0.088],
      [0.145, 0.096, 0.094, 0.090], [0.170, 0.091, 0.086, 0.088], [0.195, 0.080, 0.076, 0.080],
      [0.214, 0.060, 0.056, 0.062], [0.224, 0.028, 0.040, 0.042]
    ];
    function headSample(y) {
      var K = HEAD_KEYS, n = K.length;
      if (y <= K[0][0]) return { w: K[0][1], zf: K[0][2], zb: K[0][3] };
      if (y >= K[n - 1][0]) return { w: K[n - 1][1], zf: K[n - 1][2], zb: K[n - 1][3] };
      var i = 0;
      while (i < n - 2 && y > K[i + 1][0]) i++;
      var t = clamp((y - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1);
      var i0 = Math.max(0, i - 1), i3 = Math.min(n - 1, i + 2);
      function cr(col) {
        var p0 = K[i0][col], p1 = K[i][col], p2 = K[i + 1][col], p3 = K[i3][col];
        return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
      }
      return { w: Math.max(0.004, cr(1)), zf: cr(2), zb: cr(3) };
    }
    function headZc() { return 0.004; }
    function headGeo() {
      var rows = 40, cols = 56, pos = [], uv = [], idx = [];
      for (var j = 0; j <= rows; j++) {
        var y = lerp(0.026, 0.224, j / rows);
        var p = headSample(y), zc = headZc();
        for (var i = 0; i <= cols; i++) {
          var th = -Math.PI + AN * i / cols;
          var sn = Math.sin(th), cs = Math.cos(th);
          var x = p.w * sn;
          var z = zc + (cs >= 0 ? (p.zf - zc) * cs : (zc - p.zb) * cs);
          pos.push(x, y, z);
          uv.push(i / cols, 1 - j / rows);
        }
      }
      for (var jj = 0; jj < rows; jj++) for (var ii = 0; ii < cols; ii++) {
        var a = jj * (cols + 1) + ii, b = a + 1, c = a + cols + 1, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    var skull = H.add(head, headGeo(), mSkin, null, null, [1, 1, 1]);
    for (var es = -1; es <= 1; es += 2) {
      H.sphere(head, 0.026, mSkin, [es * 0.098, 0.086, 0.002], [0.32, 0.86, 0.52], 16);
    }
    function faceZ(x, y) {
      var p = headSample(y), zc = headZc();
      var tx = clamp(x / p.w, -1, 1);
      var c = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(tx), 2.2)), 0.55);
      return zc + (p.zf - zc) * c;
    }
    // Unified face atlas: brows, eyes, blush, nose and mouth are painted in one coordinate space.
    var FACE_TEX_W = 768, FACE_TEX_H = 768;
    var FACE_X = 0.095, FACE_Y0 = 0.026, FACE_Y1 = 0.194, FACE_YC = 0.110;
    var faceCanvas = document.createElement('canvas');
    faceCanvas.width = FACE_TEX_W; faceCanvas.height = FACE_TEX_H;
    var faceCtx = faceCanvas.getContext('2d');
    var faceTex = new T.CanvasTexture(faceCanvas);
    if (T.SRGBColorSpace) faceTex.colorSpace = T.SRGBColorSpace;
    faceTex.anisotropy = 4;
    H.textures.push(faceTex);
    var faceMat = new T.MeshBasicMaterial({
      map: faceTex, transparent: true, depthWrite: false, toneMapped: false,
      side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2
    });
    H.extraMaterials.push(faceMat);

    function paintFace(eyeLMode, eyeRMode, mouthMode, browUp, browTilt) {
      var c = faceCtx, CW = FACE_TEX_W, CH = FACE_TEX_H;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, CW, CH);
      var sx = CW / (2 * FACE_X), sy = CH / (FACE_Y1 - FACE_Y0);
      c.translate(CW / 2, CH / 2);
      c.scale(sx, -sy);
      c.lineCap = 'round'; c.lineJoin = 'round';
      function Y(yAbs) { return yAbs - FACE_YC; }

      // soft blush
      for (var bs = -1; bs <= 1; bs += 2) {
        c.save();
        c.translate(bs * 0.060, Y(0.070));
        c.scale(1, 0.58);
        var bg = c.createRadialGradient(0, 0, 0.002, 0, 0, 0.030);
        bg.addColorStop(0, 'rgba(238,126,148,0.34)');
        bg.addColorStop(0.55, 'rgba(238,126,148,0.18)');
        bg.addColorStop(1, 'rgba(238,126,148,0)');
        c.fillStyle = bg;
        c.beginPath(); c.arc(0, 0, 0.030, 0, AN); c.fill();
        c.restore();
      }

      function eyeOpen(side) {
        c.save();
        c.translate(side * 0.0445, Y(0.092));
        c.scale(side, 1);
        function eyePath() {
          c.beginPath();
          c.moveTo(-0.029, -0.005);
          c.bezierCurveTo(-0.024, 0.010, -0.008, 0.021, 0.008, 0.023);
          c.bezierCurveTo(0.022, 0.024, 0.034, 0.015, 0.041, 0.002);
          c.bezierCurveTo(0.034, -0.009, 0.022, -0.018, 0.006, -0.019);
          c.bezierCurveTo(-0.011, -0.020, -0.023, -0.015, -0.029, -0.005);
          c.closePath();
        }
        eyePath(); c.fillStyle = '#faf5fc'; c.fill();
        c.save(); eyePath(); c.clip();
        var sh = c.createLinearGradient(0, 0.024, 0, 0.002);
        sh.addColorStop(0, 'rgba(52,44,104,0.32)');
        sh.addColorStop(0.55, 'rgba(52,44,104,0.08)');
        sh.addColorStop(1, 'rgba(52,44,104,0)');
        c.fillStyle = sh; c.fillRect(-0.040, 0.0, 0.086, 0.026);
        // iris — muted violet-gray like the reference, large and mostly visible under a gentle lid
        var ix = 0.002, iy = 0.000, irx = 0.0250, iry = 0.0225;
        var ig = c.createLinearGradient(0, iy + iry, 0, iy - iry * 1.08);
        ig.addColorStop(0, '#2f2861'); ig.addColorStop(0.28, '#4a438c');
        ig.addColorStop(0.62, '#7b75b4'); ig.addColorStop(0.86, '#a6a1d2'); ig.addColorStop(1, '#c9c5ea');
        c.fillStyle = ig;
        c.beginPath(); c.ellipse(ix, iy, irx, iry, 0, 0, AN); c.fill();
        var rg = c.createRadialGradient(ix, iy - 0.011, 0.001, ix, iy - 0.007, 0.020);
        rg.addColorStop(0, 'rgba(236,233,255,0.42)'); rg.addColorStop(1, 'rgba(236,233,255,0)');
        c.fillStyle = rg;
        c.beginPath(); c.ellipse(ix, iy - 0.007, irx * 0.82, iry * 0.56, 0, 0, AN); c.fill();
        c.strokeStyle = 'rgba(31,24,72,0.9)'; c.lineWidth = 0.0024;
        c.beginPath(); c.ellipse(ix, iy, irx, iry, 0, 0, AN); c.stroke();
        c.fillStyle = '#211a48';
        c.beginPath(); c.ellipse(ix, iy + 0.001, 0.0084, 0.0108, 0, 0, AN); c.fill();
        // highlights stay on the same screen side for both eyes
        var hl = -0.011 * side;
        c.fillStyle = 'rgba(255,255,255,0.94)';
        c.beginPath(); c.arc(ix + hl, iy + 0.0085, 0.0042, 0, AN); c.fill();
        c.beginPath(); c.arc(ix - hl * 0.72, iy - 0.009, 0.0018, 0, AN); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.28)';
        c.beginPath(); c.ellipse(ix + hl * 0.2, iy - 0.004, 0.0052, 0.0068, 0, 0, AN); c.fill();
        c.restore();
        c.strokeStyle = 'rgba(94,84,134,0.48)'; c.lineWidth = 0.0014;
        c.beginPath(); c.moveTo(-0.006, -0.019); c.quadraticCurveTo(0.015, -0.021, 0.032, -0.011); c.stroke();
        c.strokeStyle = '#272151'; c.lineWidth = 0.0052;
        c.beginPath();
        c.moveTo(-0.029, -0.004);
        c.bezierCurveTo(-0.024, 0.011, -0.008, 0.022, 0.008, 0.024);
        c.bezierCurveTo(0.022, 0.025, 0.034, 0.016, 0.041, 0.002);
        c.stroke();
        c.lineWidth = 0.0030;
        c.beginPath(); c.moveTo(0.038, 0.007); c.quadraticCurveTo(0.047, 0.008, 0.053, 0.001); c.stroke();
        c.lineWidth = 0.0023;
        c.beginPath(); c.moveTo(0.035, 0.013); c.quadraticCurveTo(0.043, 0.013, 0.048, 0.008); c.stroke();
        c.strokeStyle = 'rgba(156,118,130,0.3)'; c.lineWidth = 0.0012;
        c.beginPath(); c.moveTo(-0.018, 0.022); c.quadraticCurveTo(0.003, 0.031, 0.025, 0.024); c.stroke();
        c.restore();
      }
      function eyeArc(side, happy) {
        c.save();
        c.translate(side * 0.0445, Y(0.092));
        c.scale(side, 1);
        c.strokeStyle = '#272151'; c.lineWidth = 0.0050;
        c.beginPath();
        if (happy) {
          c.moveTo(-0.028, 0.000);
          c.bezierCurveTo(-0.019, 0.016, -0.004, 0.022, 0.009, 0.022);
          c.bezierCurveTo(0.021, 0.022, 0.031, 0.014, 0.038, 0.002);
        } else {
          c.moveTo(-0.028, 0.006);
          c.bezierCurveTo(-0.018, -0.008, -0.004, -0.015, 0.009, -0.015);
          c.bezierCurveTo(0.021, -0.015, 0.031, -0.007, 0.038, 0.002);
        }
        c.stroke();
        c.lineWidth = 0.0028;
        c.beginPath();
        if (happy) { c.moveTo(0.035, 0.006); c.quadraticCurveTo(0.044, 0.007, 0.049, 0.001); }
        else { c.moveTo(0.034, 0.006); c.quadraticCurveTo(0.041, 0.007, 0.046, 0.003); }
        c.stroke();
        if (!happy) {
          c.strokeStyle = 'rgba(96,86,134,0.28)'; c.lineWidth = 0.0012;
          c.beginPath(); c.moveTo(-0.020, -0.002); c.quadraticCurveTo(0, 0.003, 0.022, -0.002); c.stroke();
        }
        c.restore();
      }

      // brows: soft, slightly arched, visible just above the half-lidded eyes
      for (var br = -1; br <= 1; br += 2) {
        var baseY = Y(0.128) + browUp;
        var inY = baseY - browTilt * 0.0036;
        var outY = baseY + browTilt * 0.0012 - 0.0015;
        c.strokeStyle = 'rgba(66,70,118,0.9)'; c.lineWidth = 0.0026;
        c.beginPath();
        c.moveTo(br * 0.017, inY);
        c.bezierCurveTo(br * 0.030, baseY + 0.0075, br * 0.052, baseY + 0.0072, br * 0.069, outY);
        c.stroke();
        c.strokeStyle = 'rgba(48,52,100,0.5)'; c.lineWidth = 0.0015;
        c.beginPath();
        c.moveTo(br * 0.030, baseY + 0.0045);
        c.quadraticCurveTo(br * 0.046, baseY + 0.0065, br * 0.060, outY + 0.0025);
        c.stroke();
      }
      if (eyeLMode === 'open') eyeOpen(1); else eyeArc(1, eyeLMode === 'smile');
      if (eyeRMode === 'open') eyeOpen(-1); else eyeArc(-1, eyeRMode === 'smile');

      // tiny nose shadow (no protruding geometry)
      c.strokeStyle = 'rgba(166,110,116,0.62)'; c.lineWidth = 0.0018;
      c.beginPath(); c.moveTo(0.0015, Y(0.073)); c.quadraticCurveTo(0.0000, Y(0.069), 0.0032, Y(0.0675)); c.stroke();
      c.fillStyle = 'rgba(255,248,244,0.42)';
      c.beginPath(); c.arc(-0.0015, Y(0.0735), 0.0018, 0, AN); c.fill();

      // mouth: small and soft, no heavy lipstick
      var my = Y(0.055);
      if (mouthMode === 'open') {
        c.fillStyle = '#96475e';
        c.beginPath();
        c.moveTo(-0.012, my + 0.004);
        c.quadraticCurveTo(0, my + 0.007, 0.012, my + 0.004);
        c.quadraticCurveTo(0.009, my - 0.011, 0, my - 0.012);
        c.quadraticCurveTo(-0.009, my - 0.011, -0.012, my + 0.004);
        c.closePath(); c.fill();
        c.fillStyle = '#e193a0';
        c.beginPath(); c.ellipse(0, my - 0.008, 0.0062, 0.0035, 0, 0, AN); c.fill();
        c.strokeStyle = '#9d5064'; c.lineWidth = 0.0020;
        c.beginPath(); c.moveTo(-0.012, my + 0.004); c.quadraticCurveTo(0, my + 0.007, 0.012, my + 0.004); c.stroke();
      } else if (mouthMode === 'o') {
        c.fillStyle = '#96475e';
        c.beginPath(); c.ellipse(0, my - 0.002, 0.0068, 0.0088, 0, 0, AN); c.fill();
        c.fillStyle = '#e193a0';
        c.beginPath(); c.ellipse(0, my - 0.005, 0.0038, 0.0030, 0, 0, AN); c.fill();
      } else if (mouthMode === 'sad') {
        c.strokeStyle = '#a65a6f'; c.lineWidth = 0.0021;
        c.beginPath(); c.moveTo(-0.011, my - 0.003); c.quadraticCurveTo(0, my + 0.004, 0.011, my - 0.003); c.stroke();
      } else if (mouthMode === 'neutral') {
        c.strokeStyle = '#a65a6f'; c.lineWidth = 0.0020;
        c.beginPath(); c.moveTo(-0.009, my); c.quadraticCurveTo(0, my - 0.0025, 0.009, my); c.stroke();
      } else {
        c.fillStyle = 'rgba(214,128,142,0.32)';
        c.beginPath(); c.ellipse(0, my - 0.0045, 0.0078, 0.0032, 0, 0, AN); c.fill();
        c.strokeStyle = '#a65a6f'; c.lineWidth = 0.0022;
        c.beginPath(); c.moveTo(-0.012, my + 0.002); c.quadraticCurveTo(0, my - 0.0065, 0.012, my + 0.002); c.stroke();
        c.fillStyle = 'rgba(255,250,250,0.45)';
        c.beginPath(); c.ellipse(0, my - 0.006, 0.0055, 0.0014, 0, 0, AN); c.fill();
      }
    }

    var faceKey = '';
    function setFaceMaps(eyeLMode, eyeRMode, mouthMode, browUp, browTilt) {
      var key = eyeLMode + '|' + eyeRMode + '|' + mouthMode + '|' + browUp.toFixed(3) + '|' + browTilt.toFixed(2);
      if (key === faceKey) return;
      faceKey = key;
      paintFace(eyeLMode, eyeRMode, mouthMode, browUp, browTilt);
      faceTex.needsUpdate = true;
    }
    // wrap the unified face atlas over the front of the head
    function faceDecalGeo(offset, segU, segV) {
      segU = segU || 30; segV = segV || 30;
      var pos = [], uv = [], idx = [];
      for (var j = 0; j <= segV; j++) {
        var v = j / segV;
        var Yv = lerp(FACE_Y0, FACE_Y1, v);
        var lim = headSample(Yv).w * 0.955;
        for (var i = 0; i <= segU; i++) {
          var u = i / segU;
          var X = lerp(-FACE_X, FACE_X, u);
          var Xs = clamp(X, -lim, lim);
          var z = faceZ(Xs, Yv) + offset;
          pos.push(Xs, Yv, z);
          uv.push(u, v);
        }
      }
      for (var jj = 0; jj < segV; jj++) for (var ii = 0; ii < segU; ii++) {
        var a = jj * (segU + 1) + ii, b = a + 1, c = a + segU + 1, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    var faceMesh = H.add(head, faceDecalGeo(0.0018, 30, 30), faceMat, null, null, [1, 1, 1]);
    faceMesh.frustumCulled = false; faceMesh.renderOrder = 4;
    rig.face = faceMesh; rig.faceMat = faceMat; rig.faceTex = faceTex;
    setFaceMaps('open', 'open', 'smile', 0, 0);

    // ---------------------------------------------------------------- hair
    var hairG = H.group(head, [0, 0, 0], 'hair');
    rig.hair = hairG;
    H.sphere(hairG, 0.108, mHairDeep, [0, 0.146, -0.026], [1.045, 0.96, 1.07], 40);
    // crown highlight locks
    addLock(hairG, [[-0.056, 0.210, 0.030], [-0.025, 0.228, 0.020], [0.020, 0.230, 0.018], [0.060, 0.212, 0.026]], 0.022, 0.008, mHairLight, { ref: [0, 1, 0.2], segs: 16 });
    addLock(hairG, [[0.010, 0.224, 0.024], [0.046, 0.214, 0.038], [0.082, 0.188, 0.040]], 0.018, 0.007, mHair, { ref: [0, 1, 0.2], segs: 14 });

    // bangs (swept, pointed tips just above eyes) — with a dense under-layer so no forehead gaps show
    var bangG = H.group(hairG, [0, 0.154, 0.04], 'bangs');
    for (var ub = 0; ub < 9; ub++) {
      var ux = lerp(-0.074, 0.074, ub / 8);
      var up = [
        [ux * 0.72, 0.215 - 0.154, 0.028 - 0.04],
        [ux * 0.98, 0.194 - 0.154, 0.078 - 0.04],
        [ux * 1.03, 0.166 - 0.154, 0.096 - 0.04],
        [ux, 0.134 - 0.154, 0.090 - 0.04]
      ];
      addLock(bangG, up, 0.036, 0.0075, (ub % 2) ? mHair : mHairLight, { ref: [0, 0, 1], segs: 12, radial: 6, taper: 1.4 });
    }
    var bangs = [
      [-0.082, -0.070, 0.132, 0.028, mHair], [-0.062, -0.050, 0.124, 0.030, mHairLight],
      [-0.041, -0.030, 0.119, 0.029, mHair], [-0.020, -0.010, 0.128, 0.027, mHairLight],
      [0.001, 0.016, 0.133, 0.025, mHair], [0.022, 0.034, 0.123, 0.029, mHair],
      [0.043, 0.054, 0.118, 0.029, mHairLight], [0.064, 0.078, 0.126, 0.028, mHair],
      [0.085, 0.100, 0.114, 0.025, mHairLight]
    ];
    for (var b = 0; b < bangs.length; b++) {
      var bn = bangs[b], bx = bn[0], tx = bn[1], ty = bn[2];
      var pts = [
        [bx * 0.72 - 0, 0.215 - 0.16, 0.028 - 0.04],
        [bx * 0.98, 0.194 - 0.16, 0.078 - 0.04],
        [bx * 1.05 + (tx - bx) * 0.35, 0.166 - 0.16, 0.102 - 0.04],
        [tx, ty - 0.16, 0.096 - 0.04]
      ];
      addLock(bangG, pts, bn[3], 0.0085, bn[4], { ref: [0, 0, 1], segs: 14, radial: 6, taper: 1.8 });
    }

    // long flowing hair (back + outer side curls) on a sway pivot
    var flowG = H.group(head, [0, 0.135, -0.045], 'flowG');
    rig.flow = flowG;
    function fpt(p) { return [p[0], p[1] - 0.135, p[2] + 0.045]; }
    // deep/back layer
    for (var hi = 0; hi < 11; hi++) {
      var hu = (hi / 10 - 0.5) * 2;
      var wv = Math.sin(hi * 2.37 + 0.6);
      var hx = hu * 0.088;
      var raw = [
        [hx * 0.75, 0.205, -0.040 - 0.02 * Math.abs(hu)],
        [hx * 1.0, 0.158, -0.104],
        [hx * 1.28 + 0.018 * wv, 0.072, -0.136],
        [hx * 1.58 - 0.022 * wv, -0.052, -0.152],
        [hx * 1.82 + 0.026 * wv, -0.180, -0.158],
        [hx * 2.02, -0.315, -0.142 - 0.02 * wv],
        [hx * 2.14 + 0.040 * wv, -0.400, -0.108 + 0.015 * wv],
        [hx * 2.20 - 0.022 * wv, -0.455 + 0.07 * Math.abs(hu), -0.072]
      ];
      addLock(flowG, raw.map(fpt), 0.066 - 0.010 * Math.abs(hu), 0.028, mHair, { ref: [0, 0, 1], segs: 22, radial: 6, taper: 2.4 });
    }
    // outer light layer
    for (var hj = 0; hj < 8; hj++) {
      var uj = (hj / 7 - 0.5) * 2;
      var wj = Math.sin(hj * 2.9 + 1.3);
      var jx = uj * 0.098;
      var raw2 = [
        [jx * 0.8, 0.200, -0.052],
        [jx * 1.12, 0.140, -0.116],
        [jx * 1.52 + 0.024 * wj, 0.045, -0.150],
        [jx * 1.92 - 0.030 * wj, -0.075, -0.158],
        [jx * 2.18 + 0.030 * wj, -0.180, -0.152],
        [jx * 2.36, -0.290, -0.126],
        [jx * 2.52 + 0.048 * wj, -0.380 + 0.05 * Math.abs(uj), -0.086]
      ];
      addLock(flowG, raw2.map(fpt), 0.052 - 0.008 * Math.abs(uj), 0.022, (hj % 3 === 0) ? mHairLight : mHair, { ref: [0, 0, 1], segs: 20, radial: 6, taper: 2.3 });
    }
    // big wavy side curls framing the silhouette
    for (var sc = -1; sc <= 1; sc += 2) {
      var sideLocks = [
        { pts: [[sc * 0.094, 0.185, -0.010], [sc * 0.128, 0.115, 0.020], [sc * 0.158, 0.035, 0.034], [sc * 0.190, -0.045, 0.040], [sc * 0.236, -0.115, 0.038], [sc * 0.214, -0.188, 0.042], [sc * 0.250, -0.252, 0.034], [sc * 0.226, -0.312, 0.022]], w: 0.050, m: mHair },
        { pts: [[sc * 0.102, 0.190, -0.035], [sc * 0.148, 0.105, -0.045], [sc * 0.188, 0.020, -0.048], [sc * 0.230, -0.065, -0.036], [sc * 0.252, -0.145, -0.026], [sc * 0.282, -0.205, -0.038], [sc * 0.258, -0.275, -0.030], [sc * 0.288, -0.335, -0.048]], w: 0.048, m: mHairLight },
        { pts: [[sc * 0.086, 0.190, 0.025], [sc * 0.110, 0.135, 0.060], [sc * 0.118, 0.060, 0.070], [sc * 0.132, -0.020, 0.074], [sc * 0.122, -0.100, 0.074], [sc * 0.146, -0.170, 0.062], [sc * 0.134, -0.245, 0.046]], w: 0.034, m: mHair }
      ];
      for (var sl = 0; sl < sideLocks.length; sl++) {
        addLock(flowG, sideLocks[sl].pts.map(fpt), sideLocks[sl].w, 0.021, sideLocks[sl].m, { ref: [0, 0, 1], segs: 20, radial: 6, taper: 2.1 });
      }
      // thin face-framing wisp
      addLock(flowG, [[sc * 0.080, 0.170, 0.050], [sc * 0.094, 0.118, 0.078], [sc * 0.090, 0.060, 0.086], [sc * 0.102, 0.005, 0.082], [sc * 0.096, -0.048, 0.070]].map(fpt), 0.015, 0.009, mHairLight, { ref: [0, 0, 1], segs: 14, radial: 5, taper: 1.9 });
    }

    // thick braid over her left shoulder (x +), tied with ribbon bow + tail
    var braidG = H.group(head, [0.104, 0.095, 0.016], 'braid');
    rig.braid = braidG;
    var braidRaw = [[0, 0, -0.008], [0.016, -0.070, 0.050], [0.028, -0.155, 0.096], [0.040, -0.255, 0.116], [0.042, -0.365, 0.122], [0.034, -0.465, 0.110], [0.028, -0.525, 0.096]];
    var braidCurve = new T.CatmullRomCurve3(braidRaw.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }), false, 'catmullrom', 0.5);
    var lobeCount = 23;
    var upV = new T.Vector3(0, 1, 0), q = new T.Quaternion(), tanV = new T.Vector3(), posV = new T.Vector3();
    for (var li = 0; li < lobeCount; li++) {
      var lt = (li + 0.5) / lobeCount;
      braidCurve.getPointAt(lt, posV);
      braidCurve.getTangentAt(lt, tanV).normalize();
      var sideV = new T.Vector3().crossVectors(tanV, new T.Vector3(0.15, 0, 1)).normalize();
      var off = (li % 2 === 0 ? 1 : -1) * 0.0068;
      var matLobe = (li % 2 === 0) ? mHairLight : mHair;
      var lobe = H.sphere(braidG, 0.0205, matLobe, [posV.x + sideV.x * off, posV.y + sideV.y * off, posV.z + sideV.z * off], [1.08, 1.56 - lt * 0.22, 0.95], 16);
      q.setFromUnitVectors(upV, tanV);
      lobe.quaternion.copy(q);
      lobe.rotateZ((li % 2 === 0 ? 1 : -1) * 0.52);
    }
    // braid end bow + tail
    var braidEnd = braidCurve.getPointAt(1);
    var braidEndG = H.group(braidG, [braidEnd.x, braidEnd.y - 0.004, braidEnd.z], 'braidEnd');
    H.sphere(braidEndG, 0.021, mRibbon, [0.022, 0.004, 0], [1.25, 0.7, 0.55], 16);
    H.sphere(braidEndG, 0.021, mRibbon, [-0.022, 0.004, 0], [1.25, 0.7, 0.55], 16);
    H.sphere(braidEndG, 0.011, mSash, [0, 0, 0.008], [1, 1, 0.7], 12);
    H.sphere(braidEndG, 0.006, mGold, [0, 0, 0.016], [1, 1, 0.6], 10);
    addLock(braidEndG, [[-0.012, -0.005, 0.002], [-0.035, -0.06, 0.005], [-0.022, -0.125, 0.0], [-0.05, -0.185, -0.006]], 0.022, 0.007, mRibbon, { ref: [0, 0, 1], segs: 14 });
    addLock(braidEndG, [[0.012, -0.005, 0.002], [0.038, -0.065, 0.005], [0.025, -0.135, 0.0], [0.052, -0.195, -0.006]], 0.022, 0.007, mRibbon, { ref: [0, 0, 1], segs: 14 });
    addLock(braidEndG, [[-0.004, -0.015, -0.004], [-0.02, -0.09, -0.004], [-0.005, -0.17, -0.012], [-0.032, -0.235, -0.02]], 0.032, 0.014, mHairLight, { ref: [0, 0, 1], segs: 14 });

    // ---------------------------------------------------------------- hat (tilted on her right / screen left)
    var hatG = H.group(head, [-0.064, 0.228, 0.008], 'hat');
    hatG.rotation.set(-0.10, 0.05, 0.40);
    H.cyl(hatG, 0.064, 0.069, 0.054, mSash, [0, 0, 0], null, 36);
    // top disc + gold piping
    H.cyl(hatG, 0.061, 0.064, 0.010, mSash, [0, 0.031, 0], null, 36);
    H.torus(hatG, 0.063, 0.0046, mGold, [0, 0.035, 0], [Math.PI / 2, 0, 0], AN, 40);
    H.torus(hatG, 0.069, 0.0038, mGold, [0, 0.012, 0], [Math.PI / 2, 0, 0], AN, 40);
    H.torus(hatG, 0.069, 0.0042, mGold, [0, -0.024, 0], [Math.PI / 2, 0, 0], AN, 40);
    // fluffy white fur trim around rim
    var fur = H.torus(hatG, 0.067, 0.017, mWhiteSoft, [0, -0.027, 0], [Math.PI / 2, 0, 0], AN, 44);
    for (var fp = 0; fp < 26; fp++) {
      var fa = fp / 26 * AN;
      H.sphere(hatG, 0.0125, mWhiteSoft, [Math.cos(fa) * 0.067, -0.030 + Math.sin(fa * 3) * 0.002, Math.sin(fa) * 0.067], [1.15, 0.9, 1.15], 10);
    }
    // gold diamond studs along the top band
    for (var sd2 = 0; sd2 < 8; sd2++) {
      var sa2 = sd2 / 8 * AN;
      H.sphere(hatG, 0.0055, mGold, [Math.cos(sa2) * 0.0685, 0.010, Math.sin(sa2) * 0.0685], [0.9, 0.9, 0.6], 10);
    }
    // hat front badge with Qwen glyph
    makeDiamondBadge(hatG, [0, 0.004, 0.0705], 0.031, mBadge, { spikes: true });

    // white ribbon bow + hanging tassel beside the hat (screen left)
    var hatBow = H.group(head, [-0.103, 0.186, 0.050], 'hatBow');
    hatBow.rotation.set(0.05, 0.25, 0.70);
    H.sphere(hatBow, 0.021, mWhiteSoft, [0.025, 0.008, 0], [1.30, 0.66, 0.40], 18);
    H.sphere(hatBow, 0.021, mWhiteSoft, [-0.025, 0.008, 0], [1.30, 0.66, 0.40], 18);
    H.sphere(hatBow, 0.012, mGold, [0, 0.006, 0.009], [1, 1, 0.7], 12);
    H.sphere(hatBow, 0.0065, mBlue, [0, 0.008, 0.018], [1, 1, 0.6], 10);
    addLock(hatBow, [[-0.012, 0.0, 0.002], [-0.040, -0.045, 0.008], [-0.020, -0.092, 0.008], [-0.046, -0.130, 0.004]], 0.024, 0.007, mWhiteSoft, { ref: [0, 0, 1], segs: 12 });
    addLock(hatBow, [[0.012, 0.0, 0.002], [0.036, -0.042, 0.008], [0.020, -0.086, 0.008], [0.044, -0.120, 0.004]], 0.024, 0.007, mWhiteSoft, { ref: [0, 0, 1], segs: 12 });
    // tiny gold pattern dots on ribbon tails
    for (var gd = 0; gd < 4; gd++) {
      H.sphere(hatBow, 0.0036, mGold, [-0.03 + gd * 0.008, -0.06 - gd * 0.014, 0.010], [1, 1, 0.5], 8);
    }
    var hatTassel = makeTassel(hatBow, [-0.002, -0.010, 0.006], 0.10, mTasselBlue, { scale: 0.82 });
    rig.hatTassel = hatTassel;

    // dangling earrings
    for (var er = -1; er <= 1; er += 2) {
      var eg = H.group(head, [er * 0.104, 0.056, 0.032], 'earring');
      H.torus(eg, 0.006, 0.0018, mGold, [0, 0.004, 0], null, AN, 10);
      H.add(eg, new T.OctahedronGeometry(0.0105, 0), mGold, [0, -0.022, 0], null, [0.75, 1.25, 0.4]);
      H.sphere(eg, 0.0062, mBlue, [0, -0.023, 0.003], [1, 1.25, 0.65], 10);
      H.sphere(eg, 0.0042, mGold, [0, -0.043, 0], [1, 1, 0.7], 8);
      H.cone(eg, 0.0075, 0.038, mTasselBlue, [0, -0.072, 0], null, 10);
    }

    // ================================================================ ARMS
    function makeArm(side, name) {
      var arm = H.group(torso, [side * 0.165, 0.302, 0], name + 'Arm');
      H.sphere(arm, 0.060, mWhite, [0, 0, 0], [1.0, 0.85, 0.95], 22);
      H.torus(arm, 0.052, 0.0065, mGold, [0, -0.045, 0], [Math.PI / 2, 0, 0], AN, 24);
      H.torus(arm, 0.048, 0.0048, mBlue, [0, -0.060, 0], [Math.PI / 2, 0, 0], AN, 24);
      H.capsule(arm, 0.043, 0.168, mWhite, [0, -0.118, 0], null, [1, 1, 0.95], 18);
      var elbow = H.group(arm, [0, -0.235, 0], name + 'Elbow');
      H.sphere(elbow, 0.040, mWhite, [0, 0, 0], [1, 0.92, 1], 18);
      H.capsule(elbow, 0.036, 0.165, mWhite, [0, -0.100, 0], null, [1, 1, 0.94], 18);
      // outer wide sleeve (dark indigo bell) around forearm
      addShell(elbow, { topR: 0.055, bottomR: 0.108, topY: -0.030, bottomY: -0.215, folds: 8, amp: 0.006, flarePow: 1.28, segU: 44, segV: 8, material: mRobe, phase: side * 0.7 });
      var cuffGold = H.torus(elbow, 0.108, 0.0055, mGold, [0, -0.213, 0], [Math.PI / 2, 0, 0], AN, 44);
      var cuffPale = H.torus(elbow, 0.109, 0.0034, mTasselPale, [0, -0.198, 0], [Math.PI / 2, 0, 0], AN, 44);
      // inner pale lining ring
      H.torus(elbow, 0.095, 0.006, mPorcelain, [0, -0.214, 0], [Math.PI / 2, 0, 0], AN, 40);
      // gold wrist bracelet
      H.torus(elbow, 0.038, 0.006, mGold, [0, -0.200, 0], [Math.PI / 2, 0, 0], AN, 24);
      H.sphere(elbow, 0.008, mBlue, [0, -0.200, 0.040], [1, 0.9, 0.7], 10);

      var wrist = H.group(elbow, [0, -0.205, 0], name + 'Wrist');
      H.sphere(wrist, 0.034, mWhite, [0, -0.034, 0], [0.92, 1.08, 0.62], 18);
      H.capsule(wrist, 0.008, 0.024, mWhite, [-0.034, -0.042, 0.014], [0.5, 0, 0.65], [1, 1, 0.9], 10);
      H.capsule(wrist, 0.0072, 0.030, mWhite, [-0.024, -0.082, 0.012], [0.32, 0, 0.08], [1, 1, 0.9], 10);
      H.capsule(wrist, 0.0074, 0.034, mWhite, [-0.008, -0.088, 0.012], [0.30, 0, 0.02], [1, 1, 0.9], 10);
      H.capsule(wrist, 0.0072, 0.034, mWhite, [0.008, -0.087, 0.012], [0.30, 0, -0.03], [1, 1, 0.9], 10);
      H.capsule(wrist, 0.0068, 0.030, mWhite, [0.023, -0.081, 0.012], [0.32, 0, -0.08], [1, 1, 0.9], 10);
      return { arm: arm, elbow: elbow, wrist: wrist };
    }
    var armL = makeArm(1, 'left');
    var armR = makeArm(-1, 'right');
    rig.armL = armL.arm; rig.elbowL = armL.elbow; rig.wristL = armL.wrist;
    rig.armR = armR.arm; rig.elbowR = armR.elbow; rig.wristR = armR.wrist;

    // long hanging outer-sleeve drapes (attached to shoulder pivot so they frame the gown)
    function makeDrape(side, name) {
      var pivot = H.group(torso, [side * 0.252, 0.298, -0.020], name);
      pivot.rotation.y = side * -0.18;
      var specD = { topY: 0.0, bottomY: -1.03, wTop: 0.185, wBottom: 0.235, zTop: 0.02, zBottom: 0.045, bulge: 0.03, zArc: 0.042, segU: 14, segV: 22 };
      addPanel(pivot, specD, mDrapeMap);
      var tmp = [0, 0, 0], eL = [], eR = [], eB = [];
      for (var v = 0; v <= 20; v++) {
        panelPoint(specD, 0, v / 20, tmp); eL.push([tmp[0], tmp[1], tmp[2] + 0.004]);
        panelPoint(specD, 1, v / 20, tmp); eR.push([tmp[0], tmp[1], tmp[2] + 0.004]);
      }
      for (var u = 0; u <= 10; u++) { panelPoint(specD, u / 10, 1, tmp); eB.push([tmp[0], tmp[1], tmp[2] + 0.004]); }
      H.tube(pivot, eL, 0.0036, mGold, 34, 5);
      H.tube(pivot, eR, 0.0036, mGold, 34, 5);
      H.tube(pivot, eB, 0.0036, mGold, 20, 5);
      // hanging tassel at outer bottom corner
      var tOuter = H.group(pivot, [side * 0.108, -1.018, 0.02], 'drapeTassel');
      makeTassel(tOuter, [0, 0, 0], 0.105, mTasselBlue, { scale: 1.0 });
      // gold cloud ornament near bottom
      H.add(pivot, new T.OctahedronGeometry(0.016, 0), mGold, [0, -0.93, 0.10], null, [1.0, 1.15, 0.3]);
      return pivot;
    }
    rig.drapeL = makeDrape(1, 'drapeL');
    rig.drapeR = makeDrape(-1, 'drapeR');

    // ================================================================ FAN (held in right hand)
    var fan = H.group(torso, [0, 0, 0], 'fan');
    rig.fan = fan;
    var fanHilt = H.group(fan, [0, 0, 0], 'fanHilt');
    rig.fanHilt = fanHilt;
    var FAN_R = 0.238, FAN_A0 = 25 * Math.PI / 180, FAN_A1 = 155 * Math.PI / 180;
    (function () {
      var segA = 30, segR = 8, pos = [], uv = [], idx = [];
      for (var j = 0; j <= segR; j++) {
        var rr = FAN_R * j / segR;
        for (var i = 0; i <= segA; i++) {
          var a = lerp(FAN_A0, FAN_A1, i / segA);
          var x = Math.cos(a) * rr, y = Math.sin(a) * rr;
          pos.push(x, y, 0);
          uv.push((320 + (x / FAN_R) * 540) / 640, 1 - (605 - (y / FAN_R) * 540) / 640);
        }
      }
      for (var jj = 0; jj < segR; jj++) for (var ii = 0; ii < segA; ii++) {
        var a0 = jj * (segA + 1) + ii, b0 = a0 + 1, c0 = a0 + segA + 1, d0 = c0 + 1;
        idx.push(a0, c0, b0, b0, c0, d0);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      var leaf = H.add(fanHilt, g, mFanMap, [0, 0, 0.002], null, [1, 1, 1]);
      leaf.frustumCulled = false;
      // ribs
      for (var r = 0; r <= 7; r++) {
        var ra = lerp(FAN_A0 + 0.05, FAN_A1 - 0.05, r / 7);
        H.tube(fanHilt, [[0, 0, 0.006], [Math.cos(ra) * FAN_R * 0.5, Math.sin(ra) * FAN_R * 0.5, 0.0065], [Math.cos(ra) * FAN_R * 0.965, Math.sin(ra) * FAN_R * 0.965, 0.006]], 0.0016, mGold, 2, 4);
      }
      // guard sticks
      for (var gs = 0; gs < 2; gs++) {
        var ga = gs === 0 ? FAN_A0 : FAN_A1;
        H.tube(fanHilt, [[-Math.cos(ga) * 0.035, -Math.sin(ga) * 0.035, 0.002], [Math.cos(ga) * FAN_R * 0.99, Math.sin(ga) * FAN_R * 0.99, 0.002]], 0.0036, mDarkWood, 2, 5);
        H.tube(fanHilt, [[0, 0, 0.007], [Math.cos(ga) * FAN_R * 0.99, Math.sin(ga) * FAN_R * 0.99, 0.007]], 0.0022, mGold, 2, 4);
      }
      // pivot rivet + handle
      H.cyl(fanHilt, 0.012, 0.012, 0.014, mGold, [0, 0, 0.004], [Math.PI / 2, 0, 0], 16);
      H.sphere(fanHilt, 0.008, mBlue, [0, 0, 0.013], [1, 1, 0.6], 12);
      var ha = 250 * Math.PI / 180;
      H.tube(fanHilt, [[0, 0, 0.001], [Math.cos(ha) * 0.085, Math.sin(ha) * 0.085, 0.001]], 0.0065, mDarkWood, 2, 8);
      H.sphere(fanHilt, 0.009, mGold, [Math.cos(ha) * 0.088, Math.sin(ha) * 0.088, 0.001], [1, 1, 0.8], 10);
      // purple bead + blue tassel under the pivot
      H.sphere(fanHilt, 0.0125, H.fixed(0x7a62c9, { physical: true, roughness: 0.25, clearcoat: 0.5 }), [0, -0.020, 0.006], [1, 1, 0.85], 14);
      H.torus(fanHilt, 0.011, 0.0032, mGold, [0, -0.007, 0.006], [Math.PI / 2, 0, 0], AN, 14);
      var ft = makeTassel(fanHilt, [0, -0.030, 0.006], 0.12, mTasselBlue, { scale: 0.95 });
      rig.fanTassel = ft;
    })();

    // ================================================================ POUCH (千金锦囊, held in left hand)
    var pouch = H.group(torso, [0, 0, 0], 'pouch');
    rig.pouch = pouch;
    // gold chain links from hand to pouch
    for (var cl = 0; cl < 5; cl++) {
      var link = H.torus(pouch, 0.011, 0.003, mGold, [0, -0.012 - cl * 0.024, 0], [cl % 2 ? 0 : Math.PI / 2, 0, cl % 2 ? Math.PI / 2 : 0], AN, 14);
      link.scale.set(1.0, 1.5, 1.0);
    }
    // top ornament ring
    H.torus(pouch, 0.022, 0.0042, mGold, [0, -0.112, 0], [0, 0, 0], AN, 20);
    H.add(pouch, new T.OctahedronGeometry(0.012, 0), mGold, [0, -0.088, 0], null, [1.0, 1.3, 0.5]);
    // pouch body lathe
    var bodyG = H.group(pouch, [0, -0.195, 0], 'pouchBody');
    var pouchProfile = [[0.002, -0.128], [0.042, -0.120], [0.076, -0.090], [0.094, -0.043], [0.094, 0.000], [0.075, 0.038], [0.048, 0.056], [0.032, 0.064], [0.004, 0.066]];
    var pouchLathe = H.lathe(bodyG, pouchProfile, mPouchMap, [0, 0, 0], null, 36);
    pouchLathe.scale.z = 0.82;
    // gold bottom & top piping
    var pRingTop = H.torus(bodyG, 0.033, 0.0055, mGold, [0, 0.063, 0], [Math.PI / 2, 0, 0], AN, 26); pRingTop.scale.z = 0.82;
    var pRingBot = H.torus(bodyG, 0.030, 0.0050, mGold, [0, -0.123, 0], [Math.PI / 2, 0, 0], AN, 24); pRingBot.scale.z = 0.82;
    // emblem decal on front
    makeDiamondBadge(bodyG, [0, -0.018, 0.078], 0.036, mPouchBadge, {});
    // blue drawstring bow at top front
    var pt = H.group(bodyG, [0, 0.050, 0.060], 'pouchTie');
    H.sphere(pt, 0.018, mBlue, [0.026, 0.004, 0], [1.3, 0.7, 0.6], 14);
    H.sphere(pt, 0.018, mBlue, [-0.026, 0.004, 0], [1.3, 0.7, 0.6], 14);
    H.sphere(pt, 0.011, mSash, [0, 0, 0.008], [1, 1, 0.75], 12);
    H.sphere(pt, 0.0055, mGold, [0, 0, 0.015], [1, 1, 0.6], 10);
    H.tube(pt, [[0, 0, 0], [-0.034, -0.032, 0.004], [-0.036, -0.072, 0.0]], 0.0042, mBlue, 10, 5);
    H.tube(pt, [[0, 0, 0], [0.034, -0.032, 0.004], [0.036, -0.072, 0.0]], 0.0042, mBlue, 10, 5);
    // bottom bow + twin tassels
    var pb = H.group(bodyG, [0, -0.124, 0.035], 'pouchBottom');
    H.sphere(pb, 0.022, mBlue, [0.022, 0.004, 0], [1.25, 0.65, 0.6], 14);
    H.sphere(pb, 0.022, mBlue, [-0.022, 0.004, 0], [1.25, 0.65, 0.6], 14);
    H.sphere(pb, 0.011, mSash, [0, 0, 0.008], [1, 1, 0.75], 12);
    H.sphere(pb, 0.006, mGold, [0, 0, 0.015], [1, 1, 0.6], 10);
    makeTassel(pb, [0.018, -0.018, 0.004], 0.125, mTasselBlue, { scale: 0.95 });
    makeTassel(pb, [-0.018, -0.018, 0.004], 0.105, mTasselPale, { scale: 0.9 });

    // ================================================================ BUBBLE TEA CUP (appears for sip)
    var cup = H.group(torso, [0, 0, 0], 'teaCup');
    cup.visible = false;
    rig.cup = cup;
    H.cyl(cup, 0.044, 0.034, 0.118, cupGlassMat, [0, 0, 0], null, 22);
    H.cyl(cup, 0.039, 0.032, 0.094, teaMat, [0, -0.010, 0], null, 20);
    H.cyl(cup, 0.046, 0.046, 0.010, H.fixed(0xf2e9db, { roughness: 0.45 }), [0, 0.062, 0], null, 24);
    H.sphere(cup, 0.044, H.fixed(0xf2e9db, { roughness: 0.38 }), [0, 0.069, 0], [1, 0.36, 1], 22);
    H.tube(cup, [[0.014, 0.072, 0.004], [0.022, 0.115, 0.006], [0.032, 0.158, 0.004]], 0.005, mBlue, 6, 8);
    for (var bpl = 0; bpl < 12; bpl++) {
      var ba = bpl * 2.4, br = 0.010 + (bpl % 4) * 0.007;
      H.sphere(cup, 0.0065, H.fixed(0x2b1d1a, { roughness: 0.25 }), [Math.cos(ba) * br, -0.050 + (bpl % 3) * 0.006, Math.sin(ba) * br], [1, 1, 1], 10);
    }
    H.torus(cup, 0.044, 0.003, mGold, [0, 0.055, 0], [Math.PI / 2, 0, 0], AN, 24);

    // ================================================================ SPARKLES
    var sparkGeo = new T.BufferGeometry();
    var spPos = [];
    for (var spi = 0; spi < 36; spi++) {
      var spa = spi * 2.39996, spr = 0.32 + ((spi * 37) % 100) / 100 * 0.46;
      spPos.push(Math.cos(spa) * spr, 0.25 + ((spi * 53) % 100) / 100 * 1.35, Math.sin(spa) * spr * 0.7 + 0.08);
    }
    sparkGeo.setAttribute('position', new T.Float32BufferAttribute(spPos, 3));
    var sparkMat = new T.PointsMaterial({ color: 0xcbd6ff, size: 0.028, transparent: true, opacity: 0.0, blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    var sparkles = new T.Points(sparkGeo, sparkMat);
    body.add(sparkles);
    rig.sparkles = sparkles; rig.sparkMat = sparkMat;
    if (H.geometries && sparkGeo) H.geometries.push(sparkGeo);
    H.extraMaterials.push(sparkMat);

    H.applyShadows(root);

    // ================================================================ ANIMATION
    function dr(o, x, y, z, k, dt) {
      var f = 1 - Math.exp(-(k || 12) * dt);
      o.rotation.x += (x - o.rotation.x) * f;
      o.rotation.y += (y - o.rotation.y) * f;
      o.rotation.z += (z - o.rotation.z) * f;
    }
    function drNum(cur, target, k, dt) { return cur + (target - cur) * (1 - Math.exp(-(k || 12) * dt)); }

    var BASE_RARM = [-0.129, 0.0, -0.457];
    var BASE_RELB = [-1.878, 0.0, 0.311];
    var BASE_LARM = [-0.12, 0.0, 0.32];
    var BASE_LELB = [-0.32, 0.0, 0.10];
    var tmpVec = new T.Vector3();

    function tick(dt, time, st) {
      var act = st.action || 'idle';
      var at = st.actionTime || 0;
      var dur = ACTION_DURATION[act] || 2.2;
      var u = clamp(at / dur, 0, 1);
      var em = st.emotion || 'neutral';
      var breath = Math.sin(time * 1.55);
      var tr = {
        bob: 0, spin: 0,
        torsoRX: 0.012, torsoRY: 0, torsoRZ: 0.015,
        headRX: 0.006, headRY: 0.055, headRZ: 0.035,
        armR: BASE_RARM.slice(), armRY: 0.0, elbR: BASE_RELB.slice(), wriR: [0, 0, 0],
        armL: BASE_LARM.slice(), armLY: 0.0, elbL: BASE_LELB.slice(), wriL: [0, 0, 0],
        footL: { y: 0, z: 0, rx: 0, rz: 0 }, footR: { y: 0, z: 0, rx: 0, rz: 0 },
        skirtScale: 1, skirtRX: 0, skirtRZ: 0,
        fanRX: 0.02, fanRY: -0.25, fanRZ: 0.32, fanX: 0, fanY: 0, fanZ: 0,
        pouchRX: 0, pouchRZ: 0,
        drapeX: 0, drapeZ: 0, drapeOut: 0, drapeScale: 1, hairX: 0, hairZ: 0, braidZ: 0,
        eyeMode: 'open', winkR: false, mouth: 'smile', browUp: 0, browTilt: 0,
        cup: false, spark: 0, tasselAmp: 0.12
      };

      // emotion base
      if (em === 'happy') { tr.mouth = 'smile'; tr.eyeMode = 'smile'; tr.browUp = 0.004; }
      else if (em === 'sad') { tr.mouth = 'sad'; tr.browTilt = -0.8; tr.headRX = 0.12; tr.headRZ = -0.04; }
      else if (em === 'angry') { tr.mouth = 'sad'; tr.browTilt = 0.9; tr.headRX = 0.04; }
      else if (em === 'surprised') { tr.mouth = 'o'; tr.browUp = 0.014; }

      // gentle idle life
      tr.torsoRX += breath * 0.010;
      tr.torsoRZ += Math.sin(time * 0.85) * 0.012;
      tr.headRY += Math.sin(time * 0.48) * 0.055 + Math.sin(time * 0.23) * 0.025;
      tr.headRZ += Math.sin(time * 0.72 + 1.1) * 0.02;
      tr.headRX += Math.sin(time * 0.4) * 0.008;
      tr.armR[0] += breath * 0.012; tr.elbR[0] += breath * 0.018;
      tr.armL[0] += Math.sin(time * 0.9 + 0.4) * 0.02; tr.elbL[0] += breath * 0.012;
      tr.fanRZ += Math.sin(time * 1.05) * 0.025; tr.fanRX += Math.sin(time * 0.8 + 0.5) * 0.018;
      tr.pouchRX += Math.sin(time * 1.1) * 0.035; tr.pouchRZ += Math.sin(time * 0.9 + 0.7) * 0.04;
      tr.hairZ = Math.sin(time * 0.95) * 0.016; tr.hairX = Math.sin(time * 0.7 + 0.6) * 0.012;
      tr.braidZ = Math.sin(time * 1.0 + 0.4) * 0.022;
      tr.drapeX = Math.sin(time * 1.05 + 0.3) * 0.012; tr.drapeZ = Math.sin(time * 0.8) * 0.012;
      tr.tasselAmp = 0.10;

      if (act === 'walk') {
        var w = at * 5.6, s = Math.sin(w), cs = Math.cos(w);
        tr.footL.z = s * 0.085; tr.footL.y = Math.max(0, cs) * 0.035; tr.footL.rx = -s * 0.32;
        tr.footR.z = -s * 0.085; tr.footR.y = Math.max(0, -cs) * 0.035; tr.footR.rx = s * 0.32;
        tr.bob = Math.abs(cs) * 0.012 - 0.006;
        tr.torsoRY = s * 0.045; tr.torsoRZ += -s * 0.026; tr.headRY += -s * 0.02; tr.headRX += 0.015;
        tr.armR[0] += 0.045 * Math.sin(w * 2); tr.elbR[0] += -0.035 * s;
        tr.armL[0] += s * 0.06; tr.elbL[0] += -0.04 * Math.max(0, s);
        tr.fanRZ += 0.025 * Math.sin(w * 2);
        tr.pouchRX += 0.075 * Math.sin(w + 1.1); tr.pouchRZ += 0.07 * s;
        tr.skirtRZ = -s * 0.02; tr.skirtRX = 0.012; tr.skirtScale = 1.012;
        tr.hairZ += s * 0.045; tr.braidZ += s * 0.06; tr.drapeX += s * 0.05; tr.drapeZ += s * 0.04;
        tr.tasselAmp = 0.22;
      } else if (act === 'run') {
        var rw = at * 8.3, rs = Math.sin(rw), rc = Math.cos(rw);
        tr.footL.z = rs * 0.12; tr.footL.y = Math.max(0, rc) * 0.06; tr.footL.rx = -rs * 0.45;
        tr.footR.z = -rs * 0.12; tr.footR.y = Math.max(0, -rc) * 0.06; tr.footR.rx = rs * 0.45;
        tr.bob = Math.abs(rc) * 0.032 + 0.005;
        tr.torsoRX = 0.16; tr.torsoRY = rs * 0.07; tr.torsoRZ += -rs * 0.035;
        tr.headRX = -0.09; tr.headRY += -rs * 0.03;
        tr.armR = [-0.32, 0, -0.72]; tr.elbR = [-1.52, 0, 0.38]; tr.fanRZ = 0.46;
        tr.armL = [0.05 + rs * 0.16, 0, 0.42]; tr.elbL = [-0.62 - Math.max(0, rs) * 0.2, 0, 0.12];
        tr.skirtRX = 0.06; tr.skirtScale = 1.035; tr.skirtRZ = -rs * 0.025;
        tr.hairZ += 0.08 + rs * 0.025; tr.hairX = -0.05; tr.braidZ += 0.10; tr.drapeX = -0.10; tr.drapeZ = 0.08;
        tr.pouchRX = 0.18 + rs * 0.08; tr.pouchRZ = 0.10 * rs;
        tr.mouth = 'open'; tr.tasselAmp = 0.30;
      } else if (act === 'wave') {
        var ws = Math.sin(at * 8.6);
        tr.armR = [-0.24, 0.0, -1.62 - 0.12 * ws];
        tr.elbR = [-0.68, 0.10, 0.88 + 0.20 * ws];
        tr.wriR = [0.0, 0.0, 0.34 * Math.sin(at * 8.6 + 0.7)];
        tr.fanRZ = 0.16 + 0.26 * ws; tr.fanRY = -0.12; tr.fanRX = 0.0;
        tr.armL = [-0.14, 0, 0.38]; tr.elbL = [-0.36, 0, 0.10];
        tr.headRZ += 0.09 * ws * 0.5; tr.headRY += 0.04; tr.torsoRZ += 0.02 * ws * 0.4;
        tr.mouth = 'smile'; tr.eyeMode = ws > 0.55 ? 'smile' : 'open';
        tr.skirtScale = 1.015; tr.hairZ += 0.03 * ws; tr.braidZ += 0.04 * ws; tr.tasselAmp = 0.22; tr.spark = 0.14 + 0.08 * Math.max(0, ws);
      } else if (act === 'bow') {
        var bb = pulse(u);
        tr.torsoRX = 0.42 * bb; tr.headRX = 0.20 * bb; tr.headRZ = 0.03;
        tr.bob = -0.02 * bb;
        tr.armR = [-0.24 + 0.12 * bb, 0, -0.52]; tr.elbR = [-1.66, 0, 0.26]; tr.fanRZ = 0.26;
        tr.armL = [-0.08, 0, 0.35]; tr.elbL = [-0.28, 0, 0.08];
        tr.skirtScale = 1.02; tr.skirtRX = 0.03 * bb; tr.hairX = 0.05 * bb; tr.drapeX = 0.05 * bb;
        tr.mouth = 'smile'; tr.eyeMode = bb > 0.65 ? 'closed' : 'open'; tr.tasselAmp = 0.15;
      } else if (act === 'clap') {
        var cl = Math.abs(Math.sin(at * 8.2));
        // fan taps softly against left palm; both hands meet in front of chest
        tr.armR = [-0.52, 0.0, -0.18]; tr.elbR = [-1.72, 0.05, 0.62]; tr.fanRZ = 0.30; tr.fanRX = 0.05;
        tr.armL = [-0.52, 0.0, 0.18]; tr.elbL = [-1.68, 0.0, -0.56 + 0.08 * cl];
        tr.bob = -0.005 + 0.007 * cl; tr.torsoRX = 0.03; tr.headRX = 0.04; tr.headRZ = 0.02 + 0.02 * cl;
        tr.eyeMode = 'smile'; tr.mouth = 'open'; tr.skirtScale = 1.012;
        tr.pouchRX = -0.2; tr.pouchRZ = -0.16; tr.hairZ += 0.015 * cl; tr.spark = 0.16;
      } else if (act === 'talk') {
        tr.headRX += 0.035 + Math.sin(at * 6.2) * 0.04;
        tr.headRY += Math.sin(at * 2.1) * 0.12; tr.headRZ += Math.sin(at * 3.4) * 0.035;
        tr.armL = [-0.34 + 0.08 * Math.sin(at * 5.2), 0, 0.32 + 0.05 * Math.sin(at * 4.3)]; tr.elbL = [-0.86 - 0.12 * Math.sin(at * 5.2), 0, 0.16];
        tr.wriL = [0, 0, 0.18 * Math.sin(at * 6)];
        tr.armR[0] += 0.05 * Math.sin(at * 3.1); tr.elbR[0] += 0.06 * Math.sin(at * 2.4);
        tr.fanRZ += 0.04 * Math.sin(at * 2.9); tr.torsoRY += Math.sin(at * 2.6) * 0.025;
        var talkM = Math.sin(at * 13.5);
        tr.mouth = talkM > 0.05 ? 'open' : 'smile';
        tr.torsoRZ += Math.sin(at * 2.3) * 0.012; tr.tasselAmp = 0.16;
      } else if (act === 'listen') {
        tr.headRZ += 0.20; tr.headRX += -0.05; tr.headRY += 0.10 + Math.sin(time * 0.9) * 0.04;
        tr.armR = [-0.30, 0.0, -0.50]; tr.elbR = [-2.02, 0, 0.44]; tr.fanRZ = 0.38; tr.fanRY = -0.14;
        tr.torsoRZ += -0.025; tr.browUp = 0.004; tr.mouth = 'smile';
        tr.skirtScale = 1.01; tr.braidZ += 0.03; tr.tasselAmp = 0.08;
      } else if (act === 'think') {
        tr.headRZ += 0.12; tr.headRX += 0.06; tr.headRY += -0.10 + Math.sin(time * 0.7) * 0.04;
        // fan lifted to chin / lower face, eyes glancing up
        tr.armR = [-0.36, 0.0, -0.35]; tr.elbR = [-2.12, 0.05, 0.55]; tr.fanRZ = 0.48; tr.fanRY = -0.18; tr.fanRX = 0.04;
        tr.armL = [-0.20, 0, 0.28]; tr.elbL = [-0.52, 0, 0.10];
        tr.torsoRZ += 0.025; tr.headRZ += -0.02; tr.browTilt = 0.22; tr.browUp = 0.003; tr.mouth = 'neutral';
        tr.skirtScale = 1.01; tr.spark = 0.05; tr.tasselAmp = 0.07;
      } else if (act === 'sleep') {
        tr.headRX = 0.24 + Math.sin(time * 1.2) * 0.015; tr.headRZ += 0.14; tr.torsoRX = 0.06 + breath * 0.016;
        tr.armR = [-0.05, 0, -0.38]; tr.elbR = [-1.30, 0, 0.24]; tr.fanRZ = 0.10;
        tr.armL = [-0.08, 0, 0.28]; tr.elbL = [-0.22, 0, 0.08];
        tr.eyeMode = 'closed'; tr.mouth = 'neutral'; tr.browTilt = -0.15;
        tr.skirtScale = 1.015; tr.bob = -0.005; tr.tasselAmp = 0.04;
      } else if (act === 'dance') {
        var dd = at * 5.6, ds = Math.sin(dd), dc = Math.cos(dd);
        tr.bob = Math.abs(dc) * 0.028 - 0.008;
        tr.torsoRZ = 0.10 * ds; tr.torsoRY = 0.08 * Math.sin(dd * 0.5); tr.torsoRX = 0.01 + 0.02 * dc;
        tr.headRZ += 0.10 * ds; tr.headRY += 0.16 * Math.sin(dd * 0.5); tr.headRX += 0.03 * dc;
        tr.armR = [-0.20 + 0.12 * dc, 0, -1.02 + 0.38 * ds]; tr.elbR = [-1.15 + 0.30 * dc, 0, 0.52 + 0.25 * ds];
        tr.fanRZ = 0.42 + 0.44 * ds; tr.fanRY = -0.28; tr.fanRX = 0.04;
        tr.armL = [-0.12 + 0.10 * dc, 0, 0.68 - 0.22 * ds]; tr.elbL = [-0.42, 0, 0.18 + 0.12 * ds];
        tr.footL.z = Math.max(0, ds) * 0.05; tr.footL.y = Math.max(0, ds) * 0.025; tr.footL.rx = -0.18 * Math.max(0, ds);
        tr.footR.z = Math.max(0, -ds) * 0.05; tr.footR.y = Math.max(0, -ds) * 0.025; tr.footR.rx = -0.18 * Math.max(0, -ds);
        tr.skirtRZ = 0.055 * ds; tr.skirtScale = 1.04 + 0.025 * Math.abs(ds); tr.skirtRX = 0.015;
        tr.hairZ += 0.06 * ds; tr.braidZ += 0.08 * ds; tr.drapeZ += 0.07 * ds; tr.drapeX += 0.03 * dc;
        tr.pouchRX += 0.16 * ds; tr.pouchRZ += 0.14 * ds;
        tr.eyeMode = Math.sin(dd * 0.5) > 0.25 ? 'smile' : 'open'; tr.mouth = 'open'; tr.spark = 0.35; tr.tasselAmp = 0.28;
      } else if (act === 'use') {
        tr.torsoRX = 0.045; tr.headRX = 0.12; tr.headRY += -0.10;
        tr.armR = [-0.42, 0, -0.38]; tr.elbR = [-2.05, 0, 0.46]; tr.wriR = [0, 0, 0.22 * Math.sin(at * 5.2)];
        tr.fanRZ = 0.46 + 0.08 * Math.sin(at * 4.2); tr.fanRY = -0.16;
        tr.armL = [-0.30, 0, 0.24]; tr.elbL = [-1.18, 0, -0.16]; tr.wriL = [0.14 * Math.sin(at * 5), 0, 0];
        tr.bob = -0.006; tr.skirtScale = 1.015; tr.eyeMode = 'open'; tr.mouth = 'smile'; tr.spark = 0.14;
      } else if (act === 'pickUp') {
        var pbu = pulse(u);
        tr.bob = -0.17 * pbu; tr.torsoRX = 0.52 * pbu; tr.headRX = 0.13 * pbu; tr.torsoRZ = -0.03 * pbu;
        tr.armL = [-0.30 - 0.34 * pbu, 0, 0.30 - 0.12 * pbu]; tr.elbL = [-0.32 - 0.15 * pbu, 0, 0.10];
        tr.armR = [-0.14, 0, -0.56 - 0.12 * pbu]; tr.elbR = [-1.72 + 0.18 * pbu, 0, 0.28]; tr.fanRZ = 0.36;
        tr.footL.z = 0.02 * pbu; tr.footR.z = -0.04 * pbu; tr.footR.y = 0.025 * pbu;
        tr.skirtScale = 1.045; tr.skirtRX = 0.02 * pbu; tr.hairX = 0.05 * pbu; tr.drapeX = 0.06 * pbu;
        tr.pouchRX = 0.25 * pbu; tr.eyeMode = 'open'; tr.mouth = 'smile'; tr.tasselAmp = 0.16;
      } else if (act === 'ride') {
        tr.bob = -0.19 + Math.sin(at * 5.4) * 0.018; tr.torsoRX = 0.03; tr.torsoRZ = 0.02;
        tr.footL.z = 0.09; tr.footL.y = 0.01; tr.footR.z = 0.05; tr.footR.y = 0.01; tr.footR.rz = 0.18;
        tr.armR = [-0.28, 0, -0.78]; tr.elbR = [-1.55, 0, 0.45]; tr.fanRZ = 0.38;
        tr.armL = [-0.10, 0, 0.56]; tr.elbL = [-0.55, 0, 0.14];
        tr.skirtScale = 1.10; tr.skirtRZ = 0.02 * Math.sin(at * 5.4); tr.headRZ += 0.04;
        tr.drapeScale = 0.87; tr.drapeX = -0.24; tr.drapeOut = 0.14; tr.drapeZ = 0.0;
        tr.pouchRX = 0.12; tr.mouth = 'smile'; tr.eyeMode = 'open'; tr.spark = 0.10;
      } else if (act === 'sit') {
        tr.bob = -0.33; tr.torsoRX = 0.025; tr.torsoRZ = 0.015;
        tr.footL.z = 0.115; tr.footR.z = 0.115; tr.footL.rx = -0.06; tr.footR.rx = -0.06;
        tr.armR = [-0.22, 0, -0.58]; tr.elbR = [-1.55, 0, 0.40]; tr.fanRZ = 0.30;
        tr.armL = [-0.16, 0, 0.40]; tr.elbL = [-0.52, 0, 0.08];
        tr.skirtScale = 1.12; tr.skirtRX = 0.015; tr.headRX += 0.02;
        // gather the side drapes forward/outward and shorten them so they rest beside the lap instead of entering the skirt/floor
        tr.drapeScale = 0.80; tr.drapeX = -0.40; tr.drapeOut = 0.22; tr.drapeZ = 0.0;
        tr.pouchRX = -0.1; tr.pouchRZ = -0.12; tr.mouth = 'smile'; tr.eyeMode = 'open'; tr.tasselAmp = 0.06;
      } else if (act === 'happy') {
        var hp = u;
        var hop = Math.max(0, Math.sin(hp * Math.PI * 3)) * 0.085 * (1 - hp * 0.35);
        tr.bob = hop; tr.torsoRX = -0.035 * Math.sin(hp * Math.PI * 3);
        tr.armR = [-0.26, 0, -1.36 - 0.15 * Math.sin(at * 9)]; tr.elbR = [-0.75, 0.05, 0.72 + 0.15 * Math.sin(at * 9 + 0.6)];
        tr.fanRZ = 0.28 + 0.24 * Math.sin(at * 9); tr.fanRY = -0.14;
        tr.armL = [-0.12, 0, 0.72 + 0.16 * Math.sin(at * 9 + 0.4)]; tr.elbL = [-0.42, 0, 0.16];
        tr.headRZ += 0.09 * Math.sin(at * 8.5); tr.headRX = -0.03;
        tr.footL.y = hop * 0.4; tr.footR.y = hop * 0.4;
        tr.skirtScale = 1.035 + 0.03 * Math.sin(hp * Math.PI * 3) ** 2; tr.skirtRZ = 0.025 * Math.sin(at * 7);
        tr.eyeMode = 'smile'; tr.mouth = 'open'; tr.hairZ += 0.05 * Math.sin(at * 8); tr.braidZ += 0.07 * Math.sin(at * 8);
        tr.drapeZ += 0.06 * Math.sin(at * 8); tr.pouchRX += 0.12 * Math.sin(at * 8); tr.spark = 0.40; tr.tasselAmp = 0.28;
      } else if (act === 'sad') {
        tr.torsoRX = 0.13; tr.headRX = 0.22; tr.headRZ = -0.06; tr.headRY += -0.05;
        tr.armR = [0.02, 0, -0.28]; tr.elbR = [-1.20, 0, 0.20]; tr.fanRZ = 0.06; tr.fanRX = 0.12;
        tr.armL = [0.05, 0, 0.24]; tr.elbL = [-0.16, 0, 0.06];
        tr.bob = -0.008; tr.skirtScale = 1.01; tr.eyeMode = 'open'; tr.mouth = 'sad'; tr.browTilt = -0.8; tr.browUp = 0.003;
        tr.hairX = 0.04; tr.drapeX = 0.05; tr.tasselAmp = 0.04; tr.pouchRX = -0.06;
      } else if (act === 'angry') {
        tr.headRX = 0.04; tr.headRY += Math.sin(at * 16) * 0.075; tr.headRZ += 0.03;
        tr.torsoRZ = 0.04; tr.bob = -0.005;
        tr.armL = [-0.10, 0, 0.52]; tr.elbL = [-0.95, 0, 0.55]; tr.wriL = [0, 0, 0.1];
        tr.armR = [-0.20, 0, -0.50]; tr.elbR = [-1.72 + 0.14 * Math.sin(at * 18), 0, 0.42]; tr.fanRZ = 0.28 + 0.08 * Math.sin(at * 19);
        tr.footR.y = 0.035 * Math.max(0, Math.sin(at * 11)); tr.footR.rx = -0.12 * Math.max(0, Math.sin(at * 11));
        tr.eyeMode = 'open'; tr.mouth = 'sad'; tr.browTilt = 1.0; tr.skirtScale = 1.02;
        tr.hairZ += 0.03 * Math.sin(at * 16); tr.braidZ += 0.05 * Math.sin(at * 16); tr.spark = 0.0; tr.tasselAmp = 0.2;
      } else if (act === 'surprised') {
        var sb = pulse(u);
        tr.bob = 0.07 * pulse(clamp(at / 0.62, 0, 1)); tr.torsoRX = -0.09 * sb; tr.headRX = -0.09 * sb; tr.headRZ = 0.045 * sb;
        tr.armR = [-0.25, 0, -0.78 - 0.25 * sb]; tr.elbR = [-1.22, 0, 0.26]; tr.fanRZ = 0.40 + 0.26 * sb;
        tr.armL = [-0.16, 0, 0.42 + 0.35 * sb]; tr.elbL = [-0.34, 0, 0.10];
        tr.footL.y = 0.03 * sb; tr.footR.y = 0.03 * sb;
        tr.skirtScale = 1.04; tr.eyeMode = 'open'; tr.mouth = 'o'; tr.browUp = 0.015;
        tr.hairZ += 0.04 * sb; tr.braidZ += 0.07 * sb; tr.drapeZ += 0.06 * sb; tr.spark = 0.30 * sb; tr.tasselAmp = 0.25;
      } else if (act === 'click') {
        var cenv = pulse(clamp(at / 0.85, 0, 1));
        tr.bob = 0.028 * pulse(clamp(at / 0.55, 0, 1)); tr.torsoRZ = 0.03 + 0.035 * cenv; tr.headRZ += 0.11 * cenv; tr.headRY += 0.06 * cenv;
        tr.armR = [-0.22, 0, -0.70 - 0.18 * cenv]; tr.elbR = [-1.70, 0, 0.50 + 0.16 * cenv]; tr.fanRZ = 0.34 + 0.22 * cenv; tr.fanRY = -0.20;
        tr.armL = [-0.14, 0, 0.32]; tr.elbL = [-0.40, 0, 0.10];
        tr.skirtScale = 1.02 + 0.015 * cenv; tr.eyeMode = cenv > 0.25 ? 'open' : 'open'; tr.mouth = 'open'; tr.spark = 0.20 * cenv;
        tr.hairZ += 0.03 * cenv; tr.braidZ += 0.05 * cenv; tr.tasselAmp = 0.18;
      } else if (act === 'fan') {
        var fa = at * 2.9;
        tr.armR = [-0.25 + 0.10 * Math.sin(fa * 0.8), 0.0, -0.86 + 0.38 * Math.sin(fa)];
        tr.elbR = [-1.55 + 0.22 * Math.cos(fa), 0, 0.44 + 0.42 * Math.sin(fa + 0.7)];
        tr.wriR = [0, 0, 0.25 * Math.sin(fa * 2)];
        tr.fanRZ = 0.34 + 0.52 * Math.sin(fa + 0.4); tr.fanRY = -0.22 + 0.12 * Math.sin(fa * 0.7); tr.fanRX = 0.03 + 0.06 * Math.sin(fa);
        tr.armL = [-0.12, 0, 0.42]; tr.elbL = [-0.38, 0, 0.12];
        tr.torsoRZ += 0.03 * Math.sin(fa); tr.torsoRY = 0.04 * Math.sin(fa * 0.6); tr.headRY += 0.10 * Math.sin(fa * 0.8); tr.headRZ += 0.04 * Math.sin(fa);
        tr.skirtRZ = 0.02 * Math.sin(fa * 0.8); tr.skirtScale = 1.025;
        tr.hairZ += 0.04 * Math.sin(fa * 0.9); tr.braidZ += 0.06 * Math.sin(fa * 0.9); tr.drapeZ += 0.04 * Math.sin(fa * 0.9);
        tr.pouchRX += 0.07 * Math.sin(fa * 0.9); tr.eyeMode = 'open'; tr.mouth = 'open'; tr.spark = 0.34 + 0.14 * Math.sin(fa); tr.tasselAmp = 0.26;
      } else if (act === 'curtsy') {
        var cb = pulse(u);
        tr.bob = -0.11 * cb; tr.torsoRX = 0.34 * cb; tr.headRX = 0.16 * cb; tr.headRZ = -0.05 * cb;
        tr.armR = [-0.18, 0, -0.88 - 0.16 * cb]; tr.elbR = [-0.62, 0, 0.26]; tr.fanRZ = 0.34 + 0.18 * cb; tr.fanRX = 0.05;
        tr.armL = [-0.26, 0, 0.66 + 0.20 * cb]; tr.elbL = [-0.30, 0, 0.08];
        tr.footL.z = 0.02 * cb; tr.footR.z = -0.065 * cb; tr.footR.rx = 0.18 * cb;
        tr.skirtScale = 1.055 + 0.045 * cb; tr.skirtRX = 0.02 * cb;
        tr.drapeScale = 1.0 - 0.10 * cb; tr.drapeOut = 0.10 * cb;
        tr.hairX += 0.05 * cb; tr.braidZ += 0.08 * cb; tr.drapeX += 0.05 * cb; tr.drapeZ += 0.06 * cb;
        tr.pouchRX += 0.04 * cb; tr.pouchRZ = -0.10 * cb;
        tr.eyeMode = cb > 0.55 ? 'closed' : 'open'; tr.mouth = 'smile'; tr.spark = 0.24 * cb; tr.tasselAmp = 0.16;
      } else if (act === 'spin') {
        var sp = easeInOut(clamp((u - 0.08) / 0.84, 0, 1));
        tr.spin = sp * AN;
        var fl = Math.sin(Math.PI * clamp((u - 0.05) / 0.9, 0, 1));
        tr.bob = 0.025 * fl - 0.008; tr.torsoRX = 0.01;
        tr.armR = [-0.16, 0, -1.05 - 0.10 * fl]; tr.elbR = [-0.58, 0, 0.26]; tr.fanRZ = 0.42 + 0.15 * fl; tr.fanRY = -0.18;
        tr.armL = [-0.08, 0, 0.74 + 0.15 * fl]; tr.elbL = [-0.22, 0, 0.12];
        tr.headRX = -0.03; tr.headRZ = 0.02;
        tr.skirtScale = 1.0 + 0.12 * fl; tr.skirtRX = 0.015 * fl;
        tr.hairX = -0.08 * fl; tr.hairZ = 0.04 * fl; tr.braidZ = 0.10 * fl; tr.drapeX = -0.07 * fl; tr.drapeZ = 0.10 * fl;
        tr.pouchRX = 0.25 * fl; tr.pouchRZ = 0.20 * fl;
        tr.eyeMode = fl > 0.25 ? 'smile' : 'open'; tr.mouth = 'open'; tr.spark = 0.55 * fl; tr.tasselAmp = 0.30;
      } else if (act === 'sip') {
        var sipE = easeInOut(clamp(at / 0.55, 0, 1)) * easeInOut(clamp((dur - at) / 0.55, 0, 1));
        tr.cup = true;
        // left arm lifts cup to mouth; fan lowers to the side
        tr.armR = [-0.10, 0, -0.42]; tr.elbR = [-1.38, 0, 0.40]; tr.fanRZ = 0.16; tr.fanRY = -0.30;
        tr.armL = [lerp(-0.12, -1.04, sipE), lerp(0.0, 0.45, sipE), lerp(0.32, 0.28, sipE)];
        tr.elbL = [lerp(-0.32, -2.90, sipE), 0.05, lerp(0.10, -0.76, sipE)];
        tr.wriL = [0.0, 0.0, lerp(0, 0.25, sipE)];
        tr.headRX += -0.07 * sipE + Math.sin(at * 4.2) * 0.012 * sipE; tr.headRZ += 0.035 * sipE; tr.headRY += -0.02;
        tr.torsoRX += -0.03 * sipE; tr.bob = 0.006 * sipE;
        tr.skirtScale = 1.015; tr.eyeMode = 'smile'; tr.mouth = sipE > 0.45 ? 'o' : 'smile';
        tr.hairZ += 0.02 * sipE; tr.braidZ += 0.02 * sipE; tr.spark = 0.10 * sipE; tr.tasselAmp = 0.10;
      } else if (act === 'wink') {
        var wn = pulse(clamp(at / 1.0, 0, 1));
        tr.armR = [-0.32, 0, -0.36]; tr.elbR = [-2.04, 0.04, 0.58]; tr.fanRZ = 0.46; tr.fanRY = -0.16; tr.fanRX = 0.04;
        tr.armL = [-0.12, 0, 0.34]; tr.elbL = [-0.36, 0, 0.10];
        tr.headRZ += 0.12 * wn; tr.headRY += 0.04 * wn; tr.headRX += 0.02;
        tr.torsoRZ += 0.035 * wn; tr.bob = 0.012 * wn;
        tr.winkR = wn > 0.18; tr.mouth = 'open'; tr.eyeMode = 'open'; tr.browUp = 0.004;
        tr.skirtScale = 1.012; tr.hairZ += 0.03 * wn; tr.braidZ += 0.04 * wn; tr.spark = 0.24 * wn; tr.tasselAmp = 0.14;
      }

      // ---------- apply transforms ----------
      rig.torso.position.y = 1.0 + tr.bob;
      rig.torso.position.x = 0; rig.torso.position.z = 0;
      // the gown shell only follows a fraction of the hip drop, and never dips through the floor;
      // in seated / riding poses the torso sinks into the bell of the skirt instead of the hem sinking into the ground
      rig.skirt.position.y = Math.max(tr.bob * 0.35, 0);
      dr(rig.torso, tr.torsoRX, tr.torsoRY, tr.torsoRZ, 12, dt);
      dr(rig.head, tr.headRX, tr.headRY, tr.headRZ, 12, dt);
      dr(rig.footL, tr.footL.rx, 0, tr.footL.rz, 14, dt);
      dr(rig.footR, tr.footR.rx, 0, tr.footR.rz, 14, dt);
      rig.footL.position.set(0.072, tr.footL.y, tr.footL.z);
      rig.footR.position.set(-0.072, tr.footR.y, tr.footR.z);

      // arms
      dr(rig.armR, tr.armR[0], tr.armR[1] + tr.armRY, tr.armR[2], 12, dt);
      dr(rig.elbowR, tr.elbR[0], tr.elbR[1], tr.elbR[2], 12, dt);
      dr(rig.wristR, tr.wriR[0], tr.wriR[1], tr.wriR[2], 13, dt);
      dr(rig.armL, tr.armL[0], tr.armL[1] + tr.armLY, tr.armL[2], 12, dt);
      dr(rig.elbowL, tr.elbL[0], tr.elbL[1], tr.elbL[2], 12, dt);
      dr(rig.wristL, tr.wriL[0], tr.wriL[1], tr.wriL[2], 13, dt);

      // skirt flare & sway
      rig.skirt.scale.x = drNum(rig.skirt.scale.x, tr.skirtScale, 10, dt);
      rig.skirt.scale.z = drNum(rig.skirt.scale.z, tr.skirtScale, 10, dt);
      dr(rig.skirt, tr.skirtRX, 0, tr.skirtRZ, 8, dt);

      // body spin (used only by the spin action)
      rig.body.rotation.y = tr.spin;

      // hair, drapes, braid, tassels
      dr(rig.flow, tr.hairX, Math.sin(time * 0.55) * 0.03, tr.hairZ, 6, dt);
      dr(rig.braid, 0, 0, tr.braidZ, 6, dt);
      dr(rig.drapeL, tr.drapeX, 0, tr.drapeZ + tr.drapeOut, 6, dt);
      dr(rig.drapeR, tr.drapeX, 0, -tr.drapeZ - tr.drapeOut, 6, dt);
      var drapeSc = drNum(rig.drapeL.scale.y, tr.drapeScale, 8, dt);
      rig.drapeL.scale.set(1 + (1 - drapeSc) * 0.28, drapeSc, 1 + (1 - drapeSc) * 0.18);
      rig.drapeR.scale.copy(rig.drapeL.scale);
      for (var ti = 0; ti < tassels.length; ti++) {
        var tg = tassels[ti];
        tg.rotation.x = Math.sin(time * 1.7 + ti * 1.37) * tr.tasselAmp * 0.6;
        tg.rotation.z = Math.sin(time * 1.45 + ti * 0.83) * tr.tasselAmp;
      }
      rig.hatTassel.rotation.z = Math.sin(time * 1.5 + 0.6) * (tr.tasselAmp + 0.06);
      rig.fanTassel.rotation.z = Math.sin(time * 1.8 + 0.2) * (tr.tasselAmp + 0.04);

      // ---------- face (single unified atlas; redraw only on state change) ----------
      var bt = fract(time * 0.31 + 0.12);
      var blink = bt > 0.962;
      var eyeLMode, eyeRMode;
      if (tr.winkR) {
        eyeLMode = tr.eyeMode === 'smile' ? 'smile' : 'open';
        eyeRMode = 'closed';
      } else if (tr.eyeMode === 'smile') {
        eyeLMode = eyeRMode = 'smile';
      } else if (tr.eyeMode === 'closed' || blink) {
        eyeLMode = eyeRMode = 'closed';
      } else {
        eyeLMode = eyeRMode = 'open';
      }
      setFaceMaps(eyeLMode, eyeRMode, tr.mouth, tr.browUp, tr.browTilt);

      // ---------- props follow wrists ----------
      // must refresh world matrices after changing arm rotations
      rig.wristR.updateWorldMatrix(true, false);
      tmpVec.set(0, -0.060, 0.010);
      rig.wristR.localToWorld(tmpVec);
      rig.fan.position.copy(rig.torso.worldToLocal(tmpVec));
      rig.fan.position.x += tr.fanX; rig.fan.position.y += tr.fanY; rig.fan.position.z += tr.fanZ;
      dr(rig.fan, tr.fanRX, tr.fanRY, tr.fanRZ, 12, dt);

      rig.wristL.updateWorldMatrix(true, false);
      tmpVec.set(0, -0.074, 0.004);
      rig.wristL.localToWorld(tmpVec);
      var handLp = rig.torso.worldToLocal(tmpVec.clone());
      rig.pouch.position.copy(handLp);
      // pouch hangs naturally from the hand with a slight pendulum
      rig.pouch.rotation.x = drNum(rig.pouch.rotation.x, tr.pouchRX, 6, dt);
      rig.pouch.rotation.z = drNum(rig.pouch.rotation.z, tr.pouchRZ, 6, dt);
      rig.pouch.rotation.y = 0;
      rig.pouch.visible = !tr.cup;

      // cup follows left hand during sip, upright in torso space
      rig.cup.visible = !!tr.cup;
      if (tr.cup) {
        rig.cup.position.copy(handLp);
        rig.cup.position.y += 0.005; rig.cup.position.z += 0.012;
        rig.cup.rotation.set(0.05, 0.0, -0.10);
      }

      // sparkles
      rig.sparkMat.opacity = dampNum(rig.sparkMat.opacity, clamp(tr.spark, 0, 1), 8, dt);
      rig.sparkles.rotation.y = time * 0.35;
      rig.sparkles.position.y = Math.sin(time * 1.2) * 0.03;
    }

    function dampNum(a, b, k, dt) { return a + (b - a) * (1 - Math.exp(-k * dt)); }

    return {
      root: root, rig: rig, tick: tick, H: H,
      actions: ARCHETYPES.qwen.actions,
      bubbleOffset: new T.Vector3(0, 1.98, 0),
      applyPalette: function (p) { return H.applyPalette(p); },
      dispose: H.dispose
    };
  }


/* ===== 56b_qwen_chibi_face.js ===== */

// Auto-generated by tools/make_chibi_face_decal.py - do not edit by hand.
// Face decal derived from the 千问大小姐 chibi illustration by ZipZipPipe (CC BY-NC-SA 4.0).
// Source ROI 166x96 px at (212,210), upscaled 3x. eye centers (251,247) / (344,249), sep 93 px.
var QWEN_CHIBI_FACE_DECAL = 'data:image/webp;base64,UklGRsR9AABXRUJQVlA4WAoAAAAQAAAA8QEAHwEAQUxQSBkwAAABymDcSFKcrvzDBoPvd0RMQJtOz3Z0yE7bTl+Qo2KHohOZFUxSYa2hUxcyFkyslSNj5ZT1JaXReptDU00slIXUKbSpVTO0iCW6kEa0jJmi69GmHLhF2kJl6Ik0JD31cVM9HB/lyKOCh1V5zj+3JrcrJlBxK0Vzuj3phT1KeNILepiPW3SFG7iy4rI6rVMt+/+bSJLUmVXDzPMQywyvwMwMt6F32Bsz72k+PcwMN2baO3PD8HRWZoTt/HwybUmWHU77JkVEBC1Iduu20uGuIhk2cuOHKB6QIAj/+cO23ZUS6f/2rqpdiZzNo5gTRlS0c5vJkilQwJxjMzlPT+oeRZugTpOTikTtPMmIjW0OnUA7zStZBQELqqjjqL3WrhIoXue/Z60VEbBoW6kb3Tuvli5jTCoBidFMv2S4Ra52dPf0ohgZZRSc7ZRyGTcYkVc5uHl6uTuq5ZwlyqjSztkdKTRbpoebo4oXy4Dw3CBHqnUdOmIkkyCwoa5aOjj9pdA4uZuLSCwW60vPtjl8qIeTRkBkgx0UDkO9J0xkEpwE3l7awegZkKmcPEeOHjdhovcQBwVnBbVe3hMnTbBtjh/nPdLTQY6W0uAF3gzBddzsBX7zMc6jC9mssU784FM+MrnSZfS0Ob7zFrDZ41wFscywf5nz2Fl+C83FZsskhM6dNsqeQ4VFg3LonKXBNMCfIaQsOGjpvNGOikGpfGYvCSIBJHjpbFBahsJx9LylQWLp2SZpL1nRoPrRy1Fr6ZrVjCUwkUmJuuAXpw6zV8h4jh9UAMNfilm/LiFpbfTLP1JhCDTJ7YZNfTFYl5i0xsaZsDYpftUrU70EDgBy2c3vleeJGeqxy9ft2bdr5y6Mu8mOrUmhfqO05i8Cg8MzKMiYFZuS39i1lzL/8WpkUwI1tXL4/JCkrTvMRWbr3EPJ9nWhvp4cgPykMRdhltBMiUh+k/36l7+iGIH+/re7QydpOIBBBXL3OTHJv//dr8kfkiOmaBBAT92k0N2//b25wGyX8Eu2N2q2u2LAvJgXmRnkZtjP2bg/82jK2387gHI/gcNH/rR6imzwABGX5TxmUdS+Px9MOZCa9mbCDK0l2M1a+5cjh1Pe3n/A5klYWvr+n+kWjVIjWxUGQE1AFZRIfnBYuDerojQ/KyeX5omPcoCVsIzNMxXiRh5EKsAJAbv+fDgrNyf3GKRvm2fPAZi3Iw9Y0c3feaTkRJ656Bi1ZTJKs1lhAct8e9fyUTwHCpWcHyCHYBli3taM8veqKgkBIhIo+ejDwl8sGy5HVXcpnpwFuzJPfVBVTsnHrPDHixwsgrDCj1lVeSWxeQIhFeSDU9k/XjxcMC9vwGw1nWX2seU1EwPeOFz574vk3JmzzEz6H1p94cPM5KCpnkoZPxg8ySs4nrgs/tPHN66d/xc79xk7/btXHaXBy5xe/d2py/Tsv+k5ymyclJ4BVvPZmYKfBU2yF8tMkOdQ/++fNM+saibMxXvxvqLLtXD7xi0i8ia5S65Xnzq4dq6zIEM26LAfI4IIHgGpNd9/e+cauX3/3vn9S53FDWAGliv3FQfO36O3r98iQGyecJN8Se5+9l7K6kkyDgStaj+tSqWDs6N6nt3ltxwARkRm3m5p/u7et0QkEHKf1P9QvX+5i7hBiwAA6p9xo5l8V0e+ayaM+rtgkM4VUm5AbJ9AyDfkwXeX0sJHC5y8P7eaOcMy5ZgXly8c6tEBWUEBANqV79Y+7WptaG5tYYxRRhoedht/yAvQDiJQLz3yZQdpqaetnbQ2O9jVEtTL/v51J0XLzfZJKWmgnfqmCymxPk79WtpyTiY4L/75wWS/7blgnt3raBeY90Ovsau9s4sykbTtqYm0HAtCIIMHiNCszP3BaOh6TBnAD4Wr3MwQzJDK1X+NSLkNDqRPmLG3u+la/hYfeX/vD64xxZfLN47BDvTyglv4sYa1mmVvxmlbxqVR0lyRNFbG8fJBAJTnyNik6fhazWKcVI9c95kQkrnyn7dClHGauslE6/Jjx2rBxVnF9x+0MacbvsyJm+allHFAMqGD0CMuuWdUSdNaXWeddV7pRQyPqg/qZg5RKWw9EQJAlF4zde88+cb2mVm5tR674bMhJHJVI+aqF1EpQVERs7KE0KspSaEs6IWRSHtTmjOqXXj5wydfFmzydUDfUjOQDupPCBwP7pElzWvVXsPiVI36+msFO/1cBDlvw4nwaNXmMG97wfUjnVur6daqxwPIOGIpV6LlKGLVTFZdWU6z9vrhXgv+Myo/Nqms2URqDwe6WnMg178AcIs4IaJzawFgAGKszQwaKOuYvBolmbXGtds+EyikcxWgJCLW2cq66NdZwf2x7WTAM9WQGboDZx+aSEd5tDtWlyJ0UHo4Wa9AiLhNO8pCtWJUm8yWIXA8eMSe6jSpdnYLJyAEM9xj0Fy5wmAj7EFe3lUVg+8n3Fpc/HYUXPmv3kQ6K2I8rIBCkM+y2JBgx4FCy3iQPFoZHGRsSPxpKaii8IgdnOCdCvsRaJ35bq1BLMvm4xLHS4LQQdmhx4yWyqSxco4KA+BBDk+LtbBQaOU5IICXUj9BG1LaYSLE0F1fHO4u4/EjZDlp9IvL/IaibYKZwUCM+taLKbHTHMX8KWRQg0RkcND45z3osVTwxD28uL7bOCgBDF09eqgvDusHCAhnm0qivQQ5L8iwVvVXf3rgDdEdpFDL+xdN+MfTbm5c/u+5qzdNV4grxcRyksmZAIwS3ubcPgGFjUYH4BgMctIlX7jxmHWF2qyclSYpXZCA+nhp7R3g5SzhDqop2zCGQ13HA+QHrKT/S77OW4H6pW3a7VPZYlLtd+ZBSG789NGXV/0GjYUBGvG4XY7uJO4JHzz4PEs3yRHJYz/iuHVvT6Oq/Y103XRUCJKtu2Bjbp9Dn7aJO77/sM2nFQJW85QLGE/FTn08/79lv0VTUYAWOW7HEFve+PBu/rppCjPkwEMihJlVsHE4vFbNo5sFmxGhSmbBJBkW7XOtXvSdifdptd147aeBsyuCa46VcpOC+uiR63asLg0vajCRuuxYbznqe8/kAPo9xiwsQIQUeKW9iztQB5XcJt0+qgK9diGkdc0OAUxubODaPj2EHreDHMlSREkbIYaraXFm37sgk1wO899V1blWt7T4i2UOekLozXTdNCextEbOD9RBwGx3xCSZD4T2UczM74GwuNNvWcs5mUI1BKhrdghgcsOsndXXX81HqndgCKLKO0yEPLxZuMPPRa1UkDmvEKLLOtbanxgdvjsKIeTxTfNyOAC7hdsOnzqdsdFHjloNA6N93Bbag2CcXHDxuyKsazgbbIxmnuyQiPpwBvDqnWdSHqEewuBdCd97ojO2WU9BFUwTFq4Zw4Fb6JGvTOTrnH60GpLXdJiVQQAbcOYPFSi5YdQ7vX/lnWbdoeB48YAq//K3T0wESkM1HPS1C4iXAVEgR2U7Cm89RuoSI/qJEioKDV/kb5jtNUJXZTLzdgZMdUDdQTbk9vFgA0vi9nkOPFa1akO8U2vPC16Lq20CJTeseqf3wxv7qVLByyliMJ57ZCIdJShkZqG164AW8ZuZCRxVDZkdn3Gzx0Rop743Lng1YOHT+2XbZntHVohov5G7fqoCFdqK28f5tI/xL590M9HIBAUG1seIqIo1Y6dKiVWkUiSEUAa90jvmIA+cf9Vk1lNoP2XiQXLiyWYTaYGEcWrqQjVyvl+8KwrvuIK6HpOBWickRgZPPnvzRe+lqV/r25seP6ktiMOFtuX2CZtIyCJtMpXBACU3NpIT41rfDOynSqS+za3v1rf+6y+JISxogSeylfrgbwAZtkvyiK0hzNhqFkoEEoCfJWOvQd/R/GXZzjnDZm06cqKg9Hqn6V5W3DTHfhLy26Yx2sejQcQqVCHhEHvs5c5yahE7OW7Lm4Url0SIdJfxfQpByQ1Ru3SA/ZSokXjCnP/Td3fVna0oJZk7Z0uftSSlODwqXiYJCmOgVDHUjUMIA5C5zU44egd3+fTbYpz3dDEwsrZrWZv9hjmOmB8YAkkZn5vI/cKN0/tJyG+bvgKkfUAICkmHmGPQ4iTUs1p2vOhmouOoClcu7DgZ7SXI+hboOROznyqldE3vk1bWAbWF8X3pApKp8RZeXiEXhYW1HeTlV5bgcwn8mWvHyji5nbOLFsbG5tSaCOTqvOWocJi0j7IfU5Fp+frLx+mlRYKkqZm1PTVAVgdJCG0fk0ye/XS6E7KPKIfGv9eJed8Ju2E2H/CQSwuKg1aG+YktvBIcv/ZgPlzz4F9X2NMFYGrIfpUDAPQU/KlJOXe7Oq5l6KZgwmwBNgFAlCBvVSWx5BTiaBVAeo4+dfs10w0l1CLZSaDF+TlZ2QQIzT92vLCoqqbRKuVC+IPIAE+GGJIQ2pj9dLOPWJ8rBa+402b06AlBXEAF230dkOMpUYPgikOI72O/Nw4k+xEJaKa9tmz5F77/0BsIqf/UwHobcl83Q64CkY6TYw/f6nh4J3/9NEyYqRa0CYBUx2ZYcgoxNApG3ejx/nnm2Z9966Py2ehIhhKAMQZRJCZWRyOC/VeYudI/mIUHsLWHrhqtUC5hwwFfo0kcDxQisyRnVMx+WhDnLcjk5gchWYjfxmgCSfPBQj3PU5WDi5sk3b3c1IL3+tLPCHgL1M3LXczLsLHjRo6av/ODFpOx9UEja9f3moiFIBykmYxyRIztRBoR8OXkr8URDkgK+ywYulpZZ0dtgW6sholFbZGubh7DfjRuAhs/YSIdPdJdTcfGFdR20ub6pmaRfa9cgHofGG7ASeZTzpk+/5Ohm+7MATgt3FV465FY5O2P9SbypCrGnZeB0tJb3sM3iNKIcIa/oaJZwIqko3ceUpK0gkVEs0gSSyJW+b9KyVsXGn/4tOid9KIz3zw1YWy/nLZ6priOgr0DcKBZkfnARPSfpeoG7nLQJoAP30SLASCFYjdIo6DhYmV5Weau2c/QAqWd/FpgwAoW9LqPBweg8N2VdZqWHDvBTpayYjh1uRE3NABRT9D7zECJC34y34Hw+Z9bBYjQbuTc+HTRb6Nvo90m8rg82kOuYFq1IPkln7Ujs4qcKD4uoS1pYUHltVZDK4ECKipTdpIWF+YcySi69EPjxQPRfoui/3q+TaIWNXvYtojrqLS3k4lWSfaDXpOx8ZpUZE5+9llCEwAz0SoFgBSKANAowHNluHIgKTQkyM+Tsx4TEg8WFmSR4kMbZys54EctCltNY6NjGItnq2Bj6jUjgh59N6WUANBnfhImJ/2u8kk7xkiPARUqeAaI36bbLCQmQrB3n0ImV5s1iLuoODRsrA6vGCXYRFqf6A3wpJUQqSPkpnpmNLV8uG++mzvd++FDMzoeweMnBhMTg3AECavkeLOJGJheMjIncy2US24FI+0Dhq621qb65k4qpqPVuFC1nLfsH6HMxVULRJdf+6Stub3z60wxuF1u78TcwY0xqW3XIca+S9RWxq7HD9v01j1JH27AT+aT7KeoUO6zpeDGI6zmr4hx5xB6mjVIbER4NAuEpINXDdbu/Vax/dxfoxeZf5wz/9B/8XEp+1wvWh9pOsQqkQmqofGnukyYSZJCyFqNSvrqARNtrLu4mn3SPivh2b6hprIw/8TpU5k70HRkSrVKKQBREZBwmAx/MSwSNqbewOrSqghHzgpO2ZZZwU5VSxoO/3fxw7P3xa9eK4EaGXkQ02NQegAVbvERS8t5ui79pgEtpfdXe6EaZDaqQUpoYVGl2cDpQ+rv/4dlpDOoMz/d/tGv1v+atWNBOD4CB4JKPSz+NAryyKzRQqEcmmWHKhGdC6A9COV5H4qzzzpVMV0PNAoC/CPiYoPmeaHrJahQqJU4FHN2Z5VXnLrUgKKrfJXWGjgtWBUZtTH1ptTaVf9155v/ajMhTalCVQIi1UGMML6w9snjpjZzTRjkxildHe0lNEjfOzFA397a1MhoZ6+JPCpdv2xD6SPxHdxdl49ZJa4hWeJ54kzUMomE/E84fGYOdkUOt6cRoH34GgUuDtLpAAAvKlwLmoIa0FaDisRxasR0krQkpPVySz1t7uquO7rKN7oI12g85A87mU+zn9IbaXFzRoieXroz63Tl8ZOl7yROUjvNCAoPSzpwxWCVo5IQQiTclRYasChKsKBZPvn1+t/8o93YQ9HoSh9EefnuzqooZ//5Sozf8IShr5W84BpW9ECPRv1hV1/I6p3+ySj7rIjx7nH08dvLpI0CXqlhFlwinvOCYuMjAgLXHrxiRDfm0y7aTVrP/y0pgEXGUKqLFUmj2Rq2yteVM3Pi2oNFLCe74MT7H2Wvney1NLPRCL3dRgKQq1w+SGSPQes9ma1Xc7fOd0Qcd2Fr4qNJ1JLxGrXP1syK8sqLDc/UGBHSVIIXS7bOqvaTUqjVm3ODCrfMELfa8BdWRa5K+uvZNtTXtPk9ga8VGZ8p0BaWXBJOhdY0WC66YBwx0qqFU9AwJQqgwj11+kR+YVXNEeDf7Kws//lYZRE9cbKEARNJj7HTNHPrNBEOU18LBH8Ii0lcFzbdyWVFzgM99Dw10AC1ZBkRa4gELLbBbtgBrRsMHz/Oy2VcbH5tJ3Y0m77o27DD4F6ps+/dhgDTqMcllreIjWkdKBywUTcoi0KfPRVRGf1nidIooCqrTKfWts1rhNWnzZL2FGZixI3VMA9zT+MTgf5omAcZ4irjPCNPNPfpA34yn/CXdG+oiZBPVnsplAJaY2qnL14ZlJiCWgS9ogZBOxUQjI608w1DluTwygt9t66CQKRe1YQWNxq6g1rmrU4SIfRZ3gVjSsVUpNtnyU2DV1/cXE7vYYeISqIiwGMaxDrTyUHMLb1Vfz1tYxiJiQryD4TXpthxCIcmvI/6x7jAT+ZHgqG+i3WHikoqqxus0CDMZxnrcgq4Ri4ve3ebDwdgH3GiCdcywGsqhtDnpwgHmspzNPss0DTwm7Ghzx+ZArEIeKtMJ0utM5Gl8fKpY3ACcmhx0cG1E1EMSfiwp0+b7fjJ/MgDB+ZqRxDvRH+lw0uJFyV6c+AZU4LU9ivsvJ29idZyKjFPzmG0gxBPxdAkbf+ZTsCeUkTFNLR0IU4keyc3FceCMr/u7BKbtrPASQRDJPku25CXmH0XUaKVarFuTNU1UCqrRsYYWHzbGm9lJkx39QgpbDIRd3CiB3ytLPBAQ+jzGwUDmmiVoo9Ju6qMqkUM1DS44p3edaxaSXC3lJdfUEiodaaTFVEWaB88SonFEI6bqRujY8N8XTWT16aeKKu88P32otq65CAYIiMVzTVbauzUpcY+qBtTvOmsUc2fF62dPGR5dpOJ6KqDX1wpL1B2I92wJloPhehftsPgcJgD4G3vNw3mqE8PS2dXZpn1phNcnxKbTpYqocZLpyqrsrbPUGsmLQ0NX3/w0uu2MyvrJDEIhsho5megpmPl+pJ7R0IlnR6UE3i2o1kj3cQMKcaulUglsmlA0DNgNg1azrQ2P3ac64jxw10nJJYHz0NqxBkiLe7d3TpTjnl3XwwsSoCeLN5yEU1sU/3XXW/+qx1pMXY9eJH2VoAFyqrLdIiTiJvUxSf24MWXVxQtVrHLV0GJt1t6YulENJ2ie9PD3a3HMbTWGa+kJIWwJWM44bWsJqxyc5Hge6o90KQ3M+JmumMtOH9+FbQaZ+5yoZfQeNGNFKd6FurwVUZYoJkkHxaR///eQiiLH8KBYtaWfGsDKY2qUqylCfuylE7qphNUswC2oUuVJ+Gd6GH2Lx1tRte8e3IpgfIbUVILUe7ZF8RAaeUJsKEwS88zJTGeHHgnFNYZJFKJcq3QB+nkoOZhq+jVD/WNPdZi6n3Y2ml85pdw9hLfgCoV47bcZ8YhkRjdiWV+emLMYVZpmRPd9nQHfrRTuzTkqTAk/r0DEE35gS72E+P+fqsHjyBVpbpPEbQqAZBXeCwICkXSyafpJCJoH4/Lf9t34HzzN1D6z+9QYQw4e4lHSEWtM3NLAXq2WmdkKBuxtFrGe+LHP8MMW6AmQVEhAg/EM+79zj+1Wioia5nXxISCzx+biMVtAXYtnoaGFstlghpE1bNTTKe6gbfpxD7I4sGFj678t+mfv1v/+4vi99K4CPDRPuWRqqqSvvGi5+MlMkBLUbRv6JF7JulCprtBAzz43wZMJ6PZ8WMkLWUbFsfnfGPyh+XRwddLPFqKnpx4MLoB7dA6DIuKjAcjaCkD1CTaKIBQx9kbfv/4v5ebv88wQkj7v97c+ZeLBrGQLT6HDRHSMl6GSB2n69JuSKSTWVUrkQygRdD2z9/HxybnolGXvSODs5d4lHQrJu3twNykWal+rYGt4YAa2Z8kQSFA1Fr3qZ/+wWOvb598Ed33z3548f/QjhgxoMMA5aDQiNLpm82mk1Q6eT77RiAIur+5kJMck/DWUx7/ZBwVnFqKIeXujp5aDc+BjFLn91x1/yse+ROYjF87oPWuQof6yoAXRKnOVjYKoLX/N7lrFidQXEgEZy9xFmk59rpRsC7KaYtmwqc2G4cwKn1HuRaAh/PLeQGX2oLp5KmhFLWZat5KkBTSwNZLPBPpkC4sHG0YQrI7TE7ybsZaBKRqIXTZMXuIWiHjlRoFJrUR0wnwZBov5ybHJryNC0lg0lIiaaKhRuwFiY0RA9f/Gjz5sZ9v0C2PqIetlOYvZEZRmCAppIDFmXmvGUmH1XygDCfkL0BYIKxFA9cN2jAhcj5411tSUpsynZBGLIMofFtSaAlgs8+i0nRrpMW5lTRkOEVhtIhVXW7yPrjEhgnBPTXiY1So7fAF2dpG6aVWCHsC2Hytl0fK7xYgYbE+NiaK87F+QQMVOrUo2OyziFT0nVohLc4Gdv2Rvoyd5UDI+Qhq9KQVs9QmN4pVQoOCzT7r02iSJ7gNfGlWjHcebY74TzQGewRom7VF6SCFb9VI4BgENtqnzNKBncOBGPGwUlekh5x8SxtlmMI19BsRPdiGzT7rmcMkT1S3H+Ubnz50aQI3fSlK2DeGaWz49cI9L4pbc6if2CabctXCRhmk8AffiEnOufitnjGLTN9ApX1AJjhLtc/CJu8MVOr6wu7Cm6/C0pLdNf3MhNFSnyNov5yWsGC0+YFizq7MMlJZ3Yg68If5PPcSCGPi//CvdkNPh0zRwjlIv5+s6nBmd0uJTs/knNVhpYMV5sQvXl/2yEScd8AAu9CyN9eqPdJ1DZUKSK7a8U65VXfcLge6xbdy3jIOAFx9dOlYm2xP93B3xI6LXlUv/mH9Lz9ul7jUWhQARWkAg3ZPVZihCjzxGOl4fxdu2JC/ggOQzd4qGVY62JdEtIUPtvj+36UffaXvI8jNGJNQfpzYBV0AylG829uqONgwnoOxawrqDH1gNw2rx+lTg/7hywt4ylSiFrnSY0r4X8691FmvIiKkQeo0EzlvlvtuyLrbjYVk1wC8PjlP/up7K5evTbsmtskuPJtsISZFJt3fX6iqKM98lssiex0pFU5zktLOfL/Ytm494+MVqXN5AECYs6/qG1RJah0UUdXVv5+8oyC/6rMmJA1Tksuq9kspGyLDghc9w6XPg/grlr59qbnHWL9TEavLQwMUGXIBcsXoiMNX6h+2PFrtxP+ZHeYQ0fk/WJQA0s2mAenHJmm8VoMPbyAC9ivfvYeFqvnz76BByFQhgGqYb0Ryan5BXvG//r6siBsV7ZYjwz7L1VRm/73oP/e7jN09ht7G3KXcMzLQsgJBZ8I5tpzQvRBkxOGl5Iz0X+pefy3mz4+87t2nNgDG3gJcyaxf8nL0n8+1IfZ8Y+6SPhoVTPi7dzt7TYfOo4d4hKKLP3svea6T2/w9niPHviSohtZKxfoJgt1cpJvNXvHBs15G3Jtmxnn06/tK7j7qNv24DufKFOzVClDyAB5Jn9TfTg+fNT/6r5WxsVOPOv8HAY9E1hKB8wg5IEaBAkB7TVrC/FFi93UyEssXRPc0fmVy9vm6h3oz+UCuh6tWgFzgZWxIwgetD68XpqRiHTIPhc4vKaFIBgEcfdneM+zI5R+eGnoBkKal3YvcVFaO+gMf/pbvtqwzd79r6TK2p834fPzI2oVO19uiCAGJ87OO3sf6C4Xd/0bA8YWfV1yv+76pM8BN2HXtefSKzyty/lcrrzSwP/i7/OfP+1KuIAou7BRUHqrtQ4BzNhH0JRr/gqPrdim9yPlZ5z66VI/s+igk4sDvjeM1X32HIHbG5xYpUudnWXW1jhgs2Ft06UsrIOd4vM8l048HW1Zh3TKFUSMezt21XkzBr9ZB3+w79qkVUCqk+lUz1k0ism6bYuyVPGXjWv52iQFBRR/wTSTXNlcUqBLODZG+GJNrkp/Y+CxLEd1PKiUiMRhvVhLpYRS1zQYgoMCHPC6LRsBxkGYiuTahgySjpqN5AHgiOYlhFLURSJtnxr3vm0WAE8kRfi8Io6iREHFzHJ8fddB0DyPb7HLO33skttlBU3Sp1LwfRlFTAZg3StoPQLXLL36j7Kt28zcItZ1C5PSPXHOsOcA9Q25k35uOXtPDMbcoJcPjmwhUPj+if512Seqdzl4zIRPJwdlv+VIQRlGDIO1M9zMARuOAExHhkA5Vrn4OmIypxXDSLAou/hl3Ow3Ttj9eOJEc1qFKa5H5kLuhWMjk7oGH73b2bHDssPe2lBGl1yy053Y12gIlTVQqceDBNSBDGuigobBh4djWAtB7Kv4Aw/HroYnkJLsmaLODeKTf6eg2YcwthAP32Cp03G7tipWpN9v13mZ7IgL8WrFuaRtuw30AMvnNCtfg7Pu9JgvcHMz53ruGhVuICGlPRHsqaOps5QOf6LefmZhmPtV9g+u2aN27yFyACB6Tw/9y5tUNrvXQlopivIqtKdENrvlMAzM/MgsMtf45R6zTaz675QG04dhdZjf+WQ+6Dc3FUV6CjFfIJVtw2hUsvFB8QNEpuigstdI2KJBeR3TlnWbkYuPV/F8uEkPsseu5ptyKKRORh41JFYu2+lnT9LZKGEzULCB4Aw/XmkhzWdJYHrtU3P9eEZUJps703Vxw40Fz9Ts6HyTgVqkVo6aD4AZbC4s7v3gh0/S4Prp3qpsf3CjYjATVC2o+DGCyqaAjBt7VJwkWz35qsqFPsWDouKmbTKSzNNodO8Nx/9Kv3LVoC6QJ4DOS/FmZVW9GGTL7JCWxdM3chhv6xET+WNf/TMMNfYqZExl3/jTkhSHDS7Y4aPB2on3QaebIPgt4Geb8KYxEegel3AwNDL6NaJ+eB3n+WEDdHORPU/H/Rn1FZhPnoe/m/Dvkv8Uh6OyTpEYm01boPB1/6f4cRCz5Mz323Zv3SsM16Ozt8Fh0mon2ib1oJixA7Ubw3v5J7SfbvDnsah2WEmk12iea/FGHn6y7fjRmEjq2OuCRMWU1g5Ic4ydHEJT/zYObucgMwphGyYPF8am2D+1TcyiuT8dIr7AwgzAFJ7cqkZaifbhA2JBY0fnTIzXpACVyuWRASQP5IQm040D2+YA4fyo6TYQ0XkPHVMM0akloC6E4xAGbBRj32k57eik2EwHL8+pqIq8UFsBC/szfUXid9EqPhlSpvuDDVx1+4QjetdKJiLTPhof8mRWXdq0HHZs6IhTsiMPI+Qlpl9ulQyuBJbQ0Bwr8VdjTvIv/0uXX9fSiQuvGNtBOD+MqFAmP35RX8227ifRclxoNKSzJs7YrYOvaggdov3Z0/YLhpwQ8AI8QD4/ff7ZFFJqjK33kzwjT26Zgd4361jul+/x8ro8xOllEdySWN6OTDsjTjbVzdHcg45Mq8Af4hG5tAQN7eBm7ZROMYFrGgV1IqfiAEHr1UFJQSGQY2XDoUrvJvwtl0sZm4POhzSHejUzFiy2zZU9MCBsvVxYfO3GcVF36HpkfDXFi1qbg868ewZ9OFo8u68JGVcfa9b3WX3zZqrqGexhyqhvFWma7lqvOskywblyrtEJ3SmjIXyFgfgD+dVDOEltml53jCqJAe2kCiIE+yFupxoLr0i6hjiFQii1aqTtlpDua0LKOtbrFqhP146OLCYZE1dQ4iOFed56O81LIEoBHISbSidogin9qwDPF/7n/9H+DhEW8cK87sHDK5GumZghqqBUUoUuz5F/SrNKcSGEQ/b51rWK3IS3yrnCHdDhlAiXoqFw7L5bg5ikmiIJbaoq1knbN1K2zj8bXSqF9eM21b4sMIFnM2LVCGBsWDsZSkoWQPmeJKFjaob+VUXihbfOUC77wooZuF2GWCeIYT53iIwOv+5/0JJDspc2HFR79e2PcSk/0ir/fpsJMkzkz28eFjQIkYTupIfMGEorqSEnKUGbCNvJOkLewGbSgyZXKTygqTaFFpm1MaFgCtXIWtksvyvyEnRGpd9CXOZZdItTmE3ltTTWOiGWOQY/JWNgw/W1yEhLWyFbjd41b5tg87G+TkTBmHXw1/5uADOHAWvIRUta62A7G2QKdpXibzITE9WzW84/YZY6httlMMiQ2H4lrVtVeq7xagbPIgt6RrTxz2klcl27TGGcz2Ttpn7CWcKxaqWzOBzTOIpjNc/pPSevLplQrNT3W6YlU4yx2QoB/TU5qsOwuNAbnI1M7OjsoB8yfcoVSJcyQDE5U1oDViq1eRghZ01+wxNRxA+zCfihb9uJogWNsKsYlQU/yxgFd/N6g2LgI/4Ckg0i10lfrDmnlrSjns1GHGu9yv+SUn72K33rZrNSc5WLVzbuo87FOKEEHYzaU1RTH9LmTfyZC3OVBKhlagj4qWkoZ6zQTik43dZIu+4v6DxPd+xizPX9J04RVq0sdSAg5CSfVLMXGOvkff5UWmW7quvwv2lur4qxArtXKicU2BxdVLAXGOhFsLrHZdSbSUBTu1h8grlodVzWHZjoKFm+mzXuu+tON18qDf/X8k1SvNBjrhFM0TtN1qVd7TORBXmg/Ap+1OrNGueg4IQnzGfHSqhD/6N+f9X0Q1a4UGus0g2lYn80FN1q9iVqYkyeJ3OdAJpI6qOTQZ4eXMqp2ZsRz7o4PfD9jdSwl0HGxeXXdRj/2Mz4gOVONfjU6ITYiMirQ1+MZlIsS34OjQ966UK2+BMWidAqq9j0m1ZyackWMgVyNRxmBjav8xZ8Wf1BedKLs3e2z5NYpl4iMfo2JP3Lp+bW/UGNROpegaaDBb8UDqayuRxxwq/HazzBCwQE4L0+5XN/U2NZRm4/PWh1XLngSdSKWqV7DUmK3KGrA52TNC95h4b7yOjHDxpoUfNbq4Sxm/NimciFm9CsSGERDcMjGjFtIrF/dOpmZLhySk7ysvEAVupMPHvpo7O7qcEieoJhmYlINX7Aht9ZECPn+EnJjiyg9Xkyr9E+XbyoXeka/SijAqc+aTc+tKZsgRXLTnVApYE1D87LVq2/v1nqCFTzi96djdPl1BhPrFDuElLylRX7lctEFimT0y9I01Z+TO5mBmwbSM8Lur+B5pP6YvC77SpPl/fs5PzUBn58kIqNffWerdSaOhmsFW2coOSCn7UP5+fdcEBQSrAi7WyxVV4EB9zJmp5Ey9G5ExaZe7zHhRFITMG2PrqFm9MvVmZWWbRXYa2Z7yMUXnSxQ7wjJGWH3Gw0LRZxGJhzuhKQmAKs76rz/JLF3K9FpZAKXYvnXW4xiNbVSBVNaRMjoF7JM9Xr10t+Yh0/nk5bNnr6bRFADbiKXYmk39CYii86KsyY4kcRm9EurGLRs9lgn5qBDDLgNN45VCFBsWr4atYSBBo5WyCX3PjzDhegk+jvvJGInr95A6o6K3cenR7l0aMOq4EgpAw3LZg/BgJvWQUHnOSjoem9HkOqjom8kRP/9papjFgw0yTPKhWjAFWkyIZ7mNayBFpVOpXwcFEzYfu0XwHsAQTrNcnJQoNtzV63fl9pAI/bJmRfGQUEd98nJ0UFBrTsnmHpKA01VKdLUDgqSJ7eqLi82hECyUaVZOihoHWkeDgoSJqmsOolf/FUkSrN0UBCXS8PwOcHSzvZ82rjDIM1STatIc3JQwJBQPng3TB9fxXbSyFAa56CAlDRCuGZBsrNL6IjVUFIRYU4MI9hXB+mo0zbSGAcF0flrdWYSpD/etTecBKk2JlfP0lwuJCA1F0XkqLZbTgr3uf2YfjaGMoJnzzaWlJrEUbxmWSucnd0gXaVaILF5YdICq1eaqxpkRAxYs3yKjDdpFCg7uxLZm7EFvyXytSvNXA2lZkmpEX88JeNHvezs+npyEnSZtVpqOHn1Kx1QzYLdyu9xwrKzy3O8xeHkVaw0XzX0vHDTmVszP2Z/UhnDfyRynjuAyo5xAIslhpNXqdLs70r1UOExNyiefGy6CKx6CAABouIsoDqlQy5mzYL9oxyiI1aqUOlwdtGahUholpNUZUL7pOIBKABTD/ddI/WSqpUOrGYhYEGJAIDkyNMW7iq8/tyXkFPJWJp18r1rVzrMmgV2MAhHkFiDQTuLmC5OOuw3HSFKzBoMzDtMrVv5pETapzKlpfhBivb2rV/6qZ/f3eoCJRfHbNJhcwPhwgMrbhENTlXA1LqVTyrVmIqB7LKsnP03lFF7Cwh1Mo2kTEoXS78cKDKMwD9X2iJhnQAZZadlS7tonE/5FwJcphz8FggI53PLm5W22GfvVkpG2fdPGmflAmA+n1sqbEHfIkDqVqGMsiOZjS8m59NkTYMk7genIT4f46YN6ktP+AXPhRllP+2UgXzZXsmjB9yE+3yqTc+zP4GaBvt7MpzHJHVKlj/4+nyKl0rlQSB5FKA3EJ9PZelBU2oMNg3KJqEAQH2wzkXV1pYeLG3Ow2wa5BDNb9vpYVzokOdMXep1pJPw3lWbHiS16UW7Fbu3EnO35FxpMphI99K4urmnSLyevbmENxaTxm8+PYxfkk78x5Z6Lq0aV2EMemZSUjwXjDGM5RtNitITbMp4EJz5VWdX8wN0JBtVqKd8dwH7+TuOlFUdRwYqgwWhVB+Ngmg9xbwBQDliQWA0OlCZuogxTEQIjQIOPaUUKR1c3Ie4adhzQPeSCb7RpLKX548xhoHfhwjhG00i6Slx6ZMxhu08f9B0l8irpaLfaNJ7h6ynNmMMS/SNJhUbMqoQGFg3xjCi6+DdSe8QGwU7Q89MJCbGsCjn8LumOUBwiUxqFJRFTy3FGMb+DfX0iVFQ8B9xMYbd/lSEc/hd0xxAXSKPJ0qKaRWRNgpkXwbZLhiEe0m8WiE7hy/zzNqE3JJjzQE0HIhwFisO+AQO5gd/7I6rVsJvM3A30jthXDeAjNxph727ANc0k8DVyjujvmS04r/tRINCoXewwI18Xz076yfoWzLeObyd+nEaMTJxJSx2GqEyjdDqCkn0zuBmFAzYObyzU+GLIM0BdnpnNzUZTpqE7hy+CCqrf+i20Dtid1cnpYxRjIPDP/fcQilQSpkVFxvq/qG6srgINwfeiblEhoOs+/9zKTHO4YMS3zrTZCJdHUzkU9bV/qiliZDmJgk2E2odB/S/690KEuliaCKEPmoXiwhjBzORpjOQGCRlDhBjKeQsclfXLFoYE5Zafe/+3Vt3mJmUfv7V/e++p2RwI6Xk/ldwhzKU9Ba7f686NWyMFqTNgd1eZhLnHJ6fkvhWVvbhtAzGjrBUyCy7cPce/epLKsUv2G1bJ/uCSvFLeo+yC2WZAOZyEpmRxrKz3kqcIr1zwfROsfYH7RzexWdJMPVf6U8DgugSEp6cc+Y6ran+lIgEQgjQ82fPUEIpwUgJIdTMgfvZGqAUWzlCKLLGgJQCVhKUXKdncpLDlxD/oAAqcqV/MF3i42LRHPArkDopRGnv7MpczGTuVAsjFidnVbDjRccISgBysrzqFCW2S0pJORw/JlEOjFSwrOTFI7Tg4u5KUTLmbK+UcYMqh+0cnlkeQaL/tp+zN/buo2Ym0zcAfvJmet4xKCygFkjyGculbAB+RBYoA+k1JPQYsPQ3f7IXxEIwcx/Qn7Nt/mM4K6hQWjAHCvdz6M7hLcJ+7NwXmd8CJnLhIuYLr0Ql7z/M3jlEmQRTgbGDKXBggJJQcb1QUsoOs/3JUa/4gt+ihUzkAvYimzvW3rpWDElzoKoKr9BQR+aAkjlRNfWYFbnn17/66Y9/QiT5s1/86te/oQOSjJJf/Exi9eDH5Fe/3hM5y0NNHZwkSoPZa569d9b6qVmAIgDlrKDXvKCY6PBVYVSChESt3rhjz4D87FuwvWTzmqgwgq/gKhodEzTPy6rAUQEUkkSaA1X0noMrF2ugHjphGkyeRHFOoRPB54VAXRIdkB9ZjXXxwS/OmAjmlUM4iU6DCUPVz6Q7pDRITRa5UqMFJkVgROU02ndAfoY9KAsmS2G0k0qpkVhRAEbk3PMnZwI8jgcZlaaCEbAup87esxYsnD9vYH70RBysqkgUTC5NgpWRRLnV3tuuj2pprZf3hEkD9uNl0jeF8fxLqz9vKoPKR0ilCn9IGxFUwRiVMCUoY0ypdUI+Uy4D9WPigq4cvrIUOf4fjH8LAFZQOCCETQAAcCkBnQEq8gEgAT4pEodCoaEJ3MMEDAFCWVu3/ofcvxb+wH9JnxJHf7r+Mf6Qf0DAlmrfvi5vrd6BfL+YD5kOQ+9D4Tlc7he3PMw6e8rnrp/W3sTfsZ1ROc3eDd+KvvD8zfzv5F/vD61/j30f96/wP7Tf3n9vfk5z59m2p38m++v7H+8f5b/m/m784fs75V/mf8L/zf8b7CP5H/Pv8n/ff3e/y3yNdz/FAuX/3fUg7//8z7sPbg++/4PjN/qP+x6s/7t/1/zY6XHy32DPz//tf8T+XH0lf3n/r/0Xpv/M/8//4v9D/qvkO/lv9R/4f+F/znvkevb9yf/p7lv7Hff+dgvdT2VyH+Y93bT/fP9bNVfL465/pondw/azqMSh5xrpQWktwMj9v5MsoVayqsg1vKrI4rZMgZdSvmJCUjenxaQKEj1JLeh6WTaNgm+1U09f5bVhYKVFfqcdI9SmU5gQwlxMdqm9c0Qpg8999d2HEPhE8usVOv/qzDXhgKa9d+UzbNZj6clyR6fykG2A9UYcbMxadtBeMW1wfokHsW/YVZMMozQRuoe48uM3Crn2P61tDVciCN+8SvDTrAa4lUyh8yMLT14CHiEsduRoo+Z8HhpYHl3IDV+zYdk+VkEuAXTbCj6Bk9I0crOpf+1tWlISiIGcceZZqmxUZmwzPM73hhdWmHP1UAPdbPQLWz8dH3FV7O0zlUIcEn6TnwjoNSssk01Ah2XvYr1xReJVYtwt0Rxt9/RFRDw/n1QbtnzubKtAh+7AMnLE+/4T7mdVcqjaKQyqV0V+2lcma8UTEjlm+JbPU0aJ7cXN5UvdypJy2ZvoJOi4NnjbHrZtCUlrM4I1579j7/UHpq/qRgQ4EuzDhC+o3brdGmauPXkw3T7I1SqFQNVw/a+VFBQdvg/oWIPvwz91gDvjZYsgxRsGjXA/S1xnTTpCfoK0XktI/NpFadlwcuIOt+bF1UduliYwvlPLt3/F9Pw8sm5F5q5s3ZE3c4gi72+qt+Z352Y64R2XjHZiKODyv4bXtGcNPg8WJWWnd8By+sKvRZCzRJ+Pv8duapuFy4Iy8geoU3fH0rTnEAFWz5cFX9iIG5qfkkRgA5azX7HnCT7oZOSYFP8hz+r4/VcqxJlaAN+jJJL/e4fJQgzSgwecGPOlSJUYHIGnIZh7CKri4p52jYI7XPLZipocxqyMnbSpJGfSMAMQXxzRXFJ+1/GU5Z10arRv5JHWxBdoi5Z7w2qG1QY/YqJL+EGf2RdHd932unwEpg4reN31hx4J4S9Hu60oc6yfoXpb/MyVtzgpDjsOndA2yrS2Bw0ZVh5aCUOcRrgPN8IefeWgwN4tmnN0R4xKot+AHQN/qSFvCLVvdUJFyz7kzg8eL/67RGSQS9NTL3Ad6zgV13tTF6b6NZrCKonjZFz16C9N8yuXeusWSTHPVqKatPJ8nvB/+UiOGROtgWerViZACkgHVQxOvd2wDzB1eUlQCcwqJ9zrxvCrmC6YVaYzoKJ6UqYRuy/UW27YfFTsVwu0fSCT6OZczWCpjW+OsJ1+9/AMDs69xK1BbVzFKigHgPC2J0kkB5sSJ05vsxyPzzPqdA4v/E25+SzNWtfXwFZLunlUdY61Z1XmduK4oXYsYcASfGGWkuRDGjo4UkORvsC7qvEuPrchWlum9PivqHLGQlGtwAQlac9MztAOmhYJ1bb3W8gVCOMXoym7eE+tX3BRqI20cH9sYsrO5+k+Vk7n0T35SZqjTU3LeMJkhZIEvtRz7QVMgPjiCYMpT+af/FVmevLlAUszgrR/Lamah6X1tFslV/pLbqEBejaptwe6eLtfc9lanRRipgDhV1gwP2F+hYBJJxSicJnqquXEv03EX6ovrcKq8imv6n1RHrjnxgKrQaU7wmqnaOEI+ThKjB2qzYreCxJ76Yc/5895eBHq/BxoFYwzw7DiUcSZmngkc6835CHdlpZ6MghCmkcvBzUYfNY9hrkXqkqxOT5aL0QIG3Tdt54V3DtdQIUCwZsfkOHZ4b+Uq+dp00H91bD7ayvphdunF2VCdQ3gRRBDdnWBsv8qeqkI1KLfWkUL9qhGTEvpGx2hha7ssw0P6USxL22UytbkBMxJfeZgPRuIv/WNf8sFC6V0yxKDGBlIDHbagY9KzxzYd0fD5SvXhlFhQDJUpUNfaNs5sPseVLmvViQv1bnMtxCMsvrHz/3K6a5D+kNMxJVAoxxr854gUHuT52RhNvfP3iF/5emOYgrN8+b2vDO2lha7Z9Crftext1Y4qVY4ulr+hyWbuqLmQedPTtTgwCqFq6uxto8LImCAm1m/XoETW1z74TrztPVX420Es3BYVEXGcvG8CyBabohHJlPApI3wvKNLX/rYI89KulLbyZt0efAC087t/1Ag1/AnX7/H9+Ycpc1w6C1VseiRG9F7/O/7oMB/0Vrun70uu5ktIEb5avIbvnGXHkZT/+hz/oG+0Az53gYq/JlKrc8AUFnaqP5u0TM0ySf/S0wcX4cXKqAme0V/iza1qOhdu9SSdf19OkjA5rLvsYqy21XLDspgOwbt46vNRRifrE2zh/V9fq9HYFi9NBdtDE6G+GBHzU2YivLRIvFPAx3/rigGvXjruUJuakBU2rPKlLais211CX/q3399sdLhVDRBZn3LDgKV9jJleWMBF18wEPT1/ZQfrgmbTEamoTm8kkJlOlATcsT5J8a2SLih+6xabpzssMAa4/leLrVRBfNVGSwVB//ln2mbK+eUHFaRki1ANw8pZ3/J/YpNyjAP+YhyinWD4I1SGc8zw52MnmEDJk6awm5s7OFk2ddQQ0aJbwcF1ebeIeOAkq0tU0RruyQJOGm7omTJI1aoghKhJPyMgWkB+d1rUycOUda+0Z50u79EQsHcn3ygrb6ebdVrsvJFHXETCDPbsjDeUKJDGci1RZRnz1NBzf7RToQG31rk8bnwphVM8zdvLQ2rY6Z89DDGUPc1E0wxoV8Zxrd6SR4O5iRaqszQSifSOri7TbdD3cai8FbO/Ci44376cfusTmyzD1TUlGggYUurGXUm9nyLk+h/iU79f6cbfB7nZGSd+FFzK63WEhMiaCT+b2KDGpL2pPfsNfv2q0UirT6xdTk6Tn7VveFBuTX6aYetE2uKmjW6fDFowX7KKXp/6544/vF/66NwD7u5tHhupg0r2B0AAP71d+T//YBf14fz6fiD/GwtDjnrNNnua07boaFjct+VUd+Bf8SW6XB/51DaIFwWQQ7F8zLXa3oBncEn3L3Ayr9eieTKIJGjr7zLMCwj6GQkRp25QnuatW5f2pI69swipdTm6gJ2DwCrNBSjAnlL+TSWmATLF73ijIF/NVLgDtutHbSI/wAvPmp+eDTDo4X0Wh8ZO6BqZvsnjvYNLfksyRS9339MmD6XKBmgK5R6aM3MFwDrdo3Hs3sFiKRx9o/Ga1ZomXnieU/5XEon5hp9JTu2c3hi/238Sj7dyVtfTUI/J56kkNeQ9RUnlkxtMXGg+/kKZndjhsDBmwIEin2+mkrlNcoCRHsNtBYlAfTjYLnYze+mFcoTndEGgQv/42kzp9Gr531CMATs438oh6Xn05giN7RC7TQzEiiv9pNBhd1zzj4CTdAAidqq2TlnMGxRrXYFp01+Z9OWLv3jEMP3qUWqRgi/yD47XUZBbJu5A2Mb86t3FrV9JnUI5SIKzXEuQGuqjp0pd86RRJumPLokvdXVfOtfXLvkUtS54cL7rNvoMslKII23vl5Axc2jyDbm/zvg8lUcj/aaG1VLeGxxrWSfEaSDaO66WjYyuXdYh04OAvjowB+4c0MA5e1GTs0Bw37EQezv++07Msq8TLoEuItrg4ifa9zNFzsfLK4P88xaGe2eg9OppEJBzLr4TM+sODgATDdfJAWWtkueglS+wn+UKnlYC7ps5IIEjWv91TH7V7dxt7LSnNUiBl+4Fk8bius4J1/e3sYx2V/JAnw9RWkw1riI9xHjEM60ofhXbuJo5LtJmkdv7aOlVDDuWJL84FjwuXis+fj/KTR4znS+jhE+YDmfjhV8WqcICjmioMJxxJGc+lehqcSsz8lCMwjG5ZUyZdDgySZ8MatqoSu6Fxl4ROhV+12T0TJq8J1TDy8D9kyZ0+oHHy1CNiV3odRYyt75GAG5Wb42ST2w9EJ48pvZ3GwboCVDu6kSmnzf2q91pfuYA2RhO3/64gAZdixCdvxGaJgdnjw00n1LKnhecwzOhasp0AyFh6w7ithDklIsbTcV+HBFxZWVzREdIwVbzsn6IBkyq41f+Ux1T506Q9NmX6/Wm1V3awJv1X2NvLsmY93zLL/IdZEo1jFtiOr15mg6I/B3tRKtKe8HZPOoyDQWsSJqDElwHUGScwItiNZiM0Dl3ayCrloejMUuBiKiapmhFwxR/EKO8gqS0wCZd5z9VL2a9MKd6RqaHUT2lWWOIOv4TObPF0x7fZl+g6TSwO6+NBOwwvP9+gZIBHIS8VJQXOHuM0UYGOJqjn7FAlafX4yruGVI3G79PVVQml3gt7Gyh2TwWO4V49N5MUVh7tV45GayKJTjbGhdwudnjK+eNptxqNCguxGBR4ATwB4Qi9Wg1fzzYGkFK4SO/seopR2qL54su+DuRWMp4/WtXFTSraLX4V+r9q0Ci5NIwloV08VYZx4Plc7W+rWpE18Rq/kQMB+0lfcmY6zPIlHMHcuKpRi4ffEqI95CBdYpOFZ6Ddk22qDIRlauE/4amq6dKi5ozJWt5e5oCldDmp5YuaaL5YoDMeK6jlF85HvEny8IARkIfwl62iIv1yms1EyJ9Kt0D9/Cot+sx3H+gqUCnlFn208CwX4O+Wt51LZYQlzgTFJ6WHwyyJMk3j95ii5BQcooxGDAjxQlFdG2rM2z3wkW41Em+zgQhlg0Uh1hr437hEULBx8f0hWd4QlcsJeqF/4saUc7ffVGk/61i0P5rmAVUKBfg0Arvxk//s0dwyFLneLr1S7WLWML6iFLb1e0EHxYLmmi7kJUSoSbmKCAUkWWwRXL1DrVzwzFSniI72Am8jTMgeqDOB07WwSFl7yl1cxTsNoewkjiJoUaEuLlvxShCZhbrsRsdeCM5YOJIUQPZS8WK82extvrRl4OLhuXLxS0uhx6yQTUF0bB0Qsr4xxy3NRu18LGd5SwUWeOvDa+5hG+CFQU1xUOjhAZ9E7BmmYnsnUdr5ej/wnChD/7EJymM+s8WxrFowXIHCDSCBAAAAsEcCZrntU+psq0iyZMd2Hp/Y5JImd2x+wdWlx8Vdjvqv5zz6eh1RmyE+AzRo0/WTDtjB7De7DU3e7bSemrLDkgtiM9PwfuC/03dB//3/CkCvEo/HvJhgV/3Z9kkHdn83HQCEu/ChZJYIlsj43FTJi//Z72pdTVWVriLidLorFA5fIZ6YWb3t15G+FT+pYTZSm26I8Xt/4mvY51I6Jv7DrdjomMGWKf/QLhqMJlStD2dojH0wXaD/pdr6nX3sU6EBnJywrEm1ZLxmDQS16lYEXaJsyogwRfxRb1nS1BSfEydhMvdO5eJeq7SU/7jgOLVRyatmpz3cElCt1d4FfLBZxlC36cOk0w7pAnzEODY5rFPQy24HmfTCwfBP0hohAH0Qiz/Qi8UI15j+BHMF+dqndR9Y+f6JMVC9J1YIVVy2SSg3GsanCiiyrg16wYslPEIu0yqfkGZtynSEcsOMW1Nf5sBaJbhr62sMAdO6QGUAgU2fgBRaSTi11JfMS7/gip7B3ELWrtTIPEzQRIb/MmkRvhKdcvvA+IIVlcpteRykoO+1VLJGWuqXrRh7itwSYicqKqJF04Q9c3844rxSm6bS7eHvhgigTCjKyJ9fpF2tqpP8sMcw7l7GkXQHOa4LcenrkmDpUq/vlopqGN9a4+RFxgihB70zxyDNKAP1apXo5SqTIuhCx7MgO+97LseK5w8a5NxXj64nND08qZm2eGo6WFmhhuhQI3BeEUGYJLf3xhgQQFYKeVGa/ffK61qx/28/94FfTDNtSvYhlpa+BM7MaZdVtDwCD/o2GN9gOHXexftJKavEDMBL82f9yD/9YDrjA5BQDEeEdD18PF4QZICyeA4BBdxq3akgzE2zsN2VVBk/JzjwtGUVT8481+QxNdZNawvhPgGgjWr6v/qg6zjw+6RKSPhHT00N3+B3kWYLZF/hZz23yrGPM15tbuaWwKUV4Dxgq889QkQJOMwnP4MWf0ao9FimU0QzRQSVYTsYa7hE7fOqdz+n/pj25cNqB5RRhXDNsnDtTq+UYtbYBuC1CNWL+EJphlg1AfFEWcS0BrNSsH/pGJf/ilxOoFpJuDBNUeT8MiPwo5ApQGkoN0d2HHyXpLfrO/dex8uXwR1VcXVdzgq6jZbb3DisONb/U/bjokEiq7pt+m9uPEX3tNDy00wHmcuw5Bvw3ajtkiMZe7YHw6V6s47HHz5E8NdrcloVngYbUp98kp11lgVI9Cd3a4OoQjI9oQoOyp3L3+uFxyLqvxI2tgPX/q3IAVv+3JOUpd7RFSkmkLhPw3YO4KzWvpgACnxcV8NZ4dQaUw3KdsfDbWMhD/HE2hFNrll6U41nra6HxmgMwfFLGM13KmeP+awT5ZaEurglWAPuJhZPEE/Co34Thl7JffVGo62jEEcnEf+iuM7ug2e2MCcJ1M2IR93xNWJIPqx34AtHuHTfVfuuoehybsyfKLd8NDSNtt+yM0UkcuI34ko3lmz20ZbXEfhOwJP8LS4GgIG0873JOI+fSEdYwubsnDAysJ4+teLtiNf5K+qHW60nmiemGzX7oQWxtsaH73lV08Z+dlY2CFuGd8YoYwpzszfcbPgoz4EZWaih6GvHEhH3JR3M2jagTx+xUymBWzMRouL1NdECr4qpSJtGjfHQ3KzzCFryTb8zhPTnkp82+6OdLN6040v8cftCp1lGP39tr35hlZGRkTLMmuCYF/BVu8Ux6aobYZzsDJl+2/WFiQKHG3p4k75wlSQbCwsKluO5tZFEn3+nix8S7dB0jDsX9yGXSozXxuof5z+9cjXM8IW7xIDyiSqY5nrakqo5wNY93YsiRMXtU1i4QDr/8vCf2mlaKVreMwXN2Q9uqbtK9mcRAM79aeG2+5fuA2PUlv2/PJEp25ZJt8z/Fwnh4kUPgo5rxhkl2bN7FynW18QAH1WdAusycUbun6SH+YSQSnfKtEroncFHFfMKIbf/T4PE4pJZpuq2UCjBktbg3lTtpyzLRkzb9UJZGosiyzOXfZyvpPjUyg1BxVGL3/y6RnMv5Sq4mk6NC5PgBbPv+6sD5uiqTlUCCQi3+8oPbBQzp/kWrET8D/CzuYoQKmeZTW+C+GXijtjhnxgwYtsf7eYXrR/cAzztEB4RJjDc5sP1jxqIAWsu9PijBJmWmTowoMhXbiqNGLCT9gGyoNqvO33ESY5hMEVz4v+KKNeUn4Tw33EcYd2/s2gYD1VMwWTBqhJN9CopFvENZoCVkD+hKXlzbyIvucCLeuvhyJuXxCyHM8MjAPn/DouJHx8Is+SPnpOGsGBjpELEaNNrO0oozp0LlfqsCPYOJ+614pAvQIFa+HFoVDuvLxV9Rtx0YzZKVdPfxHgOP7FfvYVtU/c4ujYiEglBNqzxeBFhDP26MZjZ6AjLZjL73iFvI8c1eUhe9p60BwAJYXSdilyu8ZgRbA06uYtwrC3uUHveeSGkB8G2E/MZ3ncQe0kFTB5lebOyk6PCJkum5w1R+Zhk/jXfpWkUwkQMFf3xystikn5WbwP8wslOLT7K0udlBEtmziSZCatcdjxbTwlSIzKd/7pbOSkxaCOxPSBxmbPM2LHEhXIsZBIpPX4I6bhfVfEP2xr75TTC7oX6OWCeIDDhz9/Ul7ssmEadx+/taNGANMFT3qU/pjE5WVKejB3L1/VNm8uvCmgDTYoWMyxcxaT/m9Df0oST3zXsYSDltIrFK59K/fKoez3LIoGf8Myp0th9fnjW0g8eFfIL9KAX55lakRylwvyOfiSBwQB0Al8Nnva1yFtnCc6CLtK326YgUMBc1Q1VEAFhedtJW+u85sXDtcqfgrvH6uumJap5ORFQY2ivq2tuA5NXtDgBjRq8faj+fklLbraaRyyItOXtwcl+gbEchDzE8zMEPHFYSG6lsSyJTtaeXlJ2j1ituj3FMbHGLIc5G9l33ZdkvUiFSQrxfSE9EE9D/+cZJ76oZY0lY6Gku1DqPHRYV7tg0edwx8UdhIAluS9pfoXGJdDiQUiWyWF0+t23uA7fBbwd0zcQo8hH7aq8Lv+e55mXNxz7XMjK0fbeKz/lDHi6mgsLS5g65Txhxu81y3O7sbHZU+D+W6SstmqvsaXCicVil3Tt2mz1aieh8d9lC6RJp9yB0alDGSIzms6rN0jj61SpR0gBKbHtZnRRwDK+UCjPpfmBHheVAak+x+G71h/WTbNSavXqpLP15eyll0vO0nJ5zDEkY1JXvuZWzYgAF63dewzfvzz9/Zy65IJ8GYeyoQhL7BQ13iBN/j+Ws9SKkT3TkfbuloA1Mop4qW8FCLKR5u3h0z1AaeHIhKUwt2l9XjH5fXkIlvtCzp+gpwqzfgMeu8JcJjDH4ei5zRFm8dKwET5d3wrv0/Wz/E9Y0gjsvBbeVDweG7fZkw+LYxoDpwusNzwKk8G9mWzk22obe66Uwg74tTLrozqOc3+ZmKcOaHcp12ohQu1Qzy77OGQYba138/DcgUYb2wanAInNmXL4YGyEPYwtaW4pI8Nm31eVxJmYPAFrVRkcLrWFrA+dNYIqGYDpaO573ohEEZZ77a5pus4fmr/zcaFOyTJdoaEYKsKLH9shBlj20EwK8+h+l+MtQhiPH+iBMuKhZfdGqn3neIb/63+kJ8Hsl6rO2BvWOm+RBBKl9qGiIYNU91/0fenvbj9i5no+/3haeUwpYYtZ28b23lDjQojtQcKV/T5nr0NIAE9u7U6ZbZvEsBSumWEPtoJbMDRN3cRsAE6xwCIZDS4GlZeo641i5KjIOuPB5QW2E2xIErTD44M7bsr4yuB2UrwC/c7zAOZPDj4ciQyc4oP9IBG9eDPw69voBHMBESKxv1p6ijVYRmKV5VEBEPWtVQgGZrY/bsVZ4Rt9yGOHAysfLuJ9EAWDnTpg+0PwROxmvcjHN+rugaQ3Z7yqsJu4qYClS+a0qlhsPAxkRAwEu4z74hTJ5IKfozJ+skNrm8buYWLa1XddFDz2c0c2TWI0KFkCKBFKSdQwKjAAqWGDvVzqnb5vbEj57jv63S+0OCQwzBrH8ynYqWW3Bebw2R1UHdhNjB1zfbxFdIphARPbf4XwFVgKPnR+MUzI7lD05g01VRHKyFmy9ehtK2Xwcut2NRPFxtgjcEUsoFDrXgaLfwNbVvLadzbRhHAUtmzCl6cSIPIVr9FSwFTc/SmhW06H1friUxGtW2EVB+2CukA2Gnb7e9TTt/4zDpTtdkBmq0kTMzf5j+pdi0K9BtFHhgWq67DgvUSp955Qvq9/95QiKwC57cybfVwefOuV+pLMSxRYXM8fHlUHUES7Bn/ODWDUB8nBEIny3beuyvR9U0pTxeLIqHu3zdUIYI5vIfYOytV6bbuZf43SZWdnClUzU5s1ZqM77QDGqiZKb95ZSTHUTd06P6MwbwBpXRdUBv7lj51YyYCU+SzSbPdVNKuVzqeIRuQMN+zMUUzMfeoCl6zWlFToHVG/PyuQt6D+Le/ISFHINg2k+4S66/q5inJE4wzcy7+8bshSI0EJPKlB95bPsGSBDvI0mty+j/pjVN5GJuQeYcXXwbZGq6HNI9ssZ0uhrhL+ahZ5qVnlblf9xjDCn+G3LGm2EDi8xtJH3y6SBMYcvbeymap+IKnT8eDdWEG7XT3NZCgyDVlPruhQN4i/W/a1NQLnWdBagnoKV+plYQWGCbaCuR8UnxLK2LRkb4JnF1vI+5oH0S/WIAtrVxVvyj5qkYR3tb95jH93obu9GoUjL2/M7uzRorEKAIUwlSPfG8ViFHK38kWlFsIzGLogL0FX5YuSRgEVkiBm3WSMOKm5ILB00wScpCDJekfAZznhTIgjltg9hua8Yc75Ar15FL6AKW+Wj9YxazWyWfj6dZkbS5JK6cdT/EdTLNIO5YJpnyrCAlIFLABx8K0TItGYm8/H4CPpNElAtmVarBMrG6oc7a2dUtmREJfIPWTJ0agVASuKuoh5xEQ6KiuKCPJz9VbiMNPDBZxGsmRKTl6o0Tpymo2Dz+ngKPdW8qkQBj/ALTMlBUrgWJ0bmC4VIFgh/3xdX7Ki9XA0oWx0PzhTXsODRhnUnOsKJjE+7U2+dIcfCT/vE9tnFV2zZkuXT9gcWprtThT1gowPiI508p4Gi9M9/J8hiS0/CiptoYi/9OgvPjvXcorIkw/kW6cYnyFBVhO9XvhAQJGN6RJhy6ddZL18uZ4esGH3oCJkZsWB8EXymhNe8VX/VmFRhLnnjLxw6tD+HVImeSGyvbQPJ84f9jM3BPaz65ZVSDL0opLt8EW93px3w5Prmjd69oie9f9mgV9AwU2ff9F9yZPS4MNV7bAjf+qM4HIwiF+S2W0NWq/pPm1qsiNQNwsCc2FKiCb9InPVGxbXvcRUi3+1WuCHEuOT2SDZXHCh+/bZtP6KSeV7cS+ULWqBz9AZGs9alIK7dBcHo8k2W8hx/16sosRauvhT02Sd9aChvzOSwmNGDxf1YvgYrSFXAR6fyr7dFDs9Ko7xjU2m2m88RHXBqlyvVCWu2RJ0k8Ri7Dchi3BycWb6myWlSXWQyQAnY90YgyvIEEz4x0FCOWvsM8UoSD8BeXCTJqWQe5GwsdT7QrAP3QzS4OEQ45SoyUFJXwc60Jt7HFnMYlh5rdHO0aYTWQwP4rsDT+M9Z1CFM1NP0Aa57KCgJZCRKgbHv4r7ITIWvM6RZPjdZ5vMzRoK3NZRtwjNxpptL5Rcc/c7QCT4iKXaBK9s4kk7WAlUPnFfhJD+kNow+DLhZRg8kngwNzWd0YUEyOl33NIR/fiJedpFCnqIDw0TEMGnHH3PY7/u9CbS8nYnbMzR6Axf2m4fRv51ppHwG8D1CDMJNY6vcYPQ7SIe88mZbx3vNTrW5TyArCj3cAyqCiGvH/ACp8PUY53BSGJVLeQtTyXWOhC/bmYa9AlgKxWQHMapz0t0RAeMro1oSi+qj6WMJ7O2xsl2c3/ixivLAzMazucIL4J6ZE546rOp2ljQ3PebeKxIE/i0yrNNlYeYqH5TCOTkh/2FD4f+WyGBjAwvCyA3fWOCFZE/Uok6a6knJx9ftcNevmO8UjJAlHzIx7t2qxliJZoKU+nYTI/nbmaLdvjCT8TbNG6HBWiRaz0HBPhqPgNAp12J12Tg02aDg3bAtPFQnGKpKcmtheVOmktjXhI4ZjANrGAtoHhWXEVZAvQagNLefGIsVxdLrjRANWwSwWUa28BaBsN7MQnc8PKscJ6YCabqlYrYnI+dkAkiiAOYZVmuUiaWr4l78fl/6CUTiZvJiV/7dm/0QsD7rfVNrS5U2REtMdlYiZcOeNCoqJaMCqq50w5en6k9jtDP4ktO56pomtCvs0S67chBWxn5zVpnQaQPkpLf+f9v/HTHlkRFcPFJQVzEA87UP58J+Bc9xHpMXBWKOKvG8NbPqCFp4x2PGJyljtvf/mQl/3m0FA/VGeFqmhd+XDN/MFilX4H4EBhjT/E4CNrnadnjDDclwBhbEmvSNKtcTGTte7c6o+zEEyjq10tXbrt5i5sE/nzm+IQ6jE1g4yXFBMtlHbDD9OUPWt9EiTiiQ4edLp99vP+gqVsuw26jz5+gbln2DbJKcnLDlc1kxUzOMW75Ko8nWApy04fUJNsVUw90qEnGUt2G01rSJb1qUuVRVmsGRE/2vhDkiKeIY3U9SzJRJFe/0j3kg6bO3BvA5bTOvS5bVlUJntmJJMfA6637SQbHFchsxCuFbYlGG1rZB9uSnHYtpQDUkmRjrY+tl/V4p+T5MUbBqh/2THiNoiJ+UGJRbLmMn2A+LbE7hFcuGSOeu6NMtshZWCnt2RUjQEFAMgPWHXcqfoimsJY8P7OExeq00nGDPis+ASDQ7j7IqYoCO7EJhhb7/tVuMYn/xATLGHyi+5Cl9gNeQJoRMedluJ5r8NgZIot1PL1p12vs1Vr+2GG6yQvIq987HrzXPLUvQhAoSbx1cHkGOpSKeH0roI8v+ycmUonmSN8qCMn4ENE15CzvXgqsiPAHoLt2V/D/2BefYAw7K3kEZEDf6u7yayN+sJ4s5E1xkxhMKWR0Vn32AAE7+iZJzRl5sZENPm9mJWych+e2LDQwTbn8TDkH6tAKVuAFD/fH7Eu0nVH8jQ0M9dq65d+9OCC//oRnfdlqBGmxflNtx60tpIyr37NHN/21mOyt4LG0xozR6QCDbmpmgunnjZPHMk3Bdzi7gEH8ZQyHQ7wx0bwxnmv9pT3Kz+nYdmxjG+5btAThStxHGlajOc6E7OLZLBs1zPkSiRHKAS9554C/KBWjFoUTjdO5xLgvKhFpHdD6EhrlI0CwDt9HiaCSn95ILWBCGmTEESwAU2+MT/GnaopPMAXgdQt3FUVxSJcuAppYjQPsd5moxY295hIcRarOkDPrCyGpMnHisW+SY9FfXCPn8fpAFR1d6Fey8oeKDps4dZ6GnvyBJoPrT5vAkFT0bFLhTE0BtcznxQBifUP0Lo1DdWOo9qG4ui4QRBfINpGXcHOCGjX4ysDqrnlZQAWdpFIVR3OTbLBK6cDrDKgBcMwAtdgP1fjc3tz7bnssqsI4YjRj4ePELmpXvogLkJQwxru0IY5iMs84jAc4H6VNxGc+cFyaOvZAinSGqczB+qpkPXfkieiIJiTCVH7iNk0X63ga3IxTY87qnB6usVgectWXZoMwy/l2LTA/VTO5EYYL0JxdmxhWM7Oaw/24LOzPwrC+jG496TxjQD5xPLeuWK8f+P0j+QyZCHJpArw9cYFRdx8h95gFs7wxAbxon7Ke8AzrE9sM8If0aaYnQJOYj1wNKWdndlGtIGBMaZOI1GIfiPo0cSOULUgYU7SgHWdZBxeGxmxaSRRaW/yo1Owdg/3OmvSY9PFDGFB1YheCkEDWlT2eBSFIsFoD7/yLdUqEiMgk8Weuugv80wvFKzc5HMIU4ugu9kClF0R61HdTe1110xrMaNx0AWwnxJoB2zzTnhTZj/koFe1oY+N0bDER5vKGVHezQUJ0S4kD9NNC4WCLEK7m5rr4torrfudak9Vo5zuDU7cqD31FBN8MB53xyXKmfLg4BzUKhcmhD203lYFViupTpOKxPCxwGy0/msXZVhHgduiU0aYKwZq2XB6eocVAKdzTtabada+AA+dm+P96s1mXev74S4eY0HEEW8EJS4LxGbPiokHk9RAIIoed5n9n+UjgG/dZDhCpWUxe4SMPS4e42MoXtoSew0NAiLc1hFbLUjewZhmOljtPDKIGoHD4gGCMfKCSxPjDRQG+Fh+FcR9tdVhMAjdLzNVMqI5SGh4Ag88LFKFr+ZG2k0VouBYB46Uv/X+/Lskk0EJY/xgOto6ZRft9Qs3hD9iGEUHRaf+ZZc3uIbVboOnCKDVgut/u79wVSqwMAMP4CI2bIz02W+VDJEmrWws1k17qJjpbXTilvuRzMNn9cluxI/GW1glJy2TEq51Et92cMfsK0fM2oUF3F+8BVp/P/Wed94PtjYD9mLnWfeyTZErwOxU3qhQyeENWGWWp7+ZPAYPUcFcVf7lj/75hvAUmbwnmw9qNvSse2kKsKAoN21kee5mJfV2TXXzx672Wrc4MqCXgEzT/plA836Asfd6vHff+DVt+l03H8Na1mLQ9dbolXPQc8oC83wd0vKTCjzSJ1ev+2k7Q6Xbhp5anI8FLWFYCvz/QAJwSqiglSCq3Cd4ZVDdp8sD2Po1sPt9d0oj++HE828pyiW9VPeguXJHIpkFG5ScrowOXBuInr9cTCemtUyqxBZVeByNeg8nClRHT9UEwSJnCI51WDX6mtCNqtgXu5Zimrm580GrkyngPIChpAtjtlhHPtX3+iBznrEOc7f0nmJ4uPF9ddDDVLtMNwvBVottxnHKhERh/Cj0xjzBT6+1f2Ax/uE+y0Qkb6sxApKB4r8w54f7QoilCjRjPVpvr10W10agguC5xWcqzcnKtflvDFaXXogWp4ua9T18piHIgLitoovMAEePWE5WqYp7osY62rHBGNH/GI+fBo+D7F2VoxXawy1+zlEpjz/khMQZ/u1XBCumpjdLiTML6gJjzikGaFrgGfQs4K7cZZGaCbR0xPE10mWuY8A3j6ImmBKMjANsl6pBubbAmxHfg7p5r04C44TCnNVyl0NgW6D4XI1Y7xmnZoC8J/3Hk9voii15tmbv/yErxk2npKGii7StvcWvVlgCJ9NLN12sgC5sHjaSNVNo4BgBp8nVJ0o4E2szkjOdiMgAS0C19r01MwdYmKPQhRkdudXMGhVNP4zkNjA9lpV4rzLSQ5WK+CCM9lHhq0hKz/iVrlqChz504tIZ+mosBKk6Or+YbsnjrRyX7Dc6OHR5oaWS48Hu4LcYLLoZh8rrx7hYUxQ2QjgT8zGi9D91Yf274Su/khQrde/uVK3/bTVMYhsdO/fM0UAJbFlWIm0seFzf5bBBBWqEKKnKvRMtf31HxeH/740w025H/9mNuU1Xi7tpoyYX9LfSyP5MSB51l/tiDYDI3Aa95Dz7dT8Mf1GcIVZ6Rjvi21entuMiorAe9uWxHRldmPSlCJUC86gbRNVEHw0TH9rYhlJ3pcpB7f/g5mo1yTHweQpyrqP6gVv7GLfVJXPQCkhLhtc+d4AscFRrC3uF6IRrgaOOgOwyGfMKh1fFZJn9mmZ/heLrgu9/H97ave6w1A82ZJT+M8DEszjfqj4Ndo7dCfnBMsSmvy/gu2nsVBjjeHixG9Dqm6XCIdpPC/oKdHU1+GfCqoF33uTBKRKYjOsuhusRae63eTLVHfuUewGfKXdecW7DAYDQy1+t3XTdIEVxkTvohYTBL+d+AlCiDVY2SEajdlKydvGe8ERNjaMedX4cSijES9M7X9SFauqB5ilSmKf+IhAYc8eOSsrc6JBFKxRHqqKnKGdmzS2MFuDLxYHzAZ1pX8RvgnWd6dNAizy+F9jHSu2ZL3o4afr+slBmOgVTAb2q3dsmQzry142IgVxfI2ZiQ3eghtAf4gRTFjG+k22BgvCruhGxfTA3R1423rJwiglky9qEz+lb+nfHnM3BYQU7FHURxmOmqzHfJJXfsuZ6YWkMBGlTKOFqzrsfhWmACPcc+cU6MRrCrOF8hAJN39v8jIxN/H7/BypmPK04s8vu2rKo0finfloI+Ec+HUDGerIR4dIkQYeURoxe0XARSlggtXscv+ies/GH39tXZnxgasOLcWwfUFjm9FNFlrJHprnshk+8sgSVtvBky1rQ2CSV2KQ2aLBWPzGrZhLH0pXPEc1AClD8B+InIJ0VMQEjHIh/CWZe/G8zYJD1ONE5/scxTPekpwAu8MM4kU1t9HB80jQ7WPDH3M3FrVVlj+TqdxsRQ3rgO+XBeQVXvv+UAoTsj2zQ4O0PT7nSUReK9Zbs73S8CYSBOJ8WX06CaziB8DcMzqOKSgGiJUiIWx1ug+Qbui+xjbsdbh40lmSks649ylafkA7g3HyXxRiRH5nad+EBOlLD3gSBK5sy18wwd3avr71coeH1rdG2PAsSyZCWqwBdWp3SjwpgL+4Ph9vxv3D4WGr8NuBZMPxYYhL7d/ZIeepuBOT9oqhg10jZZGcWy/FGwNKIoPqrC7fXjTAyndpjOy6SB0FD5yi77gSeHxhn3yr+NIm3aXt2p2gBX+bAacYc7mh+5Ee6qkYPtF173c3nEjyRpotCMpfg2434FpLBRPeD4ZLym4ntqzYGr2BLLcTSq0zknwh+1kDbXx0LvGxqgJfSE+SPGl7DadarDGW05i3g/jbCrM6YYCMCtOHakd23+03UPGHroGFs8UEB2+EbOIabjIfq9l+WEbdiccR/N83xGK1BJyoY2NrFCSR8vNGjiGCl31j5HnEshHe+xA6EtHLXL90cdSzUMkfRQvLVbpJPUyvkbmIbwFG40uv4c6raWCf/SNuzdy0l1O3p9QaeGuo5o1EmyyaIyudfAJNnL8+1ekOh35hyX+BizWlbQ6Voh6KcEAABrRRnae2bdhndXlORFSCShS4ozpcWYimzMHgfslWH3G+VAvp4EGXleeGWcEPVSzf1gyJ2g0OPcpB14jlSP4AIDLU34fvyPj41VO7zLqRaYi8YskK/vSBeF+sgHLD8pxP91HPB3c8wnaFq9OXcDevVNPsT49trwY2Q5tAmvn/cUO0iU03aaZFJHaUbe8NEIsSkL9axOlqk5FPCPXGRwnyR4km8pUqHlGdtyFbzQiF+jRvAQpoYUNdj6xjYBv195PW5MaLzC7PL7Lt21zNt9sntNJ2gw/O+xMVICpgDyZ845Z5YxQIAhfRRm3M9SpK8lYO5hjCistfl1JEjPyu1v94PPfIChgmUldhyRksFRU1UuzTWAfxK8w0ugUBjEIryKgCoXRzeQfYAlKzkN93GfmX4lQVIInjUe8f40QH47cH67VIfupmZc7uKzus+u3/GJKOqA6lk/AFkcKp0/ltI6rCBpOhhi25mOrpOVVK8EQ4h7wvzBv+aguDsQo8J5h5IesWh22t52FpiSqdPMlKhYC1RBN+KNeEQBXThMj7mh6waF5W6UDfhrkJODXQG/IJRWS5oXeB1NybAkW/eTAYOuN4iN1oYqODTEGbQsUkxSmaehZfsSEPoxrOU1uI0fUCHFpOKwOY3ieKx9wvu3iU0tya1qNxmePuC3/qM6ouhNl9jO3N597AxR+b6srIhgo+4PamlxGjcqoiBYIEcL20oth76yTJk26J+TkKbTvLLGNkp0duHBPK6+Gxro/SHAuu0lmIOUtlYs2FI1NL0azBDj3Pdf/nWKY01dK+VIpMKOuy560GUsoddhTLEcr4C11dEB2TOK3OsWjj6HSK/ztxdTo96Qi/x8jagv8C7CZN9hzDZHPhaBu1k2D/qQ2hjP1Vtm5I0reTChL1MGw1NteGJ30uWHj9vYKaI3yTcx6cw0qCIQ7Vxq5BuclGqj3miJGjz0F2BONScUpOaOFmhXlB+CGELGjBUIUhpKUXSRakz7cbXG13+7OtmxombaVgCbPS9D9BgBfOV5ivWmUJqZw75GbzGOSaVyc93+ST5VBI0I7PyQwIzFgIwO97EoT8VbWK6882d5tZufDDRBYjJX1/DvORv6UGozCY5ccHgIBh6H5rKu6iqqUTLlOjc15beGlRyiC1BU4LvrA+gV6L6wQClaPTfHEVCmC7YEyLMuj6hUeMqKnii15Ts2m3HmIhUQV8WSJWVfv8NDN0JnzDHRg0AnAsfQZgu+RbQwavzchZ2gwLE9kbhh9RjWogWAMG3v7w8qespeE4JtfqLM2KCny/DZB4iPU4de7cRTlcDnga/JfjKNyCqgKTX/A1BUx4CNK2BECgMW/lOG0mk2SwGYSJZKcBXcU3NBGkZqS/jmaoBXn7C49TacN2QjA3esKK71imqF92JKfWMKunt8VMdw8gS1NLBgu+pzalhAjAkoYqpRxfquH8btSg5hpEhC5EuiXeIBfFSMlQLBNogrPp/3HAqLPjXf8IJGTLFySOwwyuHXLJmmQ1bsplcF2yBw/I6qxybOfnS2BqL4raAOqkv/YVMAlKzpe2lLxuSUnsXKlEBD2IOjQRY3DLINodOspdvVSahq+lZ+Si9knC+Mce8S1X7p51wWwmAGGJUo/IY66rabiF/MqLzvY69LxeNffPCJgv9DoTJgckSmkfqjcKy0vToHxOyrWtEh/abBobolLncIacjM+4MPfvDTyz1HY39ALnRhVmiF89mMS48odPidQ5VlSI5aly9Z6iyxpiurGr7CLqQLcLDUYAeEvdwwDjXGB6KFem0pVvvNkWLm1J4SMA3Zly1iLkeWnLGc+mwYm8u/N0Yx694h1MVz/HVOH0nBnmArgeaO/EnDOb4GSfo/GxMuZalRIP6xSqQ2mgY38RlHVo1QyK3CcJtM3joX9xXYbSMq2svAG1YHZiBVWVrnxLyuMgrckSI3Rc2+xO+i2xAQPpl2hG4mrO5D+i0EmGGaCKS/AfsxfG6ItgisBe64PflKRzhOqyoJe34+P7bsZQagBGxVWK3s+kd49O0jj/mHCyQQ7/9RiD/BpikzcfrNXTeUAlhtTp7Pt0Km3PxsVlw6+Rppjp7ZoVExnt16W7z6KuNrmKgAZatqkWdd/lkW8RfMg4k64tPXs+hMd2eAkI85aXSMRU1nIgFjo3Xdh9eLndltRSJSWwmwpxwII503AGjXr07CTOt5wgZqUQDgU5SbYYMWuSMRk3HqeQkppEyjgfcaC5aN/LE1ghjhjU57yNDAT5/sEVODqWtJDnq5eoOePXy+Bgvfvz/BtA+olZT3NfyQPXVRUj9rUDbqQH2EeTQn2XB3QwICcmJa0rHxdu0C7odKTBhti8erXUQm2JwNS2rARGhY6b3vTa6nQ0FEXou3ZqaJkSdfBvdWCtiiPCPwMT4gDSzrL6LELXtQHuXs/URQ74ediIoeARY/V/53R7UeERRakoZxLBljeHBP0XDFqNVMgbK9oReBandm1B5FQdvCBEeAYkl0cDODlPueoyfxwGWa26KnR1iuTsHJnLjSO4wmv32itOUAX6/j/6xFM9A0OQRy+R1xqEDFyIC1cIhzhIC+RTWYMw4t5omVmEiaGwyvtOr+rq8gu1vbsEVSUUYCG6XyGf2hETn89JNQ+VPiovsolMBU3048sX5yQdVyPl/itskqP39a/kXbex0ZVOScrA7JjW8qyTG5qadYE4TcpqLfYVrK1URDT5t3xRFLep3RWPMCaNnvC510wwMv0DVvLwAYkqG2tgL9DGfoZnoLw9OrvqkN9azQdNpcq/5lKFYLM/lGrwNzV+1StAMTrx8ET6hCGbcDgxZdT0I+vc17UTtTVdOfiWw9KB5kTAh1wUHmfVLbEPXf9SAqvkobGAZBvSG5V7mYYhjJOzsfx2d+2SONYUm4dtmNui2QmOKc+G1g505G/Aa3GuG86CdENHIyfB7Ru8x911ZNBVxT0KLyLe3WeLYQ4g+zKZ0ajUokC7IAhGv6Nyv36G0EwFPNqkCwTxlF+GUiP6zcbp6G1JVI08Y25XfpkjqygK8t4zr8ftm9H9zq6tO8agzSKzoR33I1oWCYOmq/pxI5cpQP3dXNbA/8oxydWEJnJMga663EMLyCqVF9Sg23hCeTdJOkbCnQYlaTu6rg56RBH56Pool3DaqEjaWRJtUdwW8tCbSwk1JHALnr+A9E8xoJdwgiOmEwyfrlkycY8enJsff5oq+lCo4KxfBwFcjjjNpUGqX+G12LVgTeJdOmyUJpMGlplMp3tXgznTCAN3TvhfAEGSsUJxQqY95hG/3S5q9LDgHPUdGqhQd7vYgv5Bupj/8dzjIMXe+FKswYJkhL1or+KohRXebLXuyBpfhNssVRj8MMaRUja9RIqjgRTWWc86HH4l+eweDG8w2fmxaMNCQFDKyiiEx6WSSubfc3WNeQsOOjXzLd+2qG7NX8J+nP0crknvjFgdbkZSBxx4PHvFxBQvW+8HFG1du0AtkMK2Hs4AaBYcNTPaINkCMvhYsKiNPoUENNcxFmVaLCcIbJZdpV2KhPuvV20bATMTKEICUsXG16HwwkeTi5Y8t10AvjtdewCVjiJjDGr0OfQHC/UHnbs8B835PDu3F8SJYA+LR4urZ98s6hGKnZqhPk1M2QYqO3HJ18K5RVSec3zLmcsWejeO069qm4np2698B7CiaqktAdklzA+Btgfk1xB/f31nJhwF2PVmcmIOk9CAuJ0QiAET3rt5POJvP0GBYJZYujcJ33wVTdpdSM/3nYDPJLWY/OIkV3f2XkjnRee0qh4Jpf750MzoZvgusqk7MYdhhk/GjgQrvt9hSqY5/legS0mOXB9Cd7fv6Cvtnwf/fMcX7mg13b34H0ytUx8vLOGts2zJdWvlFb2tv7KyCL40q6BymVjK0mFocc1IyQKWrr01MtDGZtD1CQVbs2vrZNBIKezQl8WQ8hmZD4EjA8XLhxlzYqhqPlq6Pqi/AXAcneuqqExERq956qvy+GrcZUhxVeW22TGoSnpcwewwZaOvV7w11WcubMtWex7UhRdQPdhCKrUGV2jX2XB2mf3CXFUY/z0DBI/Z/nNnG7FrvU29Lx/J6wdU72E98aBrPeXtdmeBq9El0WeIyvzPoXb612HW9zI+hdXT2gunHgLzfJGLH7Zsgxg82+JF8af/qHamkqb82aDDdXy/XLN652+SqN1Jta1VP9JfDEPCO5G0c6uatC6iTLTQGmBiodbSLaGKByOXhskYY18cax1cbpF/UvaWOx4K2U7GQLEhIphzN+XSYRL7jQWFD1d3epKvVC9xJWUyPn23PhGUeKl1lZhtkziFtzdF1gVl8FJM2dGqX159IHslLQn4CYZfevmLC0pXIY0rv3+d2AkT/G+jGN7zuwxZuzVKnhYqPQ1yUg3DIOmot9R79xviz/kcMeZpSZfGqZSMajYU4Cls1uh2P8PV3uk3d9f5Jd7+jrg+dIveY+roFlq95IlfMwIDneyCJCbMTzXULDKm/KJBOE66jUMHi9bejXddRjXC20HvFAQlXXQqyCzVHs0MF8h/jmJEyhKKVKs3zKPldiXd3EzJeEOuVQu6wVLB/sics65qjJLBFEx9s3Z1smCnijZgFU3vzE32Wuzm5lzKcXWiRiLhCrJwpHvw/+sH3MC2taeEl2325WvycSyymqMkZoQJwVP5+na5sPv6iiBVTU2h5mvaptrFwApEDNRn5XXpQDeUFRR9xcrO//P9eo6j1Ah2D9qdqjX557TlXI6rKOuXUNJHfmUS2WNvtUImtPxGIViARFULT1nj/huap+/vdFn0uJHL65VIYf1WzByMDOETvUKS3dIDZuKi2qen6vfCwtMIWLeboP+dOZ4vo0wyoW+jgdOTN5hzLpKxDgoJuIsYUXvns16lxTyersH4g9TieWbsZOhpCZ2w3frCZbeVmDbtD8JCz91olSllsIQ91yUOXINyf45/BlZI9WQGN8omJgJKW5vouGV7HgPs3ZaY8IwPM5oSIm45HoNnYN7Shu2bhmSkaWCPGmEvUPk0Ik8VMp4R9x4KCGxq4RQSxVLdnzNPv5G03+RGYtU3r6wIGmPZK8fteTL/yG+A4crT4QN7ZCdytoX00l+G5OK+RqlFfiqcimRpDtgKsiaumkbypv49Qgp6flu1L672K/4bBbfTbxyg2TkUrHztaDKFw0TY0oTIXe/qZ0E5ONdsjD34mdAIdeLieX/8tc7Pt/IkXcZM/k5frXsLSrfkwGZ/6z22DK9656Z1EEd97ZHfhMjRf6ExpI02/j7OGWPldSsU/QfGG3QqckQKGqXoqRj+WA5YWNgoxo2M7N5LPvNd6KR5LNJvr7Lfj2Hp9zpwKqirV1T2Kw+IkrMUDp5nQhXd//xcey2iNnJ7hEw/ZbLZezFb1R1rEC7fZVuhpog8XSRTZdbrVcQLeHg/5/eXhXbLIK7H59eRYMwzfIGPGC+kfwKIiCUZuKp35vCgDffQ6DLDIEYUIMVSahBjdy3kN/aTSxOqvOAUwySyiFeqFA65bQCnHio7m+1gZ1+OaPbKDzBWeT3l0UZKDh/+iZ8jFebEe+AdHPzSDliB+BHN91WHUJdGJ3Oak1pytxpMDq1wroou39gGymZV7LH0luYuWNekondUccZv+mRjp1mCTsNPNfqaJ7Wvi79ez6RUTOHTNzjjbRLkzmgZgz4RSi4bNWjUofY/bVCgsvP8J1eXRwrnl+0vm/DKW3jlt0gkgOAEYhfA+T27n3ryzLQdBmrpDpBt6xaKnWRUAGK2D5jRAFaht70ZWQlz0VNY0fmELgWYyQ1QjXiFah9DuAb7+kEwE46w7+DjTSMGlwU8H79TnKLYlUTSnOZF7eRu2lgpilvjH9dR9RRVAknk3BT3C0eudyo6THwxiGdPWH+pKY1OnJ2wCq3d9FGvEx4FtTR7x8eIEGCK8lSV2dm4RuWhlspcHLFfqx9VSW0xd9RGWyu4Z9SK4ce2z7xrXD/jTYERnKxDRycuGi6UGkqMogReW42BfJndCd3hUSl3RrE85c9m0+jSS6vxR7xZPy+7cgS/6CL6CDeO7A0ULoESZcalU76cRivrDZuxtUkAjhdklMEOlf6banYf51UcFcIi+deo0QVRxZr9h9mCKwbRt3soL1WxZey4cwqhygBTsXoZr2tnRRuymd4iRqM6hvfMAVYgiIpT2Lv9H5i/cCmq//BR/t8rINW6vVc0A/YeDtBW+DAgnQCU1cLhMnQEw/Kkqf0rPRsZJ1iqSQXXFEoqB5cSms0MedS/5b9jKmJDmRdCiAQRxGg5OFAIOPG48YCxoaHs8u0an8z61MUNdCwdJEylJjR1a4OeE4XWuo13kAfJi4MR23qPvhbqCwvKqLZMVLRuotBPJLdxy1DpUt1r2/HtBChQLMr40V4bd5GxoNdhI4QB5BMq1S+fF3lqa4pN7ekdat8iNrVJ3jvK4PArnSUWFAkoAjYulcteBH1tMQzsI7ATE89WQjN2gLl0D8+X2gJS4OmQ5oW8G6YqEjIrLmIs8K0zFEWyODm2NtUcsq2+xSHGgSsMG4T2jXwEKnFAlnFyhImTxAjl8D4pY1xFcXaG1XwT53iVj/kwuhRmD0Ab5XNXz0Vr7/ABRBDe7c2s0ySD04oyd577yY/8Klal+gd5DqCLgyzjpfbe+3gF7LCSsDYVIxqcn83SHTlF5wfTJi2p4MnAVt3nH+0CBQqkOArlb+sjcVwzKp3xneJutK/8VRDCwggtA8KfFKdCHrTa5uxofOor62Dtg8qED14gFQgABzZId2aGIyzNnaOgbUhSPhZ4lZj3zYEes1KRjTSqfsE5bCz40BuAX8D0mp9UYPOoYSUOwKpk5EeInlK302sp2EB56+GZIVp9a4TacuHpph8QHH4wnABKpIng0YqSAWasVI9gDcHSkPmy+wAOohbq7ujq06fp/IpSYYYhJifusZVG3wF4pEIdIFiAwHQnHR4YIPXH5bXF40MKZWl0pZC127fQ5B+uHh12jkvVqKgtMrsb6UNVHpzwYu4q5cCEgUScQrdZ90rWwkAfDqHe7uG1Ewlf+gqT8y3LMNt9VZiFw9N29eKpIyZbI6RF4RJp6z4JfLHvrYRy7wutTq8ODPXoqTKTmYjkPAVpRri3lT2JwnTnzLb9+a1NE9x1QUdT74i7evadREUga7UB1gjkC2Ootjk3iXGYaxkAJ1xm+NgvBjUpJwfvLh15sAIR1c+T2Hj2RoGHOLp+G0+bpg8h5Kdt339xDhN3rM/ZiCN5ifcacE5eTffVST11HxL20UFA2QkpaMzrWcxynNMo5ZwPn652ZaS3cYo6eFs8QuM7+QBoBbyCdLF98NxnbuM+s4Zwf87CLVZF6DamuLy6Fh7O0ZENbkECSXnz7MJxOywsCi08BFvwPde64kyZ5pGqOq6/urhmpVhZfMn8D+SmBVv5vgdyPv8aPLyjYrsdB7AKxPMymjJCRIj+lzzL8FRbiSd1PKry/R8YOSt1oahGsIssqaD42at7X6gxuba7bCGeu2v4rK5/T2utIBaFFZL5wCZwRX+2USxDMqvYWW+KmT59BK9plItk/7tBy4hMYO/9kxjT2lnaDrxBI+S7+kVffy1Vsg6zCO4KgfOCNN+EEr2XL0TIKriOe2NX1UeH8nCm0f6qFkIJiJkWqcthbNqnPlLDMoaxSAtGgiSit+pbgyeA3+dVi3i7G84A9f2esggsYO+9dRonrw+3dxjPXibzlGQIWJODxOxXhNZT8TiHEEDvv7CJPF//qBDOa+9PpkQEZNB+JmPSuFLphnRTHwRFv6wULhcD+pg3fBe3TyLfBLQk+h3nRNuB0YhDdH+QySgH7K+Ni+dgxd2ilYszCcuS49XRA1ezJUwuivOPh+Dfc0ULnjrRTFVP0NITKDJWib4UBHqXqcKVTmIGc0doiDLrJM1svhZqSX8+i9oMA913MPj6XuqDsQx6U1X6uitn4q6cjLGcp7pHGJJkpAIOrk6i3vNvYXCybYujvDHE/FoYows+S5d3DnT5VE02I6C8JbqEdEPhcvgryJ5WV3XBGC3fosf0bJijsvEdYKFdgnKJibcx0xeZzrHcTv/Tn+NUW02Bdydg0UEuo1kLRqyx0CZa6EEz0mjiXmvv0EffmpMGS8IKte8kBNaRPHVAQtuXkANxJbfol2VWgrsw/okERk16mx8LtIyj0BISV2QybwyZhNnptdyAyH4bfG8lOicFjNy35NcHdyRKhd/jU9NQ+Ycd+jnMAnPyFLHQ5N/Ez6gWl2Psoz0MnyxOZ9i9El+9cAF+PTUQODEGI0o+YusAdkb/4lw7xzn+zldFPh6HWKM/hMADB7JdYrT64C4ytzKR8c6Oo5qp5ugFApRA1B/gJBrQmatyMeAIdX+C7NPxR4NiJdTddwa8wdI9AOsmnGYiUdV1q+utJ/8yR5osR8zzGO3zHRzdcM/jqxV+1Rtsn3fRO4SfVJHU2RmHfXmUPttk2iK7ys7Psgc4o6uR/ieLHrFIBz33/gfcHGriKYtxRNcMBLhwrDTHoTlRATBKpX0yeufYttEKXFUFntKT1E63NeDHHKbYbnX8cqGa3Huv6e8pf/LuqJkZqbhlHm+mhaf1CFrB53c5nBMk/AQtBE/JB6K1KCDkIGCmvUbADXtXFTIXrCziYxKt5G91Cg0y5lGiBDBzbMqOx5OFvzKGTH5cjkEmz2u+Ja1n0tbJG9T2P+WszIWw7IYX3Qr7vVxj3fxRFYRwRmZ8hl7FkRC4Rx5Uz2wY+ttDIO8tfGVIvJdS/u9/Ayl1DMjQ1h5B3LbxxOzS/UmAHzHKlcdSz7kQM6dIEnb8p3YSW1te98VG5NdmnjFyTEkS762jpoc5O2wpLQj1g2ifS8PjBxxjN7e/a4rz1Aw+lND/ER7VuLzw2zkp8ovC2SN44Hrn4fltEzjK6OLK3ZyCB77b1la3dvRYzFyqpNMSkvWJ17BXS2+Ku1jlpD+h1fD+dXB/xEr7z1dNGwdzL1OLbR/8qrnXOBDI7g3xo5j2/grzab0vKohctVrJYPjB6AeAWyxKIVhIGlpnJRrBQBoEB/7rVglQruGSsOa1t31t/pdsWLN36Ep+cyuxox/LFeZPMzWyNwR55Gts1wOWXg1A4QwRR0oTmxwu3Xd+R7kgDpXxQ4y+zCoaXuJXSGaN38DjH2mDkIS6HvDxIOLOsscHVFTRPjLg6Javq0Q2BqtDKh2a7YIofTtmJoTrooT4EGguvEe2D3fEppgAENapofPZvmin0fBvgdDEr/roNxfAAAAJktw/yoR5uKjfoHa25UOZUxEUR+VzfvOmU7ufCp0tjl+U/BiUlBXmxR6gVzP8w9aZDISbPjX0bA+feFhriwDy6F8gGrxpbpBpU4mXhcnShi69RALn9AOYV6prRMM9iHMZQ39mkk7zgvrj03Rm+94GU1QT/8Z2pz0BSsu1fgkdQ99ClOD43XkN1kJ2Leb2sri4b5ROmWdWi/xUcHpBNQAUxVcKt/xirj6W1641xIIJcBqbo1t/KQZxajtkAB+TG7upkvNE21ituVEbvZlNg9Xd7rMO0H6nM3515a++GC8eYNtCwW3KN9VBNKWV28KpFTdx3U9IaanFjM7vvcrJhW4J36DIWH/KrNgazvbIu/iEakHiGz8MQ+BudHjM3n5SDaycIbeWTOkA2Q3xJkQrBLL2+xJW7cQaQ9DBo6hr7piZIIag75DU1kzmQtRFwQDhQFE8muJ2OoFm9nFQhqKjdIxPQ1J7nx51T2pmB8pyYP6DnHcdKA3Rshz3wUyZjQe0TDwY5j3Ysg3u9EeCpPkw0M77sU0h4f1ZW8gl/8O9Od88V1GxNMeOuaRc/1JJ46qbAtasZhtoxpTUmuCUgFviT/UE/vU3+3dfhb1r4vSb0DURd2e5S3DywSIWKXqRGVI3dZoJhpIqQSlpgarjzl6Js8Vte8VlrKxK5hj8ZTNrt/ufZnUtzSI3y3hYZ3DYBV6BMUCaMsS/gGLat1odg/nLRQ5j0u3qLZzyN7c1xn8WydhB6MXyC/Q1lKmo6LfKQJb+/zEbw4GaCjKCabmYH/w4cuR+xA0puOmYDFQAdla1KRsUsjAsYMrDdueRmu9tFXP2ybcec9iltZJ0wdvtLJTxvSTxSZQxzOjqeFC8xJF13FfNlKOLpnzPuNcVhezFrh0e3bRUSqOEXSKK8Yx2958vW0XUCsuADk6aUnJL3Xabn+j/ZnXUcL4HLoHx+QWGaLmBB/Qml25vfmFjnywAiSBLCG1oc3bbvgnJ3QwIFvlA3dEYnpJ/zOoJkDAuyekHpq1UeLpVgAAABAcAAAA=';
var QWEN_CHIBI_FACE_DECAL_META = { x0: 212, y0: 210, w: 166, h: 96, ax: 297.5, ay: 248.0, sep: 93 };


/* ===== 56_qwen_chibi.js ===== */

  /* =====================================================================
   * 千问大小姐 · Q版 (Q-06) — chibi fan-made procedural 3D tribute
   * Based on community chibi illustrations of "千问大小姐 / 千问娘"
   * (original design by ZipZipPipe, CC BY-NC-SA 4.0). Unofficial, non-commercial.
   * Proportions: ~2.2 heads tall, big round head, huge violet eyes, long wavy
   * blue hair, tilted navy cap with Qwen badge + white bow, white dress with
   * navy bell sleeves, blue pleated skirt + floral apron, fan + Qwen pouch.
   * ===================================================================== */
  function buildQwenChibi(H, spec) {
    var T = H.THREE;
    var root = new T.Group();
    root.name = 'qwenChibi';
    var body = H.group(root, [0, 0, 0], 'qwenChibiBody');
    var rig = { root: root, body: body };
    var tassels = [];
    var AN = Math.PI * 2;
    var WAIST_Y = 0.40;

    // ---------------------------------------------------------------- materials
    var mSkin = H.mat('skin', { physical: true, roughness: 0.74, clearcoat: 0.02, clearcoatRoughness: 0.6, emissive: 0x2a1512, emissiveIntensity: 0.34 });
    var mWhite = H.mat('primary', { physical: true, roughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.5 });
    var mWhiteSoft = H.fixed(0xfaf8ff, { roughness: 0.84, metalness: 0.0 });
    var mPorcelain = H.mat('porcelain', { physical: true, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3 });
    var mBlue = H.mat('accent', { physical: true, roughness: 0.5, clearcoat: 0.22 });
    var mSash = H.mat('secondary', { physical: true, roughness: 0.46, clearcoat: 0.2 });
    var mGold = H.mat('metal', { roughness: 0.24, metalness: 0.93 });
    var mRobe = H.mat('robe', { roughness: 0.84, metalness: 0.0, side: T.DoubleSide });
    var mRibbon = H.mat('ribbon', { physical: true, roughness: 0.46, clearcoat: 0.28, clearcoatRoughness: 0.34, side: T.DoubleSide });
    var mHair = H.mat('hair', { physical: true, roughness: 0.38, clearcoat: 0.42, clearcoatRoughness: 0.26, side: T.DoubleSide });
    var mHairLight = H.mat('hairLight', { physical: true, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.22, side: T.DoubleSide });
    var mHairDeep = H.mat('hairDeep', { physical: true, roughness: 0.44, clearcoat: 0.3, clearcoatRoughness: 0.32 });
    var mShoe = H.mat('shoe', { physical: true, roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.2 });
    var mSock = H.mat('sock', { roughness: 0.84, side: T.DoubleSide });
    var mDarkWood = H.fixed(0x332d4d, { roughness: 0.42, metalness: 0.15 });
    var mTasselBlue = H.fixed(0x5266cf, { roughness: 0.5 });
    var mTasselPale = H.fixed(0xa8b9f5, { roughness: 0.55 });
    var mBeadPurple = H.fixed(0x7a62c9, { physical: true, roughness: 0.25, clearcoat: 0.5 });

    // ---------------------------------------------------------------- canvas helpers
    function canvasTex(w, h, draw) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      var ctx = c.getContext('2d');
      draw(ctx, w, h);
      var tex = new T.CanvasTexture(c);
      if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 4;
      H.textures.push(tex);
      return tex;
    }
    function texMat(tex, opts) {
      var m = new T.MeshStandardMaterial(Object.assign({ map: tex }, opts || {}));
      H.extraMaterials.push(m);
      return m;
    }

    // Official Qwen glyph (Simple Icons, CC0)
    var QWEN_PATH = 'M19.92 2.826h-5.906c0-.251-.065-.503-.195-.727l-.791-1.37A1.454 1.454 0 0 0 11.768 0h-1.58a1.454 1.454 0 0 0-1.26.727L6.506 4.92a1.454 1.454 0 0 0 0 1.455l.791 1.37a1.454 1.454 0 0 0 1.26.727h11.361a1.454 1.454 0 0 0 1.26-.727l.791-1.37a1.454 1.454 0 0 0 0-1.455l-.791-1.37a1.454 1.454 0 0 0-1.26-.727ZM.398 9.906l2.952 5.115a1.454 1.454 0 0 0-.533.533l-.791 1.37a1.454 1.454 0 0 0 0 1.455l.791 1.37a1.454 1.454 0 0 0 1.26.727h4.84a1.454 1.454 0 0 0 1.26-.727l.791-1.37a1.454 1.454 0 0 0 0-1.455L5.287 7.085a1.454 1.454 0 0 0-1.26-.727h-1.58a1.454 1.454 0 0 0-1.26.727l-.791 1.37a1.454 1.454 0 0 0 0 1.455Zm15.894 13.368 2.952-5.115c.218.126.467.195.727.195h1.58a1.454 1.454 0 0 0 1.26-.727l.791-1.37a1.454 1.454 0 0 0 0-1.455L21.18 10.61a1.454 1.454 0 0 0-1.26-.727h-1.58a1.454 1.454 0 0 0-1.26.727l-5.681 9.839a1.454 1.454 0 0 0 0 1.455l.791 1.37a1.454 1.454 0 0 0 1.26.726h1.58a1.454 1.454 0 0 0 1.26-.726Z';
    function drawQwenMark(ctx, cx, cy, size, color) {
      try {
        var path = new Path2D(QWEN_PATH);
        var s = size / 24;
        ctx.save();
        ctx.translate(cx - size / 2, cy - size / 2);
        ctx.scale(s, s);
        ctx.fillStyle = color || '#ffffff';
        ctx.fill(path);
        ctx.restore();
      } catch (e) {
        ctx.save(); ctx.fillStyle = color || '#ffffff';
        ctx.beginPath(); ctx.arc(cx, cy, size * 0.36, 0, AN); ctx.fill(); ctx.restore();
      }
    }
    function drawPlum(ctx, x, y, s, color, center) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(0.3);
      ctx.fillStyle = color;
      for (var k = 0; k < 5; k++) {
        ctx.rotate(AN / 5);
        ctx.beginPath(); ctx.ellipse(0, -s * 0.62, s * 0.36, s * 0.52, 0, 0, AN); ctx.fill();
      }
      if (center) { ctx.fillStyle = center; ctx.beginPath(); ctx.arc(0, 0, s * 0.24, 0, AN); ctx.fill(); }
      ctx.restore();
    }
    function drawMeander(ctx, x, y, w, h, color, lineW, repeat) {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lineW; ctx.lineJoin = 'miter';
      var step = w / repeat;
      for (var i = 0; i < repeat; i++) {
        var ox = x + i * step;
        ctx.beginPath();
        ctx.moveTo(ox, y + h); ctx.lineTo(ox, y);
        ctx.lineTo(ox + step * 0.82, y); ctx.lineTo(ox + step * 0.82, y + h * 0.72);
        ctx.lineTo(ox + step * 0.34, y + h * 0.72); ctx.lineTo(ox + step * 0.34, y + h * 0.34);
        ctx.lineTo(ox + step * 0.58, y + h * 0.34);
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ox + step * 0.82, y + h); ctx.lineTo(ox + step, y + h); ctx.stroke();
      }
      ctx.restore();
    }
    function drawCloudCurl(ctx, x, y, s, color, alpha) {
      ctx.save(); ctx.globalAlpha = alpha == null ? 0.5 : alpha;
      ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.2, s * 0.12); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - s, y + s * 0.25);
      ctx.bezierCurveTo(x - s * 0.8, y - s * 0.5, x - s * 0.1, y - s * 0.45, x - s * 0.1, y + s * 0.1);
      ctx.bezierCurveTo(x - s * 0.1, y + s * 0.45, x + s * 0.38, y + s * 0.45, x + s * 0.42, y);
      ctx.bezierCurveTo(x + s * 0.72, y - s * 0.3, x + s, y + s * 0.08, x + s * 0.9, y + s * 0.4);
      ctx.stroke(); ctx.restore();
    }

    // ---------------------------------------------------------------- textures
    var hatBadgeTex = canvasTex(256, 256, function (ctx) {
      var g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#3a58d8'); g.addColorStop(0.55, '#2437ae'); g.addColorStop(1, '#151e74');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = 0.88; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(128, 128, 108, 0, AN); ctx.stroke();
      ctx.strokeStyle = '#efcf8a'; ctx.lineWidth = 4; ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(128, 128, 97, 0, AN); ctx.stroke();
      drawQwenMark(ctx, 128, 128, 138, '#ffffff');
    });
    var roundBadgeTex = canvasTex(256, 256, function (ctx) {
      ctx.fillStyle = '#f8f9ff'; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#3346b4'; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.arc(128, 128, 104, 0, AN); ctx.stroke();
      ctx.strokeStyle = '#d7b46c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(128, 128, 118, 0, AN); ctx.stroke();
      drawQwenMark(ctx, 128, 128, 128, '#2f43b6');
    });

    var skirtTex = canvasTex(512, 512, function (ctx, W, Hh) {
      var g = ctx.createLinearGradient(0, 0, 0, Hh);
      g.addColorStop(0, '#3a47a8'); g.addColorStop(0.45, '#4759be'); g.addColorStop(0.82, '#586bd0'); g.addColorStop(1, '#6a7de2');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
      for (var i = 0; i < 18; i++) {
        var x = i * W / 18;
        var sg = ctx.createLinearGradient(x, 0, x + W / 18, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0.09)'); sg.addColorStop(0.5, 'rgba(18,24,84,0.18)'); sg.addColorStop(1, 'rgba(255,255,255,0.05)');
        ctx.fillStyle = sg; ctx.fillRect(x, 0, W / 18 + 1, Hh);
      }
      for (var c = 0; c < 7; c++) drawCloudCurl(ctx, 40 + c * 78 + (c % 2) * 18, 210 + (c % 3) * 44, 16, '#dfe6ff', 0.24);
      // lower decorative border band
      ctx.fillStyle = 'rgba(26,32,104,0.5)'; ctx.fillRect(0, 360, W, 152);
      ctx.fillStyle = '#d5deff'; ctx.globalAlpha = 0.9;
      ctx.fillRect(0, 368, W, 7); ctx.fillRect(0, 392, W, 3);
      ctx.globalAlpha = 1;
      drawMeander(ctx, 0, 404, W, 42, '#ecd28d', 3.4, 12);
      ctx.strokeStyle = 'rgba(236,210,141,0.95)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 462); ctx.lineTo(W, 462); ctx.stroke();
      ctx.strokeStyle = 'rgba(212,222,255,0.85)'; ctx.lineWidth = 2.2;
      for (var d = 0; d < 12; d++) {
        var ox = d * W / 12;
        ctx.beginPath();
        ctx.moveTo(ox + W / 24, 470); ctx.lineTo(ox + W / 12 * 0.82, 484); ctx.lineTo(ox + W / 24, 498); ctx.lineTo(ox + W / 12 * 0.18, 484); ctx.closePath(); ctx.stroke();
      }
      ctx.fillStyle = '#8fa2ee'; ctx.fillRect(0, 500, W, 12);
    });

    var apronTex = canvasTex(512, 512, function (ctx, W, Hh) {
      var g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, '#dfe6f8'); g.addColorStop(0.16, '#f6f8ff'); g.addColorStop(0.5, '#ffffff');
      g.addColorStop(0.84, '#f6f8ff'); g.addColorStop(1, '#dfe6f8');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
      var sg = ctx.createLinearGradient(0, 0, 0, Hh);
      sg.addColorStop(0, 'rgba(110,128,200,0.16)'); sg.addColorStop(0.25, 'rgba(255,255,255,0)');
      sg.addColorStop(0.82, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(116,134,210,0.16)');
      ctx.fillStyle = sg; ctx.fillRect(0, 0, W, Hh);
      // gold + blue side piping
      ctx.strokeStyle = '#d8b76c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(24, Hh); ctx.moveTo(W - 28, 0); ctx.lineTo(W - 24, Hh); ctx.stroke();
      ctx.strokeStyle = '#7d90e0'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(42, 0); ctx.lineTo(38, Hh); ctx.moveTo(W - 42, 0); ctx.lineTo(W - 38, Hh); ctx.stroke();
      // blue-white porcelain floral branch
      ctx.strokeStyle = '#9aaae8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(140, 470); ctx.bezierCurveTo(170, 400, 150, 350, 226, 300); ctx.bezierCurveTo(272, 268, 290, 220, 338, 178); ctx.stroke();
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(176, 384); ctx.quadraticCurveTo(226, 380, 268, 338); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(196, 338); ctx.quadraticCurveTo(160, 310, 118, 300); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(270, 270); ctx.quadraticCurveTo(326, 282, 368, 252); ctx.stroke();
      var pts = [[176, 384, 22], [226, 340, 18], [268, 338, 24], [162, 306, 20], [118, 300, 16], [226, 300, 19], [338, 178, 16], [368, 252, 18], [300, 226, 15], [118, 430, 18]];
      for (var i = 0; i < pts.length; i++) drawPlum(ctx, pts[i][0], pts[i][1], pts[i][2], 'rgba(106,128,222,0.88)', 'rgba(247,250,255,0.95)');
      drawCloudCurl(ctx, 372, 420, 26, '#93a5e5', 0.38);
      drawCloudCurl(ctx, 150, 160, 20, '#93a5e5', 0.28);
      // gold center diamond chain
      function diamond(x, y, sz, gem) {
        ctx.save(); ctx.translate(x, y);
        ctx.strokeStyle = '#d3ae63'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath(); ctx.moveTo(0, -sz); ctx.lineTo(sz * 0.72, 0); ctx.lineTo(0, sz); ctx.lineTo(-sz * 0.72, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (gem) {
          ctx.fillStyle = '#5a70d8';
          ctx.beginPath(); ctx.moveTo(0, -sz * 0.46); ctx.lineTo(sz * 0.33, 0); ctx.lineTo(0, sz * 0.46); ctx.lineTo(-sz * 0.33, 0); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      diamond(256, 62, 16, true); diamond(256, 104, 11, false); diamond(256, 142, 13, true);
      ctx.strokeStyle = '#d3ae63'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(256, 156); ctx.lineTo(256, 196); ctx.stroke();
      diamond(256, 210, 12, false);
      // hem trim
      ctx.fillStyle = '#8ea0ea'; ctx.globalAlpha = 0.8; ctx.fillRect(0, Hh - 14, W, 4);
      ctx.fillStyle = '#e2c480'; ctx.globalAlpha = 0.9; ctx.fillRect(0, Hh - 22, W, 3);
      ctx.globalAlpha = 1;
    });

    var robeTex = canvasTex(512, 512, function (ctx, W, Hh) {
      var g = ctx.createLinearGradient(0, 0, 0, Hh);
      g.addColorStop(0, '#242a60'); g.addColorStop(0.55, '#2b3374'); g.addColorStop(1, '#333d88');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
      for (var i = 0; i < 12; i++) {
        var x = i * W / 12;
        var sg = ctx.createLinearGradient(x, 0, x + W / 12, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0.06)'); sg.addColorStop(0.5, 'rgba(8,10,40,0.22)'); sg.addColorStop(1, 'rgba(255,255,255,0.04)');
        ctx.fillStyle = sg; ctx.fillRect(x, 0, W / 12 + 1, Hh);
      }
      for (var c = 0; c < 6; c++) {
        drawCloudCurl(ctx, 46 + c * 86, 190 + (c % 3) * 54, 20, '#c9a55e', 0.34);
        drawCloudCurl(ctx, 80 + c * 86, 300 + (c % 2) * 40, 14, '#8f9be0', 0.34);
      }
      ctx.fillStyle = 'rgba(15,18,58,0.55)'; ctx.fillRect(0, 372, W, 140);
      ctx.fillStyle = '#e2c07a'; ctx.globalAlpha = 0.9; ctx.fillRect(0, 378, W, 6); ctx.fillRect(0, 400, W, 3);
      ctx.globalAlpha = 1;
      drawMeander(ctx, 0, 412, W, 42, '#e6c682', 3.4, 12);
      ctx.strokeStyle = '#e6c682'; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(0, 468); ctx.lineTo(W, 468); ctx.stroke();
      ctx.fillStyle = 'rgba(22,26,80,0.85)'; ctx.fillRect(0, 478, W, 34);
      // corner ornaments at bottom edge
      for (var k = 0; k < 8; k++) drawPlum(ctx, 32 + k * 64, 496, 10, 'rgba(230,198,130,0.85)', 'rgba(30,36,100,0.9)');
    });

    var frillTex = canvasTex(256, 256, function (ctx, W, Hh) {
      ctx.fillStyle = '#f4f4fc'; ctx.fillRect(0, 0, W, Hh);
      for (var i = 0; i < 16; i++) {
        var x = i * W / 16;
        var sg = ctx.createLinearGradient(x, 0, x + W / 16, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0.6)'); sg.addColorStop(0.5, 'rgba(168,180,228,0.34)'); sg.addColorStop(1, 'rgba(255,255,255,0.45)');
        ctx.fillStyle = sg; ctx.fillRect(x, 0, W / 16 + 1, Hh);
      }
      ctx.fillStyle = 'rgba(120,140,214,0.42)'; ctx.fillRect(0, Hh - 18, W, 7);
    });

    var fanTex = canvasTex(512, 512, function (ctx, W, Hh) {
      var cx = W / 2, cy = Hh * 0.944, R = Hh * 0.84;
      ctx.clearRect(0, 0, W, Hh);
      var a0 = 25 * Math.PI / 180, a1 = 155 * Math.PI / 180;
      function fanPath(r) {
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a0) * r, cy - Math.sin(a0) * r);
        for (var i = 0; i <= 36; i++) { var a = a0 + (a1 - a0) * i / 36; ctx.lineTo(cx + Math.cos(a) * r, cy - Math.sin(a) * r); }
        ctx.closePath();
      }
      ctx.save(); fanPath(R); ctx.clip();
      var g = ctx.createRadialGradient(cx, cy, 8, cx, cy, R);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.30, '#eef2ff'); g.addColorStop(0.58, '#c3d0ff'); g.addColorStop(0.82, '#93a7f2'); g.addColorStop(1, '#6479db');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
      for (var k = 0; k < 20; k++) {
        var a = a0 + (a1 - a0) * k / 19;
        ctx.strokeStyle = k % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)';
        ctx.lineWidth = k % 2 ? 5 : 10;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R, cy - Math.sin(a) * R); ctx.stroke();
      }
      for (var m = 0; m < 3; m++) {
        ctx.beginPath();
        for (var t = 0; t <= 24; t++) {
          var aa = a0 + (a1 - a0) * t / 24;
          var rr = R * (0.58 + m * 0.08) + Math.sin(t * 0.7 + m) * 7;
          var xx = cx + Math.cos(aa) * rr, yy = cy - Math.sin(aa) * rr;
          if (t === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.26)'; ctx.lineWidth = 7; ctx.stroke();
      }
      var blooms = [[0.58, 0.20, 24], [0.88, 0.42, 18], [0.52, 0.36, 16], [0.80, 0.86, 22], [0.72, 1.0, 14], [0.55, 0.10, 15], [0.92, 0.36, 14]];
      for (var bi = 0; bi < blooms.length; bi++) {
        var br = blooms[bi][0] * R, ba = a0 + (a1 - a0) * blooms[bi][1];
        drawPlum(ctx, cx + Math.cos(ba) * br, cy - Math.sin(ba) * br, blooms[bi][2], 'rgba(74,96,206,0.88)', 'rgba(246,222,160,0.96)');
      }
      var bg = ctx.createLinearGradient(0, cy - R, 0, cy - R * 0.25);
      bg.addColorStop(0, 'rgba(42,54,140,0.42)'); bg.addColorStop(0.32, 'rgba(42,54,140,0)');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, Hh);
      ctx.restore();
    });

    var mSkirtMap = texMat(skirtTex, { roughness: 0.72, side: T.DoubleSide });
    var mApronMap = texMat(apronTex, { roughness: 0.78, side: T.DoubleSide });
    var mRobeMap = texMat(robeTex, { roughness: 0.84, side: T.DoubleSide });
    var mFrill = texMat(frillTex, { roughness: 0.86, side: T.DoubleSide });
    var mFanMap = texMat(fanTex, { roughness: 0.56, metalness: 0.03, side: T.DoubleSide });
    var mHatBadge = texMat(hatBadgeTex, { roughness: 0.36, metalness: 0.14 });
    var mRoundBadge = texMat(roundBadgeTex, { roughness: 0.38, metalness: 0.1 });

    // ---------------------------------------------------------------- geometry helpers
    function lockGeo(pts, width, thick, opts) {
      opts = opts || {};
      var curve = new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }), false, 'catmullrom', 0.5);
      var segs = opts.segs || 16, radial = opts.radial || 6;
      var pos = [], uv = [], idx = [];
      var ref = opts.ref ? new T.Vector3(opts.ref[0], opts.ref[1], opts.ref[2]) : new T.Vector3(0, 0, 1);
      var P = new T.Vector3(), tan = new T.Vector3(), side = new T.Vector3(), out = new T.Vector3();
      var taper = opts.taper || 2.2;
      for (var i = 0; i <= segs; i++) {
        var t = i / segs;
        curve.getPointAt(t, P); curve.getTangentAt(t, tan); tan.normalize();
        var r = ref.clone();
        if (Math.abs(tan.dot(r)) > 0.93) r.set(0, 1, 0);
        side.crossVectors(tan, r).normalize();
        out.crossVectors(side, tan).normalize();
        var prof = (0.56 + 0.44 * Math.sin(Math.PI * Math.min(1, t * 1.16))) * (1 - Math.pow(t, taper));
        if (i === segs) prof = opts.tip == null ? 0.035 : opts.tip;
        var w = width * prof, th = thick * prof;
        for (var j = 0; j <= radial; j++) {
          var ang = j / radial * AN;
          var cx = Math.cos(ang) * w, cy = Math.sin(ang) * th;
          pos.push(P.x + side.x * cx + out.x * cy, P.y + side.y * cx + out.y * cy, P.z + side.z * cx + out.z * cy);
          uv.push(j / radial, t);
        }
      }
      for (var ii = 0; ii < segs; ii++) {
        for (var jj = 0; jj < radial; jj++) {
          var a = ii * (radial + 1) + jj, b = a + 1, c = a + radial + 1, d = c + 1;
          idx.push(a, c, b, b, c, d);
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    function addLock(parent, pts, width, thick, material, opts) {
      var mesh = H.add(parent, lockGeo(pts, width, thick, opts), material, opts && opts.pos ? opts.pos : null, null, [1, 1, 1]);
      mesh.frustumCulled = false;
      return mesh;
    }
    function shellGeo(o) {
      var segU = o.segU || 64, segV = o.segV || 10;
      var startA = o.startA == null ? -Math.PI : o.startA;
      var endA = o.endA == null ? Math.PI : o.endA;
      var folds = o.folds || 0, amp = o.amp || 0, phase = o.phase || 0;
      var flare = o.flarePow || 1.06;
      var pos = [], uv = [], idx = [];
      for (var j = 0; j <= segV; j++) {
        var v = j / segV;
        var y = lerp(o.topY, o.bottomY, v);
        var baseR = lerp(o.topR, o.bottomR, Math.pow(v, flare));
        for (var i = 0; i <= segU; i++) {
          var u = i / segU;
          var a = lerp(startA, endA, u);
          var fold = folds ? Math.sin(a * folds + phase + v * 0.5) * amp * Math.pow(v, 0.8) : 0;
          var r = baseR + fold;
          var x = Math.sin(a) * r, z = Math.cos(a) * r;
          var yy = y + (folds ? Math.sin(a * folds * 0.5 + phase) * amp * 0.3 * Math.pow(v, 2.2) : 0);
          pos.push(x, yy, z);
          uv.push(u, 1 - v);
        }
      }
      for (var jj = 0; jj < segV; jj++) {
        for (var ii = 0; ii < segU; ii++) {
          var a0 = jj * (segU + 1) + ii, b0 = a0 + 1, c0 = a0 + segU + 1, d0 = c0 + 1;
          idx.push(a0, c0, b0, b0, c0, d0);
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    function addShell(parent, o) {
      var mesh = H.add(parent, shellGeo(o), o.material, o.pos || null, null, [1, 1, 1]);
      mesh.frustumCulled = false;
      return mesh;
    }
    function makeTassel(parent, pos, len, mat, opt) {
      opt = opt || {};
      var s = opt.scale || 1;
      var g = H.group(parent, pos || [0, 0, 0], 'tassel');
      H.tube(g, [[0, 0, 0], [0, -0.020 * s, 0]], 0.0024 * s, mGold, 2, 5);
      H.sphere(g, 0.0085 * s, mGold, [0, -0.024 * s, 0], [1, 0.85, 1], 10);
      H.cyl(g, 0.0078 * s, 0.010 * s, 0.022 * s, mGold, [0, -0.042 * s, 0], null, 10);
      H.sphere(g, 0.012 * s, opt.beadMat || mBlue, [0, -0.056 * s, 0], [1, 0.92, 1], 10);
      H.cyl(g, 0.0085 * s, 0.012 * s, 0.016 * s, mGold, [0, -0.070 * s, 0], null, 10);
      H.cone(g, 0.024 * s, len * s, mat || mTasselBlue, [0, -0.088 * s - len * 0.5 * s, 0], null, 12);
      for (var k = 0; k < 3; k++) {
        var a = k / 3 * AN;
        H.cyl(g, 0.0018 * s, 0.005 * s, len * 0.82 * s, mat || mTasselBlue, [Math.cos(a) * 0.012 * s, -0.094 * s - len * 0.42 * s, Math.sin(a) * 0.012 * s], null, 5);
      }
      if (!opt.noSway) tassels.push(g);
      return g;
    }
    function makeSatinBow(parent, pos, opt) {
      opt = opt || {};
      var s = opt.scale || 1;
      var g = H.group(parent, pos, opt.name || 'bow');
      if (opt.rot) g.rotation.set(opt.rot[0] || 0, opt.rot[1] || 0, opt.rot[2] || 0);
      var matA = opt.matA || mRibbon, matB = opt.matB || mBlue, knotMat = opt.knotMat || mSash;
      for (var sd = -1; sd <= 1; sd += 2) {
        var loop = H.sphere(g, 0.050 * s, matA, [sd * 0.056 * s, 0.010 * s, 0], [1.25, 0.72, 0.36], 18);
        loop.rotation.z = sd * 0.30;
        var inner = H.sphere(g, 0.030 * s, matB, [sd * 0.036 * s, 0.006 * s, 0.014 * s], [1.22, 0.64, 0.30], 14);
        inner.rotation.z = sd * 0.26;
      }
      H.sphere(g, 0.030 * s, knotMat, [0, -0.002 * s, 0.018 * s], [1.0, 0.96, 0.78], 16);
      return g;
    }

    // ================================================================ FEET / SOCKS / SHOES
    function buildFoot(side, name) {
      var g = H.group(body, [side * 0.078, 0, 0.004], name);
      H.cyl(g, 0.045, 0.050, 0.105, mSock, [0, 0.105, 0], null, 18);
      H.torus(g, 0.050, 0.013, mWhiteSoft, [0, 0.152, 0], [Math.PI / 2, 0, 0], AN, 24);
      H.torus(g, 0.052, 0.007, mBlue, [0, 0.140, 0], [Math.PI / 2, 0, 0], AN, 24);
      H.box(g, 0.095, 0.052, 0.148, mShoe, [0, 0.040, 0.028], null, 0.032);
      H.sphere(g, 0.052, mShoe, [0, 0.042, 0.086], [0.92, 0.74, 1.18], 18);
      H.box(g, 0.100, 0.013, 0.160, mGold, [0, 0.013, 0.030], null, 0.02);
      H.box(g, 0.062, 0.014, 0.032, mRibbon, [0, 0.072, 0.046], null, 0.01);
      H.sphere(g, 0.013, mBlue, [0, 0.079, 0.050], [1.25, 0.72, 0.7], 12);
      H.sphere(g, 0.007, mGold, [0, 0.086, 0.052], [1, 1, 0.7], 10);
      return g;
    }
    rig.footL = buildFoot(1, 'footL');
    rig.footR = buildFoot(-1, 'footR');

    // ================================================================ SKIRT (pivot at waist)
    var skirtG = H.group(body, [0, WAIST_Y, 0], 'chibiSkirt');
    rig.skirt = skirtG;
    // white ruffled petticoat tiers (longer than the blue skirt)
    addShell(skirtG, { topR: 0.200, bottomR: 0.292, topY: -0.150, bottomY: -0.286, folds: 26, amp: 0.019, flarePow: 1.0, segU: 112, segV: 10, material: mFrill, phase: 0.3 });
    addShell(skirtG, { topR: 0.168, bottomR: 0.278, topY: -0.100, bottomY: -0.234, folds: 22, amp: 0.016, flarePow: 1.05, segU: 104, segV: 8, material: mFrill, phase: 1.4 });
    // blue pleated main skirt
    addShell(skirtG, { topR: 0.118, bottomR: 0.282, topY: 0.02, bottomY: -0.224, folds: 16, amp: 0.016, flarePow: 1.06, segU: 128, segV: 16, material: mSkirtMap, phase: 0.2 });
    H.torus(skirtG, 0.281, 0.0045, mGold, [0, -0.220, 0], [Math.PI / 2, 0, 0], AN, 96);
    // navy outer robe skirt (open at the front)
    addShell(skirtG, { topR: 0.136, bottomR: 0.326, topY: 0.03, bottomY: -0.238, folds: 8, amp: 0.010, flarePow: 1.07, segU: 104, segV: 16, material: mRobeMap, phase: 0.5, startA: 0.84, endA: AN - 0.84 });
    // white floral apron on the front
    addShell(skirtG, { topR: 0.124, bottomR: 0.297, topY: 0.014, bottomY: -0.205, folds: 0, amp: 0, flarePow: 1.04, segU: 36, segV: 14, material: mApronMap, phase: 0, startA: -0.60, endA: 0.60 });
    // apron edge piping (gold curves)
    (function () {
      var ptsL = [], ptsR = [];
      for (var v = 0; v <= 12; v++) {
        var t = v / 12;
        var rr = lerp(0.124, 0.297, Math.pow(t, 1.04)) + 0.004;
        var yy = lerp(0.014, -0.205, t);
        ptsL.push([Math.sin(-0.60) * rr, yy, Math.cos(-0.60) * rr]);
        ptsR.push([Math.sin(0.60) * rr, yy, Math.cos(0.60) * rr]);
      }
      H.tube(skirtG, ptsL, 0.0042, mGold, 20, 5);
      H.tube(skirtG, ptsR, 0.0042, mGold, 20, 5);
    })();

    // ================================================================ TORSO / BODICE
    var torso = H.group(body, [0, WAIST_Y, 0], 'chibiTorso');
    rig.torso = torso;
    H.lathe(torso, [[0.002, -0.020], [0.118, -0.015], [0.114, 0.02], [0.112, 0.06], [0.120, 0.10], [0.126, 0.14], [0.114, 0.172], [0.086, 0.196], [0.055, 0.206]], mWhite, [0, 0, 0], null, 32);
    // white shoulder collar capelet (open at the front)
    addShell(torso, { topR: 0.060, bottomR: 0.152, topY: 0.212, bottomY: 0.132, folds: 0, amp: 0, flarePow: 0.9, segU: 54, segV: 6, material: mWhiteSoft, startA: 0.62, endA: AN - 0.62 });
    // blue piping along collar hem
    (function () {
      var pts = [];
      for (var i = 0; i <= 28; i++) {
        var a = lerp(0.62, AN - 0.62, i / 28);
        pts.push([Math.sin(a) * 0.153, 0.134, Math.cos(a) * 0.153]);
      }
      H.tube(torso, pts, 0.0046, mBlue, 36, 5);
      var pts2 = pts.map(function (p) { return [p[0] * 1.03, p[1] - 0.010, p[2] * 1.03]; });
      H.tube(torso, pts2, 0.0028, mGold, 36, 5);
    })();
    // front white lapel strips
    addLock(torso, [[-0.095, 0.196, 0.070], [-0.070, 0.150, 0.112], [-0.045, 0.112, 0.132]], 0.040, 0.010, mWhiteSoft, { ref: [0, 0, 1], segs: 8, taper: 0.6 });
    addLock(torso, [[0.095, 0.196, 0.070], [0.070, 0.150, 0.112], [0.045, 0.112, 0.132]], 0.040, 0.010, mWhiteSoft, { ref: [0, 0, 1], segs: 8, taper: 0.6 });
    // stand collar + trims
    H.cyl(torso, 0.060, 0.067, 0.048, mWhiteSoft, [0, 0.222, 0], null, 24);
    H.torus(torso, 0.060, 0.0048, mBlue, [0, 0.245, 0], [Math.PI / 2, 0, 0], AN, 28);
    H.torus(torso, 0.066, 0.0042, mGold, [0, 0.200, 0], [Math.PI / 2, 0, 0], AN, 28);
    H.sphere(torso, 0.009, mGold, [0, 0.214, 0.064], [1.1, 0.9, 0.6], 12);
    H.sphere(torso, 0.006, mBlue, [0, 0.214, 0.070], [1, 1, 0.6], 10);
    // waist sash
    H.cyl(torso, 0.121, 0.124, 0.040, mBlue, [0, 0.010, 0], null, 32);
    H.torus(torso, 0.123, 0.0048, mGold, [0, 0.032, 0], [Math.PI / 2, 0, 0], AN, 40);
    H.torus(torso, 0.125, 0.0048, mGold, [0, -0.012, 0], [Math.PI / 2, 0, 0], AN, 40);
    // small side sash bow at character's left hip
    var sideBow = makeSatinBow(torso, [0.088, 0.008, 0.098], { scale: 0.62, rot: [0.02, 0.34, -0.30], name: 'sashBow' });
    addLock(torso, [[0.070, -0.012, 0.112], [0.112, -0.085, 0.132], [0.120, -0.170, 0.140]], 0.030, 0.006, mRibbon, { ref: [0, 0, 1], segs: 10, taper: 0.8 });
    H.sphere(torso, 0.009, mGold, [0.121, -0.175, 0.141], [1, 1, 0.8], 10);

    // big chest bow with Qwen rosette badge
    var chestBow = makeSatinBow(torso, [0, 0.132, 0.118], { scale: 1.02, name: 'chestBow' });
    (function () {
      var badge = H.add(chestBow, new T.CircleGeometry(0.034, 28), mRoundBadge, [0, -0.004, 0.037], null, [1, 1, 1]);
      badge.renderOrder = 1;
      H.torus(chestBow, 0.036, 0.0065, mGold, [0, -0.004, 0.040], null, AN, 28);
      // ribbon tails
      addLock(chestBow, [[-0.016, -0.020, 0.010], [-0.052, -0.090, 0.034], [-0.070, -0.170, 0.040], [-0.094, -0.235, 0.036]], 0.038, 0.007, mRibbon, { ref: [0, 0, 1], segs: 12, taper: 0.7 });
      addLock(chestBow, [[0.016, -0.020, 0.010], [0.052, -0.090, 0.034], [0.070, -0.170, 0.040], [0.094, -0.235, 0.036]], 0.038, 0.007, mRibbon, { ref: [0, 0, 1], segs: 12, taper: 0.7 });
      H.sphere(chestBow, 0.0095, mGold, [-0.095, -0.238, 0.036], [1, 1.15, 0.7], 10);
      H.sphere(chestBow, 0.0095, mGold, [0.095, -0.238, 0.036], [1, 1.15, 0.7], 10);
    })();

    // ================================================================ ARMS (puffy sleeves + big bell cuffs)
    function makeArm(side, name) {
      var arm = H.group(torso, [side * 0.136, 0.158, 0], name + 'Arm');
      H.sphere(arm, 0.058, mWhite, [0, 0.002, 0], [1.0, 0.92, 0.95], 20);
      H.torus(arm, 0.050, 0.0052, mBlue, [0, -0.044, 0], [Math.PI / 2, 0, 0], AN, 24);
      H.torus(arm, 0.052, 0.0034, mGold, [0, -0.054, 0], [Math.PI / 2, 0, 0], AN, 24);
      H.cyl(arm, 0.050, 0.070, 0.150, mRobe, [0, -0.110, 0], null, 22);
      H.cyl(arm, 0.070, 0.120, 0.150, mRobe, [0, -0.240, 0], null, 26);
      // pale + gold cuff rings
      H.torus(arm, 0.119, 0.0068, mGold, [0, -0.316, 0], [Math.PI / 2, 0, 0], AN, 34);
      H.torus(arm, 0.117, 0.0046, mTasselPale, [0, -0.296, 0], [Math.PI / 2, 0, 0], AN, 34);
      var lining = H.add(arm, new T.CircleGeometry(0.113, 30), mRibbon, [0, -0.317, 0], [Math.PI / 2, 0, 0], [1, 1, 1]);
      lining.renderOrder = 0;
      // gold cloud emblem on the outer sleeve
      H.add(arm, new T.OctahedronGeometry(0.020, 0), mGold, [side * 0.088, -0.225, 0.052], [0, side * 0.4, 0], [1.0, 0.72, 0.32]);
      var wrist = H.group(arm, [0, -0.318, 0.015], name + 'Wrist');
      H.sphere(wrist, 0.042, mWhiteSoft, [0, -0.008, 0.006], [1.0, 1.08, 0.92], 18);
      H.capsule(wrist, 0.012, 0.026, mWhiteSoft, [-side * 0.030, -0.008, 0.022], [0.45, 0, side * -0.6], [1, 1, 0.9], 10);
      return { arm: arm, wrist: wrist };
    }
    var armR = makeArm(-1, 'right');
    var armL = makeArm(1, 'left');
    rig.armR = armR.arm; rig.wristR = armR.wrist;
    rig.armL = armL.arm; rig.wristL = armL.wrist;

    // ================================================================ FAN (right hand / screen left)
    var fan = H.group(rig.wristR, [0.005, -0.060, 0.168], 'chibiFan');
    rig.fan = fan;
    fan.rotation.set(0.05, -0.16, -0.24);
    var FAN_BASE_ROT = [fan.rotation.x, fan.rotation.y, fan.rotation.z];
    var FAN_R = 0.186, FAN_A0 = 25 * Math.PI / 180, FAN_A1 = 155 * Math.PI / 180;
    (function () {
      var segA = 26, segR = 6, pos = [], uv = [], idx = [];
      for (var j = 0; j <= segR; j++) {
        var rr = FAN_R * j / segR;
        for (var i = 0; i <= segA; i++) {
          var a = lerp(FAN_A0, FAN_A1, i / segA);
          var x = Math.cos(a) * rr, y = Math.sin(a) * rr;
          pos.push(x, y, 0);
          uv.push((256 + (x / FAN_R) * 432) / 512, 1 - (483 - (y / FAN_R) * 432) / 512);
        }
      }
      for (var jj = 0; jj < segR; jj++) for (var ii = 0; ii < segA; ii++) {
        var a0 = jj * (segA + 1) + ii, b0 = a0 + 1, c0 = a0 + segA + 1, d0 = c0 + 1;
        idx.push(a0, c0, b0, b0, c0, d0);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      var leaf = H.add(fan, g, mFanMap, [0, 0, 0.002], null, [1, 1, 1]);
      leaf.frustumCulled = false;
      for (var r = 0; r <= 6; r++) {
        var ra = lerp(FAN_A0 + 0.05, FAN_A1 - 0.05, r / 6);
        H.tube(fan, [[0, 0, 0.006], [Math.cos(ra) * FAN_R * 0.5, Math.sin(ra) * FAN_R * 0.5, 0.0065], [Math.cos(ra) * FAN_R * 0.965, Math.sin(ra) * FAN_R * 0.965, 0.006]], 0.0016, mGold, 2, 4);
      }
      for (var gs = 0; gs < 2; gs++) {
        var ga = gs === 0 ? FAN_A0 : FAN_A1;
        H.tube(fan, [[-Math.cos(ga) * 0.028, -Math.sin(ga) * 0.028, 0.002], [Math.cos(ga) * FAN_R * 0.99, Math.sin(ga) * FAN_R * 0.99, 0.002]], 0.0034, mDarkWood, 2, 5);
        H.tube(fan, [[0, 0, 0.007], [Math.cos(ga) * FAN_R * 0.99, Math.sin(ga) * FAN_R * 0.99, 0.007]], 0.002, mGold, 2, 4);
      }
      H.cyl(fan, 0.010, 0.010, 0.012, mGold, [0, 0, 0.004], [Math.PI / 2, 0, 0], 14);
      H.sphere(fan, 0.007, mBlue, [0, 0, 0.012], [1, 1, 0.6], 10);
      var ha = 250 * Math.PI / 180;
      H.tube(fan, [[0, 0, 0.001], [Math.cos(ha) * 0.062, Math.sin(ha) * 0.062, 0.001]], 0.0058, mDarkWood, 2, 8);
      H.sphere(fan, 0.013, mBeadPurple, [0, -0.018, 0.006], [1, 1, 0.85], 12);
      var ft = makeTassel(fan, [0, -0.026, 0.006], 0.075, mTasselBlue, { scale: 0.62 });
      rig.fanTassel = ft;
    })();

    // ================================================================ POUCH (left hand / screen right)
    var pouch = H.group(rig.wristL, [0, -0.022, 0], 'chibiPouch');
    rig.pouch = pouch;
    for (var cl = 0; cl < 4; cl++) {
      var link = H.torus(pouch, 0.0095, 0.0028, mGold, [0, -0.014 - cl * 0.020, 0], [cl % 2 ? 0 : Math.PI / 2, 0, cl % 2 ? Math.PI / 2 : 0], AN, 12);
      link.scale.set(1.0, 1.45, 1.0);
    }
    var pouchBody = H.group(pouch, [0, -0.135, 0], 'pouchBody');
    // soft round pouch
    H.sphere(pouchBody, 0.062, mWhiteSoft, [0, 0, 0], [1.04, 0.94, 0.80], 24);
    H.sphere(pouchBody, 0.028, mWhiteSoft, [0, 0.050, 0], [0.9, 0.9, 0.8], 14);
    H.torus(pouchBody, 0.041, 0.0062, mGold, [0, 0.038, 0], [Math.PI / 2, 0, 0], AN, 24);
    H.torus(pouchBody, 0.045, 0.0055, mGold, [0, -0.050, 0], [Math.PI / 2, 0, 0], AN, 24);
    // blue horizontal band + badge
    H.torus(pouchBody, 0.061, 0.0055, mBlue, [0, 0.000, 0], [Math.PI / 2, 0, 0], AN, 36).scale.set(1.02, 1.0, 0.80);
    var pBadge = H.add(pouchBody, new T.CircleGeometry(0.027, 24), mRoundBadge, [0, 0.002, 0.049], null, [1, 1, 1]);
    pBadge.renderOrder = 1;
    H.torus(pouchBody, 0.029, 0.005, mGold, [0, 0.002, 0.051], null, AN, 24);
    // top drawstring bow + knot
    var pTie = makeSatinBow(pouchBody, [0, 0.058, 0.020], { scale: 0.42, name: 'pouchTie' });
    H.tube(pTie, [[0, 0, 0], [-0.030, -0.026, 0.004], [-0.036, -0.060, 0.0]], 0.0038, mBlue, 8, 5);
    H.tube(pTie, [[0, 0, 0], [0.030, -0.026, 0.004], [0.036, -0.060, 0.0]], 0.0038, mBlue, 8, 5);
    // bottom bow + twin tassels
    var pBot = makeSatinBow(pouchBody, [0, -0.052, 0.030], { scale: 0.44, name: 'pouchBottom' });
    makeTassel(pBot, [0.016, -0.016, 0.004], 0.085, mTasselBlue, { scale: 0.62 });
    makeTassel(pBot, [-0.016, -0.016, 0.004], 0.072, mTasselPale, { scale: 0.58 });

    // ================================================================ BUBBLE TEA CUP (sip action; torso-space prop)
    var cup = H.group(torso, [0, 0.33, 0.25], 'chibiCup');
    rig.cup = cup;
    cup.visible = false;
    H.cyl(cup, 0.030, 0.023, 0.070, mWhiteSoft, [0, 0, 0], null, 18);
    H.cyl(cup, 0.032, 0.032, 0.012, mBlue, [0, 0.040, 0], null, 18);
    H.torus(cup, 0.033, 0.004, mGold, [0, 0.034, 0], [Math.PI / 2, 0, 0], AN, 20);
    H.cyl(cup, 0.032, 0.028, 0.030, H.fixed(0xc9a27a, { roughness: 0.6 }), [0, -0.006, 0], null, 18);
    H.cyl(cup, 0.004, 0.004, 0.085, mRibbon, [0.012, 0.070, 0], [0, 0, -0.24], 6);
    H.sphere(cup, 0.010, mBlue, [0, 0.010, 0.031], [1, 1, 0.6], 10);

    // ================================================================ HEAD
    var head = H.group(torso, [0, 0.475, 0], 'chibiHead');
    rig.head = head;
    var HRX = 0.30, HRY = 0.275, HRZ = 0.27;
    H.sphere(head, 1, mSkin, [0, 0, 0], [HRX, HRY, HRZ], 44);
    // ears (mostly hidden by hair)
    for (var es = -1; es <= 1; es += 2) H.sphere(head, 0.030, mSkin, [es * 0.292, -0.035, 0.0], [0.34, 0.95, 0.62], 14);
    // dangling earrings
    for (var er = -1; er <= 1; er += 2) {
      var eg = H.group(head, [er * 0.298, -0.075, 0.030], 'earring');
      H.torus(eg, 0.007, 0.002, mGold, [0, 0.004, 0], null, AN, 10);
      H.add(eg, new T.OctahedronGeometry(0.011, 0), mGold, [0, -0.020, 0], null, [0.78, 1.25, 0.4]);
      H.sphere(eg, 0.0065, mBlue, [0, -0.021, 0.003], [1, 1.25, 0.65], 10);
      H.sphere(eg, 0.0045, mGold, [0, -0.036, 0], [1, 1, 0.7], 8);
      H.cone(eg, 0.008, 0.030, mTasselBlue, [0, -0.058, 0], null, 10);
    }

    // ---- unified chibi face atlas
    var FACE_TEX = 1024;
    var faceCanvas = document.createElement('canvas');
    faceCanvas.width = FACE_TEX; faceCanvas.height = FACE_TEX;
    var faceCtx = faceCanvas.getContext('2d');
    var faceTex = new T.CanvasTexture(faceCanvas);
    if (T.SRGBColorSpace) faceTex.colorSpace = T.SRGBColorSpace;
    faceTex.anisotropy = 4;
    H.textures.push(faceTex);
    var mFaceMat = new T.MeshBasicMaterial({
      map: faceTex, transparent: true, depthWrite: false, toneMapped: false,
      side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2
    });
    H.extraMaterials.push(mFaceMat);
    var lastFaceKey = '';
    // ---- illustration face decal (原画贴图): drawn once the embedded image is ready
    var faceArtReady = false;
    var faceArtImg = (typeof Image !== 'undefined') ? new Image() : null;
    var lastFaceArgs = null;
    if (faceArtImg && typeof QWEN_CHIBI_FACE_DECAL === 'string') {
      faceArtImg.onload = function () {
        faceArtReady = true;
        lastFaceKey = '';
        if (lastFaceArgs) setChibiFace(lastFaceArgs[0], lastFaceArgs[1], lastFaceArgs[2], lastFaceArgs[3], lastFaceArgs[4]);
      };
      faceArtImg.src = QWEN_CHIBI_FACE_DECAL;
    }

    // ---- face patch on the ellipsoid front
    function faceSurface(x, y) {
      var q = Math.max(0.0001, 1 - (x / HRX) * (x / HRX) - (y / HRY) * (y / HRY));
      var z = HRZ * Math.sqrt(q);
      var nx = x / (HRX * HRX), ny = y / (HRY * HRY), nz = z / (HRZ * HRZ);
      var len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      return [x + nx / len * 0.0045, y + ny / len * 0.0045, z + nz / len * 0.0045];
    }
    var FACE_FX = 0.228, FACE_FY = 0.218;
    (function () {
      var nx = 40, ny = 32, pos = [], uv = [], idx = [];
      for (var j = 0; j <= ny; j++) {
        var v = j / ny, y = lerp(-FACE_FY, FACE_FY, v);
        var halfX = FACE_FX * Math.sqrt(Math.max(0.02, 1 - Math.pow(y / (FACE_FY * 1.24), 2)));
        for (var i = 0; i <= nx; i++) {
          var u = i / nx, x = lerp(-halfX, halfX, u);
          var p = faceSurface(x, y);
          pos.push(p[0], p[1], p[2]); uv.push(u, v);
        }
      }
      for (var jj = 0; jj < ny; jj++) for (var ii = 0; ii < nx; ii++) {
        var a0 = jj * (nx + 1) + ii, b0 = a0 + 1, c0 = a0 + nx + 1, d0 = c0 + 1;
        idx.push(a0, c0, b0, b0, c0, d0);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      var mesh = H.add(head, g, mFaceMat, null, null, [1, 1, 1]);
      mesh.renderOrder = 4;
      rig.face = mesh;
    })();

    function paintChibiFaceArt(eyeLMode, eyeRMode, mouthMode, browUp, browTilt) {
      var c = faceCtx, CW = FACE_TEX, CH = FACE_TEX;
      var META = (typeof QWEN_CHIBI_FACE_DECAL_META !== 'undefined') ? QWEN_CHIBI_FACE_DECAL_META : null;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.imageSmoothingEnabled = true;
      c.clearRect(0, 0, CW, CH);
      var S = 0.216 / 93;                 // world units per source pixel (eye separation 0.216 = 93 px)
      var EYE_Y_ART = -0.006, EYE_X_ART = 0.108;
      var MOUTH_X = -0.007, MOUTH_Y = -0.083;
      var SKIN = '#f9ebe8', LASH = '#2f1e42';
      // soft art-skin base under the decal so keyed-out hair gaps read as skin rather than the darker 3D ball
      var baseG = c.createRadialGradient(CW / 2, CH * 0.50, CW * 0.10, CW / 2, CH * 0.50, CW * 0.52);
      baseG.addColorStop(0, SKIN);
      baseG.addColorStop(0.74, SKIN);
      baseG.addColorStop(1, 'rgba(249,235,232,0)');
      c.fillStyle = baseG;
      c.fillRect(0, 0, CW, CH);
      if (META && faceArtImg) {
        var k = (CW / (2 * FACE_FX)) * S;
        var dx = CW / 2 + (META.x0 - META.ax) * k;
        var vAy = (FACE_FY - EYE_Y_ART) / (2 * FACE_FY);
        var dy = CH * vAy + (META.y0 - META.ay) * k;
        c.drawImage(faceArtImg, dx, dy, META.w * k, META.h * k);
      }
      c.save();
      c.translate(CW / 2, CH / 2);
      c.scale(CW / (2 * FACE_FX), -CH / (2 * FACE_FY));
      c.lineCap = 'round'; c.lineJoin = 'round';
      function coverEye(side) {
        c.fillStyle = SKIN;
        c.beginPath();
        c.ellipse(side * EYE_X_ART + 0.002, -0.002, 0.074, 0.065, 0, 0, AN);
        c.fill();
      }
      function arcEye(side, happy) {
        c.save();
        c.translate(side * EYE_X_ART, EYE_Y_ART);
        c.scale(side * 0.86, 0.86);
        c.strokeStyle = LASH; c.lineWidth = 0.0115;
        c.beginPath();
        if (happy) {
          c.moveTo(-0.060, -0.004);
          c.bezierCurveTo(-0.048, 0.032, -0.016, 0.048, 0.014, 0.048);
          c.bezierCurveTo(0.042, 0.048, 0.064, 0.026, 0.076, 0.002);
        } else {
          c.moveTo(-0.060, 0.012);
          c.bezierCurveTo(-0.044, -0.026, -0.014, -0.042, 0.016, -0.042);
          c.bezierCurveTo(0.044, -0.042, 0.066, -0.022, 0.076, 0.004);
        }
        c.stroke();
        c.lineWidth = 0.006;
        c.beginPath();
        if (happy) { c.moveTo(0.068, 0.016); c.quadraticCurveTo(0.084, 0.018, 0.092, 0.004); }
        else { c.moveTo(0.068, 0.018); c.quadraticCurveTo(0.082, 0.022, 0.090, 0.010); }
        c.stroke();
        c.restore();
      }
      function oneEye(side, mode) {
        if (mode === 'closed') { coverEye(side); arcEye(side, false); }
        else if (mode === 'smile') { coverEye(side); arcEye(side, true); }
        // 'open' keeps the illustration eye untouched
      }
      oneEye(-1, eyeLMode); oneEye(1, eyeRMode);

      // ---- brows (procedural, riding above the decal edge)
      var by = 0.090 + browUp;
      c.strokeStyle = '#4a54b8'; c.lineWidth = 0.0068; c.globalAlpha = 0.88;
      for (var bs2 = -1; bs2 <= 1; bs2 += 2) {
        c.beginPath();
        var innerY = by - browTilt * 0.011, outerY = by + browTilt * 0.011;
        c.moveTo(bs2 * 0.050, innerY);
        c.quadraticCurveTo(bs2 * 0.106, by + 0.020, bs2 * 0.172, outerY - 0.002);
        c.stroke();
      }
      c.globalAlpha = 1;

      // ---- mouth: illustration keeps its gentle smile; other modes repaint on skin
      if (mouthMode !== 'smile' && mouthMode !== 'neutral') {
        c.fillStyle = SKIN;
        c.beginPath();
        c.ellipse(MOUTH_X, -0.097, 0.050, 0.046, 0, 0, AN);
        c.fill();
        c.save();
        c.translate(MOUTH_X, 0);
        var my = MOUTH_Y;
        if (mouthMode === 'open') {
          c.fillStyle = '#8e3d55';
          c.beginPath();
          c.moveTo(-0.033, my + 0.006);
          c.quadraticCurveTo(0, my + 0.014, 0.033, my + 0.006);
          c.quadraticCurveTo(0.030, my - 0.032, 0.000, my - 0.044);
          c.quadraticCurveTo(-0.030, my - 0.032, -0.033, my + 0.006);
          c.closePath(); c.fill();
          c.fillStyle = '#f29daa';
          c.beginPath(); c.ellipse(0, my - 0.026, 0.019, 0.011, 0, 0, AN); c.fill();
          c.fillStyle = '#fff7fa';
          c.beginPath(); c.moveTo(-0.029, my + 0.005); c.quadraticCurveTo(0, my + 0.011, 0.029, my + 0.005);
          c.quadraticCurveTo(0, my + 0.001, -0.029, my + 0.005); c.fill();
          c.strokeStyle = '#7d3148'; c.lineWidth = 0.0034;
          c.beginPath(); c.moveTo(-0.033, my + 0.006); c.quadraticCurveTo(0, my + 0.014, 0.033, my + 0.006); c.stroke();
        } else if (mouthMode === 'o') {
          c.fillStyle = '#93435b';
          c.beginPath(); c.ellipse(0, my, 0.014, 0.018, 0, 0, AN); c.fill();
          c.fillStyle = '#ee97a6';
          c.beginPath(); c.ellipse(0, my - 0.007, 0.008, 0.006, 0, 0, AN); c.fill();
        } else if (mouthMode === 'sad') {
          c.strokeStyle = '#a7576c'; c.lineWidth = 0.0046;
          c.beginPath(); c.moveTo(-0.026, my - 0.006); c.quadraticCurveTo(0, my + 0.010, 0.026, my - 0.006); c.stroke();
        }
        c.restore();
      }
      c.restore();
    }

    function paintChibiFace(eyeLMode, eyeRMode, mouthMode, browUp, browTilt) {
      if (faceArtReady) { paintChibiFaceArt(eyeLMode, eyeRMode, mouthMode, browUp, browTilt); return; }
      var c = faceCtx, CW = FACE_TEX, CH = FACE_TEX;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, CW, CH);
      c.save();
      c.translate(CW / 2, CH / 2);
      c.scale(CW / (2 * FACE_FX), -CH / (2 * FACE_FY));
      c.lineCap = 'round'; c.lineJoin = 'round';
      var EYE_X = 0.108, EYE_Y = -0.006;

      // blush with soft hatch strokes
      for (var bs = -1; bs <= 1; bs += 2) {
        c.save();
        c.translate(bs * 0.166, -0.092);
        c.scale(1, 0.58);
        var bg = c.createRadialGradient(0, 0, 0.004, 0, 0, 0.060);
        bg.addColorStop(0, 'rgba(244,132,154,0.50)');
        bg.addColorStop(0.55, 'rgba(244,138,160,0.26)');
        bg.addColorStop(1, 'rgba(244,150,170,0)');
        c.fillStyle = bg; c.beginPath(); c.arc(0, 0, 0.060, 0, AN); c.fill();
        c.restore();
        c.strokeStyle = 'rgba(228,112,138,0.55)'; c.lineWidth = 0.0042;
        for (var bl = -1; bl <= 1; bl++) {
          c.beginPath();
          c.moveTo(bs * 0.166 + bl * 0.018 - 0.008, -0.085);
          c.lineTo(bs * 0.166 + bl * 0.018 + 0.006, -0.102);
          c.stroke();
        }
      }

      function eyePath() {
        c.beginPath();
        c.moveTo(-0.060, 0.012);
        c.bezierCurveTo(-0.050, 0.046, -0.016, 0.066, 0.016, 0.066);
        c.bezierCurveTo(0.046, 0.066, 0.070, 0.040, 0.074, 0.008);
        c.bezierCurveTo(0.072, -0.028, 0.046, -0.056, 0.012, -0.060);
        c.bezierCurveTo(-0.024, -0.062, -0.052, -0.038, -0.060, 0.012);
        c.closePath();
      }
      function drawOpenEye(side) {
        c.save();
        c.translate(side * EYE_X, EYE_Y);
        c.scale(side, 1);
        eyePath(); c.fillStyle = '#fbfaff'; c.fill();
        c.save(); eyePath(); c.clip();
        // upper lid shadow
        var sh = c.createLinearGradient(0, 0.066, 0, 0.010);
        sh.addColorStop(0, 'rgba(64,52,138,0.46)');
        sh.addColorStop(0.5, 'rgba(90,80,180,0.14)');
        sh.addColorStop(1, 'rgba(90,80,180,0)');
        c.fillStyle = sh; c.fillRect(-0.070, 0.004, 0.160, 0.070);
        // iris — large, deep indigo top to glowing violet-lilac bottom
        var ix = 0.010, iy = 0.000, irx = 0.049, iry = 0.057;
        var ig = c.createLinearGradient(0, iy + iry, 0, iy - iry * 1.06);
        ig.addColorStop(0, '#21185e'); ig.addColorStop(0.26, '#3b31a2');
        ig.addColorStop(0.58, '#655cdc'); ig.addColorStop(0.82, '#9a93f0'); ig.addColorStop(1, '#d6d2ff');
        c.fillStyle = ig;
        c.beginPath(); c.ellipse(ix, iy, irx, iry, 0, 0, AN); c.fill();
        // lower crescent glow
        var lg = c.createRadialGradient(ix, iy - 0.030, 0.004, ix, iy - 0.022, 0.045);
        lg.addColorStop(0, 'rgba(235,232,255,0.62)'); lg.addColorStop(0.65, 'rgba(200,194,255,0.26)'); lg.addColorStop(1, 'rgba(200,194,255,0)');
        c.fillStyle = lg;
        c.beginPath(); c.ellipse(ix, iy - 0.020, irx * 0.78, iry * 0.52, 0, 0, AN); c.fill();
        // radial iris strokes
        for (var pr = 0; pr < 18; pr++) {
          var pa = pr / 18 * AN;
          c.strokeStyle = 'rgba(224,220,255,0.22)'; c.lineWidth = 0.0022;
          c.beginPath();
          c.moveTo(ix + Math.cos(pa) * 0.026, iy + Math.sin(pa) * 0.030);
          c.lineTo(ix + Math.cos(pa) * 0.042, iy + Math.sin(pa) * 0.050);
          c.stroke();
        }
        // iris outline
        c.strokeStyle = 'rgba(28,20,76,0.92)'; c.lineWidth = 0.0034;
        c.beginPath(); c.ellipse(ix, iy, irx, iry, 0, 0, AN); c.stroke();
        // pupil
        c.fillStyle = '#1a1244';
        c.beginPath(); c.ellipse(ix, iy - 0.002, 0.0185, 0.0265, 0, 0, AN); c.fill();
        // highlights (same screen side)
        var hl = -0.016 * side;
        c.fillStyle = 'rgba(255,255,255,0.96)';
        c.beginPath(); c.arc(ix + hl, iy + 0.028, 0.0145, 0, AN); c.fill();
        c.beginPath(); c.arc(ix - hl * 0.72, iy - 0.030, 0.0064, 0, AN); c.fill();
        c.beginPath(); c.arc(ix + hl * 1.35, iy - 0.004, 0.0036, 0, AN); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.30)';
        c.beginPath(); c.ellipse(ix + hl * 0.2, iy - 0.008, 0.0075, 0.0105, 0, 0, AN); c.fill();
        c.restore();
        // lower lid hint
        c.strokeStyle = 'rgba(84,72,132,0.42)'; c.lineWidth = 0.0024;
        c.beginPath(); c.moveTo(-0.030, -0.050); c.quadraticCurveTo(0.018, -0.064, 0.060, -0.030); c.stroke();
        // thick upper lash line
        c.strokeStyle = '#211a52'; c.lineWidth = 0.0112;
        c.beginPath();
        c.moveTo(-0.060, 0.012);
        c.bezierCurveTo(-0.050, 0.046, -0.016, 0.066, 0.016, 0.066);
        c.bezierCurveTo(0.046, 0.066, 0.070, 0.040, 0.074, 0.008);
        c.stroke();
        // outer wing + lashes
        c.lineWidth = 0.0056;
        c.beginPath(); c.moveTo(0.068, 0.030); c.quadraticCurveTo(0.082, 0.034, 0.090, 0.022); c.stroke();
        c.lineWidth = 0.0044;
        c.beginPath(); c.moveTo(0.060, 0.050); c.quadraticCurveTo(0.072, 0.058, 0.078, 0.070); c.stroke();
        c.beginPath(); c.moveTo(0.040, 0.062); c.quadraticCurveTo(0.048, 0.070, 0.052, 0.079); c.stroke();
        // eyelid crease
        c.strokeStyle = 'rgba(160,112,134,0.35)'; c.lineWidth = 0.0024;
        c.beginPath(); c.moveTo(-0.036, 0.068); c.quadraticCurveTo(0.016, 0.086, 0.062, 0.060); c.stroke();
        c.restore();
      }
      function drawArcEye(side, happy) {
        c.save();
        c.translate(side * EYE_X, EYE_Y);
        c.scale(side, 1);
        c.strokeStyle = '#211a52'; c.lineWidth = 0.0105;
        c.beginPath();
        if (happy) {
          c.moveTo(-0.058, -0.006);
          c.bezierCurveTo(-0.046, 0.028, -0.016, 0.044, 0.012, 0.044);
          c.bezierCurveTo(0.040, 0.044, 0.062, 0.024, 0.074, 0.002);
        } else {
          c.moveTo(-0.058, 0.010);
          c.bezierCurveTo(-0.042, -0.026, -0.014, -0.042, 0.014, -0.042);
          c.bezierCurveTo(0.042, -0.042, 0.064, -0.022, 0.074, 0.004);
        }
        c.stroke();
        c.lineWidth = 0.0052;
        c.beginPath();
        if (happy) { c.moveTo(0.066, 0.014); c.quadraticCurveTo(0.080, 0.016, 0.088, 0.004); }
        else { c.moveTo(0.066, 0.016); c.quadraticCurveTo(0.078, 0.020, 0.086, 0.010); }
        c.stroke();
        if (!happy) {
          c.strokeStyle = 'rgba(84,72,132,0.4)'; c.lineWidth = 0.0022;
          c.beginPath(); c.moveTo(-0.030, -0.032); c.quadraticCurveTo(0.014, -0.048, 0.054, -0.020); c.stroke();
        }
        c.restore();
      }

      // ---- eyes
      function oneEye(side, mode) {
        if (mode === 'closed') drawArcEye(side, false);
        else if (mode === 'smile') drawArcEye(side, true);
        else drawOpenEye(side);
      }
      oneEye(-1, eyeLMode); oneEye(1, eyeRMode);

      // ---- brows
      var by = 0.094 + browUp;
      c.strokeStyle = '#4f5cc0'; c.lineWidth = 0.0086; c.globalAlpha = 0.92;
      for (var bs2 = -1; bs2 <= 1; bs2 += 2) {
        c.beginPath();
        var innerY = by - browTilt * 0.011, outerY = by + browTilt * 0.011;
        c.moveTo(bs2 * 0.050, innerY);
        c.quadraticCurveTo(bs2 * 0.106, by + 0.020, bs2 * 0.172, outerY - 0.002);
        c.stroke();
      }
      c.globalAlpha = 1;

      // ---- nose
      c.strokeStyle = 'rgba(184,116,128,0.6)'; c.lineWidth = 0.0034;
      c.beginPath(); c.moveTo(0.004, -0.068); c.quadraticCurveTo(0.000, -0.076, 0.007, -0.078); c.stroke();
      c.fillStyle = 'rgba(255,248,244,0.5)';
      c.beginPath(); c.arc(-0.003, -0.070, 0.0034, 0, AN); c.fill();

      // ---- mouth
      var my = -0.118;
      if (mouthMode === 'open') {
        c.fillStyle = '#8e3d55';
        c.beginPath();
        c.moveTo(-0.033, my + 0.006);
        c.quadraticCurveTo(0, my + 0.014, 0.033, my + 0.006);
        c.quadraticCurveTo(0.030, my - 0.032, 0.000, my - 0.044);
        c.quadraticCurveTo(-0.030, my - 0.032, -0.033, my + 0.006);
        c.closePath(); c.fill();
        c.fillStyle = '#f29daa';
        c.beginPath(); c.ellipse(0, my - 0.026, 0.019, 0.011, 0, 0, AN); c.fill();
        c.fillStyle = '#fff7fa';
        c.beginPath(); c.moveTo(-0.029, my + 0.005); c.quadraticCurveTo(0, my + 0.011, 0.029, my + 0.005);
        c.quadraticCurveTo(0, my + 0.001, -0.029, my + 0.005); c.fill();
        c.strokeStyle = '#7d3148'; c.lineWidth = 0.0034;
        c.beginPath(); c.moveTo(-0.033, my + 0.006); c.quadraticCurveTo(0, my + 0.014, 0.033, my + 0.006); c.stroke();
      } else if (mouthMode === 'o') {
        c.fillStyle = '#93435b';
        c.beginPath(); c.ellipse(0, my, 0.014, 0.018, 0, 0, AN); c.fill();
        c.fillStyle = '#ee97a6';
        c.beginPath(); c.ellipse(0, my - 0.007, 0.008, 0.006, 0, 0, AN); c.fill();
      } else if (mouthMode === 'sad') {
        c.strokeStyle = '#a7576c'; c.lineWidth = 0.0046;
        c.beginPath(); c.moveTo(-0.026, my - 0.006); c.quadraticCurveTo(0, my + 0.010, 0.026, my - 0.006); c.stroke();
      } else if (mouthMode === 'neutral') {
        c.strokeStyle = '#a7576c'; c.lineWidth = 0.0046;
        c.beginPath(); c.moveTo(-0.022, my); c.quadraticCurveTo(0, my - 0.004, 0.022, my); c.stroke();
      } else {
        // gentle smile, slightly curved like a tiny "w"
        c.strokeStyle = '#a7576c'; c.lineWidth = 0.0048;
        c.beginPath(); c.moveTo(-0.030, my + 0.006); c.quadraticCurveTo(-0.014, my - 0.010, 0.000, my + 0.002);
        c.quadraticCurveTo(0.014, my - 0.010, 0.030, my + 0.006); c.stroke();
        c.fillStyle = 'rgba(230,140,154,0.65)';
        c.beginPath(); c.ellipse(0, my - 0.006, 0.012, 0.0038, 0, 0, AN); c.fill();
      }
      c.restore();
    }
    function setChibiFace(eyeL, eyeR, mouth, browUp, browTilt) {
      lastFaceArgs = [eyeL, eyeR, mouth, browUp, browTilt];
      var key = eyeL + '|' + eyeR + '|' + mouth + '|' + browUp.toFixed(3) + '|' + browTilt.toFixed(2);
      if (key === lastFaceKey) return;
      lastFaceKey = key;
      paintChibiFace(eyeL, eyeR, mouth, browUp, browTilt);
      faceTex.needsUpdate = true;
    }

    // ================================================================ HAIR
    // hair cap sits behind / above the face ball so the face protrudes cleanly;
    // a second, deeper front cap forms the hairline above the bangs
    H.sphere(head, 1, mHair, [0, 0.026, -0.060], [0.315, 0.300, 0.286], 38);
    H.sphere(head, 1, mHair, [0, 0.058, -0.038], [0.316, 0.294, 0.286], 40);
    // soft swept fringe ending just above the brows (rounded tips, layered locks)
    var bangSpecs = [
      [-0.238, -0.252, 0.088, 0.094, mHair], [-0.190, -0.204, 0.080, 0.100, mHairLight],
      [-0.142, -0.150, 0.073, 0.096, mHair], [-0.094, -0.094, 0.068, 0.090, mHairLight],
      [-0.047, -0.040, 0.066, 0.082, mHair], [0.000, 0.010, 0.046, 0.078, mHairLight],
      [0.047, 0.056, 0.068, 0.082, mHair], [0.094, 0.108, 0.068, 0.090, mHairLight],
      [0.142, 0.156, 0.074, 0.096, mHair], [0.190, 0.204, 0.082, 0.100, mHairLight],
      [0.238, 0.252, 0.088, 0.094, mHair]
    ];
    for (var b = 0; b < bangSpecs.length; b++) {
      var bn = bangSpecs[b], bx = bn[0], tx = bn[1], ty = bn[2];
      var bp = [
        [bx * 0.52, 0.318, 0.020],
        [bx * 0.96, 0.268, 0.110],
        [tx * 1.02, 0.192, 0.204],
        [tx, ty, 0.246]
      ];
      addLock(head, bp, bn[3], 0.030, bn[4], { ref: [0, 0, 1], segs: 14, radial: 8, taper: 1.05, tip: 0.06 });
    }
    // side locks framing the cheeks, reaching the skirt
    for (var sd2 = -1; sd2 <= 1; sd2 += 2) {
      addLock(head, [[sd2 * 0.200, 0.240, 0.060], [sd2 * 0.286, 0.140, 0.100], [sd2 * 0.316, 0.000, 0.110], [sd2 * 0.300, -0.160, 0.120], [sd2 * 0.270, -0.300, 0.130]], 0.095, 0.045, mHair, { ref: [sd2 * 0.6, 0, 0.8], segs: 18, taper: 1.2 });
      addLock(head, [[sd2 * 0.236, 0.120, 0.100], [sd2 * 0.306, 0.020, 0.130], [sd2 * 0.330, -0.100, 0.150], [sd2 * 0.306, -0.230, 0.160], [sd2 * 0.332, -0.360, 0.140]], 0.060, 0.032, mHairLight, { ref: [sd2 * 0.5, 0, 0.85], segs: 16, taper: 1.5 });
    }
    // back hair — a big wavy mass; pivot for sway
    var flow = H.group(head, [0, 0.060, -0.100], 'chibiFlow');
    rig.flow = flow;
    function fl(pts) { return pts.map(function (p) { return [p[0], p[1] - 0.060, p[2] + 0.100]; }); }
    var backLocks = [
      // outer flowing locks (wavy ends sweeping out)
      { pts: [[-0.140, 0.300, -0.010], [-0.240, 0.200, -0.120], [-0.335, 0.060, -0.190], [-0.320, -0.120, -0.220], [-0.300, -0.300, -0.220], [-0.370, -0.460, -0.180], [-0.310, -0.585, -0.110]], w: 0.130, t: 0.068, m: mHair },
      { pts: [[0.140, 0.300, -0.010], [0.240, 0.200, -0.120], [0.335, 0.060, -0.190], [0.320, -0.120, -0.220], [0.300, -0.300, -0.220], [0.370, -0.460, -0.180], [0.310, -0.585, -0.110]], w: 0.130, t: 0.068, m: mHair },
      // mid layer
      { pts: [[-0.100, 0.312, -0.040], [-0.170, 0.220, -0.170], [-0.230, 0.080, -0.265], [-0.210, -0.100, -0.300], [-0.190, -0.280, -0.290], [-0.250, -0.460, -0.240], [-0.180, -0.610, -0.160]], w: 0.140, t: 0.072, m: mHairLight },
      { pts: [[0.100, 0.312, -0.040], [0.170, 0.220, -0.170], [0.230, 0.080, -0.265], [0.210, -0.100, -0.300], [0.190, -0.280, -0.290], [0.250, -0.460, -0.240], [0.180, -0.610, -0.160]], w: 0.140, t: 0.072, m: mHairLight },
      // inner layer
      { pts: [[-0.060, 0.318, -0.060], [-0.110, 0.240, -0.200], [-0.140, 0.100, -0.310], [-0.120, -0.080, -0.345], [-0.100, -0.270, -0.330], [-0.150, -0.460, -0.280], [-0.090, -0.620, -0.210]], w: 0.135, t: 0.070, m: mHairDeep },
      { pts: [[0.060, 0.318, -0.060], [0.110, 0.240, -0.200], [0.140, 0.100, -0.310], [0.120, -0.080, -0.345], [0.100, -0.270, -0.330], [0.150, -0.460, -0.280], [0.090, -0.620, -0.210]], w: 0.135, t: 0.070, m: mHairDeep },
      // center
      { pts: [[0.000, 0.322, -0.050], [0.000, 0.240, -0.200], [0.000, 0.100, -0.330], [0.000, -0.080, -0.365], [0.000, -0.270, -0.350], [0.022, -0.460, -0.300], [0.000, -0.630, -0.230]], w: 0.155, t: 0.076, m: mHair },
      // upper crown layers hugging the back dome
      { pts: [[-0.020, 0.336, -0.030], [-0.110, 0.305, -0.130], [-0.200, 0.205, -0.230], [-0.260, 0.060, -0.280], [-0.275, -0.100, -0.275]], w: 0.150, t: 0.060, m: mHairLight },
      { pts: [[0.020, 0.336, -0.030], [0.110, 0.305, -0.130], [0.200, 0.205, -0.230], [0.260, 0.060, -0.280], [0.275, -0.100, -0.275]], w: 0.150, t: 0.060, m: mHairLight },
      { pts: [[0.000, 0.340, -0.020], [0.000, 0.310, -0.140], [0.000, 0.225, -0.245], [0.000, 0.120, -0.315]], w: 0.150, t: 0.060, m: mHair }
    ];
    for (var bl2 = 0; bl2 < backLocks.length; bl2++) {
      var bk = backLocks[bl2];
      addLock(flow, fl(bk.pts), bk.w, bk.t, bk.m, { ref: [0, 0, -1], segs: 24, radial: 8, taper: 1.15, tip: 0.05 });
    }
    // crown volume locks (soft shine over the cap)
    addLock(head, [[-0.170, 0.250, 0.050], [-0.070, 0.330, 0.040], [0.060, 0.332, 0.040], [0.160, 0.260, 0.050]], 0.070, 0.042, mHairLight, { ref: [0, 1, 0.2], segs: 16, taper: 0.8, tip: 0.06 });
    addLock(head, [[-0.230, 0.180, 0.040], [-0.190, 0.270, 0.050], [-0.090, 0.310, 0.050]], 0.075, 0.038, mHair, { ref: [0, 1, 0.2], segs: 12, taper: 0.9, tip: 0.06 });
    addLock(head, [[0.230, 0.180, 0.040], [0.190, 0.270, 0.050], [0.090, 0.310, 0.050]], 0.075, 0.038, mHair, { ref: [0, 1, 0.2], segs: 12, taper: 0.9, tip: 0.06 });

    // braid draped over the left shoulder (screen right), attached to torso
    var braid = H.group(torso, [0.236, 0.352, 0.074], 'chibiBraid');
    rig.braid = braid;
    braid.rotation.z = -0.14;
    braid.rotation.y = 0.20;
    H.torus(braid, 0.032, 0.009, mBlue, [0, 0.010, 0], [Math.PI / 2, 0, 0], AN, 20);
    var beadN = 11;
    for (var bd = 0; bd < beadN; bd++) {
      var brd = 0.047 - bd * 0.0017;
      var bxx = (bd % 2 ? 0.009 : -0.009);
      H.sphere(braid, brd, (bd % 2) ? mHairLight : mHair, [bxx, -0.012 - bd * 0.029, 0.004 + 0.006 * Math.sin(bd * 1.3)], [1.56, 0.80, 0.86], 16).rotation.z = (bd % 2 ? 0.72 : -0.72);
    }
    var braidEnd = H.group(braid, [0.004, -0.012 - beadN * 0.029 + 0.004, 0.004], 'braidEnd');
    H.torus(braidEnd, 0.026, 0.008, mBlue, [0, 0.0, 0], [Math.PI / 2, 0, 0], AN, 18);
    makeSatinBow(braidEnd, [0, -0.020, 0.006], { scale: 0.42, name: 'braidBow' });
    addLock(braidEnd, [[0.000, -0.034, 0.002], [0.012, -0.080, 0.008], [0.004, -0.130, 0.010]], 0.042, 0.020, mHairLight, { ref: [0, 0, 1], segs: 10, taper: 1.5 });

    // ================================================================ HAT (tilted navy cap)
    var hat = H.group(head, [-0.088, 0.352, 0.000], 'chibiHat');
    rig.hat = hat;
    hat.rotation.set(0.00, -0.08, 0.26);
    H.sphere(hat, 0.165, mRobe, [0, 0, 0], [1.05, 0.42, 0.94], 32);
    // thin gold band above the ruffle
    H.torus(hat, 0.152, 0.0045, mGold, [0, 0.006, 0], [Math.PI / 2, 0, 0], AN, 46).scale.set(1.05, 1.0, 0.94);
    // fluffy white brim / ruffle
    var brim = H.torus(hat, 0.160, 0.022, mWhiteSoft, [0, -0.022, 0], [Math.PI / 2, 0, 0], AN, 48);
    brim.scale.set(1.05, 1.0, 0.94);
    for (var sc = 0; sc < 16; sc++) {
      var sa = sc / 16 * AN;
      H.sphere(hat, 0.025, mWhiteSoft, [Math.cos(sa) * 0.166, -0.020 + 0.005 * Math.sin(sa * 3), Math.sin(sa) * 0.150], [1, 0.82, 1], 12);
    }
    // front badge disc
    var hb = H.group(hat, [-0.036, 0.012, 0.154], 'hatBadge');
    hb.rotation.set(-0.04, -0.10, 0.08);
    H.add(hb, new T.CircleGeometry(0.062, 30), mHatBadge, [0, 0, 0], null, [1, 1, 1]);
    H.torus(hb, 0.065, 0.0085, mGold, [0, 0, 0.004], null, AN, 30);
    H.sphere(hb, 0.010, mBlue, [0, 0.0, 0.014], [1.1, 1.1, 0.5], 12);
    // big white satin bow + hanging tassel at the side of the hat
    var hatBow = H.group(hat, [-0.158, -0.012, 0.032], 'hatBow');
    hatBow.rotation.set(0.04, -0.50, 0.12);
    for (var hs = -1; hs <= 1; hs += 2) {
      var hloop = H.sphere(hatBow, 0.062, mWhiteSoft, [hs * 0.070, 0.018, 0], [1.18, 0.68, 0.34], 18);
      hloop.rotation.z = hs * 0.32;
      var hinner = H.sphere(hatBow, 0.036, mPorcelain, [hs * 0.052, 0.012, 0.012], [1.15, 0.6, 0.3], 14);
      hinner.rotation.z = hs * 0.28;
    }
    H.sphere(hatBow, 0.034, mWhiteSoft, [0, 0, 0.018], [1, 0.95, 0.72], 16);
    H.torus(hatBow, 0.020, 0.006, mGold, [0, 0, 0.030], null, AN, 20);
    H.sphere(hatBow, 0.012, mBlue, [0, 0, 0.034], [1, 1, 0.55], 12);
    // tails of the bow
    addLock(hatBow, [[-0.018, -0.026, 0.004], [-0.050, -0.085, 0.014], [-0.060, -0.150, 0.016]], 0.046, 0.012, mWhiteSoft, { ref: [0, 0, 1], segs: 10, taper: 0.9 });
    addLock(hatBow, [[0.018, -0.026, 0.004], [0.048, -0.085, 0.014], [0.056, -0.145, 0.016]], 0.046, 0.012, mWhiteSoft, { ref: [0, 0, 1], segs: 10, taper: 0.9 });
    for (var gd = 0; gd < 3; gd++) H.sphere(hatBow, 0.0042, mGold, [-0.034 + gd * 0.008, -0.072 - gd * 0.018, 0.020], [1, 1, 0.5], 8);
    var hatTassel = makeTassel(hatBow, [-0.004, -0.042, 0.010], 0.095, mTasselBlue, { scale: 0.72 });
    rig.hatTassel = hatTassel;

    // little sparkles around the character (shown by happy / fan / wink)
    var sparkMat = new T.MeshBasicMaterial({ color: 0xd9e2ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
    H.extraMaterials.push(sparkMat);
    var sparkles = H.group(body, [0, 0.78, 0], 'sparkles');
    rig.sparkles = sparkles; rig.sparkMat = sparkMat;
    for (var sp = 0; sp < 8; sp++) {
      var spa = sp / 8 * AN;
      H.add(sparkles, new T.OctahedronGeometry(0.020 + (sp % 3) * 0.006, 0), sparkMat, [Math.cos(spa) * 0.44, 0.10 + 0.16 * Math.sin(sp * 1.7), Math.sin(spa) * 0.34], [0, 0, 0], [0.6, 1.4, 0.6]);
    }

    // ================================================================ ANIMATION
    var BASE_ARMR = [-0.20, 0, -0.58];
    var BASE_ARML = [-0.06, 0, 0.50];
    var tmpV = new T.Vector3();

    function dr(o, rx, ry, rz, k, dt) {
      o.rotation.x = dampNum(o.rotation.x, rx, k, dt);
      o.rotation.y = dampNum(o.rotation.y, ry, k, dt);
      o.rotation.z = dampNum(o.rotation.z, rz, k, dt);
    }
    function dampNum(a, b, k, dt) { return a + (b - a) * (1 - Math.exp(-k * dt)); }

    function tick(dt, time, st) {
      var act = st.action || 'idle';
      var at = st.actionTime || 0;
      var dur = ACTION_DURATION[act] || 2.2;
      var u = clamp(at / dur, 0, 1);
      var em = st.emotion || 'neutral';
      var breath = Math.sin(time * 1.7);
      var tr = {
        bob: 0, spin: 0,
        torso: [0.02, 0, 0.012], head: [0.01, 0.04, 0.02],
        armR: BASE_ARMR.slice(), armL: BASE_ARML.slice(),
        wristR: [0, 0, 0], wristL: [0, 0, 0],
        footL: { y: 0, z: 0, rx: 0, rz: 0 }, footR: { y: 0, z: 0, rx: 0, rz: 0 },
        skirtSY: 1, skirtScale: 1, skirtRX: 0, skirtRZ: 0,
        fanRX: 0, fanRY: 0, fanRZ: 0,
        braidZ: 0, hairX: 0, hairZ: 0,
        eyeMode: 'open', winkR: false, mouth: 'smile', browUp: 0, browTilt: 0,
        cup: false, spark: 0, tasselAmp: 0.10, cupMix: 0
      };

      // emotion base
      if (em === 'happy') { tr.mouth = 'smile'; tr.eyeMode = 'smile'; tr.browUp = 0.006; }
      else if (em === 'sad') { tr.mouth = 'sad'; tr.browTilt = -0.8; tr.head[0] = 0.12; tr.head[2] = -0.05; }
      else if (em === 'angry') { tr.mouth = 'sad'; tr.browTilt = 0.9; tr.head[0] = 0.04; }
      else if (em === 'surprised') { tr.mouth = 'o'; tr.browUp = 0.018; }
      else if (em === 'sleep') { tr.eyeMode = 'closed'; tr.mouth = 'neutral'; tr.head[0] = 0.16; }

      // gentle idle life
      tr.bob += breath * 0.008;
      tr.torso[0] += breath * 0.010;
      tr.torso[2] += Math.sin(time * 0.85) * 0.012;
      tr.head[1] += Math.sin(time * 0.5) * 0.05 + Math.sin(time * 0.23) * 0.02;
      tr.head[2] += Math.sin(time * 0.72 + 1.1) * 0.025;
      tr.head[0] += Math.sin(time * 0.4) * 0.008;
      tr.armR[2] += Math.sin(time * 1.1) * 0.022;
      tr.armL[2] += Math.sin(time * 1.05 + 0.5) * 0.022;
      tr.fanRZ += Math.sin(time * 1.2) * 0.035;
      tr.braidZ += Math.sin(time * 1.0 + 0.4) * 0.030;
      tr.hairZ += Math.sin(time * 0.9) * 0.014;
      tr.tasselAmp = 0.12;

      if (act === 'move') {
        var w = at * 7.6, s = Math.sin(w), c = Math.cos(w);
        tr.footL.z = s * 0.055; tr.footL.y = Math.max(0, c) * 0.030;
        tr.footR.z = -s * 0.055; tr.footR.y = Math.max(0, -c) * 0.030;
        tr.bob = Math.abs(c) * 0.032 - 0.010;
        tr.torso[0] += 0.07; tr.torso[2] += -s * 0.045; tr.torso[1] = s * 0.06;
        tr.head[1] += -s * 0.03; tr.head[0] += 0.015;
        tr.armR[0] += s * 0.16; tr.armL[0] += -s * 0.16;
        tr.baseSwing = s;
        tr.skirtScale = 1.03; tr.hairZ += s * 0.05; tr.braidZ += s * 0.07; tr.tasselAmp = 0.22;
      } else if (act === 'run') {
        var rw = at * 11.0, rs = Math.sin(rw), rc = Math.cos(rw);
        tr.footL.z = rs * 0.090; tr.footL.y = Math.max(0, rc) * 0.050;
        tr.footR.z = -rs * 0.090; tr.footR.y = Math.max(0, -rc) * 0.050;
        tr.bob = Math.abs(rc) * 0.052 + 0.004;
        tr.torso[0] = 0.18; tr.torso[2] += -rs * 0.05; tr.torso[1] = rs * 0.08;
        tr.head[0] = -0.08; tr.head[1] += -rs * 0.03;
        tr.armR = [-0.5, 0, -0.9 - rs * 0.2]; tr.armL = [-0.5, 0, 0.9 + rs * 0.2];
        tr.skirtScale = 1.07; tr.skirtSY = 0.97;
        tr.hairZ += 0.08 + rs * 0.02; tr.braidZ += 0.11; tr.mouth = 'open'; tr.tasselAmp = 0.30;
      } else if (act === 'wave') {
        var ws = Math.sin(at * 9.0);
        tr.armL = [-0.15, 0, 2.05 + 0.20 * ws];
        tr.wristL = [0, 0, 0.18 * Math.sin(at * 9.0 + 0.6)];
        tr.torso[2] += 0.03 + 0.02 * ws * 0.4; tr.head[2] += 0.07 * ws * 0.5; tr.head[1] += 0.04;
        tr.mouth = 'smile'; tr.eyeMode = ws > 0.45 ? 'smile' : 'open';
        tr.skirtScale = 1.02; tr.braidZ += 0.03 * ws; tr.tasselAmp = 0.22; tr.spark = 0.12;
      } else if (act === 'bow') {
        var bb = pulse(u);
        tr.torso[0] = 0.52 * bb; tr.head[0] = 0.20 * bb; tr.bob = -0.02 * bb;
        tr.armR = [-0.16, 0, -0.66]; tr.armL = [-0.12, 0, 0.62];
        tr.skirtSY = 1 - 0.03 * bb; tr.skirtRX = 0.02 * bb; tr.braidZ = 0.04 * bb;
        tr.eyeMode = bb > 0.6 ? 'closed' : 'open'; tr.mouth = 'smile'; tr.tasselAmp = 0.14;
      } else if (act === 'clap') {
        var cl = Math.abs(Math.sin(at * 9.0));
        tr.armR = [-1.18, 0, -0.52 - 0.10 * cl];
        tr.armL = [-1.18, 0, 0.52 + 0.10 * cl];
        tr.wristR = [0.2, 0, 0.15 * cl]; tr.wristL = [0.2, 0, -0.15 * cl];
        tr.bob = 0.008 * cl; tr.torso[0] = 0.04 + 0.02 * cl; tr.head[0] = 0.03 + 0.02 * cl; tr.head[2] = 0.03 * cl;
        tr.eyeMode = 'smile'; tr.mouth = 'open'; tr.skirtScale = 1.03; tr.spark = 0.14; tr.tasselAmp = 0.2;
      } else if (act === 'talk') {
        tr.head[0] = 0.04 + Math.sin(at * 6.5) * 0.04;
        tr.head[1] += Math.sin(at * 2.3) * 0.10; tr.head[2] += Math.sin(at * 3.2) * 0.035;
        tr.armL = [-0.30 + 0.08 * Math.sin(at * 5.2), 0, 0.72 + 0.06 * Math.sin(at * 4.4)];
        tr.torso[2] += 0.02 * Math.sin(at * 2.6);
        tr.mouth = Math.sin(at * 11) > 0 ? 'open' : 'smile'; tr.eyeMode = 'open'; tr.tasselAmp = 0.2;
      } else if (act === 'listen') {
        tr.head[2] = 0.15; tr.head[1] += -0.10; tr.torso[0] = 0.015;
        tr.armL = [-0.35, 0, 1.45]; tr.wristL = [0, 0, 0.25];
        tr.mouth = 'smile'; tr.eyeMode = 'open'; tr.browUp = 0.004; tr.skirtScale = 1.01;
      } else if (act === 'think') {
        tr.head[1] += 0.16; tr.head[2] += 0.07; tr.head[0] += 0.06;
        tr.armL = [-0.55, 0, 1.15]; tr.wristL = [0.2, 0, 0.25];
        tr.armR = [-0.35, 0, -0.62]; tr.fanRZ = 0.12;
        tr.torso[2] += 0.02; tr.mouth = 'neutral'; tr.browTilt = 0.25; tr.eyeMode = 'open'; tr.tasselAmp = 0.15;
      } else if (act === 'sleep') {
        tr.head[0] = 0.24; tr.head[2] = 0.17; tr.torso[0] = 0.06;
        tr.bob = breath * 0.014 - 0.012;
        tr.armR = [-0.04, 0, -0.38]; tr.armL = [-0.04, 0, 0.38];
        tr.eyeMode = 'closed'; tr.mouth = 'neutral'; tr.browUp = -0.002;
        tr.skirtScale = 1.01; tr.tasselAmp = 0.06;
      } else if (act === 'dance') {
        var dw = at * 6.4, ds = Math.sin(dw);
        tr.bob = Math.abs(Math.sin(dw)) * 0.045;
        tr.torso[2] = ds * 0.16; tr.torso[1] = Math.sin(dw * 0.5) * 0.25; tr.torso[0] = 0.02;
        tr.head[2] += 0.09 * Math.sin(dw + 1); tr.head[1] += Math.sin(dw * 0.5) * 0.10;
        tr.armL = [-0.2, 0, 1.35 + 0.45 * Math.sin(dw)]; tr.armR = [-0.2, 0, -1.25 - 0.45 * Math.sin(dw + 1)];
        tr.wristR = [0, 0, 0.25 * Math.sin(dw * 2)]; tr.wristL = [0, 0, -0.25 * Math.sin(dw * 2)];
        tr.footL.z = 0.03 * ds; tr.footR.z = -0.03 * ds;
        tr.skirtScale = 1.05 + 0.03 * Math.abs(ds); tr.skirtRZ = 0.08 * ds;
        tr.mouth = 'open'; tr.eyeMode = 'smile'; tr.braidZ += 0.07 * ds; tr.tasselAmp = 0.28; tr.spark = 0.22;
      } else if (act === 'use') {
        tr.armR = [-0.72, 0, -0.72]; tr.wristR = [0.25, 0.15 * Math.sin(at * 5.5), 0.12 * Math.sin(at * 5.5)];
        tr.fanRX = 0.10; tr.fanRZ = 0.10 * Math.sin(at * 5.5);
        tr.head[0] = 0.14; tr.head[1] -= 0.05; tr.head[2] = 0.05;
        tr.armL = [-0.22, 0, 0.60]; tr.mouth = 'smile'; tr.eyeMode = 'open'; tr.tasselAmp = 0.14;
      } else if (act === 'pickUp') {
        var pbu = pulse(u);
        tr.bob = -0.080 * pbu; tr.torso[0] = 0.60 * pbu; tr.head[0] = 0.18 * pbu; tr.torso[2] = -0.03 * pbu;
        tr.armL = [-0.25 - 0.45 * pbu, 0, 0.54]; tr.armR = [-0.10, 0, -0.66];
        tr.skirtSY = 1 - 0.07 * pbu; tr.skirtScale = 1 + 0.05 * pbu; tr.skirtRX = 0.02 * pbu;
        tr.footL.z = 0.02 * pbu; tr.footR.z = -0.03 * pbu;
        tr.mouth = 'smile'; tr.eyeMode = 'open'; tr.tasselAmp = 0.16;
      } else if (act === 'ride') {
        tr.bob = -0.072 + Math.sin(at * 6.2) * 0.012; tr.torso[0] = 0.05;
        tr.armR = [-0.76, 0, -0.88]; tr.armL = [-0.76, 0, 0.88];
        tr.wristR = [0.18, 0, 0]; tr.wristL = [0.18, 0, 0];
        tr.footL.z = 0.045; tr.footR.z = 0.045;
        tr.skirtSY = 0.74; tr.skirtScale = 1.15; tr.skirtRX = 0.04;
        tr.head[2] += 0.03; tr.mouth = 'smile'; tr.eyeMode = 'open'; tr.braidZ += 0.04 * Math.sin(at * 6.2); tr.tasselAmp = 0.2;
      } else if (act === 'sit') {
        tr.bob = -0.132; tr.torso[0] = 0.03; tr.torso[2] = 0.015;
        tr.armR = [-0.62, 0, -0.96]; tr.armL = [-0.58, 0, 0.92];
        tr.wristR = [0.16, 0, 0]; tr.wristL = [0.16, 0, 0];
        tr.footL.z = 0.050; tr.footR.z = 0.050; tr.footL.rx = -0.25; tr.footR.rx = -0.25;
        // squash the bell skirt vertically and flare it sideways around the seat; torso sinks into it
        tr.skirtSY = 0.58; tr.skirtScale = 1.18; tr.skirtRX = 0.045;
        tr.head[0] += 0.03; tr.mouth = 'smile'; tr.eyeMode = 'open'; tr.braidZ += 0.02; tr.tasselAmp = 0.08;
      } else if (act === 'happy') {
        var hop = Math.max(0, Math.sin(u * Math.PI * 3)) * 0.085 * (1 - u * 0.30);
        tr.bob = hop; tr.torso[0] = -0.04 * Math.sin(u * Math.PI * 3);
        tr.armR = [-0.20, 0, -1.55 - 0.18 * Math.sin(at * 9)]; tr.armL = [-0.20, 0, 1.55 + 0.18 * Math.sin(at * 9)];
        tr.footL.y = hop * 0.35; tr.footR.y = hop * 0.35;
        tr.head[2] += 0.07 * Math.sin(at * 8.5);
        tr.skirtScale = 1.03 + 0.05 * Math.pow(Math.sin(u * Math.PI * 3), 2); tr.skirtRZ = 0.03 * Math.sin(at * 7);
        tr.eyeMode = 'smile'; tr.mouth = 'open'; tr.braidZ += 0.06 * Math.sin(at * 8); tr.spark = 0.42; tr.tasselAmp = 0.28;
      } else if (act === 'sad') {
        tr.torso[0] = 0.13; tr.head[0] = 0.22; tr.head[2] = -0.08; tr.head[1] += -0.05;
        tr.armR = [-0.02, 0, -0.30]; tr.armL = [-0.02, 0, 0.30];
        tr.bob = -0.012; tr.skirtSY = 0.98; tr.mouth = 'sad'; tr.browTilt = -0.8; tr.browUp = 0.003;
        tr.eyeMode = 'open'; tr.braidZ = 0.03; tr.tasselAmp = 0.04;
      } else if (act === 'angry') {
        tr.head[0] = 0.05; tr.head[1] += Math.sin(at * 15) * 0.07; tr.head[2] += 0.04;
        tr.torso[2] = 0.04; tr.bob = -0.008;
        tr.armL = [-0.12, 0, 0.95 + 0.04 * Math.sin(at * 16)]; tr.armR = [-0.12, 0, -0.80];
        tr.footR.y = 0.030 * Math.max(0, Math.sin(at * 11)); tr.footR.rx = -0.15 * Math.max(0, Math.sin(at * 11));
        tr.mouth = 'sad'; tr.browTilt = 0.95; tr.browUp = 0.004; tr.eyeMode = 'open'; tr.skirtScale = 1.02;
        tr.braidZ += 0.03 * Math.sin(at * 15); tr.tasselAmp = 0.18;
      } else if (act === 'surprised') {
        var sb = pulse(u);
        tr.bob = 0.085 * pulse(clamp(at / 0.55, 0, 1));
        tr.torso[0] = -0.07 * sb; tr.head[0] = -0.08 * sb; tr.head[2] += 0.05 * sb;
        tr.armR = [-0.25, 0, -0.75 - 0.35 * sb]; tr.armL = [-0.25, 0, 0.75 + 0.35 * sb];
        tr.skirtScale = 1.04; tr.mouth = 'o'; tr.browUp = 0.018; tr.eyeMode = 'open'; tr.spark = 0.16; tr.tasselAmp = 0.3;
      } else if (act === 'click') {
        var cb = pulse(clamp(at / 0.9, 0, 1));
        var hopc = Math.sin(clamp(at / 0.55, 0, 1) * Math.PI) * 0.035;
        tr.bob = hopc; tr.head[2] += 0.10 * cb; tr.head[0] += 0.04 * cb;
        tr.armL = [-0.15, 0, 0.72 + 0.18 * cb];
        tr.eyeMode = at < 0.5 ? 'smile' : 'open'; tr.mouth = at < 0.45 ? 'open' : 'smile';
        tr.skirtScale = 1.02; tr.spark = 0.18; tr.tasselAmp = 0.2;
      } else if (act === 'fan') {
        var wr = Math.sin(at * 4.4);
        tr.armR = [-0.42, 0, -0.86 - 0.22 * wr];
        tr.wristR = [0.10, 0.22 * wr, 0.20 * wr];
        tr.fanRY = 0.30 * wr; tr.fanRZ = 0.14 * wr;
        tr.armL = [-0.10, 0, 0.60];
        tr.torso[1] = 0.10 * Math.sin(at * 2.2); tr.head[1] += 0.08 * Math.sin(at * 2.2 + 0.4); tr.head[2] += 0.05 * wr;
        tr.mouth = 'smile'; tr.eyeMode = 'open'; tr.spark = 0.20; tr.tasselAmp = 0.22;
      } else if (act === 'curtsy') {
        var cb2 = pulse(u);
        tr.bob = -0.065 * cb2; tr.torso[0] = 0.18 * cb2; tr.head[0] = 0.12 * cb2; tr.head[2] = 0.06 * cb2;
        tr.armR = [-0.22, 0, -0.82 - 0.16 * cb2]; tr.armL = [-0.22, 0, 0.82 + 0.16 * cb2];
        tr.skirtSY = 1 - 0.12 * cb2; tr.skirtScale = 1 + 0.10 * cb2; tr.skirtRX = 0.03 * cb2;
        tr.eyeMode = cb2 > 0.55 ? 'smile' : 'open'; tr.mouth = 'smile'; tr.tasselAmp = 0.16; tr.spark = 0.10 * cb2;
      } else if (act === 'spin') {
        var eu = u * u * (3 - 2 * u);
        tr.spin = AN * eu;
        tr.bob = Math.abs(Math.sin(u * Math.PI)) * 0.055;
        tr.armR = [-0.2, 0, -1.15]; tr.armL = [-0.2, 0, 1.15];
        tr.skirtScale = 1.08 + 0.07 * Math.sin(u * Math.PI); tr.skirtSY = 0.96;
        tr.head[2] = 0.05; tr.mouth = 'smile'; tr.eyeMode = 'smile'; tr.spark = 0.28 * Math.sin(u * Math.PI); tr.tasselAmp = 0.3;
      } else if (act === 'sip') {
        var spm = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 0.55);
        tr.armL = [-0.85 * spm, 0, 0.50 - 2.55 * spm];
        tr.wristL = [-0.45 * spm, 0, 0.20 * spm];
        tr.armR = [-0.10, 0, -0.60];
        tr.head[0] = 0.01 - 0.08 * spm; tr.head[2] = 0.04 * spm;
        tr.mouth = spm > 0.35 ? 'o' : 'smile'; tr.eyeMode = spm > 0.55 ? 'smile' : 'open';
        tr.cup = spm > 0.12; tr.cupMix = spm; tr.tasselAmp = 0.14; tr.spark = 0.10 * spm;
      } else if (act === 'wink') {
        var wn = pulse(clamp(at / 1.0, 0, 1));
        tr.winkR = true; tr.head[2] += 0.13 * wn; tr.head[1] += 0.06 * wn;
        tr.armL = [-0.30, 0, 0.86 + 0.14 * wn]; tr.wristL = [0.1, 0, 0.2 * wn];
        tr.torso[2] -= 0.035 * wn; tr.mouth = 'smile'; tr.eyeMode = 'open'; tr.spark = 0.24 * wn; tr.tasselAmp = 0.16;
      }

      // ---------- apply transforms ----------
      rig.torso.position.set(0, WAIST_Y + tr.bob, 0);
      // skirt pivot follows only part of the hip drop and never goes below its rest height
      rig.skirt.position.set(0, WAIST_Y + Math.min(0, tr.bob) * 0.40, 0);
      rig.skirt.scale.x = dampNum(rig.skirt.scale.x, tr.skirtScale, 9, dt);
      rig.skirt.scale.z = dampNum(rig.skirt.scale.z, tr.skirtScale, 9, dt);
      rig.skirt.scale.y = dampNum(rig.skirt.scale.y, tr.skirtSY, 8, dt);
      dr(rig.skirt, tr.skirtRX, 0, tr.skirtRZ, 8, dt);
      dr(rig.torso, tr.torso[0], tr.torso[1], tr.torso[2], 12, dt);
      dr(rig.head, tr.head[0], tr.head[1], tr.head[2], 12, dt);
      dr(rig.armR, tr.armR[0], 0, tr.armR[2], 14, dt);
      dr(rig.armL, tr.armL[0], 0, tr.armL[2], 14, dt);
      dr(rig.wristR, tr.wristR[0], tr.wristR[1], tr.wristR[2], 16, dt);
      dr(rig.wristL, tr.wristL[0], tr.wristL[1], tr.wristL[2], 16, dt);
      rig.footL.position.set(0.078, tr.footL.y, 0.004 + tr.footL.z);
      rig.footR.position.set(-0.078, tr.footR.y, 0.004 + tr.footR.z);
      dr(rig.footL, tr.footL.rx, 0, 0, 16, dt);
      dr(rig.footR, tr.footR.rx, 0, 0, 16, dt);
      rig.body.rotation.y = tr.spin;

      // hair sway
      dr(rig.flow, tr.hairX, 0, tr.hairZ, 7, dt);
      rig.braid.rotation.z = dampNum(rig.braid.rotation.z, -0.06 + tr.braidZ, 8, dt);
      // fan follows wrist with an extra rotation offset
      rig.fan.rotation.x = FAN_BASE_ROT[0] + tr.fanRX;
      rig.fan.rotation.y = FAN_BASE_ROT[1] + tr.fanRY;
      rig.fan.rotation.z = FAN_BASE_ROT[2] + tr.fanRZ;
      for (var ti = 0; ti < tassels.length; ti++) {
        var tg = tassels[ti];
        tg.rotation.x = Math.sin(time * 1.7 + ti * 1.37) * tr.tasselAmp * 0.6;
        tg.rotation.z = Math.sin(time * 1.45 + ti * 0.83) * tr.tasselAmp;
      }
      rig.hatTassel.rotation.z = Math.sin(time * 1.5 + 0.6) * (tr.tasselAmp + 0.05);
      rig.fanTassel.rotation.z = Math.sin(time * 1.8 + 0.2) * (tr.tasselAmp + 0.05);

      // cup / pouch visibility and cup placement
      rig.pouch.visible = !tr.cup;
      rig.cup.visible = !!tr.cup;
      if (tr.cup) {
        var cm = tr.cupMix;
        rig.cup.position.set(0.20 * (1 - cm) - 0.025 * cm, 0.07 + 0.255 * cm, 0.16 + 0.085 * cm);
        rig.cup.rotation.set(0.10 - 0.35 * cm, 0.15 * cm, 0.08 + 0.25 * cm);
      }

      // sparkles
      rig.sparkMat.opacity = dampNum(rig.sparkMat.opacity, clamp(tr.spark, 0, 1), 8, dt);
      rig.sparkles.rotation.y = time * 0.4;
      rig.sparkles.position.y = 0.78 + Math.sin(time * 1.2) * 0.025;

      // ---------- face atlas ----------
      var bt = fract(time * 0.27 + 0.08);
      var blink = bt > 0.962;
      var eyeL, eyeR;
      if (tr.winkR) { eyeL = tr.eyeMode === 'smile' ? 'smile' : 'open'; eyeR = 'closed'; }
      else if (tr.eyeMode === 'smile') { eyeL = eyeR = 'smile'; }
      else if (tr.eyeMode === 'closed' || blink) { eyeL = eyeR = 'closed'; }
      else { eyeL = eyeR = 'open'; }
      setChibiFace(eyeL, eyeR, tr.mouth, tr.browUp, tr.browTilt);
    }

    return {
      root: root, rig: rig, tick: tick, H: H,
      actions: ARCHETYPES.qwenChibi.actions,
      bubbleOffset: new T.Vector3(0, 1.56, 0),
      applyPalette: function (p) { return H.applyPalette(p); },
      dispose: H.dispose
    };
  }


/* ===== 60_runtime.js ===== */

  var BUILDERS = {
    humanoid: buildHumanoid,
    quadruped: buildQuadruped,
    spirit: buildSpirit,
    mech: buildMech,
    qwen: buildQwen,
    qwenChibi: buildQwenChibi
  };

  function ensureBubbleStyles() {
    if (typeof document === 'undefined' || document.getElementById('space-actors-style')) return;
    var style = document.createElement('style');
    style.id = 'space-actors-style';
    style.textContent = [
      '.sa-bubble{position:absolute;left:0;top:0;z-index:20;max-width:240px;padding:8px 13px;border-radius:14px;background:rgba(15,18,23,.86);color:#f4efe6;font:500 13px/1.45 "Noto Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif;letter-spacing:.02em;white-space:nowrap;box-shadow:0 8px 26px rgba(0,0,0,.35),inset 0 0 0 1px rgba(255,255,255,.09);backdrop-filter:blur(8px);pointer-events:none;opacity:0;transition:opacity .16s ease;transform:translate(-50%,-100%)}',
      '.sa-bubble.show{opacity:1}',
      '.sa-bubble:after{content:"";position:absolute;left:50%;bottom:-6px;width:10px;height:10px;background:rgba(15,18,23,.86);transform:translateX(-50%) rotate(45deg);border-radius:2px}'
    ].join('');
    document.head.appendChild(style);
  }

  function Actor(lib, kind, built, spec) {
    this.lib = lib;
    this.kind = kind;
    this.id = spec.id || (kind + '-' + (++lib._seq));
    this.name = spec.name || ARCHETYPES[kind].name;
    this.built = built;
    this.root = built.root;
    this.root.name = this.root.name + ':' + this.id;
    this.root.userData.spaceActor = this;
    var p = spec.position || spec.pos || [0, 0, 0];
    if (Array.isArray(p)) this.root.position.set(p[0] || 0, p[1] || 0, p[2] || 0);
    else this.root.position.set(p.x || 0, p.y || 0, p.z || 0);
    var ry = spec.rotationY != null ? spec.rotationY : (spec.rotation || 0);
    this.root.rotation.y = ry;
    this._yawTarget = null;
    this.scale = spec.scale != null ? spec.scale : 1;
    this.root.scale.setScalar(this.scale);
    this.palette = resolvePalette(spec.palette || lib.defaultPalette);
    built.applyPalette(this.palette);
    this.palette = built.H.palette;
    this.emotion = spec.emotion || 'neutral';
    this._emotionTimer = 0;
    this._emotionAfter = 'neutral';
    this.action = 'idle';
    this.semantic = 'idle';
    this.actionTime = 0;
    this.actionElapsed = 0;
    this.actionDuration = 0;
    this.actionLoop = true;
    this._onDone = null;
    this._dest = null;
    this._moveSpeed = 0.95;
    this._moveCb = null;
    this._bubble = null;
    this._listeners = {};
    this._st = { action: 'idle', actionTime: 0, emotion: this.emotion, moving: false };
    this.visible = true;
    this.timeScale = 1;
  }

  Actor.prototype.on = function (event, fn) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(fn);
    return this;
  };
  Actor.prototype.off = function (event, fn) {
    var arr = this._listeners[event]; if (!arr) return this;
    if (!fn) { this._listeners[event] = []; return this; }
    var i = arr.indexOf(fn); if (i >= 0) arr.splice(i, 1);
    return this;
  };
  Actor.prototype.emit = function (event, data) {
    var arr = this._listeners[event]; if (!arr) return;
    for (var i = 0; i < arr.length; i++) { try { arr[i](data, this); } catch (e) {} }
  };

  Actor.prototype.play = function (action, opts) {
    opts = opts || {};
    var raw = String(action || 'idle').trim();
    var lower = raw.toLowerCase();
    var semantic = 'idle';
    if (lower === 'walk') semantic = 'move';
    else if (ACTION_ALIASES[lower]) semantic = ACTION_ALIASES[lower];
    else {
      // match case-insensitively so camelCase actions such as pickUp / tailWag survive normalisation
      for (var i = 0; i < this.built.actions.length; i++) {
        if (String(this.built.actions[i]).toLowerCase() === lower) { semantic = this.built.actions[i]; break; }
      }
    }
    if (this.built.actions.indexOf(semantic) < 0) {
      this.emit('unsupported', { action: raw });
      semantic = 'idle';
    }
    var resolved = semantic === 'move' ? 'walk' : semantic;
    this.semantic = semantic;
    this.action = resolved;
    this.actionTime = 0;
    this.actionElapsed = 0;
    this.actionLoop = opts.loop != null ? !!opts.loop : !!LOOP_ACTIONS[resolved];
    this.actionDuration = opts.duration || ACTION_DURATION[resolved] || 2.2;
    this._onDone = opts.onDone || null;
    this.emit('action', { action: semantic, resolved: resolved, loop: this.actionLoop, duration: this.actionDuration });
    return this;
  };

  Actor.prototype.stop = function () {
    this._dest = null;
    this._moveCb = null;
    return this.play('idle');
  };

  Actor.prototype.setEmotion = function (emotion, opts) {
    opts = opts || {};
    this.emotion = emotion || 'neutral';
    if (opts.duration) {
      this._emotionTimer = opts.duration;
      this._emotionAfter = opts.after || 'neutral';
    } else {
      this._emotionTimer = 0;
    }
    this.emit('emotion', { emotion: this.emotion });
    return this;
  };

  Actor.prototype.say = function (text, opts) {
    opts = opts || {};
    var duration = opts.duration != null ? opts.duration : 2800;
    this.lib._showBubble(this, String(text), duration / 1000);
    this.emit('say', { text: String(text) });
    if (!this._dest && this.action === 'idle' && opts.talk !== false) {
      this.play('talk', { duration: Math.min(3.2, Math.max(1.5, duration / 1000)) });
    }
    return this;
  };

  Actor.prototype.moveTo = function (target, opts) {
    opts = opts || {};
    var x, z;
    if (Array.isArray(target)) { x = target[0]; z = target[2]; }
    else { x = target.x; z = target.z; }
    this._dest = new THREE_V3(this.lib.THREE, x || 0, 0, z || 0);
    this._moveSpeed = opts.speed != null ? opts.speed : 0.95;
    this._moveCb = opts.onArrive || null;
    this.play('move', { loop: true });
    this.emit('moveStart', { to: this._dest });
    return this;
  };

  Actor.prototype.moveBy = function (delta, opts) {
    return this.moveTo([this.root.position.x + (delta.x || 0), 0, this.root.position.z + (delta.z || 0)], opts);
  };

  Actor.prototype.face = function (target, opts) {
    var x, z;
    if (Array.isArray(target)) { x = target[0]; z = target[2]; }
    else { x = target.x; z = target.z; }
    this._yawTarget = Math.atan2(x - this.root.position.x, z - this.root.position.z);
    var k = opts && opts.immediate;
    if (k) { this.root.rotation.y = this._yawTarget; this._yawTarget = null; }
    return this;
  };

  Actor.prototype.setPosition = function (x, y, z) {
    if (Array.isArray(x)) { this.root.position.set(x[0] || 0, x[1] || 0, x[2] || 0); }
    else { this.root.position.set(x || 0, y || 0, z || 0); }
    return this;
  };

  Actor.prototype.setScale = function (s) {
    this.scale = s;
    this.root.scale.setScalar(s);
    return this;
  };

  Actor.prototype.setVisible = function (visible) {
    this.visible = !!visible;
    this.root.visible = this.visible;
    if (!visible && this._bubble) this.lib._removeBubble(this._bubble);
    return this;
  };

  Actor.prototype.setPalette = function (palette) {
    var patch = typeof palette === 'string' ? (PALETTES[palette] || PALETTES.mist) : (palette || {});
    var merged = mergePalette(this.palette, patch);
    this.built.applyPalette(merged);
    this.palette = this.built.H.palette;
    this.emit('palette', { palette: this.palette });
    return this;
  };

  Actor.prototype.getState = function () {
    return {
      id: this.id, kind: this.kind, name: this.name, action: this.semantic, resolvedAction: this.action,
      emotion: this.emotion, moving: !!this._dest, palette: clonePalette(this.palette),
      position: { x: +this.root.position.x.toFixed(3), y: +this.root.position.y.toFixed(3), z: +this.root.position.z.toFixed(3) },
      rotationY: +this.root.rotation.y.toFixed(3), visible: this.visible
    };
  };

  Actor.prototype.update = function (dt, time) {
    if (this._emotionTimer > 0) {
      this._emotionTimer -= dt;
      if (this._emotionTimer <= 0) { this.emotion = this._emotionAfter; this.emit('emotion', { emotion: this.emotion }); }
    }
    if (this._dest) {
      var dx = this._dest.x - this.root.position.x, dz = this._dest.z - this.root.position.z;
      var dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < 0.035) {
        this.root.position.x = this._dest.x; this.root.position.z = this._dest.z;
        this._dest = null;
        var cb = this._moveCb; this._moveCb = null;
        this.play('idle');
        this.emit('arrive', { position: this.getState().position });
        if (cb) { try { cb(this); } catch (e) {} }
      } else {
        var step = Math.min(dist, this._moveSpeed * dt);
        this.root.position.x += (dx / dist) * step;
        this.root.position.z += (dz / dist) * step;
        this._yawTarget = Math.atan2(dx, dz);
      }
    }
    if (this._yawTarget != null) {
      this.root.rotation.y = dampAngle(this.root.rotation.y, this._yawTarget, 9, dt);
    }
    if (this._dest && this.action === 'idle') this.play('move', { loop: true });

    this.actionTime += dt;
    this.actionElapsed += dt;
    if (!this.actionLoop && this.actionElapsed >= this.actionDuration) {
      var done = this._onDone; this._onDone = null;
      var finished = this.semantic;
      if (this._dest) this.play('move', { loop: true });
      else this.play('idle');
      this.emit('actionEnd', { action: finished });
      if (done) { try { done(this); } catch (e) {} }
    }
    this._st.action = this.action;
    this._st.actionTime = this.actionTime;
    this._st.emotion = this.emotion;
    this._st.moving = !!this._dest;
    this.built.tick(dt, time, this._st);
  };

  Actor.prototype.dispose = function () {
    this.lib._removeBubbleAll(this);
    if (this.root.parent) this.root.parent.remove(this.root);
    try { this.built.dispose(); } catch (e) {}
    this.lib._actors = this.lib._actors.filter(function (a) { return a !== this; });
    this.emit('dispose', {});
  };

  // tiny helper to avoid relying on a global THREE constructor in Actor.moveTo
  function THREE_V3(THREE, x, y, z) { return new THREE.Vector3(x, y, z); }

  function createLibrary(opts) {
    opts = opts || {};
    if (!opts.THREE) throw new Error('SpaceActors.createLibrary requires the host THREE namespace');
    var THREE = opts.THREE;
    ensureBubbleStyles();
    var lib = {
      version: VERSION,
      THREE: THREE,
      scene: opts.scene || null,
      camera: opts.camera || null,
      renderer: opts.renderer || null,
      bubbleRoot: opts.bubbleRoot || null,
      defaultPalette: resolvePalette(opts.palette),
      _actors: [],
      _bubbles: [],
      _time: 0,
      _paused: false,
      _timeScale: 1,
      _seq: 0,
      _listeners: {}
    };
    var raycaster = new THREE.Raycaster();
    var ndc = new THREE.Vector2();
    var tmpV = new THREE.Vector3();

    lib.on = function (event, fn) { (lib._listeners[event] = lib._listeners[event] || []).push(fn); return lib; };
    lib.off = function (event, fn) { var a = lib._listeners[event]; if (a) { var i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); } return lib; };
    lib.emit = function (event, data) { var a = lib._listeners[event]; if (a) a.forEach(function (fn) { try { fn(data, lib); } catch (e) {} }); };

    lib.spawn = function (kind, spec) {
      if (!BUILDERS[kind]) throw new Error('SpaceActors: unknown archetype "' + kind + '"');
      spec = spec || {};
      var palette = resolvePalette(spec.palette || lib.defaultPalette);
      var H = makeHelpers(THREE, palette);
      var built = BUILDERS[kind](H, spec);
      var actor = new Actor(lib, kind, built, Object.assign({}, spec, { palette: palette }));
      built.applyPalette(palette);
      actor.palette = built.H.palette;
      lib._actors.push(actor);
      if (lib.scene) lib.scene.add(actor.root);
      lib.emit('spawn', { actor: actor });
      return actor;
    };

    lib.getActors = function () { return lib._actors.slice(); };
    lib.getActor = function (id) { for (var i = 0; i < lib._actors.length; i++) if (lib._actors[i].id === id) return lib._actors[i]; return null; };

    lib._removeBubble = function (b) {
      if (!b) return;
      var idx = lib._bubbles.indexOf(b); if (idx >= 0) lib._bubbles.splice(idx, 1);
      if (b.actor && b.actor._bubble === b) b.actor._bubble = null;
      if (b.el && b.el.parentNode) b.el.parentNode.removeChild(b.el);
    };
    lib._removeBubbleAll = function (actor) {
      for (var i = lib._bubbles.length - 1; i >= 0; i--) if (lib._bubbles[i].actor === actor) lib._removeBubble(lib._bubbles[i]);
    };
    lib._showBubble = function (actor, text, duration) {
      if (!lib.bubbleRoot) return null;
      lib._removeBubbleAll(actor);
      var el = document.createElement('div');
      el.className = 'sa-bubble';
      el.textContent = text;
      lib.bubbleRoot.appendChild(el);
      var b = { actor: actor, el: el, text: text, until: lib._time + Math.max(0.6, duration || 2.8) };
      actor._bubble = b;
      lib._bubbles.push(b);
      // force a style flush so the fade-in transition runs
      void el.offsetWidth;
      el.classList.add('show');
      lib._projectOneBubble(b);
      return b;
    };

    lib._projectOneBubble = function (b) {
      if (!lib.camera || !lib.renderer) return;
      var rc = lib.renderer.domElement.getBoundingClientRect();
      var br = lib.bubbleRoot.getBoundingClientRect();
      b.actor.root.updateWorldMatrix(true, false);
      tmpV.copy(b.actor.built.bubbleOffset);
      b.actor.root.localToWorld(tmpV);
      tmpV.project(lib.camera);
      var x = (rc.left - br.left) + (tmpV.x * 0.5 + 0.5) * rc.width;
      var y = (rc.top - br.top) + (-tmpV.y * 0.5 + 0.5) * rc.height;
      b.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-100%)';
      if (tmpV.z > 1 || tmpV.z < -1) b.el.classList.remove('show');
    };

    lib.update = function (dtRaw) {
      if (lib._paused) return;
      var dt = clamp(Number(dtRaw) || 0, 0, 0.05) * lib._timeScale;
      lib._time += dt;
      for (var i = 0; i < lib._actors.length; i++) lib._actors[i].update(dt, lib._time);
      if (lib.bubbleRoot) {
        for (var j = lib._bubbles.length - 1; j >= 0; j--) {
          var b = lib._bubbles[j];
          if (lib._time >= b.until) { lib._removeBubble(b); continue; }
          lib._projectOneBubble(b);
        }
      }
    };

    lib.pick = function (clientX, clientY) {
      if (!lib.camera || !lib.renderer || !lib._actors.length) return null;
      var rect = lib.renderer.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, lib.camera);
      var roots = lib._actors.filter(function (a) { return a.visible; }).map(function (a) { return a.root; });
      var hits = raycaster.intersectObjects(roots, true);
      for (var i = 0; i < hits.length; i++) {
        var o = hits[i].object;
        while (o) {
          if (o.userData && o.userData.spaceActor) return o.userData.spaceActor;
          o = o.parent;
        }
      }
      return null;
    };

    lib.project = function (actor, localPoint) {
      if (!lib.camera || !lib.renderer) return null;
      var rc = lib.renderer.domElement.getBoundingClientRect();
      tmpV.copy(localPoint || actor.built.bubbleOffset);
      actor.root.updateWorldMatrix(true, false);
      actor.root.localToWorld(tmpV);
      tmpV.project(lib.camera);
      return { x: rc.left + (tmpV.x * 0.5 + 0.5) * rc.width, y: rc.top + (-tmpV.y * 0.5 + 0.5) * rc.height, visible: tmpV.z > -1 && tmpV.z < 1 };
    };

    lib.setPaused = function (p) { lib._paused = !!p; return lib; };
    lib.isPaused = function () { return lib._paused; };
    lib.setTimeScale = function (s) { lib._timeScale = Math.max(0.05, s); return lib; };
    lib.setCamera = function (camera) { lib.camera = camera; return lib; };
    lib.setRenderer = function (renderer) { lib.renderer = renderer; return lib; };
    lib.dispose = function () {
      for (var i = lib._actors.length - 1; i >= 0; i--) lib._actors[i].dispose();
      lib._bubbles.slice().forEach(function (b) { lib._removeBubble(b); });
    };

    return lib;
  }

  function createStudioEnvironment(THREE, renderer) {
    if (!renderer || typeof document === 'undefined') return null;
    var c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#12151c');
    g.addColorStop(0.36, '#1f232b');
    g.addColorStop(0.49, '#4d4136');
    g.addColorStop(0.58, '#1f2024');
    g.addColorStop(1, '#08090b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);

    function soft(x, y, rx, ry, color, alpha) {
      ctx.save();
      ctx.translate(x, y); ctx.scale(rx / 100, ry / 100);
      var rg = ctx.createRadialGradient(0, 0, 0, 0, 0, 100);
      rg.addColorStop(0, color);
      rg.addColorStop(0.35, color);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, 0, 100, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    soft(770, 150, 210, 145, '#ffe0b8', 0.95);
    soft(220, 170, 185, 150, '#8ed8ee', 0.8);
    soft(520, 75, 240, 90, '#d5dcff', 0.55);
    soft(560, 250, 70, 95, '#ff9a55', 0.9);
    soft(120, 310, 80, 45, '#ffcf8a', 0.5);
    // horizon bounce strip
    var lg = ctx.createLinearGradient(0, 280, 0, 360);
    lg.addColorStop(0, 'rgba(255,225,190,0)');
    lg.addColorStop(0.5, 'rgba(255,220,180,0.28)');
    lg.addColorStop(1, 'rgba(255,220,180,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 280, 1024, 80);

    var tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    var pmrem = new THREE.PMREMGenerator(renderer);
    if (pmrem.compileEquirectangularShader) pmrem.compileEquirectangularShader();
    var env = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
    pmrem.dispose();
    return env;
  }

  var api = {
    VERSION: VERSION,
    TYPE: TYPE,
    THREE_PIN: THREE_PIN,
    archetypes: ARCHETYPES,
    palettes: PALETTES,
    defaultPalette: DEFAULT_PALETTE,
    commonActions: COMMON_ACTIONS.slice(),
    actionLabels: ACTION_LABELS,
    actionDurations: ACTION_DURATION,
    resolvePalette: resolvePalette,
    createLibrary: createLibrary,
    createStudioEnvironment: createStudioEnvironment
  };

  global.SpaceActors = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
