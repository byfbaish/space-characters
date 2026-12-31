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
