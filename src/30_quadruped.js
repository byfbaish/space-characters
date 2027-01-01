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
