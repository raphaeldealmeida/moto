"""P92 · Moldura interna da rabeta da NS200 UG2 (JL181214, prancha 42, item 23: SEAT COWL CENTRAL INNER): o U de plástico sob o banco do garupa.
Os dois discos furados deixam passar os parafusos das alças do garupa; a calha dos braços leva as tiras de espuma do item 20.

Uso: blender -b --python-exit-code 1 --python ref/blender/moldura_rabeta_ug2.py -- <saida.glb> <relatorio.json>
Fontes: cinco fotos do anúncio da ChapaMotoParts (estoque 00515550), três por cima e duas por baixo. 84 marcas de 17 pontos deram, juntas, a câmera de cada foto (erro mediano
de 1,3 pixel em 450), com a peça simétrica por suposição. As beiradas foram achadas no espaço cruzando os traçados de duas a cinco fotos (erro médio de 0,3 a 1,7 pixel): não são contorno de foto.
Escala: o furo da bucha do parafuso da frente (M6, com a arruela de furo 6,2 do item 19) dá 0,45 mm por unidade, ± 10 %; com 0,43 a peça cabe por dentro da rabeta da moto inteira e
os furos dos discos ficam a 33 mm um do outro, como na alça. Pode errar uns 8 %.
Referencial (mm): origem entre os quatro furos dos discos; X para a frente, Y para a esquerda, Z para cima, com o fundo dos braços quase na horizontal.
Supostos: espessura de 2,3 mm, raio das quinas, altura das nervuras e dos dentes dos engates, o pino de plástico, a forma da porca de chapa. Fora: letras, marcas do molde, etiqueta.
"""
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from pele import passo_igual, suave  # noqa: E402
from solidos import *  # noqa: E402,F401,F403

SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]
ESP = 2.3
# beirada de cima da parede de dentro: braço, disco, pescoço e ponta do V
DENTRO = ((254.5, 96, 23), (248, 101.5, 24), (237.4, 104.6, 24), (215, 105.4, 23.6), (191.6, 104, 22.8), (156.2, 98, 22.2), (109.9, 91.8, 20.8), (80, 86.8, 19), (62.8, 83.4, 17.4), (52.4, 81, 15.8), (47.1, 79.6, 14.5), (45, 76.5, 13.4), (44.5, 70, 12.2), (43.2, 63, 11), (39.4, 56.9, 10),
          (33.7, 51.8, 9.4), (27.7, 47, 9), (21.8, 42.4, 8.6), (17.1, 38, 8.2), (12.3, 34.8, 7.9), (6.9, 32.9, 7.7), (.2, 32.3, 7.6), (-7.4, 33, 7.5), (-14.4, 34.6, 7.4), (-20.7, 36.7, 7.4), (-26.8, 39.6, 7.4), (-33.3, 44.2, 7.4), (-39.1, 50.5, 7.5), (-43.8, 56, 7.7), (-49.1, 56.6, 8.3),
          (-54.2, 52.4, 10.6), (-59.4, 45.8, 12.4), (-63.3, 38.8, 13.7), (-67.9, 31.9, 14.6), (-71.8, 25, 15.4), (-74.8, 18.4, 16), (-78, 11.4, 16.6), (-80.4, 5, 17), (-81.7, 0, 17.2))
# ponta do V: alto da parede de fora e beirada do friso largo
ALTO = ((-50.5, 91, 8), (-59.5, 87.2, 11.3), (-67.1, 82.6, 14.8), (-73.6, 77, 18.4), (-80.2, 71.2, 21), (-85, 64.2, 22.4), (-89.4, 56.7, 22.6), (-93.2, 48.2, 22.2), (-97, 40, 21.6), (-100.6, 32.6, 21.2), (-104.4, 24.7, 21.3), (-108, 17.1, 21.5), (-111, 9.1, 21.6), (-112.7, 0, 21.7))
FRISO = ((-49.5, 98.9, 7.2), (-57.5, 97.6, 9.3), (-64.5, 95, 11.7), (-71, 91.5, 14.2), (-77.2, 87.1, 16.8), (-81.6, 82.5, 19.6), (-85.5, 77.8, 22), (-89.4, 71.2, 23.3), (-93.3, 64.6, 23.6), (-97, 57.8, 23.4), (-100.6, 51.2, 23), (-104, 44.7, 22.8), (-107.2, 37.4, 22.7), (-110.2, 30, 22.6), (-113.6, 22.6, 22.7),
         (-116.8, 15.2, 22.9), (-119.6, 7.6, 23.1), (-121.9, 0, 23.3))
