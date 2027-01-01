"""P92 · Aba do painel da NS200 UG2 (JL181712, prancha 43, item 6, "New": FLAP ASSEMBLY INSTRUMENT CLUSTER): a capa de plástico que segura e cerca o painel, com as duas pernas que vão ao garfo.

Uso: blender -b --python-exit-code 1 --python ref/blender/aba_painel_ug2.py -- <saida.glb> <relatorio.json>
Fontes: cinco fotos do anúncio da ChapaMotoParts (estoque 00531716). As marcas de 24 pontos deram, juntas, a câmera de cada foto (erro mediano de 1,0 pixel em 450). Os furos da chapa entraram
sem supor simetria; nas pernas e nas orelhas a simetria é suposta. As beiradas foram achadas no espaço, cruzando os traçados de duas a quatro fotos: não são contorno de foto.
Escala: o furo de passagem dos parafusos M8 das pernas (item 8 da prancha) deu 9 mm, a folga normal, com 0,42 mm por unidade; lido em 12 a 13 pixels, pode errar uns 8 %.
Referencial (mm): a chapa do fundo está no plano X = 0; X para a frente da moto, Y para a esquerda, Z para cima na chapa (na moto ela fica deitada).
Supostos: espessura de 2,3 mm, raio das quinas, fundo da caixa da tomada, dobras de dentro das pernas, igualdade das duas pernas. Fora: letras, marcas do molde, espumas.
"""
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from chapas import *  # noqa: E402,F401,F403
from solidos import *  # noqa: E402,F401,F403

SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]
# volta do corpo, do meio de cima para a esquerda da moto: canto da chapa (y, z), crista da boca, meio do caminho (ou None) e beirada de fora
CIMA = [((0, 51), (-5, 0, 63), (-4, 0, 76), (0, 0, 88)), ((18, 50), (-7.5, 18, 61), (-5, 21, 74), (-2, 24, 85)), ((35, 44), (-13, 34, 55), (-7, 37, 70), (-4, 39, 82)), ((40, 46), (-17, 41, 56.5), (-10, 42, 69), (-5, 44, 81)), ((47, 52), (-24, 47, 58), (-14, 48, 66), (-7, 51, 79)), ((58, 50), (-25, 57, 59), (-17, 60, 64), (-9, 62, 74)),
        ((72, 45), (-24.5, 71, 54), None, (-10, 76, 65)), ((81, 41.5), (-25, 82, 48), None, (-9, 83, 54)), ((90, 37), (-27, 92, 40), None, (-11, 90, 49)), ((95, 29), (-30, 97, 27), None, (-16, 102, 41)), ((99, 18), (-32, 100.5, 15), None, (-28, 114, 30)), ((103, 5), (-32, 103, 3), None, (-29, 121.5, 9)),
        ((106, -6), (-30, 105, -9), None, (-27, 125, -9)), ((106.5, -9), (-29, 105, -16), (-27.5, 114, -18), (-22, 135, -23)), ((106, -11), (-29, 103, -20.5), (-25.5, 123, -35), (-9, 131, -38)), ((103, -15), (-29, 97, -26), (-25, 123, -41.5), (6, 123, -47)), ((99, -18), (-29, 91, -31), (-28, 111, -49), (20, 113, -51)),
        ((95, -21), (-28, 87.5, -35), (-31, 98, -57.5), (20, 106, -57)), ((91, -24), (-26.5, 84, -38), (-27, 93, -56), (8, 97, -60)), ((86, -27), (-25, 80, -40), (-19, 86, -50), (-4, 88, -54))]
