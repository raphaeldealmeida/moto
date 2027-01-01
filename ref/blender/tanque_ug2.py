"""P92 · Tanque de combustível interno da NS200 UG2, JL171116 (prancha 41, item 1): as duas metades estampadas, o flange de solda, o gargalo, a tomada do
sensor de nível, a sede da bomba, os suportes soldados e a ponte de trás.

Uso: blender -b --python-exit-code 1 --python ref/blender/tanque_ug2.py -- <saida.glb> <relatorio.json>
Fontes: anúncio MLB-8110191802 da ChapaMotoParts (cinco fotos da peça usada, 2025-2026) e prancha 41 da UG2. Pontos marcados nas cinco fotos (furos,
bocas, prisioneiros, pontas) deram juntos a câmera de cada foto e o lugar de cada ponto (quase todos com erro abaixo de 1,5 pixel); o contorno do flange, traçado em cada foto e levado
ao plano da solda, coincide entre as cinco a menos de uns 5 mm. As cotas daqui saem dessas câmeras. O corpo é simétrico por
suposição, menos o fundo, cujo lado direito foi ajustado às silhuetas das fotos 1 e 5.
Escala conferida pelo volume (P125): 12,16 L até o tubo da boca, para os 12 L dos manuais; o erro fica em uns 1 %, e não 4 %.
Escala: os seis furos de M5 da tampa caem num círculo de raio 44,6 mm; a tampa já lida em outro anúncio dá 43,5. Daí o fator ESCALA. Não é medida.
Referencial (mm): origem no centro da boca do gargalo, na altura da borda; X para a frente da moto; Y para a esquerda; Z para cima, perpendicular ao plano da solda.

O casco é uma função de distância: parede que segue uma curva de controle na planta, com saída de estampo, e duas alturas (topo e fundo) por estações em X. Rebaixos,
platô, coxins e vincos entram nessas alturas, com transição suave: são parte da mesma superfície.
"""
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from solidos import *  # noqa: E402,F401,F403

SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]
ZS = -103.7                                                               # plano da solda
ESCALA = .975                                                             # as cotas abaixo estão na escala das câmeras; esta as leva a milímetros (tampa do tanque)
CHAPA = 1.2                                                               # espessura da chapa (suposta)
BOMBA, SENSOR = (50.5, -1.5), (-190.0, 0.0)


