"""Tampa da embreagem da NS200 UG2 (36JL0227, prancha 15 item 1; ficha u15.1), com a chapa interna (item 21), o visor (8 e 9) e a plaqueta de posição (16 e 17).

Uso: blender -b --python-exit-code 1 --python ref/blender/tampa_embreagem_ug2.py -- <saida.glb> <relatorio.json>
Fontes: fotos 2, 3 e 5 do anúncio 36JL0227-tampa-embreagem-ml (peça de 2023) e prancha 15 da UG2, com a mesma arquitetura. As fotos 6 e 7 ficaram fora: só conferem.
Método: os centros dos 11 furos nas três fotos deram, juntos, as câmeras e o lugar de cada furo; as fotos foram então vistas de frente, plano a plano, e cada
parte foi medida no plano da sua altura. O contorno é um polígono de poucos vértices com cantos em arco, mais as orelhas; nenhum contorno de foto foi extrudado.
Escala: parafusos M6 x 30 da foto 4 e furos de passagem de M6; erro possível de uns 6 %. Altura total: perfil do motor montado (52JL1822-ml-4 e -8), ±5 mm.
Referencial (mm): X para a frente da moto e Y para o alto da foto de frente; Z para fora da moto; z = 0 na face da junta; origem no eixo do medalhão.
Forma: dois mapas de altura (face de fora e face de dentro, esta a de fora recuada da espessura da parede) e corpos de distância para bocais, tubos e furos.
"""
import math
import pathlib
import sys

import numpy as np
import pyopenvdb as vdb

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from solidos import *  # noqa: E402,F401,F403

SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]
H, PAREDE = .4, 3.6                                                       # passo da grade e espessura da parede (suposta)
LO, HI = (-104, -161, -1.2), (127, 96, 48)
# Furos dos parafusos, no sentido horário a partir do alto: x, y e altura da orelha
ORELHAS = [(19.6, 83.7, 10.1), (85.2, 67.1, 13), (117.4, 36.2, 12.6), (113.4, -22.9, 13.4), (105.8, -74.1, 14), (70, -127.5, 15.8), (-.8, -152, 8),
           (-65.3, -117.8, 14), (-75.2, -59.7, 14.5), (-81.3, -3.1, 13.7), (-50.5, 61.6, 14.2)]
GUIAS = (1, 7)                                                            # furos com rebaixo para o pino-guia (prancha 15, item 11)
# Vértices (x, y, raio do canto)
CONTORNO = [(-28.7, 76.7, 77), (-74, 31.7, 77), (-75.3, -14, 40), (-63.6, -127, 26), (-23, -151.5, 13), (97, -116.8, 42), (102.5, -68, 50), (109.5, -14, 40),
            (114.6, 12, 60), (117, 33, 16), (94.6, 56.6, 40), (69, 71, 50), (38, 78.6, 60)]
NIVEL = [(26, 54, 4), (67, 50, 25), (86, 45, 25), (103, 35, 14), (105, 8, 40), (101.5, -20, 60), (97.4, -72, 60), (91, -110.8, 27), (50, -125.6, 60), (-22, -148, 12), (-58, -124, 18),
         (-62.5, -60, 60), (-67, -8, 6), (-40, 20, 5)]                      # painel da direita e parte de baixo, a z = 27
FACE = [(30, 60, 30), (47, 47, 25), (93.5, -26, 10), (91.5, -48, 13), (8.4, -59.7, 1), (-20, 0, 20)]   # ressalto do domo para a direita, a z = 44


def suave(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k / 4


forte = lambda a, b, k: -suave(-a, -b, k)
degrau = lambda v: (lambda t: t * t * (3 - 2 * t))(np.clip(v, 0, 1))
curva_z = lambda s, pts: np.interp(s, *np.array(sorted(pts)).T)


def arredondado(V, passo=1.2):
    """Polígono com cada canto trocado pelo arco tangente do raio dado (menor, se não couber)."""
    P = [np.array(v[:2], float) for v in V]; n = len(P); out = []
    corte = []
    for i in range(n):
        u, w = P[i - 1] - P[i], P[(i + 1) % n] - P[i]; a = math.acos(np.clip(u @ w / np.linalg.norm(u) / np.linalg.norm(w), -1, 1)); corte.append((V[i][2] / math.tan(a / 2), a))
    for i in range(n):
        u, w = P[i - 1] - P[i], P[(i + 1) % n] - P[i]; lu, lw = np.linalg.norm(u), np.linalg.norm(w); t, a = corte[i]
        t = min(t, lu * t / (t + corte[i - 1][0]), lw * t / (t + corte[(i + 1) % n][0])); r = t * math.tan(a / 2)
        b = (u / lu + w / lw); c = P[i] + b / np.linalg.norm(b) * r / math.sin(a / 2); p0, p1 = P[i] + u / lu * t - c, P[i] + w / lw * t - c
        a0, a1 = math.atan2(p0[1], p0[0]), math.atan2(p1[1], p1[0]); da = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi; m = max(2, int(abs(da) * r / passo))
        out += [c + r * np.array([math.cos(a0 + da * k / m), math.sin(a0 + da * k / m)]) for k in range(m + 1)]
    return np.array(out)


def ate_linha(x, y, pts, fechada=False):
    """Distância até uma linha quebrada; fechada, negativa dentro."""
    d, dentro = np.full(x.shape, 1e6), np.zeros(x.shape, bool); pts = [tuple(p) for p in pts]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1] if fechada else pts[1:]):
        L = (x1 - x0) ** 2 + (y1 - y0) ** 2
        if L < 1e-9:
            continue
        t = np.clip(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / L, 0, 1); d = np.minimum(d, (x - x0 - t * (x1 - x0)) ** 2 + (y - y0 - t * (y1 - y0)) ** 2)
        if fechada and y0 != y1:
            dentro ^= ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0) + x0)
    d = np.sqrt(d); return np.where(dentro, -d, d) if fechada else d


