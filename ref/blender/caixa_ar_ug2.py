"""P97: caixa do filtro de ar da NS200 UG2, DT581064 (prancha 19): caixa de baixo, tampa com o duto de entrada, elemento, duas juntas, tubo de ligação com
o corpo de borboleta, respiro, dreno, abraçadeiras e quatro parafusos, em malhas separadas e já no lugar.

Uso: blender -b --python-exit-code 1 --python ref/blender/caixa_ar_ug2.py -- <saida.glb> <relatorio.json>
Fontes: fotos dos anúncios 00515515 e 00531750 (caixa) e 00515524 (tampa com duto) da ChapaMotoParts, inventário escrito por um juiz sem contexto e a prancha 19
da UG2. O contorno e o modo de prender do elemento vêm das fotos do BMC FM01021, feito para o lugar do DT581062.
Escala: o elemento tem 160 x 175 mm (BMC FM01021) e 26 mm de altura (K&N BA-3717), os dois vendidos no lugar do DT581062; a boca da caixa o acompanha por fora.
Conferência independente: nessa escala o furo do tubo de ligação dá uns 43 mm, e a boca do corpo de borboleta já desenhado tem 44,8 mm por fora. O resto são proporções lidas das fotos. Não é medida.
Referencial das contas (mm): x para a frente da moto, y para a esquerda, z para cima; origem no meio da boca da caixa, na altura da borda, e com o eixo do
tubo de ligação 59 mm abaixo. No arquivo: o dos GLB da injeção (X para a frente, Y para cima, Z para a direita; origem no eixo da borboleta).
Supostos: o desenho do papel, o que há por dentro do tubo de ligação, o respiro, o lugar das abraçadeiras e quanto o duto sobe (as fotos dão a curva vista
de cima e uns 27 graus; aqui são 25,5, desde que o motor desceu, P116). O duto tem o comprimento das fotos, dentro de 10 % (P99).
"""
import json
import pathlib
import sys

import numpy as np

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
exec(compile((AQUI / "tanque_ug2.py").read_text().split("\nfora_c = rede(")[0], "tanque_ug2.py", "exec"))  # só as funções da forma e das peças

LX, LY = 87.5, 80.0                                                        # meia borda: 175 x 160
EIXO_Z, PONTA_X = -59.0, 99.3                                             # o tubo de ligação: eixo e ponta, que encosta na boca do corpo (X = -30,7)
LUGAR = Matrix(((1, 0, 0, -30.7 - PONTA_X), (0, 0, 1, -EIXO_Z), (0, -1, 0, 0), (0, 0, 0, 1)))
PAREDE = 2.2
# A parede de trás fica uns 5 mm mais para dentro do que as fotos pedem, e o rebaixo dela sobe até perto da borda e é mais fundo (P116): com o motor no lugar, a admissão recuou, e o
# olhal de cima do amortecedor, que não anda porque entra na conta da E010, passa ali. Na P121 o motor recuou mais 9,7 mm e o olhal subiu 17 com o pivô: o rebaixo foi junto. O tubo de ligação, pelo mesmo motivo, é 7 mm mais curto do que a proporção das fotos (era 106,3).
FUNDO_A = 33.5                                                            # inclinação do fundo (graus)
CANTOS = [(sx * 95.0, sy * 56.0) for sx in (-1, 1) for sy in (-1, 1)]      # as quatro orelhas: duas na frente, duas atrás

r_ = np.maximum; m_ = np.minimum
def sela(x):
    """A borda é mais baixa no meio dos lados (fotos 00515515-1 e -3)."""
    return -6.0 * np.clip(1 - (x / LX) ** 2, 0, 1) ** 1.3


def cintura(x):
    """Os lados da boca entram um pouco no meio (fotos 00515515-5 e do elemento)."""
    return 2.2 * np.clip(1 - (x / LX) ** 2, 0, 1)


def rr(x, y, a, b, r):
    b = b - cintura(x) if b > 63 else b
    u, v = np.abs(x) - a + r, np.abs(y) - b + r; return np.hypot(r_(u, 0), r_(v, 0)) + m_(r_(u, v), 0) - r


def orelhas(x, y, raio=9.0):
    """Orelhas com raiz larga, como nas fotos."""
    d = None
    for cx, cy in CANTOS:
        q = np.hypot(x - cx, y - cy) - raio; s = np.sign(cx); u = np.abs(y - cy); raiz = r_(u - (raio + 9 * np.clip((s * cx - s * x) / 13, 0, 1) ** 1.5), r_(s * x - s * cx, 76 - s * x))
        q = m_(q, raiz); d = q if d is None else m_(d, q)
    return d


