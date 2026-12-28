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


def dobra(G, nu, nv, qu=(), qv=()):
    """Como `grade`, mas a superfície dobra em quina viva nas linhas `qu` e nas colunas `qv` (índices dos pontos de controle), sem prega."""
    def f(P, n, ks):
        m = len(P) - 1; ks = [0] + sorted(k for k in ks if 0 < k < m) + [m]; out = [P[:1]]
        for a, b in zip(ks, ks[1:]):
            out.append(catmull(P[a:b + 1], max(2, round((n - 1) * (b - a) / m) + 1))[1:])
        return np.concatenate(out)
    G = np.asarray(G, float); A = np.stack([f(G[:, j], nu, qu) for j in range(G.shape[1])], 1); B = np.stack([f(l, nv, qv) for l in A]); nu, nv = B.shape[:2]
    return B.reshape(-1, 3), [[i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j] for i in range(nu - 1) for j in range(nv - 1)]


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


def tudo(por, SAIDA, ENC):
    global SAIDA_; SAIDA_ = SAIDA
    L, RT, RD = ENC["entreEixos"], ENC["raioT"], ENC["raioD"]
    P = lambda acab, *ms: [por(acab, *m) for m in ms]
    dois = lambda m: (m, espelho(m))
    import casca_ug2_detalhe as d
    import casca_ug2_mecanica as m
    import casca_ug2_corpo as corpo
    corpo.tudo(P, dois, SAIDA)
    pneus(P, L, RT, RD); garfo(P, L, RD); guidao(P, dois); d.farol(P, dois); d.paralama(P, dois, L, RD); traseira(P, dois); d.lanterna(P, SAIDA)
    d.amortecedor(P, ENC); m.tudo(P, RT); d.corpo(P, SAIDA); d.esticador(P, SAIDA, ENC); d.tampa_tanque(P, SAIDA); faixas(P, SAIDA, L, RT, RD)
    mestre(ENC)


