"""P92 e P94 · Capa superior do tanque da NS200 UG2 (56JL222V vermelha, 56JL227T preta; prancha 54, item 1): casca, faixa clara, peça preta de trás e as orelhas de dentro.

Uso: blender -b --python-exit-code 1 --python ref/blender/capa_tanque_ug2.py -- <saida.glb> <relatorio.json>
Fontes: dois anúncios da ChapaMotoParts (56JL222V, quatro fotos; estoque 00515522, seis fotos) e o giro da Bajaj (câmeras em dados/casca-ug2-cameras.json).
Pontos marcados nas dez fotos soltas e em doze do giro deram juntos a câmera de cada foto e o lugar da peça na moto. A escala vem só do furo (raio de 53,5 mm, o
da tampa do kit 36JL0290); com ela livre, o giro da moto inteira pediu 0,9995 dela, ou seja, as duas concordam.
A superfície é uma grade de controle de 11 estações (da borda da frente ao meio da traseira) por 8 linhas (do eixo à borda de baixo), ajustada às linhas marcadas
e aos contornos das fotos: não há contorno traçado e extrudado. Recortes, furos, assentos, faixa e peça preta são marcados nessa superfície.
P94: os vincos do topo saíram da grade. Cada um é uma curva única em planta (VINCO, o princípio de pele.py), achada no espaço por marcas em sete fotos de quatro peças, e a altura
dela some para trás; curvas que são quina (vinco, aresta da lateral, lábio da concha, degrau do encaixe, assento) viram arestas da malha.
Referencial: GRADE em mm da moto (X para a frente a partir do eixo da roda de trás, Y para a esquerda, Z a partir do chão); a peça sai com a origem no centro do furo
e os eixos da MOTO, sem inclinar. Simétrica por suposição. Supostos: espessura de 2,5 mm, fundo do assento dos parafusos, do encaixe da peça preta e da concha do guidão, níveis da peça preta e a forma de orelhas, suportes, nervuras e dentes de dentro.
Fora de propósito: logotipo, nome em relevo, etiqueta, marcas de molde e a ligeira torção da peça usada.
"""
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from solidos import *  # noqa: E402,F401,F403
from mathutils.geometry import delaunay_2d_cdt  # noqa: E402

FURO = np.array([817.3, 0, 992.4]); INCLINA = math.radians(9.56)          # centro do furo na moto; o plano desce para a frente
ESP = 2.5                                                                 # espessura (suposta)
XC = 725.0                                                                # polo: dali para trás as estações giram em leque
GRADE = np.array([
    [(961.9, 0, 937.2), (953, 63.1, 928.4), (948.5, 120.3, 940), (941.7, 152, 933.8), (920.7, 173.8, 925.1), (900.2, 187.1, 885.6), (895.9, 175.6, 853.6), (891.4, 163.2, 818.9)],
    [(903.6, 0, 966.9), (902.7, 61.7, 959.4), (897.4, 109.2, 955.8), (893.6, 136.7, 948.5), (881.9, 171.1, 942.2), (867, 190.5, 895.4), (862.3, 173.8, 863.7), (857.1, 155.6, 829.2)],
    [(845.2, 0, 992.8), (848.7, 63.5, 983), (844.4, 99.4, 974.5), (843.1, 123.1, 964.9), (838.4, 160.9, 957.2), (831.1, 189.7, 907.2), (825.8, 169, 875), (819.9, 146.7, 840.1)],
    [(798.2, 0, 1001.6), (798, 64.4, 992.7), (798, 94, 988.3), (798, 115.3, 979.6), (797.1, 146, 966.9), (796.6, 178.2, 917.7), (791.8, 159.3, 885.2), (786.5, 138.7, 850)],
    [(760.4, 0, 1000), (757.5, 63.3, 996.4), (759.2, 89.1, 991.8), (760, 107.4, 986.6), (761, 132.2, 972.2), (762.7, 164, 925.6), (760.4, 146.4, 891), (757.9, 127.2, 853.4)],
    [(725.2, 0, 997.9), (725.1, 62.6, 993.7), (725, 82.4, 990.4), (725, 97, 986.6), (725, 118.6, 975), (725, 146.7, 932.8), (725, 132.9, 891.4), (725, 118.2, 846.7)],
    [(725, 0, 997.9), (702.6, 60.6, 991.9), (700.2, 74.6, 989.3), (697.1, 84.8, 986.6), (691.5, 104.2, 976.6), (684.5, 129, 940.2), (686.2, 121.2, 888.9), (687.8, 112.5, 833.7)],
    [(725, 0, 997.9), (685.9, 52, 991.3), (678.9, 62.1, 988.7), (673.4, 69.2, 986.3), (661.2, 85.4, 978.2), (641.8, 109.7, 945.7), (642.3, 107.6, 890.4), (643.1, 105.4, 829.1)],
    [(725, 0, 998), (673.4, 38.4, 990.7), (662.7, 45.6, 988), (655.8, 50.6, 986), (637.9, 63.1, 979.4), (605.1, 85.3, 949.3), (600.1, 87.3, 898.3), (595.4, 89.1, 842.9)],
    [(725, 0, 997.9), (665, 20.1, 990.2), (652.4, 24, 987.4), (644.2, 26.7, 985.4), (621.9, 33.9, 979.4), (579.5, 47.8, 952.6), (565.2, 51.4, 908.8), (553.1, 55.8, 856.1)],
    [(725, 0, 997.9), (663.4, 0, 990), (650.6, 0, 987.2), (641.9, 0, 985.2), (617.8, 0, 979), (573.9, 0, 953.8), (553.7, 0, 913.5), (545, 0, 858.8)]])
EST = np.array([0, .09, .2, .32, .44, .56, .66, .75, .83, .915, 1.0]); LIN = np.array([0, .21, .31, .42, .57, .73, .86, 1.0]); POLO = 5; ARESTA = 5
ARCO = np.array([0, .21, .335, .42, .55, .73, .86, 1.0])                  # passo de cada linha na curva lisa, perto do comprimento de verdade
GRADE[8:, 5, 0] -= 1.5; GRADE[8:, 6, 0] -= 3; GRADE[8:, 7, 0] -= 2.5                               # a traseira é mais cheia embaixo da peça preta (fotos 1 e 3 da capa preta)
V_LADO = [1, 1, 1, 1, 1, 1, 1, 1, 1, .6, .4]                               # vinco da lateral em cada estação (1 vivo, 0 liso); os do topo não são da grade: ver VINCO


# ---------- superfície ----------
def rampa(v, a, b):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


_M = {}


def natural(xn, x):
    """Matriz da spline cúbica natural: valores em x a partir dos valores nos nós."""
    n, h, ch = len(xn), np.diff(xn), tuple(xn)
    if ch not in _M:
        A, B = np.eye(n), np.zeros((n, n))
        for i in range(1, n - 1):
            A[i, i - 1:i + 2] = h[i - 1], 2 * (h[i - 1] + h[i]), h[i]; B[i, i - 1:i + 2] = 6 / h[i - 1], -6 / h[i - 1] - 6 / h[i], 6 / h[i]
        _M[ch] = np.linalg.solve(A, B)
    m = _M[ch]; k = np.clip(np.searchsorted(xn, x, "right") - 1, 0, n - 2); t1, t0, H = xn[k + 1] - x, x - xn[k], h[k]; E = np.eye(n)
    c = lambda t: (t ** 3 / H - H * t) / 6
    return (E[k] * t1[:, None] + E[k + 1] * t0[:, None]) / H[:, None] + m[k] * c(t1)[:, None] + m[k + 1] * c(t0)[:, None]


