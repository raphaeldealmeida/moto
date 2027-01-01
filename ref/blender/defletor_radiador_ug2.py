"""P92 · Defletores internos do radiador da NS200 UG2 (56JL244X e 56JL254X, prancha 55, itens 8 e 13: SHROUD INNER LH JL181018 e RH JL181020): a tira preta com a fenda, entre o radiador e a tampa.

Uso: blender -b --python-exit-code 1 --python ref/blender/defletor_radiador_ug2.py -- <lh|rh> <saida.glb> <relatorio.json>
O nome não é o lado: a peça gravada LH vai no lado DIREITO da moto, e a RH no esquerdo. A prancha 55 desenha o item 8 (LH) com a forma que a prancha 40 monta na tampa direita, e as fotos do giro mostram o mesmo
(fenda para trás, orelhas para a frente, ponta dobrada em cima).
Fontes: fotos dos anúncios da ChapaMotoParts 00515551 (LH, quatro fotos), 00515552 e 00531710 (RH). 13 pontos em sete fotos deram, juntas, as câmeras (erro mediano de 1,2 pixel);
a RH entrou como espelho da LH. Os contornos foram lidos nos planos da peça, pela frente e pelo verso, e concordam a 1 ou 2 mm. Fotos que não serviram para modelar: 00515552-3 e -5 (só a câmera foi resolvida nelas).
Escala: a distância entre os dois furos de parafuso da placa, 116 mm, lida na foto giro-05 pela câmera dela; com ela os furos das orelhas dão 6 a 7 mm (folga de um M6). Pode errar uns 8 %.
Referencial (mm): origem no furo da placa grande (o de baixo, na moto), X da ponta dobrada para a placa grande, Z para fora da moto e Y para o lado das orelhas (a frente da moto), na LH.
Supostos: espessura de 2,2 mm, raio das quinas, altura da saia (8 a 10 mm, lida com folga de uns 2 mm). Fora: letras, tabela de datas e marcas de extrator do verso.
"""
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from chapas import *  # noqa: E402,F401,F403
from solidos import *  # noqa: E402,F401,F403

LADO, SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:3]
E = 2.2
zb = lambda x, y=0: min(0, (47.63 + .48 * x + .015 * y) / .877)          # a ponta dobra em x = -99 e cai 28,7 graus


def redondo(P, r, n=6):
    """Contorno fechado com raio `r` (um número, ou um por canto)."""
    P = N(P, float); S = []; r = r if isinstance(r, (list, tuple)) else [r] * len(P)
    for a, b, c, q in zip(np.roll(P, 1, 0), P, np.roll(P, -1, 0), r):
        u, v = (a - b) / np.linalg.norm(a - b), (c - b) / np.linalg.norm(c - b); S += [tuple(w) for w in arco(b + u * min(q, np.linalg.norm(a - b) * .48), b, b + v * min(q, np.linalg.norm(c - b) * .48), n)]
    return S


def por_dentro(G, esp=E):
    """Folha com a espessura para dentro da peça (das duas mãos, a de menor volume da caixa)."""
    obs = [folha(G, esp, v) for v in (1, -1)]; t = [np.prod(np.ptp(N([w.co for w in o.data.vertices]), axis=0)) for o in obs]; fica = int(t[1] < t[0]); bpy.data.objects.remove(obs[1 - fica]); return obs[fica]


