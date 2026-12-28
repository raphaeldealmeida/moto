"""P68 · As peças da casca que mudaram na UG2, modeladas em cima das fotos do site da Bajaj (dados/fotos-ug2.json, só as de uso "modelagem").

Cotas em metros, no referencial da moto, lidas nas fotos com a câmera travada pelos eixos das rodas (ver docs/lotes/conferencia-p68.md).
Nada é contorno de foto extrudado: painéis são superfícies de várias seções, com espessura; faixas são projetadas sobre a superfície pronta.
"""
import math

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

R = lambda *a: np.array(a, float)


# ---------- ferramentas ----------
def catmull(P, n, fechado=False):
    """Curva suave que passa pelos pontos; ponto repetido vira quina."""
    P = np.asarray(P, float); m = len(P); seg = m if fechado else m - 1; T = np.linspace(0, seg, n, endpoint=not fechado); out = []
    for t in T:
        i = min(int(t), seg - 1); u = t - i; g = (lambda k: P[k % m]) if fechado else (lambda k: P[min(max(k, 0), m - 1)])
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        out.append(0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out)


def grade(G, nu, nv, linear=False):
    """Superfície que passa por uma grade de pontos de controle (linhas × colunas × 3)."""
    G = np.asarray(G, float)
    if linear:
        f = lambda P, n: np.stack([np.interp(np.linspace(0, len(P) - 1, n), range(len(P)), P[:, k]) for k in range(3)], 1)
    else:
        f = catmull
    A = np.stack([f(G[:, j], nu) for j in range(G.shape[1])], 1); B = np.stack([f(A[i], nv) for i in range(nu)], 0)
    F = [[i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j] for i in range(nu - 1) for j in range(nv - 1)]
    return B.reshape(-1, 3), F


def dentro_de(a, b, poli):
    """Distância (m) para dentro do polígono, no plano; 0 fora dele."""
    P = np.array(poli, float); Q = np.roll(P, -1, 0); d = np.full(len(a), 9.0); cruza = np.zeros(len(a), int)
    for (x0, y0), (x1, y1) in zip(P, Q):
        t = np.clip(((a - x0) * (x1 - x0) + (b - y0) * (y1 - y0)) / max(1e-12, (x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1)
        d = np.minimum(d, np.hypot(a - x0 - t * (x1 - x0), b - y0 - t * (y1 - y0)))
        if y0 != y1:
            cruza += ((y0 > b) != (y1 > b)) & (a < (x1 - x0) * (b - y0) / (y1 - y0) + x0)
    return np.where(cruza % 2 == 1, d, 0)


def espelha_linha(meia):
    """Meia linha do centro (y = 0) para a esquerda -> linha inteira."""
    m = [tuple(p) for p in meia]; return [(x, -y, z) for x, y, z in m[:0:-1]] + m


def inflar(V, F, esp):
    """Dá espessura a uma superfície (para dentro) e fecha a borda."""
    bm = bmesh.new(); vs = [bm.verts.new(v) for v in V]
    for f in F:
        if len({tuple(np.round(V[i], 6)) for i in f}) >= 3:
            bm.faces.new([vs[i] for i in f])
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=esp); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.verts.index_update(); r = np.array([v.co for v in bm.verts]), [[v.index for v in f.verts] for f in bm.faces]; bm.free(); return r


def chanfra(V, F, w, seg=2, ang=40):
    bm = bmesh.new(); vs = [bm.verts.new(v) for v in V]
    for f in F:
        bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    es = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(ang)]
    bmesh.ops.bevel(bm, geom=es, offset=w, segments=seg, profile=0.6, affect="EDGES", clamp_overlap=True)
    bm.verts.index_update(); r = np.array([v.co for v in bm.verts]), [[v.index for v in f.verts] for f in bm.faces]; bm.free(); return r


def loft(secoes, w=0.0, seg=2):
    """Sólido entre contornos 3D de mesmo número de pontos, com as pontas fechadas."""
    n = len(secoes[0]); V = np.array([p for s in secoes for p in s], float); F = [list(range(n))[::-1], list(range(len(V) - n, len(V)))]
    for k in range(len(secoes) - 1):
        F += [[k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i] for i in range(n)]
    return chanfra(V, F, w, seg) if w else (V, F)


def tubo(P, r, n=16, suave=None):
    """Tubo pelos pontos; r fixo ou um por ponto."""
    P = np.asarray(P, float); r = np.full(len(P), r) if np.isscalar(r) else np.asarray(r, float)
    if suave:
        q = catmull(np.c_[P, r], suave); P, r = q[:, :3], q[:, 3]
    V, up = [], None
    for i, p in enumerate(P):
        d = Vector(P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); up = (up - d * up.dot(d)).normalized() if up else d.orthogonal().normalized(); f = d.cross(up)
        V += [np.array(p) + r[i] * (math.cos(2 * math.pi * k / n) * np.array(up) + math.sin(2 * math.pi * k / n) * np.array(f)) for k in range(n)]
    m = len(P); F = [list(range(n))[::-1], list(range((m - 1) * n, m * n))]
    F += [[k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i] for k in range(m - 1) for i in range(n)]
    return np.array(V), F


def revolucao(perfil, centro, eixo="y", n=64, fechado=True):
    """Perfil (raio, altura) girado em volta de um eixo paralelo a y (ou de um vetor)."""
    e = Vector((0, 1, 0)) if eixo == "y" else Vector(eixo).normalized(); a = e.orthogonal().normalized(); b = e.cross(a); a, b, e = map(np.array, (a, b, e)); c = np.array(centro, float)
    V = [c + e * h + r * (math.cos(2 * math.pi * k / n) * a + math.sin(2 * math.pi * k / n) * b) for k in range(n) for r, h in perfil]; m = len(perfil)
    F = [[k * m + i, k * m + (i + 1) % m, ((k + 1) % n) * m + (i + 1) % m, ((k + 1) % n) * m + i] for k in range(n) for i in range(m if fechado else m - 1)]
    return np.array(V), F


def espelho(VF):
    V, F = VF; return V * R(1, -1, 1), [f[::-1] for f in F]


def junta(*ms):
    V, F, n = [], [], 0
    for v, f in ms:
        V.append(np.asarray(v)); F += [[i + n for i in q] for q in f]; n += len(v)
    return np.concatenate(V), F