def por_dentro(f, x, y, z):
    """O oco: só o que fica a uma parede de distância da casca nas seis direções. Segura a espessura também nos degraus."""
    return r_.reduce([f(x + a, y + b, z + c) for a, b, c in ((PAREDE, 0, 0), (-PAREDE, 0, 0), (0, PAREDE, 0), (0, -PAREDE, 0), (0, 0, PAREDE), (0, 0, -PAREDE))])


# ---------- caixa de baixo ----------
def fundo_z(x):
    return -183 - (74 - x) * math.tan(math.radians(FUNDO_A))


def corpo_f(x, y, z):
    """Distância (aproximada) ao corpo da caixa."""
    zz = z - sela(x); t = np.clip(-zz / 190, 0, 1.5); frente, lado = np.clip((x + 75) / 150, 0, 1), np.where(y > 0, 1.0, 0.0)
    xf = 75.5 - 2.0 * np.clip((-zz - 105) / 85, 0, 1); degrau = 6.0 * rampa(-zz, 22, 34); xb = -78.0 + degrau + 3.0 * np.clip(-zz - 50, 0, 230) / 230
    meia = 73.5 - t * (2.0 + 7.0 * frente)
    # vincos dos lados: degraus rasos quase verticais
    def vinco(c, k=.06): return 1.9 * np.exp(-((x - c - k * zz * .5) / 1.6) ** 2)
    dir_ = (1 - lado) * (vinco(-19) + vinco(35) + 2.6 * rampa(-(z - fundo_z(x) - 32 * (1 + .0 * x)), -1.5, 1.5))
    # rebaixo do canto de baixo, na frente, do lado esquerdo da moto (foto 00515515-3)
    linha = -93 - 38 * np.clip((82 - x) / 44, 0, 1.4) ** .75; reb = 13.5 * rampa(linha - zz, -2, 3) * rampa(x, 33, 41)
    esq = lado * (vinco(38) * (1 - rampa(-zz, 120, 130)) + vinco(-17) + reb)
    w = r_(np.abs(y) - (meia - dir_ - esq), r_(x - xf, xb - x))
    u, v = np.abs(y) - (meia - dir_ - esq), r_(x - xf, xb - x); R = 8.0; w = np.hypot(r_(u + R, 0), r_(v + R, 0)) + m_(r_(u, v) + R, 0) - R
    # fundo inclinado, com o disco raso no meio
    px, pz = math.sin(math.radians(FUNDO_A)), math.cos(math.radians(FUNDO_A)); f = (fundo_z(x) - z) * pz; r = np.hypot((x - 22) / pz * .85, y - 2); f = f - 1.6 * (1 - rampa(r, 23, 27)) - 1.4 * (1 - rampa(r, 7, 9))
    d = forte(w, f, 7)
    # rebaixo de trás, para o amortecedor: canal de topo redondo, mais fundo no meio
    topo_ = -119.0; a = np.where(z > topo_ - 40, np.hypot(y, r_(z - (topo_ - 40), 0) * 1.12), np.abs(y)); p = 23.0 * np.sqrt(np.clip(1 - (a / 46.5) ** 2, 0, 1)) * rampa(-(z - topo_), 0, 11)
    olho = 25.5 * rampa(-(np.abs(y) - 23), 0, 6) * rampa(-(z + 20.8), 0, 2.6); prato = 34.0 * np.sqrt(np.clip(1 - (np.abs(y) / 50) ** 2, 0, 1)) * rampa(-(z + 78), 0, 16)      # o olhal, e abaixo dele o prato da mola
    return forte(d, (xb + r_(p, r_(olho, prato)) - x) * .8, 5)


def boca_f(x, y, z):
    """A borda com as orelhas."""
    zz = z - sela(x); b = r_(rr(x, y, LX, LY, 6), r_(zz, -9 - zz)); o = r_(orelhas(x, y), r_(z, -17 + np.hypot(0, 0) - z)); return suave(b, o, 2.5)


