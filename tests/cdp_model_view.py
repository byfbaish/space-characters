# -*- coding: utf-8 -*-
"""Screenshot / smoke test for blender.html (GLB external-model viewer).
Usage: python tests/cdp_model_view.py [--out shot.png] [--view three] [--width 1440 --height 960]
"""
import argparse, base64, http.server, json, os, shutil, socket, subprocess, sys, tempfile, threading, time
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, HERE)
from cdp_client import WS, find_chromium, pick_free_port, wait_target

FLAGS = ["--headless=new", "--force-device-scale-factor=1", "--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars",
         "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
         "--disable-background-networking", "--disable-component-update", "--no-first-run", "--no-default-browser-check",
         "--password-store=basic", "--use-mock-keychain"]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve(root):
    s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
    handler = lambda *a, **kw: Quiet(*a, directory=root, **kw)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, port

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(os.environ.get("TEMP", "."), "viewer_shot.png"))
    ap.add_argument("--view", default="three")
    ap.add_argument("--width", type=int, default=1440)
    ap.add_argument("--height", type=int, default=960)
    ap.add_argument("--page", default="blender.html")
    args = ap.parse_args()
    chrome = find_chromium()
    srv, port = serve(ROOT)
    dbg = pick_free_port()
    user_dir = tempfile.mkdtemp(prefix="qwen_view_")
    proc = subprocess.Popen([chrome, *FLAGS, "--window-size=%d,%d" % (args.width, args.height), "--remote-debugging-port=%d" % dbg, "--user-data-dir=" + user_dir, "about:blank"],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    errors, exceptions, failed = [], [], []
    try:
        ws = WS(wait_target(dbg, 15)); ws.__enter__()
        def call(m, p=None, t=25): return ws.call(m, p or {}, timeout=t)
        call("Page.enable"); call("Runtime.enable"); call("Log.enable"); call("Network.enable")
        call("Emulation.setDeviceMetricsOverride", {"width": args.width, "height": args.height, "screenWidth": args.width, "screenHeight": args.height, "deviceScaleFactor": 1, "mobile": False})
        call("Page.navigate", {"url": "http://127.0.0.1:%d/%s" % (port, args.page)})
        t0 = time.time(); ready = False
        while time.time() - t0 < 35:
            for ev in ws.events:
                m = ev.get("method"); p = ev.get("params") or {}
                if m == "Runtime.consoleAPICalled": print("CONSOLE-EARLY", p.get("type"), [a.get("value") or a.get("description") for a in p.get("args", [])])
                if m == "Runtime.exceptionThrown": print("EXC-EARLY", (p.get("exceptionDetails") or {}).get("exception", {}).get("description", "")[:400])
                if m == "Network.loadingFailed": print("NETFAIL-EARLY", p.get("errorText"), (p.get("requestId")))
                if m == "Network.requestWillBeSent": print("REQ", (p.get("request") or {}).get("url"))
                if m == "Network.responseReceived": print("RESP", (p.get("response") or {}).get("status"), (p.get("response") or {}).get("url"))
            ws.events.clear()
            r = call("Runtime.evaluate", {"expression": "JSON.stringify({r:!!window.__QWEN_READY__, e:window.__QWEN_ERROR__||null, sub:(document.getElementById('loadSub')||{}).textContent})", "returnByValue": True})
            try:
                val = json.loads(r["result"]["value"])
            except Exception:
                val = {}
            if val.get("r") or val.get("e"):
                print("STATE", val); ready = bool(val.get("r")); break
            time.sleep(0.4)
        # switch view via JS click
        call("Runtime.evaluate", {"expression": "document.querySelector('[data-view=\"%s\"]').click()" % args.view})
        time.sleep(2.5)
        r = call("Page.captureScreenshot", {"format": "png", "fromSurface": True})
        os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
        open(args.out, "wb").write(base64.b64decode(r.get("data", "")))
        print("SHOT", args.out, os.path.getsize(args.out), "ready=", ready)
        # dump console/exception events that arrived
        ws.events.clear()
        for _ in range(5):
            try:
                ev = ws.recv_event(timeout=0.1)
                if ev: ws.events.append(ev)
            except Exception: pass
        for ev in ws.events:
            m = ev.get("method"); p = ev.get("params") or {}
            if m == "Runtime.consoleAPICalled": print("CONSOLE", p.get("type"), [a.get("value") or a.get("description") for a in p.get("args", [])])
            if m == "Runtime.exceptionThrown": print("EXC", (p.get("exceptionDetails") or {}).get("exception", {}).get("description", "")[:400])
            if m == "Network.loadingFailed": print("NETFAIL", p.get("errorText"))
        ws.__exit__()
    finally:
        try: proc.terminate(); proc.wait(timeout=3)
        except Exception: proc.kill()
        shutil.rmtree(user_dir, ignore_errors=True)
        srv.shutdown()

if __name__ == "__main__":
    main()