def transversal(v, par, cortes):
    """O mesmo em trechos separados nos vincos; o primeiro trecho é espelhado no eixo (par: +1 ou -1)."""
    M, lim, u = np.zeros((len(v), 8)), [0, *cortes, 7], np.interp(v, LIN, ARCO)
    for a, b in zip(lim, lim[1:]):
        m = (v >= LIN[a]) & (v <= LIN[b])
        if a == 0:
            E = np.eye(b + 1); e = np.vstack([par * E[1:][::-1], E]); e[b] *= par > 0; M[np.ix_(m, range(b + 1))] = natural(np.r_[-ARCO[1:b + 1][::-1], ARCO[:b + 1]], u[m]) @ e
        else:
            M[np.ix_(m, range(a, b + 1))] = natural(ARCO[a:b + 1], u[m])
    return M


def crua(s, v):
    """Metade esquerda: s vai da borda da frente (0) ao meio da traseira (1); v, do eixo (0) à borda de baixo (1)."""
    est = np.r_[EST, 2 - EST[-2:-6:-1]]; E = np.eye(11); par, imp = np.vstack([E, E[-2:-6:-1]]), np.vstack([E, -E[-2:-6:-1]]); imp[10] = 0
    Sx, Sy = natural(est, s) @ par, natural(est, s) @ imp; X = np.zeros((3, len(s)))
    for i in range(11):
        P = GRADE[i] - [XC, 0, 0]
        T = {p: V_LADO[i] * transversal(v, p, [ARESTA]) + (1 - V_LADO[i]) * transversal(v, p, []) for p in (1, -1)}
        X += np.stack([Sx[:, i] * (T[1 if i <= POLO else -1] @ P[:, 0]), Sy[:, i] * (T[-1] @ P[:, 1]), Sx[:, i] * (T[1] @ P[:, 2])])
    return X.T + [XC, 0, 0]


KA = 1.4                                                                  # carta plana: a para a frente (cauda em leque atrás de a = 0), b para a esquerda
carta = lambda s, v: ((EST[POLO] - s) * KA, v) if s <= EST[POLO] else (-v * math.sin((s - EST[POLO]) / (1 - EST[POLO]) * math.pi / 2), v * math.cos((s - EST[POLO]) / (1 - EST[POLO]) * math.pi / 2))


def descarta(q):
    a, b = q[:, 0], q[:, 1]; atras = a < 0; v = np.where(atras, np.hypot(a, b), np.abs(b)); f = np.arctan2(-a, np.abs(b) + 1e-12)
    return np.where(atras, EST[POLO] + (1 - EST[POLO]) * f / (math.pi / 2), EST[POLO] - a / KA), v, np.where(b < 0, -1.0, 1.0)


CO, SO = math.cos(INCLINA), math.sin(INCLINA); EIXO, NORMAL = np.array([CO, 0, -SO]), np.array([SO, 0, CO])
BORDA = None                                                              # ângulo, altura da superfície crua e raio na beirada do furo
ALMOFADA = [(.700, .2146), (.7235, .1555), (.7325, .1425), (.84, .0805)]          # degrau em volta de cada parafuso da frente


def lado_da_linha(q, L):
    """Distância com sinal (carta) até a poligonal; positiva do lado do parafuso."""
    q = np.stack([q[:, 0], np.abs(q[:, 1])], 1); L = np.array(L); d = np.full(len(q), 9.0); s = np.ones(len(q))
    for a, b in zip(L, L[1:]):
        e = b - a; w = q - a; t = np.clip(w @ e / (e @ e), 0, 1); r = np.linalg.norm(w - t[:, None] * e, axis=1); m = r < d; d[m] = r[m]; s[m] = np.sign(e[0] * w[m, 1] - e[1] * w[m, 0])
    return d * s


def casca(q):
    """Superfície de fora na carta (mm, eixos da moto, origem no centro do furo)."""
    q = np.asarray(q, float); s, v, l = descarta(q); s, v = np.clip(s, -.02, 1), np.clip(v, 0, 1.05); P = 0
    alem = np.maximum(v - 1, 0); v = np.minimum(v, 1); raio = np.minimum(.0028, 1 - v)          # a quina viva da lateral vira raio de 1 mm
    pesos = ((-1, .11), (-.6, .23), (0, .32), (.6, .23), (1, .11)); u = np.concatenate([v + k * raio for k, _ in pesos]); T = crua(np.tile(np.maximum(s, 0), 5), np.abs(u)); n = len(s)
    for i, (_, w) in enumerate(pesos):
        p = T[i * n:i * n + n]; g = np.where(u[i * n:i * n + n] < 0, -1.0, 1.0); p[:, 1] *= g; p[:, 0] = np.where((s > EST[POLO]) & (g < 0), 2 * XC - p[:, 0], p[:, 0]); P = P + w * p
    if alem.any():                                                        # além da borda de baixo segue reto
        P = P + (P - crua(np.maximum(s, 0), v - .03)) * (alem / .03)[:, None]
    if (s < 0).any():
        P = P + (s * (P - crua(np.full(len(s), .02), v)).T / .02 * -1).T * (s < 0)[:, None]
    P[:, 1] *= l; P = P - FURO; x, y = P @ EIXO, P[:, 1]
    if BORDA is None:
        return P
    r = np.hypot(x, y); t = np.arctan2(y, x); e, R = np.interp(t, BORDA[0], BORDA[1]), np.interp(t, BORDA[0], BORDA[2]); k = np.where(r < R, P @ NORMAL, e) * (1 - rampa(r - R, 0, 42))
    return P - NORMAL * k[:, None]                                        # a beirada do furo fica num plano só; a correção some em 42 mm


# Vincos do topo: cada um é uma curva só, em planta (mm da moto), e não uma linha da grade. Pé (junto ao painel do furo) e quina achados no espaço com 110 marcas
# em sete fotos de quatro peças; a maioria cai a menos de 2 mm das curvas. Colunas: x, pé, quina, altura da quina acima da superfície lisa.
VINCO = np.array([(965, 62.6, 70.8, 10.2), (930, 63.0, 72.2, 11.2), (890, 63.5, 73.8, 12), (850, 63.8, 74.0, 11.5), (817, 63.8, 72.8, 9), (785, 63.1, 70.0, 7.5), (750, 61.6, 66.6, 5.5), (715, 59.4, 62.9, 3.3), (685, 57.2, 60.0, 1.5), (655, 55.0, 57.6, 0), (600, 51.0, 53.6, 0)], float)[::-1]
# Concha do guidão: o lábio de fora, também em planta, fecha em arco na quina; última coluna, o fundo (suposto, pelas sombras).
CONCHA = np.array([(965, 160, 5), (945, 152, 5), (920, 141, 5), (895, 129, 4.6), (870, 115, 3.6), (850, 102, 2.2), (835, 92, .9), (822, 84, 0), (600, 70, 0)], float)[::-1]
PAINEL_F = np.array([(600, 0), (868, 0), (890, 1), (910, 3.6), (930, 7), (950, 9.5), (972, 11)], float)          # quanto o painel da frente sobe ao lado dos parafusos, com zero no eixo: o pé do vinco (7,6 mm em x = 930) e a borda da frente (11 mm), achados no espaço, dão um painel quase plano
RAIO_V = 1.5                                                              # raio das quinas dos vincos (suposto)