def caixa_f(x, y, z):
    fora = suave(r_(corpo_f(x, y, z), z - sela(x)), boca_f(x, y, z), 4); oco = por_dentro(corpo_f, x, y, z)
    d = forte(fora, -oco, .6)
    zz = z - sela(x); canal = r_(np.abs(rr(x, y, 84.0, 76.5, 5)) - 2.0, r_(-1.6 - zz, zz - 2)); d = r_(d, -canal)
    for cx, cy in CANTOS:
        d = r_(d, -(np.hypot(x - cx, y - cy) - 4.8))
    d = r_(d, z - sela(x))
    d = m_(d, r_(np.abs(y) - 5, r_(np.abs(z + 37) - 10, r_(-47.3 - x, x + 41.5 + .25 * (z + 20)))))           # aba de dentro, na parede de trás (foto 00515515-5)
    # bicos e ressaltos
    resp = np.hypot(y + 52, z + 177) - 6.4; d = suave(d, r_(resp, r_(x - 95, 60 - x)), 3); d = r_(d, -r_(np.hypot(y + 52, z + 177) - 4, 50 - x))
    dre = np.hypot(x + 56, y + 52); d = suave(d, r_(dre - 6.3, r_(z + 246, -305 - z)), 2); d = suave(d, r_(np.minimum(np.abs(y + 52), np.abs(x + 56)) - 1.2, r_(r_(np.abs(x + 56), np.abs(y + 52)) - (11 + .4 * (z + 262)), r_(r_(z + 246, -279.5 - z), r_(-69 - x, -62 - y)))), 1); d = r_(d, -r_(dre - 3.8, z + 240))
    for cx, cz in ((56, -21), (-58, -144)):
        pino = np.hypot(x - cx, z - cz); d = suave(d, r_(pino - 10.5, r_(-86 - y, y + 70.5)), 3); d = r_(d, -r_(pino - 6.6, r_(-90 - y, y + 76.5)))
        for g in (30, 150, 270):
            gx, gz = math.cos(math.radians(g)), math.sin(math.radians(g)); ao, la = (x - cx) * gx + (z - cz) * gz, np.abs(-(x - cx) * gz + (z - cz) * gx); d = suave(d, r_(r_(la - 1.6, ao - 15), r_(8 - ao, r_(-79 - y, y + 70.5))), 1.5)
    return r_(d, -r_(np.hypot(y, z - EIXO_Z) - 26.7, 60 - x))                # furo do tubo de ligação


cx_ = rede(caixa_f, (-108, -92, -306), (108, 84, 4), 1.1, 36000); pronta(cx_, "caixa_baixo")
buc = [menos(cil(4.2, -16.8, -.2, c, n=32), cil(3.15, -20, 3, c, n=32)) for c in CANTOS]
def em_y(ob, cx, cz):
    ob.data.transform(Matrix(((1, 0, 0, cx), (0, 0, -1, 0), (0, 1, 0, cz), (0, 0, 0, 1)))); return ob                 # eixo z do torno -> para a direita da moto (-y)


ins = [em_y(menos(cil(5.8, 78, 87.5, n=40), cil(3.3, 79, 90, n=32)), *c) for c in ((56, -21), (-58, -144))]
pronta(junta(buc + ins), "caixa_buchas", .25)

# ---------- tubo de ligação (borracha): cinta, pescoço com nervuras, colar dos dois lados da parede e a boca de dentro, virada para baixo ----------
em_x = lambda ob: (ob.data.transform(Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, EIXO_Z), (0, 0, 0, 1)))), ob)[1]
WF = 75.5                                                 # parede da frente, na altura do eixo
X0 = PONTA_X; tb = em_x(torno([(22.9, X0), (28, X0), (29, X0 - 1), (29, X0 - 2.6), (28, X0 - 3.4), (28, X0 - 11.6), (29, X0 - 12.4), (29, X0 - 14), (24.8, X0 - 15.5), (24.6, WF + 5), (26, WF + 3.4), (33.5, WF + 2.4), (33.5, WF + .15), (25.9, WF + .15), (25.9, WF - 2.4), (33, WF - 2.4), (33, WF - 5), (25, WF - 6), (24.6, WF - 15), (21.2, WF - 15), (20.8, WF), (21, X0 - 6), (22.9, X0 - 4.5)], n=72))
den = tubo([(WF - 14, 0, EIXO_Z), (WF - 24, 0, EIXO_Z), (WF - 36, 0, EIXO_Z - 4), (WF - 46, 0, EIXO_Z - 13), (WF - 51, 0, EIXO_Z - 25)], 24.6, 40)
linha = curva([(WF - 15, EIXO_Z), (WF - 24, EIXO_Z), (WF - 36, EIXO_Z - 4), (WF - 46, EIXO_Z - 13), (WF - 50.6, EIXO_Z - 24)], 2); tg = np.gradient(linha, axis=0); tg /= np.linalg.norm(tg, axis=1)[:, None]
for g in range(17, 360, 30):                                               # nervuras da boca de dentro (foto 00515515-5)
    c, s = math.cos(math.radians(g)), math.sin(math.radians(g)); mais(den, tubo([(q[0] - t[1] * 24.5 * c, 24.5 * s, q[1] + t[0] * 24.5 * c) for q, t in zip(linha, tg)], 1.5, 8))