# ---------- rodas ----------
def pneus(P, L, RT, RD):
    import casca_ug2_detalhe as d
    for cx, raio, larg, sul in ((0, RT, 0.130, 44), (L, RD, 0.100, 54)):
        d.pneu(P, cx, raio, larg, sul)
        # cubo da roda, com eixo
        c = (cx, 0, raio); h = 0.042 if cx else 0.05
        if not cx:
            P("aro", revolucao([(0.012, -h), (0.040, -h), (0.050, -h + 0.012), (0.056, 0), (0.050, h - 0.012), (0.040, h), (0.012, h)], c, n=48))
        else:                                                                  # dianteiro: disco chato, cinco braços que juntam os raios dois a dois e bolsos escuros (foto do dono)
            h = 0.034; P("aro", revolucao([(0.012, -h), (0.052, -h), (0.057, -h + 0.005), (0.057, h - 0.005), (0.052, h), (0.012, h)], c, n=60))
            for k in range(5):
                g = math.radians(63 + 72 * k); e, f = R(math.cos(g), 0, math.sin(g)), R(-math.sin(g), 0, math.cos(g)); q = lambda r, w, y: [R(*c) + e * r + f * w * a + R(0, y * b, 0) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
                P("aro", loft([q(0.040, 0.020, h - 0.004), q(0.060, 0.021, h - 0.006), q(0.074, 0.0245, 0.017), q(0.080, 0.0245, 0.012)], 0.003))
                g += math.radians(36); e, f = R(math.cos(g), 0, math.sin(g)), R(-math.sin(g), 0, math.cos(g))
                for s in (1, -1):
                    P("sulco", (np.array([R(*c) + e * r + f * w + R(0, s * (h + 0.0006), 0) for r, w in ((0.024, -0.004), (0.024, 0.004), (0.043, 0.015), (0.048, 0.009), (0.049, 0), (0.048, -0.009), (0.043, -0.015))]), [list(range(7))]))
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
    P("fosco", *dois(tubo([G(0.192, 0.0, 0.004), G(0.192, 0.052, 0.004), R(0.976, 0.195, 1.110), R(0.976, 0.215, 1.135), R(0.9715, 0.264, 1.1585), R(0.9655, 0.279, 1.166)], [0.013, 0.0125, 0.0105, 0.0100, 0.0112, 0.0112], 16, 40)))
    n_ = 34; P("borracha", *dois(tubo([R(.9718 - .0063 * u, .2615 + .0180 * u, 1.1573 + .0090 * u) for u in np.linspace(0, 1, n_)], [.0132 + .0030 * (.5 + .5 * math.sin(u * 3 * 2 * math.pi)) for u in np.linspace(0, 1, n_)], 28)))
    P("fosco", *dois(tubo([R(.9755, .222, 1.1385), R(.9752, .223, 1.1390), R(.9720, .261, 1.1570)], [.0112, .0122, .0165], 28)))          # luva cônica abaixo da sanfona
    # casca do espelho: contorno lido na giro-01 (metade direita) e no anúncio JL231601; costas abauladas, com a colher que sai da gola
    from casca_ug2_detalhe import arredonda
    f = arredonda([(.289, 1.199), (.342, 1.234), (.414, 1.217), (.4235, 1.203), (.4245, 1.167), (.404, 1.156), (.308, 1.148), (.296, 1.166)], .014, 6); c = R(np.mean([a for a, _ in f]), np.mean([b for _, b in f]))
    an = lambda x, k, giro=-0.28: [R(x + (a - c[0]) * giro * k, c[0] + (a - c[0]) * k, c[1] + (b - c[1]) * k) for a, b in f]
    P("fosco", *dois(loft([an(.9195, .955), an(.9200, .985), an(.9225, 1.0), an(.9270, .985), an(.9325, .94), an(.9380, .86), an(.9430, .73), an(.9465, .54), an(.9485, .32), an(.9490, .10)]))); P("espelho", *dois(loft([an(.9182, .915), an(.9200, .930)])))
    # colher das costas: nasce redonda no anel da gola, alarga e morre em ponta redonda no meio da casca, com friso em volta (anúncio JL231601)
    col = [(.2850, 1.1690, .0152, .0152, .9630), (.2920, 1.1722, .0170, .0160, .9610), (.3040, 1.1765, .0200, .0165, .9575), (.3200, 1.1805, .0225, .0160, .9540), (.3380, 1.1838, .0220, .0140, .9510), (.3540, 1.1855, .0180, .0105, .9490), (.3650, 1.1862, .0110, .0065, .9475), (.3700, 1.1864, .0040, .0025, .9465)]
    q = lambda y, z, h, p, x: [R(x + p * math.sin(g), y, z + h * math.cos(g)) for g in np.linspace(0, 2 * math.pi, 28, endpoint=False)]
    P("fosco", *dois(loft([q(*c_) for c_ in catmull(R(*col), 30)])))
    P("fosco", *dois(tubo([R(.9652, .2795, 1.1663), R(.9650, .2800, 1.1665), R(.9632, .2850, 1.1690), R(.9630, .2855, 1.1692)], [.0140, .0172, .0172, .0150], 28)))          # anel da gola


# ---------- máscara, farol, painel, piscas ----------
def pisca(P, dois, a, v, olha):
    """Pisca de haste curta: sanfona, corpo em ponta e lente. olha = +1: lente para a frente da moto; −1: para trás."""
    f = lambda t: a + v * t; k = R(0, 0, 1)
    P("borracha", *dois(tubo([f(t) for t in (-.12, .0, .06, .10, .14, .18, .24)], [.011, .011, .0085, .0095, .0082, .0095, .008], 14)))
    e = lambda t, h, g: [f(t) + R(g * math.cos(w), 0, 0) + k * h * math.sin(w) for w in np.linspace(0, 2 * math.pi, 14, endpoint=False)]
    P("fosco", *dois(loft([e(.22, .008, .010), e(.36, .0125, .017), e(.62, .0135, .019), e(.86, .009, .013), e(1.0, .002, .003)])))
    P("pisca", *dois(loft([[p + R(olha * .004, 0, 0) for p in e(t, h, g)] for t, h, g in ((.36, .0095, .0165), (.62, .0105, .0185), (.84, .0070, .0125), (.90, .004, .008))])))


# ---------- traseira ----------
# braço treliçado do suporte de placa (giro-06 e giro-11): barra de cima, de baixo, pontas e diagonais (x, z, x, z, meia altura)
_nos = [(.030, .776), (-.030, .818), (-.052, .778), (-.080, .834), (-.100, .780), (-.128, .824), (-.146, .782), (-.172, .816), (-.190, .785), (-.212, .809)]
TRELICA = [(.034, .774, -.215, .787, .0045), (-.020, .815, -.078, .842, .0045), (-.078, .842, -.215, .812, .0045), (.034, .774, -.020, .815, .0060)] + [(*a, *b, .0048) for a, b in zip(_nos[1:], _nos[2:])]


def traseira(P, dois):
    b = lambda x, y0, y1, z0, z1: [(x, y0, z0), (x, y1, z0), (x, y1, z1), (x, y0, z1)]
    # viga do suporte de placa: caixa em cima, luz da placa, braço
    P("fosco", loft([b(-.352, -.040, .040, .798, .812), b(-.330, -.050, .050, .793, .822), b(-.250, -.054, .054, .790, .826), b(-.205, -.044, .044, .792, .814)], .005), *[loft([[(x + dx, y, z + dz) for dx, dz in ((0, -e), (0, e))][::1] + [(x2 + dx, y, z2 + dz) for dx, dz in ((0, e), (0, -e))] for y in (s * .046, s * .058)], .0008) for s in (1, -1) for x, z, x2, z2, e in TRELICA],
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
    # caixa escura sob a frente da rabeta
    sec = lambda x, w, z0, z1: [(x, y, z) for y, z in ((-w, z1), (-w, z0 + .030), (-w * .86, z0 + .008), (-w * .62, z0), (w * .62, z0), (w * .86, z0 + .008), (w, z0 + .030), (w, z1))]
    P("fosco", loft([sec(.150, .070, .712, .745), sec(.200, .086, .690, .745), sec(.262, .090, .668, .735), sec(.318, .090, .650, .725), sec(.352, .084, .650, .715)], .004))
    pisca(P, dois, R(-.248, .062, .806), R(-.004, .120, .004), -1)
    # pedaleiras do garupa, deitadas para trás ao longo do subquadro (giro-05), com frisos na borracha e a dobradiça embaixo
    eixo = R(-.050, 0, .080); eixo /= np.linalg.norm(eixo); o = R(.236, .208, .492); l = R(eixo[2], 0, -eixo[0]); q = lambda h, a, b: [o + eixo * h + l * a * i + R(0, b * j, 0) for i, j in ((-1, -.6), (-.6, -1), (.6, -1), (1, -.6), (1, .6), (.6, 1), (-.6, 1), (-1, .6))]
    P("borracha", *dois(loft([q(.004, .008, .010), q(.012, .011, .013), q(.070, .012, .014), q(.092, .010, .012), q(.100, .005, .007)], .001)), *[m for k in range(9) for m in dois(loft([q(.016 + .008 * k, .0125, .0155), q(.0195 + .008 * k, .0125, .0155)]))])
    P("prata", *dois(tubo([o + eixo * -.004 + R(0, -.016, 0), o + eixo * -.004 + R(0, .016, 0)], .0065, 14))); P("fosco", *dois(loft([[o + eixo * h + l * a * i + R(0, b, 0) for i, b in ((-1, -.052), (1, -.052), (1, .010), (-1, .010))] for h, a in ((-.024, .010), (-.004, .012))], .003)))


def mestre(ENC):
    """Cilindro mestre dianteiro do projeto, no guidão da foto."""
    import __main__ as c
    from mathutils import Matrix
    c.detalhada("freio-d-mestre", Matrix.Translation((1.002, -.174, 1.0405)), {"manete": "brilho", "parafuso": "prata", "tampa": "brilho", "": "fosco"}, 0.12, ("mola", "labio", "pistao", "pivo"))


# ---------- faixas: projetadas de lado sobre tanque, rabeta, máscara e protetor inferior ----------
FAIXAS = {   # (x, z) lidos na foto do lado direito; os nomes seguem o que muda de cor
    "faixa_tanque": [[(.574, .856), (.587, .869), (.702, .896), (.722, .896), (.864, .854), (.872, .8365), (.757, .8605), (.744, .8605), (.645, .8375)]],
    "faixa_bico": [[(1.058, .803), (1.100, .779), (1.123, .763), (1.148, .7385), (1.095, .765)]],
    "faixa_rabeta": [[(.028, .846), (.120, .807), (.207, .779), (.270, .779), (.317, .7345), (.235, .734), (.185, .742), (.110, .786)]],
"faixa_baixa": [[(.852, .7615), (.926, .7835), (1.062, .7625), (1.040, .7385), (.900, .7500)], [(.905, .7385), (1.043, .7265), (1.084, .7540), (1.112, .7400), (1.068, .7040), (.936, .7130)]],
}


def faixas(P, SAIDA, L, RT, RD):
    pint = bvh(SAIDA["pintura"]); todos = bvh(SAIDA["pintura"] + SAIDA["fosco"] + SAIDA["mascara"])
    for nome, ps in FAIXAS.items():
        for pol in ps:
            for s in (1, -1):
                P(nome, decalque(pol, pint, de_lado(s), 0.0013, 0.0034))
    # filete no aro, dos dois lados
    for cx, r, g0, g1 in ((0, RT, 60, 125), (L, RD, -20, 40)):
        for s in (1, -1):
            V = [(cx + q * math.cos(a), s * y, r + q * math.sin(a)) for a in np.radians(np.linspace(g0, g1, 30)) for q, y in ((.2055, .0385 if cx else .046), (.2145, .0385 if cx else .046))]
            P("faixa_aro", (np.array(V), [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(29)]))