def no_vinco(x):
    """Pé, quina, altura, lábio e fundo da concha em cada x (mm da moto)."""
    x = np.clip(x, 600, 965); return *(natural(VINCO[:, 0], x) @ VINCO[:, k] for k in (1, 2)), np.interp(x, _XS, _H), np.interp(x, _XS, _L), np.interp(x, _XS, _F), np.interp(x, _XS, _S)


def _macio(T, k, n):
    v = np.interp(_XS, T[:, 0], T[:, k]); j = np.hanning(n); return np.convolve(np.pad(v, n // 2, "edge"), j / j.sum(), "valid")


_XS = np.arange(600, 966.0); _S = _macio(PAINEL_F, 1, 41); _H, _L, _F = _macio(VINCO, 3, 71), _macio(CONCHA, 1, 21), _macio(CONCHA, 2, 21)


def relevo(x, y):
    """Quanto a superfície lisa sobe (mm) no ponto (x da moto, |y|): a face entre o pé e a quina, a queda para fora e a concha."""
    p, q, h, l, f, sobe = no_vinco(x); w = q - p; cai = np.maximum(l - q, 38); o = 0
    for k, peso in ((-1, .11), (-.6, .23), (0, .32), (.6, .23), (1, .11)):
        d = y + k * RAIO_V * np.minimum(1, w / 6); t = np.clip((d - q) / cai, 0, 1); perfil = np.where(d < q, np.clip((d - p) / w, 0, 1), (1 - t) ** 2)
        c = np.clip((y + k * 3.2 - q) / np.maximum(l - q, 1), 0, 1); o = o + peso * (h * perfil + sobe * np.where(d < q, rampa(np.abs(d), 0, 48), (1 - t) ** 2) - f * 2.9 * c ** 1.3 * (1 - c))
    return o


ENCAIXE, ENCAIXE_D = 3.0, 1.5                                                             # fundo do rebaixo da peça preta (suposto: as fotos mostram a fresta escura e o degrau por dentro, não a medida)
LABIO, PE_ENCAIXE = [(.832, .7405), (.86, .7385), (.89, .7345), (.93, .733), (1.0, .7325)], [(1.0, .9755), (.975, .963), (.945, .941), (.912, .921), (.900, .917), (.866, .836), (.831, .7435)]          # em (s, v)
_ENC = []


def no_encaixe(q, por_dentro=False):
    """Quanto o corpo afunda (mm) onde a peça preta entra: o lábio de cima segue a aresta da lateral; a borda de baixo fica escondida sob a peça. Na face de dentro o degrau é mais largo."""
    if not _ENC:
        a, b = (np.array(na_carta(x)) * [1, 1] for x in (LABIO, PE_ENCAIXE)); e = np.array([1, -1]); _ENC.append(np.concatenate([a, a[::-1] * e, b[::-1] * e, b]))
    o = np.zeros(len(q)); m = (q[:, 0] < -.2) & (np.hypot(*q.T) > .70)
    if m.any():
        p = q[m]; d = ate(p, _ENC[0]) * np.where(dentro(p, _ENC[0]), 290, -290); o[m] = (ENCAIXE_D if por_dentro else ENCAIXE) * rampa(d, np.interp(np.hypot(*p.T), [.75, .80], [2, -14]) if por_dentro else 0, 2.2)
    return o


def superficie(q, encaixe=True):
    """A casca com os vincos, a concha, o encaixe da peça preta e o assento rebaixado dos dois parafusos da frente."""
    q = np.asarray(q, float); P = casca(q)
    if encaixe and (e := no_encaixe(q, encaixe == "dentro")).any():
        i = np.where(e > 0)[0]; A, B = (casca(q[i] + d) - casca(q[i] - d) for d in ((.003, 0), (0, .003))); N = np.cross(A, B); P[i] -= N / np.linalg.norm(N, axis=1, keepdims=True) * e[i][:, None]
    P[:, 2] += relevo(P[:, 0] + FURO[0], np.abs(P[:, 1])); m = (q[:, 0] > .68) & (np.abs(q[:, 1]) < .30); a = np.zeros(len(q))
    f = np.clip((q[m, 0] - .700) / .088, 0, 1.1); d = np.clip(lado_da_linha(q[m], ALMOFADA) / degrau(q[m, 0]) / 2 + .5, 0, 1)
    a[m] = (REBAIXO[0] + (REBAIXO[1] - REBAIXO[0]) * f) * (.7 if encaixe == "dentro" else 1) * d * (1 - rampa(np.abs(q[m, 1]), .206, .214)); return P - NORMAL * a[:, None]


# Fundo do assento dos parafusos, atrás e na borda da frente: é uma faceta mais inclinada que o painel. O furo, redondo na foto 4 da preta e achatado (0,56) na de cima,
# pede uns 42 graus, contra 28 do painel; com 3,8 mm na frente ficam uns 35 (o resto é dúvida da câmera). Por dentro ele salta 70 % disso (fotos 5 e 6 da preta).
REBAIXO = (.9, 3.8); FURO_P = 5.2                                         # raio do furo, pelas mesmas duas fotos
degrau = lambda a: .0035 + .0035 * np.clip((a - .70) / .088, 0, 1.1)      # meia largura da rampa do assento, mais larga na frente (foto 4 da preta)


def fora(q, h=.0016, encaixe=True):
    """Ponto e normal; sem o encaixe, é onde a peça preta se apoia."""
    q = np.asarray(q, float); P = superficie(q, encaixe); A, B = (superficie(q + d, encaixe) - superficie(q - d, encaixe) for d in ((h, 0), (0, h))); N = np.cross(A, B); return P, N / np.linalg.norm(N, axis=1, keepdims=True)


def em_planta(xy, q=None):
    """Pontos da carta que caem em (x da moto, y), por Newton amortecido; só na metade esquerda do topo."""
    xy = np.asarray(xy, float); alvo = xy - [FURO[0], 0]; x = xy[:, 0]; a = np.where(x > XC, np.interp(x, GRADE[:6, 1, 0][::-1], (EST[POLO] - EST[:6])[::-1] * KA), (x - XC) / 295); q = np.stack([a, xy[:, 1] / 295], 1) if q is None else q
    for _ in range(14):
        q[:, 0] = np.minimum(q[:, 0], .808); J = np.stack([(casca(q + d) - casca(q - d))[:, :2] / .002 for d in ((.001, 0), (0, .001))], 2); q = q - np.clip(np.einsum("nij,nj->ni", np.linalg.pinv(J), casca(q)[:, :2] - alvo), -.05, .05)
    return q


# ---------- chapas sobre uma carta ----------
def dentro(q, C):
    C = np.asarray(C); r = np.zeros(len(q), bool)
    for a, b in zip(C, np.roll(C, -1, 0)):
        r ^= ((a[1] > q[:, 1]) != (b[1] > q[:, 1])) & (q[:, 0] < (b[0] - a[0]) * (q[:, 1] - a[1]) / (b[1] - a[1] + 1e-15) + a[0])
    return r


def ate(q, C):
    C = np.asarray(C, float); d = np.full(len(q), 1e9)
    for a, b in zip(C, np.roll(C, -1, 0)):
        e = b - a; w = q - a; t = np.clip(w @ e / (e @ e + 1e-15), 0, 1); d = np.minimum(d, np.linalg.norm(w - t[:, None] * e, axis=1))
    return d


def reparte(C, passo, fecha=True):
    C = [np.array(p, float) for p in C]; o = []
    for a, b in zip(C, C[1:] + C[:1] if fecha else C[1:]):
        n = max(1, round(np.linalg.norm(b - a) / passo)); o += [a + (b - a) * i / n for i in range(n)]
    return np.array(o if fecha else o + [C[-1]])


def macia(C, r):
    """Cantos da poligonal fechada arredondados, com o raio limitado pelos lados."""
    C = [np.array(p, float) for p in C]; o = []
    for a, b, c in zip(C[-1:] + C, C, C[1:] + C[:1]):
        k = min(r, .45 * np.linalg.norm(a - b), .45 * np.linalg.norm(c - b)); p, q = b + (a - b) / np.linalg.norm(a - b) * k, b + (c - b) / np.linalg.norm(c - b) * k
        o += [(1 - t) ** 2 * p + 2 * t * (1 - t) * b + t * t * q for t in np.linspace(0, 1, 5)]
    return o


def chapa(contorno, furos, pontos, leva, passo, folga=.45, meia=False, justos=None, partes=False, linhas=()):
    """Chapa fechada: triangula o contorno (com furos) na carta e leva os pontos às duas faces. `leva(q, aro)` devolve fora e dentro; aro = distância à borda (mm)."""
    aros = [reparte(contorno, passo)] + [np.asarray(f) for f in furos]; q = np.asarray(pontos); ok = dentro(q, aros[0]) & (ate(q, aros[0]) > folga * passo)
    for f in aros[1:]:
        ok &= ~dentro(q, f) & (ate(q, f) > folga * passo)
    if meia:
        ok &= q[:, 1] > .3 * passo
    bordas, ar, n = [], [], 0
    for c in aros:
        bordas.append(c); ar += [(n + i, n + (i + 1) % len(c)) for i in range(len(c))]; n += len(c)
    if justos is not None:
        justos = justos[dentro(justos, aros[0]) & (ate(justos, aros[0]) > .0012) & (justos[:, 1] > .0012 if meia else True)]
        for f in aros[1:]:
            justos = justos[~dentro(justos, f) & (ate(justos, f) > .0035)]
        if len(justos):
            q, ok = q[ok], None; m_ = np.min([((q[:, None] - justos[None, i:i + 400]) ** 2).sum(-1).min(1) for i in range(0, len(justos), 400)], 0) > (.42 * passo) ** 2; q = np.concatenate([q[m_], justos]); ok = np.ones(len(q), bool)
    U = []
    for L in linhas:                                                      # vincos: curvas que têm de ser arestas da malha
        L = np.asarray(L); k = dentro(L, aros[0]) & (ate(L, aros[0]) > .002) & (L[:, 1] > .002 if meia else True)
        if meia:                                                          # a linha que cruza o eixo encosta nele
            z = np.abs(L[:, 1]) < 1e-9; L[z, 1] = 0; k |= z
        for f in aros[1:]:
            k &= ~dentro(L, f) & (ate(L, f) > .0035)
        i = np.where(k)[0]; ar += [(n + a, n + a + 1) for a in range(len(i) - 1) if i[a + 1] == i[a] + 1]; U.append(L[i]); n += len(i)
    if U:
        u = np.concatenate(U); q = q[ok]; ok = np.min([((q[:, None] - u[None, i:i + 400]) ** 2).sum(-1).min(1) for i in range(0, len(u), 400)], 0) > (.45 * passo) ** 2
    T = np.concatenate(bordas + U + [q[ok]]); V, _, F, *_ = delaunay_2d_cdt([Vector(p) for p in T], ar, [], 0, 1e-7); V = np.array([v[:] for v in V]); F = np.array([f for f in F]); g = V[F].mean(1); m = dentro(g, aros[0])
    for f in aros[1:]:
        m &= ~dentro(g, f)
    F = F[m]; x = V[F]; vira = np.cross(x[:, 1] - x[:, 0], x[:, 2] - x[:, 0]) < 0; F[vira] = F[vira][:, ::-1]; usa = np.unique(F); novo = np.zeros(len(V), int); novo[usa] = np.arange(len(usa)); V, F = V[usa], novo[F]
    if meia:                                                              # a outra metade é a mesma malha, espelhada no eixo
        V[np.abs(V[:, 1]) < 1e-6, 1] = 0; eixo = V[:, 1] == 0; par = np.arange(len(V)); par[~eixo] = len(V) + np.arange((~eixo).sum()); V = np.concatenate([V, V[~eixo] * [1, -1]]); F = np.concatenate([F, par[F][:, ::-1]])
    E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); D = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); _, inv, c = np.unique(E, axis=0, return_inverse=True, return_counts=True); D = D[c[inv.reshape(-1)] == 1]
    P, _ = fora(V) if leva is None else (None, None); A, B = leva(V); k = len(V)
    faces = F.tolist() + (F[:, ::-1] + k).tolist() + [(b, a, a + k, b + k) for a, b in D.tolist()]
    if not partes:
        return malha(np.concatenate([A, B]).tolist(), faces)
    o = malha(np.concatenate([A, B]).tolist(), faces); o.data.update(); return o, k