fdn = tubo([(WF - 8, 0, EIXO_Z), (WF - 24, 0, EIXO_Z), (WF - 36, 0, EIXO_Z - 4), (WF - 46, 0, EIXO_Z - 13), (WF - 51, 0, EIXO_Z - 25), (WF - 53, 0, EIXO_Z - 33)], 21.2, 40)
mais(tb, den); menos(tb, fdn)
for g in range(0, 360, 30):
    c, s = math.cos(math.radians(g)), math.sin(math.radians(g)); n = prisma([(WF + 2.5, 24), (X0 - 14, 24), (X0 - 14, 27.6), (WF + 2.5, 29)], -1.1, 1.1); n.data.transform(Matrix(((1, 0, 0, 0), (0, c, -s, 0), (0, s, c, EIXO_Z), (0, 0, 0, 1)))); mais(tb, n)
pronta(tb, "tubo_ligacao", .35)

# ---------- abraçadeiras do tubo de ligação ----------
def abraca(x, r, larg, nome):
    a = em_x(torno([(r + .1, x - larg / 2), (r + 1.2, x - larg / 2), (r + 1.2, x + larg / 2), (r + .1, x + larg / 2)], n=72))
    g = prisma([(-r - 8.5, -4.5), (-r - .6, -4.5), (-r - .6, 4.5), (-r - 8.5, 4.5)], x - larg / 2 - .5, x + larg / 2 + .5); em_x(g)
    p = cil(2.6, -11, 11, (x, -r - 5), n=24); p.data.transform(Matrix.Translation((0, 0, EIXO_Z))); c = cil(4.4, 11, 14.5, (x, -r - 5), n=6); c.data.transform(Matrix.Translation((0, 0, EIXO_Z)))
    pronta(mais(a, g, p, c), nome, .3)


abraca(X0 - 7.5, 28, 7.6, "abracadeira_tubo_1"); abraca(WF + 7.6, 29.2, 6.0, "abracadeira_tubo_2")

# ---------- respiro (joelho e presilhas) e dreno ----------
resp = curva([(78.5, -52, -177), (88, -52, -177), (95.5, -52, -178), (102.5, -52, -182), (106.5, -52, -190), (107, -52, -198), (107, -52, -205)], 6)
menos(rs := tubo([tuple(q) for q in resp], 9.2, 32), tubo([(65, -52, -177), (95.4, -52, -177)], 6.6, 32), tubo([(90, -52, -177.1)] + [tuple(q) for q in resp[8:]] + [(107, -52, -217)], 5.2, 32)); pronta(rs, "respiro_tubo", .3)
def presilha(c, r, n, t):
    """Presilha de arame: volta e meia e as duas pontas; n = eixo, t = para onde saem as pontas."""
    n, t = np.array(n, float), np.array(t, float); b = np.cross(n, t); P = [np.array(c) + t * (r + 11) + b * 5 + n * 1.2, np.array(c) + t * (r + 3) + b * 1.5 + n * 1.2]
    P += [np.array(c) + (t * math.cos(a) + b * math.sin(a)) * r + n * (1.2 - 2.4 * k / 24) for k, a in enumerate(np.linspace(.25, 2 * math.pi - .25, 25))]; P += [np.array(c) + t * (r + 3) - b * 1.5 - n * 1.2, np.array(c) + t * (r + 11) - b * 5 - n * 1.2]
    return tubo([tuple(q) for q in P], .8, 12)


pronta(junta([presilha((86, -52, -177), 10.1, (1, 0, 0), (0, -1, 0)), presilha((107, -52, -199), 10.1, (0, 0, 1), (0, -1, 0))]), "respiro_presilhas")
dr = torno([(6.7, -280), (8.8, -280), (9.2, -281), (9.2, -291), (8.4, -306), (6.6, -313), (4, -313), (4, -306.5), (6.7, -306.5)], n=48); dr.data.transform(Matrix.Translation((-56, -52, 0))); pronta(dr, "dreno_tubo", .3)
pronta(presilha((-56, -52, -287), 10.1, (0, 0, 1), (0, -1, 0)), "dreno_presilha")