poli = lambda x, y, V: ate_linha(x, y, arredondado(V), True)
disco = lambda x, y, cx, cy, r: np.hypot(x - cx, y - cy) - r


def borra(f, s):
    """Média gaussiana: a quina viva vira raio de fundição."""
    n = int(3 * s / H) + 1; k = np.exp(-.5 * (np.arange(-n, n + 1) * H / s) ** 2); k /= k.sum()
    for eixo in (0, 1):
        g = np.pad(f, [(n, n) if e == eixo else (0, 0) for e in (0, 1)], mode="edge"); f = sum(c * np.take(g, np.arange(i, i + f.shape[eixo]), eixo) for i, c in enumerate(k))
    return f


eixo = [np.arange(int((b - a) / H) + 1) * H + a for a, b in zip(LO, HI)]
X, Y = np.meshgrid(eixo[0], eixo[1], indexing="ij"); Rr, A = np.hypot(X, Y), np.degrees(np.arctan2(Y, X))

# ---------- Face de fora ----------
corpo = poli(X, Y, CONTORNO); nivel = poli(X, Y, NIVEL); face = suave(poli(X, Y, FACE), Rr - 60.3, 3)
esq = degrau((-X - 30) / 18) * degrau((Y + 135) / 14)                      # do lado esquerdo a parede acaba numa rampa larga
hn = curva_z(nivel, [(3, 13), (1.4, 14.5), (.4, 18), (-.8, 22.6), (-2.2, 25.6), (-4.5, 27)]) * (1 - esq) + curva_z(nivel, [(3, 13), (1.4, 14.3), (0, 18), (-1.4, 21.6), (-2.6, 22.8), (-10.5, 27)]) * esq
visor_c, rasga = (-30.6, -97.6), poli(X, Y, [(-90, -45, 8), (22, -62, 4), (19.5, -69, 1.5), (2, -88.5, 1.5), (6, -98.5, 2), (-8, -106, 6), (-22, -116, 10), (-90, -119, 8)])
hn += 1.5 * degrau(-rasga / 1.1 + .5) * (nivel < 0) * degrau((X + 52) / 28)                          # a área do visor fica um pouco acima da das aletas
hf = curva_z(face, [(-9, 44), (-4.5, 43.7), (-2, 42.7), (0, 40.6), (1.6, 37), (3.2, 31), (5, 24), (7, 17.5), (9, 12.5), (10, 11)])
hf -= curva_z(Rr, [(0, 5.8), (29, 5.8), (31, 5.2), (35.5, 1.9), (37, 1.6), (50.6, .9), (53.2, 0)])   # prato raso, com o rebaixo do medalhão no meio
fora = np.maximum(np.maximum(hn, hf), 13); lisa = borra(fora, .55)            # `lisa`, sem as aletas, dá a face de dentro
for (x0, y0), (x1, y1) in (((18, -75), (84, -66)), ((5, -89.6), (81, -80)), ((-7, -105.6), (77.5, -95.6)), ((-17, -121.4), (52.5, -112.4))):
    d = ate_linha(X, Y, [(x0, y0), (x1, y1)]); fora += 3.1 * np.clip((3.2 - d) / 2.7, 0, 1) * degrau((X - x0 + 3) / 14)      # as quatro aletas
fora = borra(fora, .42)

# ---------- Face de dentro ----------
bruta = lisa; dentro = np.full(X.shape, 1e3); m = int(PAREDE / H)
for i in range(-m, m + 1):
    for j in range(-m, m + 1):
        q = PAREDE ** 2 - (i * i + j * j) * H * H
        if q >= 0:
            dentro = np.minimum(dentro, np.roll(bruta, (i, j), (0, 1)) - math.sqrt(q))
baixo = degrau((-55 - Y) / 14) * (1 - esq)                                 # rampa e degrau junto à parede, na parte de baixo
dentro = np.minimum(dentro, curva_z(nivel, [(-.6, 11), (-2, 16.5), (-3.6, 19.6), (-6, 21.8), (-7.3, 22.1), (-8, 24.5)]) * baixo + 99 * (1 - baixo))
beira = -(corpo + PAREDE)                                                  # quanto falta até a borda interna da junta


