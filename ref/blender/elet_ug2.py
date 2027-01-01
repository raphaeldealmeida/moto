"""P46: alternador, regulador, relé com o fusível, bateria e cargas, a partir das fotos.

Uso: blender -b --python ref/blender/elet_ug2.py -- <pasta de saída> [alternador|caixas|cargas] [depurar]
Referencial (mm): a moto vista do lado esquerdo. X para trás, Y para cima, Z para quem olha (fora). O alternador tem a origem no eixo
do virabrequim, no meio do estator; as outras peças saem centradas na própria origem, e a página as põe no lugar.
Uma bobina, um ímã e um parafuso do estator saem uma vez só (sobre o eixo X): a página e o teste os repetem em volta do eixo.

Fontes: manual da FI, p. 60 (tampa com o estator; rotor de fora), p. 89 (estator na tampa); manual da carburada, p. 9-18 e 16-22 a
16-24 (rotor por dentro e por trás, cubo cônico, chaveta, sensor); catálogo UG2, pranchas 16, 22, 49 e 50; fotos do regulador PD402006
e do relé DH201124; diagrama do circuito de carga (nota de treinamento da FI, p. 131).
Contados: 18 dentes no estator (volta desenrolada da foto da p. 60 da FI; a carburada tem 12), 3 parafusos e 3 furos no estator, 4 amarras claras (lugar aproximado),
6 rebites e 4 furos no fundo do rotor, 12 aletas compridas, 3 curtas e 12 pinos no regulador. Do texto do manual da FI (p. 60): 23
ressaltos iguais e uma falha. Supostos: 12 ímãs, todas as espessuras e o interior.
Escala: estator de 100 mm (eletrica.estator_diametro, anúncio), rotor de 120 mm (suposto), regulador de 90 mm (suposto).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Matrix
from solidos import (caixa, casco, cil, circ, cone, exportar, fundido, limpar, mais, malha, menos, prisma, pronta, solido, tubo)
import lugar_motor

_pronta = pronta
pronta = lambda ob, nome, bisel=0.0: _pronta(ob, nome, bisel, segmentos=1)       # arquivo mais leve
SAIDA = sys.argv[sys.argv.index("--") + 1]
TAU = 2 * math.pi
polar = lambda r, g, c=(0, 0): (c[0] + r * math.cos(math.radians(g)), c[1] + r * math.sin(math.radians(g)))


def torno(perfil, n=120, c=(0, 0)):
    """Volta completa de um perfil [(raio, altura), ...]: fechado (com furo) ou, se começar e acabar no eixo, com tampas inteiras."""
    eixo = perfil[0][0] == 0; P = perfil[1:-1] if eixo else perfil; m = len(P)
    vs = [(c[0] + r * math.cos(TAU * i / n), c[1] + r * math.sin(TAU * i / n), h) for i in range(n) for r, h in P]
    fs = [[i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(n) for j in range(m - 1 if eixo else m)]
    return malha(vs, fs + ([[i * m for i in range(n)][::-1], [i * m + m - 1 for i in range(n)]] if eixo else []))


def liso(P, por=6):
    """Curva suave (Catmull-Rom) pelos pontos."""
    Q = [tuple(2 * a - b for a, b in zip(P[0], P[1]))] + list(P) + [tuple(2 * a - b for a, b in zip(P[-1], P[-2]))]; out = []
    for i in range(1, len(Q) - 2):
        for k in range(por):
            t = k / por; out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(*Q[i - 1:i + 3])))
    return out + [P[-1]]


# ---- Alternador ----
DENTES, R_EST, R_BASE = 18, 50.0, 32.0
Z_NUC = 11.0                                                       # meia altura do pacote de chapas


def contorno_nucleo():
    """Roda de 18 dentes em T: haste de 6,4 mm e sapata de 13 mm, com a ponta em arco."""
    P = []
    for k in range(DENTES):
        a = TAU * k / DENTES; c, s = math.cos(a), math.sin(a)
        x0 = math.sqrt(R_BASE ** 2 - 3.2 ** 2); t = math.asin(6.5 / R_EST)
        L = [(x0, -3.2), (46.6, -3.2), (47.4, -6.5)] + [(R_EST * math.cos(b), R_EST * math.sin(b)) for b in (-t, -t / 2, 0, t / 2, t)] + [(47.4, 6.5), (46.6, 3.2), (x0, 3.2)]
        P += [(x * c - y * s, x * s + y * c) for x, y in L]
        b = a + math.pi / DENTES; P.append((R_BASE * math.cos(b), R_BASE * math.sin(b)))
    return P


def bobina():
    """Fio de cobre em volta de um dente: 11 voltas aparentes; o sulco entre elas é o perfil do próprio sólido."""
    r0, r1, n = 32.9, 46.2, 11; por = 6; nc = 10
    def volta(meio_y, meio_z, raio, x):                            # retângulo de cantos redondos, no plano YZ
        out = []
        for q, (sy, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for i in range(nc // 2 + 1):
                a = math.pi / 2 * (q + i / (nc // 2)); out.append((x, sy * (meio_y - raio) + raio * math.cos(a), sz * (meio_z - raio) + raio * math.sin(a)))
        return out
    A = []
    for i in range(n * por + 1):
        t = i / (n * por); x = r0 + (r1 - r0) * t; g = 1.75 + 1.5 * t                          # a bobina engorda para fora, onde há mais lugar
        o = 0.62 * (1 - abs(math.sin(math.pi * n * t))) if 0 < i < n * por else 0.62
        A.append(volta(3.4 + g - o, Z_NUC + 0.35 + 0.95 * g - o, 1.6 + g * 0.6, x))
    A += [volta(3.4, Z_NUC + 0.35, 0.5, r1), volta(3.4, Z_NUC + 0.35, 0.5, r0)]
    m, k = len(A), len(A[0]); vs = [v for a in A for v in a]
    return malha(vs, [[i * k + j, i * k + (j + 1) % k, ((i + 1) % m) * k + (j + 1) % k, ((i + 1) % m) * k + j] for i in range(m) for j in range(k)])


RC = lambda z: 10.34 - 1.62 * (z + 24) / 22                         # cone da ponta do virabrequim, de z = -24 a -2


def alternador():
    C = contorno_nucleo(); e = lambda k: [(x * k, y * k) for x, y in C]; L = 15; H = 2 * Z_NUC / L; aneis = []
    for i in range(L):                                             # chapas empilhadas: uma linha funda entre uma e outra
        z = -Z_NUC + i * H; aneis += [(e(0.9965), z), (C, z + 0.22), (C, z + H - 0.22)]
    aneis.append((e(0.9965), Z_NUC)); nuc = solido(aneis)
    menos(nuc, cil(19, -20, 20), *[cil(2.7, -20, 20, polar(25.3, 90 + 120 * i)) for i in range(3)], *[cil(1.7, -20, 20, polar(26.5, 30 + 120 * i)) for i in range(3)])
    pronta(nuc, "nucleo_estator")
    pronta(bobina(), "bobina")

    # Saída dos fios, do lado da tampa: capa que passa por cima das bobinas e do aro do rotor, três pontas amarelas e um terminal em cada bobina.
    capa = lambda r, d=0.0: (r * math.cos(math.radians(140 + d)), r * math.sin(math.radians(140 + d)))
    pronta(tubo(liso([(*capa(30), 20.6), (*capa(36), 21), (*capa(52), 21.2), (*capa(68), 21.4), (*capa(80), 21.5)]), 5.2, 28), "capa_estator")
    pontas = [tubo(liso([(*capa(29.7, 5 * q), 20), (*capa(28.4, 7 * q), 19), (*capa(27.2, 11 * q), 16), (*capa(27.6, 17 * q), 13.6), (*capa(29, 20 * q), 13), (*capa(30.3, 20 * q), 13)]), 1.05, 14) for q in (-1, 0, 1)]
    mais(*pontas); pronta(pontas[0], "pontas_estator")
    term = []
    for q in (-1, 0, 1):
        t = mais(cil(1.85, 30.4, 32.7, (0, 13), "x", n=28)); t.data.transform(Matrix.Rotation(math.radians(140 + 20 * q), 4, "Z")); term.append(t)
    mais(*term); pronta(term[0], "terminais_estator", 0.2)
    laco = caixa(35.6, 38.4, -6.35, 6.35, -15.7, 15.1); menos(laco, caixa(30, 45, -5.88, 5.88, -13.85, 13.85)); pronta(laco, "amarra_estator", 0.4)

    copo = torno([(r, z) for r, z in ((55.9, 15), (59.4, 15), (60, 14.4), (60, -17.6), (59.2, -18.5), (57.7, -18.9), (57.7, -26.9), (57.1, -27.5), (52.4, -27.5), (51.6, -26.7), (51.6, -24), (45, -24), (44.6, -23.5), (43.8, -23.5), (43.4, -24), (10.4, -24), (9.3, -9), (15.4, -9), (16.4, -10), (16.4, -16.5), (17.8, -19), (51.5, -19), (52.5, -18), (52.5, -13.2), (55.9, -13.2))], 180)
    for k in range(23):                                            # 23 ressaltos em 24 lugares iguais: falta um
        g = 15 * (k + 1); a = [math.radians(g + d) for d in (-4.1, -2, 0, 2, 4.1)]
        mais(copo, prisma([(57.2 * math.cos(q), 57.2 * math.sin(q)) for q in a] + [(59.3 * math.cos(q), 59.3 * math.sin(q)) for q in a[::-1]], -25.5, -19))
    menos(copo, *[cil(2.7, -40, -10, polar(35, 45 + 90 * i)) for i in range(4)], *[cil(1.8, -40, -10, polar(35, 5 + 180 * i)) for i in range(2)], caixa(-2.15, 2.15, 5, 11.8, -30, 0))
    for i in range(6):                                             # janelas do fundo, na quina, e as marcas em cruz por fora
        a = [math.radians(60 * i + 15 + d) for d in (-7, -3.5, 0, 3.5, 7)]
        menos(copo, prisma([(46.5 * math.cos(q), 46.5 * math.sin(q)) for q in a] + [(51.4 * math.cos(q), 51.4 * math.sin(q)) for q in a[::-1]], -40, -14))
    for i in range(6):
        b = math.radians(60 * i + 35); w = lambda q, r: (r * math.cos(b + q), r * math.sin(b + q))
        for dq, z0, z1 in ((0.095, -7.5, -5.3), (0.04, -10, -2.8)):
            menos(copo, prisma([w(-dq, 58.8), w(dq, 58.8), w(dq, 62), w(-dq, 62)], z0, z1))
    mais(copo, *[p for i in range(6) for p in (cil(3.9, -19.5, -17.7, polar(24, 60 * i + 15)), cone(3.6, -25.2, 4.2, -23.5, polar(24, 60 * i + 15)))])
    pronta(copo, "copo_rotor")
    a = [math.radians(-14.2 + 28.4 * i / 10) for i in range(11)]; arco = lambda r, k=1: [(r * math.cos(q * k), r * math.sin(q * k)) for q in a]
    pronta(prisma(arco(50.8) + arco(55.75)[::-1], -13, 13.4), "ima", 0.4)
    pronta(menos(cone(18, -8.95, 17.2, -7.35), cil(5.4, -12, 0)), "arruela_rotor", 0.2)
    par = mais(cil(4.95, -27, -6), cil(10.2, -7.3, -5.6), cil(8.1, -6, 1.5, n=6)); menos(par, cone(3.2, 0.4, 4.4, 2)); pronta(par, "parafuso_rotor", 0.3)
    ponta = mais(solido([(circ(RC(z) - 0.22), z) for z in (-24.4, -9.2)]), cil(13.8, -66, -24.35), cil(19, -76, -52)); menos(ponta, cil(5.05, -31, 5), caixa(-2.15, 2.15, 6.2, 14, -21.4, -10.4))
    pronta(ponta, "ponta_virabrequim", 0.4)
    meia = prisma([(-20.6, 11.1)] + [(-15.9 - 4.7 * math.cos(q), 10.2 - 3.6 * math.sin(q)) for q in [math.pi * i / 14 for i in range(15)]] + [(-11.2, 11.1)], -1.95, 1.95)   # meia-lua (chaveta woodruff)
    meia.data.transform(Matrix(((0, 0, 1, 0), (0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 0, 1)))); meia.data.flip_normals(); pronta(meia, "chaveta")
    par = mais(cil(2.45, -11.5, 25), cil(4.4, -15.2, -11.06)); menos(par, cil(2.35, -16, -12.8, n=6)); pronta(par, "parafuso_estator", 0.25)      # origem no próprio eixo

    s = mais(prisma(casco([(71, 0, 9), (73, -16.5, 4.7), (73, 16.5, 4.7)]), -19, -14), prisma(casco([(72, -6, 4), (72, 6, 4), (76, -4, 4), (76, 4, 4)]), -26, -15)); fundido(s, 0.4, 4, 6000)    # sensor sobre o eixo X; a página gira
    menos(s, cil(2.7, -30, 0, (73, 16.5)), cil(2.7, -30, 0, (73, -16.5))); mais(s, caixa(59.9, 69.5, -3, 3, -25, -19.5), cil(3.3, 76, 85, (0, -17.6), "x", n=36), cil(2.75, 84, 88, (0, -17.6), "x", n=36)); pronta(s, "sensor")
    pronta(tubo(liso([(88.1, 0, -17.6), (94, 0, -17.6), (101, -4, -16.5), (105, -13, -15), (106, -30, -14)]), 2.2, 20), "cabo_sensor")
    for i, y in enumerate((16.5, -16.5)):
        pronta(mais(cil(2.45, -23, 9, (73, y)), cil(4.8, -20.4, -19.06, (73, y)), cil(4, -23.5, -20, (73, y), n=6)), f"parafuso_sensor_{i + 1}", 0.2)

    t = torno([(0, 37), (30, 37), (62, 34), (76, 27), (82.6, 16), (84, 4), (84, -46), (92, -46), (92, -50), (81, -50), (81, 3), (79.6, 14), (74, 24), (61, 30.6), (23.4, 31.2), (23.4, 11.1), (19.2, 11.1), (19.2, 33.5), (0, 33.5)])
    mais(t, *[cil(4.6, 11.1, 32, polar(25.3, 90 + 120 * i), n=36) for i in range(3)]); menos(t, *[cil(2.55, 0, 29, polar(25.3, 90 + 120 * i)) for i in range(3)])
    for y in (16.5, -16.5):                                        # colunas onde o sensor é parafusado
        q = menos(cil(4.4, -13.9, 27, (73, y), n=36), cil(2.6, -15, 12, (73, y))); q.data.transform(Matrix.Rotation(math.radians(172), 4, "Z")); mais(t, q)
    fenda = caixa(58, 96, -17, 17, 14, 28.5); fenda.data.transform(Matrix.Rotation(math.radians(140), 4, "Z")); passa = caixa(76, 98, -4.4, 4.4, -52, -12.5); passa.data.transform(Matrix.Rotation(math.radians(172), 4, "Z")); menos(t, fenda, passa)     # passagem dos fios do estator e do cabo do sensor
    # Recorte do câmbio (P116): a tampa de verdade não é redonda. Com o motor no lugar, a ponta do eixo de entrada do câmbio, a 2ª da saída e a tela do óleo entram nela por trás e por baixo; cada uma ganha um
    # rebaixo na junta ou um alojamento com parede. Lugares das peças do 3D, em relação ao virabrequim (X para trás, Y para cima); as folgas de 2 mm são supostas. Com os eixos no lugar da P121, o tambor ficou fora da tampa.
    ENT, SAI = [(lugar_motor.K[0] - q[0], q[1] - lugar_motor.K[1]) for q in (lugar_motor.ENTRADA, lugar_motor.PINHAO)]
    for c, r, z1 in ((ENT, 11.5, -26), ((4.8, -100.6), 19, -3)):
        q = menos(cil(r + 2.6, -50, z1 + 2.6, c, n=64), torno([(83.9, -60), (160, -60), (160, 20), (83.9, 20)])); mais(t, q); menos(t, cil(r, -60, z1, c, n=64))
    menos(t, cil(19, -60, -42.5, ENT, n=72), cil(38.8, -60, -44.5, SAI, n=96))
    pronta(t, "tampa_magneto")
    car = torno([(20, -51), (92, -51), (92, -64), (88, -68), (30, -68), (20, -68)]); pronta(car, "carcaca")
    exportar(f"{SAIDA}/elet-alternador.glb", os.path.expanduser("~/tmp/el-alternador.json"), ["12 ímãs", "espessuras", "tampa e carcaça simples"])


# ---- Regulador, relé e bateria ----
def regulador():
    px = lambda x, y: ((x - 408) / 6.5, (592 - y) / 6.5)           # foto do PD402006: 585 px de alto = 90 mm
    b = mais(caixa(-27, 27, -44, 44, 0, 8), prisma(casco([(33.5, 1, 6.5), (-33.5, 1, 6.5)]), 0, 9)); mais(b, caixa(-38.8, 38.8, -7.4, 9, 0, 9)); fundido(b, 0.6, 5, 9000)
    menos(b, caixa(-60, 60, -60, 60, -5, 0.02), *[prisma(casco([(s * 30.6, 1.1, 2.7), (s * 33.6, 1.1, 2.7)]), -5, 20) for s in (1, -1)])
    for y, w in ((300, 200), (335, 235), (378, 265), (412, 268), (455, 270), (492, 272), (655, 278), (697, 280), (742, 283), (787, 285), (830, 255), (880, 220)):
        h, y0 = w / 6.5, (592 - y) / 6.5
        mais(b, solido([([(-h, y0 - t), (h, y0 - t), (h, y0 + t), (-h, y0 + t)], z) for t, z in ((1.0, 4), (0.45, 23))]))
    for y in (542, 578, 616):
        y0 = (592 - y) / 6.5; mais(b, solido([([(-w, y0 - t), (w, y0 - t), (w, y0 + t), (-w, y0 + t)], z) for w, t, z in ((21, 1.1, 6), (20, 0.55, 17))]))
    for p in ((263, 335), (545, 335), (405, 378), (213, 455), (597, 455), (407, 492), (408, 655), (207, 697), (610, 697), (410, 787), (257, 830), (565, 830)):
        x, y = px(*p); mais(b, cone(2.7, 5, 2.35, 23.35, (x, y), n=28))
    pronta(b, "regulador", 0.25)
    pronta(mais(caixa(-20, 20, 46.6, 48.2, 1.2, 7), *[tubo([(x, 47, 4), (x, 52, 4), (x, 62, 4)], 2.6, 14) for x in (-14, -7, 0, 9, 16)]), "chicote_regulador")   # cinco fios encapados


def rele():
    c = mais(prisma(casco([(-4, 0, 21), (10, -6, 15)]), -7, 7), prisma(casco([(16, -10, 8), (16, 8, 8)]), -7, 7)); fundido(c, 0.55, 5, 8000)
    menos(c, cil(3.1, -10, 10, (-9, 8.5)), cil(3.1, -10, 10, (-9, -8.5)), caixa(5.9, 20.1, -15.1, 15.1, 5, 12)); pronta(c, "corpo_rele")
    pronta(torno([(0, -40), (15, -40), (16.5, -38.5), (16.5, -9), (18.3, -9), (18.3, -7.3), (0, -7.3)], 72, (-4, 0)), "lata_rele")
    for i, y in enumerate((8.5, -8.5)):
        pronta(cil(2.95, -6.9, 17.6, (-9, y)), f"borne_rele_{i + 1}", 0.4)
        pronta(menos(mais(cil(7.2, 7.05, 8.3, (-9, y)), cone(6.6, 8.2, 5.8, 9.6, (-9, y)), cil(6, 9.4, 15, (-9, y), n=6)), cil(3.05, 5, 20, (-9, y))), f"porca_rele_{i + 1}", 0.3)
    porta = mais(caixa(6, 20, -15, 15, 5.05, 19), caixa(6, 20, 12, 17, 13, 19)); menos(porta, caixa(7.2, 18.8, -13.8, 13.8, 6.2, 17.8), caixa(9, 17, -20, -10, 8.5, 13), caixa(9, 17, 10, 20, 7.5, 12))
    pronta(porta, "porta_fusivel", 0.5)                                                                      # tampa branca, oca, com o fusível dentro
    f = caixa(12, 18.6, -9.5, 9.5, 8, 13); menos(f, caixa(13.2, 17.4, -7.5, 7.5, 12, 14)); pronta(f, "fusivel", 0.4)
    pronta(tubo([(13.9, 5.2, 12.75), (15.6, 5.2, 12.75), (16.6, 3, 12.75), (15.8, 0, 12.75), (14.6, -2.2, 12.75), (15.6, -5.2, 12.75), (13.9, -5.2, 12.75)], 0.6, 10), "filamento_fusivel")
    for i, y in enumerate((5.2, -5.2)):
        pronta(caixa(7.6, 11.95, y - 2.6, y + 2.6, 9.9, 11.1), f"lamina_fusivel_{i + 1}", 0.2)

    # Saída lateral, chicote curto e conector branco, dobrados para trás para caberem na cena.
    pronta(tubo(liso([(17, -22.6, -4), (17.8, -25, -7.5), (21, -29, -12), (27, -33, -12), (33, -31.5, -9), (34.5, -27.6, -8), (34.5, -25.1, -8)]), 2.7, 20), "chicote_rele")
    k = mais(caixa(28, 41, -24.8, -12, -14, -2), caixa(27, 42, -12.5, -3, -15, -1)); menos(k, *[caixa(x - 2, x + 2, -9, 0, z - 2, z + 2) for x in (31.5, 37.5) for z in (-11, -5)]); pronta(k, "conector_rele", 0.5)


def bateria():
    pronta(caixa(-75, 75, -49, 24, -43.5, 43.5), "caixa_bateria_12v", 2.2)
    dz = lambda P, h0, h1: prisma([(z, x) for x, z in P], h0, h1, "y")                              # contorno (x, z) subindo em Y
    t = mais(caixa(-76, 76, 24.1, 31, -44.5, 44.5), dz([(-73, -42), (73, -42), (73, 16), (51, 16), (51, 41), (45, 41), (45, 16), (-45, 16), (-45, 41), (-51, 41), (-51, 16), (-73, 16)], 30, 45))
    menos(t, *[dz(casco([(-55, z, 2.5), (55, z, 2.5)]), 44, 50) for z in (-28, 2)]); pronta(t, "tampa_bateria", 0.8)
    for s, n in ((-1, "borne_mais"), (1, "borne_menos")):
        b = caixa(s * 62.5 - 7, s * 62.5 + 7, 31.1, 44, 23, 37); menos(b, cil(3, 28, 50, (30, s * 62.5), "y"), cil(3, 28, 50, (s * 62.5, 37.6)));  pronta(b, n, 0.8)


def caixas():
    regulador(); rele(); bateria()
    exportar(f"{SAIDA}/elet-caixas.glb", os.path.expanduser("~/tmp/el-caixas.json"), ["profundidade do regulador", "medidas do relé"])


def cargas():
    b = torno([(0, -40), (10, -40), (12, -38), (12, -30), (20, -26), (33, -12), (39, 0), (40, 6), (40, 9), (37.4, 9), (37.4, 2), (31, -9.5), (18, -23), (0, -26)]); pronta(b, "farol_corpo")
    v = torno([(0, 13), (15, 12.6), (29, 11), (37.2, 8.6), (37.2, 6.4), (29, 8.6), (15, 10.2), (0, 10.6)]); pronta(v, "farol_lente")
    pronta(torno([(0, 2), (3.5, 0.6), (5, -3), (5, -12), (4, -18), (4, -22.6), (0, -22.6)], 48), "farol_lampada")
    aro = torno([(35.6, -9), (38, -9), (38, 9), (35.6, 9)]); mais(aro, *[prisma([(x * math.cos(q) - y * math.sin(q), x * math.sin(q) + y * math.cos(q)) for x, y in ((0, -1.6), (36.5, -1.6), (36.5, 1.6), (0, 1.6))], -9, -6.6) for q in [TAU * i / 4 + 0.785 for i in range(4)]], cil(12, -22, -6)); pronta(aro, "ventoinha_aro", 0.3)
    vs, fs = [], []; h = cil(10.5, -5, 6)
    for k in range(7):
        q0 = TAU * k / 7; sec = []
        for r, w, inc in ((8.5, 0.62, 5.0), (18, 0.50, 4.4), (27, 0.42, 3.6), (34.4, 0.38, 3.0)):
            sec.append([(r * math.cos(q0 + u * w), r * math.sin(q0 + u * w), s * inc * 1.0 + e) for u, s, e in ((-1, -1, 0.7), (0, 0, 1.3), (1, 1, 0.7), (1, 1, -0.7), (0, 0, -0.1), (-1, -1, -0.7))])
        n = 6; p = [v for s in sec for v in s]; f = [list(range(n)), list(range(len(p) - n, len(p)))] + [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(3) for i in range(n)]
        mais(h, malha(p, f))
    pronta(h, "ventoinha_helice")
    c = caixa(-30, 30, -20, 20, -9, 5); mais(c, caixa(-30, -14, -24, -18, -6, 2)); mais(c, *[caixa(-24 + 8 * i, -21 + 8 * i, -15, 15, 4, 8) for i in range(7)]); pronta(c, "central", 1.0)
    pronta(cil(9, -34, 34, eixo="y", n=48), "quadro")
    pronta(cil(7, -32, 32, eixo="x", n=48), "quadro_cargas")
    for i, x in enumerate((-22, 0, 24)):
        pronta(mais(cil(2.2, 7.1, 12.5, (x, 0)), cil(4.2, 9.4, 12, (x, 0), n=6)), f"parafuso_terra_{i + 3}", 0.2)
    pronta(mais(cil(2.6, 9.1, 15, (0, 12)), cil(4.8, 11.6, 14.6, (0, 12), n=6)), "parafuso_terra_1", 0.2); pronta(mais(cil(2.6, 9.1, 15, (0, -14)), cil(4.8, 11.6, 14.6, (0, -14), n=6)), "parafuso_terra_2", 0.2)
    exportar(f"{SAIDA}/elet-cargas.glb", os.path.expanduser("~/tmp/el-cargas.json"), ["cargas em forma simples, fora de escala"])


for f in (alternador, caixas, cargas):
    if len(sys.argv) > sys.argv.index("--") + 2 and sys.argv[sys.argv.index("--") + 2] not in ("depurar", f.__name__):
        continue
    limpar(); f()