# ---------- juntas ----------
def anel_junta(z0, nome):
    N = []; a, b, R = 84.0, 76.5, 5.0
    for i, (sx, sy, g0) in enumerate(((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270))):
        N += [(sx * (a - R) + R * math.cos(math.radians(g)), sy * (b - R) + R * math.sin(math.radians(g))) for g in range(g0, g0 + 91, 10)]
    P = []
    for p, q in zip(N, N[1:] + N[:1]):
        k = max(1, int(math.dist(p, q) / 6)); P += [(p[0] + (q[0] - p[0]) * t / k, p[1] + (q[1] - p[1]) * t / k) for t in range(k)]
    sec = [(1.35 * math.cos(t), 1.0 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 13)[:-1]]; vs, fs = [], []; n = len(P)
    for i, p in enumerate(P):
        e = np.array(P[(i + 1) % n]) - np.array(P[i - 1]); e /= np.linalg.norm(e); nx, ny = e[1], -e[0]; z = z0 + float(sela(np.array(p[0])))
        py = p[1] - math.copysign(float(cintura(np.array(p[0]))), p[1]); vs += [(p[0] + nx * s, py + ny * s, z + h) for s, h in sec]
    for i in range(n):
        for j in range(12):
            fs.append((i * 12 + j, ((i + 1) % n) * 12 + j, ((i + 1) % n) * 12 + (j + 1) % 12, i * 12 + (j + 1) % 12))
    o = malha(vs, fs)
    if volume(o) < 0:
        o.data.flip_normals()
    pronta(o, nome)


anel_junta(.05, "junta_baixo"); anel_junta(9.8, "junta_cima")

# ---------- elemento: quadro com aba e orelhas, e o papel dobrado ----------
def quadro_f(x, y, z):
    zz = z - sela(x); aba = r_(rr(x, y, LX, LY, 6), np.abs(zz - 4.9) - 3.3); o = r_(orelhas(x, y), np.abs(z - 4.9) - 3.3); d = r_(suave(aba, o, 2.5), np.abs(zz - 4.9) - 3.3); d = r_(d, -r_(rr(x, y, 80.5, 73, 4), 5.4 - zz))
    d = suave(d, r_(rr(x + 1, y, 71.5, 66.0, 5), r_(zz - 6, -17.7 - zz)), 1.5); d = r_(d, -r_(rr(x + 1, y, 68.5, 61.5, 4), 0 * z - 1))
    for cx, cy in CANTOS:
        d = r_(d, -(np.hypot(x - cx, y - cy) - 3.4))
    return d


pronta(rede(quadro_f, (-108, -84, -26), (108, 84, 12), 1.2, 9000), "elemento_quadro")
ny = 28; passo = 2 * 60.3 / ny; cols = np.linspace(-67.9, 65.9, 25); vs, fs = [], []
for lado in (0, 1):
    for i in range(ny + 1):
        for x in cols:
            s = float(sela(np.array(x))); vs.append((x, -60.3 + i * passo, s + (3.6 if i % 2 else -13.0) + (.55 if lado else -.55)))
M = len(cols); J = lambda l, i, k: l * (ny + 1) * M + i * M + k
for i in range(ny):
    for k in range(M - 1):
        fs += [(J(1, i, k), J(1, i, k + 1), J(1, i + 1, k + 1), J(1, i + 1, k)), (J(0, i, k), J(0, i + 1, k), J(0, i + 1, k + 1), J(0, i, k + 1))]
for i in range(ny):
    fs += [(J(0, i, 0), J(1, i, 0), J(1, i + 1, 0), J(0, i + 1, 0)), (J(0, i + 1, M - 1), J(1, i + 1, M - 1), J(1, i, M - 1), J(0, i, M - 1))]
for k in range(M - 1):
    fs += [(J(0, 0, k + 1), J(1, 0, k + 1), J(1, 0, k), J(0, 0, k)), (J(0, ny, k), J(1, ny, k), J(1, ny, k + 1), J(0, ny, k + 1))]
pa = malha(vs, fs)
if volume(pa) < 0:
    pa.data.flip_normals()
pronta(pa, "elemento_papel")

# ---------- tampa ----------
# O teto: as câmeras de três fotos só concordam com ele a uns 75 a 79 mm da aba (83 nos relevos). Com o motor no lugar (P116) cabem 70, a 5 mm da ponte do tanque; antes eram 50,5.
BASE = 9.8; ALTO = 70.5
DUTO = [(-53.2, 103.5, 12.2), (-50.0, 105.0, 14.0), (-36.7, 111.3, 21.5), (-23.4, 117.7, 29.1), (-10.2, 124.0, 36.8), (2.7, 130.1, 45.3), (15.3, 136.1, 54.2), (29.0, 142.7, 60.7), (43.6, 149.6, 64.3), (58.5, 156.8, 66.1), (73.4, 163.9, 66.6), (88.3, 171.0, 66.2), (103.1, 178.0, 63.9), (117.1, 184.7, 58.0), (128.0, 189.9, 46.9), (135.3, 193.4, 32.5), (140.5, 195.9, 16.9), (143.5, 197.3, 0.7), (145.5, 198.2, -15.7), (147.3, 199.1, -32.1), (149.2, 200.0, -48.6), (151.0, 200.9, -65.0)]
EIXO_D = [(X + 30.7 + PONTA_X, -Z, Y + EIXO_Z) for X, Y, Z in DUTO]           # o meio do duto no referencial das contas: os primeiros pontos dão o colar e o furo da tampa


