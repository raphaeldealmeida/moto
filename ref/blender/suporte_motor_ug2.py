"""P92 · Suportes do motor da NS200 UG2 (prancha 24): esquerdo 56JL0601 (item 1) e direito 56JL0701 (item 2), com a chapa de baixo do radiador de cada lado
(JL111092 e JL111093, itens 7 e 8) e os dois parafusos dela.

Uso: blender -b --python ref/blender/suporte_motor_ug2.py -- <e|d> <saida.glb> <relatorio.json>
Fontes: ChapaMotoParts 00531652 e 00515311 (direito) e 00531651 (esquerdo). Quatorze pontos marcados em cinco fotos do lado de trás deram, juntos, a câmera de cada
foto e o lugar das três pontas, dos pinos e dos furos (erro médio de 1,5 pixel). O braço direito é o espelho do esquerdo: os números de fundição são vizinhos
(JL113400 e JL113401) e os mesmos pontos servem aos dois. As chapas são diferentes, e cada uma foi lida nas fotos do seu lado.
Escala: os furos das duas pontas de cima, de parafuso M8 (prancha 24, item 3); erro possível de uns 8 %. Não é medida.
Referencial do direito (mm): origem no furo de baixo, do motor (ponta A); X para a ponta B; Y para a ponta C; Z para fora da moto (o lado liso). O esquerdo troca o sinal de Y.
A forma é uma função de distância: positiva fora do metal. A malha sai dela por uma rede de superfície, o que já deixa as quinas com o arredondado de peça fundida.
"""
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from solidos import *  # noqa: E402,F401,F403

LADO, SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:3]                 # LADO: e ou d
A, B, C = (0, 0, -29.6), (200, 0, 0), (165, 55, 0)                       # centro da face de trás de cada ponta
B1, B2 = (105, 7.6), (79.5, 8)                                          # parafusos da chapa


def desce(x):
    """Quanto o braço recua, em direção ao motor, da ponta B para a A."""
    return -.39 * 7 * np.logaddexp(0, (76 - np.maximum(x, 4)) / 7)            # rampa reta até o cotovelo, que é uma curva curta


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


BARRA = [(0, 1, 11), (26, 3.8, 11.8), (50, 6.9, 12.4), (72, 9, 12.7), (90, 9.9, 12.8), (106, 9.5, 12.5), (124, 7.8, 11.8), (150, 5.2, 11.1), (200, 1, 10)]      # eixo e meia largura da barra comprida


def perfil(s, w):
    """Barra com o lado liso para cima: dois chanfros largos e a faixa plana no meio."""
    return np.maximum(s, np.maximum(w - 17, (w - 9.5 + (s + .5) * 1.35) / 1.68))


def braco(x, y, z):
    w = z - desce(x)
    s1, s2 = faixa(x, y, BARRA), faixa(x, y, [(98, 11, 8), (123, 17.6, 10.4), (142, 35, 10), (165, 55, 9.5)])
    casca = np.minimum(perfil(s1, w), perfil(s2, w))                                                       # cada barra com os seus chanfros: o encontro é um vinco vivo
    contorno = suave(s1, s2, 3); d = np.maximum(np.minimum(casca, perfil(contorno, w)), 3.6 - w); fundo = 12.2 - w
    cava = np.minimum(suave(faixa(x, y, [(189, 3, 6.4), (142, 3.2, 6.6), (120, 5.5, 6.6)]), faixa(x, y, [(156, 46.5, 5.4), (124, 14.5, 6.4), (112, 9.5, 7)]), 3), faixa(x, y, [(90, 9.4, 7.6), (46, 6.6, 7.4), (33, 4.6, 6.8), (22, 3, 6.4)]))
    d = forte(d, -forte(forte(cava, contorno + 3.4, 1.5) - .12 * np.maximum(0, 12 - w), -fundo, 2), 1.6)    # cavas de trás: parede inclinada de fundição, borda e fundo arredondados
    for (px, py, r, z0) in ((184.5, 3, 4.1, 4.6), (151, 41.7, 4.1, 4.6), (29.5, 2.8, 4.1, 3)):          # pinos com furo
        d = suave(d, cilindro(x, y, w, (px, py), r, z0, 12), 2.5); d = np.maximum(d, -cilindro(x, y, w, (px, py), 2.1, 0, 12.5))
    for px, py, z0 in ((123.6, 11.7, 10.6), (142.2, 34.2, 10.6), (49.8, 5.9, 5), (174.6, 4.4, 10.6)):    # marcas redondas dos extratores; a da ponta de baixo é um pino alto
        d = suave(d, cilindro(x, y, w, (px, py), 4.3, z0, 12.4), .8)
    for (px, py), z0 in ((B1, 1.1), (B2, -3)):                                                            # torres dos parafusos da chapa, em cone
        d = suave(d, np.maximum(np.hypot(x - px, y - py) - 5.6 - .16 * np.maximum(z - z0, 0), np.maximum(z0 - z, w - 10.5)), 4); d = np.maximum(d, -cilindro(x, y, z, (px, py), 2.6, z0 - 2, desce(px) + 13))
    for (cx, cy, cz), r, alto, furo in ((A, 15.2, 25, 5.6), (B, 12, 21, 4.3), (C, 12, 21, 4.3)):
        d = suave(d, cilindro(x, y, z, (cx, cy), r, cz, cz + alto), 1.6); q = np.hypot(x - cx, y - cy)
        d = np.maximum(d, -cilindro(x, y, z, (cx, cy), r - 2.5, cz + 8.5, cz + 60)); d = np.maximum(d, -cilindro(x, y, z, (cx, cy), furo + 2.8, cz + 8.1, cz + 60)); d = np.maximum(d, -cilindro(x, y, z, (cx, cy), furo, cz - 9, cz + 60))
        d = np.maximum(d, -np.maximum(q - r + .2, z - cz))                                                # nada passa da face de trás
        d = np.maximum(d, -np.maximum(np.maximum(q - furo - 3.4, furo - .5 - q), z - cz - .4))              # anel usinado em volta do furo
    return d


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