limpar()
# ---- placa de cima, ponta dobrada (com o canto redondo) e o verso do rebaixo, que aparece por trás como um ressalto de flancos inclinados
BOCA = [(-9.6, -12), (-15.2, 2.2), (-18, 5.1), (-69.8, 5.5), (-72.3, 3.2), (-79.2, -11)]                       # beirada do degrau, em cima
FUNDO = [(-12.4, -12), (-17.4, .6), (-19.4, 2.7), (-68.8, 3.1), (-70.4, 1.8), (-76.4, -11)]                    # pé do degrau
abre = lambda P, d: [(x + d * kx, y + d * ky) for (x, y), (kx, ky) in zip(P, [(1.1, 0), (1, .5), (.45, 1), (-.45, 1), (-1, .5), (-1.1, 0)])]
ponta = malha([(x, y, zb(x, y) - h) for h in (0, E) for x, y in ((-98.5, -13.7), (-123.6, -12.6), (-127, -9.4), (-125.6, 15.9), (-98.5, 16.1))], [(0, 1, 2, 3, 4), (5, 6, 7, 8, 9), (0, 1, 6, 5), (1, 2, 7, 6), (2, 3, 8, 7), (3, 4, 9, 8), (4, 0, 5, 9)])
corta = lambda P, y: [(x, max(y, b)) for x, b in P]                                                         # o ressalto morre na saia
ressalto = solido([(redondo(corta(abre(FUNDO, 5.4), -9.5), [.1, 3, 3, 3, 3, .1]), -E + .3), (redondo(corta(abre(FUNDO, 2.2), -9.5), [.1, 2.5, 2.5, 2.5, 2.5, .1]), -2.7 - E + .5), (redondo(corta(abre(FUNDO, 1.4), -9.5), [.1, 2, 2, 2, 2, .1]), -2.7 - E)])
# ---- saia em volta: da quina de cima à beirada de baixo (a ponta dobrada fica aberta)
SAIA = [((-127, -9.6, zb(-127)), (-127.5, -11.8, zb(-127) - 5.4)), ((-126.1, -11.8, zb(-126.1)), (-126.7, -15.2, zb(-127) - 7.2)), ((-123.4, -12.8, zb(-123.4)), (-124.4, -17, zb(-124.4) - 8)), ((-112, -13.4, zb(-112)), (-111, -16.9, zb(-111) - 8)), ((-99, -14, 0), (-98.4, -17.1, -8.3)), ((-84, -13.8, 0), (-84.5, -16.8, -8.3)), ((-80.8, -12.6, 0), (-81, -15.6, -8.2)), ((-78.2, -10.6, 0), (-78, -13, -8)), ((-75, -9.5, 0), (-75, -11.9, -7.7)),
        ((-45, -9.4, 0), (-45, -11.7, -7.6)), ((-14.5, -9.5, 0), (-14.5, -11.9, -7.7)), ((-11.2, -10.6, 0), (-11.5, -12.8, -8)), ((-8.8, -12.6, 0), (-8.8, -15, -8)), ((-5.5, -14.6, 0), (-5, -17.3, -8.2)), ((5, -14.8, 0), (5, -17.8, -8.4)), ((16, -14.7, 0), (19, -17.6, -7.8)), ((18.6, -13.2, 0), (22.8, -16, -7.8)), ((19.4, -10.8, 0), (24.4, -12.6, -7.8)), ((18.2, -7.8, 0), (23.3, -8, -8)),
        ((13.2, 1, 0), (19.2, 2.8, -8.8)), ((8.2, 9.6, 0), (13.6, 12.8, -9)), ((5.2, 13.2, 0), (9, 17.6, -9)), ((.8, 15, 0), (2, 19.9, -9)), ((-6, 15.4, 0), (-6, 20.2, -9)), ((-50, 15.8, 0), (-50, 20.8, -9.3)), ((-99, 16.4, 0), (-100, 22.2, -10.2)), ((-112, 16.3, zb(-112)), (-113, 22.6, zb(-113) - 10)), ((-125.5, 16.2, zb(-125.5)), (-127.4, 22.8, zb(-127) - 9.6))]
a, b = (N([s[k] for s in SAIA], float) for k in (0, 1)); u = np.linspace(0, len(SAIA) - 1, (len(SAIA) - 1) * 6 + 1); linha = lambda P: np.stack([np.interp(u, range(len(P)), P[:, k]) for k in range(3)], 1); a, b = linha(a), linha(b)
for _ in range(6): a[1:-1], b[1:-1] = [(q[:-2] + 2 * q[1:-1] + q[2:]) / 4 for q in (a, b)]
plano = a[a[:, 0] > -99.2][:, :2]; placa = prisma([(-99.3, -13.7)] + [tuple(q) for q in plano + (N([-40, 1]) - plano) * .006] + [(-99.3, 16.1)], -E, 0)                                    # a placa vai até a quina da saia
ob = junta(placa, ponta, ressalto, por_dentro([a] + [np.c_[a[:, :2] + (b - a)[:, :2] * f, a[:, 2] + (b - a)[:, 2] * g] for f, g in ((.16, .02), (.33, .09), (.47, .22), (.6, .4))] + [b]))
# ---- orelhas: a própria saia continua para baixo, com a raiz larga e em curva dos dois lados, e dobra para fora, paralela à placa
L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(b[:, :2], axis=0), axis=1))]; ZO = -14.6
perto = lambda p: L[np.argmin(np.hypot(*(b[:, :2] - p).T))]; na_saia = lambda l, w: N([np.interp(l, L, (a * (1 - w) + b * w)[:, k]) for k in range(3)])
orelha = lambda P, r, h: prisma(redondo(P, r), h - E / 2, h + E / 2)