def tampa_corpo(x, y, z):
    zz = z - sela(x) - BASE; t = np.clip(zz / ALTO, 0, 1); alto = ALTO - 8 * rampa(x, 5, 14) - .5 * rampa(x, 30, 84)
    # P123: o teto é mais estreito que a aba, e mais atrás que na frente; as câmeras das fotos 4 e 5, sem o X como régua, dão uns 132, 139 e 143 mm de largura (± 8), e a beira de trás dos lados uns 25 mm para dentro
    # atrás, o meio é uma face em pé, mais estreita embaixo, e os dois lados dela têm a quina de cima chanfrada (fotos 00515524-1, -4, -5 e -6)
    lados = rampa(np.abs(y + 2) - (8 + 9 * t), 0, 4.5); xb = -82.0 + 5 * t + lados * 17 * (1 - np.sqrt(1 - .98 * np.clip((zz - 24) / 47, 0, 1) ** 2))
    xf = 81.5 - 3.5 * t; meia = 75.5 - 4.5 * t - 5.0 * t * rampa(-x, -62, 52); R = 12.0; u, v = np.abs(y) - meia, r_(x - xf, xb - x); w = np.hypot(r_(u + R, 0), r_(v + R, 0)) + m_(r_(u, v) + R, 0) - R
    # relevos do teto: o X, a barra e os bolsos de parafuso, afundados
    X = suave(faixa(x, np.abs(y), (-46.0, 35.0), (-26, 0), 7.5, 8), faixa(x, np.abs(y), (-6.0, 35.0), (-26, 0), 7.5, 8), 7)          # quatro braços largos, com o meio aberto e redondo, e a parede em chanfro (foto 00515524-4)
    s = 8.0 * (1 - rampa(X, -4.2, .6)) + 5.0 * (1 - rampa(faixa(x, y, (31, -52), (31, 17.5), 7.4, 7.4), -3.4, .6))
    for q, a, b in (((60, -62), 1, -1), ((60, 20), 1, 0), ((26, 62), 0, 1)):           # bolsos dos pinos, abertos para a beira, com um furinho no meio
        r = np.hypot(r_(a * (q[0] - x), 0) + (1 - abs(a)) * np.abs(x - q[0]), r_(b * (q[1] - y), 0) + (1 - abs(b)) * np.abs(y - q[1])) if a or b else 0; s = r_(s, 8 * (1 - rampa(r, 10, 13))) + 1.6 * (1 - rampa(np.hypot(x - q[0], y - q[1]), 1.6, 3))
    teto = zz - (alto - s - sela(x) * .8); d = forte(w, teto, 9 - 5 * rampa(x, 55, 70))
    for cx, cz in ((59, 29), (37, 47)):                                                     # recorte do canto da frente, à esquerda da moto, em dois andares (fotos 1 e 4; P123)
        d = forte(d, -forte(forte(cx - x, 30.5 - y, 2), (cz - zz), 2), 1.6)
    return d