BAIXO = [((80, -31), (-29, 76, -41), None, (-15, 80, -51)), ((66, -40), (-25, 61, -46), None, (-14, 66, -56)), ((51, -48.5), (-23, 44, -52), None, (-11, 54, -58)), ((40, -51), (-23, 36, -55), None, (-9, 44, -62)), ((32, -52), (-23, 29, -58), None, (-8, 36, -70)), ((17, -52.5), (-22, 18, -61), None, (-12, 23, -77)),
         ((7, -50), (-20, 9, -60), None, (-14, 11, -75)), ((1, -46), (-19, 3, -57), None, (-15, 3, -70)), ((-6, -39), (-19, -3, -50), None, (-16, -3, -64)), ((-12, -35.5), (-22, -9, -42.5), None, (-17, -9, -58.5)), ((-20, -34.5), (-25, -17, -39), None, (-14, -18, -53)), ((-28, -35), (-25, -26, -38.5), None, (-12, -27, -51)),
         ((-36, -38.5), (-24, -37, -43), None, (-11, -35, -54)), ((-44, -42), (-22, -47, -51), None, (-12, -43, -59)), ((-52, -42.5), (-23, -54, -50.5), None, (-16, -52, -60)), ((-61, -40.5), (-24, -62, -48), None, (-20, -61, -58.5)), ((-75, -32.5), (-28, -74, -41), None, (-18, -77, -52))]
esp = lambda e: ((-e[0][0], e[0][1]), (e[1][0] - 2, -e[1][1] * .97, e[1][2] - 1), None if e[2] is None or e[1][2] < -10 else (e[2][0], -e[2][1], e[2][2]), (e[3][0], -e[3][1], e[3][2]))          # do lado direito não há tomada: a bochecha é lisa
VOLTA = CIMA + BAIXO + [esp(e) for e in CIMA[:0:-1]]
JANELA = [(42.9, 38.5), (41.5, 39.7), (36, 40), (3, 41.2), (-20, 40.9), (-34.8, 39.8), (-36.7, 38), (-34.3, 21.3), (-30.8, -2.5), (-27.1, -27.5), (-24, -28.7), (-14, -29.3), (-9.2, -32.4), (-5.3, -37.5), (4.7, -38), (9, -35.5), (26.7, -34.2), (27, -23.5), (31.2, -7.1), (36.3, 13.2), (40.4, 26.3)]
OVAL_E = [(51.9, -3.9), (55, -4.2), (57.5, -6), (60.4, -11), (64.2, -21), (64.5, -26.4), (62.6, -30), (59, -32.5), (54.6, -33.5), (50.4, -31.4), (46.1, -25), (42.4, -16), (42.3, -10.5), (44, -6.6), (47.5, -4.4)]
OVAL_D = [(-65.3, -21), (-63.8, -16.6), (-60.4, -13.9), (-56.4, -13.9), (-47.7, -16.6), (-44, -19.5), (-42.3, -25), (-43.7, -31), (-47.2, -34.3), (-51.3, -34.8), (-60, -31.6), (-63.9, -29), (-65.3, -25.9)]
FUROS = [(55.6, 26.5, 6.7), (81.5, 10.5, 4.2), (80, -9.8, 6.4), (35.5, -31.5, 4.2), (-54.8, 26.3, 6.9), (-80.5, 11.3, 4.2), (-78.9, -9, 6.6)]
TOMADA = [(109, -20), (88.5, -34), (97, -55), (120, -40)]
# perna esquerda, da orelha à ponta: beirada de dentro, dobra, linha das bocas, canto da chapa das bocas e beirada de fora, dobrada para dentro
PERNA = [((21, 117, -47), (20, 113, -50), (15, 113, -65), (9, 113, -76), (10, 110, -74)), ((32, 112, -46.5), (32, 109, -52), (25, 112.5, -72), (20, 112, -82), (19, 107, -77)), ((42, 107, -45), (42, 106, -56), (38, 109, -79), (30, 111, -87), (30, 104, -84)),
         ((50, 103, -43), (49, 105, -60), (46, 106, -81), (41, 105, -88), (40, 100.5, -84)), ((62, 98, -41), (58, 102, -64), (51, 102, -76), (51, 98.5, -81), (51, 97, -79)), ((72, 95, -40), (68, 97, -66), (62, 98, -74), (62, 94.5, -78), (62, 93, -77)),
         ((82, 92, -38), (78, 92, -66), (73, 94, -77), (74, 89.5, -81), (74, 88, -80)), ((92, 90, -36), (87, 88.5, -66), (84, 91, -84), (84, 88, -93), (84, 83.5, -85)), ((102, 88, -34), (95, 86, -68), (91, 92, -91), (88, 92.5, -104), (82.5, 90, -96.5)),
         ((114, 84, -29), (106, 82, -71), (106, 88, -99), (105, 91, -111), (100, 84.5, -103)), ((126, 80, -26), (116, 78.5, -75), (119, 82, -100), (117, 83, -109.5), (116, 79.5, -108)), ((141, 72, -29), (125, 75, -79), (126, 76, -95), (125, 76, -103), (125, 74.5, -102)),
         ((140, 68, -54), (136, 70, -79), (135, 70, -87), (134, 70, -90), (134, 69, -90)), ((154, 61, -58), (149, 62, -75), (149, 61.5, -78), (149, 61, -80), (149, 60, -80)), ((172, 54, -60), (166, 52, -69), (165, 51.5, -71), (164, 51, -73), (164, 50.5, -73)),
         ((188, 50, -62), (182, 44, -65), (180, 42, -66), (179, 41, -66.5), (179, 40, -66.5))]


