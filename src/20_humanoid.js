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