def tampa_f(x, y, z):
    zz = z - sela(x) - BASE; aba = r_(rr(x, y, LX, LY, 6), np.abs(zz - 2.3) - 2.3); o = r_(orelhas(x, y), np.abs(z - BASE - 3) - 3.0); fora = suave(aba, o, 2.5)
    fora = suave(fora, r_(tampa_corpo(x, y, z), .3 - zz), 2.5)
    # aletas sobre a aba
    for c in (-66, -37, -6, 26, 57):                                                        # cinco de cada lado, quatro atrás e quatro na frente (fotos 1 e 5; P123)
        fora = m_(fora, r_(r_(np.abs(x - c) - .95, np.abs(y) - (80.5 - cintura(x) - .34 * r_(zz - 4, 0))), r_(r_(zz - 17, 3 - zz), 66 - np.abs(y))))
    for c in (-69, -50, 48, 69):
        fora = m_(fora, r_(r_(np.abs(y - c) - 1.15, np.abs(x) - (87.5 - .3 * r_(zz - 4, 0))), r_(r_(zz - 21, 3 - zz), 70 - np.abs(x))))
    # alças vazadas, no meio da frente e de trás; nas fotos a da frente fica uns 7 mm à esquerda do meio, e aqui 19, porque o engate do injetor do 3D passa ali
    for s in (-1, 1):
        q = r_(rr(s * x - 92.5, y - (0 if s < 0 else 19), 7.5, 13 if s < 0 else 11, 2), np.abs(z - BASE - 2.2) - 2); fora = suave(fora, r_(q, -rr(s * x - 94, y - (0 if s < 0 else 19), 3.4, 9.4 if s < 0 else 7.4, 1)), .8)
    fora = r_(fora, -zz); d = r_(fora, -por_dentro(tampa_corpo, x, y, z)); canal = r_(np.abs(rr(x, y, 84.0, 76.5, 5)) - 2.0, zz - 1.6); d = r_(d, -canal)
    for cx, cy in CANTOS:
        d = r_(d, -(np.hypot(x - cx, y - cy) - 3.4))
    eixo_ = capsula(x, y, z, EIXO_D[0], EIXO_D[2], 0, 0); d = suave(d, r_(eixo_ - 28.5, r_(r_(np.abs(x - 81.0) - 3.2, z - 76), 2.4 - zz)), 1)          # colar redondo na raiz do duto
    g_ = np.arctan2(z - EIXO_D[1][2], y - EIXO_D[1][1]); cord = 1.9 + .45 * np.sin(9 * g_) + .35 * np.sin(23 * g_ + 1); d = suave(d, r_(np.hypot(eixo_ - 27.8, x - 84.4) - cord, 2.4 - zz), .8)      # cordão da solda (foto 1; P123)
    furo = m_(capsula(x, y, z, EIXO_D[1], EIXO_D[2], 23.9, 23.9), capsula(x, y, z, EIXO_D[2], EIXO_D[3], 23.9, 23.9))
    return r_(r_(d, -capsula(x, y, z, EIXO_D[0], EIXO_D[2], 19.4, 19.4)), -r_(furo - .2, 82.1 - x))             # furo do duto


pronta(rede(tampa_f, (-108, -86, 2), (108, 86, 92), 1.1, 34000), "tampa")

# ---------- duto de entrada: anéis e nervuras compridas formando quadros; boca alargada ----------
GLB = lambda p: tuple(LUGAR.inverted() @ Vector(p))
# Comprimento e passo dos anéis das fotos: onze anéis achados em seis fotos (00515524), com a câmera de cada uma resolvida junto, dão 347 mm no eixo, da parede da tampa à boca,
# e uns 29 mm entre anéis. Nas fotos o duto sobe uns 27 graus em relação à tampa, num plano só; aqui são 25,5, e na moto ele corre na horizontal (nota de treinamento da FI USD, p. 37, 48 e 50), porque a
# admissão pende 26 (P101 e P116). A curva vista de cima é a dos anéis das fotos, 5 % mais curta, para caber atrás da unidade do ABS.
# Os pontos são os de DUTO_AR (lab/src/pecas/inj-caixa.ts), ao contrário.
CAM = curva([GLB(p) for p in DUTO], 14)
L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(CAM, axis=0), axis=1))]); FIM = L[-1]; ss = np.arange(0, FIM, 1.15); ss = np.append(ss, FIM); EIX = np.stack([np.interp(ss, L, CAM[:, k]) for k in range(3)], 1)
k = np.exp(-.5 * (np.arange(-14, 15) / 6.) ** 2); k /= k.sum(); EIX = np.stack([np.convolve(np.pad(EIX[:, j], 14, mode="reflect", reflect_type="odd"), k, "valid") for j in range(3)], 1)
Tg = np.gradient(EIX, axis=0); Tg /= np.linalg.norm(Tg, axis=1)[:, None]; NT = 128; th = np.arange(NT) * 2 * math.pi / NT
aneis_ = np.linspace(29, FIM - 29, 10)
def raio(s, t):
    an = sum(np.clip(2.5 - abs(s - a), 0, 1) for a in aneis_); q = (t / (math.pi / 4)) % 1; q = min(q, 1 - q) * math.pi / 4 * 19; nv = np.clip(2.3 - q, 0, 1) * np.clip((s - 21.5) / 3, 0, 1) * np.clip((FIM - 1 - s) / 3, 0, 1)
    sino = 8 * np.clip((s - (FIM - 27)) / 27, 0, 1) ** 2; return 17.2 + sino + 5.2 * max(an, nv) + (1.0 if s > FIM - 2.4 else 0)


