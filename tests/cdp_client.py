# -*- coding: utf-8 -*-
"""Minimal zero-dependency Chrome DevTools Protocol client used by cdp_demo.py.

Only Python standard library is required. Locate a Chromium-family browser via
CHROME_PATH or common install locations (including Playwright's cache).
"""
import base64
import glob
import json
import os
import platform
import shutil
import socket
import struct
import subprocess
import time
import urllib.request
from pathlib import Path
from urllib.parse import urlparse


def to_url(path):
    return Path(path).expanduser().resolve().as_uri()


def find_chromium():
    env = os.environ.get("CHROME_PATH")
    if env and os.path.exists(env):
        return env
    candidates = []
    system = platform.system()
    if system == "Windows":
        for pf in (os.environ.get("PROGRAMFILES", r"C:\Program Files"), os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)"), os.environ.get("LOCALAPPDATA", "")):
            if not pf:
                continue
            candidates += [
                os.path.join(pf, r"Google\Chrome\Application\chrome.exe"),
                os.path.join(pf, r"Microsoft\Edge\Application\msedge.exe"),
                os.path.join(pf, r"Chromium\Application\chrome.exe"),
            ]
        for pat in ("ms-playwright/chromium_headless_shell-*/chrome-headless-shell-win64/chrome-headless-shell.exe",
                    "ms-playwright/chromium-*/chrome-win*/chrome.exe",
                    "ms-playwright/chromium-*/chrome-win*/headless_shell.exe"):
            candidates += glob.glob(os.path.join(os.environ.get("LOCALAPPDATA", ""), pat))
    elif system == "Darwin":
        candidates += [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
        ]
        candidates += glob.glob(os.path.expanduser("~/Library/Caches/ms-playwright/chromium-*/chrome-mac*/Chromium.app/Contents/MacOS/Chromium"))
        candidates += glob.glob(os.path.expanduser("~/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac*/chrome-headless-shell"))
    else:
        for name in ("chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "microsoft-edge", "msedge"):
            w = shutil.which(name)
            if w:
                candidates.append(w)
        for base in (os.path.expanduser("~/.cache/ms-playwright"), "/opt/vm/preinstall/ms-playwright"):
            candidates += glob.glob(os.path.join(base, "chromium_headless_shell-*/chrome-headless-shell-*/chrome-headless-shell"))
            candidates += glob.glob(os.path.join(base, "chromium-*/chrome-linux*/chrome"))
    for c in candidates:
        if c and os.path.exists(c):
            return c
    return None


def pick_free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def wait_target(port, timeout=12.0):
    t0 = time.monotonic()
    last = None
    while time.monotonic() - t0 < timeout:
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/json", timeout=1) as r:
                data = json.loads(r.read().decode("utf-8"))
            for t in data:
                if t.get("type") == "page" and t.get("webSocketDebuggerUrl"):
                    return t["webSocketDebuggerUrl"]
            last = "no page target"
        except Exception as e:
            last = str(e)
        time.sleep(0.15)
    raise RuntimeError(f"Timed out waiting for Chrome DevTools endpoint: {last}")


class WS:
    """Tiny WebSocket client: enough for local CDP JSON RPC (text frames)."""

    def __init__(self, url):
        self.url = url
        self._id = 0
        self._buf = b""
        self.events = []

    def __enter__(self):
        u = urlparse(self.url)
        host, port = u.hostname, u.port or 80
        self.sock = socket.create_connection((host, port), timeout=15)
        key = base64.b64encode(os.urandom(16)).decode()
        req = (
            f"GET {u.path or '/'} HTTP/1.1\r\nHost: {host}:{port}\r\nUpgrade: websocket\r\n"
            f"Connection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode())
        resp = b""
        while b"\r\n\r\n" not in resp:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise RuntimeError("WebSocket handshake disconnected")
            resp += chunk
        self._buf = resp[resp.index(b"\r\n\r\n") + 4:]
        return self

    def __exit__(self, *a):
        try:
            self.sock.close()
        except Exception:
            pass

    def _send_frame(self, payload, opcode=0x1):
        header = bytearray([0x80 | opcode])
        n = len(payload)
        if n < 126:
            header.append(0x80 | n)
        elif n < 65536:
            header.append(0x80 | 126)
            header += struct.pack(">H", n)
        else:
            header.append(0x80 | 127)
            header += struct.pack(">Q", n)
        mask = os.urandom(4)
        header += mask
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
        self.sock.sendall(bytes(header) + masked)

    def _ensure(self, n, deadline):
        while len(self._buf) < n:
            rem = deadline - time.monotonic()
            if rem <= 0:
                raise socket.timeout("CDP read timeout")
            self.sock.settimeout(rem)
            chunk = self.sock.recv(max(4096, n - len(self._buf)))
            if not chunk:
                raise RuntimeError("CDP socket disconnected")
            self._buf += chunk

    def _recv_frame(self, deadline):
        self._ensure(2, deadline)
        b0, b1 = self._buf[0], self._buf[1]
        fin = b0 & 0x80
        opcode = b0 & 0x0F
        masked = b1 & 0x80
        n = b1 & 0x7F
        hlen = 2
        if n == 126:
            self._ensure(4, deadline)
            n = struct.unpack(">H", self._buf[2:4])[0]
            hlen = 4
        elif n == 127:
            self._ensure(10, deadline)
            n = struct.unpack(">Q", self._buf[2:10])[0]
            hlen = 10
        mask = b""
        if masked:
            self._ensure(hlen + 4, deadline)
            mask = self._buf[hlen:hlen + 4]
            hlen += 4
        self._ensure(hlen + n, deadline)
        payload = self._buf[hlen:hlen + n]
        self._buf = self._buf[hlen + n:]
        if masked and mask:
            payload = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
        return fin, opcode, payload

    def _recv_message(self, deadline):
        chunks = []
        while True:
            fin, opcode, payload = self._recv_frame(deadline)
            if opcode == 0x9:  # ping
                self._send_frame(payload, 0xA)
                continue
            if opcode == 0xA:
                continue
            if opcode == 0x8:
                raise RuntimeError("CDP websocket closed")
            if opcode in (0x1, 0x2, 0x0):
                chunks.append(payload)
                if fin:
                    return b"".join(chunks)

    def call(self, method, params=None, timeout=25.0):
        self._id += 1
        rid = self._id
        self._send_frame(json.dumps({"id": rid, "method": method, "params": params or {}}).encode("utf-8"))
        deadline = time.monotonic() + timeout
        while True:
            msg = self._recv_message(deadline)
            try:
                parsed = json.loads(msg.decode("utf-8"))
            except Exception:
                continue
            if parsed.get("id") == rid:
                if "error" in parsed:
                    raise RuntimeError(f"CDP {method}: {parsed['error']}")
                return parsed.get("result") or {}
            if "method" in parsed:
                self.events.append(parsed)

    def recv_event(self, timeout=0.2):
        if self.events:
            return self.events.pop(0)
        deadline = time.monotonic() + timeout
        try:
            parsed = json.loads(self._recv_message(deadline).decode("utf-8"))
            if "method" in parsed:
                return parsed
        except (socket.timeout, TimeoutError):
            return None
        except Exception:
            return None
        return None