def raiz(p0, p1, f0, f1, folga=5.5, n=26):
    """Parede entre a saia (de p0 a p1, em planta) e a dobra da orelha (de f0 a f1): alarga para cima num quarto de volta."""
    l0, l1 = perto(p0), perto(p1); f0, f1 = N(f0, float), N(f1, float); G = []
    for w in np.linspace(0, 1, 12):
        d = folga * (1 - np.sqrt(max(0, 1 - (1 - min(1, w / .8)) ** 2))); t = np.linspace(-d / abs(l1 - l0), 1 + d / abs(l1 - l0), n)
        q = max(0, (w - .2) / .8); G.append([(1 - q) * na_saia(l0 + (l1 - l0) * k, min(1, .7 + 1.5 * w)) + q * (f0 + (f1 - f0) * k) for k in t])          # desce pela saia até a beirada e só então vai à dobra
    return por_dentro(G)


ob = junta(ob, raiz((-5.5, 20.2), (-28.5, 20.4), (-5.7, 22.6, ZO + .3), (-28.6, 22.6, ZO + .3)), orelha([(-5.7, 20.9), (-5.2, 40.9), (-28.9, 40.9), (-28.6, 20.9)], [.2, 5, 5, .2], ZO))
ob = junta(ob, raiz((19.4, 2.5), (8.2, 18), (20, 6, ZO + .3), (11.2, 22.2, ZO + .3), 7.5), orelha([(18.6, 5), (30.4, 20), (28.8, 29.4), (17.4, 30.8), (9.9, 21)], [.2, 5, 6, 5, .2], ZO))
# a orelha da ponta sai da própria face, numa dobra em S
S = arco((-123.6, 0, zb(-123.6)), (-125.9, 0, zb(-125.9)), (-127.2, 0, -16.9), 7)[:-1] + arco((-127.2, 0, -16.9), (-128.5, 0, -19.1), (-132, 0, -19.1), 7)
S = [[(x, y, z - .1) for y in np.linspace(-5, 12.9, 8)] for x, _, z in S]; duas = [folha(S, E, k) for k in (1, -1)]; duas.sort(key=lambda o: sum(w.co.z for w in o.data.vertices)); bpy.data.objects.remove(duas[1])
ob = junta(ob, duas[0], orelha([(-129, -5), (-141.7, -4.2), (-141, 13.1), (-129, 12.9)], [.2, 4, 4, .2], -20.2))
# ---- o rebaixo da frente corta a placa e a saia; depois a grade fina dá o raio das quinas
aplicar(ob, "REMESH", mode="VOXEL", voxel_size=.38, adaptivity=0)                     # primeiro tudo vira um sólido só
sai = lambda P, d: [(P[0][0] + d, -30)] + P + [(P[-1][0] - d, -30)]
ob = menos(ob, solido([(redondo(sai(FUNDO, 1), [.1, .1, 2, 2, 2, 2, .1, .1]), -2.7), (redondo(sai(BOCA, 1), [.1, .1, 2, 2, 2, 2, .1, .1]), .05), (redondo(sai(abre(BOCA, 1), 1), [.1, .1, 2, 2, 2, 2, .1, .1]), 2)]))
v = N([-.48, -.015, .877]); B = N([-115.65, 1.57, zb(-115.65, 1.57)])
ob = menos(ob, solido([(circ(4.6, n=48), -.5), (circ(7, n=48), .15), (circ(7, n=48), 2)]), ligar(B - v * .45, B + v * 4, 5.6, 48))
fundido(ob, .38, 7, 60000); so_a_maior(ob)
# ---- furos, fenda e o dente da ponta, com a quina viva
ob = menos(ob, prisma(circ(3.4, n=48), -8, 4), ligar(B - v * 8, B + v * 6, 3.4, 48))
ob = menos(ob, *[prisma(circ(2.95, c, 48), h - 4, h + 4) for c, h in (((22.9, 23.8), ZO), ((-17.6, 33.8), ZO), ((-135.1, 4.5), -20.2))], prisma(casco([(-21.6, -2.4, 1.95), (-67.4, -2.4, 1.95)], 32), -9, 2), prisma(redondo([(-134, 13), (-134, 16.2), (-122.8, 16.2), (-122.8, 13)], 1), zb(-125) - 6, zb(-125) + 6))
if LADO == "rh":
    ob.data.transform(Matrix.Scale(-1, 4, (0, 1, 0))); bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.to_mesh(ob.data); bm.free()
pronta(ob, "defletor", 0)
exportar(SAIDA, REL, ["espessura de 2,2 mm", "raio das quinas", "altura da saia", "RH igual ao espelho da LH"])