# por fora do braço, em cada x: canto do fundo (y), alto da calha e beirada de baixo da saia (y, z), ou (x, y, z); a saia desce dos dois lados de cada engate
BRACO = ((46.5, 106, (117, 13.4), (127, 4.5)), (56, 108, (119, 15), (128, 7.5)), (70, 110, (121, 16), (129.5, 10)), (90, 113.5, (124.5, 17.4), (132, 9.5)), (106, 116, (127.3, 18.5), (138.5, 5)), (113, 117, (128.5, 19), (147, -4)), (119.5, 118, (129.5, 19.2), (154, -14)),
         (121.5, 118.2, (129.8, 19.2), (153, -1.5)), (155.5, 121.3, (133, 19.6), (153, -1.5)), (157.5, 121.5, (133.2, 19.6), (154, -13)), (164, 122, (134, 19.8), (152, -2)), (174, 122.7, (135, 20), (150, 6)), (190, 123.5, (136.5, 20), (149.5, 7.5)), (210, 124, (137.3, 20), (149.5, 7.5)),
         (232, 124, (137.6, 19.5), (151, 5)), (245, 123.8, (137.6, 18.5), (155, -3)), (256, 123.6, (137, 17.5), (162, -18)), (258.5, 123.5, (136.8, 17.2), (161, -7.5)), (290, 121.8, (132.5, 13.8), (162, -7.5)), (294, 120, (299, 130, 13.2), (299, 165, -17)),
         (297.5, 116.5, (303, 123, 13), (308, 152, -9)), (299, 112.5, (304.5, 116, 12.8), (310.5, 135, -2)), (299, 108.5, (303.5, 108.5, 13), (308, 121, 0)), (297, 105, (299.5, 101.5, 14), (303.5, 109, 1)))
N = np.array
fundo = lambda x: .07 * np.asarray(x, float) + 1.1                       # fundo do disco
piso = lambda x: np.interp(x, (-90, -82, -60, -45, -20, 40, 60, 110, 200, 230, 272, 300), (8.5, 6.9, 1, -1.7, .2, 3.6, 3.4, 5.6, 7.4, 6.2, 2.4, .8))


def folha(G, esp=ESP, vira=1):
    """Chapa fechada sobre a grade G (linhas × pontos × 3); a espessura cresce contra a normal (ou a favor, se vira = -1)."""
    G = np.asarray(G, float); m, n = G.shape[:2]; a, b = np.gradient(G, axis=0), np.gradient(G, axis=1); nn = np.cross(b, a); nn /= np.linalg.norm(nn, axis=2)[..., None] + 1e-12; H = G - nn * esp * vira; k = m * n; i = lambda r, c: r * n + c; F = []
    for r in range(m - 1):
        for c in range(n - 1): q = [i(r, c), i(r, c + 1), i(r + 1, c + 1), i(r + 1, c)]; F += [q, [v + k for v in q[::-1]]]
    volta = [i(0, c) for c in range(n)] + [i(r, n - 1) for r in range(1, m)] + [i(m - 1, c) for c in range(n - 2, -1, -1)] + [i(r, 0) for r in range(m - 2, 0, -1)]
    F += [[p, q, q + k, p + k] for p, q in zip(volta, volta[1:] + volta[:1])]; ob = malha(np.vstack([G.reshape(-1, 3), H.reshape(-1, 3)]).tolist(), F)
    if volume(ob) < 0: bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.to_mesh(ob.data); bm.free()
    return ob