def nervura(pts, topo, larg=2.4, inclina=5.0, k=2.2):
    """Nervura de crista a z = topo, com saída de molde e raiz arredondada."""
    global dentro
    dentro = suave(dentro, topo + inclina * np.maximum(0, ate_linha(X, Y, pts) - larg / 2 - .3), k)


def pino(x, y, r, topo, inclina=7.0, k=1.6):
    global dentro
    dentro = suave(dentro, topo + inclina * np.maximum(0, disco(X, Y, x, y, r)), k)


def ressalto(V, topo, inclina=3.0, k=2.5):
    global dentro
    dentro = suave(dentro, topo + inclina * np.maximum(0, poli(X, Y, V)), k)


def liso(pts, n=8):
    """Curva contínua que passa pelos pontos (Catmull-Rom)."""
    P = [np.array(p, float) for p in pts]; P = [2 * P[0] - P[1], *P, 2 * P[-1] - P[-2]]
    return [tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)) for a, b, c, d in zip(P, P[1:], P[2:], P[3:]) for t in np.arange(n) / n] + [tuple(P[-2])]


arco = lambda cx, cy, r, a0, a1, n=48: [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
# fundo do domo: raios e anéis (os trechos atrás da chapa são supostos, lidos da prancha 15), anel que continua o domo pelo ressalto
for a in (17, 43, 77, 100, 127, 200, 218, 270, 284.5):
    nervura([(38 * math.cos(math.radians(a)), 38 * math.sin(math.radians(a))), (63 * math.cos(math.radians(a)), 63 * math.sin(math.radians(a)))], 30, 1.5)
for a in (30, 75, 220, 270, 319):
    nervura([(10 * math.cos(math.radians(a)), 10 * math.sin(math.radians(a))), (40 * math.cos(math.radians(a)), 40 * math.sin(math.radians(a)))], 30, 1.7)
nervura(arco(0, 0, 40, -175, 150), 34, 1.6)
ressalto([(60, -8, 8), (82, -17, 8), (84, -42, 10), (73, -54, 8), (52, -54, 6), (48, -38, 6)], 33, 3.5)
nervura(arco(0, 0, 69, -60, 8), 27.5, 1.8); pino(67.9, -13.2, 4.6, 27)
nervura([(67.9, -13.2), (83, -17.8)], 28, 1.5); nervura([(54.4, -41.2), (71, -54.2)], 27.5, 1.6); nervura([(54.4, -41.2), (44, -34.5)], 27.5, 1.6)
# canal do eixo: duas paredes do cubo até o alojamento
nervura([(-6.5, 13), (-52, 29.6)], 25.5, 2.2, 7); nervura([(-6, -2.8), (-62, -2.4)], 25.5, 2.2, 7)
# crista do domo sobre a parte de baixo
nervura(liso(arco(1.5, -1, 69, -192, -76, 14) + [(32, -65.3), (55, -62.2), (72, -60), (82, -56.5), (90, -51.5), (95, -47)]), 15.6, 1.3, 7, 1.4)
# nervuras da parte de baixo
C = 16.4
for pts, w in (([(-1.4, -68), (-1, -147)], 2.7), ([(0, -102), (15, -100.8), (30, -97), (47, -86.5), (59, -78), (70, -68), (80, -62)], 2.7), ([(47, -86.5), (35.5, -66)], 2.7), ([(47, -86.5), (71, -127)], 2.7),
               ([(81.5, -62), (102, -73.5)], 1.9), ([(-26, -66), (-20.6, -86), (-15, -101), (-12.2, -109.5), (-13.2, -117), (-18.5, -121.8), (-26, -124)], 2.7), ([(-14, -102.6), (0, -101.6)], 2.7),
               ([(-53, -51), (-49.5, -90), (-47, -97), (-42.5, -106)], 2.5), ([(-64, -89), (-49, -95)], 2), ([(-60, -118.2), (-44, -115.8)], 1.5), ([(-34, -120), (-26, -125.5), (-8, -147)], 2.8)):
    nervura(liso(pts) if len(pts) > 2 else pts, C, w)
nervura([(-39, -112), (-35.5, -104)], 14.5, 5)
for x, y, r in ((-.2, -102, 4.3), (35.5, -70, 4), (81.5, -62, 4.4), (-53, -51.5, 4.2)):
    pino(x, y, r, C - .5)
dentro += 6 * (ate_linha(X, Y, [(-1.3, -103.2), (1.3, -100.8)]) < .9)       # rasgo no ressalto do meio
pino(-37.6, -114.6, 7, 6)                                                  # coluna com furo
dentro -= 1.1 * degrau(-poli(X, Y, [(-47, -84, 3), (-37, -78.8, 14), (-22, -78, 3), (-12, -106, 8), (-16, -121, 6), (-40, -108, 3)]) + .5) * (dentro > 18)   # degrau em volta do visor
dentro -= 1.1 * degrau(-poli(X, Y, [(-19, -84, 3), (-10.6, -95, 3), (-1, -85, 3), (-1, -103, 2), (-14, -103, 2)]) + .5) * (dentro > 18)
dentro += 1.8 * degrau(-poli(X, Y, [(.8, -71.5, .6), (10.5, -71.5, .6), (.8, -81, .6)]) + .5)
# canto da bomba: painel, galeria de óleo, coluna do injetor e alojamento do retentor
retentor = suave(suave(disco(X, Y, 91.6, 26.3, 13.6), disco(X, Y, 94.2, 44.2, 6), 26), disco(X, Y, 85.9, 7.5, 6), 26)


def galeria(a, b, r, z, k):
    """Tubo reto deitado na parede, com o eixo a z; termina encostado no alojamento do retentor."""
    global dentro
    q = ate_linha(X, Y, [a, b]); f = np.where(q < .92 * r, z - np.sqrt(np.maximum(r * r - q * q, 0)), z - .392 * r + 14 * (q - .92 * r)); dentro = suave(dentro, f + 12 * np.maximum(0, 1.2 - retentor), k)


galeria((45, 52), (78, 5.5), 5, 17.5, 1); galeria((37.5, 65.5), (80, 20.8), 6.6, 9, .8)
pino(42.4, 59.1, 4, .7, 12, .4); pino(57, 38.6, 4, 1.6, 10, .6); pino(57, 38.6, 2, .7, 8, .4); pino(31, 66, 9, 8, 6, 2)
dentro = suave(dentro, 10.7 + 7 * np.maximum(0, retentor + .3), 1.6)
nervura([(92, 8), (112, 1)], 13, 7, 2.5, 5); nervura([(88, 2), (93.5, -20)], 20, 5, 1.5, 5); nervura([(94.6, 46), (94.6, 56)], 5, 1.6, 7)
# paredes que chegam à junta: bolsa da direita e coluna do injetor
parede = np.minimum(ate_linha(X, Y, [(112, 7), (107, 3.6), (97.7, -3.4), (93.2, -39), (94.4, -44.6), (98, -47.6), (104, -48.4)]) - 1.7, suave(disco(X, Y, 34.5, 71, 6.9), ate_linha(X, Y, [(34.5, 71), (34.5, 82)]) - 5, 6))
ressalto([(-68, 7.5, 1), (-61, 7.5, 1), (-61, 18.6, 1), (-68, 18.6, 1)], 9.6, 7, .8)    # apoio junto ao furo do eixo, com o recorte ao lado
dentro += 1 * degrau(-poli(X, Y, [(-67.5, 19.6, .6), (-60, 19.6, .6), (-60, 23, .6), (-67.5, 23, .6)]) + .5)
dentro = borra(np.clip(dentro, .5, 60), .4)
for x, y, r in ((19.6, -84.6, 6.1), (69.5, -91, 7.8), (69.5, -91, 4.6)):     # marcas redondas do molde
    dentro -= .55 * np.exp(-(disco(X, Y, x, y, r) / .7) ** 2)

# ---------- Sólido ----------
Z = eixo[2]
inclinacao = lambda f: np.sqrt(1 + sum(np.clip(g, -9, 9) ** 2 for g in np.gradient(f, H)))
pe = corpo
for x, y, _ in ORELHAS:
    pe = suave(pe, disco(X, Y, x, y, 7.1), 9)
alto = np.full(X.shape, 13.0)
for x, y, h in ORELHAS:
    alto = np.where((np.hypot(X - x, Y - y) < 15), h, alto)
topo = np.where(corpo < 0, fora, np.minimum(fora, alto)); topo = np.where(corpo < -1.5, topo, borra(topo, .5))
for x, y, h in ORELHAS:                                                    # as orelhas altas passam um pouco do rebordo
    topo = np.maximum(topo, h - 5 * np.maximum(0, disco(X, Y, x, y, 6.8)))
gt, gd = inclinacao(topo), inclinacao(dentro)
V = np.empty((len(eixo[0]), len(eixo[1]), len(Z)), np.float32); O = np.empty_like(V)                 # O: a mesma forma, maciça (para achar a pele pintada)
for k, z in enumerate(Z):
    cav = np.maximum((z - dentro) / gd, -beira + .05 * z); cav = forte(cav, -(parede - .05 * z), 1.2)
    O[..., k] = np.maximum((z - topo) / gt, pe + .02 * z); V[..., k] = np.maximum(O[..., k], np.maximum(-cav, -z))


def janela(c, r):
    """Fatia da grade em volta de um ponto e as coordenadas dela."""
    s = tuple(slice(max(0, int((c[a] - r - LO[a]) / H)), int((c[a] + r - LO[a]) / H) + 2) for a in range(3)); return s, np.meshgrid(*(eixo[a][s[a]] for a in range(3)), indexing="ij")


def tubo3(P, a, b, r0, r1=None):
    """Distância até um tronco de cone maciço entre a e b."""
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); u = (b - a) / L; Q = [P[i] - a[i] for i in range(3)]; t = sum(Q[i] * u[i] for i in range(3))
    s = np.sqrt(np.maximum(sum((Q[i] - t * u[i]) ** 2 for i in range(3)), 0)); r = r0 + ((r1 if r1 is not None else r0) - r0) * np.clip(t / L, 0, 1); return np.maximum(s - r, np.maximum(-t, t - L))


