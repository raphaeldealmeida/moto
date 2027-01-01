"""P41: bomba de óleo, válvula de alívio, engrenagens, filtro de papel e tela, a partir das fotos.

Uso: blender -b --python ref/blender/oleo_ug2.py -- <pasta de saída> [depurar]
Referencial único (mm): origem no eixo da bomba, na face que encosta no motor; X para a frente da moto, Y para cima, Z para o lado
direito (para fora). As engrenagens e os dois rotores saem centrados no próprio eixo: a página os põe no lugar e gira.

Fontes: manual de serviço p. 7-10 a 7-12 (fotos GG09B564 a GG09B571), p. 7-4 (fluxo do óleo), prancha 14 e desenho 99rpm da bomba,
prancha 12 (tela e tampa), prancha 11 (filtro e tampa), desenho cotado do HF155 (41 x 69 mm).
Escala da bomba: rotor externo de 32 mm (oleo.bomba_rotor_diametro, suposto). As proporções foram lidas nas fotos em raios do rotor
(R = 16 mm), da face do lado do motor; aqui a vista é espelhada e girada de 118 graus, como a bomba aparece montada (GG09B567).
Engrenagem: 35 dentes (soma das ondas do contorno na foto GG09B571: 35, incerteza de 1) e 8 furos (contados).
Rotores: 4 pontas no de dentro e 5 vãos no de fora (contados na GG09B564 e na GG09B570).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Matrix
from solidos import (PECAS, caixa, casco, cil, circ, comum, cone, copia, esfera, exportar, fundido, ligar, limpar, mais, malha, menos, prisma, pronta, solido, tubo)

_pronta = pronta
pronta = lambda ob, nome, bisel=0.0: _pronta(ob, nome, bisel, segmentos=1)       # arquivo mais leve
SAIDA = sys.argv[sys.argv.index("--") + 1]
G90 = math.pi / 2
# ---- Rotores: perfil trocoidal calculado (mesma conta de lab/src/pecas/oleo-viva.ts) ----
R, N, EXC, RC, RHO = 16.0, 4, 2.1, 17.5, 8.7                       # raio do rotor externo, pontas, excentricidade, centro e raio dos arcos
FOLGA = 0.04                                                      # o de dentro sai mais fino, para girar sem encostar


def interno(folga=0.0, n=240):
    r = RHO + folga; P = []
    for i in range(n):
        t = 2 * math.pi * i / n; psi = -math.atan2(math.sin(N * t), RC / (EXC * (N + 1)) - math.cos(N * t))
        P.append((RC * math.cos(t) - r * math.cos(t + psi) - EXC * math.cos((N + 1) * t), RC * math.sin(t) - r * math.sin(t + psi) - EXC * math.sin((N + 1) * t)))
    return P


RAIZ = max(math.hypot(*p) for p in interno()) + EXC + 0.1
BETA = math.acos((RAIZ ** 2 - RC ** 2 - RHO ** 2) / (2 * RC * RHO))


def vao_externo():
    P = []
    for k in range(N + 1):
        b = 2 * math.pi * k / (N + 1); cx, cy = RC * math.cos(b), RC * math.sin(b)
        for i in range(41):
            a = b + 2 * math.pi - BETA + (2 * BETA - 2 * math.pi) * i / 40; P.append((cx + RHO * math.cos(a), cy + RHO * math.sin(a)))
        a0 = math.atan2(P[-1][1], P[-1][0]); a1 = a0 + 2 * ((b + math.pi / (N + 1) - a0 + math.pi) % (2 * math.pi) - math.pi)
        for i in range(1, 8):
            a = a0 + (a1 - a0) * i / 8; P.append((RAIZ * math.cos(a), RAIZ * math.sin(a)))
    return P


# ---- Engrenagens de evolvente, todas do mesmo módulo (o da primária: 85 mm entre eixos, 22 e 72 dentes) ----
MOD = 2 * 85 / (22 + 72)


def dentes(z, folga=0.12, n=7):
    """Contorno com um dente centrado em +X. `folga` afina o dente (mm no diâmetro primitivo)."""
    rp = MOD * z / 2; al = math.radians(20); rb = rp * math.cos(al); ra, rf = rp + 0.95 * MOD, rp - 1.2 * MOD
    inv = lambda r: math.tan(math.acos(min(1, rb / r))) - math.acos(min(1, rb / r))
    meia = math.pi / (2 * z) - folga / (2 * rp) + inv(rp); r0 = max(rb, rf + 0.25); P = []
    flanco = [r0 + (ra - r0) * i / n for i in range(n + 1)]
    for k in range(z):
        c = 2 * math.pi * k / z
        P.append((rf, c - meia + inv(r0) - 0.35 * MOD / rp * 0.5))
        P += [(r, c - meia + inv(r)) for r in flanco] + [(r, c + meia - inv(r)) for r in flanco[::-1]]
        P.append((rf, c + meia - inv(r0) + 0.35 * MOD / rp * 0.5))
    return [(r * math.cos(a), r * math.sin(a)) for r, a in P]


def faixa(pts, r, h0, h1):
    """Rasgo de largura constante que passa pelos pontos."""
    s = [prisma(casco([(*a, r), (*b, r)], 40), h0, h1) for a, b in zip(pts, pts[1:])]
    return mais(*s) if len(s) > 1 else s[0]


def polar(r, graus, c=(0, 0)):
    return (c[0] + r * math.cos(math.radians(graus)), c[1] + r * math.sin(math.radians(graus)))


def suave(pts, n=10):
    """Curva que passa pelos pontos (Catmull-Rom), para os caminhos do óleo."""
    P = [pts[0], *pts, pts[-1]]; out = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        for i in range(n):
            t = i / n; out.append(tuple(0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3) for p, q, r, s in zip(a, b, c, d)))
    return out + [pts[-1]]


# ---- Medidas da bomba montada ----
C = (0, EXC)                                                      # centro do rotor de fora e do alojamento
ORELHAS = [polar(29.8, 208), polar(28.6, 318), polar(27.5, 26)]   # três furos de fixação
YV, ZV, X_PISTAO, L_PISTAO = 27.4, 8.2, 7.5, 18.0                  # válvula: eixo, frente do pistão fechado, comprimento
SUCCAO = [(0.3, 27.4), (-4.5, 20.5), (-9.2, 12.5), (-10.3, 4), (-8.3, -4.5)]
RECALQUE = [(10.4, 27.4), (13, 20), (11, 11), (10, 2), (6.5, -6)]
triangulo = lambda k, h0, h1: prisma(casco([(9.2, 25.4, k), (9.2, 29.4, k), (12.3, 27.4, k)], 24), h0, h1)
oval = lambda k, h0, h1: prisma(casco([(-1.2, YV, k), (1.8, YV, k)], 32), h0, h1)


def bomba():
    corpo = cil(19.1, 0, 17, C)
    for o in ORELHAS:
        mais(corpo, prisma(casco([(*o, 7.2), (o[0] * 0.35, o[1] * 0.35 + 1.5, 13)]), 0, 9.5), cil(7.2, 0, 13.5, o))
    mais(corpo, prisma(casco([(13, 28.5, 5.5), (-6, 28.5, 5.5), (-12, 13, 5), (15, 13, 5)]), 0, 12), cil(8.1, -31, 13, (YV, ZV), "x"), cil(8.6, 16, 22.4))
    mais(corpo, prisma(casco([(16, 27.4, 2.6), (8, 27.4, 7.4)]), 0, 15.6))
    fundido(corpo, 0.45, 5, 20000)
    menos(corpo, caixa(-60, 60, -60, 60, -5, 0.02), cil(16.08, -1, 13.08, C), cil(5.62, 5, 30), caixa(-60, 60, -60, 60, 22.4, 30))
    for a in (45, 135, 225, 315):                                 # os quatro rasgos do lado da engrenagem (GG09B567)
        menos(corpo, prisma(casco([(*polar(9.6, a), 2.7), (*polar(14.4, a), 2.7)], 32), 13.95, 20))
    menos(corpo, cil(5.62, -27.5, X_PISTAO, (YV, ZV), "x"), cil(4.6, X_PISTAO - 1, 13.6, (YV, ZV), "x"), cil(4.6, -35, -26, (YV, ZV), "x"))
    menos(corpo, caixa(-27.42, -25.88, 15, 40, -2, 5.4), oval(2.05, -1, ZV), triangulo(0.9, -1, ZV))
    for i, o in enumerate(ORELHAS):
        menos(corpo, cil(3.3, -2, 20, o))
        if i != 1:
            menos(corpo, cil(4.02, -2, 5.2, o))
    pronta(corpo, "corpo_bomba")

    fora = menos(cil(R, 0.1, 13, n=180), prisma(vao_externo(), -1, 14)); pronta(fora, "rotor_fora")
    dentro = mais(prisma(interno(FOLGA), 0.1, 12.98), cil(5.5, 5, 36.5, n=70))
    menos(dentro, cil(3.1, -1, 4), cone(1.2, 3.9, 3.0, 4.1), cil(2.2, 33, 40, n=6), caixa(4.35, 9, -9, 9, 22.6, 40))
    menos(dentro, menos(cil(7, 32.85, 34.15), cil(4.75, 32, 35))); pronta(dentro, "rotor_dentro", 0.12)

    eng = prisma(dentes(35), 23.5, 31.5); fundo = cil(33, 0, 1)                                 # nylon branco, com aba e cubo
    menos(eng, fundo)
    for h0, h1 in ((22, 25.6), (29.4, 33)):
        menos(eng, menos(cil(25.8, h0, h1), cil(9.6, h0 - 1, h1 + 1)))
    menos(eng, *[cil(3.5, 20, 40, polar(18, 45 * i + 10)) for i in range(8)])
    mais(eng, cil(8.4, 28, 32.6)); menos(eng, menos(cil(5.6, 20, 40), caixa(4.45, 9, -9, 9, 19, 41)))
    pronta(eng, "engrenagem_bomba", 0.2)
    trava = menos(cil(7.6, 32.9, 34.1), cil(4.85, 32, 35), prisma([(0, 0), (12, -4.2), (12, 4.2)], 32, 35)); mais(trava, *[menos(cil(1.7, 32.9, 34.1, polar(6.9, s * 27)), cil(0.7, 32, 35, polar(6.9, s * 27))) for s in (1, -1)])
    pronta(trava, "trava")

    pistao = menos(cil(5.52, X_PISTAO - L_PISTAO, X_PISTAO, (YV, ZV), "x"), cil(4.45, X_PISTAO - L_PISTAO - 1, X_PISTAO - 5, (YV, ZV), "x"))
    for x in (-6.2, 1.6):
        menos(pistao, menos(cil(7, x, x + 0.7, (YV, ZV), "x"), cil(5.15, x - 1, x + 2, (YV, ZV), "x")))
    pronta(pistao, "pistao_alivio")
    pronta(menos(cil(5.5, -27.4, -25.9, (YV, ZV), "x"), cil(2.4, -30, -20, (YV, ZV), "x")), "arruela_alivio", 0.2)
    for i, o in enumerate(ORELHAS):
        p = mais(cil(3, -16, 14, o), cil(6.4, 13.6, 15, o), cil(4.7, 14.8, 20, o, n=6)); pronta(p, f"parafuso_{i + 1}", 0.25)
        if i != 1:
            pronta(menos(cil(3.95, -5, 5, o), cil(3.15, -6, 6, o)), f"guia_{i + 1}", 0.15)

    placa = prisma(casco([(*ORELHAS[0], 9), (*ORELHAS[1], 9), (*ORELHAS[2], 9), (14, 29, 7), (-12, 29, 7)], 60), -6, -0.05)   # face do motor onde a bomba encosta
    menos(placa, faixa(SUCCAO, 2.3, -7, 1), faixa(RECALQUE, 2.3, -7, 1), *[cil(3.1, -8, 2, o) for o in ORELHAS])
    menos(placa, *[cil(4.02, -5.2, 2, o) for i, o in enumerate(ORELHAS) if i != 1]); pronta(placa, "face_motor", 0.2)
    pronta(faixa(SUCCAO, 2.22, -5.95, -0.02), "oleo_rasgo_succao"); pronta(faixa(RECALQUE, 2.22, -5.95, -0.02), "oleo_rasgo_recalque")
    pronta(mais(cil(4.52, X_PISTAO, 13.5, (YV, ZV), "x"), triangulo(0.82, 0, ZV)), "oleo_alivio")
    pronta(menos(oval(1.95, 0, ZV), cil(5.66, -30, 30, (YV, ZV), "x")), "oleo_retorno")
    pronta(mais(menos(tubo(suave([(-10.3, 1, -5.9), (-10.5, -4.5, -12.5), (-5, -5, -18), (3, -6.5, -21.5), (15, -10.5, -23.5), (27, -15.5, -25), (37, -20, -28), (43, -22, -33.5), (44, -22, -36.5), (44, -22, -38.4)]), 3.2, 24), caixa(-40, 60, -20, 20, -5.96, 5), caixa(20, 70, -50, 10, -60, -38.45))), "oleo_succao")
    pronta(menos(tubo(suave([(10, 1, -4), (10, 0.5, -9), (16, -3, -12.6), (35, -5, -13), (50, -5, -13.3), (59, -7, -16.4), (66, -1.4, -15.4), (67.4, 0, -12.6), (67.4, 0, -9.5)]), 2.5, 24), caixa(-20, 30, -20, 20, -5.96, 5)), "oleo_recalque")
    exportar(f"{SAIDA}/oleo-bomba.glb", os.path.expanduser("~/tmp/ol-bomba.json"), ["escala: rotor de 32 mm", "interior da válvula", "galerias: caminho"])


def motor():
    vira = mais(prisma(dentes(22), 22, 33), cil(11, 6, 44)); menos(vira, cil(5, 40, 50)); pronta(vira, "engrenagem_motor")
    emb = prisma(dentes(72), 22.5, 32.5)
    for h0, h1 in ((20, 25), (30, 34)):
        menos(emb, menos(cil(58, h0, h1), cil(20, h0 - 1, h1 + 1)))
    mais(emb, menos(cil(56, 26, 60), cil(52.5, 29.9, 61))); menos(emb, *[prisma(casco([(*polar(48, 30 * i), 3.2), (*polar(60, 30 * i), 3.2)], 24), 36, 62) for i in range(12)])
    menos(emb, cil(12.5, 0, 70)); pronta(emb, "engrenagem_embreagem")
    exportar(f"{SAIDA}/oleo-motor.glb", os.path.expanduser("~/tmp/ol-motor.json"), ["cesto da embreagem simplificado"])


XF, ZF = 90.0, -9.5                                               # eixo do filtro e fundo do alojamento
PREGAS = 44


def pregueado(d):
    """Papel em pregas: linha do meio em zigue-zague de ponta chata, afastada `d` mm (para fora se positivo)."""
    M = [(r * math.cos(t), r * math.sin(t)) for i in range(PREGAS) for r, g in ((19.3, -1.33), (19.3, 1.33), (10.3, 2.0), (10.3, 6.18)) for t in [2 * math.pi * i / PREGAS + math.radians(g - 1.65)]]            # girado para o corte da página passar ao longo de uma prega
    out, n = [], len(M)
    for i in range(n):
        (ax, ay), (bx, by), (cx, cy) = M[i - 1], M[i], M[(i + 1) % n]; u = (bx - ax, by - ay); v = (cx - bx, cy - by); lu, lv = math.hypot(*u), math.hypot(*v)
        n1, n2 = (u[1] / lu, -u[0] / lu), (v[1] / lv, -v[0] / lv); k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]); out.append((XF + bx + (n1[0] + n2[0]) * k, by + (n1[1] + n2[1]) * k))
    return out


def torno(perfil, c, n=96):
    """Volta completa de um perfil [(raio, altura), ...]: fechado (com furo no meio) ou, se começar e acabar no eixo, com tampas inteiras. Sem booleana, a face não ganha lascas."""
    eixo = perfil[0][0] == 0; P = perfil[1:-1] if eixo else perfil; m = len(P)
    vs = [(c[0] + r * math.cos(2 * math.pi * i / n), c[1] + r * math.sin(2 * math.pi * i / n), h) for i in range(n) for r, h in P]
    fs = [[i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(n) for j in range(m - 1 if eixo else m)]
    return malha(vs, fs + ([[i * m for i in range(n)][::-1], [i * m + m - 1 for i in range(n)]] if eixo else []))


def filtro():
    F = (XF, 0); z = lambda h: ZF + h
    c = cil(27.8, z(-3), z(70), F); orelhas = [polar(33, 62, F), polar(33, 242, F)]
    mais(c, cil(30.5, z(64), z(74), F), *[prisma(casco([(*o, 5.5), (XF + (o[0] - XF) * 0.7, o[1] * 0.7, 9)]), z(58), z(74)) for o in orelhas]); fundido(c, 0.6, 5, 9000)
    menos(c, caixa(40, 140, -50, 50, z(73.95), 90), cil(25, z(0), 90, F), cil(3, z(-6), z(2), (XF - 22.6, 0)))
    mais(c, cil(6.25, z(-1), z(9), F)); menos(c, cil(4, z(-6), z(12), F), *[cil(3, z(60), z(80), o) for o in orelhas])
    menos(c, menos(cil(28.8, z(72.4), z(76), F), cil(26.4, z(70), z(78), F))); pronta(c, "alojamento_filtro")
    pronta(menos(mais(cil(12.4, z(3), z(11), F), cil(13.6, z(5.6), z(7.4), F)), cil(6.3, z(0), z(14), F)), "boca_filtro")
    pronta(torno([(r, z(h)) for r, h in ((13.65, 5.5), (20, 5.5), (20.5, 6), (20.5, 12), (19.9, 12), (19.9, 9), (12.45, 9), (12.45, 7.45), (13.65, 7.45))], F), "tampa_boca_filtro")
    pronta(torno([(r, z(h)) for r, h in ((0, 68.5), (19.9, 68.5), (19.9, 65.5), (20.5, 65.5), (20.5, 71.5), (20, 72), (0, 72))], F), "tampa_cega_filtro")
    pronta(mais(menos(prisma(pregueado(0.22), z(11.1), z(68.4)), prisma(pregueado(-0.22), z(5), z(75))), cil(19.75, z(66.5), z(68.45), F), menos(cil(19.75, z(9.1), z(11.9), F), cil(7, z(8), z(13), F), cil(12.6, z(8), z(11.08), F))), "papel")   # as pregas acabam numa cama de cola, e não na chapa
    t = mais(cil(30, z(74.05), z(78), F), *[prisma(casco([(*o, 5.5), (XF + (o[0] - XF) * 0.7, o[1] * 0.7, 9)]), z(74.05), z(80)) for o in orelhas])
    mais(t, cone(27, z(77.5), 25.5, z(84), F)); fundido(t, 0.5, 4, 9000); menos(t, caixa(40, 140, -50, 50, 40, z(74.08)))
    menos(t, cone(22, z(78.5), 23, z(90), F)); mais(t, cil(6, z(77), z(81.5), F), *[prisma([(XF + x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)) for x, y in ((3, -1.6), (22.6, -1.6), (22.6, 1.6), (3, 1.6))], z(77), z(81)) for a in (G90, G90 + 2.094, G90 + 4.189)])
    mais(t, cil(9, z(72.1), z(75), F)); menos(t, *[cil(3.1, z(70), z(90), o) for o in orelhas]); pronta(t, "tampa_filtro")
    pronta(_toro(27.6, 0.78, (XF, 0, z(73.2))), "anel_filtro")
    for i, o in enumerate(orelhas):
        pronta(mais(cil(2.9, z(61), z(81), o), cil(6, z(80.1), z(81.6), o), cil(4.6, z(81.4), z(86.5), o, n=6)), f"parafuso_filtro_{i + 1}", 0.25)
    fora = cil(24.92, z(0.05), z(73.8), F)
    menos(fora, cil(20.56, z(2.9), z(72.05), F), cil(6.35, z(-1), z(4), F), cil(9.08, z(71.9), z(75), F)); pronta(fora, "oleo_filtro_fora")
    pronta(mais(prisma(pregueado(-0.27), z(11.95), z(66.45)), cil(6.9, z(11.15), z(12.5), F)), "oleo_filtro_dentro")
    pregas = menos(cil(19.8, z(12.1), z(65.4), F), prisma(pregueado(0.27), z(5), z(75))); pronta(pregas, "oleo_pregas")
    pronta(cil(3.92, z(-2.9), z(11.05), F), "oleo_boca")
    pronta(tubo(suave([(XF, 0, z(-3.05)), (XF, 1, z(-9)), (XF + 4, 14, z(-13)), (XF + 12, 40, z(-13)), (XF + 18, 62, z(-13))]), 3.6, 24), "oleo_saida")
    exportar(f"{SAIDA}/oleo-filtro.glb", os.path.expanduser("~/tmp/ol-filtro.json"), ["pregas: 44, contadas pela metade visível", "alojamento e tampa aproximados"])


def _toro(rr, rs, c, n=96, m=16):
    vs = [(c[0] + (rr + rs * math.cos(b)) * math.cos(a), c[1] + (rr + rs * math.cos(b)) * math.sin(a), c[2] + rs * math.sin(b)) for a in [2 * math.pi * i / n for i in range(n)] for b in [2 * math.pi * j / m for j in range(m)]]
    return malha(vs, [[i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(n) for j in range(m)])


XT, ZT = 45.0, -41.5                                              # eixo da tela e fundo do alojamento; a tampa fica do lado esquerdo
# A tela é construída em XT e levada ao lugar dela (P106): à frente e abaixo do tambor seletor, no fundo do motor, como na foto de lado do manual de
# serviço da FI ABS (p. 93 do PDF) e na prancha 11 da UG2. O ponto exato é suposição (±25 mm); é TELA em lab/src/pecas/oleo-viva.ts.
LUGAR_TELA = (44.0 - XT, -22.0, 0.0)                                   # P135: a bomba andou 68 mm para a frente e 9 para dentro; a tela ficou no lugar dela


def tela():
    T = (XT, 0); z = lambda h: ZT - h
    c = cil(20.5, z(138), z(-3), T); mais(c, cil(23, z(138), z(127), T)); fundido(c, 0.6, 4, 7000)
    menos(c, caixa(0, 90, -40, 40, z(150), z(137.9)), cil(17.2, z(142), z(0), T), cil(3.4, z(2), z(-6), T), cil(4, 10, 45, (0, z(115)), "x")); pronta(c, "alojamento_tela")
    # gaiola da prancha 12: gola inteiriça de um lado, janelas compridas no corpo, ponta fechada com um pino
    g = torno([(r, z(h)) for r, h in ((0, 1), (4, 1), (4.5, 1.5), (4.5, 6.5), (9, 6.5), (13, 8.5), (16.4, 8.5), (16.4, 73), (16.9, 73), (16.9, 77), (16.4, 77), (16.4, 79.5), (16.9, 79.5), (16.9, 83), (16.4, 83), (16.4, 86.5), (16.9, 86.5), (16.9, 90),
                                      (16.4, 90), (16.4, 103), (16.9, 103), (16.9, 110), (14.6, 110), (14.6, 11), (0, 11))], T, 72)
    sem = copia(g)                                                # molde do óleo: a mesma gaiola com janelas 0,05 a 0,1 mm menores
    for ob, f, m in ((g, 0, 15), (sem, 0.05, 14.7)):
        for h0, h1 in ((13, 40), (43, 70)):
            for i in range(8):
                p = [polar(r, 45 * i + 22.5 + d, (XT, 0)) for r, d in ((10, -m), (20, -m), (20, m), (10, m))]; menos(ob, prisma(p, z(h1 - f), z(h0 + f)))
    o = menos(cil(17.12, z(120.9), z(0.05), T), sem)
    pronta(g, "gaiola_tela")
    vs, fs = [], []                                               # malha de arame, por dentro das janelas
    def arame(ps, fecha):
        b, n, k = len(vs), len(ps), 4
        for p, u, v in ps:
            vs.extend(tuple(p[q] + 0.2 * (math.cos(2 * math.pi * j / k) * u[q] + math.sin(2 * math.pi * j / k) * v[q]) for q in range(3)) for j in range(k))
        for i in range(n if fecha else n - 1):
            for j in range(k):
                q = (i + 1) % n; fs.append([b + i * k + j, b + i * k + (j + 1) % k, b + q * k + (j + 1) % k, b + q * k + j])
        if not fecha:
            fs.extend([[b + j for j in range(k)][::-1], [b + (n - 1) * k + j for j in range(k)]])
    for h in range(12, 73, 3):
        arame([((XT + 14.1 * math.cos(a), 14.1 * math.sin(a), z(h)), (math.cos(a), math.sin(a), 0), (0, 0, 1)) for a in [2 * math.pi * i / 36 for i in range(36)]], True)
    for i in range(32):
        a = 2 * math.pi * i / 32; arame([((XT + 13.65 * math.cos(a), 13.65 * math.sin(a), h), (math.cos(a), math.sin(a), 0), (-math.sin(a), math.cos(a), 0)) for h in (z(73), z(11))], False)
    pronta(malha(vs, fs), "malha_tela")
    t = mais(cil(17, z(139), z(121), T), cil(20.6, z(141), z(138.05), T), cil(12.4, z(143), z(140), T), prisma(circ(9 / math.cos(math.pi / 6), T, 6), z(153), z(142)))   # corpo comprido, flange estreito e sextavado de 18 mm
    menos(t, cil(5, z(154), z(146), T), menos(cil(18, z(126), z(123.5), T), cil(15.8, z(127), z(122), T))); pronta(t, "tampa_tela", 0.4)
    pronta(o, "oleo_tela")
    pronta(cil(3.35, z(-0.02), z(-2.95), T), "oleo_tela_saida"); pronta(cil(3.95, 18, XT - 17.1, (0, z(115)), "x"), "oleo_entrada")
    for ob in PECAS:
        ob.data.transform(Matrix.Translation(LUGAR_TELA))
    exportar(f"{SAIDA}/oleo-tela.glb", os.path.expanduser("~/tmp/ol-tela.json"), ["alojamento, malha e entrada do óleo"])


for f in (bomba, motor, filtro, tela):
    if len(sys.argv) > sys.argv.index("--") + 2 and sys.argv[sys.argv.index("--") + 2] not in ("depurar", f.__name__):
        continue
    limpar(); f()