def malha_da_carta(passo, vincos=True):
    """Pontos do miolo: linhas paralelas na frente, anéis na cauda, mais juntos perto dos vincos."""
    v = [*np.arange(0, 1, passo)]
    if vincos:
        v = [x for x in v if abs(x - LIN[ARESTA]) > .010]                 # a aresta da lateral entra como linha presa
    v = sorted(v); w = np.array([x for i, x in enumerate(v) if i == 0 or x - v[i - 1] > .003]); o = [(a, s * b) for a in np.arange(0, .84, passo) for b in w for s in ((1, -1) if b else (1,))]
    for r in w[w > 0]:
        k = LIN[np.argmin(np.abs(LIN - r))]; n = max(6, round(math.pi * (k if vincos and abs(k - r) < .009 else r) / (passo * 2.3))); o += [(-r * math.sin(math.pi * i / n), r * math.cos(math.pi * i / n)) for i in range(1, n)]
    return np.array(o)


espelho = lambda L: L + [(a, -b) for a, b in L[::-1] if abs(b) > 1e-6]
junto = lambda *L: np.concatenate(L)


def inversa(alvo, q):
    """Pontos da carta cuja projeção no plano do furo é `alvo` (mm, à frente e à esquerda do centro), por Newton."""
    f = lambda q: (lambda P: np.stack([P @ EIXO, P[:, 1]], 1))(casca(q))
    for _ in range(6):
        J = np.stack([(f(q + d) - f(q - d)) / .002 for d in ((.001, 0), (0, .001))], 2); q = q - np.linalg.solve(J, (f(q) - alvo)[..., None])[..., 0]
    return q


# ---------- marcas na superfície, lidas nas fotos ----------
FRENTE = [(.7775, 0), (.783, .10), (.7875, .185), (.787, .208), (.777, .2215), (.759, .230), (.740, .239), (.725, .250), (.715, .264), (.711, .280), (.714, .295), (.732, .3095), (.752, .319), (.764, .326), (.7455, .375), (.727, .432), (.700, .520), (.667, .588), (.616, .657), (.542, .735),
          (.60, .812), (.66, .885), (.71, .95), (.749, .9995)]          # borda, recorte do guidão, bico, borda reta até o canto do vinco e ponta de baixo
