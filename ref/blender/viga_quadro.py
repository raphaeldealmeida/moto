"""P128 · A viga lateral do quadro perimetral da NS200 (52JL1045) como função de distância: uma forma só, usada pelo quadro (quadro_ug2.py) e pelo começo das vigas na caixa de direção (direcao_ug2.py).

Referencial da moto, em mm: x para a frente a partir do contato do pneu de trás, y para a esquerda, z para cima. Viga esquerda; a direita é o espelho (suposto).
De onde veio (docs/lotes/referencias-p128.md): o contorno de lado, das fotos da UG2 (casca, P95 e P122: menos 10,5 mm na altura) até x 850 e, daí para a frente, escondido pela capa do tanque, das três figuras
do quadro nu (medir_quadro.py); a faixa de baixo que foge para dentro e a dobra do cotovelo, da casca; a face de dentro, de dois furos lidos nas figuras, com a folga da caixa de ar.
Supostos: a seção fechada, a espessura da chapa, os rebaixos de dentro e a distância do meio na parte da frente.
"""
import math

import numpy as np

from rede_sdf import cilindro, forte, rampa, suave

CASTER, BOCA, CHAO = 0.4537856055185257, 816.7, 1448.0        # cáster de 26 graus; boca de baixo do tubo ao longo do eixo (direcao-viva.ts); entre-eixos mais trail
SEN, COS = math.sin(CASTER), math.cos(CASTER)
eixo = lambda s: (CHAO - SEN * (BOCA + s), 0.0, COS * (BOCA + s))                                          # ponto do eixo de direção, `s` mm acima da boca de baixo
def no_tubo(x, y, z):
    """Da moto para o referencial da caixa de direção (x para a frente, y para a esquerda, z ao longo do eixo)."""
    a, _, c = eixo(0); return (x - a) * COS + (z - c) * SEN, y, -(x - a) * SEN + (z - c) * COS
def na_moto(x, y, z):
    a, _, c = eixo(0); return a + x * COS - z * SEN, y, c + x * SEN + z * COS


PIVO, CHAPA = (563.1, 401.3), 2.5
EMENDA = -58.0                                                # plano, no referencial do tubo, em que a viga passa do arquivo da caixa para o do quadro
_s, _b = eixo(119), eixo(15)
PERFIL = [(_s[0], _s[2]), (1006, 829), (960, 801), (925, 780), (889, 759), (852, 741), (817, 726), (760, 702), (700, 671), (649, 641), (600, 612), (545, 580), (512, 558), (493, 537), (483, 515), (482, 460), (488, 390), (496, 320), (497, 275), (508, 258), (558, 256), (566, 264),
          (567, 340), (576, 362), (588, 390), (593, 415), (590, 440), (584, 460), (588, 485), (604, 506), (690, 550), (760, 586), (854, 631), (905, 655), (958, 686), (1005, 714), (_b[0], _b[2])]
FORA = [(480, 158), (600, 152), (840, 150), (900, 139), (960, 113), (1006, 72), (1040, 41), (1085, 28)]
DENTRO = [(480, 114.6), (600, 113), (680, 101), (760, 97), (830, 93), (880, 84), (960, 61), (1006, 29), (1040, 12), (1085, 6)]
VINCO = [(549, 489), (594, 534), (731, 636), (880, 676), (960, 716), (1060, 790)]                              # abaixo desta linha a face de fora foge para dentro
VINCO_ALTO = [(549, 545), (600, 585), (700, 640), (817, 699), (900, 735), (1060, 840)]                     # e acima desta também, menos
# eixos dos tubos que encostam na viga: ela abre lugar para eles
TRILHO = [(752, 105, 689), (690, 105, 697), (600, 105, 709), (450, 105, 724), (330, 105, 735), (285, 103, 741), (240, 98, 757), (180, 90, 783), (100, 80, 813), (0, 71, 846), (-24, 69, 853)]
ESCORA = [(566, 109, 573), (420, 104, 640), (250, 92, 714), (130, 82, 768), (60, 76, 806), (12, 72, 838)]
R_TRILHO, R_ESCORA = 13.5, 10.0


def chaikin(P, n=1):
    for _ in range(n):
        P = [tuple(.75 * a + .25 * b for a, b in zip(p, q)) if k == 0 else tuple(.25 * a + .75 * b for a, b in zip(p, q)) for p, q in zip(P, P[1:] + P[:1]) for k in (0, 1)]
    return P


def poli(x, z, P):
    """Distância com sinal até um polígono qualquer (negativa dentro)."""
    d, fora = np.full(np.shape(x), 1e9), np.ones(np.shape(x))
    for (x0, z0), (x1, z1) in zip(P, P[1:] + P[:1]):
        ex, ez, wx, wz = x1 - x0, z1 - z0, x - x0, z - z0; t = np.clip((wx * ex + wz * ez) / (ex * ex + ez * ez), 0, 1)
        d = np.minimum(d, (wx - ex * t) ** 2 + (wz - ez * t) ** 2); a, b, c = z >= z0, z < z1, ex * wz > ez * wx
        fora = np.where((a & b & c) | (~a & ~b & ~c), -fora, fora)
    return fora * np.sqrt(d)


def ao_longo(x, y, z, P):
    """Distância até uma linha quebrada no espaço."""
    d = np.full(np.shape(x), 1e9)
    for a, b in zip(P, P[1:]):
        e = [q - p for p, q in zip(a, b)]; w = (x - a[0], y - a[1], z - a[2]); t = np.clip(sum(i * j for i, j in zip(w, e)) / sum(j * j for j in e), 0, 1)
        d = np.minimum(d, sum((i - t * j) ** 2 for i, j in zip(w, e)))
    return np.sqrt(d)