def poe(a, b, r0, r1=None, k=2.0, nua=False):
    """Soma um corpo por fora da cavidade; `nua`: a ponta b fica sem pintura (face usinada)."""
    c = (np.array(a) + b) / 2; s, P = janela(c, np.linalg.norm(np.array(b) - a) / 2 + max(r0, r1 or 0) + 5); d = tubo3(P, a, b, r0, r1); b2 = np.array(b) + (np.array(b) - a) / np.linalg.norm(np.array(b) - a) * 1.8; O[s] = suave(O[s], tubo3(P, a, b2, r0, r1) if nua else d, k); f = dentro[s[0], s[1]][..., None]
    d = np.maximum(d, np.where(corpo[s[0], s[1]][..., None] < -PAREDE, f - P[2], -9)); V[s] = np.maximum(suave(V[s], d, k), -P[2])


def tira(a, b, r0, r1=None):
    c = (np.array(a) + b) / 2; s, P = janela(c, np.linalg.norm(np.array(b) - a) / 2 + max(r0, r1 or 0) + 3); V[s] = np.maximum(V[s], -tubo3(P, a, b, r0, r1))


def bloco(c, u, meio, z0, z1, k=1.0):
    """Paralelepípedo deitado: centro e direção no plano, meias medidas."""
    s, P = janela((*c, (z0 + z1) / 2), max(*meio, z1 - z0) + 6); a = (P[0] - c[0]) * u[0] + (P[1] - c[1]) * u[1]; b = -(P[0] - c[0]) * u[1] + (P[1] - c[1]) * u[0]
    d = np.maximum(np.maximum(np.abs(a) - meio[0], np.abs(b) - meio[1]), np.maximum(z0 - P[2], P[2] - z1)); d = np.where(corpo[s[0], s[1]][..., None] < -PAREDE, 9, d); O[s] = suave(O[s], d, k); V[s] = np.maximum(suave(V[s], d, k), -P[2])