BICO, CANTO = 13, 19
# peça preta de trás, em (s, v), do canto da lateral ao meio
TOPO = [(.836, .744), (.895, .7455), (.930, .753), (.953, .7615), (.964, .759), (.976, .7545), (1.0, .7565)]
QUEBRA = [(.841, .749), (.897, .752), (.923, .762), (.954, .782), (.961, .777), (.975, .761), (1.0, .7635)]          # aresta de baixo do chanfro
JANELA = [(.872, .7635), (.926, .791), (.934, .808), (.9585, .924)]          # média das marcas em duas fotos (2 da preta, 3 da vermelha), a até 3 mm uma da outra
FUNDO = [(.836, .746), (.870, .832), (.902, .914), (.910, .927), (.945, .948), (.975, .971), (1.0, .984)]
PAINEL = [(.9585, .924), (.970, .939), (.984, .953), (1.0, .9595)]          # barra do escudo do meio
FAIXA = [(-.903, .435), (-.872, .449), (-.832, .474), (-.180, .826), (-.060, .846), (.680, .915)]          # canto de trás, topo curto quase reto e a descida até a frente, na carta


def curva(P, n=6):
    """Curva lisa que passa pelos pontos (Catmull-Rom)."""
    P = [np.array(p, float) for p in P]; P = [2 * P[0] - P[1], *P, 2 * P[-1] - P[-2]]; o = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        o += [tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)) for t in np.arange(n) / n]
    return o


na_carta = lambda P, passo=.006: [carta(*p) for p in reparte(P, passo, False)]          # reta em (s, v), que na cauda é curva na carta


def recua(C, mm):
    """Pontos para dentro do contorno fechado, a tantos mm da borda."""
    C = np.asarray(C); t = np.roll(C, -1, 0) - np.roll(C, 1, 0); n = np.stack([-t[:, 1], t[:, 0]], 1) / (np.linalg.norm(t, axis=1, keepdims=True) + 1e-12); n *= 1 if dentro(C[:1] + n[:1] * 1e-3, C)[0] else -1
    k = np.linalg.norm(casca(C + n * .004) - casca(C), axis=1); q = C + n * (mm * .004 / k)[:, None]; return q[dentro(q, C) & (ate(q, C) > .6 * np.min(mm * .004 / k))]


def reta(p, q, passo=3.0):
    """Pontos da carta ao longo da corda reta, no espaço, entre dois pontos da superfície."""
    A, B = casca(np.array([p, q])); n = max(2, int(np.linalg.norm(B - A) / passo)); t = np.linspace(0, 1, n, endpoint=False)[:, None]; alvo = A + (B - A) * t; x = np.array(p) + (np.array(q) - np.array(p)) * t
    for _ in range(8):
        e = alvo - casca(x); J = np.stack([(casca(x + d) - casca(x - d)) / .002 for d in ((.001, 0), (0, .001))], 2); x = x + np.clip(np.stack([np.linalg.lstsq(j, k, rcond=None)[0] for j, k in zip(J, e)]), -.05, .05)
    return [tuple(v) for v in x]


BEIRA = lambda s: .9995 + .007 * max(0, 1 - abs(s - .742) / .055) ** 1.3          # a borda de baixo faz bico onde a lateral encontra a traseira


def lateral(L, d):
    """Linha paralela a uma poligonal aberta da carta."""
    L = np.array(L, float); t = np.gradient(L, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); return L + d * np.stack([-t[:, 1], t[:, 0]], 1)


def capa():
    """Face pintada com a espessura da borda (capa) e face de dentro, fosca, com as nervuras (capa_dentro): a mesma casca separada na aresta de dentro."""
    global BORDA
    beira = [carta(s, BEIRA(s)) for s in np.linspace(.045, 1, 150)]
    F = curva(FRENTE[:3], 3) + curva(FRENTE[2:BICO + 1], 5) + curva(FRENTE[BICO:CANTO + 1], 5) + curva(FRENTE[CANTO:], 5); F = [(a, max(b, 0)) for a, b in F]
    n = 220; t = np.linspace(0, 2 * math.pi, n, endpoint=False); disco = np.stack([np.clip(53.5 * np.cos(t), -48.7, 48.7), 53.5 * np.sin(t)], 1)
    u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[disco, disco[:1]], axis=0), axis=1))]; k = np.linspace(0, u[-1], n, endpoint=False); disco = np.stack([np.interp(k, u, np.r_[disco[:, i], disco[:1, i]]) for i in (0, 1)], 1)
    for _ in range(3):                                                    # o encontro do arco com a reta tem um raio pequeno
        disco = .25 * np.roll(disco, 1, 0) + .5 * disco + .25 * np.roll(disco, -1, 0)
    q = inversa(disco, disco / [185, 295] + [.41, 0]); t = np.arctan2(disco[:, 1], disco[:, 0]); o = np.argsort(t); t = t[o]; e = (casca(q) @ NORMAL)[o]; R = np.hypot(*disco.T)[o]
    print("beirada crua fora do plano (mm):", e.min().round(1), e.max().round(1)); BORDA = [np.r_[t[-1] - 2 * math.pi, t, t[0] + 2 * math.pi], np.r_[e[-1], e, e[0]], np.r_[R[-1], R, R[0]]]
    nn = np.roll(disco, -1, 0) - np.roll(disco, 1, 0); nn = np.stack([nn[:, 1], -nn[:, 0]], 1) / np.linalg.norm(nn, axis=1, keepdims=True); furo = inversa(disco, q); aneis = []
    for d in (.25, .6, 1.0, 1.5, 3.2):
        aneis.append(inversa(disco + nn * d, furo + nn * d / [185, 295]))
    lado = furo[:, 1] > 1e-6; arco = furo[lado]; arco = arco[np.argsort(np.arctan2(disco[lado, 1], disco[lado, 0]))]          # da frente (a maior) para trás
    ang = np.interp([0, math.pi], t, np.arange(len(t))); pf, pt = (inversa(np.array([[x, 0.]]), np.array([[x / 185 + .41, 0.]]))[0] for x in (48.7, -48.7))
    eixo = lambda a, b: [(x, 0.0) for x in np.linspace(a, b, max(2, int(abs(a - b) / .0125)), endpoint=False)]; perto = [[(inversa(np.array([[g * (48.7 + d), 0.]]), np.array([[g * (48.7 + d) / 185 + .41, 0.]]))[0][0], 0.0) for d in (.25, .6, 1.0, 1.5, 3.2)] for g in (1, -1)]
    C = [(a, b) for a, b in F[1:]] + beira[:-1] + eixo(beira[-1][0], perto[1][-1][0]) + perto[1][::-1] + [(pt[0], 0.0)] + [tuple(x) for x in arco[::-1]] + [(pf[0], 0.0)] + perto[0][:-1] + eixo(perto[0][-1][0], F[0][0]) + [F[0]]
    c = np.array([[.7515, .184]]); A, B = ((superficie(c + d) - superficie(c - d))[0] / .002 for d in ((.001, 0), (0, .001))); J = np.stack([A, B], 1); U = np.linalg.qr(J)[0]; t_ = np.linspace(0, 2 * math.pi, 28, endpoint=False)
    paraf = [c + (np.linalg.pinv(J) @ (FURO_P * (np.outer(U[:, 0], np.cos(t_)) + np.outer(U[:, 1], np.sin(t_))))).T]          # círculo de verdade no plano do assento
    L = reparte(ALMOFADA[:-1] + [(.796, .1059)], .007, False); j = [np.concatenate(aneis)]; assento = [lateral(L, (k * degrau(L[:, 0]))[:, None]) for k in (-1.35, -1, 0, 1, 1.35)]
    x = np.arange(652, 956, 2.6); p_, q_, *_r = no_vinco(x); w = q_ - p_; e = np.minimum(1, w / 6); linhas = [em_planta(np.stack([x, y], 1)) for y in (p_ - 3.5 * e, p_ - 1.4 * e, p_, p_ + 1.4 * e, (p_ + q_) / 2, q_ - 1.4 * e, q_, q_ + 1.4 * e, q_ + 3.5 * e, q_ + 8)]
    x = np.arange(836, 952, 4.0); l_ = no_vinco(x)[3]; linhas += [em_planta(np.stack([x, l_ + d], 1)) for d in (-5, -2.4, 0, 2.4, 5)]
    linhas += [np.array(na_carta([(.01, LIN[ARESTA] + d), (.84 if d > 0 else 1, LIN[ARESTA] + d)], .0075)) for d in (-.0075, -.0028, 0, .0028, .0075)]
    linhas += assento; no_encaixe(np.zeros((1, 2)))
    for d in (0, .9, 1.6, 2.3):                                           # degrau do encaixe
        b = np.array(na_carta(PE_ENCAIXE)); k = lateral(b, d / 290); k = k if d == 0 or dentro(k[8:9], _ENC[0])[0] else lateral(b, -d / 290); linhas += [np.array(na_carta([(s, v + d / 290) for s, v in LABIO])), k]
    j = np.concatenate(j); g = malha_da_carta(.0115)

    def leva(q):
        P, N = fora(q); D = np.stack([P @ EIXO, P[:, 1]], 1); perto = np.hypot(*D.T) < 60; d = np.full(len(q), 9.0)
        if perto.any():
            d[perto] = ate(D[perto], disco)
        w = np.clip(1.5 - d, 0, 1.5); w = 1.5 - np.sqrt(np.maximum(1.5 ** 2 - w ** 2, 0)); D_, M_ = fora(q, encaixe="dentro"); return P - N * np.minimum(w, 1.2)[:, None], D_ - ESP * M_
    ob, k = chapa(C, paraf, g, leva, .0115, .35, True, j, True, linhas)
    assert abertas(ob) == 0, f"casca aberta em {[[tuple(round(x, 2) for x in v.co) for v in e.verts] + [len(e.link_faces)] for e in __import__('solidos')._ruins(ob)[:6]]}"
    n = len(ob.data.vertices) // 2; dentro_ = copia(ob)
    for o, avesso in ((ob, False), (dentro_, True)):
        bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); fs = [f for f in bm.faces if all(v.index >= n for v in f.verts) != avesso]; bmesh.ops.delete(bm, geom=fs, context="FACES"); bm.to_mesh(o.data); bm.free()
    ob.name = ob.data.name = "capa"; PECAS.append(ob); lisa = {tuple(round(x, 4) for x in v.co) for v in dentro_.data.vertices}; assert sum(tuple(round(x, 4) for x in v.co) in lisa for v in ob.data.vertices) > 500, "junção"
    o = juntar([dentro_, *avesso_()]); o.name = o.data.name = "capa_dentro"; PECAS.append(o)


