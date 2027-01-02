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
