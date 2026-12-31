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