def faixa():
    """Pintura clara da lateral, com 0,3 mm para se ver como peça: trechos retos com cantos de raio pequeno."""
    o = []; T = []
    for a, b in zip(FAIXA, FAIXA[1:]):
        T += reta(a, b)
    T.append(FAIXA[-1]); T = np.array(T); canto = [np.argmin(np.hypot(*(T - np.array(p)).T)) for p in FAIXA[1:-1]]
    for _ in range(5):
        U = T.copy(); U[1:-1] = .25 * T[:-2] + .5 * T[1:-1] + .25 * T[2:]; m = np.zeros(len(T), bool)
        for i in canto:
            m[max(1, i - 3):i + 4] = True
        T[m] = U[m]
    S = lambda p: descarta(np.array([p]))[0][0]; baixo = [carta(s, BEIRA(s) - .0025) for s in np.arange(.040, S(FAIXA[0]) - .004, .010)]
    for l in (1, -1):
        C = [(a, l * b) for a, b in [tuple(p) for p in T] + [(.703, .947), (.727, .982)] + baixo]; o.append(chapa(C, [], malha_da_carta(.012, True), lambda q: (lambda P, N: (P + .3 * N, P - .2 * N))(*fora(q)), .0115))
    return pronta(juntar(o), "faixa")


def juntar(o):
    bpy.ops.object.select_all(action="DESELECT")
    for x in o:
        x.select_set(True)
    bpy.context.view_layer.objects.active = o[0]; bpy.ops.object.join(); return o[0]


def reto(P, passo=.004):
    """Poligonal em (s, v) levada à carta por cordas retas no espaço."""
    P = [carta(*p) for p in P]; o = []
    for a, b in zip(P, P[1:]):
        o += reta(a, b, 1.6)
    return o + [P[-1]]


def redondo(P, k):
    """Do ponto k em diante a poligonal, em (s, v), vira curva lisa que chega deitada ao eixo."""
    return list(P[:k]) + [p for p in curva(list(P[k:]) + [(2 - P[-2][0], P[-2][1])], 4) if p[0] < .999] + [P[-1]]


def distancia(P, L):
    """De cada ponto à poligonal aberta L, no espaço (mm)."""
    d = np.full(len(P), 1e9)
    for a, b in zip(L, L[1:]):
        e = b - a; w = P - a; t = np.clip(w @ e / (e @ e + 1e-12), 0, 1); d = np.minimum(d, np.linalg.norm(w - t[:, None] * e, axis=1))
    return d


