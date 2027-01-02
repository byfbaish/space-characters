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
