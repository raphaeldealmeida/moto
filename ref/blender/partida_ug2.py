"""P54: a partida elétrica (motor de partida, redução com limitador de torque, embreagem de partida e rotor), a partir das fotos.

Uso: blender -b --python ref/blender/partida_ug2.py -- <pasta de saída> [depurar]
Referencial (mm): o do alternador (ref/blender/elet_ug2.py). Origem no eixo do virabrequim, no meio do estator; X para trás,
Y para cima, Z para fora (lado esquerdo da moto). Cada peça que gira sai centrada no próprio eixo (x = y = 0), e a página a põe
no lugar; os dentes têm o dente 0 sobre o eixo X.

Fontes: manual de serviço (p. 9-2, vista explodida; p. 9-18, fotos da embreagem de partida e do rotor; p. 16-23, engrenagem com
limitador de torque no lugar; p. 16-39, "o motor de partida não se desmonta"); catálogo UG2, prancha 21; catálogo da carburada,
prancha 23; nota de treinamento da FI (p. 86: as duas engrenagens intermediárias); foto do motor JL351600 (anúncio Rota Peças);
imagem do conjunto JG351019 (anúncio 99rpm).
Supostos: todos os dentes (10, 45/13, 20/14, 60; os da engrenagem grande do limitador e da embreagem contados por alto), módulos,
distâncias, espessuras, número de travas (14) e o interior do limitador (anel de atrito).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lugar_motor  # noqa: E402
from mathutils import Matrix
from solidos import (caixa, casco, cil, cone, exportar, limpar, mais, malha, menos, prisma, pronta)

_pronta = pronta
pronta = lambda ob, nome, bisel=0.0: _pronta(ob, nome, bisel, segmentos=1)
SAIDA = sys.argv[sys.argv.index("--") + 1]
TAU = 2 * math.pi
polar = lambda r, g, c=(0, 0): (c[0] + r * math.cos(math.radians(g)), c[1] + r * math.sin(math.radians(g)))


def torno(perfil, n=120, c=(0, 0)):
    """Volta completa de um perfil [(raio, altura), ...] (o mesmo de elet_ug2.py)."""
    eixo = perfil[0][0] == 0; P = perfil[1:-1] if eixo else perfil; m = len(P)
    vs = [(c[0] + r * math.cos(TAU * i / n), c[1] + r * math.sin(TAU * i / n), h) for i in range(n) for r, h in P]
    fs = [[i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(n) for j in range(m - 1 if eixo else m)]
    return malha(vs, fs + ([[i * m for i in range(n)][::-1], [i * m + m - 1 for i in range(n)]] if eixo else []))


def dentes(z, m):
    """Contorno de engrenagem de `z` dentes e módulo `m`, com folga entre os dentes."""
    rp = m * z / 2; ra = rp + 0.8 * m; rf = rp - 1.1 * m; t = TAU / z; P = []
    for k in range(z):
        for a, r in ((-0.31, rf), (-0.21, rp), (-0.11, ra), (0.0, ra), (0.11, ra), (0.21, rp), (0.31, rf), (0.5, rf)):
            P.append((r * math.cos((k + a) * t), r * math.sin((k + a) * t)))
    return P


roda = lambda z, m, z0, z1: prisma(dentes(z, m), z0, z1)


# ---- Motor de partida (só por fora) ----
def motor():
    corpo = torno([(0, -128), (22, -128), (23, -127), (23, -72), (0, -72)], 96)
    pronta(corpo, "motor_corpo")
    # tampa dianteira lisa e de canto redondo (foto), depois o nariz cromado fino com o anel de vedação
    ombro = [(23, -72)] + [(16 + 7 * math.cos(math.radians(a)), -69 + 7 * math.sin(math.radians(a))) for a in range(0, 91, 10)]
    t = torno([(0, -72)] + ombro + [(0, -62)], 96)
    mais(t, torno([(0, -63), (10.5, -63), (10.5, -59.2), (9.0, -59.2), (9.0, -57.2), (10.5, -57.2), (10.5, -55.2), (9.6, -54.5), (0, -54.5)], 96))
    menos(t, cil(4.0, -57, -40))
    pronta(t, "motor_tampa_frente", 0.4)
    pronta(torno([(9.2, -59.0), (11.0, -59.0), (11.5, -58.2), (11.0, -57.4), (9.2, -57.4)], 72), "motor_anel")
    tras = torno([(0, -136), (17, -136), (20.5, -135), (22.8, -133), (23.6, -131), (23.6, -128.05), (23, -128), (0, -128)], 96)
    for g in (15, 195):                                                  # duas orelhas de fixação grandes, na ponta de trás
        o = prisma(casco([(*polar(19, g), 10), (*polar(31.5, g), 8.5)]), -135, -126)
        mais(o, cil(6.6, -137, -122, polar(31.5, g)))                    # olhal com bucha saliente
        menos(o, cil(3.6, -140, -115, polar(31.5, g))); menos(o, cil(21, -145, -110)); menos(o, cil(23.05, -128.05, -100, n=96)); mais(tras, o)
    pronta(tras, "motor_tampa_tras", 0.8)
    b = mais(cil(5.5, 23.9, 30, (0, -131), "x", n=36), cil(3.0, 29, 39, (0, -131), "x", n=36), cil(5.0, 32, 35, (0, -131), "x", n=6))
    b.data.transform(Matrix.Rotation(math.radians(105), 4, "Z")); pronta(b, "motor_borne", 0.25)
    eixo = mais(cil(3.7, -55.0, -44.0, n=36), roda(10, 1.0, -46, -28)); menos(eixo, cil(1.2, -30, -20))
    pronta(eixo, "pinhao_motor")


# ---- Engrenagem com limitador de torque (interior suposto) ----
def limitador():
    r = roda(45, 1.0, -45, -40); menos(r, cil(14.1, -55, -25, n=96)); menos(r, torno([(16.5, -40.8), (20.2, -40.8), (20.2, -35), (16.5, -35)], 96))
    pronta(r, "lim_roda", 0.3)
    mola = torno([(11.1, -44.9), (14.0, -44.9), (14.0, -41.0), (11.1, -41.0)], 96)
    menos(mola, caixa(8, 18, -1.1, 1.1, -50, -35))                      # anel aberto: aperta o cubo contra a roda
    pronta(mola, "lim_mola", 0.3)
    c = mais(cil(10.95, -46.2, -40.1, n=72), roda(13, 2.5, -54, -46.2), cil(6.5, -56.5, -53.8, n=48))
    menos(c, cil(4.15, -65, -20, n=48), *[cil(2.5, -49, -35, polar(11.2, 91.7 + 120 * i), n=22) for i in range(3)])
    pronta(c, "lim_cubo")
    t = torno([(4.2, -39.9), (15.6, -39.9), (15.6, -38.6), (4.2, -38.6)], 96)
    mais(t, torno([(4.2, -39.0), (7.6, -39.0), (7.6, -37.4), (4.2, -37.4)], 96))
    menos(t, *[cil(2.5, -45, -35, polar(11.2, 91.7 + 120 * i), n=22) for i in range(3)], caixa(-1.0, 1.0, -7.0, -3, -45, -35))
    pronta(t, "lim_tampa", 0.25)
    pronta(caixa(16.7, 20.0, -1.1, 1.1, -40.75, -39.2), "marca_roda", 0.2)        # riscos de tinta que mostram o escorregão
    pronta(caixa(9.0, 14.8, -1.1, 1.1, -38.55, -37.6), "marca_cubo", 0.2)


# ---- Engrenagem intermediária (contra-eixo 1): pinhão na frente, com cubo longo em degraus; roda maior atrás (foto p. 86) ----
def intermediaria():
    c = mais(roda(20, 2.5, -53.8, -47), cil(10, -47.2, -45.4, n=48), roda(14, 2.0, -45.6, -38.5),
             cil(9.0, -38.7, -33, n=48), cil(7.2, -33.2, -28.5, n=48), cil(6.2, -28.7, -26.0, n=48))
    menos(c, cil(5.15, -70, -10, n=48))
    pronta(c, "intermediaria", 0.3)


# ---- Engrenagem da embreagem de partida e rolamento ----
def engrenagem():
    g = roda(60, 2.0, -46, -39.5)
    menos(g, torno([(27, -41.5), (53, -41.5), (53, -30), (27, -30)], 144))        # alma rebaixada entre o cubo e o aro
    menos(g, *[cil(7.5, -50, -30, polar(40.5, 30 + 60 * i), n=36) for i in range(6)])
    mais(g, torno([(14, -42), (21, -42), (21, -25.9), (20.5, -25.4), (14, -25.4)], 144))     # cubo grosso: é a pista de dentro da embreagem
    menos(g, torno([(0, -60), (15.4, -60), (15.4, -10), (0, -10)], 96), cil(1.1, -50, -10, (0, 18.2), n=16))
    pronta(g, "engrenagem_embreagem")
    r = None
    for i in range(18):
        q = cil(1.0, -44, -26.2, polar(14.27, 20 * i), n=12)
        r = q if r is None else mais(r, q)
    for z0 in (-44.9, -26.6):
        mais(r, torno([(13.5, z0), (15.2, z0), (15.2, z0 + 1.0), (13.5, z0 + 1.0)], 96))
    pronta(r, "agulhas")


# ---- Embreagem de partida: corpo (pista de fora), gaiola e travas ----
R_DENTRO, R_FORA, R_MEIO, C_TRAVA, RHO = 21.0, 31.0, 26.0, 3.1, 1.9


def embreagem():
    b = torno([(31, -39), (39, -39), (40, -38), (40, -31.5), (41, -31), (49.2, -31), (50, -30.2), (50, -24.15), (31, -24.15)], 144)   # aba na frente, ressalto atrás
    menos(b, *[cil(2.6, -50, -15, polar(35.6, 45 + 90 * i), n=24) for i in range(4)])
    menos(b, cil(1.6, -50, -15, (0, 37.2), n=16))
    pronta(b, "corpo_embreagem", 0.5)
    g = None
    for z0 in (-36.8, -26.7):
        a = torno([(23.4, z0), (28.6, z0), (28.6, z0 + 1.6), (23.4, z0 + 1.6)], 112)
        g = a if g is None else mais(g, a)
    for i in range(14):                                                  # pilares entre uma trava e a outra
        q = cil(0.6, -36.0, -25.8, polar(27.7, 360 / 14 * i + 360 / 28 + 0.37), n=10); mais(g, q)
    for i in range(10):                                                  # blocos largos por fora, com um recorte no meio
        ang = [math.radians(36 * i + 7 + d) for d in (-13, -8, -3, 3, 8, 13)]
        arco = lambda r, A: [(r * math.cos(q), r * math.sin(q)) for q in A]
        for z0, z1 in ((-38.8, -35.3), (-26.6, -24.3)):
            q = prisma(arco(27.9, ang) + arco(30.8, ang)[::-1], z0, z1)
            menos(q, cil(1.5, -42, -20, polar(31.0, 36 * i + 7), n=14)); mais(g, q)
    pronta(g, "gaiola")
    cont = [(R_MEIO + C_TRAVA + RHO * math.cos(a), RHO * math.sin(a)) for a in [math.radians(-90 + 15 * i) for i in range(13)]]
    cont += [(R_MEIO - C_TRAVA + RHO * math.cos(a), RHO * math.sin(a)) for a in [math.radians(90 + 15 * i) for i in range(13)]]
    pronta(prisma(cont, -35, -26.9), "trava", 0.3)                       # deitada no eixo X; a página inclina e repete 14 vezes
    ar = cil(5.8, -18.95, -18.1, n=32)
    menos(ar, cil(2.6, -25, -10, n=24), *[cil(0.8, -20, -17, polar(5.8, 30 * i), n=10) for i in range(12)])
    pronta(ar, "arruela_dentada", 0.1)
    par = mais(cil(2.45, -39.0, -18.0, n=24), cil(4.6, -18.1, -12.4, n=24))
    menos(par, cil(2.6, -15.8, -8, n=6))
    pronta(par, "parafuso_embreagem", 0.2)


# ---- Rotor do magneto (a forma da P46) e ponta do virabrequim ----
RC = lambda z: 10.34 - 1.62 * (z + 24) / 22


def rotor():
    copo = torno([(r, z) for r, z in ((55.9, 15), (59.4, 15), (60, 14.4), (60, -17.6), (59.2, -18.5), (57.7, -18.9), (57.7, -26.9), (57.1, -27.5), (52.4, -27.5), (51.6, -26.7), (51.6, -24), (45, -24), (44.6, -23.5), (43.8, -23.5), (43.4, -24), (10.4, -24), (9.3, -9), (15.4, -9), (16.4, -10), (16.4, -16.5), (17.8, -19), (51.5, -19), (52.5, -18), (52.5, -13.2), (55.9, -13.2))], 180)
    for k in range(23):
        g = 15 * (k + 1); a = [math.radians(g + d) for d in (-4.1, -2, 0, 2, 4.1)]
        mais(copo, prisma([(57.2 * math.cos(q), 57.2 * math.sin(q)) for q in a] + [(59.3 * math.cos(q), 59.3 * math.sin(q)) for q in a[::-1]], -25.5, -19))
    menos(copo, *[cil(2.7, -40, -10, polar(35.6, 45 + 90 * i)) for i in range(4)], *[cil(1.8, -40, -10, polar(35, 5 + 180 * i)) for i in range(2)], caixa(-2.15, 2.15, 5, 11.8, -30, 0))
    mais(copo, *[p for i in range(6) for p in (cil(3.9, -19.5, -17.7, polar(24, 60 * i + 15)), cone(3.6, -25.2, 4.2, -23.5, polar(24, 60 * i + 15)))])
    pronta(copo, "rotor")
    a = [math.radians(-14.4 + 28.8 * i / 10) for i in range(11)]; arco = lambda r: [(r * math.cos(q), r * math.sin(q)) for q in a]
    ims = None
    for i in range(12):
        m = prisma(arco(50.8) + arco(55.75)[::-1], -13, 13.4); m.data.transform(Matrix.Rotation(math.radians(30 * i + 15), 4, "Z"))
        ims = m if ims is None else mais(ims, m)
    pronta(ims, "imas", 0.3)
    pronta(menos(cone(18, -8.95, 17.2, -7.35), cil(5.4, -12, 0)), "arruela_rotor", 0.2)
    par = mais(cil(4.95, -27, -6), cil(10.2, -7.3, -5.6), cil(8.1, -6, 1.5, n=6)); menos(par, cone(3.2, 0.4, 4.4, 2)); pronta(par, "parafuso_rotor", 0.3)
    p = torno([(0, -76), (19, -76), (19, -52), (13.2, -52), (13.2, -28.6), (10.0, -28.6), (10.0, -24.4), (RC(-24.4) - 0.22, -24.4), (RC(-9.2) - 0.22, -9.2), (5.05, -9.2), (5.05, -31), (0, -31)], 96)
    menos(p, caixa(-2.15, 2.15, 6.2, 14, -21.4, -10.4))
    pronta(p, "virabrequim", 0.4)


# ---- Carcaça: só uma placa de fundo com borda, e os eixos das intermediárias ----
# P116: o trem gira com o cilindro em volta do virabrequim; as direções 65, 40 e 110 foram escritas com ele a 20,05° (a mesma conta de lab/src/pecas/partida-viva.ts)
RECUA = 20.05 - math.degrees(lugar_motor.PHI)
C1 = polar(74, 65 - RECUA); LIM = polar(41.25, 40 - RECUA, C1); MOT = polar(27.5, 110 - RECUA, LIM)


def carcaca():
    fora = casco([(0, 0, 73), (C1[0], C1[1], 27), (LIM[0], LIM[1], 31), (MOT[0], MOT[1], 33)])
    dentro = casco([(0, 0, 69), (C1[0], C1[1], 23), (LIM[0], LIM[1], 27), (MOT[0], MOT[1], 29)])
    p = prisma(fora, -64, -58); b = menos(prisma(fora, -58.4, -50), prisma(dentro, -65, -45)); mais(p, b)
    menos(p, cil(19.6, -80, -30), cil(24, -80, -30, MOT))
    pronta(p, "carcaca")
    pronta(cil(4.95, -57.9, -23, n=36), "eixo_intermediaria", 0.4)         # no eixo de cada engrenagem (x = y = 0)
    pronta(cil(3.95, -57.9, -35.5, n=36), "eixo_limitador", 0.4)


for nome, f in (("motor", [motor]), ("trem", [limitador, intermediaria, engrenagem, embreagem]), ("rotor", [rotor, carcaca])):
    limpar(); [x() for x in f]
    exportar(f"{SAIDA}/partida-{nome}.glb", os.path.expanduser(f"~/tmp/mp-{nome}.json"), ["dentes, medidas e interior do limitador supostos"])
