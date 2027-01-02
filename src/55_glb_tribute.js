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
          shoePair.Rrest.y + Math.max(0, Math.cos(sp)) * 0.020 * sw,
          shoePair.Rrest.z + Math.sin(sp) * 0.050 * sw
        );
        shoePair.L.position.set(
          shoePair.Lrest.x,
          shoePair.Lrest.y + Math.max(0, -Math.cos(sp)) * 0.020 * sw,
          shoePair.Lrest.z - Math.sin(sp) * 0.050 * sw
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
