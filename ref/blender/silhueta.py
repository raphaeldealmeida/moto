"""Sobrepõe a silhueta de um desenho já renderizado (fundo branco) à de uma foto de fundo claro e mede o IoU.

Uso: blender -b --python ref/blender/silhueta.py -- <desenho.png> <foto.png> <saida.png> [giro máximo em graus]
Serve quando a peça tem a sua própria vista, e não a frente ou o lado de comparar_foto.py. Acerta centro, tamanho e giro; não espelha.
Cinza = os dois; vermelho = só na foto; azul = só no desenho.
"""
import math
import sys

import bpy
import numpy as np

a = sys.argv[sys.argv.index("--") + 1:]; giro = float(a[3]) if len(a) > 3 else 10
N = 300


def mascara(arq):
    im = bpy.data.images.load(arq); w, h = im.size
    c = np.array(im.pixels[:]).reshape(h, w, -1)[::-1, :, :3].min(axis=2); m = c < 0.86
    # tapa reflexos claros dentro da peça: fundo é só o claro ligado à borda
    f = np.zeros_like(m); f[0] = f[-1] = True; f[:, 0] = f[:, -1] = True; f &= ~m
    while True:
        g = f.copy(); g[1:] |= f[:-1]; g[:-1] |= f[1:]; g[:, 1:] |= f[:, :-1]; g[:, :-1] |= f[:, 1:]; g &= ~m
        if (g == f).all():
            return m, ~f
        f = g


FUROS = "furos" in a                                  # conta também os vazados de dentro
ms = [mascara(p)[0 if FUROS else 1] for p in a[:2]]


def quadro(m, ang, esc, dx, dy):
    ys, xs = np.nonzero(m); cy, cx = ys.mean(), xs.mean(); r = math.sqrt(m.sum())
    g = (np.arange(N) - N / 2) / N * 2.4 * r / esc; X, Y = np.meshgrid(g, g); c, s = math.cos(ang), math.sin(ang)
    x = (cx + c * X - s * Y + dx * r).round().astype(int); y = (cy + s * X + c * Y + dy * r).round().astype(int)
    ok = (x >= 0) & (y >= 0) & (x < m.shape[1]) & (y < m.shape[0]); o = np.zeros((N, N), bool); o[ok] = m[y[ok], x[ok]]; return o


foto = quadro(ms[1], 0, 1, 0, 0); iou = lambda p: (lambda d: (d & foto).sum() / (d | foto).sum())(quadro(ms[0], *p))
melhor = max(((math.radians(g), 1, 0, 0) for g in np.arange(-giro, giro + 0.1, 2)), key=iou)
passo = [math.radians(1), 0.02, 0.02, 0.02]
for _ in range(5):
    for _ in range(4):
        for k in range(4):
            melhor = max((tuple(v + (d * passo[k] if i == k else 0) for i, v in enumerate(melhor)) for d in (-1, 0, 1)), key=iou)
    passo = [p / 2 for p in passo]
d = quadro(ms[0], *melhor); o = np.ones((N, N, 4)); o[d & foto, :3] = 0.6; o[foto & ~d, :3] = (0.85, 0.2, 0.15); o[d & ~foto, :3] = (0.2, 0.4, 0.85)
im = bpy.data.images.new("o", N, N); im.pixels = o[::-1].ravel().tolist(); im.filepath_raw = a[2]; im.file_format = "PNG"; im.save()
print("IOU", round(iou(melhor), 3), "giro", round(math.degrees(melhor[0]), 1), "escala", round(melhor[1], 3))