# alojamento do eixo da embreagem, à esquerda: a 165°, apontado para o centro
g = math.radians(165); E1 = np.array([math.cos(g), math.sin(g), 0]); em = lambda t, z=30.0, n=-2.3: E1 * t + np.array([-E1[1], E1[0], 0]) * n + [0, 0, z]
poe(em(50), em(84.5), 12.4, 12, 3); poe(em(79), em(84.5), 12.6, 12.5, .8)
bloco((-81.5, 11.2), (.96, .27), (7, 2.4), 24, 34, 2.5)                     # batente da mola, na boca do alojamento
tira(em(74), em(93), 9.4); tira(em(42), em(82), 7.2)
# bocal do óleo, no alto, inclinado uns 31° para fora
N1 = np.array([0, .857, .515]); BO = np.array([38.2, 66.2, 30]); poe(BO - N1 * 24, BO, 14, 14.4, 4, True); tira(BO - N1 * 30, BO + N1 * 4, 8.8); tira(BO - N1 * .9, BO + N1 * .1, 8.8, 9.7)
# bico da direita
T1 = np.array([.76, -.65, 0]); BI = np.array([118.2, -8.2, 10]); poe(BI - T1 * 19, BI, 6.9, 5.9, 3); tira(BI - T1 * 9, BI + T1, 3.6)
# abas com pino ao lado de três orelhas
for c, u, meio, p in (((-56.5, 54.4), (.68, .73), (6.5, 4.4), (-61.2, 51.6)), ((109.4, 46), (.72, -.69), (6.5, 4.6), (109.4, 50.2)), ((9.6, -148.4), (.96, .28), (6.2, 5), None)):
    bloco(c, u, meio, 0 if p is None else 2, 7.5 if p is None else 9, 1.5)
    if p:
        poe((*p, 6), (*p, 11.2), 1.9, 1.5, .8)
# cubo central: bloco com a base redonda e o furo da haste
s, P = janela((1, 0, 32), 20); d = np.maximum(suave(disco(P[0], P[1], .4, -1.4, 11.7), np.repeat(poli(P[0][..., 0], P[1][..., 0], [(-8.8, 16.2, 2.6), (13.6, 11, 2.6), (12, -3, 3), (-11, -3, 3)])[..., None], P[0].shape[2], 2), 2), np.maximum(25.6 - P[2], P[2] - 39.5)); V[s] = suave(V[s], d, 1.2)
tira((.2, -1.6, 20), (.2, -1.6, 36), 7.3)
# visor: rebaixo por fora e furo passante
tira((*visor_c, 24.4), (*visor_c, 34), 13.6); tira((*visor_c, 10), (*visor_c, 30), 11.4)
# furos: parafusos, pinos-guia, injetor, coluna, retentor, chapa
for i, (x, y, h) in enumerate(ORELHAS):
    tira((x, y, -3), (x, y, 40), 3.35); tira((x, y, h - .6), (x, y, h + 14), 5.3)
    if i in GUIAS:
        tira((x, y, -3), (x, y, 7), 4.8)