def chapa(cantos, esp):
    """Chapa plana entre os cantos, metade da espessura para cada lado."""
    c = N(cantos, float); n = np.zeros(3)
    for a, b in zip(c, np.roll(c, -1, 0)): n += np.cross(a - c[0], b - c[0])
    n *= esp / 2 / np.linalg.norm(n); m = len(c); return malha(np.vstack([c - n, c + n]).tolist(), [list(range(m)), list(range(m, 2 * m))] + [[i, (i + 1) % m, (i + 1) % m + m, i + m] for i in range(m)])


def arco(a, b, c, n=7):
    """Curva de a até c, puxada para b."""
    t = np.linspace(0, 1, n)[:, None]; return ((1 - t) ** 2 * N(a, float) + 2 * t * (1 - t) * N(b, float) + t * t * N(c, float)).tolist()


def junta(a, *outros):
    """Põe sólidos fechados numa malha só; quem os funde é a grade fina de fundido()."""
    for o in outros:
        if volume(o) < 0: bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()
    bm = bmesh.new(); [bm.from_mesh(o.data) for o in (a, *outros)]; bm.to_mesh(a.data); bm.free(); [bpy.data.objects.remove(o) for o in outros]; return a


def so_a_maior(ob):
    """Tira as cascas miúdas que a grade deixa (bolhas por dentro e lascas soltas). Recusa se alguma tiver mais de 60 vértices."""
    bm = bmesh.new(); bm.from_mesh(ob.data); visto, L = set(), []
    for v in bm.verts:
        if v in visto: continue
        g = [v]; pilha = [v]; visto.add(v)
        while pilha:
            for e in pilha.pop().link_edges:
                for w in e.verts:
                    if w not in visto: visto.add(w); pilha.append(w); g.append(w)
        L.append(g)
    L.sort(key=len); print("cascas", [(len(g), tuple(round(x) for x in g[0].co)) for g in L]); assert all(len(g) < 60 for g in L[:-1]), "peça solta"
    bmesh.ops.delete(bm, geom=[v for g in L[:-1] for v in g], context="VERTS"); bm.to_mesh(ob.data); bm.free(); return ob