# ---------- contas ----------
def rampa(v, a, b):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def suave(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k / 4


def forte(a, b, k):
    return -suave(-a, -b, k)


def curva(pts, n=10):
    """Curva lisa que passa pelos pontos (Catmull-Rom)."""
    P = [np.array(p, float) for p in pts]; P = [2 * P[0] - P[1], *P, 2 * P[-1] - P[-2]]; out = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        out += [.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for t in np.arange(n) / n]
    return np.array(out + [P[-2]])


def fechada(meia):
    """Contorno inteiro a partir da metade esquerda, de trás para a frente, simétrico em Y."""
    a = [(x, -y) for x, y in meia[1:3]][::-1]; b = [(x, -y) for x, y in meia[-3:-1]][::-1]          # vizinhos espelhados: tangente certa no eixo
    c = curva(a + list(meia) + b, 24)[48:-48]; return np.concatenate([c, c[-2:0:-1] * [1, -1]])


def estacoes(tab, lisa=6.0):
    """Curva por estações [(x, valor)], amaciada."""
    X = np.arange(-330, 231, 1.0); v = np.interp(X, [p[0] for p in tab], [p[1] for p in tab]); g = np.exp(-.5 * (np.arange(-24, 25) / lisa) ** 2); g /= g.sum()
    v = np.convolve(np.pad(v, 24, mode="edge"), g, "valid"); return lambda x: np.interp(x, X, v)


class Planta:
    """Distância com sinal até um contorno fechado na planta, tabelada numa malha de 1,5 mm."""
    def __init__(s, C):
        s.o, s.p = np.array([-330., -200.]), 1.5; x = s.o[0] + s.p * np.arange(374); y = s.o[1] + s.p * np.arange(268); P = np.stack(np.meshgrid(x, y, indexing="ij"), -1).reshape(-1, 2)
        A, B = C, np.roll(C, -1, 0); D = np.full(len(P), 1e9); dentro = np.zeros(len(P), bool)
        for a, b in zip(A, B):
            e = b - a; w = P - a; t = np.clip((w @ e) / (e @ e + 1e-12), 0, 1); D = np.minimum(D, ((w - t[:, None] * e) ** 2).sum(1))
            c = (a[1] > P[:, 1]) != (b[1] > P[:, 1]); dentro ^= c & (P[:, 0] < (b[0] - a[0]) * (P[:, 1] - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
        s.T = (np.sqrt(D) * np.where(dentro, -1, 1)).reshape(len(x), len(y))

    def __call__(s, x, y):
        u = np.clip((x - s.o[0]) / s.p, 0, 372.99); v = np.clip((y - s.o[1]) / s.p, 0, 266.99); i, j = u.astype(int), v.astype(int); a, b = u - i, v - j; T = s.T
        return (T[i, j] * (1 - b) + T[i, j + 1] * b) * (1 - a) + (T[i + 1, j] * (1 - b) + T[i + 1, j + 1] * b) * a


def capsula(x, y, z, a, b, r0, r1):
    a, b = np.array(a, float), np.array(b, float); e = b - a; t = np.clip(((x - a[0]) * e[0] + (y - a[1]) * e[1] + (z - a[2]) * e[2]) / (e @ e), 0, 1)
    return np.sqrt((x - a[0] - t * e[0]) ** 2 + (y - a[1] - t * e[1]) ** 2 + (z - a[2] - t * e[2]) ** 2) - r0 - t * (r1 - r0)


def ret(x, y, c, meio, r, giro=0.0):
    """Retângulo de cantos redondos na planta (distância)."""
    g = math.radians(giro); dx, dy = x - c[0], y - c[1]; u, v = np.abs(dx * math.cos(g) + dy * math.sin(g)) - meio[0] + r, np.abs(-dx * math.sin(g) + dy * math.cos(g)) - meio[1] + r
    return np.hypot(np.maximum(u, 0), np.maximum(v, 0)) + np.minimum(np.maximum(u, v), 0) - r


def faixa(x, y, a, b, ra, rb):
    e = (b[0] - a[0], b[1] - a[1]); t = np.clip(((x - a[0]) * e[0] + (y - a[1]) * e[1]) / (e[0] ** 2 + e[1] ** 2), 0, 1); return np.hypot(x - a[0] - t * e[0], y - a[1] - t * e[1]) - ra - t * (rb - ra)


# ---------- casco ----------
PE = fechada([(-252, 0), (-251.5, 25), (-248, 42), (-239, 53), (-223, 61), (-200, 72), (-146, 89), (-82, 102), (-67, 107), (-24, 118), (10, 126), (36, 130.5), (68, 130), (89, 129), (103, 126), (114, 121), (123, 112), (130, 100), (135.5, 86), (140, 68), (145, 45), (148, 20), (148.5, 0)])
PLANTA = Planta(PE)
PLATO = Planta(fechada([(-215, 0), (-213, 28), (-200, 44), (-151, 54), (-101, 59), (-61, 69), (-19, 80), (14, 83), (38, 78), (55, 66), (67, 47), (75, 24), (77, 0)]))
TOPO = estacoes([(-275, -54), (-252, -46.5), (-239, -42), (-224, -36), (-206, -28), (-190, -21), (-170, -11), (-158, -6), (-146, -2.5), (-100, 3), (-50, 6), (0, 6), (40, 3), (75, -3), (90, -7), (160, -30)], 4)
OMBRO = estacoes([(-275, -54), (-252, -46.5), (-239, -42), (-224, -36.5), (-206, -29), (-190, -22), (-170, -15), (-158, -12), (-146, -10), (-130, -8.5), (-100, -5), (-50, -1), (0, .5), (40, -4), (75, -13), (100, -20), (125, -29), (140, -37), (165, -50)], 5)
_f = [(-275, -140), (-245, -152), (-231, -160), (-216, -169), (-192, -186), (-180, -192.5), (-137, -213), (-114, -223)]                  # rampa de trás, comum às duas linhas do fundo
FUNDO = estacoes(_f + [(-92, -236), (-80, -245), (-66, -235), (-50, -223), (-34, -216), (-15, -218), (10, -221.5), (43, -220), (95, -217), (115, -213), (160, -205)], 4)     # beiras: patamar, reentrância e o ponto mais baixo
MEIO = estacoes(_f + [(-92, -230), (-76, -231), (-55, -225), (-36, -219), (10, -216.5), (115, -213), (160, -205)], 16)                     # no meio a quina é uma curva larga
SAI_CIMA = estacoes([(-260, .02), (-225, .09), (-60, .085), (60, .11), (150, .13)], 10)
SAI_BAIXO = estacoes([(-270, .06), (-220, .11), (-150, .13), (-82, .15), (-62, .06), (-36, .03), (10, .05), (45, .09), (150, .12)], 7)
COXINS = [(-30, -1), (-83, -56), (-137, -111)]                              # três chapinhas altas no ombro: borda de trás e da frente (foto 3)
VINCOS = [(-1, .1), (-51, .14), (-117, .03)]                              # três vincos finos na parede de cima: X no alto e o quanto recuam por mm

LADO = estacoes([(-150, 0), (-120, -4), (-100, -11), (-82, 6), (-66, 4), (-50, -4.5), (-32, -10), (-10, -7), (20, -2.5), (50, 8), (85, -4), (110, 0)], 6)     # o lado direito do fundo não é o espelho do esquerdo (silhuetas das fotos 1 e 5)


def coxins(x, z):
    return 1.6 * rampa(z, -36, -16) * sum(rampa(x, a - 2.2, a + 2.2) * (1 - rampa(x, b - 2.2, b + 2.2)) for a, b in COXINS)


def vincos(x, z):
    return 1.5 * rampa(z, -90, -72) * (1 - rampa(z, -16, -8)) * sum(np.exp(-((x - a - k * (z + 14)) / 1.7) ** 2) for a, k in VINCOS)


def topo(x, y):
    a = np.abs(y); q = PLATO(x, y); h = OMBRO(x) + 1 - .035 * np.maximum(a - 62, 0); h = h + (TOPO(x) - h) * rampa(-q, -5, 5.5)
    h = h + (-2.0 - h) * (1 - rampa(np.hypot(x + 4, y), 62, 69)) * rampa(h, -4, 1) - 1.9 * np.maximum(1 - np.abs(y - 3) / 5.5, 0) ** 1.3 * rampa(x, 50, 60) * (1 - rampa(x, 62, 82))     # assento rebaixado do gargalo e o bico de escorrer
    h = h - .9 * (1 - rampa(ret(x, y, (-105, 28), (23, 21), 6), -1, 1)) - .9 * (1 - rampa(ret(x, y, (-106, -27), (22, 20), 6), -1, 1))     # dois rebaixos retangulares
    return h + .6 * (1 - rampa(ret(x, a, (14, 87), (13, 12), 5, -20), -3, 3))


def sulcos(x, y):
    """Ressaltos do fundo: duas cápsulas compridas e um J."""
    s = np.minimum(faixa(x, y, (-146, -47), (-66, -54), 9, 9), faixa(x, y, (-160, -13), (-70, -11), 9, 9))
    return np.minimum(s, suave(faixa(x, y, (-141, 21), (-160, 24), 9, 9), np.minimum(faixa(x, y, (-160, 24), (-167, 33), 9, 6.5), faixa(x, y, (-167, 33), (-169, 47), 6.5, 5)), 5))


def fundo(x, y):
    f = MEIO(x) + (FUNDO(x) - MEIO(x)) * rampa(np.abs(y), 30, 76)
    f = f + LADO(x) * rampa(-y, 25, 70); r = np.hypot(x - BOMBA[0], y - BOMBA[1]); f = f + (-215.6 - f) * (1 - rampa(r, 66, 108)); f = f - 2.4 * (1 - rampa(r, 57, 62))     # ressalto redondo sob a flange, que desce suave até a lateral
    a = 1 - rampa(sulcos(x, y), -3.6, 1.2); alto = np.where(y > 6, 1.0, .16 + .84 * (1 - rampa(x, -138, -104))) * (1 - rampa(x, -84, -62))     # as duas cápsulas morrem antes da quina, quase apagadas até a sede da bomba
    return f - 3.3 * a * alto


def cima(x, y, z):
    ys = np.abs(y); c = coxins(x, z) * rampa(ys, 64, 76); w = PLANTA(x, y) + SAI_CIMA(x) * (z - ZS) - c + vincos(x, z) - 3.2 * (1 - rampa(z, ZS, ZS + 9)) ** 2
    d = forte(w, (z - topo(x, y) - c) * .97, 12)
    return forte(d, -capsula(x, ys / 1.15, z, (83, 88, -9), (122, 90.5, -42), 31.5, 31.5), 9)      # as duas conchas da frente


def baixo(x, y, z):
    a = np.arctan2(np.abs(y), np.maximum(x + 20, 1e-3)); fr = (.85 + .15 * rampa(a, .2, .6)) * (1 - rampa(a, .5, 1.12))                       # a frente e, mais ainda, os cantos dela entram numa curva larga
    w = PLANTA(x, y) + (SAI_BAIXO(x) + .19 * fr) * (ZS - z) - 2.6 * (1 - rampa(ZS - z, 0, 8)) ** 2; w = w + 2.3 * np.exp(-((x + 174.5 + (z + 165) * .1) / 1.9) ** 2) * (y > 0) * rampa(z, -190, -182) * (1 - rampa(z, -152, -146)); return forte(w, (fundo(x, y) - z) * .95, 14 + 30 * fr)     # com o vinco curto da parede esquerda


# ---------- malha a partir da função ----------
def rede(f, lo, hi, p, triangulos, passos=5):
    """Rede de superfície (um vértice por célula cortada), alívio e volta de cada vértice à superfície."""
    n = [int((b - a) / p) + 2 for a, b in zip(lo, hi)]; ax = [a + p * np.arange(k) for a, k in zip(lo, n)]; G = np.meshgrid(*ax, indexing="ij"); V = np.concatenate([f(*(g[i:i + 24] for g in G)) for i in range(0, n[0], 24)])
    neg = V < 0; m = [k - 1 for k in n]; cel = np.zeros(m + [3]); q = np.zeros(m); fat = lambda c: tuple(slice(c[a], m[a] + c[a]) for a in range(3))
    for c in [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]:
        for a in range(3):
            if c[a] == 0:
                e = list(c); e[a] = 1; va, vb = V[fat(c)], V[fat(e)]; t_ = (va < 0) != (vb < 0); t = np.where(t_, va / np.where(t_, va - vb, 1), 0)
                for b in range(3):
                    cel[..., b] += t_ * (c[b] + (t if a == b else 0))
                q += t_
    tem = q > 0; ind = -np.ones(m, int); ind[tem] = np.arange(tem.sum()); P = (np.argwhere(tem) + cel[tem] / q[tem][:, None]) * p + np.array(lo); F = []
    for a in range(3):
        b, c = (a + 1) % 3, (a + 2) % 3; s, s2 = [slice(None)] * 3, [slice(None)] * 3; s[a], s2[a] = slice(0, -1), slice(1, None); I = np.argwhere(neg[tuple(s)] != neg[tuple(s2)]); I = I[(I[:, b] > 0) & (I[:, c] > 0) & (I[:, b] < m[b]) & (I[:, c] < m[c])]
        def viz(db, dc):
            J = I.copy(); J[:, b] -= db; J[:, c] -= dc; return ind[J[:, 0], J[:, 1], J[:, 2]]
        Q = np.stack([viz(1, 1), viz(0, 1), viz(0, 0), viz(1, 0)], 1); vira = ~neg[I[:, 0], I[:, 1], I[:, 2]]; Q[vira] = Q[vira][:, ::-1]; F.append(Q)
    me = bpy.data.meshes.new("s"); me.from_pydata(P.tolist(), [], np.concatenate(F).tolist()); me.update(); ob = bpy.data.objects.new("s", me); bpy.context.collection.objects.link(ob)
    crua = copia(ob); volta(ob, f, p); aplicar(ob, "TRIANGULATE")
    if len(ob.data.polygons) > triangulos:
        aplicar(ob, "DECIMATE", ratio=triangulos / len(ob.data.polygons)); volta(ob, f, p * .6)
    for vez in range(5):                                                  # célula com duas paredes ou lasca: refaz a casca fechada, com menos ajuste a cada vez
        if limpa(ob) == 0:
            break
        bpy.data.objects.remove(ob); ob = copia(crua); aplicar(ob, "REMESH", mode="VOXEL", voxel_size=p * .7, adaptivity=0); volta(ob, f, p * .5, max(0, 3 - vez)); aplicar(ob, "SMOOTH", factor=.5, iterations=vez)
        aplicar(ob, "TRIANGULATE"); aplicar(ob, "DECIMATE", ratio=min(1, triangulos / len(ob.data.polygons)))
    bpy.data.objects.remove(crua); return ob


def limpa(ob):
    """Tira lascas (arestas quase nulas) sem abrir a malha; devolve quantas arestas ficaram abertas."""
    aplicar(ob, "WELD", merge_threshold=.03); bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.dissolve_degenerate(bm, dist=.02, edges=bm.edges[:]); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(ob.data); bm.free(); return abertas(ob)


def sem_lascas(ob):
    """Depois dos cortes: tira os triângulos sem área com a maior tolerância que ainda deixa a malha fechada."""
    for tol in (.02, .01, .006, .003, .0015):
        o = copia(ob); aplicar(o, "WELD", merge_threshold=tol); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.dissolve_degenerate(bm, dist=tol, edges=bm.edges[:]); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()
        if abertas(o) == 0:
            bpy.data.objects.remove(ob); print("lascas", tol); return o
        bpy.data.objects.remove(o)
    print("lascas ficaram"); return ob


def volta(ob, f, p, n=5):
    P = np.array([v.co[:] for v in ob.data.vertices]); e = .05
    for _ in range(n):
        g = np.stack([f(*(P + e * np.eye(3)[a]).T) - f(*(P - e * np.eye(3)[a]).T) for a in range(3)], -1) / (2 * e); P = P - np.clip(f(*P.T)[:, None] * g / np.maximum((g * g).sum(1, keepdims=True), .3), -.3 * p, .3 * p)
    ob.data.vertices.foreach_set("co", P.astype(np.float32).ravel()); ob.data.update()


def acha(f, o, d, t0=2, t1=110):
    """Primeiro ponto em que a função muda de sinal ao longo de cada reta o + t d (de dentro para fora) e a normal ali."""
    T = np.linspace(t0, t1, 240); P = o[None] + T[:, None, None] * d[None]; v = f(P[..., 0], P[..., 1], P[..., 2]) > 0; i = np.clip(v.argmax(0), 1, None); a, b = T[i - 1], T[i]
    for _ in range(14):
        m = (a + b) / 2; Q = o + m[:, None] * d; k = f(*Q.T) > 0; a, b = np.where(k, a, m), np.where(k, m, b)
    Q = o + ((a + b) / 2)[:, None] * d; g = np.stack([f(*(Q + .3 * np.eye(3)[a]).T) - f(*(Q - .3 * np.eye(3)[a]).T) for a in range(3)], -1); return Q, g / np.linalg.norm(g, axis=1, keepdims=True)


def placa(f, reta, contorno, centro, alto=1.4, dentro=.8, furo=0.0, na=40, nr=5):
    """Chapa fina soldada que acompanha o casco. `reta(u, v)` dá a origem e a direção que levam um ponto do desenho plano ao casco; `contorno(u, v)` é a distância
    até a borda; a malha é polar em volta de `centro` (com `furo` no meio)."""
    A = 2 * np.pi * np.arange(na) / na; S = np.arange(furo + 1, 90, .25); C = contorno(centro[0] + np.cos(A)[:, None] * S, centro[1] + np.sin(A)[:, None] * S) > 0; Rb = S[C.argmax(1)]
    t = np.linspace(0, 1, nr); R = [furo + (Rb - furo) * k for k in t] if furo else [np.maximum(Rb * k, .02) for k in t]; R += [Rb + .5]; H = [alto] * nr + [alto - .6]
    H[0] = alto; pts = np.concatenate([np.stack([centro[0] + np.cos(A) * r, centro[1] + np.sin(A) * r], 1) for r in R]); Q, N = acha(f, *reta(pts[:, 0], pts[:, 1])); h = np.repeat(H, na)[:, None]
    cima_, baixo_ = Q + N * h, Q - N * dentro; n = len(Q); i = lambda r, k: r * na + k % na; nR = len(R); fs = []
    for r in range(nR - 1):
        for k in range(na):
            q = [i(r, k), i(r + 1, k), i(r + 1, k + 1), i(r, k + 1)]; fs += [q, [v + n for v in q[::-1]]]
    for k in range(na):
        fs.append([i(nR - 1, k), i(nR - 1, k) + n, i(nR - 1, k + 1) + n, i(nR - 1, k + 1)])
        if furo:
            fs.append([i(0, k), i(0, k + 1), i(0, k + 1) + n, i(0, k) + n])
    if not furo:
        fs += [list(range(na))[::-1], [k + n for k in range(na)]]
    return malha([tuple(v) for v in np.concatenate([cima_, baixo_])], fs)


por_cima = lambda u, v: (np.stack([u, v, np.full(u.shape, -90.)], 1), np.tile([0., 0, 1], (len(u), 1)))          # desenho na planta (x, y)
de_lado = lambda u, v: (np.stack([u, np.full(u.shape, 30.), v], 1), np.tile([0., 1, 0], (len(u), 1)))             # desenho de lado (x, z)
de_frente = lambda u, v: (np.stack([np.full(u.shape, 108.), u, np.full(u.shape, -66.)], 1), np.stack([np.cos(v / 45), 0 * v, np.sin(v / 45)], 1))     # desenho (y, giro em volta da quina da frente)
de_tras = lambda u, v: (np.stack([np.full(u.shape, -225.), u, np.full(u.shape, -80.)], 1), np.stack([-np.cos(v / 38), 0 * v, np.sin(v / 38)], 1))


def folha(G, esp):
    """Chapa dobrada: grade de pontos (linhas x colunas) no meio da espessura, engrossada pelas normais."""
    G = np.asarray(G, float); du, dv = np.gradient(G, axis=0), np.gradient(G, axis=1); N = np.cross(du, dv); N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-9); a, b = G + N * esp / 2, G - N * esp / 2
    n, m = G.shape[:2]; vs = [tuple(v) for v in np.concatenate([a.reshape(-1, 3), b.reshape(-1, 3)])]; k = n * m; i = lambda r, c: r * m + c; fs = []
    for r in range(n - 1):
        for c in range(m - 1):
            q = [i(r, c), i(r, c + 1), i(r + 1, c + 1), i(r + 1, c)]; fs += [q, [v + k for v in q[::-1]]]
    borda = [i(0, c) for c in range(m)] + [i(r, m - 1) for r in range(1, n)] + [i(n - 1, c) for c in range(m - 2, -1, -1)] + [i(r, 0) for r in range(n - 2, 0, -1)]
    fs += [[p, q, q + k, p + k] for p, q in zip(borda, borda[1:] + borda[:1])]; o = malha(vs, fs)
    if volume(o) < 0:
        o.data.flip_normals()
    return o


def dobra(pts, raio, n=5):
    """Linha com as quinas em arco; `raio` vale para todas ou vem uma por quina."""
    P = [np.array(p, float) for p in pts]; out = [P[0]]; rr = raio if isinstance(raio, (list, tuple)) else [raio] * (len(P) - 2)
    for a, b, c, r in zip(P, P[1:], P[2:], rr):
        u, v = (a - b) / np.linalg.norm(a - b), (c - b) / np.linalg.norm(c - b); t = min(r * math.tan((math.pi - math.acos(np.clip(u @ v, -1, 1))) / 2), .48 * np.linalg.norm(a - b), .48 * np.linalg.norm(c - b)); p, q = b + u * t, b + v * t
        out += [(1 - s) ** 2 * p + 2 * s * (1 - s) * b + s * s * q for s in np.linspace(0, 1, n + 1)]
    return np.array(out + [P[-1]])


def fita(pts, lado, larg, esp, redonda=(0, 0), raio=4, desloca=0, cols=3, passo=6.0):
    """Tira de chapa ao longo de uma linha dobrada. `larg`: largura fixa ou [(fração do comprimento, largura), ...]; `redonda`: raio das pontas (0 = reta)."""
    L = dobra(pts, raio); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; T = s[-1]; S = set(s.tolist()) | set(np.linspace(0, T, max(2, int(T / passo))).tolist())
    for r, o in zip(redonda, (0, 1)):
        S |= {abs(o * T - r * (1 - math.cos(a))) for a in np.linspace(0, math.pi / 2, 7)} if r else set()
    S = np.array(sorted(S)); S = S[np.r_[True, np.diff(S) > 1e-3]]; C = np.stack([np.interp(S, s, L[:, k]) for k in range(3)], 1); W = np.full(len(S), larg / 2.) if np.isscalar(larg) else np.interp(S / T, [a for a, _ in larg], [b / 2 for _, b in larg])
    for r, d in zip(redonda, (S, T - S)):
        if r:
            m = d < r; W[m] = np.minimum(W[m], W[m] - r + np.sqrt(np.maximum(r * r - (r - d[m]) ** 2, 0)) + .15)
    lado = np.array(lado, float) / np.linalg.norm(lado); return folha(C[:, None] + (np.linspace(-1, 1, cols)[None, :, None] * W[:, None, None] + desloca) * lado, esp)


def eixo_cil(c, d, r, h0, h1, n=24):
    d = Vector(d).normalized(); c = Vector(c); return ligar(c + d * h0, c + d * h1, r, n)


def torno(perfil, c=(0, 0, 0), d=(0, 0, 1), n=72):
    """Sólido de revolução de um perfil fechado [(raio, altura)], em volta de `d`."""
    m = len(perfil); vs = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), h) for i in range(n) for r, h in perfil]
    ob = malha(vs, [[i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(n) for j in range(m)])
    ob.data.transform(Matrix.Translation(c) @ Vector(d).to_track_quat("Z", "X").to_matrix().to_4x4()); return ob


def pino(perfil, c, d=(0, 0, 1), n=14):
    """Pino maciço de perfil [(raio, altura)], com pontas fechadas."""
    ob = solido([(circ(r, n=n), h) for r, h in perfil]); ob.data.transform(Matrix.Translation(c) @ Vector(d).to_track_quat("Z", "X").to_matrix().to_4x4()); return ob


def rosca(r, h0, h1, passo=1.25, fundo_=.35):
    return [q for h in np.arange(h0, h1 - passo * .5, passo) for q in ((r - fundo_, float(h)), (r, float(h) + passo / 2))] + [(r - .6, float(h1))]


def cordao(pts, r, ruido=.12, n=8):
    """Cordão de solda."""
    P = curva(pts, 3); ob = tubo([tuple(p) for p in P], r, n); rng = np.random.default_rng(len(pts) + int(abs(P[0][0])))
    V = np.array([v.co[:] for v in ob.data.vertices]); V += rng.normal(0, ruido, V.shape); ob.data.vertices.foreach_set("co", V.astype(np.float32).ravel()); ob.data.update(); return ob


def junta(obs):
    """Peças soldadas que não se cortam: ficam na mesma malha, cada uma fechada."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); return obs[0]


def espelho(ob):
    o = copia(ob); o.data.transform(Matrix.Scale(-1, 4, (0, 1, 0))); o.data.flip_normals(); return o


# ---------- metades do casco ----------
def faixa_z(f, z0, z1):
    return lambda x, y, z: np.maximum(f(x, y, z), np.maximum(z0 - z, z - z1))


L0, H0 = (-258, -140), (156, 140)
NZ = np.array([-.377, 0, 1.0]); NZ /= np.linalg.norm(NZ)                          # normal do topo na tomada do sensor
CS = (SENSOR[0], 0, float(topo(np.array([SENSOR[0]]), np.array([0.]))[0]))
fora_c = rede(faixa_z(cima, ZS, 99), (*L0, ZS - 3.7), (*H0, 16), 1.7, 21000)
fora_b = rede(faixa_z(baixo, -300, ZS), (*L0, -244), (*H0, ZS + 3.7), 1.55, 17500)
oco_c = rede(faixa_z(lambda x, y, z: cima(x, y, z) + CHAPA, ZS - 3, 99), (*L0, ZS - 7.3), (*H0, 16), 3.0, 3500)
oco_b = rede(faixa_z(lambda x, y, z: baixo(x, y, z) + CHAPA, -300, ZS + 3), (*L0, -244), (*H0, ZS + 7.3), 3.0, 3500)


def corte(ob, z, acima):
    """Volume da parte de um sólido acima ou abaixo de um plano horizontal."""
    o = copia(ob); comum(o, bloco((-400, -300, z), (400, 300, z + 400)) if acima else bloco((-400, -300, z - 400), (400, 300, z))); v = volume(o); bpy.data.objects.remove(o); return v


def bloco(a, b):
    return prisma([(a[0], a[1]), (b[0], a[1]), (b[0], b[1]), (a[0], b[1])], a[2], b[2])


VOLUME = (corte(oco_c, ZS, True) + corte(oco_b, ZS, False)) / 1e6 * ESCALA ** 3; ATE_A_BOCA = VOLUME - corte(oco_c, -30, True) / 1e6 * ESCALA ** 3     # cheio até a ponta de baixo do tubo da boca
print("VOLUME INTERNO (litros):", round(VOLUME, 2), "até o tubo da boca:", round(ATE_A_BOCA, 2))
menos(fora_c, oco_c, cil(46.5, -40, 30, (-5.5, 0), n=96), eixo_cil(CS, NZ, 18.5, -12, 12, 48)); menos(fora_b, oco_b, cil(28.2, -235, -190, BOMBA)); fora_c, fora_b = sem_lascas(fora_c), sem_lascas(fora_b)
pronta(fora_c, "casco_cima"); pronta(fora_b, "casco_baixo"); NORMAIS = {"casco_cima": cima, "casco_baixo": baixo}

# ---------- flange da solda: duas abas, com a trilha da roldana ----------
ABA = fechada([(-264, 0), (-263.5, 22), (-259, 47), (-241, 68), (-214, 81), (-187, 89), (-164, 94), (-144, 99), (-112, 107), (-83, 115), (-54, 122), (-18, 132), (4, 138), (30, 143.5), (58, 145), (92, 144), (110, 140), (122, 134.5), (130, 128), (137.5, 112), (146, 95), (157.5, 72), (167.5, 52), (178.5, 27), (184.5, 14), (187, 0)])
def reamostra(C, n):
    C = np.vstack([C, C[:1]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; t = np.linspace(0, s[-1], n, endpoint=False); return np.stack([np.interp(t, s, C[:, k]) for k in (0, 1)], 1), s[-1]


DENTRO, PERIM = reamostra(PE, 470)
_t = np.roll(DENTRO, -1, 0) - np.roll(DENTRO, 1, 0); NOR = np.stack([_t[:, 1], -_t[:, 0]], 1); NOR /= np.linalg.norm(NOR, axis=1, keepdims=True)
NOR *= np.sign((NOR * (DENTRO - [-60, 0])).sum(1).mean())
_A = Planta(ABA); LARG = np.array([next((t for t in np.arange(2, 60, .25) if _A(np.array([p[0] + n[0] * t]), np.array([p[1] + n[1] * t]))[0] >= 0), 60) for p, n in zip(DENTRO, NOR)])
for _ in range(6):
    LARG = (np.roll(LARG, 1) + LARG * 2 + np.roll(LARG, -1)) / 4
FORA = DENTRO + NOR * LARG[:, None]; frente = DENTRO[:, 0] > 116                 # na aba da frente a borda de fora segue o seu próprio contorno, ponto a ponto
_i = np.where(frente)[0]; _g, _ = reamostra(ABA, 6000); _k = [int(np.argmin(((_g - FORA[k]) ** 2).sum(1))) for k in (_i[0], _i[-1])]; _sd = 1 if _k[1] > _k[0] else -1
FORA[_i] = _g[np.linspace(_k[0], _k[1], len(_i)).round().astype(int)]
sobe = lambda x: ZS + 8.0 * rampa(x, 134, 172)                             # a aba da frente sobe um pouco até o furo
vs = []
for i, (p, n, q) in enumerate(zip(DENTRO, NOR, FORA)):
    dente = .55 * (1 if i % 2 else -.45); beira = 2.6 * rampa(p[0], -205, -195) * (1 - rampa(p[0], -145, -135)) * (p[1] > 0); L = max(np.linalg.norm(q - p), 8.5); e = (q - p) / np.linalg.norm(q - p)
    perfil = [(-3, 1.4), (.8, 1.5), (2.6, 1.9), (3.4, 1.2 + dente * .5), (5.0, 1.2 + dente), (6.6, 1.2 + dente * .3), (7.8, 1.35)], [(-.5, 1.3), (0, .8), (0, 0), (beira, -.1), (beira, -1.1), (-.5, -1.6)], [(3, -1.8), (-3, -1.4)]
    P = [(p + n * u, h) for u, h in perfil[0]] + [(q + e * u, h) for u, h in perfil[1]] + [(p + n * u, h) for u, h in perfil[2]]; m = len(P); vs += [(a[0], a[1], float(sobe(a[0])) + h) for a, h in P]
N_ = len(DENTRO); fs = [[i * m + j, ((i + 1) % N_) * m + j, ((i + 1) % N_) * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(N_) for j in range(m)]
FURO = (169.0, 0); ab = malha(vs, fs)
mais(ab, torno([(5, -3.2), (16, -3.2), (17, -2.4), (17, 1.8), (16.4, 2.4), (5, 2.4)], (FURO[0], 0, float(sobe(FURO[0]))), (-.2, 0, 1), 48)); menos(ab, cil(6.4, ZS - 20, ZS + 40, FURO, n=40)); pronta(ab, "flange_solda")

# ---------- gargalo: copo soldado, aro dos seis furos da tampa, boca e tubo do dreno ----------
CX = -5.5; ANG = [math.radians(a) for a in (47, 95, 137, 223, 266, 311)]
VIRA = Matrix.Translation((CX, 0, 0)) @ Matrix.Rotation(math.radians(1.8), 4, "Y"); furos = [(44.6 * math.cos(a), 44.6 * math.sin(a)) for a in ANG]
copo = torno([(24.5, -10), (45, -10), (48, -9), (49.4, -5), (49.8, 5.6), (50.6, 7), (52.4, 7), (53.4, 5.8), (53.8, 1.5), (57, -2), (60, -3.2), (60, -4.4), (56, -6), (54, -12), (24.5, -12)], n=84)
ARO = [(-180, 50.2), (-163, 50.2), (-158, 47), (-150, 42.5), (-140, 39.5), (-130, 43), (-119, 45), (-107, 46), (-97, 42.5), (-91, 41), (-86, 42), (-78, 47), (-70, 47.5), (-61, 46), (-52, 41), (-46, 40.6), (-40, 41.5), (-24, 45), (-4, 48), (22, 44.5),
       (33, 41.5), (44, 40), (52, 40.2), (66, 43.5), (77, 43), (90, 39.6), (97, 39), (105, 43.5), (118, 46), (125, 44), (133, 39.5), (140, 39.5), (148, 41.5), (160, 42), (164, 49), (168, 50.2), (180, 50.2)]     # beira de dentro, lida nas fotos 2 e 4: recortada, e aberta atrás
def aro(n=168):
    g = -180 + 360 * np.arange(n) / n; r = np.interp((g + 360 + 180) % 360 - 180, [a for a, _ in ARO], [b for _, b in ARO]) + .25 * np.sin(g * .9) * np.sin(g * .37); return [(q * math.cos(math.radians(a)), q * math.sin(math.radians(a))) for q, a in zip(r, g)]
de, fo = aro(), [(51.4 * math.cos(math.radians(-180 + 360 * i / 168)), 51.4 * math.sin(math.radians(-180 + 360 * i / 168))) for i in range(168)]; n = 168
vs = [(*p, h) for c, h in ((de, 4.6), (fo, 4.6), (fo, 2.6), (de, 2.6)) for p in c]
anel_ = malha(vs, [[k * n + i, k * n + (i + 1) % n, ((k + 1) % 4) * n + (i + 1) % n, ((k + 1) % 4) * n + i] for k in range(4) for i in range(n)])
menos(anel_, *[cil(2.1, 0, 9, q, n=20) for q in furos])
dreno = torno([(2.6, -10.5), (5.2, -10.5), (5.2, 1.5), (6.2, 2.2), (6.2, 5.4), (4.8, 6.2), (4.8, 9), (4.2, 9.6), (2.6, 9.6)], (-24.4, 18.5, 0), n=32); furo2 = torno([(2.7, -10.4), (6, -10.4), (6, -6), (5, -4.4), (2.7, -4.4)], (8, 39.5, 0), n=28)
pingo = [cordao([(50.5 * math.cos(math.radians(a + d)), 50.5 * math.sin(math.radians(a + d)), 6.6) for d in (-3, -1.5, 0, 1.5, 3)], 1.4, .12, 6) for a in (72, 110, 162, 197, 242)]     # pingos de solda entre o aro e o copo
peca = junta([copo, anel_, dreno, furo2] + pingo); peca.data.transform(VIRA); pronta(peca, "gargalo")
pronta(torno([(23.3, -30), (25, -30), (25, -2), (25.8, -1), (25.8, -.2), (25.3, .3), (24, .3), (23.4, -.5)], n=80), "boca")

# ---------- tomada do sensor de nível: reforço, colarinho e cinco prisioneiros ----------
E1 = np.cross([0, 1, 0], NZ); lugar = lambda u, v, h: Vector(np.array(CS) + E1 * u + np.array([0, 1, 0]) * v + NZ * h)
def chapa_sensor(x, y):
    u, v = (x - CS[0]) * 1.06, y; r = np.hypot(u, v); a = np.arctan2(v, u); return np.maximum(r - (39 + 4 * np.cos(4 * a) ** 2 + 7 * np.exp(-(((np.abs(a) - 2.36) / .2) ** 4)) + 5 * np.exp(-(((np.abs(a) - .75) / .16) ** 4))), np.abs(v) - 43)
pronta(placa(cima, por_cima, chapa_sensor, SENSOR, 1.9, .8, 19, 84, 5), "reforco_sensor")
pronta(torno([(16.5, -4), (18, -4), (18, 5), (20, 6.6), (22.5, 6), (25.5, 3.4), (28, 1.6), (31, 1.2), (31, 2.6), (28.6, 3), (26.2, 5), (23, 7.8), (20, 8.4), (17.4, 7.4), (16.5, 5.6)], CS, NZ, 60), "colarinho_sensor")
pris = []
for g in (0, 90, 180, 270, 318):
    u, v = 36.5 * math.cos(math.radians(g)), 36.5 * math.sin(math.radians(g)); c = lugar(u, v, 0)
    pris.append(pino([(4.4, -1), (4.4, 2.4), (2.6, 3), (2.6, 6)] + rosca(3.05, 6.2, 12.0), c, NZ))
pronta(junta(pris), "prisioneiros")

# ---------- sede da bomba ----------
FUROS_B = [(-88, 50.5), (-20, 44.5), (44, 51.5), (95, 51), (158, 44), (222, 51.5)]                                                      # ângulo e raio de cada furo, lidos na foto 5
def beira_b(a):
    d = [math.degrees(math.atan2(math.sin(math.radians(a - g)), math.cos(math.radians(a - g)))) for g, _ in FUROS_B]
    return 46.3 + .35 * math.sin(math.radians(a * 15)) + sum(max(q + 4.4 - 46.3, 1.2) * math.exp(-abs(k / 8.5) ** 2.2) for k, (_, q) in zip(d, FUROS_B))
lobo = [(beira_b(a) * math.cos(math.radians(a)) + BOMBA[0], beira_b(a) * math.sin(math.radians(a)) + BOMBA[1]) for a in np.arange(0, 360, 2.5)]
sede = solido([([(BOMBA[0] + (x - BOMBA[0]) * k, BOMBA[1] + (y - BOMBA[1]) * k) for x, y in lobo], z) for k, z in ((1, -216.6), (1, -218.9), (.992, -219.2))])
menos(sede, cil(28, -230, -200, BOMBA), *[cil(2.6, -225, -205, (BOMBA[0] + q * math.cos(math.radians(a)), BOMBA[1] + q * math.sin(math.radians(a))), n=16) for a, q in FUROS_B]); pronta(sede, "sede_bomba")
pb = []
for x, y in ((-64, -11), (-29, 58)):
    z = float(fundo(np.array([x]), np.array([y]))[0]); pb.append(pino([(4.6, -3), (4.6, 5), (3.7, 5.5), (3.7, 9.5), (4.5, 10), (4.5, 13), (3.7, 13.5), (3.7, 15.5)] + rosca(3.9, 15.7, 28.2, 1.25, .28), (x, y, z), (0, 0, -1), 12))
pronta(junta(pb), "prisioneiros_bomba")

# ---------- suportes da frente: reforço em U, dois grampos, barra e as duas buchas roscadas ----------
perna = placa(cima, de_frente, lambda u, v: ret(u, v, (46, 36), (18.5, 50), 11), (46, 36), 1.3, .8, na=56, nr=8)
pronta(junta([perna, espelho(perna), placa(cima, de_frente, lambda u, v: ret(u, v, (0, 45), (24.5, 27), 11), (0, 45), 1.7, .8, na=64, nr=7)]), "reforco_frente")     # no meio, a chapa em U
ALT = lambda x: float(OMBRO(np.array([float(x)]))[0]); gr = []
_g = [(97, ALT(97) + 2.4, 13), (107, ALT(107) + 2.4, 12), (108.5, ALT(108) + 3.4, 12), (109.5, -22.5, 17.5), (113, -20.8, 18), (132.5, -23.2, 18), (138, -28.5, 17.5), (138.8, -33.5, 17.5), (140.6, -34.6, 17), (141.2, -38.5, 17), (143, -39.7, 16.5), (145.6, -56, 15.5), (145.8, -66, 12)]
_s = np.r_[0, np.cumsum([math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(_g, _g[1:])])]; _s /= _s[-1]     # aba soldada estreita, degrau, chapa da bucha, dois degraus na frente e perna
g = fita([(x, 54, z) for x, z, _ in _g], (0, 1, 0), [(float(a), q[2]) for a, q in zip(_s, _g)], 2.0, (3, 5), [2, .6, .6, 1.6, 2, 3.5, 1, 1, 1, 1, 3], cols=5, passo=6)
menos(g, cil(2.8, -40, 0, (124.5, 54.5), n=20)); gr += [g, espelho(g)]
gr.append(fita([(126, -47, -25.6), (126, -42, -25.6), (126, -39, -23.4), (126, 39, -23.4), (126, 42, -25.6), (126, 47, -25.6)], (.96, 0, -.26), 9, 2, raio=1.5))
pronta(junta(gr), "grampos")
b = [torno([(2.9, -4), (4.7, -4), (4.7, 4.6), (4.2, 5.2), (2.9, 5.2)], (124.5, s * 54.5, -20.5), (.25, 0, 1), 28) for s in (1, -1)]; pronta(junta(b), "buchas_rosca")

# ---------- suportes dos lados ----------
def parede(f, x, z):
    """Y da parede esquerda na altura z."""
    ys = np.arange(40, 160, .25); v = f(np.full(ys.shape, float(x)), ys, np.full(ys.shape, float(z))); return float(ys[np.argmax(v > 0)])
sup, ref = [], []
p = placa(baixo, de_lado, lambda u, v: ret(u, v, (-58, -148), (31, 21), 7), (-58, -148)); ref += [p, espelho(p)]
y0, y1 = parede(baixo, -54, -140) + 2, parede(baixo, -54, -165) + 1.5
s_ = [fita([(-54, y0 - 1, -136), (-54, 116, -137), (-54, 121.2, -143), (-54, 121.2, -174)], (1, 0, 0), [(0, 40), (.25, 34), (.4, 27), (1, 25)], 2.5, (0, 5), 5), fita([(-38, y1 + 3, -140), (-37, y1 + 2.5, -164)], (.95, .3, 0), 14, 2.4, (3, 3)), fita([(-74, parede(baixo, -74, -140) + 2.6, -140), (-74, parede(baixo, -74, -164) + 2.6, -164)], (.96, .27, 0), 15, 2.4, (3, 3)),
      fita([(-40.5, 120.5, -156), (-39, y1 + 3, -157)], (0, 0, 1), 34, 2.2), fita([(-67.5, 120.5, -156), (-70, parede(baixo, -70, -156) + 2.5, -157)], (0, 0, 1), 34, 2.2)]
menos(s_[0], cil(2.7, 110, 135, (-152.1, -54), "y", 20), cil(2.7, 110, 135, (-164.8, -54), "y", 20)); sup += s_ + [espelho(o) for o in s_]
p = placa(baixo, de_lado, lambda u, v: ret(u, v, (76, -138), (30, 21), 7), (76, -138)); ref += [p, espelho(p)]
yb = parede(baixo, 72, -134)
s_ = [fita([(66, yb + 2.4, -133.5), (77, yb + 2.4, -133.5), (80, 147.5, -133.5), (115, 150.5, -133.5)], (0, 0, 1), [(0, 26), (.3, 28), (1, 27)], 2.5, (3, 13), 5), fita([(80, yb + 1, -120.5), (86, 147, -120.5)], (.9, -.2, 0), 16, 2.2)]
menos(s_[0], cil(2.8, 140, 162, (-134.4, 90.2), "y", 20), cil(2.8, 140, 162, (-133.8, 104.1), "y", 20)); sup += s_ + [espelho(o) for o in s_]
ref.append(placa(cima, de_lado, lambda u, v: ret(u, v, (-204, -67), (28, 15), 6), (-204, -67)))          # suporte de cima, só do lado esquerdo
YS = 78.0; pc = lambda x: parede(cima, x, -64) + 2.6
s_ = fita([(-228, pc(-228), -64), (-220.5, pc(-220) + .4, -64), (-219.5, YS, -64), (-198, YS, -64), (-197, pc(-197) + .4, -64), (-187, pc(-187), -64)], (0, 0, 1), 20, 2.2, (3, 3), 2.5); menos(s_, cil(2.6, 71, 87, (-66, -208.8), "y", 20)); sup.append(s_)
# gancho da borracha de trás, na quina de cima: curto e virado para cima, e acaba antes da beira do flange (foto 1 do JL171116; P125). Na foto ele sobe uns 7 mm; aqui, 3, que é o que o avesso da capa deixa
ref.append(placa(cima, de_tras, lambda u, v: ret(u, v, (2, 26), (14, 20), 5), (2, 26)))
sup.append(fita([(-234.5, 3, -40.4), (-240.5, 3, -44.6), (-243.6, 3, -45), (-245.6, 3, -42.4)], (0, 1, 0), [(0, 14), (1, 10)], 1.6, (2, 1.2), 2))
ref.append(placa(baixo, lambda u, v: (np.stack([np.full(u.shape, -215.), u, np.full(u.shape, -125.)], 1), np.stack([-np.cos(v / 38), 0 * v, -np.sin(v / 38)], 1)), lambda u, v: ret(u, v, (-11, 50), (33, 25), 3), (-11, 50)))     # reforço na quina de trás, debaixo da ponte
pronta(junta(sup), "suportes"); pronta(junta(ref), "reforcos_lado")

# ---------- ponte de trás: sela, braços, pés com bucha, orelhas e guia de cabo ----------
def chapa(x, y):
    """Altura (mm) da chapa da ponte: rente ao casco, com dois vincos altos ao comprido, canais entre eles e o lábio da frente em ondas."""
    a = np.abs(y); fr = 1 - rampa(-x, 182, 197); vinco = np.exp(-((a - 21) / 7) ** 2); tras = rampa(x, -234, -220)
    return -190.5 + .713 * (-181.5 - x) - 4.5 * rampa(a, 40, 66) * tras - (.9 + 2.4 * fr) * vinco * (.35 + .65 * tras) + .4 * np.exp(-((a - 39) / 7) ** 2) * tras - 1.5 * np.exp(-((x + 187.5) / 3) ** 2)


MM = 1 / ESCALA; VAO = lambda x: np.interp(-x, [181, 217, 223, 229, 260], [62, 73.5, 66, 59.0, 59.0])                                     # as orelhas têm 1,5 mm a menos de cada lado, para caber entre as presilhas da capa (P125); daqui até o fim da ponte as cotas estão em mm
ORELHA = dobra([(-222, float(chapa(-222., 45.)) + 5), (-239.5, -155.5), (-250.8, -176)], [5], 7); ORELHA_S = np.r_[0, np.cumsum(np.linalg.norm(np.diff(ORELHA, axis=0), axis=1))]
def ponto(t, v):
    """Chapa contínua: t vai da frente (0) para trás; t > 1 é o trecho das duas pontas, que descem e viram para baixo com um furo cada."""
    if t <= 1:
        x = -181.5 - 40.5 * t; y = v * float(VAO(x)); return (x, y, float(chapa(x, y)))
    k = t - 1; y = v * float(VAO(-222 - 8 * min(k * 2, 1))); a = abs(y); w = float(rampa(a, 24.5, 29.5)); d = min(a - 28.5, 59.0 - a); r = 8.0; corta_ = (r - math.sqrt(max(r * r - (r - min(max(d, 0), r)) ** 2, 0))) if a > 28.5 else r
    l = k * (ORELHA_S[-1] - corta_); xo, zo = np.interp(l, ORELHA_S, ORELHA[:, 0]), np.interp(l, ORELHA_S, ORELHA[:, 1]); xm = -222 - 3.5 * k; return (xm + (xo - xm) * w, y, float(chapa(xm, y)) * (1 - w) + w * (zo + (float(chapa(-222., y)) - ORELHA[0, 1]) * (1 - rampa(k, 0, .35))))
em_mm = lambda G_: [[tuple(c * MM for c in p) for p in L] for L in G_]
VS = np.unique(np.r_[np.linspace(-1, 1, 37), [s * q for s in (-1, 1) for q in np.linspace(24 / 60.5, 30 / 60.5, 7)], [s * (1 - q) for s in (-1, 1) for q in (.01, .03, .06, .09)]])
sela_ = folha(em_mm([[ponto(t, v) for v in VS] for t in np.r_[np.linspace(0, 1, 15), 1 + np.linspace(0, 1, 15)[1:]]]), 2.3); menos(sela_, *[eixo_cil((-248 * MM, s * 50 * MM, -166 * MM), (-.8, 0, .35), 2.9, -9, 9, 18) for s in (1, -1)])
FR = [(-181.7, 57, -194.5), (-180.6, 68, -201), (-180, 76.5, -213), (-180.3, 81, -227), (-181, 85, -236.5), (-182.3, 92, -240), (-182, 101, -241.6), (-186, 108.5, -242.6), (-192, 110.5, -243)]     # beira da frente do braço: dobra larga, descida e pé, sem degrau
TR = [(-217.5, 70.5, -170.3), (-219, 75, -174), (-219.4, 76.5, -190), (-219, 79, -225), (-216.5, 82.5, -236.5), (-214.8, 90, -240), (-213.5, 101, -241.6), (-208, 108.5, -242.6), (-202, 110.5, -243)]     # beira de trás
_r = [12, 30, 30, 10, 8, 9, 6]; A_, B_ = dobra(FR, _r), dobra(TR, _r)
def meias(L):
    return np.concatenate([np.linspace(a, b, max(1, int(np.ceil(np.linalg.norm(A_[i + 1] - A_[i]) / 6))), endpoint=False) for i, (a, b) in enumerate(zip(L, L[1:]))] + [L[-1:]])
b = folha(em_mm([[a + (c - a) * t for t in np.linspace(0, 1, 7)] for a, c in zip(meias(A_), meias(B_))]), 2.5); menos(b, cil(5.5, -270, -240, (-201, 100.5), n=28))
bucha = torno([(5, -3.6), (9.8, -3.6), (10.8, -2.8), (10.8, .8), (9, 2.6), (6.5, 2.8), (5, 2.2)], (-201, 100.5, -247.8), n=40)
GUIA = dobra([(-186, 74.5, -214), (-176, 77, -206.5), (-165, 80, -199.5), (-161.5, 92, -198.5), (-167, 106, -195), (-177.4, 120, -187)], [12, 9, 12, 20], 6)     # gancho em C aberto: sai do braço para a frente, vira e desce
def gancho(larg, a, b, esp):
    """Fita que torce ao longo do gancho, entre as frações `a` e `b` do comprimento."""
    s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(GUIA, axis=0), axis=1))]; s_ /= s_[-1]; t = np.linspace(a, b, 34); P = np.stack([np.interp(t, s_, GUIA[:, k]) for k in range(3)], 1); k = rampa(t, .2, .6)[:, None]
    W = np.array([-.25, -.3, .92]) * (1 - k) + np.array([.87, .27, .41]) * k; tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); W -= (W * tg).sum(1, keepdims=True) * tg; W /= np.linalg.norm(W, axis=1, keepdims=True)
    d = np.minimum(t - a, b - t) / (b - a) * 34; fim = np.sqrt(np.clip(1 - (1 - np.clip(d / 2.5, 0, 1)) ** 2, .12, 1)); return folha((P[:, None] + W[:, None] * (np.linspace(-.5, .5, 5)[None] * larg * fim[:, None])[..., None]) * MM, esp)
guia = gancho(9.5, 0, 1, 1.8); menos(guia, gancho(3.2, .55, .93, 9))
sela_, b, guia = sem_lascas(sela_), sem_lascas(b), sem_lascas(guia)
pronta(junta([sela_, b, espelho(b), bucha, espelho(bucha), guia]), "ponte")
no_mm = lambda x, y, h: (x * MM, y * MM, (float(chapa(x, y)) + h) * MM)
cor = [cordao([no_mm(x, ya + (yb - ya) * k, -2.0) for k, x in enumerate(np.linspace(-185.5, xb, 12)) for ya, yb in [(y0_, y0_ + (y1_ - y0_) / 11)]], 3.7, .3) for y0_, y1_, xb in ((-11, -18, -213), (24, 12, -215.5))]
cor += [cordao([tuple(c * MM for c in (np.array(FR[1]) + (np.array(TR[1]) - np.array(FR[1])) * t) * [1, s, 1] + [0, -2 * s, -.6]) for t in np.linspace(.04, .97, 12)], rr, .2) for s, rr in ((-1, 2.1), (1, 1.1))]     # solda da dobra com os braços: grossa de um lado, quase sumida do outro
for s in (1, -1):
    for x in (-37, -74):
        cor.append(cordao([(x + 4 * math.sin(k), s * (parede(baixo, x, z) + 3.6), z) for k, z in enumerate(np.linspace(-142, -160, 6))], 2.0, .2))
    cor.append(cordao([(66 + 1.5 * math.sin(k), s * (parede(baixo, 66, z) + 3.6), z) for k, z in enumerate(np.linspace(-124, -143, 6))], 2.0, .2))
    cor.append(cordao([(98 + 1.5 * math.sin(k), s * 54 + 1.5 * k - 6, ALT(98) + 3.6) for k in range(9)], 2.0, .2))
for x in (-225, -190):
    cor.append(cordao([(x + 1.5 * math.sin(k), parede(cima, x, z) + 3.8, z) for k, z in enumerate(np.linspace(-54, -70, 6))], 1.8, .2))
cor += [cordao([(145.5, s * 61.5 + .3 * k, -50 - 2 * k) for k in range(6)], 1.3) for s in (1, -1)]
pronta(junta(cor), "soldas")


def normais(ob, f):
    """Normal exata da superfície em cada canto de face, para o preto brilhante não mostrar a malha; faces de corte ficam com a normal delas."""
    me = ob.data; P = np.array([v.co[:] for v in me.vertices]); g = np.stack([f(*(P + 1.2 * np.eye(3)[a]).T) - f(*(P - 1.2 * np.eye(3)[a]).T) for a in range(3)], -1); g /= np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
    g[f(*P.T) < -CHAPA * .5] *= -1; F = np.zeros((len(me.loops), 3)); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    for p in me.polygons:
        n = np.array(p.normal[:])
        for l in p.loop_indices:
            k = g[me.loops[l].vertex_index]; F[l] = k if k @ n > .72 else n
    me.normals_split_custom_set(F.tolist())


def sai(saida, relatorio, suposicoes):
    """Como `exportar` dos sólidos, mas guarda as normais exatas do casco."""
    rel = {}; bpy.ops.object.select_all(action="DESELECT"); exatas = [o for o in PECAS if o.name in NORMAIS]
    for ob in PECAS:
        ob.data.materials.clear()
        if ob not in exatas:
            ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons)); ob.data.set_sharp_from_angle(angle=math.radians(75 if ob.name == "soldas" else 32))
    for ob in PECAS:
        if ob in exatas:
            normais(ob, NORMAIS[ob.name])
        ob.data.transform(Matrix.Scale(0.001 * ESCALA, 4)); ob.select_set(True); d = ob.dimensions
        rel[ob.name] = {"triangulos": sum(len(p.vertices) - 2 for p in ob.data.polygons), "dimensoes_mm": [round((max(v.co[a] for v in ob.data.vertices) - min(v.co[a] for v in ob.data.vertices)) * 1000, 1) for a in range(3)]}
    bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", export_apply=True, use_selection=True, export_yup=False)
    json.dump({"volume_interno_l": round(VOLUME, 2), "volume_ate_o_tubo_da_boca_l": round(ATE_A_BOCA, 2), "pecas": rel, "suposicoes": suposicoes}, open(relatorio, "w"), indent=1, ensure_ascii=False); print("OK", {k: v["triangulos"] for k, v in rel.items()}, "total", sum(v["triangulos"] for v in rel.values()))


sai(SAIDA, REL, [{"item": a, "usado": b, "faixa": c} for a, b, c in (
    ("escala (círculo dos furos da tampa)", "0,975", "0,965 a 0,985"), ("simetria do casco, menos o fundo (diferença entre os lados)", "0 mm", "0 a 5 mm"), ("espessura da chapa do casco", "1,2 mm", "0,8 a 1,5 mm"), ("espessura dos suportes", "2,0 a 2,5 mm", "1,5 a 3,0 mm"),
    ("fundo do copo do gargalo abaixo da boca", "10 mm", "6 a 18 mm"), ("comprimento do tubo da boca para dentro", "29 mm", "10 a 60 mm"), ("altura dos relevos do topo", "0,9 mm", "0,5 a 2 mm"), ("altura dos coxins do ombro", "1,6 mm", "0,5 a 3 mm"),
    ("altura dos ressaltos do fundo", "3,3 mm", "1,5 a 5 mm"), ("raio das dobras dos suportes", "1 a 6 mm", "1 a 8 mm"), ("folga entre a ponte e o casco", "2 a 10 mm", "1 a 12 mm"), ("passo da trilha de solda do flange", "cerca de 4,8 mm", "1,5 a 5 mm"), ("raio dos cordões de solda", "1,1 a 3 mm", "1 a 4 mm"))])