def bvh(ms):
    V, F = junta(*ms); return BVHTree.FromPolygons([Vector(v) for v in V], F, epsilon=0)


def decalque(poli, arv, proj, folga=0.0009, passo=0.009):
    """Faixa pintada: polígono no plano, projetado na superfície e afastado `folga`. proj(a, b) -> (origem, direção)."""
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((a, b, 0)) for a, b in poli]); bmesh.ops.triangulate(bm, faces=[f])
    for _ in range(12):
        L = [e for e in bm.edges if e.calc_length() > passo]
        if not L:
            break
        bmesh.ops.subdivide_edges(bm, edges=L, cuts=1); bmesh.ops.triangulate(bm, faces=[q for q in bm.faces if len(q.verts) > 3])
    V, bom = [], []
    for v in bm.verts:
        o, d = proj(v.co.x, v.co.y); h = arv.ray_cast(Vector(o), Vector(d).normalized())
        bom.append(h[0] is not None); V.append(np.array(h[0]) - np.array(Vector(d).normalized()) * folga if h[0] else np.zeros(3))
    bm.verts.index_update(); F = [[v.index for v in q.verts] for q in bm.faces]; bm.free(); V = np.array(V)
    ok = lambda q: all(bom[i] for i in q) and max(np.linalg.norm(V[q[i]] - V[q[i - 1]]) for i in range(len(q))) < 6 * passo
    F = [q for q in F if ok(q)]; usados = sorted({i for q in F for i in q}); ix = {i: k for k, i in enumerate(usados)}
    return V[usados], [[ix[i] for i in q] for q in F]


de_lado = lambda s: (lambda x, z: ((x, s * 0.6, z), (0, -s, 0)))            # s = +1: olha da esquerda; −1: da direita
de_frente = lambda y, z: ((1.8, y, z), (-1, 0, 0))
espelha_poli = lambda P: [(-a, b) for a, b in P[::-1]]


SAIDA_ = {}


def ajuste_mascara(V):
    """Ajuste fino da frente inteira pela silhueta das fotos de modelagem: 5 mm à frente, 6 mm acima, 2,4° de inclinação, 1,6 % mais estreita."""
    V = np.array(V, float); x, z = V[:, 0] - 1.22, V[:, 2] - .87
    return np.stack([V[:, 0] + .0048 + .0426 * z, V[:, 1] * .984, V[:, 2] + .0062 - .0426 * x], 1)


def tudo(por, SAIDA, ENC):
    global SAIDA_; SAIDA_ = SAIDA
    L, RT, RD = ENC["entreEixos"], ENC["raioT"], ENC["raioD"]
    P = lambda acab, *ms: [por(acab, *m) for m in ms]
    dois = lambda m: (m, espelho(m))
    pneus(P, L, RT, RD); garfo(P, L, RD); guidao(P, dois); frente(lambda acab, *ms: [por(acab, ajuste_mascara(V), F) for V, F in ms], dois); paralama(P, dois, L, RD); escape(P, dois); traseira(P, dois); mola(P, ENC); motor(P); corpo(P, SAIDA); faixas(P, SAIDA, L, RT, RD)
    mestre(ENC)


# ---------- rodas ----------
def pneus(P, L, RT, RD):
    for cx, raio, larg, sul in ((0, RT, 0.130, 11), (L, RD, 0.100, 10)):
        aba, n, m = 0.2185, 320, 41; V = []
        for k in range(n):
            a = 2 * math.pi * k / n
            for i in range(m):
                t = -1 + 2 * i / (m - 1); y = larg / 2 * math.sin(t * math.pi / 2 * 1.16) / math.sin(math.pi / 2 * 1.0) if abs(t) < 0.86 else larg / 2 * math.copysign(1 - (abs(t) - 0.86) / 0.14 * 0.22, t)
                r = raio - (raio - aba) * (abs(t) ** 3.1)
                fase = (k / 10 * (1 if cx else -1) + abs(t) * 2.6 + (0.5 if t > 0 else 0)) % 1
                if 0.12 < abs(t) < 0.70 and fase < 0.15:
                    r -= 0.0030                                          # sulcos inclinados
                V.append((cx + r * math.cos(a), y, raio + r * math.sin(a)))
        F = [[k * m + i, k * m + i + 1, ((k + 1) % n) * m + i + 1, ((k + 1) % n) * m + i] for k in range(n) for i in range(m - 1)]
        P("pneu", (np.array(V), F))
        # cubo da roda, com eixo
        c = (cx, 0, raio); h = 0.042 if cx else 0.05
        P("aro", revolucao([(0.012, -h), (0.040, -h), (0.050, -h + 0.012), (0.056, 0), (0.050, h - 0.012), (0.040, h), (0.012, h)], c, n=48))
        P("prata", revolucao([(0.001, -0.115 if cx else -0.142), (0.010, -0.115 if cx else -0.142), (0.010, 0.115 if cx else 0.142), (0.001, 0.115 if cx else 0.142)], c, n=24))
        # anel do ABS, do lado do disco
        yd = -0.0655 if cx else -0.0925; dentes = []
        for k in range(48):
            a0, a1 = 2 * math.pi * k / 48, 2 * math.pi * (k + 0.5) / 48; q = lambda r, a, y: (cx + r * math.cos(a), y, raio + r * math.sin(a))
            dentes.append(loft([[q(0.058, a0, yd), q(0.058, a1, yd), q(0.075, a1, yd), q(0.075, a0, yd)], [q(0.058, a0, yd - 0.002), q(0.058, a1, yd - 0.002), q(0.075, a1, yd - 0.002), q(0.075, a0, yd - 0.002)]]))
        P("prata", junta(*dentes), revolucao([(0.056, yd), (0.061, yd), (0.061, yd - 0.0025), (0.056, yd - 0.0025)], c, n=64), revolucao([(0.073, yd), (0.077, yd), (0.077, yd - 0.0025), (0.073, yd - 0.0025)], c, n=64))