limpar()
# ---- parede de dentro, com uma faixa do fundo: braço, disco e V, uma tira só
D = passo_igual(suave(DENTRO, 400), 150); t = np.gradient(D[:, :2], axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; para_fora = np.c_[-t[:, 1], t[:, 0]]; para_fora *= np.sign(para_fora[20] @ (0, 1)); para_fora[-1] = (-1, 0)
pe = np.c_[D[:, :2] + para_fora * 2.6, piso(D[:, 0])]; tira = np.c_[D[:, :2] + para_fora * 8, piso(D[:, 0]) + .1]
ob = folha([D, D * .5 + pe * .5, pe, tira], vira=-1)
# ---- braço: fundo, parede de fora, alto da calha e saia
def em_colunas(P, voltas, passo=7):
    """Linha reta entre as estações, `passo` colunas por vão, com as quinas amaciadas `voltas` vezes e as pontas paradas."""
    u = np.linspace(0, len(P) - 1, (len(P) - 1) * passo + 1); c = np.stack([np.interp(u, range(len(P)), P[:, k]) for k in range(3)], 1)
    for _ in range(voltas): c[1:-1] = (c[:-2] + 2 * c[1:-1] + c[2:]) / 4
    return c


ponto = lambda x, q: q if len(q) == 3 else (x, *q)
canto = em_colunas(N([(x, y, piso(x)) for x, y, _, _ in BRACO], float), 30); crista = em_colunas(N([ponto(x, a) for x, _, a, _ in BRACO], float), 30); beira = em_colunas(N([ponto(x, b) for x, _, _, b in BRACO], float), 4)
j = [np.abs(D[:, 0] - x).argmin() if x < 250 else None for x in canto[:, 0]]; raso = N([tira[k] - (0, 4, 0) if k is not None else (min(x, 291), 104, piso(x)) for k, x in zip(j, canto[:, 0])]); mistura = lambda a, b, k: a * (1 - k) + b * k
subida = canto + (canto - raso) / np.linalg.norm(canto - raso, axis=1)[:, None] * 1.3 + (0, 0, 4.2)          # o canto do fundo é vivo e quase a prumo: por baixo, o fundo é uma caixa
ob2 = folha([raso, mistura(raso, canto, .5), mistura(raso, canto, .94), canto, mistura(canto, subida, .5), subida, mistura(subida, crista, .4), mistura(subida, crista, .9), crista, mistura(crista, beira, .05), *(mistura(crista, beira, k) - N([0, 1, .6]) * 6 * k * (1 - k) for k in (.2, .35, .5, .65, .8, .93)), beira], vira=-1)
# ---- disco: chapa com a borda de fora recortada, e o degrau em que o braço começa
borda = [(49, 127.2), (41.8, 126.3), (31.5, 129.7), (30, 121.6), (24.8, 120.6), (-6.9, 123.4), (-10.6, 122.5), (-11.4, 113.2), (-15.5, 109.4), (-51.5, 103)]
k = [i for i in range(len(D)) if -51.5 < D[i, 0] < 49]; plano = borda + [tuple(D[i, :2] + para_fora[i] * 1.4) for i in k[::-1][::2]]
placa = malha([(x, y, fundo(x) + h) for h in (-ESP, 0) for x, y in plano], [list(range(len(plano))), list(range(len(plano), 2 * len(plano)))] + [[i, (i + 1) % len(plano), (i + 1) % len(plano) + len(plano), i + len(plano)] for i in range(len(plano))])
degrau = chapa([(47.5, 104, 2.2), (47.5, 107, 4.5), (47.5, 117, 12.6), (47.5, 126.8, 5), (47.5, 127, 2.2)], ESP)
# ---- V: fundo fundo, parede de fora e friso largo
iv = [i for i in range(len(D)) if D[i, 0] < -44]; iv = iv[np.argmax([D[i, 0] for i in iv]):]; v0 = D[iv[0]:]; n = 44; v0 = pe[iv[0]:][np.linspace(0, len(pe) - iv[0] - 1, n).round().astype(int)]
alto, friso = passo_igual(suave(ALTO, 200), n), passo_igual(suave(FRISO, 200), n); fd = v0 + (alto - v0) * .72; fd[:, 2] = v0[:, 2] + np.linspace(1, 2, n)
baixo = friso + (friso - alto) * (.06, .06, 0) - (0, 0, 4.5); curva = [suave(N([v0[i], mistura(v0[i], fd[i], .55), fd[i] + (0, 0, .6), mistura(fd[i], alto[i], .8) - (0, 0, 1), alto[i]]), 9) for i in range(n)]; linhas = [N([c[q] for c in curva]) for q in range(9)] + [alto * .5 + friso * .5 + (0, 0, .2), friso, baixo]
for l in linhas: l[-1, 1] = 0
fim = [np.vstack([l, l[-1] * (1, 0, 1) - (0, 1, 0)]) for l in linhas]; ob3 = folha(fim, vira=-1)
tapa = chapa([(-50, 62, -4.4), (-50, 62, -2.6), (-50, 82, -2.2), (-50, 92, 7.6), (-50, 99.5, 6.8), (-50, 102, -2.6), (-50, 102, -4.6)], 2.6)          # fecha o degrau entre o disco e o V
ob = junta(ob, ob2, placa, degrau, ob3, tapa)
# ponta do V: orelha no meio do friso e a concha rasa encostada na parede de dentro
ob = junta(ob, prisma([(-119, -1), (-124, -1), (-124, 7.6), (-119, 9.5)], 18.6, 23.4), solido([(circ(10, (-94, 0), 40), 7.5), (circ(8.5, (-93, 0), 40), 9.5), (circ(5, (-91.5, 0), 40), 11)]))


def engate(x0, x1, y, z0, z1, dentro):
    """Engate da saia: chapa em pé, duas nervuras altas que morrem na caixa do braço e um dente em cada ponta, na continuação delas."""
    ps = [chapa([(x0, y, z0 + .5), (x1, y, z0 + .5), (x1, y + .8, z1), (x0, y + .8, z1)], ESP)]
    for x, k in ((x0, -.3), (x1, .15)):
        ps.append(chapa([(x, y - 4, z0), (x, y + 1, z0 - .5)] + [(x + k * d, y + d, z) for d, z in ((4.5, z1 + 4), (10.5, z1 - 2.5), (10, z1 - 6), (4, z1 - 3.5))] + [(x, y - 2, z1)], ESP))
        xi = x + (2.2 if k < 0 else -2.2); b = np.interp(xi, [q[0] for q in BRACO[:19]], [q[1] for q in BRACO[:19]]); ps.append(chapa([(xi, b - .5, piso(xi) + 3), (xi, y - 6, z0 + 4), (xi, y, z0), (xi, y + .5, z1 + .5)] + arco((xi, y - 1.5, z1 + .5), (xi, y - 9, piso(xi) - 4), (xi, b - .5, piso(xi) - 2), 11), 1.9))
        if dentro: ps.append(chapa([(xi, 105, -1.4), (xi, 84, -1.4), (xi, 84, 7.5), (xi, 105, 8.6)], 1.9))          # a nervura da frente atravessa a caixa e vai até a porca da orelha
    return ps


ob = junta(ob, *engate(122, 155, 153, -1, -15.5, False), *engate(259, 292.5, 161, -7, -21.5, True))
# engate do disco: chapa em pé com o pino de plástico, e um dente em cada ponta
ob = junta(ob, chapa([(27, 120.5, .8), (-9, 123.2, -3), (-9, 124.5, -24), (23, 122, -22)], ESP), chapa([(28, 118, 2), (28, 129, 2), (30, 133, -6), (31.5, 131, -24), (31, 126, -30), (28.5, 120, -24)], ESP), chapa([(-10, 110, -.5), (-10, 124, -.5), (-11, 128.5, -8), (-13, 127.5, -22), (-13, 124, -27), (-10, 118, -22)], ESP))
# presilhas quadradas na beirada da saia
ob = junta(ob, chapa([(90, 130.6, 14), (104, 133, 13.5), (104, 138, 6), (90, 132.4, 9.6)], 4.4), chapa([(206, 145, 14), (221, 145.3, 13.6), (221, 150, 6.8), (206, 149.6, 7.6)], 4.4))
# ---- ponta da frente: bandeja da orelha (fundo, parede de trás em quarto de círculo, calha da frente) e a língua
par = [(252, 103, 24), (252, 88, 24)] + arco((252, 80, 24), (252, 64.5, 23), (252, 63.5, 8), 9) + [(253.5, 63.5, .8), (253.5, 104, .8)]
ob = junta(ob, chapa(par, ESP), chapa([(253, 83, 7.6), (286, 83, 7.6), (288, 105.5, 9.6), (252, 105.5, 9.6)], ESP), chapa([(252, 105.3, 10.4), (297, 105.3, 10.4), (297, 105.3, -.9), (252, 105.3, -.9)], ESP), prisma([(285, 98), (300, 98), (303.5, 103), (303, 109.5), (298, 107.5), (285, 106.5)], 7.5, 11),
          folha([[(x, y, z) for y in np.linspace(63.5, 105, 9)] for x, z in ((281.5, 1), (281.8, 9), (282.8, 17), (284.6, 21), (287.8, 21.2), (290, 18.2), (292, 16.4), (295, 15.6), (297, 13), (298, 6))], vira=1))
lingua = [(296, 64), (298.5, 64), (299.5, 74), (301, 84), (305, 92), (311, 98), (319, 102), (326, 105), (330, 110), (330, 116), (327, 121), (318, 122.5), (298, 123.5)]
for _ in range(3): lingua = [q for a, b in zip(lingua, lingua[1:] + lingua[:1]) for q in ((a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75))]          # cantos redondos
k = len(lingua); altura = lambda x, y: float(np.interp(x, (297, 306, 320), (7, 5.5, 1.4))) if y < 106 else float(np.interp(x, (300, 320), (3, 1.4)))
ob = junta(ob, malha([(x, y, altura(x, y) + h) for h in (0, ESP) for x, y in lingua], [list(range(k)), list(range(k, 2 * k))] + [[i, (i + 1) % k, (i + 1) % k + k, i + k] for i in range(k)]), chapa([(300, 111, 2), (300, 111, 10), (309, 111.5, 6.2), (328, 113.5, 4.6), (328, 113.5, 2)], 1.6))
ob = junta(ob, cil(7, -5, 2, (297, 114.5), n=40)); print("metade", abertas(ob), round(volume(ob)))
# ---- a outra metade, e o aspecto de peça moldada
outra = copia(ob); outra.data.transform(Matrix.Scale(-1, 4, (0, 1, 0))); bm = bmesh.new(); bm.from_mesh(outra.data); bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.to_mesh(outra.data); bm.free()
ob = junta(ob, outra); fundido(ob, .55, 7, 90000); so_a_maior(ob)
for s in (1, -1):                                                       # furos depois de moldar, com a quina viva
    oval = lambda x, y, a, b, g: [(x + a * np.cos(t) * np.cos(g) - b * np.sin(t) * np.sin(g), s * (y + a * np.cos(t) * np.sin(g) + b * np.sin(t) * np.cos(g))) for t in np.linspace(0, 2 * np.pi, 48, endpoint=False)]
    ob = menos(ob, prisma(oval(16.9, 76.7, 10, 11.6, .25), -12, 14), prisma(oval(-15.9, 70.6, 10.6, 12, .25), -14, 12), ligar((270.5, s * 73.5, -6), (270.5, s * 73.5, 12), 4.2), cil(5.3, -12, 9, (297, s * 114.5), n=40))
    for xm, y, z in ((138.5, 153, -8.5), (276, 161, -14.5)): ob = menos(ob, ligar((xm, s * (y - 4), z), (xm, s * (y + 5), z), 2.7))
    ob = menos(ob, ligar((4.8, s * 118, -13), (4.8, s * 128, -13), 3.4))
pronta(ob, "moldura", 0)
for s, l in ((1, "e"), (-1, "d")):
    T = lambda x, y, z: (x, s * y, z)
    b = menos(cil(5.2, -8.5, 2.2, (297, s * 114.5), n=40), cil(3.15, -12, 9, (297, s * 114.5), n=32)); pronta(b, f"bucha_{l}", .3)
    c = prisma([(x, s * y) for x, y in casco([(260, 68, 4), (279, 68, 4), (260, 83, 4), (279, 83, 4)], 32)], -1.6, .2); c = mais(c, caixa(262, 277, *sorted((s * 64.2, s * 65.8)), -1.2, 3.6), caixa(262, 277, *sorted((s * 64.2, s * 79)), 2.2, 3.6)); c = menos(c, ligar(T(270.5, 73.5, -6), T(270.5, 73.5, 12), 3.3)); pronta(c, f"porca_{l}", .3)
    eixo = lambda r0, y0, r1, y1: cone(r0, y0 * s, r1, y1 * s, (-13, 4.8), "y", 32)          # no eixo y o contorno é (z, x)
    aleta = lambda a: chapa([(4.8 + r * np.cos(a), s * y, -13 + r * np.sin(a)) for r, y in ((-5, 128.5), (-5, 130.5), (-1.2, 138.4), (1.2, 138.4), (5, 130.5), (5, 128.5))], 1.7)          # ponta em seta, de quatro aletas
    p = mais(eixo(3.2, 119, 2.4, 137.5), eixo(6, 124.4, 6, 126), aleta(.8), aleta(.8 + np.pi / 2)); pronta(p, f"pino_{l}", .25)
exportar(SAIDA, REL, ["espessura de 2,3 mm", "raio das quinas", "nervuras e dentes dos engates", "pino de plástico", "forma da porca de chapa", "simetria"])