tira((34.5, 71, -3), (34.5, 71, 9), 3.6); tira((-37.6, -114.6, -3), (-37.6, -114.6, 17), 3.2); tira((91.6, 26.3, 2), (91.6, 26.3, 23), 9.4)
V[:] = np.maximum(V, -Z[None, None, :])


def malha_vdb(campo, origem, h, nome, triangulos, liso=2):
    """Malha fechada da superfície zero, aliviada até o número de triângulos pedido."""
    gr = vdb.FloatGrid(5 * h); gr.copyFromArray(np.clip(campo, -5 * h, 5 * h).astype(np.float32)); pts, quads = gr.convertToQuads(0.0)
    me = bpy.data.meshes.new(nome); me.from_pydata((pts * h + np.array(origem)).tolist(), [], quads[:, ::-1].tolist()); ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
    if volume(ob) < 0:
        me.flip_normals()
    if liso:
        aplicar(ob, "SMOOTH", factor=.35, iterations=liso)
    aplicar(ob, "TRIANGULATE"); aplicar(ob, "DECIMATE", ratio=min(1, triangulos / len(me.polygons)))
    bm = bmesh.new(); bm.from_mesh(ob.data); vistos, ilhas = set(), []           # só a maior ilha: nada solto dentro da peça
    for v in bm.verts:
        if v not in vistos:
            fila, ilha = [v], []; vistos.add(v)
            while fila:
                w = fila.pop(); ilha.append(w); novos = {e.other_vert(w) for e in w.link_edges} - vistos; vistos |= novos; fila += novos
            ilhas.append(ilha)
    ilhas.sort(key=len); print("ILHAS", nome, [len(i) for i in ilhas][-4:], "ABERTAS", abertas(ob))
    for i in ilhas[:-1]:
        bmesh.ops.delete(bm, geom=i, context="VERTS")
    bm.to_mesh(ob.data); bm.free(); return ob


def normais(ob, campo, origem, h):
    """Sombreado pela inclinação do campo, e não pelos triângulos aliviados; onde a peça é plana e deitada, a normal é a do plano, e a quina fica nítida."""
    me = ob.data; n = len(me.vertices); co = np.empty(n * 3); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3); q = (co - np.array(origem)) / h
    def le(p):
        i = np.clip(np.floor(p).astype(int), 0, np.array(campo.shape) - 2); f = np.clip(p - i, 0, 1); o = 0
        for c in range(8):
            d = [(c >> e) & 1 for e in range(3)]; o = o + campo[i[:, 0] + d[0], i[:, 1] + d[1], i[:, 2] + d[2]] * np.prod([f[:, e] if d[e] else 1 - f[:, e] for e in range(3)], 0)
        return o
    g = np.stack([le(q + 1.2 * np.eye(3)[e]) - le(q - 1.2 * np.eye(3)[e]) for e in range(3)], -1); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9
    m = len(me.polygons); fn, area, idx = np.empty(m * 3), np.empty(m), np.empty(m * 3, int); me.polygons.foreach_get("normal", fn); me.polygons.foreach_get("area", area); me.polygons.foreach_get("vertices", idx); fn = fn.reshape(-1, 3)
    vn = np.zeros((n, 3)); np.add.at(vn, idx, np.repeat(fn * area[:, None], 3, 0)); vn /= np.linalg.norm(vn, axis=1, keepdims=True) + 1e-12; g = np.where((g * vn).sum(1, keepdims=True) < .3, vn, g)
    total, chao = np.zeros(n), np.zeros(n); np.add.at(total, idx, np.repeat(area, 3)); np.add.at(chao, idx, np.repeat(np.where(np.abs(fn[:, 2]) > .9995, area * np.sign(fn[:, 2]), 0), 3))
    plano = (np.abs(chao) > .35 * total) | ((np.abs(co[:, 2]) < .06) & (chao < -.02 * total)); g[plano] = np.stack([0 * chao, 0 * chao, np.sign(chao)], -1)[plano]
    me.polygons.foreach_set("use_smooth", [True] * m); me.normals_split_custom_set_from_vertices(g.tolist()); LISAS.add(ob.name); return ob


LISAS = set()


def giro(perfil, c, n=96):
    """Peça torneada em volta de um eixo Z: perfil fechado [(raio, z), ...]; raio 0 no começo e no fim quando maciça."""
    m = len(perfil); furo = min(r for r, _ in perfil) > 0; vs = []; idx = {}
    for i, (r, z) in enumerate(perfil):
        if r == 0:
            idx[i] = [len(vs)] * n; vs.append((c[0], c[1], z))
        else:
            idx[i] = list(range(len(vs), len(vs) + n)); vs += [(c[0] + r * math.cos(2 * math.pi * k / n), c[1] + r * math.sin(2 * math.pi * k / n), z) for k in range(n)]
    fs = []
    for i in range(m if furo else m - 1):
        a, b = idx[i], idx[(i + 1) % m]
        for k in range(n):
            q = [a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]]; q = [v for j, v in enumerate(q) if v not in q[:j]]
            if len(q) > 2:
                fs.append(q)
    return malha(vs, fs)