vs, fs = [], []; n = len(ss)
for casca in (0, 1):
    for i, s in enumerate(ss):
        h = np.cross(Tg[i], (0, 0, 1)); h /= np.linalg.norm(h); v = np.cross(h, Tg[i])
        for t in th:
            r = raio(s, t) if casca == 0 else 16.7 + 8 * np.clip((s - (FIM - 27)) / 27, 0, 1) ** 2
            vs.append(tuple(EIX[i] + r * (math.cos(t) * h + math.sin(t) * v)))
J = lambda c, i, j: (c * n + i) * NT + j % NT
for i in range(n - 1):
    for j in range(NT):
        fs += [(J(0, i, j), J(0, i + 1, j), J(0, i + 1, j + 1), J(0, i, j + 1)), (J(1, i, j), J(1, i, j + 1), J(1, i + 1, j + 1), J(1, i + 1, j))]
for j in range(NT):
    fs += [(J(0, 0, j), J(0, 0, j + 1), J(1, 0, j + 1), J(1, 0, j)), (J(0, n - 1, j + 1), J(0, n - 1, j), J(1, n - 1, j), J(1, n - 1, j + 1))]
du = malha(vs, fs)
if volume(du) < 0:
    du.data.flip_normals()
menos(du, caixa(0, 78.2, -90, 90, -20, 120))                              # por dentro o duto acaba rente à parede da tampa
i_ = int(np.argmin(np.abs(ss - (29 + 4.5 * (FIM - 58) / 9)))); menos(du, cil(3.4, float(EIX[i_][2]) - 26, float(EIX[i_][2]) - 9, (float(EIX[i_][0]), float(EIX[i_][1])), n=28))      # furo de baixo, entre o quinto e o sexto anel (foto 1; P123)
aplicar(du, "TRIANGULATE"); aplicar(du, "DECIMATE", ratio=20000 / len(du.data.polygons)); pronta(du, "duto")
for antes, nome in ((118, "a"), (72, "b")):                                # as duas orelhas furadas, por fora da curva e abaixo do meio do duto: uma no cotovelo e outra perto da boca (mm antes dela)
    i = int(np.argmin(np.abs(ss - (FIM - antes)))); h = np.cross(Tg[i], (0, 0, 1)); h /= np.linalg.norm(h); fora_ = h if h @ (EIX[i] - np.array((227., 0., 0.))) > 0 else -h; c = EIX[i] + fora_ * 31
    at = [(EIX[i] + fora_ * 14 + Tg[i] * s)[:2] for s in (-8, 8)]; o = prisma(casco([(*at[0], 1.5), (*at[1], 1.5), (c[0], c[1], 7.5)], 32), float(EIX[i][2]) - 12, float(EIX[i][2]) - 8); menos(o, cil(3.4, -400, 400, (c[0], c[1]), n=32)); pronta(o, f"duto_orelha_{nome}", .4)

# ---------- parafusos M6 x 30 de cabeça abaulada (KBUA0630, prancha 19, item 2) ----------
ps = []
for c in CANTOS:
    z = BASE + 6.1; p = mais(torno([(0, z), (6.6, z), (6.6, z + .8), (5.6, z + 2.6), (3.4, z + 3.7), (0, z + 4)], n=48), cil(2.95, z - 30, z + .5, (0, 0), n=32))
    menos(p, prisma([(-3.6, -.6), (3.6, -.6), (3.6, .6), (-3.6, .6)], z + 1.9, z + 6), prisma([(-.6, -3.6), (.6, -3.6), (.6, 3.6), (-.6, 3.6)], z + 1.9, z + 6)); p.data.transform(Matrix.Translation((*c, 0))); ps.append(p)
pronta(junta(ps), "parafusos_caixa", .2)

for o in PECAS:
    o.data.transform(LUGAR)
JUNTAR = {"duto": ["duto_orelha_a", "duto_orelha_b"]}
for alvo, outras in JUNTAR.items():
    a = next(o for o in PECAS if o.name == alvo); bs = [o for o in PECAS if o.name in outras]
    for b in bs:
        PECAS.remove(b)
    junta([a, *bs]); a.name = a.data.name = alvo; print("DUTO abertas", abertas(a))
exportar(SAIDA, REL, ["papel do elemento", "parte de dentro do tubo de ligação", "respiro depois do bico", "altura do duto", "lugar da segunda abraçadeira", "espessura das paredes"])
print("FIM_DUTO", FIM, "MEIO", [[round(float(v), 1) for v in (LUGAR @ Vector(tuple(q)))] for q in EIX[::24]])
