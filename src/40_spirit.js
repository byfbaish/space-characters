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
