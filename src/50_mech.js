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