# ---------- garfo invertido ----------
U = R(-0.4384, 0, 0.8988); P0 = R(1.2500, 0, 0.5167)                        # eixo do garfo lido na foto: passa por P0, inclinação de 26°
no_garfo = lambda s, y=0.0, f=0.0: P0 + U * s + R(0, y, 0) + R(U[2], 0, -U[0]) * f    # s ao longo do tubo; f para a frente


def garfo(P, L, RD):
    for s in (1, -1):
        y = 0.095 * s
        P("garfo", tubo([no_garfo(0.012, y), no_garfo(0.262, y)], 0.0235, 28))
        P("fosco", tubo([no_garfo(-0.022, y), no_garfo(-0.02, y), no_garfo(0.012, y), no_garfo(0.016, y)], [0.022, 0.0262, 0.0262, 0.0238], 28))   # retentor e guarda-pó
        P("garfo", tubo([no_garfo(0.262, y), no_garfo(0.268, y), no_garfo(0.465, y)], [0.0235, 0.0215, 0.0215], 28))
        P("cromado", tubo([no_garfo(-0.15, y), no_garfo(0.0, y)], 0.0165, 24))
        P("fosco", tubo([no_garfo(0.465, y), no_garfo(0.475, y)], [0.018, 0.016], 20))
        # ponteira de baixo: braço que alarga e abraça o eixo
        sec = lambda q, a, b: [q + R(a, 0, 0) * i + R(0, b, 0) * j for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        eixo = R(L, y * 1.02, RD)
        P("fosco", loft([sec(no_garfo(-0.105, y), 0.021, 0.019), sec(no_garfo(-0.15, y), 0.024, 0.019), sec(no_garfo(-0.205, y), 0.017, 0.013), sec(eixo + R(-0.004, 0, 0.004), 0.018, 0.012)], 0.006))
        P("fosco", revolucao([(0.009, -0.016), (0.0235, -0.016), (0.0235, 0.016), (0.009, 0.016)], eixo, n=32))
        P("prata", revolucao([(0.001, 0.0), (0.0125, 0.0), (0.0125, 0.008 * s), (0.001, 0.008 * s)], eixo + R(0, 0.017 * s, 0), n=6))
        if s < 0:                                                        # orelhas da pinça
            P("fosco", loft([sec(no_garfo(-0.10, y, -0.022), 0.022, 0.009), sec(no_garfo(-0.155, y, -0.030), 0.024, 0.009), sec(no_garfo(-0.20, y, -0.018), 0.016, 0.009)], 0.004))
    # mesas: a de baixo com dois anéis altos, a de cima mais fina
    for s0, alt, r in ((0.262, 0.044, 0.0315), (0.452, 0.020, 0.030)):
        for s in (1, -1):
            P("fosco", tubo([no_garfo(s0 - alt / 2, 0.095 * s), no_garfo(s0 + alt / 2, 0.095 * s)], r, 32))
        q = lambda y, f, h: no_garfo(s0 + h, y, f)
        P("fosco", loft([[q(y, f, -alt * 0.4), q(y, f, alt * 0.4), q(y, f - w, alt * 0.4), q(y, f - w, -alt * 0.4)] for y, f, w in ((-0.095, 0.026, 0.052), (-0.04, 0.012, 0.068), (0.04, 0.012, 0.068), (0.095, 0.026, 0.052))], 0.005))
    P("fosco", tubo([no_garfo(0.25, 0, -0.028), no_garfo(0.46, 0, -0.028)], 0.029, 28))
    P("prata", tubo([no_garfo(0.46, 0, -0.028), no_garfo(0.474, 0, -0.028)], 0.015, 6))
    # cabos do freio e do sensor, da mesa de baixo à pinça
    P("borracha", tubo([(1.07, -0.045, 0.80), (1.115, -0.05, 0.68), (1.13, -0.07, 0.60), (1.135, -0.08, 0.50), (1.185, -0.088, 0.415), (1.215, -0.078, 0.385)], 0.0045, 8, 40),
      tubo([(1.08, -0.045, 0.80), (1.13, -0.05, 0.68), (1.142, -0.07, 0.58), (1.155, -0.085, 0.48), (1.24, -0.098, 0.40), (1.31, -0.085, 0.335)], 0.003, 8, 40), tubo([(1.128, -0.071, 0.565), (1.148, -0.072, 0.567)], 0.012, 8))


# ---------- guidão, comandos, espelhos ----------
def guidao(P, dois):
    G = lambda y, z=0.0, x=0.0: R(float(np.interp(y, [0.09, 0.40], [0.995, 0.917])) + x, y, float(np.interp(y, [0.09, 0.40], [1.0465, 1.0325])) + z)
    P("prata", *dois(tubo([G(0.095), G(0.40)], 0.011, 16)))
    # suportes altos (os "V" da foto do painel)
    q = lambda c, a, b, h: [c + R(-a, -b, -h), c + R(a, -b, h), c + R(a, b, h), c + R(-a, b, -h)]
    P("fosco", *dois(tubo([G(0.088), G(0.162)], 0.0205, 24)), *dois(loft([q(R(1.060, 0.075, 0.935), 0.024, 0.024, 0.010), q(R(1.045, 0.083, 0.965), 0.017, 0.017, 0.008), q(R(1.014, 0.105, 1.010), 0.013, 0.019, 0.006), q(R(0.997, 0.120, 1.042), 0.014, 0.027, 0.004)], 0.005)))
    # manoplas com anéis e contrapeso
    pr = [0.0165, 0.0195, 0.0195, 0.0168, 0.0172, 0.0168, 0.0172, 0.0165, 0.0190, 0.0190, 0.0165]; ys = [0.252, 0.254, 0.262, 0.264, 0.29, 0.31, 0.335, 0.360, 0.362, 0.369, 0.371]
    P("borracha", *dois(tubo([G(y) for y in ys], pr, 24))); P("brilho", *dois(tubo([G(y) for y in (0.371, 0.374, 0.398, 0.402)], [0.013, 0.0155, 0.0168, 0.0135], 24)))
    # caixas dos comandos
    cx = lambda y0, y1, a, h, w: loft([[G(y) + R(-a, 0, -h), G(y) + R(a, 0, -h), G(y) + R(a, 0, h), G(y) + R(-a, 0, h)] for y in (y0, y1)], w)
    P("fosco", *dois(cx(0.192, 0.250, 0.027, 0.031, 0.010)))
    P("vermelho", espelho(cx(0.212, 0.232, 0.012, 0.0365, 0.003)))
    P("brilho", cx(0.205, 0.238, 0.031, 0.010, 0.003), espelho(cx(0.205, 0.238, 0.031, 0.008, 0.003)))
    # manete da embreagem (a do freio é a peça detalhada do projeto)
    P("fosco", loft([[G(y) + R(x0, 0, -0.016), G(y) + R(x1, 0, -0.016), G(y) + R(x1, 0, 0.010), G(y) + R(x0, 0, 0.010)] for y, x0, x1 in ((0.165, -0.015, 0.03), (0.19, -0.015, 0.045), (0.215, 0.01, 0.05))], 0.005))
    P("brilho", tubo([G(0.20, -0.010, 0.040), G(0.23, -0.012, 0.048), G(0.30, -0.022, 0.050), G(0.37, -0.040, 0.042), G(0.384, -0.044, 0.041)], [0.008, 0.0075, 0.006, 0.0055, 0.0055], 12, 24), tubo([G(0.380, -0.043, 0.041), G(0.384, -0.044, 0.041), G(0.390, -0.045, 0.041), G(0.395, -0.046, 0.041)], [0.004, 0.0085, 0.0085, 0.004], 14))
    # espelhos: haste com sanfona e casca com o vidro voltado para trás
    P("fosco", *dois(tubo([G(0.192, 0.0, 0.004), G(0.192, 0.052, 0.004), R(0.972, 0.195, 1.110), R(0.965, 0.215, 1.135), R(0.955, 0.268, 1.160), R(0.947, 0.312, 1.184)], [0.013, 0.0125, 0.0105, 0.0100, 0.0115, 0.0135], 16, 40)))
    P("borracha", *dois(tubo([R(0.954 - 0.0014 * k, 0.274 + 0.007 * k, 1.163 + 0.004 * k) for k in range(5)], [0.0145, 0.0165, 0.0145, 0.0165, 0.0145], 18)))
    f = [(0.284, 1.166), (0.292, 1.191), (0.345, 1.220), (0.376, 1.218), (0.415, 1.202), (0.425, 1.156), (0.410, 1.146), (0.307, 1.140)]; f = [(a * 1.0225, b + .0097) for a, b in f]; c = R(np.mean([a for a, _ in f]), np.mean([b for _, b in f]))
    an = lambda x, k, giro=0.10: [R(x + (a - c[0]) * giro, c[0] + (a - c[0]) * k, c[1] + (b - c[1]) * k) for a, b in f]
    P("fosco", *dois(loft([an(0.9207, 0.97), an(0.9247, 1.0), an(0.9427, 0.97), an(0.9607, 0.80), an(0.9707, 0.52)], 0.005))); P("espelho", *dois(loft([an(0.9192, 0.90), an(0.9212, 0.93)])))


# ---------- máscara, farol, painel, piscas ----------
CASCO = [   # linhas de cima para baixo; colunas do centro para o lado, com vinco em cada ponto: do para-brisa ao queixo
    [(1.302, 0, .913), (1.284, .052, .928), (1.250, .104, .950), (1.232, .122, .952), (1.186, .136, .954), (1.132, .138, .974)],
    [(1.323, 0, .890), (1.303, .056, .904), (1.267, .116, .938), (1.246, .134, .934), (1.196, .148, .928), (1.146, .148, .946)],
    [(1.331, 0, .862), (1.317, .056, .868), (1.283, .121, .900), (1.262, .136, .894), (1.222, .146, .884), (1.182, .142, .900)],
    [(1.336, 0, .833), (1.327, .050, .834), (1.303, .097, .846), (1.286, .116, .846), (1.262, .128, .840), (1.232, .126, .850)],
    [(1.332, 0, .795), (1.325, .040, .795), (1.311, .076, .796), (1.297, .090, .796), (1.276, .098, .790), (1.252, .094, .798)],
    [(1.326, 0, .757), (1.320, .031, .756), (1.308, .054, .752), (1.298, .066, .752), (1.279, .074, .748), (1.258, .070, .756)],
    [(1.300, 0, .722), (1.297, .024, .722), (1.288, .040, .722), (1.280, .048, .724), (1.266, .054, .726), (1.250, .050, .734)],
]


CASCO = [[(x + (.008 if z > .92 else .004 if z > .87 else 0), y * (1 if z > .9 else .965), z + max(0, .80 - z) * .11) for x, y, z in l] for l in CASCO]


def frente(P, dois):
    V, F = grade([espelha_linha(l) for l in CASCO], 85, 151, True)
    # vão do conjunto óptico: a superfície recua 13 mm dentro do contorno, em rampa curta, e o queixo e a testa ficam salientes
    mold = [(0, .890), (.020, .884), (.030, .886), (.118, .938), (.121, .906), (.100, .868), (.093, .835), (.052, .748), (.030, .742), (0, .742)]
    lisa = BVHTree.FromPolygons([Vector(v) for v in V], F)
    d = dentro_de(np.abs(V[:, 1]), V[:, 2], mold + [(-.02, .742), (-.02, .890)]); V[:, 0] -= .013 * np.clip(d / .0100, 0, 1)
    casco = inflar(V, F, -0.003); P("mascara", casco)
    arv = BVHTree.FromPolygons([Vector(v) for v in V], F)
    # para-brisa: escudo fumê, largo em cima, em ponta embaixo, com a borda virada
    vis = [[(1.150, 0, 1.070), (1.148, .030, 1.068), (1.138, .062, 1.060), (1.122, .098, 1.042)], [(1.192, 0, 1.038), (1.189, .032, 1.037), (1.177, .062, 1.030), (1.160, .090, 1.016)],
           [(1.235, 0, .996), (1.232, .022, .995), (1.223, .044, .991), (1.211, .062, .983)], [(1.276, 0, .950), (1.274, .015, .950), (1.268, .030, .948), (1.260, .043, .945)], [(1.307, 0, .912), (1.306, .008, .913), (1.303, .016, .916), (1.298, .024, .921)]]
    vis = [[(x + .009, y, z) for x, y, z in l] for l in vis]
    P("fume", inflar(*grade([espelha_linha(l) for l in vis], 33, 37, True), -0.004))
    P("mascara", tubo([(x + .001, y, z) for x, y, z in espelha_linha([vis[0][0], vis[0][1], vis[0][2], vis[0][3]])], .0028, 8))
    # abas laterais entre o para-brisa e a máscara, até o painel: dois vincos
    aba = [[(1.118, .092, 1.036), (1.112, .118, 1.022), (1.098, .143, .998), (1.092, .152, .972)], [(1.156, .086, 1.010), (1.146, .112, 1.004), (1.128, .143, .990), (1.112, .158, .966)],
           [(1.208, .058, .978), (1.196, .092, .978), (1.170, .132, .972), (1.146, .156, .952)], [(1.257, .039, .941), (1.246, .068, .950), (1.215, .118, .956), (1.186, .150, .944)], [(1.297, .020, .916), (1.280, .054, .929), (1.246, .104, .946), (1.206, .142, .943)]]
    aba = [[(x + .008 * j / 4 + (.004 if i else -.003), y * (.92 if i else .74), z + (.002 if i else .004)) for i, (x, y, z) in enumerate(l)] for j, l in enumerate(aba)]
    P("mascara", *dois(inflar(*grade(aba, 25, 19, True), -0.009)))
    # caixa atrás da máscara (suporte do farol) e bigode embaixo
    s = lambda x, w0, w1, z0, z1: [(x, -w0, z0), (x, w0, z0), (x, w1, z1), (x, -w1, z1)]
    P("fosco", loft([s(1.285, .036, .060, .735, .80), s(1.255, .052, .108, .738, .87), s(1.205, .062, .118, .775, .91), s(1.150, .066, .112, .835, .95), s(1.105, .060, .105, .880, .965)], 0.006),
      loft([s(1.262, .035, .040, .728, .75), s(1.215, .035, .045, .742, .79)], 0.004))
    # conjunto óptico: moldura preta brilhante, farol alto em V, farol baixo e as duas luzes diurnas
    dec = lambda pol, folga: decalque(pol, arv, de_frente, folga, 0.007)
    alto = [(0, .880), (.022, .875), (.108, .924), (.108, .904), (.052, .864), (.038, .838), (0, .838)]
    baixo = [(0, .831), (.036, .831), (.041, .824), (.026, .757), (0, .757)]
    drl = [(.112, .896), (.106, .892), (.062, .855), (.053, .843), (.056, .832), (.048, .818), (.030, .757), (.044, .754), (.066, .800), (.086, .838), (.091, .860)]
    for nome, pol, fg in (("brilho", mold, .0012), ("lente", alto, .0050), ("lente", baixo, .0085)):
        P(nome, inflar(*dec(espelha_poli(pol[1:-1]) + pol if pol[0][0] == 0 else pol, fg), -0.0015 if nome == "brilho" else -0.004))
    for pol in (drl, espelha_poli(drl)):
        P("led", inflar(*dec(pol, .0090), -0.006))
    # vincos: lábio em volta do farol, sobrancelha em V e a dobra da bochecha
    fio = lambda pts, r, fg=.0004: tubo([p for p in (lambda q: [np.array(h[0]) + R(fg, 0, 0) for h in (lisa.ray_cast(Vector((1.8, y, z)), Vector((-1, 0, 0))) for y, z in q) if h[0]])(np.array([(np.interp(t, range(len(pts)), [a for a, _ in pts]), np.interp(t, range(len(pts)), [b for _, b in pts])) for t in np.linspace(0, len(pts) - 1, 14 * (len(pts) - 1) + 1)]))], r, 8)
    fora = lambda q: [(y * 1.045, .826 + (z - .826) * 1.05) for y, z in q]                       # o lábio corre 4 mm fora do vão, na superfície lisa
    for pts, r in ((fora([(.004, .893), (.030, .892), (.120, .943), (.1245, .906), (.103, .867), (.096, .834), (.055, .746), (.030, .738), (.004, .738)]), .0045), ([(.006, .906), (.052, .922), (.104, .944), (.122, .946)], .0042), ([(.130, .930), (.128, .892), (.112, .846), (.088, .795), (.064, .750), (.046, .724)], .0034)):
        P("mascara", *dois(fio(pts, r)))
    # painel: tela de cristal líquido larga, inclinada para o piloto, com moldura
    n, u = R(-.70, 0, .714), R(.714, 0, .70); c0 = R(1.108, 0, .994); q = lambda a, b, h=0: tuple(c0 + R(0, a, 0) + u * b + n * h)
    hexa = [(-.098, -.012), (-.078, .034), (.078, .034), (.098, -.012), (.070, -.040), (-.070, -.040)]; tela = [(-.084, -.010), (-.066, .027), (.066, .027), (.084, -.010), (.066, -.022), (-.066, -.022)]
    P("fosco", loft([[q(a * .9, b * .9, -.030) for a, b in hexa], [q(a * 1.04, b * 1.06, -.004) for a, b in hexa], [q(a, b, .003) for a, b in hexa]], 0.003)); P("visor", loft([[q(a, b, .002) for a, b in tela], [q(a, b, .0045) for a, b in tela]]))
    # segmentos do cristal líquido (barra do conta-giros, velocidade, marcha), sem copiar a tela da Bajaj
    seg = lambda a0, a1, b0, b1: loft([[q(a0, b0, .0045), q(a1, b0, .0045), q(a1, b1, .0045), q(a0, b1, .0045)], [q(a0, b0, .005), q(a1, b0, .005), q(a1, b1, .005), q(a0, b1, .005)]])
    P("brilho", *[seg(-.050 + .0085 * k, -.0435 + .0085 * k, .018, .0215) for k in range(12)], seg(-.010, -.0075, -.012, .010), seg(.008, .0105, -.012, .010), seg(-.010, .0105, .0085, .011), seg(-.010, .0105, -.0125, -.010), seg(.030, .052, -.012, -.0095), seg(-.052, -.034, -.012, .010))
    P("borracha", tubo([q(-.014, -.031, .002), q(-.014, -.031, .008)], .006, 14), tubo([q(.014, -.031, .002), q(.014, -.031, .008)], .006, 14))
    P("prata", tubo([no_garfo(.462, 0, .018), no_garfo(.480, 0, .018)], .013, 20))                       # miolo da chave
    pisca(P, dois, R(1.243, .092, .820), R(-.010, .118, .004))


def pisca(P, dois, a, v):
    """Pisca de haste curta: sanfona, corpo em ponta e lente."""
    f = lambda t: a + v * t; k = R(0, 0, 1)
    P("borracha", *dois(tubo([f(t) for t in (-.12, .0, .06, .10, .14, .18, .24)], [.011, .011, .0085, .0095, .0082, .0095, .008], 14)))
    e = lambda t, h, g: [f(t) + R(g * math.cos(w), 0, 0) + k * h * math.sin(w) for w in np.linspace(0, 2 * math.pi, 14, endpoint=False)]
    P("fosco", *dois(loft([e(.22, .008, .010), e(.36, .0125, .017), e(.62, .0135, .019), e(.86, .009, .013), e(1.0, .002, .003)])))
    P("pisca", *dois(loft([[p + R(np.sign(v[0] or -1) * -.004, 0, 0) for p in e(t, h, g)] for t, h, g in ((.36, .0095, .0165), (.62, .0105, .0185), (.84, .0070, .0125), (.90, .004, .008))])))


# ---------- para-lama dianteiro ----------
def paralama(P, dois, L, RD):
    c = R(L, 0, RD); ang = lambda g, r, y: (L + r * math.cos(math.radians(g)), y, RD + r * math.sin(math.radians(g)))
    # corpo: seções em arco, da ponta da frente ao rabicho atrás da roda; largo no meio, estreito e pontudo na frente
    sec = [(59, .310, .010, .004), (63, .318, .034, .012), (72, .323, .052, .024), (86, .326, .064, .034), (100, .327, .071, .046), (116, .327, .074, .058), (135, .327, .073, .056), (155, .328, .071, .050), (172, .330, .068, .046), (184, .331, .064, .040), (192, .331, .056, .030)]
    G = [espelha_linha([ang(g, r - .004, 0), ang(g, r - .004 - .10 * h, w * .40), ang(g, r - .38 * h, w * .75), ang(g, r - h, w * .94)]) for g, r, w, h in sec]
    P("fosco", inflar(*grade(G, 90, 29), -0.003))
    # abas no garfo: descem do arco até a ponteira, por fora do tubo
    topo = lambda y: [(1.262, y * .80, .575), (1.300, y * .74, .586), (1.360, y * .62, .588), (1.445, y * .50, .566)]
    G = [topo(.105), [(1.283, .112, .548), (1.312, .114, .552), (1.352, .106, .548), (1.392, .078, .540)], [(1.283, .116, .500), (1.318, .124, .500), (1.352, .122, .502), (1.379, .108, .510)], [(1.303, .117, .445), (1.330, .124, .443), (1.355, .121, .443), (1.374, .108, .446)], [(1.322, .115, .398), (1.340, .121, .394), (1.356, .119, .394), (1.369, .108, .396)], [(1.338, .112, .356), (1.343, .115, .350), (1.348, .115, .350), (1.353, .110, .354)]]
    P("fosco", *dois(inflar(*grade(G, 33, 21), -0.004)))
    P("prata", *dois(tubo([(1.340, .117, .432), (1.340, .1235, .432)], .0065, 12)))
    # braço de trás, do para-lama ao tubo
    G = [[(1.150, .070, .500), (1.205, .092, .492), (1.255, .108, .468)], [(1.128, .072, .462), (1.200, .094, .455), (1.262, .108, .436)], [(1.120, .072, .430), (1.170, .090, .430), (1.225, .100, .424)]]
    P("fosco", *dois(inflar(*grade(G, 15, 17), -0.004)), *dois(tubo([(1.245, .100, .437), (1.245, .114, .437)], .0085, 12)))
    # filete claro da aba
    av = bvh([grade([topo(.105), [(1.283, .112, .548), (1.312, .114, .552), (1.352, .106, .548), (1.392, .078, .540)]], 20, 24)])
    for s in (1, -1):
        d = decalque([(1.318, .578), (1.425, .566), (1.392, .552)], av, de_lado(1), .0012); P("faixa2", d if s > 0 else espelho(d))


# ---------- canto de baixo da aba do tanque, protetor da corrente, colmeia do radiador ----------
def corpo(P, SAIDA):
    pint = bvh(SAIDA["pintura"])
    # aba do tanque: na UG2 a borda de baixo é reta e fecha atrás num canto vivo; a da casca antiga sobe em diagonal
    baixo = [(1.112, .650), (1.055, .647), (1.000, .647), (.955, .648), (.935, .678), (.914, .714)]
    alto = [(1.112, .660), (1.055, .690), (1.000, .712), (.968, .728), (.948, .740), (.930, .750)]
    for s in (1, -1):
        ac = [(x, z, abs(h.y)) for x in np.linspace(.93, 1.11, 12) for z in np.linspace(.66, .76, 9) for h in [pint.ray_cast(Vector((x, s * .6, z)), Vector((0, -s, 0)))[0]] if h]
        ac = np.array([q for q in ac if q[2] > .10]); k = np.linalg.lstsq(np.c_[ac[:, 0], ac[:, 1], np.ones(len(ac))], ac[:, 2], rcond=None)[0]        # plano médio da aba
        rs = np.abs(ac @ np.r_[k[:2], -1] + k[2]); ac = ac[rs < np.percentile(rs, 75)]; k = np.linalg.lstsq(np.c_[ac[:, 0], ac[:, 1], np.ones(len(ac))], ac[:, 2], rcond=None)[0]
        yp = lambda x, z: float(k[0] * x + k[1] * z + k[2])
        G = [[(x, s * (yp(x, z) - .004), z) for x, z in alto], [((x + a) / 2, s * (yp((x + a) / 2, (z + b) / 2) + .001), (z + b) / 2) for (x, z), (a, b) in zip(alto, baixo)],
             [(x, s * (yp(x, z) - .003), z) for x, z in baixo], [(x, s * (yp(x, z) - .032), z + .005) for x, z in baixo]]
        P("pintura", inflar(*grade(G, 22, 43, True), -0.003))
    todos = bvh(SAIDA["pintura"] + SAIDA["fosco"] + SAIDA["grafite"])
    # entrada de ar em cunha e o vinco que sai dela para a frente
    for s in (1, -1):
        P("tela", inflar(*decalque([(.863, .898), (.890, .872), (.963, .809), (.906, .811), (.893, .850)], todos, de_lado(s), .0022), -0.001))
        P("fosco", inflar(*decalque([(.906, .811), (.963, .809), (1.075, .770), (.990, .789)], todos, de_lado(s), .0022), -0.001))
    # protetor da corrente, do lado esquerdo, lido na foto do lado esquerdo: painel da frente, tira de cima e braço com dois parafusos
    chapa = lambda pol, y0, y1, w=.003: loft([[(x, y, z) for x, z in pol] for y in (y0, y1)], w)
    P("fosco", chapa([(.413, .468), (.398, .425), (.352, .384), (.262, .382), (.262, .427), (.262, .462)], .090, .100), chapa([(.413, .468), (.262, .462), (-.040, .441), (-.167, .433), (-.070, .425), (.262, .440)], .088, .102),
      loft([[(.413, y, .468), (.10, y, .4515), (-.167, y, .433), (-.167, y, .430), (.10, y, .4485), (.413, y, .465)] for y in (.058, .102)]),
      chapa([(-.167, .433), (-.030, .438), (.080, .410), (.156, .423), (.156, .412), (.080, .398), (.035, .397), (-.035, .428)], .090, .103))
    P("prata", *[tubo([(x, .100, z), (x, .1055, z)], .0055, 12) for x, z in ((.148, .413), (.093, .404))])
    # colmeia: aletas finas à frente do radiador, que na casca antiga se atravessam
    P("radiador", chapa([(1.086, .478), (1.092, .478), (1.092, .650), (1.086, .650)], -.150, .150, 0), *[loft([[(1.090, y, z), (1.096, y, z), (1.096, y, z + .0035), (1.090, y, z + .0035)] for y in (-.1498, .1498)]) for z in np.arange(.486, .645, .0105)])


# ---------- escape sob o motor ----------
def escape(P, dois):
    s = lambda y, k, dx=0: [(x * 1 + dx, y, z) for x, z in [(.348 + .012 * k, .326 - .004 * k), (.362 + .010 * k, .275), (.386 + .008 * k, .200 + .010 * k), (.400 + .006 * k, .194 + .010 * k), (.556 - .006 * k, .193 + .010 * k), (.576 - .010 * k, .208 + .008 * k), (.584 - .010 * k, .300), (.560 - .008 * k, .330 - .004 * k)]]
    P("escape", loft([[(x - .004, y, z - .003) for x, y, z in q] for q in (s(-.126, 1.4), s(-.118, 0), s(.070, 0), s(.082, 1.4))], 0.006))
    # saída, do lado direito, com protetor
    P("fosco", loft([[(x, y, z) for x, z in [(.352, .318), (.368, .262), (.400, .256), (.436, .268), (.440, .326), (.420, .338)]] for y in (-.124, -.146)], 0.006)); P("borracha", tubo([(.408, -.14, .300), (.386, -.150, .296)], [.017, .017], 20)); P("prata", tubo([(.392, -.146, .272), (.392, -.150, .272)], .006, 10))
    P("escape", tubo([(.570, -.020, .235), (.64, -.012, .222), (.74, -.010, .220), (.83, -.012, .228), (.880, .006, .250), (.908, .022, .300), (.917, .030, .370), (.918, .030, .455)], .0185, 20, 60)); P("prata", tubo([(.588, -.018, .230), (.612, -.016, .226)], .023, 20), tubo([(.600, -.018, .212), (.600, -.018, .197)], .008, 10))
    # cavalete lateral recolhido, do lado esquerdo
    P("brilho", tubo([(.575, .112, .262), (.50, .128, .250), (.42, .142, .262), (.352, .150, .285)], [.011, .009, .008, .008], 12, 30), loft([[(.350, y, .300), (.362, y, .290), (.352, y, .248), (.340, y, .262)] for y in (.140, .160)], .004), tubo([(.585, .085, .262), (.585, .125, .262)], .016, 16))


# ---------- traseira ----------
def traseira(P, dois):
    b = lambda x, y0, y1, z0, z1: [(x, y0, z0), (x, y1, z0), (x, y1, z1), (x, y0, z1)]
    # viga do suporte de placa: caixa em cima, luz da placa, braço
    P("fosco", loft([b(-.352, -.040, .040, .798, .812), b(-.330, -.050, .050, .793, .822), b(-.250, -.054, .054, .790, .826), b(-.205, -.044, .044, .792, .814)], .005), *dois(loft([[(x, y, z) for x, z in [(-.215, .812), (-.215, .796), (-.02, .772), (-.02, .806)]] for y in (.036, .046)], .003)),
      loft([b(-.300, -.032, .032, .740, .795), b(-.262, -.024, .024, .765, .795)], .004), *dois(loft([[(-.330, y, .752), (-.316, y, .757), (-.268, y, .795), (-.285, y, .797)] for y in (.050, .060)], .003)))
    # placa: chapa com moldura e cantos redondos, sem escrita
    e0, e1 = R(-.328, 0, .752), R(-.404, 0, .598); d = (e1 - e0) / np.linalg.norm(e1 - e0); H = np.linalg.norm(e1 - e0); nn = R(d[2], 0, -d[0]); w = .112
    def cont(k, h):
        r, out = .014, []
        for sy, sz, a0 in ((1, 0, -90), (1, 1, 0), (-1, 1, 90), (-1, 0, 180)):
            for a in np.radians([a0, a0 + 30, a0 + 60, a0 + 90]):
                out.append(e0 + d * ((H - r - k if sz else r + k) + r * math.sin(a)) + R(0, sy * (w - r - k) + r * math.cos(a), 0) + nn * h)
        return out
    P("fosco", loft([cont(0, -.003), cont(0, .003)])); P("placa", loft([cont(.006, .003), cont(.006, .0042)]) if nn[0] < 0 else loft([cont(.006, -.003), cont(.006, -.0042)]))
    P("refletor", loft([b(-.334, -.042, .042, .764, .792), b(-.330, -.042, .042, .764, .792)], .001))
    for s in (1, -1):
        P("fosco", tubo([(-.268, .050 * s, .776), (-.262, .062 * s, .742)], .007, 10), tubo([(-.262, .058 * s, .735), (-.262, .070 * s, .735)], .030, 32)); P("refletor", tubo([(-.262, .070 * s, .735), (-.262, .0735 * s, .735)], [.027, .025], 32))
    # lanternas: dois trapézios inclinados na face de trás da rabeta, um de cada lado
    G = [[(-.205 + (.925 - z) * 1.15 - b, y0 + (y1 - y0) * k, z) for k, b in ((0, 0), (.33, .004), (.67, .004), (1, 0))] for z, y0, y1 in ((.923, .013, .052), (.904, .016, .064), (.880, .034, .082), (.860, .041, .090), (.850, .043, .084))]
    P("lanterna", *dois(inflar(*grade(G, 15, 11), -0.006)))
    P("lente_lanterna", *dois(inflar(*grade([[tuple(R(*p) + R(-.0035, .004 - .008 * i / 3, .002 - .001 * j)) for i, p in enumerate(l)] for j, l in enumerate(G[1:4])], 11, 9), -0.002)))
    # caixa escura sob a frente da rabeta
    P("fosco", loft([[(x, y, z) for x, z in [(.165, .722), (.345, .715), (.350, .640), (.312, .644), (.292, .662), (.236, .686)]] for y in (-.098, .098)], .006))
    # telas das tampas laterais (na casca da artista o vão é aberto)
    for s in (1, -1):
        P("tela", loft([[(x, y * s, z) for x, z in [(.318, .705), (.44, .700), (.600, .672), (.505, .612), (.44, .648)]] for y in (.146, .149)]))
    pisca(P, dois, R(-.248, .062, .806), R(-.004, .120, .004))
    # pedaleiras do garupa, recolhidas para cima (como na foto de trás)
    P("borracha", *dois(tubo([(.262, .205, .462), (.268, .212, .500), (.280, .218, .545), (.284, .219, .556)], [.013, .015, .012, .007], 12))); P("fosco", *dois(loft([[(x, y, z) for x, z in [(.236, .452), (.276, .446), (.292, .466), (.256, .478)]] for y in (.160, .216)], .004)))


def motor(P):
    """Anéis claros no centro das tampas do motor (sem o emblema)."""
    for x, z, y, s in ((.685, .391, -.150, -1), (.783, .388, .150, 1)):
        P("prata", revolucao([(.0205, y), (.0265, y), (.0265, y + .004 * s), (.0205, y + .004 * s)], (x, 0, z), n=48)); P("brilho", revolucao([(.0005, y), (.0205, y), (.0205, y + .002 * s), (.0005, y + .002 * s)], (x, 0, z), n=40))


# ---------- mola do amortecedor ----------
def mola(P, ENC):
    a = ENC["amortecedor"]; M = np.array([a["x"], a["y"], a["z"]]).T; o = R(*a["o"]); n, v = 150, 6.5
    pt = [M @ R(.0285 * math.cos(2 * math.pi * v * t), .0285 * math.sin(2 * math.pi * v * t), .079 + .168 * t) + o for t in np.linspace(0, 1, n)]
    P("mola", tubo(pt, .0052, 10))


def mestre(ENC):
    """Cilindro mestre dianteiro do projeto, no guidão da foto."""
    import __main__ as c
    from mathutils import Matrix
    c.detalhada("freio-d-mestre", Matrix.Translation((1.002, -.174, 1.0405)), {"manete": "brilho", "parafuso": "prata", "tampa": "brilho", "": "fosco"}, 0.12, ("mola", "labio", "pistao", "pivo"))


# ---------- faixas: projetadas de lado sobre tanque, rabeta, máscara e protetor inferior ----------
FAIXAS = {   # (x, z) lidos na foto do lado direito; os nomes seguem o que muda de cor
    "faixa_tanque": [[(.572, .853), (.586, .870), (.702, .890), (.735, .886), (.862, .847), (.866, .834), (.742, .857), (.642, .838)]],
    "faixa_bico": [[(1.066, .790), (1.090, .768), (1.152, .726), (1.108, .742)]],
    "faixa_rabeta": [[(.026, .838), (.090, .800), (.190, .762), (.262, .768), (.312, .727), (.262, .722), (.196, .726), (.135, .752)]],
    "faixa_baixa": [[(.868, .772), (.925, .784), (.905, .738), (.848, .752)], [(.940, .786), (.998, .778), (.978, .726), (.920, .734)], [(1.013, .776), (1.066, .766), (1.050, .708), (.993, .722)]],
    "fosco": [[(.862, .872), (.950, .806), (.938, .792), (.880, .818)]],
}


def faixas(P, SAIDA, L, RT, RD):
    pint = bvh(SAIDA["pintura"]); todos = bvh(SAIDA["pintura"] + SAIDA["fosco"] + SAIDA["mascara"])
    for nome, ps in FAIXAS.items():
        for pol in ps:
            for s in (1, -1):
                P(nome, decalque(pol, pint, de_lado(s), 0.0016 if nome != "fosco" else 0.0010))
    # vinco vermelho/azul da máscara e o protetor inferior
    masc = [(1.150, .930), (1.192, .906), (1.226, .878), (1.254, .842), (1.226, .852), (1.196, .876), (1.164, .910)]
    for s in (1, -1):
        P("faixa_mascara", decalque(masc, todos, de_lado(s), 0.0016))
        P("quilha_frente", decalque([(.795, .262), (.872, .284), (.924, .250)], todos, de_lado(s), 0.0016))
        P("quilha", decalque([(.618, .283), (.760, .262), (.795, .259), (.912, .248), (.812, .224), (.735, .243)], todos, de_lado(s), 0.0016))
    # filete no aro, dos dois lados
    for cx, r, g0, g1 in ((0, RT, 60, 125), (L, RD, -20, 40)):
        for s in (1, -1):
            V = [(cx + q * math.cos(a), s * y, r + q * math.sin(a)) for a in np.radians(np.linspace(g0, g1, 30)) for q, y in ((.2055, .0385 if cx else .046), (.2145, .0385 if cx else .046))]
            P("faixa_aro", (np.array(V), [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(29)]))
