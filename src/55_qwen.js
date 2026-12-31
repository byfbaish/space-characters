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