def preta():
    """Peça preta de trás, em níveis: asas embaixo, escudo do meio e barra de cima no nível alto, chanfro na borda de cima e as janelas com moldura rebaixada."""
    zero = lambda L: [(a, 0.0 if abs(b) < 1e-3 else b) for a, b in L]; topo, quebra, fundo, painel = (zero(reto(x)) for x in (TOPO, QUEBRA, redondo(FUNDO, 3), redondo(PAINEL, 0))); jan = reto(JANELA + JANELA[:1])[:-1]
    eixo = lambda a, b: [(x, 0.0) for x in np.linspace(a[0], b[0], max(2, round(abs(a[0] - b[0]) / .006)) + 1)[1:-1]]; g = malha_da_carta(.0075, False); ASA = .6; o = []; alta = lambda P: np.interp(P[:, 2], [-95, -20], [6.6, 3.8])          # o painel do meio sobe mais embaixo
    J = casca(jan); c = J.mean(0)

    def encolhe(L, mm):
        L = np.asarray(L); t = np.roll(L, -1, 0) - np.roll(L, 1, 0); n = np.stack([-t[:, 1], t[:, 0]], 1); n /= np.linalg.norm(n, axis=1, keepdims=True); n *= 1 if dentro(L[5:6] + n[5:6] * 1e-3, L)[0] else -1
        k = np.linalg.norm(casca(L + n * .002) - casca(L), axis=1); return L + n * (mm * .002 / k)[:, None]
    miudo = encolhe(np.array(jan), 2.4); miudo = miudo[dentro(miudo, np.array(jan)) & (ate(miudo, np.array(jan)) > .0066)]

    def placa(C, furos, altura, vivas, meia=True, bisel=1.1, base=-2.2):
        """Placa sobre a casca: `altura(P)` na face de fora, com a quina quebrada ao longo das poligonais `vivas`."""
        vivas = [casca(np.array(v)) for v in vivas]

        def leva(q):
            P, N = fora(q, encaixe=False); d = np.min([distancia(P, v) for v in vivas], 0) if vivas else np.full(len(P), 9.0); h = altura(P) - .55 * bisel * (1 - np.minimum(d / bisel, 1)); return P + N * h[:, None], P + N * base
        j = []
        for v in (C, *furos):
            v = np.array(v)
            j += [x for x in (recua(v, mm) if v is not furos else v for mm in (bisel, 2.2))]
        for v in furos:
            v = np.array(v); t = np.roll(v, -1, 0) - np.roll(v, 1, 0); n = np.stack([t[:, 1], -t[:, 0]], 1); n /= np.linalg.norm(n, axis=1, keepdims=True); n *= -1 if dentro(v[5:6] + n[5:6] * 1e-3, v)[0] else 1; j.append(v + n * bisel / 260)
        j = np.concatenate(j)
        for v in furos:
            j = j[~dentro(j, v) & (ate(j, v) > .0015)]
        return chapa(C, furos, g, leva, .0075, .25, meia, j)
    # asas: a peça inteira no nível baixo, com o vão da janela
    C = fundo + eixo(fundo[-1], topo[-1]) + topo[::-1][:-1]; o.append(placa(C, [jan], lambda P: np.full(len(P), ASA), [fundo]))
    # escudo e barra de cima no nível alto
    alto = lambda P: ASA + .3 + (alta(P) - ASA - .3) * rampa(np.linalg.norm(P - ponta, axis=1), 2, 30)
    k = [int(np.argmin(np.hypot(*(np.array(jan) - np.array(carta(*p))).T))) for p in JANELA]; volta = jan[:k[3] + 1]; ponta = casca([quebra[0]])
    C = [quebra[0]] + reta(quebra[0], volta[0], 1.6)[1:] + volta[:-1] + painel + eixo(painel[-1], quebra[-1]) + quebra[::-1][:-1]
    o.append(placa(C, [], lambda P: alto(P), [[quebra[0]] + reta(quebra[0], volta[0], 1.6)[1:] + volta[:-1] + painel], bisel=2.2, base=-1.9))
    # chanfro da borda de cima
    T3, Q3 = casca(topo), casca(quebra); C = [topo[0]] + topo[1:] + eixo(topo[-1], quebra[-1]) + quebra[::-1][:-1]
    o.append(placa(C, [], lambda P: (lambda a, b: -.3 + (alto(P) + .3) * a / (a + b + 1e-9))(distancia(P, T3), distancia(P, Q3)) - .04, [], base=-2.7))
    # moldura da janela, rebaixada
    for l in (1, -1):
        v = [1, l]; o.append(chapa(np.array(jan) * v, [miudo * v], np.array([(9., 9.)]), lambda q: (lambda P, N: (P - .9 * N, P - 2.4 * N))(*fora(q, encaixe=False)), .006))
    return pronta(juntar(o), "traseira_preta")


# ---------- orelhas de dentro ----------
def plana(o, u, w, n, contorno, furos, esp):
    """Chapinha plana: origem, dois eixos e a normal; contorno em mm."""
    o, u, w, n = (np.array(x, float) for x in (o, u, w, n)); f = [np.array([(x + r * math.cos(a), y + r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 20, endpoint=False)]) for x, y, r in furos]
    return chapa(macia(contorno, 2.0), f, np.array([(999., 999.)]), lambda q: (lambda P: (P + n * esp / 2, P - n * esp / 2))(o + q[:, :1] * u + q[:, 1:] * w), 6)


def lasca(p, e, n=None):
    """Chapinha plana de contorno dado no espaço, com espessura e."""
    p = [np.array(x, float) for x in p]
    if n is None:
        n = np.cross(p[1] - p[0], p[2] - p[0]); n = n / np.linalg.norm(n)
    k = len(p); V = [x + n * e / 2 for x in p] + [x - n * e / 2 for x in p]; return malha([tuple(v) for v in V], [tuple(range(k)), tuple(range(2 * k - 1, k - 1, -1))] + [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)])


def avesso(q, fundo=0.0):
    """Ponto da face de dentro (mais `fundo` mm para dentro da peça) e a normal que aponta para o vão."""
    P, N = fora(np.atleast_2d(np.array(q, float)), encaixe="dentro"); return P - N * (ESP + fundo), -N


def fio(L, larg=.9, alto=.45):
    """Linha em relevo na face de dentro, ao longo de uma poligonal da carta."""
    L = np.array([p for a, b in zip(L, L[1:]) for p in reta(a, b)] + [L[-1]]); a, b = lateral(L, larg / 600), lateral(L, -larg / 600); C = np.concatenate([a, b[::-1]]); return chapa(C, [], np.array([(9., 9.)]), lambda q: (lambda P, N: (P - N * (ESP - .3), P - N * (ESP + alto)))(*fora(q)), 1.0)


# parede da saia de trás, vista de cima (mm da moto, metade esquerda): trecho do meio saliente, degrau, trecho do parafuso, canto e o lado que segue para a frente
SAIA = [(552, 0), (552, 31), (562, 37), (562, 66.5), (575.5, 76), (605, 81.5), (630, 86)]
# suportes dos parafusos: centro do furo (mm da moto, medido em três fotos), normal, direção de uma aresta, lugar na carta e meia largura
SUPORTES = [((899.4, 145.0, 931.8), (.2, -.15, -.97), (-.769, -.637, -.06), (.652, .474), 10.0), ((899.2, 107.4, 935.6), (.2, -.15, -.97), (-.494, -.869, .033), (.607, .345), 7.8), ((858.5, 146.0, 843.9), (-.05, -.93, -.35), (-.867, -.134, .48), (.497, .890), 7.0)]
ORELHA_F = [(864, 941), (866, 906), (872, 898.5), (878, 897.5), (884, 900), (891, 909), (892.5, 918), (888, 926), (884, 936)]          # plano y = 169,5
ORELHA_T = [(656, 843), (661, 829), (677, 820), (692, 811), (699, 811), (707, 819), (710.5, 829), (709, 843)]          # plano y = 110


def avesso_():
    """O que é moldado na face de dentro: contornos dos quatro painéis, degrau do furo, fileira de nervuras de trás e os dentes ao lado das orelhas."""
    o = []; pr = lambda x, y, z, l: np.array([x, y * l, z]) - FURO
    for l in (1, -1):
        L = lambda P: [(a, l * b) for a, b in P]
        o.append(fio(L([(.581, .588), (.331, .372), (.075, .391), (.465, .672), (.581, .588)]))); o.append(fio(L([(-.416, .588), (-.607, .232), (-.592, .202), (-.375, .194), (-.285, .222), (-.252, .258), (.035, .627)])))
        for k, (ax, tip) in enumerate(zip((864, 870, 876, 882, 888), ((.402, .647), (.445, .630), (.483, .617), (.525, .605), (.584, .590)))):
            T = avesso((tip[0], l * tip[1]), -.8)[0][0]; o.append(lasca([pr(ax, 169.5, 919 - k * .5, l), pr(ax, 169.5, 933, l), T], 1.5))
        for ax, tip in zip((660, 668, 676, 684, 692), ((-.657, .735), (-.64, .722), (-.62, .712), (-.59, .715), (-.555, .73))):
            T = avesso((tip[0], l * tip[1]), -.8)[0][0]; y = 110 + .17 * (ax - 700); o.append(lasca([pr(ax, y, 829, l), pr(ax, y, 841, l), T], 1.5))
    o.append(fio([(.249, .203), (.20, .155), (.165, .10), (.145, .05), (.138, 0), (.145, -.05), (.165, -.10), (.20, -.155), (.249, -.203)], 1.6, .7))
    larg = np.abs(casca([carta(t, .95) for t in np.linspace(1, .78, 40)])[:, 1])
    for y in (-63, -42, -21, 0, 21, 42, 63):                              # nervuras verticais entre a parede de trás e a saia
        l = -1 if y < 0 else 1; f = np.interp(abs(y), larg, np.linspace(1, .78, 40))
        A, B = (avesso([(lambda c: (c[0], l * c[1]))(carta(f, v))], -.8)[0][0] for v in (.985, .925)); n = avesso([(lambda c: (c[0], l * c[1]))(carta(f, .95))])[1][0]; n[2] = 0; n /= np.linalg.norm(n)
        o.append(lasca([A, B, A + n * 4.5 + [0, 0, 1.5]], 1.5))
    return o