def aba(x, y, z, ponto, normal, contorno):
    """Aba plana de 2 mm, no plano que passa por `ponto`."""
    n = np.array(normal) / np.linalg.norm(normal); v = (x - ponto[0]) * n[0] + (y - ponto[1]) * n[1] + (z - ponto[2]) * n[2]; return np.maximum(np.abs(v) - 1, contorno)


def base_chapa(x, y, cantos):
    """Contorno da chapa: a parte larga e o lóbulo do parafuso de baixo, ligados numa curva."""
    return suave(poligono(x, y, cantos, 4), np.hypot(x - B2[0], y - B2[1]) - 9, 12)


def chapa_direita(x, y, z):
    """Duas meias chapas separadas por um degrau vivo: a do parafuso de cima cai em curva; a do de baixo é plana e traz a marca redonda."""
    h = lambda x, y: (.1 + 5 * rampa(-y, 2, 22) - 3 * rampa(-y, 24, 35)) * rampa(x, 91.8, 94.8) + (-4 - .4 * rampa(-y, 5, 33) - .8 * (np.hypot(x - 85, y + 20) < 3.2)) * (1 - rampa(x, 91.8, 94.8))
    a = aba(x, y, z, (79.7, -32.5, -4), (-.12, -.96, .25), poligono(x, z, [(79, -3), (79, -10), (93, -16.5), (111, -17.5), (115.5, -8), (114.5, 3)], 5.5))
    r = rampa(x, 91.8, 94.8); d = np.maximum((np.abs(z - h(x, y)) - 1 - 3.4 * r * (1 - r)) * .6, base_chapa(x, y, [(79, -34), (114, -36.5), (117, -8), (113.5, 17), (95, 18.5), (79, 12)]))
    return furar(suave(d, a, 1.5), x, y, z, ((104.5, -8.5), 3))


def chapa_esquerda(x, y, z):
    """Plana do parafuso de baixo até a dobra, com um rebaixo de parede inclinada em volta do de cima, e a aba que cresce em rampa até o furo."""
    dentro = np.maximum(94.5 - x + .25 * (y - 5), -8.5 - y); cova = 1 - rampa(dentro, -2, 2)
    plana = -4 - 2.9 * rampa(-y, -7, 8); h = lambda x, y: .1 * cova + plana * (1 - cova)
    alto = 1.4 + 3 * rampa(x, 80, 88) + 10.6 * rampa(x, 86, 98) + 1.2 * rampa(x, 98, 114)
    c = np.maximum(np.maximum(z - alto, -8 - z), np.maximum(78.6 - x, x - 114.8)); quina = np.hypot(np.maximum(x - 109.8, 0), np.maximum(z - alto + 5, 0)) - 5; c = np.maximum(c * .75, np.where((x > 109.8) & (z > alto - 5), quina, -9))
    d = np.maximum((np.abs(z - h(x, y)) - 1 - 3.4 * cova * (1 - cova)) * .6, base_chapa(x, y, [(78.5, -35.5), (115, -37), (117, -8), (113.5, 17), (95, 18.5), (79, 12)]))
    return furar(suave(d, aba(x, y, z, (78.1, -34.8, -6.1), (-.04, -.96, -.27), c), 1.5), x, y, z, ((103.3, 8.8), 2.9), ((107.3, -21.1), 3.1))


def furar(d, x, y, z, na_aba, *mais_furos):
    for c, r in ((B1, 3.2), (B2, 3.2), *mais_furos):
        d = np.maximum(d, np.where(y > -31, r - np.hypot(x - c[0], y - c[1]), -9))
    return np.maximum(d, np.where(y < -31, na_aba[1] - np.hypot(x - na_aba[0][0], z - na_aba[0][1]), -9))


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


esp, ch, s = LADO == "e", chapa_esquerda if LADO == "e" else chapa_direita, -1 if LADO == "e" else 1
pronta(rede(braco, (-18, -20, -33), (216, 72, 24), .62, esp, 21000), "braco")
pronta(rede(ch, (66, -48, -28), (124, 24, 24), .45, esp, 9000), "chapa")
for i, ((px, py), z0) in enumerate(((B1, -1), (B2, -5))):                                                 # M6 de cabeça sextavada com aba (prancha 24, item 9)
    c = (px, s * py); pronta(mais(cil(2.5, z0 - 1, z0 + 8, c, n=24), cil(6.2, z0 - 1.2, z0, c, n=36), cil(5, z0 - 5.2, z0 - 1.1, c, n=6)), f"parafuso_{i + 1}", .2, segmentos=1)
if LADO == "d":                                                                                           # guia de arame soldada na chapa
    pronta(tubo(curva([(82, -8.6, -5.4), (79.6, -9, -6), (78.4, -9.4, -10), (77.5, -10, -16.5), (76, -13, -22), (72.6, -22, -24), (70.2, -27.6, -21.5), (73.2, -26.4, -12), (77, -23, -6.4), (82, -22, -5.4)]), 1.5, 12), "arame")
exportar(SAIDA, REL, ["escala (furos de M8)", "altura das pontas e espessura das paredes", "forma da chapa entre os pontos lidos", "arame da chapa direita", "comprimento dos parafusos da chapa"])
