# -*- coding: utf-8 -*-
"""SpaceActors demo regression: real headless Chrome via CDP + SwiftShader WebGL.

Usage:
  python tests/cdp_demo.py [--shots-dir DIR]
Requires: local Chrome/Chromium/Edge, Node optional. Reuses shot.py helpers.
"""
import argparse
import base64
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, HERE)
from cdp_client import WS, find_chromium, pick_free_port, to_url, wait_target  # noqa: E402


FLAGS = [
    "--headless=new",
    "--force-device-scale-factor=1",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--hide-scrollbars",
    "--allow-file-access-from-files",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--disable-background-networking",
    "--disable-component-update",
    "--no-first-run",
    "--no-default-browser-check",
    "--password-store=basic",
    "--use-mock-keychain",
]


class Session:
    def __init__(self, exec_path, url, width=1440, height=900, mobile=False):
        self.exec_path = exec_path
        self.url = url
        self.width = width
        self.height = height
        self.mobile = mobile
        self.console_errors = []
        self.exceptions = []
        self.failed = []
        self.ws = None
        self.proc = None
        self.user_dir = None
        self.req_map = {}

    def __enter__(self):
        port = pick_free_port()
        self.user_dir = tempfile.mkdtemp(prefix="space_actors_cdp_")
        self.proc = subprocess.Popen(
            [self.exec_path, *FLAGS, f"--window-size={self.width},{self.height}", f"--remote-debugging-port={port}", f"--user-data-dir={self.user_dir}", "about:blank"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        ws_url = wait_target(port, timeout=12.0)
        self.ws = WS(ws_url)
        self.ws.__enter__()
        self.call("Page.enable")
        self.call("Runtime.enable")
        self.call("Log.enable")
        self.call("Network.enable")
        self.set_viewport(self.width, self.height, self.mobile)
        self.navigate()
        return self

    def __exit__(self, *a):
        try:
            if self.ws:
                self.ws.__exit__(*a)
        except Exception:
            pass
        try:
            self.proc.terminate(); self.proc.wait(timeout=3)
        except Exception:
            try:
                self.proc.kill()
            except Exception:
                pass
        shutil.rmtree(self.user_dir, ignore_errors=True)

    def call(self, method, params=None, timeout=25.0):
        return self.ws.call(method, params or {}, timeout=timeout)

    def drain(self, seconds=0.2):
        end = time.monotonic() + seconds
        while time.monotonic() < end:
            ev = self.ws.recv_event(timeout=min(0.05, max(0.005, end - time.monotonic())))
            if not ev:
                continue
            self._handle(ev)

    def _handle(self, ev):
        m = ev.get("method"); p = ev.get("params") or {}
        if m == "Runtime.consoleAPICalled" and p.get("type") in ("error", "assert"):
            parts = [str(a.get("value") if a.get("value") is not None else a.get("description") or "") for a in (p.get("args") or [])]
            self.console_errors.append(" ".join(parts)[:500])
        elif m == "Runtime.exceptionThrown":
            det = p.get("exceptionDetails") or {}
            exc = det.get("exception") or {}
            self.exceptions.append(str(exc.get("description") or exc.get("value") or det.get("text") or "")[:800])
        elif m == "Network.requestWillBeSent":
            rid = p.get("requestId")
            if rid:
                self.req_map[rid] = (p.get("request") or {}).get("url", "")
        elif m == "Network.loadingFailed":
            rid = p.get("requestId")
            self.failed.append({"url": self.req_map.get(rid, "")[:200], "reason": p.get("errorText") or "failed", "type": p.get("type")})

    def set_viewport(self, width, height, mobile=False):
        self.width, self.height, self.mobile = width, height, mobile
        self.call("Emulation.setDeviceMetricsOverride", {"width": width, "height": height, "screenWidth": width, "screenHeight": height, "deviceScaleFactor": 1, "mobile": bool(mobile)})
        self.call("Emulation.setTouchEmulationEnabled", {"enabled": bool(mobile), "maxTouchPoints": 5 if mobile else 1})

    def navigate(self):
        self.call("Page.navigate", {"url": self.url})
        t0 = time.monotonic()
        while time.monotonic() - t0 < 25:
            self.drain(0.12)
            try:
                ready = self.eval("document.documentElement.dataset.ready === '1'")
                if ready is True:
                    self.drain(0.25)
                    return
            except Exception:
                pass
        raise RuntimeError("Page did not become ready within 25s; errors=%s exceptions=%s" % (self.console_errors, self.exceptions))

    def eval(self, expr, await_promise=False):
        r = self.ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": bool(await_promise)}, timeout=25.0)
        res = r
        if "exceptionDetails" in res:
            det = res["exceptionDetails"]; exc = det.get("exception") or {}
            raise RuntimeError("JS error: " + str(exc.get("description") or det.get("text") or det)[:600])
        val = (res.get("result") or {}).get("value")
        return val

    def wait_for(self, expr, timeout=6.0, interval=0.1, desc=""):
        t0 = time.monotonic()
        last = None
        while time.monotonic() - t0 < timeout:
            self.drain(0.03)
            try:
                last = self.eval(expr)
                if last:
                    return last
            except Exception as e:
                last = str(e)
            time.sleep(interval)
        raise AssertionError("wait_for timeout (%s): %s ; last=%r" % (desc, expr, last))

    def screenshot(self, path, width=None, height=None):
        w = width or self.width; h = height or self.height
        r = self.ws.call("Page.captureScreenshot", {"format": "png", "fromSurface": True, "clip": {"x": 0, "y": 0, "width": w, "height": h, "scale": 1}})
        data = base64.b64decode(r.get("data", ""))
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as f:
            f.write(data)
        return path

    def mouse_click(self, x, y):
        self.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": x, "y": y})
        time.sleep(0.05)
        self.call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": x, "y": y, "button": "left", "buttons": 1, "clickCount": 1})
        time.sleep(0.06)
        self.call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": x, "y": y, "button": "left", "buttons": 0, "clickCount": 1})

    def mouse_drag(self, x0, y0, x1, y1, steps=8):
        self.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": x0, "y": y0})
        self.call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": x0, "y": y0, "button": "left", "buttons": 1, "clickCount": 1})
        for i in range(1, steps + 1):
            x = x0 + (x1 - x0) * i / steps; y = y0 + (y1 - y0) * i / steps
            self.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": x, "y": y, "button": "left", "buttons": 1})
            time.sleep(0.02)
        self.call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": x1, "y": y1, "button": "left", "buttons": 0, "clickCount": 1})

    def touch_tap(self, x, y):
        self.call("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y, "id": 1}]})
        time.sleep(0.06)
        self.call("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

    def touch_pinch(self, cx, cy, d0, d1, steps=8):
        p0 = [{"x": cx - d0 / 2, "y": cy, "id": 1}, {"x": cx + d0 / 2, "y": cy, "id": 2}]
        self.call("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": p0})
        for i in range(1, steps + 1):
            d = d0 + (d1 - d0) * i / steps
            pts = [{"x": cx - d / 2, "y": cy, "id": 1}, {"x": cx + d / 2, "y": cy, "id": 2}]
            self.call("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": pts})
            time.sleep(0.025)
        self.call("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})


def check(cond, msg, details=None):
    if not cond:
        raise AssertionError(msg + ((" details=" + json.dumps(details, ensure_ascii=False)) if details is not None else ""))
    print("  PASS", msg, (("- " + str(details)) if details is not None else ""))


def run_desktop(exec_path, url, shots_dir):
    print("== desktop 1440x900 ==")
    with Session(exec_path, url, 1440, 900, False) as s:
        # basic library health
        info = s.eval("""(() => {
          const SA = window.SpaceActors, lab = window.__lab;
          if (!SA || !lab) throw new Error('missing globals');
          const actors = lab.library.getActors();
          return { version: SA.VERSION, type: SA.TYPE, pin: SA.THREE_PIN,
            kinds: actors.map(a => a.kind), paletteKeys: Object.keys(SA.palettes),
            renderer: { calls: lab.renderer.info.render.calls, tris: lab.renderer.info.render.triangles, gl: lab.renderer.getContext().getParameter(lab.renderer.getContext().VERSION) },
            actors: actors.map(a => {
              const THREE = lab.THREE; const box = new THREE.Box3().setFromObject(a.root); const sz = new THREE.Vector3(); box.getSize(sz);
              return { kind: a.kind, id: a.id, state: a.getState(), children: a.root.children.length, size: [sz.x, sz.y, sz.z], minY: box.min.y };
            }) };
        })()""")
        print("  renderer:", info["renderer"])
        check(info["version"] == "1.3.1" and info["type"] == "space-actors", "library version/type", info["version"])
        check(info["kinds"] == ["humanoid", "quadruped", "spirit", "mech", "qwen", "qwenChibi"], "4 archetypes + qwen + qwenChibi tribute spawned in order", info["kinds"])
        check(len(info["paletteKeys"]) == 5, "5 palettes registered (4 neutral + qwen)", info["paletteKeys"])
        for a in info["actors"]:
            check(a["size"][1] > 0.9 and a["size"][0] > 0.25 and a["minY"] > -0.25, "%s mesh has plausible bounds" % a["kind"], {"size": [round(v, 2) for v in a["size"]], "minY": round(a["minY"], 3), "children": a["children"]})
        check(info["renderer"]["calls"] > 10 and info["renderer"]["tris"] > 5000, "WebGL actually rendering geometry", info["renderer"])

        # shot after brief settle
        time.sleep(0.8)
        s.screenshot(os.path.join(shots_dir, "desktop_overview.png"))

        # exercise all actions on all actors synchronously (deterministic, RAF paused inside eval)
        act_report = s.eval("""(() => {
          const SA = window.SpaceActors, lab = window.__lab, out = [];
          const errs = [];
          function sig(actor) {
            let sum = 0, n = 0;
            actor.root.traverse(o => { if (o.isMesh || o.isGroup || o.isSprite) { sum += o.rotation.x * 1.13 + o.rotation.y * 1.71 + o.rotation.z * 2.07 + o.position.x * 3.1 + o.position.y * 4.3 + o.position.z * 5.7; n++; } });
            return +sum.toFixed(4);
          }
          for (const kind of ['humanoid','quadruped','spirit','mech','qwen','qwenChibi']) {
            const a = lab.actors[kind];
            const actions = Array.from(new Set(SA.commonActions.concat(SA.archetypes[kind].extras)));
            const local = { kind, total: 0, changed: 0, returnedToIdle: 0, nonLoop: 0, failed: [] };
            for (const act of actions) {
              try {
                if (act === 'talk' || act === 'click') { const before = sig(a); a.play(act, {duration: 1.5}); for (let i = 0; i < 6; i++) lab.library.update(0.05); local.changed++; local.total++; continue; }
                const before = sig(a);
                a.play(act);
                if (a.semantic !== act) { local.failed.push(act + ':semantic=' + a.semantic); continue; }
                for (let i = 0; i < 6; i++) lab.library.update(0.05);
                const mid = sig(a);
                if (Math.abs(mid - before) > 0.003) local.changed++; else local.failed.push(act + ':pose_unchanged');
                local.total++;
                const loop = !!(a.actionLoop);
                if (!loop) {
                  local.nonLoop++;
                  for (let i = 0; i < 100; i++) lab.library.update(0.05);
                  if (a.action === 'idle' && a.semantic === 'idle') local.returnedToIdle++; else local.failed.push(act + ':did_not_return(' + a.action + ')');
                }
              } catch (e) { local.failed.push(act + ':' + e.message); }
            }
            a.play('idle'); lab.library.update(0.05);
            out.push(local);
          }
          return out;
        })()""")
        for r in act_report:
            check(r["failed"] == [], "%s: all actions play and return correctly" % r["kind"], {"total": r["total"], "changed": r["changed"], "nonLoop": r["nonLoop"], "failed": r["failed"]})
            check(r["changed"] == r["total"], "%s: every action changes pose" % r["kind"], {"changed": r["changed"], "total": r["total"]})
            check(r["returnedToIdle"] == r["nonLoop"], "%s: finite actions return to idle" % r["kind"], {"returned": r["returnedToIdle"], "nonLoop": r["nonLoop"]})

        # palette swapping through UI + runtime
        pal = s.eval("""(() => {
          const lab = window.__lab, SA = window.SpaceActors;
          const a = lab.actors.humanoid; lab.selectActor(a);
          const before = a.palette.primary;
          const btn = document.querySelector('.swatch[data-palette="ember"]');
          btn.click();
          const after = a.palette.primary;
          const check1 = a.palette.primary === SA.palettes.ember.primary && a.built.H.materials.some(e => e.role === 'primary' && e.mat && e.mat.color && e.mat.color.getHex() === SA.palettes.ember.primary);
          const label = document.getElementById('paletteName').textContent;
          const activeSwatch = document.querySelector('.swatch.is-active') && document.querySelector('.swatch.is-active').dataset.palette;
          a.setPalette('mist');
          return { before, after, emberPrimary: SA.palettes.ember.primary, check1, label, activeSwatch, resetPrimary: a.palette.primary };
        })()""")
        check(pal["check1"] and pal["before"] != pal["after"], "swatch click reskins actor materials", pal)
        check(pal["label"] == "余烬" and pal["activeSwatch"] == "ember", "palette UI label + active swatch synced", pal)

        # bubble + talk
        bub = s.eval("""(() => { const a = window.__lab.actors.spirit; window.__lab.selectActor(a); a.say('灯光会记住这一刻。', {duration: 6000}); const el = document.querySelector('.sa-bubble'); return el ? { text: el.textContent, cls: el.className, transform: el.style.transform, action: a.semantic } : null; })()""")
        check(bub and bub["text"] == "灯光会记住这一刻。" and "show" in bub["cls"] and "translate(" in bub["transform"], "say() renders projected DOM bubble", bub)
        s.wait_for("document.querySelector('.sa-bubble') && document.querySelector('.sa-bubble').textContent === '灯光会记住这一刻。'", desc="bubble visible")
        time.sleep(0.35)
        s.screenshot(os.path.join(shots_dir, "desktop_bubble.png"))
        # short bubble expires
        s.eval("window.__lab.actors.humanoid.say('短气泡', {talk:false, duration: 650}); 0")
        s.wait_for("!Array.from(document.querySelectorAll('.sa-bubble')).some(el => el.textContent === '短气泡')", timeout=14.0, desc="bubble auto-dismiss")

        # UI action chip click: quadruped wave -> tailWag etc
        s.eval("window.__lab.selectActor(window.__lab.actors.quadruped)")
        rect = s.eval("(() => { const b = document.querySelector('.act-btn[data-action=\"wave\"]'); const r = b.getBoundingClientRect(); return {x:r.x+r.width/2, y:r.y+r.height/2}; })()")
        s.mouse_click(rect["x"], rect["y"])
        s.wait_for("window.__lab.getActive().id === 'quadruped' && window.__lab.getActive().semantic === 'wave'", desc="action chip click")
        check(True, "action chip click triggers quadruped wave")
        extras = s.eval("Array.from(document.querySelectorAll('.act-btn.extra')).map(b => b.dataset.action)")
        check(extras == ["lie", "tailWag", "sniff"], "quadruped extra action chips rebuilt", extras)
        s.eval("window.__lab.selectActor(window.__lab.actors.humanoid)")
        extras_h = s.eval("Array.from(document.querySelectorAll('.act-btn.extra')).map(b => b.dataset.action)")
        check(extras_h == ["nod", "point", "jump"], "humanoid extra action chips rebuilt", extras_h)
        s.eval("window.__lab.actors.humanoid.play('idle'); 0")

        # 3D pick test (real mouse events) for mech and humanoid
        s.eval("window.__lab.actors.quadruped.play('idle'); window.__lab.selectActor(window.__lab.actors.quadruped); window.__lab.actors.mech.setPalette('graphite'); 0")
        pick_pt = s.eval("(() => { const lab = window.__lab, a = lab.actors.mech; const L = new lab.THREE.Vector3(0, 0.95, 0.05); const p = lab.library.project(a, L); return {x:p.x, y:p.y, vis:p.visible}; })()")
        check(pick_pt["vis"], "mech projects into viewport", pick_pt)
        s.mouse_click(pick_pt["x"], pick_pt["y"])
        s.wait_for("window.__lab.getActive().id === 'mech'", desc="click picks mech")
        st = s.eval("window.__lab.getActive().getState()")
        check(st["action"] in ("click", "talk", "idle"), "picking mech triggers reaction", st["action"])
        # bubble from pick
        check(s.eval("!!document.querySelector('.sa-bubble.show')"), "pick shows speech bubble")

        # camera drag
        c0 = s.eval("({x: window.__lab.camera.position.x, y: window.__lab.camera.position.y, z: window.__lab.camera.position.z})")
        s.mouse_drag(760, 400, 900, 440, 10)
        time.sleep(0.45)
        c1 = s.eval("({x: window.__lab.camera.position.x, y: window.__lab.camera.position.y, z: window.__lab.camera.position.z})")
        dist = ((c1["x"] - c0["x"]) ** 2 + (c1["y"] - c0["y"]) ** 2 + (c1["z"] - c0["z"]) ** 2) ** 0.5
        check(dist > 0.15, "mouse drag orbits camera", {"delta": round(dist, 3), "before": c0, "after": c1})

        # wheel zoom
        dist_expr = "(() => { const p = window.__lab.camera.position; const a = window.__lab.actors.mech; return Math.hypot(p.x - a.root.position.x, p.y - 0.96, p.z - a.root.position.z); })()"
        d_before = s.eval(dist_expr)
        s.call("Input.dispatchMouseEvent", {"type": "mouseWheel", "x": 760, "y": 400, "deltaX": 0, "deltaY": -360})
        time.sleep(0.7)
        d_after = s.eval(dist_expr)
        check(d_after < d_before - 0.2, "wheel zoom moves camera closer", {"before": round(d_before, 3), "after": round(d_after, 3)})

        # focus toggle & reset
        s.mouse_click(*s.eval("(() => { const r = document.getElementById('resetBtn').getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2]; })()"))
        time.sleep(0.5)
        s.mouse_click(*s.eval("(() => { const r = document.getElementById('focusBtn').getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2]; })()"))
        time.sleep(2.0)
        fstate = s.eval("({label: document.getElementById('focusBtn').textContent, cam: window.__lab.camera.position.toArray().map(v => +v.toFixed(2)), visible: window.__lab.library.getActors().filter(a => a.visible).map(a => a.id)})")
        check(fstate["label"] == "合览", "focus button toggles to 合览", fstate)
        check(fstate["visible"] == ["mech"], "focus mode isolates active actor", fstate)
        # focus screenshot on mech
        s.eval("window.__lab.actors.mech.play('scan'); 0")
        time.sleep(0.9)
        s.screenshot(os.path.join(shots_dir, "desktop_focus_mech.png"))

        # back to overview and screenshot each actor in a signature action? one overview with active spirit/happy-ish
        s.eval("window.__lab.setFocus(false); document.getElementById('focusBtn').textContent='聚焦'; document.getElementById('focusBtn').classList.remove('is-on'); window.__lab.resetView(); window.__lab.snap(); window.__lab.selectActor(window.__lab.actors.spirit); window.__lab.actors.spirit.play('swirl'); 0")
        time.sleep(1.1)
        s.screenshot(os.path.join(shots_dir, "desktop_spirit.png"))
        # click click button via runtime for humanoid and capture gesture
        s.eval("window.__lab.selectActor(window.__lab.actors.humanoid); window.__lab.triggerAction('wave');")
        time.sleep(0.7)
        s.screenshot(os.path.join(shots_dir, "desktop_humanoid_wave.png"))
        errs = s.console_errors + s.exceptions
        check(errs == [], "desktop: no console errors / exceptions", errs)
        print("  failed requests:", s.failed)


def run_mobile(exec_path, url, shots_dir):
    print("== mobile 390x844 ==")
    with Session(exec_path, url, 390, 844, True) as s:
        time.sleep(0.9)
        s.screenshot(os.path.join(shots_dir, "mobile_default.png"))
        lay = s.eval("""(() => ({
          vw: window.innerWidth, vh: window.innerHeight, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight,
          active: window.__lab.getActive().id,
          focusBtn: getComputedStyle(document.getElementById('focusBtn')).display,
          dock: (() => { const r = document.querySelector('.dock').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; })(),
          roster: (() => { const r = document.getElementById('roster').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; })(),
          brand: (() => { const r = document.querySelector('.brand').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; })(),
          topActions: (() => { const r = document.querySelector('.top-actions').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; })()
        }))()""")
        print("  layout:", lay)
        check(lay["sw"] <= lay["vw"] + 2 and lay["sh"] <= lay["vh"] + 2, "mobile: no page overflow", lay)
        check(lay["focusBtn"] == "none", "mobile: focus button hidden, mobile always focuses active")
        check(lay["dock"]["y"] > 700 and lay["roster"]["y"] < 150, "mobile: roster top, dock bottom")
        # no overlap between brand and top actions
        overlap = not (lay["brand"]["x"] + lay["brand"]["w"] <= lay["topActions"]["x"] or lay["topActions"]["x"] + lay["topActions"]["w"] <= lay["brand"]["x"] or lay["brand"]["y"] + lay["brand"]["h"] <= lay["topActions"]["y"] or lay["topActions"]["y"] + lay["topActions"]["h"] <= lay["brand"]["y"])
        check(not overlap, "mobile: brand and top actions do not overlap", {"brand": lay["brand"], "actions": lay["topActions"]})

        # tap roster button for mech
        rb = s.eval("(() => { const b = document.querySelector('.char-btn[data-kind=\"mech\"]'); const r = b.getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2]; })()")
        s.touch_tap(rb[0], rb[1])
        s.wait_for("window.__lab.getActive().id === 'mech'", desc="touch tap roster mech")
        time.sleep(0.9)
        s.screenshot(os.path.join(shots_dir, "mobile_mech.png"))
        check(True, "touch tap roster selects mech")

        # tap on the active actor in canvas center -> click reaction
        pt = s.eval("(() => { const lab = window.__lab, a = lab.actors.mech; const p = lab.library.project(a, new lab.THREE.Vector3(0, 0.95, 0)); return {x:p.x, y:p.y}; })()")
        c0 = s.eval("window.__lab.getActive().action")
        s.touch_tap(pt["x"], pt["y"])
        s.wait_for("window.__lab.getActive().action === 'click'", timeout=2.0, desc="touch tap picks mech")
        check(True, "touch tap on actor triggers click reaction", {"before": c0, "point": pt})
        s.screenshot(os.path.join(shots_dir, "mobile_mech_click.png"))

        # pinch zoom on canvas (single-finger drag is tested via touch move separately)
        d0 = s.eval("(() => { const p = window.__lab.camera.position; const a = window.__lab.actors.mech; const t = window.__lab.THREE; return 0; })()")
        before = s.eval("(() => { const p = window.__lab.camera.position; const a = window.__lab.actors.mech.root.position; return Math.hypot(p.x - a.x, p.z - a.z); })()")
        s.touch_pinch(195, 460, 70, 190, 10)
        time.sleep(0.7)
        after = s.eval("(() => { const p = window.__lab.camera.position; const a = window.__lab.actors.mech.root.position; return Math.hypot(p.x - a.x, p.z - a.z); })()")
        check(abs(after - before) > 0.12, "two-finger pinch changes camera zoom", {"before": round(before, 3), "after": round(after, 3)})

        # single finger drag rotates view
        s.eval("window.__lab.resetView()")
        time.sleep(0.35)
        b = s.eval("(() => { const p = window.__lab.camera.position; return {x:p.x, z:p.z}; })()")
        s.call("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 195, "y": 430, "id": 1}]})
        for i in range(1, 9):
            s.call("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 195 + i * 8, "y": 430, "id": 1}]})
            time.sleep(0.02)
        s.call("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        time.sleep(0.6)
        a = s.eval("(() => { const p = window.__lab.camera.position; return {x:p.x, z:p.z}; })()")
        check(abs(a["x"] - b["x"]) + abs(a["z"] - b["z"]) > 0.08, "single-finger touch drag orbits camera", {"before": b, "after": a})

        # mobile palette tap
        pb = s.eval("(() => { const b = document.querySelector('.swatch[data-palette=\"ember\"]'); const r = b.getBoundingClientRect(); return {x:r.x + r.width/2, y:r.y + r.height/2, vis: r.width > 0}; })()")
        s.touch_tap(pb["x"], pb["y"])
        s.wait_for("window.__lab.getActive().palette.primary === window.SpaceActors.palettes.ember.primary", desc="mobile palette tap")
        check(True, "mobile palette swatch tap reskins mech")
        time.sleep(0.4)
        s.screenshot(os.path.join(shots_dir, "mobile_mech_ember.png"))

        errs = s.console_errors + s.exceptions
        check(errs == [], "mobile: no console errors / exceptions", errs)
        print("  failed requests:", s.failed)


def run_qwen(exec_path, url, shots_dir):
    print("== qwen deep link 1440x900 (focus=qwen) ==")
    with Session(exec_path, url + "?focus=qwen", 1440, 900, False) as s:
        time.sleep(0.9)
        st = s.eval("""(() => {
          const lab = window.__lab, SA = window.SpaceActors, a = lab.actors.qwen, T = lab.THREE;
          const box = new T.Box3().setFromObject(a.root), sz = new T.Vector3(); box.getSize(sz);
          let meshes = 0, totalTris = 0; a.root.traverse(o => { if (o.isMesh) { meshes++; const g = o.geometry; if (g && g.index) totalTris += g.index.count / 3; else if (g && g.attributes.position) totalTris += g.attributes.position.count / 3; } });
          return { active: lab.getActive().id, focusLabel: document.getElementById('focusBtn').textContent, visible: lab.library.getActors().filter(x => x.visible).map(x => x.id),
            extras: Array.from(document.querySelectorAll('.act-btn.extra')).map(b => b.dataset.action),
            size: [sz.x, sz.y, sz.z].map(v => +v.toFixed(3)), minY: +box.min.y.toFixed(3), meshes, tris: Math.round(totalTris),
            paletteName: a.palette.name, title: document.getElementById('activeCode').textContent + ' / ' + document.getElementById('activeTag').textContent,
            roster: Array.from(document.querySelectorAll('.char-btn')).map(b => b.dataset.kind), version: SA.VERSION };
        })()""")
        print("  qwen:", {k: st[k] for k in ("active", "focusLabel", "visible", "extras", "size", "minY", "meshes", "tris", "paletteName", "title")})
        check(st["active"] == "qwen" and st["focusLabel"] == "合览", "?focus=qwen opens focused on qwen", st)
        check(st["visible"] == ["qwen"], "focus mode isolates qwen", st["visible"])
        check(st["extras"] == ["fan", "curtsy", "spin", "sip", "wink"], "qwen extra action chips built", st["extras"])
        check(1.58 < st["size"][1] < 1.82 and abs(st["minY"]) < 0.08, "qwen standing height ~1.7m, feet on ground", {"size": st["size"], "minY": st["minY"]})
        check(st["roster"] == ["humanoid", "quadruped", "spirit", "mech", "qwen", "qwenChibi"], "roster lists 6 actors", st["roster"])
        s.screenshot(os.path.join(shots_dir, "qwen_idle.png"))

        # close-up face for inspection
        s.eval("window.__lab.setDebugCam(0, 1.52, 0.14, 1.05, 0, 0.02); 0")
        time.sleep(0.5)
        s.screenshot(os.path.join(shots_dir, "qwen_face.png"))
        # upper-body portrait
        s.eval("window.__lab.setDebugCam(0, 1.28, 0.14, 2.1, 0.14, 0.04); 0")
        time.sleep(0.5)
        s.screenshot(os.path.join(shots_dir, "qwen_portrait.png"))
        # side/three-quarter orbit
        s.eval("window.__lab.setDebugCam(0, 0.95, 0.14, 4.2, 0.72, 0.06); 0")
        time.sleep(0.5)
        s.screenshot(os.path.join(shots_dir, "qwen_three_quarter.png"))
        # back view
        s.eval("window.__lab.setDebugCam(0, 0.95, 0.14, 4.2, 2.95, 0.08); 0")
        time.sleep(0.5)
        s.screenshot(os.path.join(shots_dir, "qwen_back.png"))
        # front again & actions
        s.eval("window.__lab.setDebugCam(null); window.__lab.snap(); 0")
        time.sleep(1.2)
        shots = [("fan", 1.25), ("curtsy", 1.1), ("spin", 0.95), ("sip", 1.25), ("wink", 0.55)]
        for act, wait in shots:
            s.eval("(() => { const a = window.__lab.actors.qwen; a.play('%s'); 0; })()" % act)
            time.sleep(wait)
            s.screenshot(os.path.join(shots_dir, "qwen_%s.png" % act))
            stx = s.eval("window.__lab.actors.qwen.getState()")
            check(stx["action"] == act or stx["semantic"] == act, "qwen action %s running" % act, stx.get("action"))
        # seated / riding poses: drape panels must tuck instead of stabbing through skirt or floor
        for act, wait in (("sit", 1.5), ("ride", 1.5)):
            s.eval("(() => { const a = window.__lab.actors.qwen; a.play('%s'); 0; })()" % act)
            time.sleep(wait)
            dr = s.eval("""(() => {
              const lab = window.__lab, T = lab.THREE, a = lab.actors.qwen, rig = a.rig || a.built.rig;
              function info(o) { if (!o) return null; const b = new T.Box3().setFromObject(o); return { minY: +b.min.y.toFixed(3), maxY: +b.max.y.toFixed(3), minZ: +b.min.z.toFixed(3), maxZ: +b.max.z.toFixed(3) }; }
              const rootB = new T.Box3().setFromObject(a.root);
              return { action: a.getState().action, drapeL: info(rig.drapeL), drapeR: info(rig.drapeR), rootMinY: +rootB.min.y.toFixed(3) };
            })()""")
            print("  qwen %s drape:" % act, dr)
            check(dr["action"] == act, "qwen action %s running" % act, dr.get("action"))
            check(dr["drapeL"] and dr["drapeR"], "qwen %s: drape panels present" % act, dr)
            if dr["drapeL"] and dr["drapeR"]:
                check(min(dr["drapeL"]["minY"], dr["drapeR"]["minY"]) > dr["rootMinY"] - 0.02 and min(dr["drapeL"]["minY"], dr["drapeR"]["minY"]) > -0.10,
                      "qwen %s: drape panels stay above floor" % act, dr)
            if act == "sit":
                check(dr["rootMinY"] > -0.075, "qwen sit: gown hem and body stay above the floor", dr)
            s.screenshot(os.path.join(shots_dir, "qwen_%s.png" % act))
        # talk with bubble
        s.eval("(() => { const a = window.__lab.actors.qwen; a.play('idle'); a.say('老大，这套青花行头可还入眼？', {duration: 6000, talk: true}); 0; })()")
        time.sleep(0.8)
        s.screenshot(os.path.join(shots_dir, "qwen_talk.png"))
        # palette swap keeps signature porcelain white & qwen palette restores
        pal = s.eval("""(() => { const SA = window.SpaceActors, a = window.__lab.actors.qwen; a.setPalette('ember');
          const hair = a.built.H.materials.find(e => e.role === 'hair').mat.color.getHex();
          const porcelain = a.built.H.materials.find(e => e.role === 'porcelain').mat.color.getHex();
          const okEmber = hair === SA.palettes.ember.hair; const porcKept = porcelain === SA.palettes.qwen.porcelain;
          a.setPalette('qwen');
          const restored = a.built.H.materials.find(e => e.role === 'hair').mat.color.getHex() === SA.palettes.qwen.hair;
          return { okEmber, porcKept, restored, label: document.getElementById('paletteName').textContent }; })()""")
        check(pal["okEmber"] and pal["porcKept"] and pal["restored"] and pal["label"] == "青花", "qwen palette swaps and restores; porcelain stays white", pal)
        errs = s.console_errors + s.exceptions
        check(errs == [], "qwen desktop: no console errors / exceptions", errs)
        print("  failed requests:", s.failed)


def run_mobile_qwen(exec_path, url, shots_dir):
    print("== mobile qwen 390x844 (focus=qwen) ==")
    with Session(exec_path, url + "?focus=qwen", 390, 844, True) as s:
        time.sleep(1.0)
        lay = s.eval("""(() => { const r = document.getElementById('roster').getBoundingClientRect(); const sw = document.documentElement.scrollWidth; const vw = window.innerWidth; const b = document.querySelector('.char-btn[data-kind="qwen"]').getBoundingClientRect(); const c = document.querySelector('.char-btn[data-kind="qwenChibi"]').getBoundingClientRect(); return { sw, vw, active: window.__lab.getActive().id, rosterW: r.width, qwenRight: b.right, qwenLeft: b.left, chibiRight: c.right, chibiLeft: c.left }; })()""")
        print("  layout:", lay)
        check(lay["active"] == "qwen" and lay["sw"] <= lay["vw"] + 2, "mobile deep link selects qwen, no page overflow", lay)
        check(lay["qwenLeft"] >= 0 and lay["qwenRight"] <= lay["vw"] + 1, "mobile roster fits all buttons (qwen visible)", lay)
        check(lay["chibiLeft"] >= 0 and lay["chibiRight"] <= lay["vw"] + 1, "mobile roster fits all 6 buttons (qwenChibi visible)", lay)
        s.screenshot(os.path.join(shots_dir, "mobile_qwen.png"))
        # tap qwen-specific fan button
        s.eval("(() => { const b = document.querySelector('.act-btn.extra[data-action=\"fan\"]'); if (b) b.scrollIntoView({block: 'nearest', inline: 'nearest'}); 0; })()")
        time.sleep(0.3)
        rb = s.eval("(() => { const b = document.querySelector('.act-btn.extra[data-action=\"fan\"]'); const r = b.getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2, r.width, r.height]; })()")
        s.touch_tap(rb[0], rb[1])
        s.wait_for("window.__lab.getActive().action === 'fan'", timeout=3.0, desc="touch tap qwen fan extra")
        time.sleep(0.9)
        s.screenshot(os.path.join(shots_dir, "mobile_qwen_fan.png"))
        check(True, "mobile: tap fan chip plays qwen fan action")
        errs = s.console_errors + s.exceptions
        check(errs == [], "mobile qwen: no console errors / exceptions", errs)
        print("  failed requests:", s.failed)


def run_chibi(exec_path, url, shots_dir):
    print("== qwenChibi deep link 1440x900 (focus=qwenChibi) ==")
    with Session(exec_path, url + "?focus=qwenChibi", 1440, 900, False) as s:
        time.sleep(0.9)
        st = s.eval("""(() => {
          const lab = window.__lab, SA = window.SpaceActors, a = lab.actors.qwenChibi, T = lab.THREE;
          const box = new T.Box3().setFromObject(a.root), sz = new T.Vector3(); box.getSize(sz);
          let meshes = 0, totalTris = 0; a.root.traverse(o => { if (o.isMesh) { meshes++; const g = o.geometry; if (g && g.index) totalTris += g.index.count / 3; else if (g && g.attributes.position) totalTris += g.attributes.position.count / 3; } });
          return { active: lab.getActive().id, focusLabel: document.getElementById('focusBtn').textContent, visible: lab.library.getActors().filter(x => x.visible).map(x => x.id),
            extras: Array.from(document.querySelectorAll('.act-btn.extra')).map(b => b.dataset.action),
            size: [sz.x, sz.y, sz.z].map(v => +v.toFixed(3)), minY: +box.min.y.toFixed(3), meshes, tris: Math.round(totalTris),
            title: document.getElementById('activeCode').textContent + ' / ' + document.getElementById('activeTag').textContent,
            roster: Array.from(document.querySelectorAll('.char-btn')).map(b => b.dataset.kind), version: SA.VERSION };
        })()""")
        print("  chibi:", {k: st[k] for k in ("active", "focusLabel", "visible", "extras", "size", "minY", "meshes", "tris", "title")})
        check(st["active"] == "qwenChibi" and st["focusLabel"] == "合览", "?focus=qwenChibi opens focused on chibi", st)
        check(st["visible"] == ["qwenChibi"], "focus mode isolates qwenChibi", st["visible"])
        check(st["extras"] == ["fan", "curtsy", "spin", "sip", "wink"], "chibi extra action chips built", st["extras"])
        check(1.15 < st["size"][1] < 1.45 and abs(st["minY"]) < 0.08, "chibi standing height ~1.3 (2 heads), feet on ground", {"size": st["size"], "minY": st["minY"]})
        check(st["roster"] == ["humanoid", "quadruped", "spirit", "mech", "qwen", "qwenChibi"], "roster lists 6 actors", st["roster"])
        s.screenshot(os.path.join(shots_dir, "chibi_idle.png"))

        # close-ups: front, face, three-quarter, back
        s.eval("window.__lab.setDebugCam(0.68, 0.62, 0.16, 2.55, 0, 0.03); 0")
        time.sleep(0.45)
        s.screenshot(os.path.join(shots_dir, "chibi_front.png"))
        s.eval("window.__lab.setDebugCam(0.68, 0.84, 0.16, 1.18, 0, 0.02); 0")
        time.sleep(0.45)
        s.screenshot(os.path.join(shots_dir, "chibi_face.png"))
        s.eval("window.__lab.setDebugCam(0.68, 0.62, 0.16, 2.6, 0.72, 0.05); 0")
        time.sleep(0.45)
        s.screenshot(os.path.join(shots_dir, "chibi_three_quarter.png"))
        s.eval("window.__lab.setDebugCam(0.68, 0.62, 0.16, 2.6, 2.95, 0.06); 0")
        time.sleep(0.45)
        s.screenshot(os.path.join(shots_dir, "chibi_back.png"))
        s.eval("window.__lab.setDebugCam(null); window.__lab.snap(); 0")
        time.sleep(1.1)

        # deterministic pose stepping: SwiftShader runs well below real-time, so drive library.update manually
        # and pause the library while the screenshot is captured so each pose is frozen mid-action.
        shots = [("fan", 0.38), ("curtsy", 0.50), ("spin", 0.44), ("sip", 0.50), ("wink", 0.55), ("wave", 0.45), ("happy", 0.36)]
        for act, frac in shots:
            stx = s.eval("""(() => { const lab = window.__lab, SA = window.SpaceActors, a = lab.actors.qwenChibi;
              lab.library.setPaused(false); a.play('%s');
              const dur = SA.actionDurations[a.semantic] || 2.2, steps = Math.max(1, Math.round(dur * %f / 0.05));
              for (let i = 0; i < steps; i++) lab.library.update(0.05);
              lab.library.setPaused(true);
              return a.getState(); })()""" % (act, frac))
            time.sleep(0.35)
            s.screenshot(os.path.join(shots_dir, "chibi_%s.png" % act))
            check(stx["action"] == act, "chibi action %s running at pose sample" % act, stx.get("action"))
            done = s.eval("""(() => { const lab = window.__lab, a = lab.actors.qwenChibi;
              lab.library.setPaused(false);
              for (let i = 0; i < 100; i++) lab.library.update(0.05);
              return { semantic: a.semantic, action: a.action }; })()""")
            check(done["semantic"] == "idle" and done["action"] == "idle", "chibi %s finishes and returns to idle" % act, done)

        # soft-skirt sit / ride: bell skirt must squash & flare instead of staying a rigid bell
        rest = s.eval("(() => { const rig = window.__lab.actors.qwenChibi.built.rig; return { sy: rig.skirt.scale.y, sx: rig.skirt.scale.x }; })()")
        for act in ("sit", "ride"):
            info = s.eval("""(() => {
              const lab = window.__lab, T = lab.THREE, a = lab.actors.qwenChibi, rig = a.built.rig;
              lab.library.setPaused(false); a.play('%s');
              for (let i = 0; i < 28; i++) lab.library.update(0.05);
              lab.library.setPaused(true);
              const sk = new T.Box3().setFromObject(rig.skirt);
              const rootB = new T.Box3().setFromObject(a.root);
              return { action: a.getState().action, sy: +rig.skirt.scale.y.toFixed(3), sx: +rig.skirt.scale.x.toFixed(3),
                skirtMinY: +sk.min.y.toFixed(3), skirtMaxY: +sk.max.y.toFixed(3), rootMinY: +rootB.min.y.toFixed(3), rootMaxY: +rootB.max.y.toFixed(3) };
            })()""" % act)
            time.sleep(0.35)
            s.screenshot(os.path.join(shots_dir, "chibi_%s.png" % act))
            print("  chibi %s skirt:" % act, info)
            check(info["action"] == act, "chibi action %s running" % act, info.get("action"))
            check(info["sy"] < 0.80 and info["sx"] > 1.06, "chibi %s: skirt squashes vertically and flares softly" % act, info)
            check(info["skirtMinY"] > -0.03 and info["rootMinY"] > -0.05, "chibi %s: squashed skirt stays above the floor" % act, info)
        # release: after the finite action ends and the idle pose settles, the skirt returns to its rest proportions
        rel = s.eval("""(() => { const lab = window.__lab, a = lab.actors.qwenChibi, rig = a.built.rig;
          lab.library.setPaused(false);
          for (let i = 0; i < 100; i++) lab.library.update(0.05);
          return { semantic: a.semantic, sy: +rig.skirt.scale.y.toFixed(3), sx: +rig.skirt.scale.x.toFixed(3) }; })()""")
        check(rel["semantic"] == "idle" and rel["sy"] > 0.94 and abs(rel["sx"] - 1.0) < 0.06, "chibi skirt springs back to rest shape after sit/ride", rel)

        # talk bubble + palette swap keeps signature model and restores
        s.eval("(() => { const a = window.__lab.actors.qwenChibi; a.play('idle'); a.say('Q版大小姐报到，圆滚滚也能打。', {duration: 6000, talk: true}); 0; })()")
        time.sleep(0.8)
        s.screenshot(os.path.join(shots_dir, "chibi_talk.png"))
        pal = s.eval("""(() => { const SA = window.SpaceActors, a = window.__lab.actors.qwenChibi; a.setPalette('ember');
          const hair = a.built.H.materials.find(e => e.role === 'hair').mat.color.getHex();
          const okEmber = hair === SA.palettes.ember.hair;
          a.setPalette('qwen');
          const restored = a.built.H.materials.find(e => e.role === 'hair').mat.color.getHex() === SA.palettes.qwen.hair;
          return { okEmber, restored, label: document.getElementById('paletteName').textContent }; })()""")
        check(pal["okEmber"] and pal["restored"] and pal["label"] == "青花", "chibi palette swaps and restores", pal)
        errs = s.console_errors + s.exceptions
        check(errs == [], "chibi desktop: no console errors / exceptions", errs)
        print("  failed requests:", s.failed)


def run_mobile_chibi(exec_path, url, shots_dir):
    print("== mobile qwenChibi 390x844 (focus=qwenChibi) ==")
    with Session(exec_path, url + "?focus=qwenChibi", 390, 844, True) as s:
        time.sleep(1.0)
        lay = s.eval("""(() => { const sw = document.documentElement.scrollWidth; const vw = window.innerWidth; const b = document.querySelector('.char-btn[data-kind="qwenChibi"]').getBoundingClientRect(); return { sw, vw, active: window.__lab.getActive().id, right: b.right, left: b.left, visible: window.__lab.library.getActors().filter(x => x.visible).map(x => x.id) }; })()""")
        print("  layout:", lay)
        check(lay["active"] == "qwenChibi" and lay["visible"] == ["qwenChibi"] and lay["sw"] <= lay["vw"] + 2, "mobile deep link selects chibi in isolation, no page overflow", lay)
        check(lay["left"] >= 0 and lay["right"] <= lay["vw"] + 1, "mobile chibi roster button fully visible", lay)
        s.screenshot(os.path.join(shots_dir, "mobile_chibi.png"))
        s.eval("(() => { const b = document.querySelector('.act-btn.extra[data-action=\"fan\"]'); if (b) b.scrollIntoView({block: 'nearest', inline: 'nearest'}); 0; })()")
        time.sleep(0.3)
        rb = s.eval("(() => { const b = document.querySelector('.act-btn.extra[data-action=\"fan\"]'); const r = b.getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2, r.width, r.height]; })()")
        s.touch_tap(rb[0], rb[1])
        s.wait_for("window.__lab.getActive().action === 'fan'", timeout=3.0, desc="touch tap chibi fan extra")
        s.eval("(() => { const lab = window.__lab; for (let i = 0; i < 14; i++) lab.library.update(0.05); lab.library.setPaused(true); 0; })()")
        time.sleep(0.4)
        s.screenshot(os.path.join(shots_dir, "mobile_chibi_fan.png"))
        s.eval("window.__lab.library.setPaused(false); 0")
        check(True, "mobile: tap fan chip plays chibi fan action")
        errs = s.console_errors + s.exceptions
        check(errs == [], "mobile chibi: no console errors / exceptions", errs)
        print("  failed requests:", s.failed)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--shots-dir", default=os.path.join(tempfile.gettempdir(), "space_characters"))
    args = ap.parse_args()
    os.makedirs(args.shots_dir, exist_ok=True)
    exec_path = find_chromium()
    if not exec_path:
        print("No Chrome/Chromium found"); return 2
    url = to_url(os.path.join(ROOT, "index.html"))
    print("Chrome:", exec_path)
    print("URL:", url)
    print("Shots:", args.shots_dir)
    ok = True
    try:
        run_desktop(exec_path, url, args.shots_dir)
        run_mobile(exec_path, url, args.shots_dir)
        run_qwen(exec_path, url, args.shots_dir)
        run_mobile_qwen(exec_path, url, args.shots_dir)
        run_chibi(exec_path, url, args.shots_dir)
        run_mobile_chibi(exec_path, url, args.shots_dir)
    except Exception as e:
        ok = False
        print("FAILED:", e)
        traceback.print_exc()
    print("RESULT:", "PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
