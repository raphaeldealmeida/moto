"""Alinha a foto de cima da borracha para traçar um segmento: centro, escala (mm) e giro.

Uso: blender -b --python ref/blender/alinha_foto.py -- <foto> <saida.json>
Calcula, pela máscara (fundo branco), o centro (centroide) e o raio externo (percentil 99,5 das distâncias) da peça e grava
em JSON; o ImageMagick usa isso para reamostrar a foto numa grade em milímetros (ver docs/lotes/conferencia-p36.6.md).
"""
import json
import sys

import bpy
import numpy as np

foto, saida = sys.argv[sys.argv.index("--") + 1:][:2]
fo = bpy.data.images.load(foto)
w, h = fo.size
cinza = np.array(fo.pixels[:]).reshape(h, w, 4)[::-1, :, :3].mean(axis=2)
fundo = np.median(np.concatenate([cinza[:5].ravel(), cinza[-5:].ravel(), cinza[:, :5].ravel(), cinza[:, -5:].ravel()]))
m = cinza < fundo - 0.12
ys, xs = np.nonzero(m)
cy, cx = ys.mean(), xs.mean()
R = float(np.percentile(np.hypot(ys - cy, xs - cx), 99.5))
json.dump({"largura": w, "altura": h, "cx": float(cx), "cy": float(cy), "raio_px": R}, open(saida, "w"))
print("OK", cx, cy, R)
