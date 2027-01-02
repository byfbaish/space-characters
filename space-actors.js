/*!
 * SpaceActors v1.5.0
 * Reusable procedural 3D character library for Three.js (r158).
 * Archetypes: humanoid / quadruped / spirit / mech + GLB tributes qwen / dafeiyu / claude.
 * MIT License. Built by byfbaish.
 * Runtime usage: SpaceActors.createLibrary({ THREE, scene, camera, renderer, bubbleRoot })
 */


/* ===== 00_head.js ===== */

(function (global) {
  'use strict';

  var VERSION = '1.5.0';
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
    },
    claude: {
      name: '赤陶', label: 'TERRACOTTA', note: '奶油白 / 赤陶橙 / 暖金',
      primary: 0xfff3e6, secondary: 0xc65f3a, accent: 0xe08a5f, metal: 0xe8c08a, skin: 0xf6d9c8, hair: 0xd96a2c, glow: 0xffb37a, dark: 0x2a1710, cloth: 0xc65f3a, glass: 0xf0b080,
      hairLight: 0xf08a4a, hairDeep: 0xa8431c, robe: 0xfff0e0, ribbon: 0x2a1a14, porcelain: 0xfff6ee,
      iris: 0xd96b3a, irisDark: 0x6e2e16, lip: 0xd97878, blush: 0xf2a09a,
      sock: 0xfff4e8, shoe: 0xf0e2d4, fan: 0xe08a5f, fanLight: 0xffd0aa, pattern: 0xd96b4a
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
      id: 'qwen', name: '千问大小姐', code: 'DAXIAOJIE · Q-05', title: '限定还原', tag: '千问 / Q版 3D',
      desc: '千问大小姐 Q 版最终 3D 模型：由混元 3D 预拆分模型整理为 22 个独立部件、99,991 三角面、3 张 1K 贴图。无骨骼，支持部件高亮 / 换色 / 隐藏与拆解装配，并以整模程序化演出呈现呼吸、弹跳、旋身与行礼；非官方二创。',
      actions: COMMON_ACTIONS.concat(['fan', 'curtsy', 'spin', 'sip', 'wink']),
      extras: ['fan', 'curtsy', 'spin', 'sip', 'wink'],
      height: 1.30,
      detail: 'hunyuan.html'
    },
    dafeiyu: {
      id: 'dafeiyu', name: '大肥鱼鲸鱼娘', code: 'DAFEIYU · D-06', title: 'Q版限定', tag: '大肥鱼 / 鲸鱼娘',
      desc: 'DeepSeek 同人二创 Q 版「大肥鱼鲸鱼娘」：14 个独立部件、共 99,995 三角面、3 张 1K 贴图。待机时鲸尾绕尾根刚性轻摆、整体呼吸；不做蒙皮变形。非官方二创，商用需确认授权。',
      actions: COMMON_ACTIONS.concat(['tailWag', 'spin', 'jump']),
      extras: ['tailWag', 'spin', 'jump'],
      height: 1.34,
      detail: 'dafeiyu.html'
    },
    claude: {
      id: 'claude', name: 'Claude', code: 'C-07 · CLAUDE', title: '成人版限定', tag: 'Claude / 暖橙洋装',
      desc: '混元 3D 组件拆分 Claude 成人版：14 个独立部件、100,000 三角面、3 张 1K 贴图。无骨骼整模演出（呼吸、弹跳、旋身、提裙礼、小碎步走路），不做蒙皮变形；非官方二创，商用需确认授权。',
      actions: COMMON_ACTIONS.concat(['curtsy', 'spin', 'jump']),
      extras: ['curtsy', 'spin', 'jump'],
      height: 1.32,
      detail: 'claude.html'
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


/* ===== 55_glb_tribute.js ===== */

  // GLB tribute actor builder: wraps a final static GLB asset (Qwen Hunyuan / Dafeiyu whale / Claude)
  // as a SpaceActors actor with rigid whole-body motion only — no skeletal skinning.
  function buildGlbTribute(H, spec) {
    var T = H.THREE;
    var cfg = spec.tribute || {};
    var glb = spec.glbRoot || cfg.glbRoot;
    if (!glb) throw new Error('SpaceActors: buildGlbTribute requires spec.glbRoot');
    var kind = cfg.kind || 'qwen';
    var arch = ARCHETYPES[kind] || ARCHETYPES.qwen;
    var targetHeight = spec.height || cfg.height || arch.height || 1.3;

    var root = new T.Group();
    root.name = 'glbTribute:' + kind;
    var motion = new T.Group();
    motion.name = 'motion';
    root.add(motion);

    // Normalize: uniform scale to target height, center on X/Z, feet on y = 0.
    glb.updateMatrixWorld(true);
    var box = new T.Box3().setFromObject(glb);
    var size = new T.Vector3(); box.getSize(size);
    var center = new T.Vector3(); box.getCenter(center);
    var scale = targetHeight / Math.max(1e-4, size.y);
    var norm = new T.Group();
    norm.name = 'normalized';
    norm.scale.setScalar(scale);
    norm.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
    norm.add(glb);
    motion.add(norm);

    var triangleCount = 0;
    var meshCount = 0;
    glb.traverse(function (o) {
      if (!o.isMesh) return;
      meshCount++;
      var g = o.geometry;
      if (g) {
        var count = g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0);
        triangleCount += Math.floor(count / 3);
      }
      o.castShadow = true;
      o.receiveShadow = true;
      var mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(function (m) {
        if (!m) return;
        if (kind === 'qwen' || kind === 'claude') m.side = T.DoubleSide;
        if (m.envMapIntensity != null) m.envMapIntensity = cfg.envMapIntensity != null ? cfg.envMapIntensity : 0.85;
        m.needsUpdate = true;
      });
    });

    // Optional tail (Dafeiyu part_13): rigid swing around the tail root pivot in model space.
    var tail = null, tailPivot = null, tailRestPos = null, tailRestQuat = null;
    if (cfg.tailName) {
      tail = glb.getObjectByName(cfg.tailName);
      if (tail && tail.geometry) {
        tail.geometry.computeBoundingBox();
        var tb = tail.geometry.boundingBox;
        var tp = new T.Vector3(
          tb.min.x + (tb.max.x - tb.min.x) * 0.25,
          tb.min.y + (tb.max.y - tb.min.y) * 0.30,
          tb.max.z - (tb.max.z - tb.min.z) * 0.33
        );
        tailPivot = tp.applyQuaternion(tail.quaternion).add(tail.position);
        tailRestPos = tail.position.clone();
        tailRestQuat = tail.quaternion.clone();
      }
    }

    // Optional small-step walk boots (Claude): independent shoes + body bob, no leg split.
    var shoePair = null;
    if (kind === 'claude') {
      var sR = glb.getObjectByName('part_2');
      var sL = glb.getObjectByName('part_3');
      if (sR && sL) {
        shoePair = { R: sR, L: sL, Rrest: sR.position.clone(), Lrest: sL.position.clone() };
      }
    }

    var qTmp = new T.Quaternion();
    var eTmp = new T.Euler();
    var vTmp = new T.Vector3();

    var yCur = 0, rxCur = 0, ryCur = 0, rzCur = 0;
    var sxCur = 1, syCur = 1, szCur = 1;
    var enterT = 0;
    var enterDur = cfg.entrance != null ? cfg.entrance : 0.95;
    var disposed = false;
    var tailRollDeg = 0, tailYawDeg = 0;
    var walkPhase = 0, walkWeight = 0;

    function tick(dt, time, st) {
      if (disposed) return;
      var act = (st && st.action) || 'idle';
      var at = (st && st.actionTime) || 0;
      var claudeWalking = (kind === 'claude' && act === 'walk');
      walkWeight += ((claudeWalking ? 1 : 0) - walkWeight) * Math.min(1, dt * 7);
      if (walkWeight < 0.001 && !claudeWalking) walkWeight = 0;
      if (claudeWalking || walkWeight > 0.001) walkPhase += dt * (Math.PI * 2) / 0.92;

      // Base idle: gentle breathing / float; whale also swings its tail rigidly.
      var baseY = 0, baseRY = 0, baseRX = 0, baseRZ = 0;
      var baseSX = 1, baseSY = 1, baseSZ = 1;
      if (kind === 'dafeiyu' || kind === 'whale') {
        var wb = (Math.PI * 2) / 3.6;
        var bBreath = Math.sin(time * wb);
        baseSY = 1 + 0.0045 * bBreath;
        baseSX = baseSZ = 1 - 0.0022 * bBreath;
        baseY = Math.sin(time * wb - 0.4) * 0.005;
        baseRY = Math.sin(time * 0.6) * 0.03;
        if (tail && tailPivot && tailRestPos && tailRestQuat) {
          var w = (Math.PI * 2) / 2.8;
          var ramp = clamp(time / 1.2, 0, 1);
          ramp = ramp * ramp * (3 - 2 * ramp);
          var amp = 1;
          if (act === 'tailWag') amp = 1.55;
          else if (act === 'happy' || act === 'dance' || act === 'wave' || act === 'click') amp = 1.2;
          var roll = T.MathUtils.degToRad(4.5) * amp * Math.sin(time * w) * ramp;
          var yaw = T.MathUtils.degToRad(1.6) * amp * Math.sin(time * w - 0.9) * ramp;
          qTmp.setFromEuler(eTmp.set(0, yaw, roll, 'XYZ'));
          tail.quaternion.copy(qTmp).multiply(tailRestQuat);
          vTmp.subVectors(tailRestPos, tailPivot).applyQuaternion(qTmp).add(tailPivot);
          tail.position.copy(vTmp);
          tailRollDeg = T.MathUtils.radToDeg(roll);
          tailYawDeg = T.MathUtils.radToDeg(yaw);
        }
      } else {
        var breath = Math.sin(time * 1.9);
        baseY = Math.sin(time * 1.45) * 0.010;
        baseSY = 1 + 0.006 * breath;
        baseSX = baseSZ = 1 - 0.003 * breath;
        baseRY = Math.sin(time * 0.65) * 0.035;
        baseRZ = Math.sin(time * 0.9) * 0.012;
      }

      // Whole-body rigid action overlay (no mesh deformation).
      var yAct = 0, rxAct = 0, ryAct = 0, rzAct = 0, sxAct = 1, syAct = 1, szAct = 1;
      var dur = Math.max(0.4, ACTION_DURATION[act] || 2.2);
      var u = clamp(at / dur, 0, 1);
      var s = Math.sin(Math.PI * u);
      if (act === 'walk') {
        if (kind === 'claude') {
          var wph = walkPhase;
          yAct = Math.abs(Math.sin(wph)) * 0.012 * walkWeight;
          rxAct = 0.012 * walkWeight;
          ryAct = Math.sin(wph) * 0.028 * walkWeight;
          rzAct = Math.sin(wph) * 0.016 * walkWeight;
        } else {
          yAct = Math.abs(Math.sin(time * 7.4)) * 0.022;
          rxAct = 0.03;
          rzAct = Math.sin(time * 7.4) * 0.022;
        }
      } else if (act === 'run') {
        yAct = Math.abs(Math.sin(time * 9.6)) * 0.04;
        rxAct = 0.06;
        rzAct = Math.sin(time * 9.6) * 0.03;
      } else if (act === 'hop' || act === 'jump' || act === 'click') {
        var air = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.9);
        var h = act === 'click' ? 0.11 : 0.17;
        yAct = h * air;
        syAct = 1 + (act === 'click' ? 0.035 : 0.045) * air;
        sxAct = szAct = 1 - 0.018 * air;
      } else if (act === 'spin') {
        ryAct = Math.PI * 2 * easeInOut(u);
        yAct = Math.sin(Math.PI * u) * 0.045;
        var spinSc = 1 + Math.sin(Math.PI * u) * 0.025;
        sxAct = szAct = spinSc;
        syAct = 1 - Math.sin(Math.PI * u) * 0.015;
      } else if (act === 'bow' || act === 'curtsy') {
        rxAct = 0.20 * s;
        yAct = -0.018 * s;
        if (act === 'curtsy') rzAct = 0.045 * s;
      } else if (act === 'wave') {
        rzAct = Math.sin(u * Math.PI * 4) * 0.075 * s;
        ryAct = 0.09 * s;
        yAct = 0.015 * s;
      } else if (act === 'talk') {
        yAct = Math.sin(u * Math.PI * 4) * 0.012 * s;
        ryAct = Math.sin(u * Math.PI * 2) * 0.05 * s;
        rzAct = 0.02 * s;
      } else if (act === 'dance') {
        ryAct = Math.sin(u * Math.PI * 2) * 0.26 * s;
        yAct = Math.abs(Math.sin(u * Math.PI * 4)) * 0.05 * s;
        rzAct = Math.sin(u * Math.PI * 4) * 0.06 * s;
      } else if (act === 'clap' || act === 'happy') {
        yAct = Math.abs(Math.sin(u * Math.PI * 3)) * 0.045 * s;
        ryAct = Math.sin(u * Math.PI * 3) * 0.05 * s;
        syAct = 1 + 0.02 * Math.abs(Math.sin(u * Math.PI * 3)) * s;
      } else if (act === 'sad') {
        rxAct = 0.07 * s;
        yAct = -0.025 * s;
        syAct = 1 - 0.015 * s;
      } else if (act === 'angry') {
        rxAct = 0.05 * s;
        rzAct = Math.sin(u * Math.PI * 8) * 0.025 * s;
      } else if (act === 'surprised') {
        yAct = 0.09 * s;
        syAct = 1 + 0.03 * s;
        rxAct = -0.04 * s;
      } else if (act === 'think') {
        rxAct = -0.025 * s;
        ryAct = 0.06 * s;
        rzAct = 0.05 * s;
      } else if (act === 'listen') {
        rxAct = 0.015 * s;
        ryAct = -0.04 * s;
        rzAct = 0.05 * s;
      } else if (act === 'sleep') {
        rxAct = 0.035 * s;
        yAct = -0.01 * s;
        rzAct = 0.02 * s;
      } else if (act === 'sit') {
        yAct = -0.11 * s;
        rxAct = 0.025 * s;
        syAct = 1 - 0.02 * s;
      } else if (act === 'use' || act === 'pickUp') {
        rxAct = 0.10 * s;
        yAct = -0.02 * s;
        ryAct = 0.04 * s;
      } else if (act === 'ride') {
        rxAct = 0.03 * s;
        yAct = Math.abs(Math.sin(u * Math.PI * 4)) * 0.015 * s;
      } else if (act === 'fan' || act === 'sip' || act === 'wink') {
        rxAct = 0.05 * s;
        ryAct = 0.08 * s;
        rzAct = 0.05 * s;
        yAct = 0.02 * s;
      } else if (act === 'tailWag') {
        rzAct = Math.sin(time * 5) * 0.015;
      }

      var ty = baseY + yAct;
      var trx = baseRX + rxAct;
      var tryaw = baseRY + ryAct;
      var trz = baseRZ + rzAct;
      var tsx = baseSX * sxAct;
      var tsy = baseSY * syAct;
      var tsz = baseSZ * szAct;
      var k = 1 - Math.exp(-12 * dt);
      yCur += (ty - yCur) * k;
      rxCur += (trx - rxCur) * k;
      rzCur += (trz - rzCur) * k;
      ryCur = dampAngle(ryCur, tryaw, 12, dt);
      sxCur += (tsx - sxCur) * k;
      syCur += (tsy - syCur) * k;
      szCur += (tsz - szCur) * k;

      var enterY = 0, enterYaw = 0;
      if (enterT < enterDur) {
        enterT = Math.min(enterDur, enterT + dt);
        var eu = enterT / enterDur;
        var eo = easeOutCubic(eu);
        enterY = (1 - eo) * 0.24;
        enterYaw = (1 - eo) * -0.35;
      }
      motion.position.y = yCur + enterY;
      motion.rotation.set(rxCur, ryCur + enterYaw, rzCur, 'XYZ');
      motion.scale.set(sxCur, syCur, szCur);
      if (shoePair) {
        var sw = walkWeight, sp = walkPhase;
        shoePair.R.position.set(
          shoePair.Rrest.x,
          shoePair.Rrest.y + Math.max(0, Math.cos(sp)) * 0.026 * sw,
          shoePair.Rrest.z + Math.sin(sp) * 0.058 * sw
        );
        shoePair.L.position.set(
          shoePair.Lrest.x,
          shoePair.Lrest.y + Math.max(0, -Math.cos(sp)) * 0.026 * sw,
          shoePair.Lrest.z - Math.sin(sp) * 0.058 * sw
        );
      }
      root.userData.tributeState = { kind: kind, action: act, tailRollDeg: tailRollDeg, tailYawDeg: tailYawDeg, walkWeight: +walkWeight.toFixed(3), walkPhase: +walkPhase.toFixed(3) };
    }

    root.userData.tributeInfo = {
      kind: kind, targetHeight: targetHeight, scale: scale,
      triangles: triangleCount, meshes: meshCount, hasTail: !!tail
    };

    return {
      root: root,
      motion: motion,
      H: H,
      actions: arch.actions,
      bubbleOffset: new T.Vector3(0, targetHeight + 0.12, 0),
      applyPalette: function (p) { H.applyPalette(p); },
      tick: tick,
      dispose: function () { disposed = true; }
    };
  }


/* ===== 60_runtime.js ===== */

  var BUILDERS = {
    humanoid: buildHumanoid,
    quadruped: buildQuadruped,
    spirit: buildSpirit,
    mech: buildMech,
    qwen: buildGlbTribute,
    claude: buildGlbTribute,
    dafeiyu: buildGlbTribute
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