def macia(P, voltas, passo=6, fecha=False):
    """Linha pelas estações P, `passo` colunas por vão, com as quinas amaciadas `voltas` vezes."""
    P = N(P, float); P = np.vstack([P, P[:1]]) if fecha else P; u = np.linspace(0, len(P) - 1, (len(P) - 1) * passo + 1); c = np.stack([np.interp(u, range(len(P)), P[:, k]) for k in range(3)], 1)
    if fecha: c = c[:-1]
    for _ in range(voltas):
        if fecha: c = (np.roll(c, 1, 0) + 2 * c + np.roll(c, -1, 0)) / 4
        else: c[1:-1] = (c[:-2] + 2 * c[1:-1] + c[2:]) / 4
    return np.vstack([c, c[:4]]) if fecha else c


mistura = lambda a, b, k: a * (1 - k) + b * k


def para_frente(G, **k):
    """Folha com a espessura para longe do piloto (X cresce): a face que se vê fica onde as fotos a puseram."""
    obs = [folha(G, vira=v, **k) for v in (1, -1)]; x = [np.mean([w.co.x for w in o.data.vertices]) for o in obs]; fica = int(x[1] > x[0]); bpy.data.objects.remove(obs[1 - fica]); return obs[fica]




def redondo(P, r):
    """Contorno fechado com um raio `r` em cada canto."""
    P = N(P, float); S = []
    for a, b, c in zip(np.roll(P, 1, 0), P, np.roll(P, -1, 0)):
        u, v = (a - b) / np.linalg.norm(a - b), (c - b) / np.linalg.norm(c - b); S += [tuple(q) for q in arco(b + u * min(r, np.linalg.norm(a - b) * .45), b, b + v * min(r, np.linalg.norm(c - b) * .45), 6)]
    return S


def liso(P, voltas=3):
    """Contorno fechado traçado ponto a ponto, com as quinas comidas."""
    for _ in range(voltas): P = [q for a, b in zip(P, P[1:] + P[:1]) for q in ((a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75))]
    return P


