"""P92 · Capa superior do tanque da NS200 UG2 (56JL222V vermelha, 56JL227T preta; prancha 54, item 1): casca, faixa clara, peça preta de trás e as orelhas de dentro.

Uso: blender -b --python-exit-code 1 --python ref/blender/capa_tanque_ug2.py -- <saida.glb> <relatorio.json>
Fontes: dois anúncios da ChapaMotoParts (56JL222V, quatro fotos; estoque 00515522, seis fotos) e o giro da Bajaj (câmeras em dados/casca-ug2-cameras.json).
Pontos marcados nas dez fotos soltas e em doze do giro deram juntos a câmera de cada foto e o lugar da peça na moto. A escala vem só do furo (raio de 53,5 mm, o
da tampa do kit 36JL0290); com ela livre, o giro da moto inteira pediu 0,9995 dela, ou seja, as duas concordam.
A superfície é uma grade de controle de 11 estações (da borda da frente ao meio da traseira) por 9 linhas (do eixo à borda de baixo), ajustada às linhas marcadas
e aos contornos das fotos: não há contorno traçado e extrudado. Recortes, furos, almofadas, faixa e peça preta são marcados nessa superfície.
Referencial: GRADE em mm da moto (X para a frente a partir do eixo da roda de trás, Y para a esquerda, Z a partir do chão); a peça sai com a origem no centro do furo
e os eixos da MOTO, sem inclinar. Simétrica por suposição. Supostos: espessura de 2,5 mm, relevo das almofadas, níveis da peça preta, altura do ressalto do topo e a forma de orelhas, suportes, nervuras e dentes de dentro.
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
    [(961.9, 0, 937.2), (953, 63.1, 928.4), (952.5, 71.1, 944.9), (948.5, 120.3, 940), (941.7, 152, 933.8), (920.7, 173.8, 925.1), (900.2, 187.1, 885.6), (895.9, 175.6, 853.6), (891.4, 163.2, 818.9)],
    [(903.6, 0, 966.9), (902.7, 61.7, 959.4), (900.2, 73, 969), (897.4, 109.2, 955.8), (893.6, 136.7, 948.5), (881.9, 171.1, 942.2), (867, 190.5, 895.4), (862.3, 173.8, 863.7), (857.1, 155.6, 829.2)],
    [(845.2, 0, 992.8), (848.7, 63.5, 983), (845.3, 75.3, 992), (844.4, 99.4, 974.5), (843.1, 123.1, 964.9), (838.4, 160.9, 957.2), (831.1, 189.7, 907.2), (825.8, 169, 875), (819.9, 146.7, 840.1)],
    [(798.2, 0, 1001.6), (798, 64.4, 992.7), (797.6, 75.1, 999.3), (798, 94, 988.3), (798, 115.3, 979.6), (797.1, 146, 966.9), (796.6, 178.2, 917.7), (791.8, 159.3, 885.2), (786.5, 138.7, 850)],
    [(760.4, 0, 1000), (757.5, 63.3, 996.4), (758.3, 72.9, 995), (759.2, 89.1, 991.8), (760, 107.4, 986.6), (761, 132.2, 972.2), (762.7, 164, 925.6), (760.4, 146.4, 891), (757.9, 127.2, 853.4)],
    [(725.2, 0, 997.9), (725.1, 62.6, 993.7), (725, 70.3, 992.6), (725, 82.4, 990.4), (725, 97, 986.6), (725, 118.6, 975), (725, 146.7, 932.8), (725, 132.9, 891.4), (725, 118.2, 846.7)],
    [(725, 0, 997.9), (702.6, 60.6, 991.9), (701.8, 66.7, 990.9), (700.2, 74.6, 989.3), (697.1, 84.8, 986.6), (691.5, 104.2, 976.6), (684.5, 129, 940.2), (686.2, 121.2, 888.9), (687.8, 112.5, 833.7)],
    [(725, 0, 997.9), (685.9, 52, 991.3), (682.7, 56.6, 990.2), (678.9, 62.1, 988.7), (673.4, 69.2, 986.3), (661.2, 85.4, 978.2), (641.8, 109.7, 945.7), (642.3, 107.6, 890.4), (643.1, 105.4, 829.1)],
    [(725, 0, 998), (673.4, 38.4, 990.7), (668.5, 41.7, 989.5), (662.7, 45.6, 988), (655.8, 50.6, 986), (637.9, 63.1, 979.4), (605.1, 85.3, 949.3), (600.1, 87.3, 898.3), (595.4, 89.1, 842.9)],
    [(725, 0, 997.9), (665, 20.1, 990.2), (659.2, 21.8, 988.9), (652.4, 24, 987.4), (644.2, 26.7, 985.4), (621.9, 33.9, 979.4), (579.5, 47.8, 952.6), (565.2, 51.4, 908.8), (553.1, 55.8, 856.1)],
    [(725, 0, 997.9), (663.4, 0, 990), (657.7, 0, 988.8), (650.6, 0, 987.2), (641.9, 0, 985.2), (617.8, 0, 979), (573.9, 0, 953.8), (553.7, 0, 913.5), (545, 0, 858.8)]])
EST = np.array([0, .09, .2, .32, .44, .56, .66, .75, .83, .915, 1.0]); LIN = np.array([0, .21, .24, .31, .42, .57, .73, .86, 1.0]); POLO = 5
# vinco em cada estação (1 vivo, 0 liso): ressalto ao lado do furo, lábio da concha do guidão e vinco da lateral
V_FURO, V_CONCHA, V_LADO = [1, 1, 1, 1, .4, 0, 0, 0, 0, 0, 0], [1, 1, .5, .1, 0, 0, 0, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1, 1, 1, .6, .4]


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
    M, lim = np.zeros((len(v), 9)), [0, *cortes, 8]
    for a, b in zip(lim, lim[1:]):
        m = (v >= LIN[a]) & (v <= LIN[b])
        if a == 0:
            E = np.eye(b + 1); e = np.vstack([par * E[1:][::-1], E]); e[b] *= par > 0; M[np.ix_(m, range(b + 1))] = natural(np.r_[-LIN[1:b + 1][::-1], LIN[:b + 1]], v[m]) @ e
        else:
            M[np.ix_(m, range(a, b + 1))] = natural(LIN[a:b + 1], v[m])
    return M


def crua(s, v):
    """Metade esquerda: s vai da borda da frente (0) ao meio da traseira (1); v, do eixo (0) à borda de baixo (1)."""
    est = np.r_[EST, 2 - EST[-2:-6:-1]]; E = np.eye(11); par, imp = np.vstack([E, E[-2:-6:-1]]), np.vstack([E, -E[-2:-6:-1]]); imp[10] = 0
    Sx, Sy = natural(est, s) @ par, natural(est, s) @ imp; X = np.zeros((3, len(s)))
    for i in range(11):
        P = GRADE[i] - [XC, 0, 0]
        T = {p: sum(w * transversal(v, p, ([1, 2] if a else []) + ([4] if b else []) + ([6] if c else [])) for a in (0, 1) for b in (0, 1) for c in (0, 1)
                    if (w := abs(1 - a - V_FURO[i]) * abs(1 - b - V_CONCHA[i]) * abs(1 - c - V_LADO[i])) > 0) for p in (1, -1)}
        X += np.stack([Sx[:, i] * (T[1 if i <= POLO else -1] @ P[:, 0]), Sy[:, i] * (T[-1] @ P[:, 1]), Sx[:, i] * (T[1] @ P[:, 2])])
    return X.T + [XC, 0, 0]


KA = 1.4                                                                  # carta plana: a para a frente (cauda em leque atrás de a = 0), b para a esquerda
carta = lambda s, v: ((EST[POLO] - s) * KA, v) if s <= EST[POLO] else (-v * math.sin((s - EST[POLO]) / (1 - EST[POLO]) * math.pi / 2), v * math.cos((s - EST[POLO]) / (1 - EST[POLO]) * math.pi / 2))


def descarta(q):
    a, b = q[:, 0], q[:, 1]; atras = a < 0; v = np.where(atras, np.hypot(a, b), np.abs(b)); f = np.arctan2(-a, np.abs(b) + 1e-12)
    return np.where(atras, EST[POLO] + (1 - EST[POLO]) * f / (math.pi / 2), EST[POLO] - a / KA), v, np.where(b < 0, -1.0, 1.0)


CO, SO = math.cos(INCLINA), math.sin(INCLINA); EIXO, NORMAL = np.array([CO, 0, -SO]), np.array([SO, 0, CO])
BORDA = None                                                              # ângulo, altura da superfície crua e raio na beirada do furo
ALMOFADA = [(.706, .212), (.717, .172), (.728, .137), (.753, .121), (.83, .098)]          # degrau em volta de cada parafuso da frente


def lado_da_linha(q, L):
    """Distância com sinal (carta) até a poligonal; positiva do lado do parafuso."""
    q = np.stack([q[:, 0], np.abs(q[:, 1])], 1); L = np.array(L); d = np.full(len(q), 9.0); s = np.ones(len(q))
    for a, b in zip(L, L[1:]):
        e = b - a; w = q - a; t = np.clip(w @ e / (e @ e), 0, 1); r = np.linalg.norm(w - t[:, None] * e, axis=1); m = r < d; d[m] = r[m]; s[m] = np.sign(e[0] * w[m, 1] - e[1] * w[m, 0])
    return d * s


def casca(q):
    """Superfície de fora na carta (mm, eixos da moto, origem no centro do furo)."""
    q = np.asarray(q, float); s, v, l = descarta(q); s, v = np.clip(s, -.02, 1), np.clip(v, 0, 1.05); P = 0
    alem = np.maximum(v - 1, 0); v = np.minimum(v, 1); raio = np.minimum(.004, 1 - v)          # quinas vivas da grade viram raio de pouco mais de 1 mm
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
    r = np.hypot(x, y); t = np.arctan2(y, x); e, R = np.interp(t, BORDA[0], BORDA[1]), np.interp(t, BORDA[0], BORDA[2]); k = np.where(r < R, P @ NORMAL, e) * (1 - rampa(r - R, 0, 42)) * (1 - rampa(v, .185, .21))
    return P - NORMAL * k[:, None]                                        # a beirada do furo fica num plano só; a correção some em 42 mm


CRISTA = np.array([(-.29, .236), (-.24, .217), (-.185, .202), (-.12, .194), (-.04, .202), (.02, .214), (.10, .231), (.17, .240), (.35, .240), (.9, .240)])          # linha do ressalto na carta, lida em três fotos
_x = np.linspace(-.35, .95, 651); _y = np.interp(_x, CRISTA[:, 0], CRISTA[:, 1]); _y[55:-55] = np.convolve(_y, np.hanning(113)[1:-1] / np.hanning(113).sum(), 'valid'); CRISTA = np.stack([_x, _y], 1)          # sem quinas no caminho
ALTO = np.array([(-.29, 0), (-.12, 1.7), (.05, 3.0), (.168, 4.0), (.25, 3.0), (.34, 0)])                              # altura que ele soma à grade (mm), afinando para trás


def relevo(q):
    """O ressalto ao lado do furo segue reto para trás e afina até sumir; ao lado dele, na frente, o vale antes do bojo fica mais fundo."""
    a, b = q[:, 0], np.abs(q[:, 1]); s, v, _ = descarta(q); c = np.interp(a, CRISTA[:, 0], CRISTA[:, 1]); k = np.interp(a, [-.29, .05, .3], [.012, .028, .032]); h = np.interp(a, ALTO[:, 0], ALTO[:, 1])
    d = b - c; perfil = np.where(d < 0, rampa(1 + d / k, 0, 1), 1 - rampa(d, 0, 2.6 * k))
    return h * perfil - 3.0 * np.interp(s, [0, .04, .12, .28, .46], [0, .7, 1, 1, 0]) * np.exp(-((v - .345) / .032) ** 2)


def fora(q, h=.002):
    """Ponto e normal, com o degrau das almofadas."""
    q = np.asarray(q, float); P = casca(q); A, B = (casca(q + d) - casca(q - d) for d in ((h, 0), (0, h))); N = np.cross(A, B); N /= np.linalg.norm(N, axis=1, keepdims=True)
    P = P + N * relevo(q)[:, None]
    m = (q[:, 0] > .68) & (np.abs(q[:, 1]) < .30); a = np.zeros(len(q)); a[m] = 1.8 * rampa(lado_da_linha(q[m], ALMOFADA), -.004, .004) * (1 - rampa(np.abs(q[m, 1]), .212, .24))
    return P + N * a[:, None], N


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


def chapa(contorno, furos, pontos, leva, passo, folga=.45, meia=False, justos=None, partes=False):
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
    T = np.concatenate(bordas + [q[ok]]); V, _, F, *_ = delaunay_2d_cdt([Vector(p) for p in T], ar, [], 0, 1e-7); V = np.array([v[:] for v in V]); F = np.array([f for f in F]); g = V[F].mean(1); m = dentro(g, aros[0])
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
        v = [x for x in v if min(abs(x - LIN[k]) for k in (1, 2, 4, 6)) > .010] + [LIN[k] + d for k in (1, 2, 4, 6) for d in (-.0068, -.0035, 0, .0035, .0068)]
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
FRENTE = [(.778, 0), (.780, .11), (.779, .195), (.771, .222), (.755, .241), (.738, .252), (.720, .262), (.7095, .277), (.7075, .295), (.715, .311), (.732, .328), (.752, .347), (.745, .400), (.724, .490), (.700, .565), (.657, .632), (.606, .680), (.542, .735),
          (.60, .812), (.66, .885), (.71, .95), (.749, .9995)]          # borda, recorte do guidão, bico, borda reta até o canto do vinco e ponta de baixo
BICO, CANTO = 11, 17
# peça preta de trás, em (s, v), do canto da lateral ao meio
TOPO = [(.836, .744), (.895, .746), (.930, .757), (.952, .767), (.964, .764), (.975, .759), (1.0, .761)]
QUEBRA = [(.841, .749), (.897, .757), (.923, .768), (.953, .789), (.961, .783), (.974, .766), (1.0, .769)]          # aresta de baixo do chanfro
JANELA = [(.875, .780), (.927, .797), (.934, .812), (.9565, .923)]
FUNDO = [(.836, .746), (.870, .832), (.902, .914), (.910, .927), (.945, .948), (.975, .971), (1.0, .984)]
PAINEL = [(.9565, .923), (.969, .947), (.985, .963), (1.0, .969)]          # barra do escudo do meio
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


BEIRA = lambda s: .9995 + .018 * max(0, 1 - abs(s - .742) / .055) ** 1.3          # a borda de baixo faz bico onde a lateral encontra a traseira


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
    paraf = [np.array([(.750 + 6 * math.cos(a) / 500, .179 + 6 * math.sin(a) / 295) for a in np.linspace(0, 2 * math.pi, 28, endpoint=False)])]
    L = np.array(ALMOFADA[:-1] + [(.776, .1135)]); j = [np.concatenate(aneis)]
    for d in (-.0045, -.0015, .0015, .0045):
        j.append(reparte(lateral(L, d), .008, False))
    x = np.linspace(-.285, .335, 90); c = np.interp(x, CRISTA[:, 0], CRISTA[:, 1]); k = np.interp(x, [-.29, .05, .3], [.012, .028, .032])
    for d in (-1.25, -1, -.8, -.4, -.14, 0, .14, .5, 1.1, 1.8):
        j.append(np.stack([x, c + d * k], 1))
    j = np.concatenate(j); g = malha_da_carta(.0115)

    def leva(q):
        P, N = fora(q); D = np.stack([P @ EIXO, P[:, 1]], 1); perto = np.hypot(*D.T) < 60; d = np.full(len(q), 9.0)
        if perto.any():
            d[perto] = ate(D[perto], disco)
        w = np.clip(1.5 - d, 0, 1.5); w = 1.5 - np.sqrt(np.maximum(1.5 ** 2 - w ** 2, 0)); return P - N * np.minimum(w, 1.2)[:, None], P - ESP * N
    ob, k = chapa(C, paraf, g, leva, .0115, .35, True, j, True)
    assert abertas(ob) == 0, "casca aberta"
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


def distancia(P, L):
    """De cada ponto à poligonal aberta L, no espaço (mm)."""
    d = np.full(len(P), 1e9)
    for a, b in zip(L, L[1:]):
        e = b - a; w = P - a; t = np.clip(w @ e / (e @ e + 1e-12), 0, 1); d = np.minimum(d, np.linalg.norm(w - t[:, None] * e, axis=1))
    return d


def preta():
    """Peça preta de trás, em níveis: asas embaixo, escudo do meio e barra de cima no nível alto, chanfro na borda de cima e as janelas com moldura rebaixada."""
    zero = lambda L: [(a, 0.0 if abs(b) < 1e-3 else b) for a, b in L]; topo, quebra, fundo, painel = (zero(reto(x)) for x in (TOPO, QUEBRA, FUNDO, PAINEL)); jan = reto(JANELA + JANELA[:1])[:-1]
    eixo = lambda a, b: [(x, 0.0) for x in np.linspace(a[0], b[0], max(2, round(abs(a[0] - b[0]) / .006)) + 1)[1:-1]]; g = malha_da_carta(.0075, False); ALTA, ASA = 4.6, 2.5; o = []
    J = casca(jan); c = J.mean(0)

    def encolhe(L, mm):
        L = np.asarray(L); t = np.roll(L, -1, 0) - np.roll(L, 1, 0); n = np.stack([-t[:, 1], t[:, 0]], 1); n /= np.linalg.norm(n, axis=1, keepdims=True); n *= 1 if dentro(L[5:6] + n[5:6] * 1e-3, L)[0] else -1
        k = np.linalg.norm(casca(L + n * .002) - casca(L), axis=1); return L + n * (mm * .002 / k)[:, None]
    miudo = encolhe(np.array(jan), 1.7); miudo = miudo[dentro(miudo, np.array(jan)) & (ate(miudo, np.array(jan)) > .0035)]

    def placa(C, furos, altura, vivas, meia=True, bisel=.7, base=.1):
        """Placa sobre a casca: `altura(P)` na face de fora, com a quina quebrada ao longo das poligonais `vivas`."""
        vivas = [casca(np.array(v)) for v in vivas]

        def leva(q):
            P, N = fora(q); d = np.min([distancia(P, v) for v in vivas], 0) if vivas else np.full(len(P), 9.0); h = altura(P) - .55 * bisel * (1 - np.minimum(d / bisel, 1)); return P + N * h[:, None], P + N * base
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
    k = [int(np.argmin(np.hypot(*(np.array(jan) - np.array(carta(*p))).T))) for p in JANELA]; volta = jan[:k[3] + 1]; ponta = casca([quebra[0]])
    C = [quebra[0]] + reta(quebra[0], volta[0], 1.6)[1:] + volta[:-1] + painel + eixo(painel[-1], quebra[-1]) + quebra[::-1][:-1]
    o.append(placa(C, [], lambda P: ASA + .3 + (ALTA - ASA - .3) * rampa(np.linalg.norm(P - ponta, axis=1), 2, 22), [[quebra[0]] + reta(quebra[0], volta[0], 1.6)[1:] + volta[:-1] + painel], base=.2))
    # chanfro da borda de cima
    T3, Q3 = casca(topo), casca(quebra); C = [topo[0]] + topo[1:] + eixo(topo[-1], quebra[-1]) + quebra[::-1][:-1]
    alto = lambda P: ASA + .3 + (ALTA - ASA - .3) * rampa(np.linalg.norm(P - ponta, axis=1), 2, 22)
    o.append(placa(C, [], lambda P: (lambda a, b: .7 + (alto(P) - .7) * a / (a + b + 1e-9))(distancia(P, T3), distancia(P, Q3)) - .04, [], base=.3))
    # moldura da janela, rebaixada
    for l in (1, -1):
        v = [1, l]; o.append(chapa(np.array(jan) * v, [miudo * v], np.array([(9., 9.)]), lambda q: (lambda P, N: (P + 1.3 * N, P + .05 * N))(*fora(q)), .006))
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
    P, N = fora(np.atleast_2d(np.array(q, float))); return P - N * (ESP + fundo), -N


def fio(L, larg=.9, alto=.45):
    """Linha em relevo na face de dentro, ao longo de uma poligonal da carta."""
    L = np.array([p for a, b in zip(L, L[1:]) for p in reta(a, b)] + [L[-1]]); a, b = lateral(L, larg / 600), lateral(L, -larg / 600); C = np.concatenate([a, b[::-1]]); return chapa(C, [], np.array([(9., 9.)]), lambda q: (lambda P, N: (P - N * (ESP - .3), P - N * (ESP + alto)))(*fora(q)), 1.0)


# parede da saia de trás, vista de cima (mm da moto, metade esquerda): trecho do meio saliente, degrau, trecho do parafuso, canto e o lado que segue para a frente
SAIA = [(552, 0), (552, 31), (562, 37), (562, 66.5), (575.5, 76), (605, 81.5), (630, 86)]
# suportes dos parafusos: centro do furo (mm da moto, medido em três fotos), normal, direção de uma aresta, lugar na carta e meia largura
SUPORTES = [((899.4, 145.0, 931.8), (.2, -.15, -.97), (-.769, -.637, -.06), (.652, .474), 10.0), ((899.2, 107.4, 935.6), (.2, -.15, -.97), (-.494, -.869, .033), (.607, .345), 9.0), ((858.5, 146.0, 843.9), (-.05, -.93, -.35), (-.867, -.134, .48), (.497, .890), 8.0)]
ORELHA_F = [(858, 941), (861, 903), (868, 896), (876, 894), (883, 895), (891, 908), (896, 917), (893, 929), (889, 934)]          # plano y = 169,5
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


SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]
limpar(); capa(); faixa(); preta(); orelhas()
exportar(SAIDA, REL, {"origem": "centro do furo, na superfície; eixos da moto (X frente, Y esquerda, Z cima)", "na_moto_mm": FURO.tolist(), "inclinacao_graus": math.degrees(INCLINA), "normal": NORMAL.round(5).tolist(),
                      "suposto": ["espessura 2,5 mm", "simetria", "relevo das almofadas 1,8 mm", "espessura e folga da peça preta", "forma das orelhas, suportes, nervuras e dentes de dentro", "altura do ressalto atrás do furo e fundo do vale ao lado dele"]})