limpar()
V[:] = np.maximum(V, -Z[None, None, :]); PELE = 1.2                        # a pele preta e o alumínio são dois sólidos fechados que se encostam dentro da parede
junta = Z[None, None, :] - .7
for nome, campo, tri in (("tampa", np.maximum(V, np.maximum(-(O + PELE), -junta)), 40000), ("interior", np.maximum(V, np.minimum(O + PELE, junta)), 52000)):
    normais(pronta(malha_vdb(campo, LO, H, nome, tri), nome), campo, LO, H)
del V, O, campo

# ---------- Chapa interna (item 21), em C, com os cinco parafusos M5 (item 22) ----------
hc = .4; cx, cy = np.arange(-62, 62, hc), np.arange(-62, 62, hc); x, y = np.meshgrid(cx, cy, indexing="ij"); r = np.hypot(x + .3, y + .7); ang = np.degrees(np.arctan2(y + .7, x + .3))
VAO = [(-70, 36.5, 1), (-36.5, 26, 9), (-20.5, 20, 6), (-11, 22, 8), (12, 18.6, 12), (22, 14, 6), (20.5, -9, 14), (9, -20.5, 14), (-10, -20.5, 12), (-18.5, -4.6, 8), (-46, -3.4, 8), (-70, -14, 1)]
plano = forte(forte(r - 57.6, -poli(x, y, VAO), 9), -disco(x, y, 29.5, 62.5, 13.5), 6)
relevo = np.zeros(x.shape)                                                 # degraus curvos lidos da foto 5: três áreas em volta do vão e as de fora
for alt, V_ in ((.8, [(10, 10, 1), (10, 34.6, 2), (20, 32, 8), (28.5, 25, 8), (34, 16.5, 2.2), (28, 13, 1.4), (36.5, 11, 4), (39.4, -3, 16), (33.8, -21.8, 3), (22, -15, 1.8), (30.3, -24.6, 3.4), (20, -34.4, 14), (3, -38.8, 2.4), (2.5, -10, 1)]),
                (.8, [(-1, -10, 1), (-1, -39, 2.6), (-14, -36, 14), (-29.5, -23.5, 4), (-20, -10, 1)]), (.8, [(5, 12, 1), (7.8, 36.8, 3), (-5, 36.6, 14), (-20, 32.4, 2), (-14, 14, 1)]),
                (.6, [(1, 64, 1), (2.6, 37.6, 3), (8.6, 38.4, 3), (12, 64, 1)]), (.6, [(-16.5, 64, 1), (-13.6, 40, 3), (-17, 35.5, 2), (-48, 24, 4), (-50, 60, 4)]), (.6, [(14, 64, 1), (13.4, 37.4, 2), (24.5, 32, 3), (33, 40, 3), (32, 64, 1)]),
                (.6, [(40.8, 15, 2), (40.6, -6.2, 2), (64, -14, 1), (64, 19, 1)]), (.6, [(-1, -66, 1), (-1, -41.4, 2.4), (-18, -40.6, 12), (-32, -31, 4), (-44, -60, 2)]), (.6, [(3.4, -42.6, 1.6), (7.4, -66, 1), (26, -62, 2), (19, -39.5, 2)]),
                (.6, [(33.6, -26.4, 2), (21.5, -37.5, 2), (40, -60, 2), (56, -38, 2)]), (.6, [(-33.5, -21, 3), (-38.5, -29.5, 3), (-64, -34, 1), (-62, -8, 3), (-42, -9, 4)])):
    relevo += alt * degrau(-poli(x, y, V_) / 1.1 + .5)
borda = np.clip(-plano / 3.4, 0, 1); frente = 28.3 + 3.2 * (1 - np.sqrt(1 - (1 - borda) ** 2)) - relevo * degrau(-plano / 4)
PARAF = [(-8.6, 49.2), (37.9, 34), (49.1, -17.9), (13.4, -50.2), (-46.8, -17.4)]
for px, py in PARAF:                                                       # assento plano de cada parafuso
    w = degrau((8 - np.hypot(x - px, y - py)) / 2); frente = frente * (1 - w) + 28.4 * w
zc = np.arange(26, 34.4, hc); gf = np.sqrt(1 + sum(np.clip(q, -4, 4) ** 2 for q in np.gradient(frente, hc)))
campo = np.stack([np.maximum(np.maximum(plano, (frente - z) / gf), z - 32.6) for z in zc], -1)
normais(pronta(malha_vdb(campo, (-62, -62, 26), hc, "chapa", 9000), "chapa"), campo, (-62, -62, 26), hc)
partes = []
for px, py in PARAF:
    partes.append(mais(cil(5, 26.9, 28.5, (px, py), n=32), cone(4.35, 23.6, 4.62, 27, (px, py), n=6), cil(2.4, 28, 34, (px, py), n=16)))