limpar()
# ---- corpo: parede da chapa até a crista, e a face de fora que volta da crista à beirada
c, r, o = (macia(l, v, fecha=True) for l, v in (([(0, *e[0]) for e in VOLTA], 2), ([e[1] for e in VOLTA], 1), ([e[3] for e in VOLTA], 2)))
m = macia([e[2] if e[2] else tuple((N(e[1], float) + N(e[3], float)) / 2 + N([0, 0, 0])) for e in VOLTA], 2, fecha=True)
aba = o + (o - m) / np.linalg.norm(o - m, axis=1)[:, None] * .1 + (2, 0, 0)
ob = para_frente([c, mistura(c, r, .08), mistura(c, r, .5), mistura(c, r, .92), r, mistura(r, m, .12), mistura(r, m, .5), mistura(r, m, .9), m, mistura(m, o, .1), mistura(m, o, .35), mistura(m, o, .65), mistura(m, o, .95), o, aba])
ob = junta(ob, prisma([(y, z) for _, y, z in c[:-4]], -.3, ESP, "x"))
# caixa da tomada do carregador, atrás da janela da bochecha esquerda
cy, cz = np.mean(TOMADA, 0); cresce = lambda k: [(cy + (y - cy) * k, cz + (z - cz) * k) for y, z in TOMADA]
ob = junta(ob, menos(prisma(redondo(cresce(1.18), 4.5), -27, -18, "x"), prisma(redondo(TOMADA, 3.5), -40, 0, "x")), prisma([TOMADA[0], TOMADA[1], cresce(1.15)[1], cresce(1.15)[0]], -27, -2, "x"))
# filete do verso, em volta da chapa
ob = junta(ob, tubo([(ESP + .2, y * .985, z * .985) for _, y, z in np.vstack([c[:-4:2], c[:1]])], 1.3, 8))
fundido(ob, .5, 3, 90000); so_a_maior(ob)
ob = menos(ob, prisma(JANELA, -6, 8, "x"), prisma(liso(OVAL_E), -6, 8, "x"), prisma(liso(OVAL_D), -6, 8, "x"), *[prisma(circ(d, (y, z), 48), -6, 8, "x") for y, z, d in FUROS], prisma(redondo(TOMADA, 3.5), -45, 4, "x"), prisma(redondo([(88.5, -42), (93, -53), (90.6, -54), (86.1, -43)], 1.1), -45, -23, "x"), caixa(-4, 8, 12, 21, -56, -50.5))
for k, f in ((.25, 3.5), (.5, 2), (.72, 3)): ob = mais(ob, prisma([(97 + 23 * (k + d) + n * .55, -55 + 15 * (k + d) - n * .84) for d, n in ((-f / 50, 1.5), (-f / 60, -1.6), (f / 60, -1.6), (f / 50, 1.5))], -24, -18.5, "x"))          # dentes da beirada da tomada
pronta(ob, "corpo", 0)
# ---- pernas: chapa com as bocas, dobra e aba de dentro; buchas dos parafusos M8
L = [macia([e[k] for e in PERNA], v) for k, v in ((0, 1), (1, 0), (2, 0), (3, 0), (4, 0))]; L[3] = mistura(L[1], L[3], .84); L[2] = mistura(L[1], L[3], .7); x = L[1][:, :1]; oco = np.clip((x - 50) / 25, 0, 1) * np.clip((150 - x) / 25, 0, 1) * (0, -6, 2)
p = folha([L[0], mistura(L[0], L[1], .5) + oco, mistura(L[0], L[1], .9) + oco * .6, L[1], mistura(L[1], L[2], .08), mistura(L[1], L[2], .5), L[2], mistura(L[2], L[3], .5), mistura(L[2], L[3], .93), L[3], mistura(L[3], L[4], .1), L[4]])
BOSSA = [(N([32.3, 92.4, -69.5]), N([34.5, 110, -76])), (N([106.9, 76.6, -92.6]), N([106, 88, -98]))]
for a, b in BOSSA: p = junta(p, ligar(a, b - (b - a) / np.linalg.norm(b - a) * 2.5, 9.4, 40))
p = junta(p, chapa([(72, 96, -66), (86, 89, -66), (104, 84, -36)], 2), chapa([(90, 88, -67), (104, 82.5, -70), (140, 72, -27)], 2))
fundido(p, .5, 3, 45000); so_a_maior(p)
for a, b in BOSSA:
    d = (b - a) / np.linalg.norm(b - a); p = menos(p, ligar(a + d * 2.5, b + d * 6, 6.9, 40), ligar(a - d * 4, b, 4.5, 32))
q = copia(p); q.data.transform(Matrix.Scale(-1, 4, (0, 1, 0))); bm = bmesh.new(); bm.from_mesh(q.data); bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.to_mesh(q.data); bm.free()
pronta(p, "perna_e", 0); pronta(q, "perna_d", 0)
exportar(SAIDA, REL, ["espessura de 2,3 mm", "raio das quinas", "caixa da tomada", "dobras de dentro das pernas", "pernas iguais"])
