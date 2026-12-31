# -*- coding: utf-8 -*-
"""Concatenate src/*.js into the single distributable space-actors.js."""
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(ROOT, "src")
FILES = ["00_head.js", "10_helpers.js", "20_humanoid.js", "30_quadruped.js", "40_spirit.js", "50_mech.js", "55_qwen.js", "56b_qwen_chibi_face.js", "56_qwen_chibi.js", "60_runtime.js"]
OUT = os.path.join(ROOT, "space-actors.js")

header = """/*!
 * SpaceActors v1.3.1
 * Reusable procedural 3D character library for Three.js (r158).
 * Archetypes: humanoid / quadruped / spirit / mech / qwen / qwenChibi (fan tribute).
 * MIT License. Built by byfbaish.
 * Runtime usage: SpaceActors.createLibrary({ THREE, scene, camera, renderer, bubbleRoot })
 */
"""
parts = [header]
for name in FILES:
    path = os.path.join(SRC, name)
    with open(path, encoding="utf-8") as f:
        parts.append("\n/* ===== " + name + " ===== */\n")
        parts.append(f.read())
data = "\n".join(parts)
with open(OUT, "w", encoding="utf-8", newline="\n") as f:
    f.write(data)
print("built", OUT, len(data), "chars")
