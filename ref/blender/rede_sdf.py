"""Malha fechada a partir de uma função de distância (negativa dentro do metal), para peça fundida: as quinas já saem com raio. Veio do suporte do motor (P92) e serve também à direção (P126).

As funções recebem vetores do numpy (x, y, z em mm) e devolvem distâncias; `rede` faz a malha, com um vértice por célula de lado `p`.
"""
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from solidos import aplicar, malha  # noqa: E402


def suave(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k / 4


def faixa(x, y, pts):
    """Distância no plano até uma faixa que passa por [(x, y, meia largura), ...]."""
    d = np.full(np.shape(x), 1e3)
    for (x0, y0, r0), (x1, y1, r1) in zip(pts, pts[1:]):
        L2 = (x1 - x0) ** 2 + (y1 - y0) ** 2; t = np.clip(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / L2, 0, 1)
        d = np.minimum(d, np.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0)) - r0 - t * (r1 - r0))
    return d


def cilindro(x, y, z, c, r, z0, z1):
    return np.maximum(np.hypot(x - c[0], y - c[1]) - r, np.maximum(z0 - z, z - z1))


def forte(a, b, k):
    """Máximo com a quina arredondada: o avesso de `suave`."""
    return -suave(-a, -b, k)


def rampa(v, a, b):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def poligono(x, y, pts, r):
    """Distância aproximada até um polígono convexo de cantos arredondados; pontos em sentido anti-horário."""
    ds = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        L = np.hypot(x1 - x0, y1 - y0); ds.append(((x - x0) * (y1 - y0) - (y - y0) * (x1 - x0)) / L + r)
    m = ds[0]
    for d in ds[1:]:
        m = -suave(-m, -d, 2 * r)
    return m - r * .9


def rede(f, lo, hi, p, espelha=False, triangulos=9000):
    """Malha fechada da função. Onde duas paredes caem na mesma célula a rede abre; a grade do Blender refaz a casca fechada, e os vértices voltam à superfície."""
    o = uma_rede(f, lo, hi, p); aplicar(o, "REMESH", mode="VOXEL", voxel_size=p * .8, adaptivity=0); P = encosta(f, np.array([v.co[:] for v in o.data.vertices]), p)
    if espelha:
        P = P * [1, -1, 1]
    o.data.vertices.foreach_set("co", P.astype(np.float32).ravel())
    if espelha:
        o.data.flip_normals()
    o.data.update(); aplicar(o, "TRIANGULATE"); aplicar(o, "DECIMATE", ratio=min(1, triangulos / len(o.data.polygons))); return o


def encosta(f, P, p):
    """Leva cada vértice até a superfície, seguindo a inclinação da função."""
    e = .05
    for _ in range(4):
        g = np.stack([f(*(P + e * np.eye(3)[a]).T) - f(*(P - e * np.eye(3)[a]).T) for a in range(3)], -1) / (2 * e)
        P = P - np.clip(f(*P.T)[:, None] * g / np.maximum((g * g).sum(1, keepdims=True), .3), -.25 * p, .25 * p)
    return P


def uma_rede(f, lo, hi, p):
    """Rede de superfície: um vértice por célula cortada, na média dos cruzamentos."""
    n = [int((b - a) / p) + 2 for a, b in zip(lo, hi)]; eixo = [a + p * np.arange(k) for a, k in zip(lo, n)]
    G = np.stack(np.meshgrid(*eixo, indexing="ij"), -1); V = f(G[..., 0], G[..., 1], G[..., 2]); neg = V < 0
    cel = np.zeros([k - 1 for k in n] + [3]); q = np.zeros([k - 1 for k in n]); cantos = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    fat = lambda c: tuple(slice(c[a], n[a] - 1 + c[a]) for a in range(3))
    for c in cantos:
        for a in range(3):
            if c[a]:
                continue
            e = list(c); e[a] = 1; va, vb = V[fat(c)], V[fat(e)]; m = (va < 0) != (vb < 0); t = np.where(m, va / np.where(m, va - vb, 1), 0)
            for b in range(3):
                cel[..., b] += m * (c[b] + (t if a == b else 0))
            q += m
    tem = q > 0; ind = -np.ones(tem.shape, int); ind[tem] = np.arange(tem.sum()); P = (np.argwhere(tem) + cel[tem] / q[tem][:, None]) * p + np.array(lo)
    F = []
    for a in range(3):
        b, c = (a + 1) % 3, (a + 2) % 3; s = [slice(None)] * 3; s2 = list(s); s[a], s2[a] = slice(0, -1), slice(1, None); troca = np.argwhere(neg[tuple(s)] != neg[tuple(s2)])
        for i in troca:
            i = list(i)
            if i[b] == 0 or i[c] == 0:
                continue
            def viz(db, dc, i=i):
                j = list(i); j[b] -= db; j[c] -= dc; return ind[tuple(j)]
            quad = [viz(1, 1), viz(0, 1), viz(0, 0), viz(1, 0)]
            F.append(quad if neg[tuple(i)] else quad[::-1])
    return malha([tuple(v) for v in P], F)


def curva(pts, n=6):
    """Curva lisa que passa pelos pontos (Catmull-Rom)."""
    P = [np.array(p, float) for p in pts]; P = [2 * P[0] - P[1], *P, 2 * P[-1] - P[-2]]; out = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        out += [tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)) for t in np.arange(n) / n]
    return out + [tuple(P[-2])]