def juntar(obs, nome, bisel=0.0):
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); return pronta(obs[0], nome, bisel, segmentos=2)


juntar(partes, "parafusos", .25)
# ---------- Placa de posição do retentor (16), preta, e os dois parafusos dela (17) ----------
borda16 = casco([(91.6, 26.3, 13.4), (94.2, 44.2, 5.8), (85.9, 7.5, 5.8)], 72); pronta(menos(prisma(borda16, 8.1, 10.7), cil(8.9, 5, 14, (91.6, 26.3))), "placa", .4, segmentos=2)
juntar([mais(cil(6.1, 6.9, 8.4, c, n=40), cone(5.2, 3.4, 5.5, 7, c, n=6), cil(2.8, 8, 11.5, c, n=20)) for c in ((94.2, 44.2), (85.9, 7.5))], "parafusos_placa", .3)
pronta(giro([(0, 15.4), (5.6, 15.4), (6.2, 13.4), (7.6, 12.6), (9.3, 12.6), (9.3, 18), (0, 18)], (91.6, 26.3), 64), "retentor")
# ---------- Injetor de óleo (19), bucha do cubo ----------
pronta(giro([(3.5, .8), (3.5, 6), (1.1, 6), (1.1, 1.8), (2, .8)], (34.5, 71), 32), "injetor")
pronta(giro([(0, 35.8), (7.2, 35.8), (7.2, 28.8), (6.8, 28.4), (4.8, 28.4), (4.5, 28.8), (4.5, 32), (0, 32)], (.2, -1.6), 56), "bucha")
# ---------- Medalhão liso e aro ----------
aro = giro([(26.4, 38), (26.4, 41.6), (25.8, 43), (24.6, 43.9), (23.4, 44), (22.3, 43.5), (21.6, 42.6), (21.6, 41.3), (23.7, 41.3), (23.7, 38)], (0, 0), 96)
for a0, a1 in ((1, 37), (180, 216)):                                        # os dois trechos em que o aro é mais estreito
    pts = [(24 * math.cos(math.radians(a0 + (a1 - a0) * i / 16)), 24 * math.sin(math.radians(a0 + (a1 - a0) * i / 16))) for i in range(17)]
    menos(aro, prisma([(p[0] * .965, p[1] * .965) for p in pts] + [(p[0] * .8, p[1] * .8) for p in pts[::-1]], 40.9, 46))
pronta(aro, "aro")
pronta(giro([(0, 38.2), (23.6, 38.2), (23.6, 41.7), (21.5, 41.7), (18, 42.3), (12, 42.8), (6, 43), (0, 43.1)], (0, 0), 96), "medalhao")
# ---------- Visor do óleo (8) e o anel de arame (9) ----------
vx, vy = visor_c
pronta(giro([(8.9, 19.2), (9.6, 18.6), (11.2, 18.6), (11.2, 24.5), (13.4, 24.5), (13.4, 26.3), (12.9, 26.7), (10.4, 26.7), (9.9, 26.2), (9.9, 23), (8.9, 22.6)], visor_c, 72), "visor")
estrela = [(vx + (8.2 if i % 2 else 5.2) * math.cos(math.pi * i / 6 + .3), vy + (8.2 if i % 2 else 5.2) * math.sin(math.pi * i / 6 + .3)) for i in range(12)]
pronta(mais(cil(9.8, 20.4, 23.2, visor_c, n=64), prisma(estrela, 18.9, 24.4), cone(3, 18.2, 4, 25, visor_c, n=24)), "lente", .5, segmentos=2)
R9 = 12.7; volta = [(vx + R9 * math.cos(math.radians(a)), vy + R9 * math.sin(math.radians(a)), 27.4) for a in range(34, 334, 6)]
gancho = lambda s, a: [(vx + x_, vy + s * y_, 27.4) for x_, y_ in a]
pronta(tubo(gancho(1, [(4.6, 7.4), (5.6, 6), (7.4, 5), (9.4, 5), (10.6, 5.9)]) + volta + gancho(-1, [(10.6, 5.2), (9.3, 4.1), (7.2, 4.1), (5.6, 5), (4.6, 6.2)]), .65, 10), "arame")

for ob in PECAS:                                                           # sombreado liso com quina viva; o operador de solidos.exportar não age em segundo plano e deixaria facetas
    if ob.name not in LISAS:
        ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons)); ob.data.set_sharp_from_angle(angle=math.radians(35))
exportar(SAIDA, REL, ["escala (parafusos M6 x 30 e furos de passagem; ±6 %)", "altura total, 44 mm (perfil do motor montado; ±5 mm)", "espessura da parede, 3,6 mm (3 a 5)", "alturas de nervuras, chapa e cubo",
                      "nervuras escondidas atrás da chapa", "alojamento do retentor e da galeria de óleo por dentro", "roscas não modeladas", "medalhão liso: sem logotipo nem texto"])