def lisa(x, P):
    """Interpolação com as quinas amaciadas."""
    X, Y = zip(*P); return sum(np.interp(x + k, X, Y) for k in (-16, -8, 0, 8, 16)) / 5


LISO = chaikin(PERFIL)
def y_fora(x, z):
    """Face de fora da viga, sem os detalhes."""
    y = lisa(x, FORA); d = z - np.interp(x, [482, 602], [561.5, 489.5]); y = y + 4 * (1 - rampa(d, -12, 14)) * (1 - rampa(x, 600, 630))      # dobra do cotovelo: a perna fica por fora
    fundo = z - np.interp(x, *zip(*VINCO)); alto = z - np.interp(x, *zip(*VINCO_ALTO)); return y - (.46 * np.maximum(0, -suave(fundo, np.zeros_like(fundo), 3)) + .30 * np.maximum(0, alto)) * rampa(x, 560, 640) * (1 - .55 * rampa(x, 900, 1000))


PINOS = [(499.6, 449), (545, 360.6), (515, 269), (551, 268.5)]   # furos pequenos da perna: os dois de cima prendem a chapa da pedaleira (fotos da UG2, P122)
def viga(x, y, z, tubo=28.45):
    """Viga esquerda inteira, por fora, da caixa de direção ao pé da perna."""
    p = poli(x, z, LISO); yo, yi = y_fora(x, z), lisa(x, DENTRO); lado = poli(x, z, [(493, 462), (509, 462), (550, 338), (560, 322), (575, 315), (575, 240), (480, 240), (480, 440)])
    yo = yo - 24.5 * (1 - rampa(z, 300, 380))                                                                                          # o pé recolhe: os pedais passam por fora dele (suposto)
    yo = yo + 4.2 * (1 - rampa(lado, -1.6, .8))                                                                                    # chapa de baixo da perna, em degrau
    vao = np.interp(x, [900, 930, 974, 1000, 1012], [0, 74, 74, 58.5, 0]); yi = np.maximum(yi, yi + (vao - yi) * (1 - rampa(z, 727, 741)) * (vao > yi))            # vão da unidade do ABS e do suporte dela (suposto)
    d = forte(forte(p, y - yo, 8), yi - y, 5)
    h = 8 * rampa(x, 640, 690) * (1 - rampa(x, 850, 905)); aba = np.maximum(np.maximum(np.abs(y - (yi + 9)) - 2.2, p - h), np.maximum(640 - x, x - 905)); d = suave(d, aba, 4)              # aba da costura, embaixo
    for a, b, r in (((700, 622), (800, 672), 15), ((655, 592), (600, 560), 13), ((532, 470), (520, 330), 11)):                       # rebaixos da face de dentro
        t = np.clip(((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2), 0, 1); c = np.hypot(x - a[0] - t * (b[0] - a[0]), z - a[1] - t * (b[1] - a[1])) - r
        d = forte(d, -forte(c, y - yi - 5, 4), 3)
    for c, r in (((875, 729), 15), ((722, 612), 12), ((560, 452), 11)):                                                              # três buchas da face de dentro
        q = np.hypot(x - c[0], z - c[1]); d = suave(d, np.maximum(q - r, np.maximum(yi - 2.5 - y, y - yi - 8)), 3)
    q = np.hypot(x - PIVO[0], z - PIVO[1]); d = suave(d, np.maximum(q - 23.5, np.maximum(114.6 - y, y - yo - 2.5)), 4)                # bucha do pivô: a chapa de dentro é o apoio do eixo, a de fora dá passagem à porca
    teto = 746.5 + .62 * np.maximum(x - 900, 0) + 1.9 * np.maximum(y - 117, 0); d = forte(d, .5 * (z - teto), 8)                    # o tanque assenta na parte de dentro: a face de cima cai para lá
    d = np.maximum(d, R_TRILHO + .1 - ao_longo(x, y, z, TRILHO[:3])); d = np.maximum(d, R_ESCORA + .1 - ao_longo(x, y, z, ESCORA[:2]))
    X, Y, Z = no_tubo(x, y, z); return np.maximum(d, tubo - np.hypot(X, Y))


FUROS_DE_FORA = [(*c, 4.2, 8) for c in PINOS] + [(880, 706, 4, 8)]          # (x, z, raio, fundura a partir da face de fora); o do pivô e os das buchas em `furos`
BUCHAS = [((875, 729), 7.5), ((722, 612), 6), ((560, 452), 5.5)]
def furos():
    """Cilindros a tirar da viga pronta: (x, z, raio, de y, até y). Saem redondos, ao contrário dos da rede."""
    y = lambda x, z: float(y_fora(np.array([float(x)]), np.array([float(z)]))[0]); dentro = lambda x: float(lisa(np.array([float(x)]), DENTRO)[0])
    return [(*PIVO, 17.6, 125.1, 200), (*PIVO, 8.1, 90, 130)] + [(x, z, r, y(x, z) - (24.5 if z < 300 else 0) - f, 200) for x, z, r, f in FUROS_DE_FORA] + [(*c, r, dentro(c[0]) - 10, dentro(c[0]) + 6) for c, r in BUCHAS]


def miolo(x, y, z):
    """O vão entre as duas chapas. Fica longe da bucha do pivô, e a viga sai fechada em volta dele."""
    q = np.hypot(x - PIVO[0], z - PIVO[1]); return np.maximum(viga(x, y, z) + CHAPA, 26 - q)
