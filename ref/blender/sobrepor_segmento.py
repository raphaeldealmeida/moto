#!/usr/bin/env python3
"""Desenha o contorno de um segmento (mm, X direita, Y cima) sobre a foto alinhada (5 px/mm, centro em 400,400).

Uso: python3 ref/blender/sobrepor_segmento.py <foto_alinhada.png> <saida.png> [recorte XxY+X0+Y0] < segmento.json
O JSON de entrada: {"contorno": [[X,Y],...], "furo": [X,Y]}. Serve para ajustar os vértices à mão, olhando a foto.
"""
import json
import subprocess
import sys

foto, saida = sys.argv[1:3]
recorte = sys.argv[3] if len(sys.argv) > 3 else "800x800+0+0"
d = json.load(sys.stdin)
px = lambda p: (400 + p[0] * 5, 400 - p[1] * 5)
pts = " ".join(f"{x:.1f},{y:.1f}" for x, y in map(px, d["contorno"]))
fx, fy = px(d["furo"])
cmd = ["convert", foto, "-fill", "none", "-stroke", "red", "-strokewidth", "2", "-draw", f"polygon {pts}",
       "-stroke", "yellow", "-draw", f"circle {fx:.1f},{fy:.1f} {fx + 15:.1f},{fy:.1f}"]
for p in map(px, d["contorno"]):
    cmd += ["-stroke", "red", "-fill", "red", "-draw", f"circle {p[0]:.1f},{p[1]:.1f} {p[0] + 2.5:.1f},{p[1]:.1f}"]
cmd += ["-crop", recorte, "+repage", "-resize", "200%", saida]
subprocess.run(cmd, check=True)