def alcance(X, D, q):
    """De um ponto no vão até entrar 0,9 mm na casca, andando na direção D (mm)."""
    g = np.array([(q[0] + a, q[1] + b) for a in np.arange(-.12, .121, .006) for b in np.arange(-.12, .121, .006)]); P, N = avesso(g); t = np.arange(0, 32, .2); Y = X + D * t[:, None]
    i = ((Y[:, None] - P[None]) ** 2).sum(-1).argmin(1); s = ((Y - P[i]) * N[i]).sum(1); f = np.where(s < -.9)[0]; return float(t[f[0]]) if len(f) else 9.0


def orelhas():
    o = []; uni = lambda v: v / np.linalg.norm(v); pr = lambda x, y, z, l=1: np.array([x, y * l, z]) - FURO
    # saia de trás: parede com degraus, quinas vivas e a base em três níveis, mais o piso que a liga à casca
    M = [np.array(p, float) for p in SAIA]; K = [M[0]]
    for a, b, c, r_ in zip(M, M[1:], M[2:], (4, 4, 7, 6, 8)):
        k = min(r_, .45 * np.linalg.norm(a - b), .45 * np.linalg.norm(c - b)); p, q = b + (a - b) / np.linalg.norm(a - b) * k, b + (c - b) / np.linalg.norm(c - b) * k; K += [(1 - t) ** 2 * p + 2 * t * (1 - t) * b + t * t * q for t in np.linspace(0, 1, 6)]
    K = reparte(K + [M[-1]], 4, False); X = np.concatenate([(K * [1, -1])[:0:-1], K]) - FURO[:2]; c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]; t = np.gradient(X, axis=0); n = np.stack([t[:, 1], -t[:, 0]], 1); n /= np.linalg.norm(n, axis=1, keepdims=True); n *= np.sign(((np.array([80., 0]) - X) * n).sum(1))[:, None]
    B = casca([carta(s, .998) for s in np.linspace(.73, 1, 80)]); B = np.concatenate([B[:-1] * [1, -1, 1], B[::-1]]); alto = np.array([B[np.argmin(np.linalg.norm(B[:, :2] - x, axis=1)), 2] for x in X]) + 1.0
    y = np.abs(X[:, 1]); meio = y < 37.2; lado = lambda i: 818.5 - 4.5 * rampa(X[i, 0] + FURO[0], 580, 630); chao = np.array([(826.5 if meio[i] else lado(i)) - FURO[2] for i in range(len(X))]); pf = [float(np.interp(s * 50.9, X[:, 1][(y < 66)], c[(y < 66)])) for s in (1, -1)]
    C = [(a, b) for a, b in zip(c, alto)] + [(a, b) for a, b in zip(c[::-1], chao[::-1])]
    leva = lambda q: (lambda p, w: (np.c_[p, q[:, 1]], np.c_[p + w * ESP, q[:, 1]]))(np.stack([np.interp(q[:, 0], c, X[:, i]) for i in (0, 1)], 1), np.stack([np.interp(q[:, 0], c, n[:, i]) for i in (0, 1)], 1))
    g = np.array([(a, z) for a in c for z in np.arange(-190, -120, 6)]); o.append(chapa(C, [np.array([(x + 3.2 * math.cos(a), 827.1 - FURO[2] + 3.2 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 24, endpoint=False)]) for x in pf], g, leva, 4, .3))
    D = np.array([B[np.argmin(np.linalg.norm(B[:, :2] - x, axis=1))] for x in X]); w = uni(np.array([80., 0]))      # piso: da borda da casca à parede
    D = np.c_[D[:, :2] + n * 1.2, alto]; E = np.c_[X + n * 1.2, alto]; k = len(X); V = np.concatenate([D, E, D - [0, 0, 2.2], E - [0, 0, 2.2]])
    Q = [q for i in range(k - 1) for q in ((i, i + 1, k + i + 1, k + i), (2 * k + i, 3 * k + i, 3 * k + i + 1, 2 * k + i + 1), (i, 2 * k + i, 2 * k + i + 1, i + 1), (k + i, k + i + 1, 3 * k + i + 1, 3 * k + i))] + [(0, k, 3 * k, 2 * k), (k - 1, 3 * k - 1, 4 * k - 1, 2 * k - 1)]; o.append(malha(V.tolist(), Q))
    for l in (1, -1):
        for y0, C, f in ((169.5, ORELHA_F, (884.4, 913.0, 3.2)), (110, ORELHA_T, (700, 821.5, 2.6))):
            u = uni(np.array([1, .17 * l if y0 == 110 else 0, 0])); w = np.array([-u[1], u[0], 0]) * l; o.append(plana(np.array([f[0] - FURO[0], l * y0, 0]) - u * (f[0] - FURO[0]), u, (0, 0, 1), w, [(x - FURO[0], z - FURO[2]) for x, z in C], [(f[0] - FURO[0], f[1] - FURO[2], f[2])], ESP))
        # suportes dos parafusos, virados um a um: centro, direção de uma aresta (na carta), altura e largura
        for c0, n0, w0, q, m in SUPORTES:
            v = [1, l, 1]; b = (np.array(c0) - FURO) * v; N = uni(np.array(n0) * v); W = uni(np.array(w0) * v); W = uni(W - N * (W @ N)); F = uni(np.cross(W, N)) * l
            o.append(plana(b, W, F, N, [(-m, -m), (m, -m), (m, m), (-m, m)], [(0, 0, 3.6)], 2.4))
            teto = alcance(b, -N, (q[0], l * q[1])) + 3
            for s in (-1, 1):
                c = b + W * s * (m - 1.1); u, v = (-min(teto, alcance(c + F * z, -N, (q[0], l * q[1]))) for z in (-m + .4, m - .4)); o.append(plana(c, F, N, W, [(-m + .4, .6), (m - .4, .6), (m - .4, v), (-m + .4, u)], [], 2.2))
            c = b - F * (m - 1.1); u, v = (-min(teto, alcance(c + W * z, -N, (q[0], l * q[1]))) for z in (-m + 1, m - 1)); o.append(plana(c, W, N, F, [(-m + 1, .6), (m - 1, .6), (m - 1, v), (-m + 1, u)], [], 2.0))
    return pronta(juntar(o), "presilhas")


if __name__ == "__main__":
    SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]
    limpar(); capa(); faixa(); preta(); orelhas()
    exportar(SAIDA, REL, {"origem": "centro do furo, na superfície; eixos da moto (X frente, Y esquerda, Z cima)", "na_moto_mm": FURO.tolist(), "inclinacao_graus": math.degrees(INCLINA), "normal": NORMAL.round(5).tolist(),
                          "suposto": ["espessura 2,5 mm", "simetria", "assento dos parafusos da frente 0,9 a 3,8 mm mais fundo", "encaixe da peça preta com 3 mm", "níveis, espessura e folga da peça preta", "fundo da concha do guidão (até 5 mm)", "raio de 1,5 mm nas quinas dos vincos", "forma das orelhas, suportes, nervuras e dentes de dentro"]})
