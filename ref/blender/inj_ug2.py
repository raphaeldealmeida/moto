"""P45: injetor, corpo de borboleta e módulo da bomba de gasolina, a partir das fotos.

Uso: blender -b --python ref/blender/inj_ug2.py -- <pasta de saída> [injetor|corpo|bomba|motor|depurar]
Referencial único (mm): origem no centro do eixo da borboleta; X para a frente (o ar anda para +X), Y para cima, Z para o lado direito.
As peças saem já no lugar. Só a borboleta, a agulha, a válvula, o pistão e a roda da bomba andam, e quem as move é a página.

Fontes: manual de serviço da FI ABS, cap. 5: p. 51 e 52 (sensores e atuadores), p. 53 (módulo antigo da bomba, com o regulador), p. 54
(injetor por fora e o CORTE dele, com os nomes), p. 57 (corpo de borboleta em dois ângulos), p. 60 (23 dentes no rotor); nota de
treinamento da FI (bomba Aisan, p. 45 a 48 impressas); pranchas 18 e 41 da UG2; fotos JG611007, DT611210 e AA201375 do catálogo.
Escalas (nenhuma peça foi medida): corpo pelo furo de 33 mm (injecao.borboleta_diametro, suposto); bomba pela flange de 90 mm
(injecao.bomba_flange_diametro, suposta); injetor por um anel O de 14,6 mm (suposto). As proporções foram lidas nas fotos, em pixels.
Contados em foto: 4 pinos no TMAP, 2 parafusos no disco, cerca de 16 voltas na mola de retorno, 6 orelhas na placa da bomba (prancha 41).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lugar_motor  # noqa: E402
import bmesh
from mathutils import Matrix, Vector
from solidos import (PECAS, abertas, caixa, circ, cone, exportar, fundido, ligar, limpar, mais, malha, menos, prisma, pronta, tubo, volume)
from solidos import casco as _casco

casco = lambda cs, n=32: _casco(cs, n)                          # menos pontos: arquivo mais leve
cil = lambda r, h0, h1, c=(0, 0), eixo="z", n=48: cone(r, h0, r, h1, c, eixo, n)

_pronta = pronta


def pronta(ob, nome, bisel=0.0):
    if bisel == 0 and abertas(ob) == 0:                           # malha já fechada e sem quina a quebrar: soldar vértices vizinhos só poderia abri-la
        ob.name = ob.data.name = nome; PECAS.append(ob); return ob
    return _pronta(ob, nome, bisel, segmentos=1)


SAIDA = sys.argv[sys.argv.index("--") + 1]
RELATORIO = os.path.expanduser("~/tmp/in-{}.json")
V = lambda *p: Vector(p)


def virado(o):
    """`virar`, devolvendo a peça."""
    virar(o); return o


def quadro(o, z, x):
    """Matriz que leva o Z local para `z` e o X local para `x` (perpendiculares), com origem em `o`."""
    z, x = Vector(z).normalized(), Vector(x).normalized(); y = z.cross(x)
    return Matrix(((x[0], y[0], z[0], o[0]), (x[1], y[1], z[1], o[1]), (x[2], y[2], z[2], o[2]), (0, 0, 0, 1)))


CT, ST = math.cos(lugar_motor.TOMBO), math.sin(lugar_motor.TOMBO)           # o cabeçote pende menos que a admissão: 10 graus, contra 26 (P116)
LB = quadro((lugar_motor.VAO, lugar_motor.ABAIXO, 0), (CT, ST, 0), (-ST, CT, 0))         # boca da admissão no cabeçote detalhado: Z local para dentro dele (valv_ug2.py)
BOCA_M = (50.35, 6.3)                                          # a mesma boca nas contas do motor simples, feitas com o cilindro em pé
DO_MOTOR = Matrix.Translation((lugar_motor.VAO, lugar_motor.ABAIXO, 0)) @ Matrix.Rotation(lugar_motor.TOMBO, 4, "Z") @ Matrix.Translation((-BOCA_M[0], -BOCA_M[1], 0))      # do cilindro em pé para o lugar dele neste referencial; a mesma conta em lab/src/pecas/inj-viva.ts (doMotor)


def em(M, ob):
    ob.data.transform(M); return ob


TORCE = Matrix.Rotation(0.021, 4, "Z")                         # gira um corpo redondo em volta dele mesmo: sem vértices no mesmo plano dos do duto, a booleana não falha


def torno(perfil, n=56):
    """Volta completa de um perfil [(raio, altura), ...] no Z local; se começa e acaba no eixo, sai maciço."""
    eixo = perfil[0][0] == 0; P = perfil[1:-1] if eixo else perfil; m = len(P)
    vs = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), h) for i in range(n) for r, h in P]
    fs = [[i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m] for i in range(n) for j in range(m - 1 if eixo else m)]
    return malha(vs, fs + ([[i * m for i in range(n)][::-1], [i * m + m - 1 for i in range(n)]] if eixo else []))


def anel_o(rr, rs, h, n=48, k=12):
    return torno([(rr + rs * math.cos(2 * math.pi * j / k), h + rs * math.sin(2 * math.pi * j / k)) for j in range(k)], n)


def suave(pts, n=10):
    P = [pts[0], *pts, pts[-1]]; out = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        for i in range(n):
            t = i / n; out.append(tuple(0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3) for p, q, r, s in zip(a, b, c, d)))
    return out + [tuple(pts[-1])]


def duto(pts, n=40, passos=8, da=0):
    """Tubo maciço no plano XY que passa por [(x, y, raio), ...], com o raio mudando no caminho."""
    C = suave(pts, passos); vs = []
    for i, (x, y, r) in enumerate(C):
        a, b = C[max(i - 1, 0)], C[min(i + 1, len(C) - 1)]; L = math.hypot(b[0] - a[0], b[1] - a[1]); nx, ny = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
        vs += [(x + nx * (r + da) * math.cos(2 * math.pi * k / n), y + ny * (r + da) * math.cos(2 * math.pi * k / n), (r + da) * math.sin(2 * math.pi * k / n)) for k in range(n)]
    fs = [list(range(n)), list(range(len(vs) - n, len(vs)))]
    for i in range(len(C) - 1):
        fs += [[i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k] for k in range(n)]
    return malha(vs, fs)


def ret(w, h, r, c=(0, 0)):
    """Retângulo de cantos redondos."""
    return casco([(c[0] + s * (w / 2 - r), c[1] + t * (h / 2 - r), r) for s in (1, -1) for t in (1, -1)], 32)


def parafuso(r=2.0, corpo=10, cabeca=3.8, alt=2.6):
    """Cabeça abaulada com fenda em cruz, face de apoio em zero, corpo para baixo."""
    p = torno([(0, -corpo), (r, -corpo), (r, 0.0), (cabeca, 0.0), (cabeca, alt * 0.55), (cabeca * 0.72, alt), (0, alt)], 36)
    return menos(p, caixa(-cabeca * 0.55, cabeca * 0.55, -0.45, 0.45, alt * 0.45, 9), caixa(-0.45, 0.45, -cabeca * 0.55, cabeca * 0.55, alt * 0.45, 9))


# ---------- Injetor: Z local = eixo, da ponta (0) para a entrada (49); X local = lado do conector ----------
S = math.sqrt(0.5)
PONTA = (21.5, 16.5, 0)
EIXO = (-S, S, 0)                                                 # sobe para trás a 45 graus: a foto da p. 57, vista de trás, mostra o bico da mangueira quase de frente
FRENTE = (S, S, 0)
INJ = quadro(PONTA, EIXO, FRENTE)
CURSO = 1.6                                                       # curso DESENHADO da agulha (o manual diz menos de 0,1 mm)


def agulha():
    """Núcleo móvel oco, haste e esfera, fechada na sede."""
    a = torno([(0, 6), (1.3, 6), (1.3, 17.5), (1.7, 17.5), (1.7, 19.6), (2.3, 19.8), (2.3, 21), (0.95, 21), (0.95, 18.8), (0, 18.8)], 48)
    e = torno([(0, 3.95 - 1.5)] + [(1.5 * math.sin(math.pi * k / 16), 3.95 - 1.5 * math.cos(math.pi * k / 16)) for k in range(1, 14)] + [(0.9, 6.1), (0, 6.1)], 48)
    mais(a, e); return menos(a, cil(0.45, -4, 4, (0, 19.15), "x"))


def sede():
    return torno([(0.62, 0.95), (2.38, 0.95), (2.38, 5.2), (1.85, 5.2), (1.85, 3.65), (0.62, 2.42)], 48)


def injetor():
    c = lambda ob: em(INJ, ob)
    pronta(c(torno([(2.42, 0), (3.0, 0), (3.0, 3.6), (2.8, 3.8), (2.8, 4.4), (3.0, 4.6), (3.0, 27), (2.42, 27)])), "inj_tubo")
    pronta(c(menos(cil(2.38, 0.4, 0.9, n=48), *[cil(0.17, 0, 2, (0.38 * math.cos(k * math.pi / 2), 0.38 * math.sin(k * math.pi / 2)), n=16) for k in range(4)])), "inj_placa")
    pronta(c(sede()), "inj_sede"); pronta(c(agulha()), "inj_agulha")
    pronta(c(torno([(3.05, 6.5), (6.4, 6.5), (6.4, 8.7), (3.65, 8.7), (3.65, 12.6), (3.05, 12.6)])), "inj_arruela", 0.15)
    pronta(c(anel_o(5.5, 1.78, 10.6)), "inj_anel_baixo"); pronta(c(anel_o(5.5, 1.78, 44.5)), "inj_anel_cima")
    pronta(c(torno([(3.05, 12.7), (5.7, 12.7), (5.7, 13.6), (7.0, 14.9), (7.0, 30), (6.2, 30), (6.2, 15.5), (3.05, 15.5)])), "inj_carcaca")
    pronta(c(torno([(3.1, 15.6), (6.1, 15.6), (6.1, 16.3), (3.5, 16.3), (3.5, 25.2), (6.1, 25.2), (6.1, 26), (3.1, 26)])), "inj_carretel")
    fio = [(3.55, 16.35)]                                         # enrolamento: borda ondulada, uma onda por espira de fora
    for k in range(16):
        z0 = 16.4 + k * 0.547; fio += [(5.75, z0), (6.0, z0 + 0.27)]
    pronta(c(torno(fio + [(5.75, 25.16), (3.55, 25.16)])), "inj_bobina")
    pronta(c(torno([(1.55, 22.7), (2.36, 22.7), (2.36, 27.1), (6.1, 27.1), (6.1, 28.4), (3.65, 28.4), (3.65, 47), (5, 47.3), (5, 48.5), (4.6, 49), (2.9, 49), (2.9, 35), (1.0, 34.4), (1.0, 30), (1.55, 30)])), "inj_nucleo")
    pronta(c(torno([(0, 36.5), (1.8, 36.5), (2.5, 37.4), (2.5, 47.5), (2.85, 47.5), (2.85, 48.9), (2.1, 48.9), (2.1, 37.7), (1.5, 37.1), (0, 37.1)], 48)), "inj_filtro")
    # Capa de plástico com o conector (perfil da foto JG611007: saia larga, cintura, colarinho com a canaleta da presilha)
    capa = torno([(7.05, 21), (7.7, 21.4), (7.7, 29.6), (6.2, 32), (6.2, 33), (6.4, 33.6), (6.4, 37.9), (5.8, 37.9), (5.8, 39.1), (6.4, 39.1), (6.4, 42.1), (3.75, 42.1), (3.75, 28.5), (6.15, 28.5), (6.15, 30.05), (7.05, 30.05)])
    d = Vector((0.72, 0, 0.694)).normalized(); con = quadro((15.1, 0, 26.6), d, (d[2], 0, -d[0]))    # boca do conector: X local = a altura dele na foto
    braco = mais(prisma([(21.6, 5.5), (22.6, 11), (24, 16.5), (31, 11.2), (31, 5.5)], -3.4, 3.4, "y"), prisma([(22.8, 5.5), (23.8, 11), (25.2, 15.8), (29.8, 11.4), (29.8, 5.5)], -4.4, 4.4, "y"))
    soquete = em(con, mais(prisma(ret(14.6, 12.4, 5.2), 2.4, 11), prisma(ret(13.6, 11.4, 4.8), -0.2, 2.5), prisma(ret(11.4, 9.4, 3.8), -2.4, 0)))
    for s in (1, -1):
        mais(soquete, em(con, prisma(ret(1.6, 1.6, 0.4, (s * 2.6, 6.3)), 2, 8.5)))                    # frisos do trinco
    menos(soquete, em(con, prisma(ret(12, 9.8, 4), 1.8, 12)))
    nervuras = mais(caixa(5.5, 8.9, -1, 1, 22, 28), em(quadro((-6.9, 0, 27), (-1, 0, 0), (0, 0, 1)), cil(1.9, 0, 1.9, n=24)))
    pr = lambda x, r0, r1: ligar(tuple(con @ V(x, 0, r0)), tuple(con @ V(x, 0, r1)), 0.62, 16)
    for ob in (braco, nervuras):
        menos(ob, cil(7.4, 15, 31.4), cil(6.1, 30, 40))
    mais(capa, braco, soquete, nervuras); menos(capa, *[pr(x, -1.9, 3) for x in (2.6, -2.6)])
    pronta(c(capa), "inj_capa", 0.2)
    pronta(c(mais(ligar(tuple(con @ V(2.6, 0, -1.85)), tuple(con @ V(2.6, 0, 7.5)), 0.55, 16), ligar(tuple(con @ V(-2.6, 0, -1.85)), tuple(con @ V(-2.6, 0, 7.5)), 0.55, 16))), "inj_pinos")
    # Adaptador: copo que cobre o anel de cima, bico com duas farpas e a orelha do parafuso (foto da p. 54)
    a = torno([(7.35, 42.4), (9.3, 42.4), (9.3, 52.6), (8.2, 54.3), (4.2, 55), (3.6, 55.4), (3.1, 56), (3.1, 58.6), (4.05, 58.8), (3.1, 62.3), (3.1, 62.8), (4.05, 63), (3.0, 68), (1.9, 68), (1.9, 49.4), (7.35, 49.4)])
    orelha = prisma(casco([(-18.5, 0, 5.2), (-7, 0, 7.5)]), 48, 52.4); menos(orelha, cil(8.6, 40, 60), cil(2.3, 40, 60, (-18.5, 0)))
    mais(a, orelha); pronta(c(a), "adaptador", 0.25)
    # Presilha de chapa dobrada: cantos arredondados, garfo na canaleta, frente aberta e uma janela em cada aba (foto da p. 54)
    pre = prisma(ret(20.6, 20.6, 4.8), 38.1, 47.4); menos(pre, prisma(ret(19.1, 19.1, 4.05), 38.85, 60), caixa(7.4, 12, -20, 20, 38.8, 60), prisma(casco([(0, 0, 5.85), (14, 0, 5.85)]), 30, 40))
    menos(pre, prisma(casco([(41.4, -3.6, 0.7), (45, -3.6, 0.7), (45, 4.4, 0.7), (41.4, 4.4, 0.7)], 20), -20, 20, "y"), caixa(-20, -9, -5, 5, 38.9, 44), *[caixa(-7, -4, s * 11 - 1.6, s * 11 + 1.6, 30, 39.6) for s in (1, -1)])
    menos(pre, menos(prisma([(45, 5), (60, 5), (60, 12), (45, 12)], -20, 20, "y"), cil(2.4, -21, 21, (45, 5), "y")))
    pronta(c(pre), "presilha", 0.15)
    # Gasolina
    # (perfis já com o vão que a agulha varre ao subir, para nada se atravessar em posição nenhuma)
    g = mais(torno([(0, 20.5), (0.93, 20.5), (0.93, 34.9), (2.86, 35.1), (2.86, 47.4), (2.55, 47.4), (2.55, 37.35), (1.84, 36.45), (0, 36.45)], 48), torno([(0, 37.16), (1.45, 37.16), (2.05, 37.76), (2.05, 48.95), (0, 48.95)], 48),
             torno([(1.62, 3.5), (1.8, 3.72), (1.8, 5.25), (2.37, 5.25), (2.37, 19.55), (1.76, 19.55), (1.76, 17.4), (1.35, 17.4), (1.35, 8.6), (1.62, 7.3)], 48))
    pronta(c(g), "gas_injetor")
    pronta(c(mais(cil(7.2, 49.03, 49.36), cil(1.86, 49.2, 67.9, n=32))), "gas_adaptador")
    exportar(f"{SAIDA}/inj-injetor.glb", RELATORIO.format("injetor"), ["escala: anel de 14,6 mm", "interior pelo corte do manual, sem cotas"])


# ---------- Corpo de borboleta ----------
R = 16.5
BASE = (-0.2, 30.2, -27)                                          # face de apoio do motor de passo
PASSO = quadro(BASE, EIXO, FRENTE)
N_TMAP = Vector((0, 0.78, 0.626)).normalized()                     # o conector de 4 pinos fica deitado e virado para a entrada, como na foto da p. 57
TMAP = quadro((22, 29, 20), N_TMAP, (-1, 0, 0))
cx = lambda r, a, b, c=(0, 0), n=60: cil(r, a, b, c, "x", n)       # c = (y, z)


def corpo_fundido(triangulos):
    """Corpo de alumínio: volumes somados, casca amaciada e só depois os furos usinados."""
    b = em(quadro((0, 0, 0), (1, 0, 0), (0, 1, 0)), torno([(0, -34), (22.4, -34), (22.4, -28.5), (20.3, -20), (20.3, 24.5), (19.5, 25), (19.5, 44), (0, 44)], 60))
    mais(b, cil(8.6, -38, 0), cil(7.2, 0, 41), cil(4.8, 0, 41, (0, 16.4)), caixa(-3.4, 3.4, 0, 15.5, 14, 35))                       # cubos do eixo e do parafuso do TPS, com a alma entre eles
    mais(b, em(INJ, cil(10.4, 1, 14)), em(INJ, cil(5, 16, 47.9, (-18.5, 0))), em(INJ, prisma([(-18.5, -2), (-9.6, -2), (-9.6, 2), (-18.5, 2)], 10, 34)))
    mais(b, em(PASSO, prisma(casco([(0, 0, 13.5), (21, 0, 5.4), (-21, 0, 5.4)]), -5.5, 0)), em(PASSO, cil(10.6, -20, -3)), ligar(PASSO @ V(0, 0, -6), (8, 10, -10), 10), em(PASSO, cil(5.2, -16, -2, (21, 0))))
    mais(b, ligar((-20, 8, -9), PASSO @ V(-3, 0, -8), 5.4), ligar(PASSO @ V(0, 0, -17), (25, 8, -9), 5.4))                       # tubos fundidos do desvio de ar
    mais(b, em(TMAP, cil(8.5, -17, 0)), em(TMAP, cil(5, -10, 0, (0, 14))), ligar(TMAP @ V(0, 14, -6), TMAP @ V(0, 0, -15), 4.8), ligar((21, 6, 10), TMAP @ V(0, 4, -10), 8))
    mais(b, prisma(casco([(-3, -17, 4.2), (3, -16.4, 4.9)]), -36.6, -12), cx(5.5, -14, 9, (-17, -30)), caixa(20, 27.4, 8, 22, -25, -12))                             # batente da borboleta e apoio do suporte do cabo
    mais(b, cx(3, -26, -6, (-18, 9)), prisma(casco([(-18, -19.4, 3.2), (-11, -18.8, 4)]), 3, 14))
    menos(b, menos(cil(12.3, -60, -21.8), cil(8.6, -61, -20)))                         # lugar da mola
    fundido(b, 0.55, 5, triangulos)
    menos(b, cone(18.4, -35, R, -15, (0, 0), "x"), cx(R, -15.1, 46, n=96), caixa(-60, -33.9, -40, 40, -40, 40), caixa(43.9, 60, -40, 40, -40, 40))
    menos(b, caixa(-40.3, 40.7, -10.3, 30.2, 36.9, 60.1), caixa(-11.3, 11.1, -12.2, 12.3, -60, -37.9), cil(4.07, -60, 61, n=70))
    menos(b, em(INJ, cil(7.35, 6.3, 60)), em(INJ, cil(3.1, -6, 7)), em(INJ, cil(8.5, 13.9, 60)), em(INJ, cil(1.98, 30, 60, (-18.5, 0))), em(INJ, cil(9, 47.85, 60, (-18.5, 0))))
    menos(b, em(PASSO, cil(24, -0.02, 30)), em(PASSO, cil(7, -18, 2)), *[em(PASSO, cil(1.98, -14, 2, (s * 21, 0))) for s in (1, -1)])
    menos(b, ligar((-20, 6.5, -7), PASSO @ V(-3, 0, -8), 2.7), ligar(PASSO @ V(0, 0, -16.5), (25, 6.5, -7), 2.7))
    menos(b, em(TMAP, prisma(ret(40, 21, 4, (6, 0)), -0.02, 14)), em(TMAP, prisma(casco([(0, 14, 6), (0, 0, 9)]), -0.02, 12)), em(TMAP, cil(3.6, -24, 2)), em(TMAP, cil(1.98, -11, 2, (0, 14))), cil(1.98, 26, 60, (0, 16.4)), caixa(27.35, 31, 7, 24.5, -30, -15.9))
    menos(b, cx(1.98, -30, 30, (-17, -30))); pronta(b, "corpo_borboleta")


def corpo():
    corpo_fundido(11000)
    disco = cx(16.4, -0.75, 0.75, n=96); menos(disco, *[cx(1.55, -3, 3, (0, s * 7.5), 24) for s in (1, -1)]); pronta(disco, "disco")
    eixo = cil(4, -56.5, 41, n=48); menos(eixo, caixa(-0.8, 0.8, -6, 6, -16.48, 16.48), caixa(-6, -2.6, -6, 6, -15, 15), *[cx(1.55, -6, 6, (0, s * 7.5), 24) for s in (1, -1)])
    for s in (1, -1):
        mais(eixo, cx(1.5, -2.7, 3.7, (0, s * 7.5), 24), cx(2.9, -4.1, -2.62, (0, s * 7.5), 32)); menos(eixo, cx(1.3, -6, -3.4, (0, s * 7.5), 6))
    menos(eixo, caixa(2.9, 9, -9, 9, -60, -43), caixa(-9, -2.9, -9, 9, -60, -43)); pronta(eixo, "eixo")
    # Polia do cabo: aba dupla com a canaleta no meio; o entalhe em C e as duas ilhargas são da foto e da prancha 18
    pol = torno([(3, -55), (17.5, -55), (17.5, -51.4), (15, -50.6), (15, -48.4), (17.5, -47.6), (17.5, -44), (3, -44)], 96)
    menos(pol, caixa(-2.95, 2.95, -4.06, 4.06, -60, -40), prisma([(3, -30), (40, -30), (40, 1), (12.5, 1), (12.5, -8), (6, -14)], -60, -40), prisma(casco([(-9.5, 5, 2.4), (-9.5, -4, 2.4)], 24), -60, -40), prisma(casco([(3, 10, 2), (-3, 11, 2)], 24), -52.5, -40))
    menos(pol, menos(cil(13, -60, -53.4), cil(8.6, -61, -53))); pronta(pol, "polia", 0.35)
    pronta(em(quadro((0, 0, -55.05), (0, 0, -1), (1, 0, 0)), menos(prisma(circ(5.4, n=6), 0, 1.4), prisma([(-3.05, -4.2), (3.05, -4.2), (3.05, 4.2), (-3.05, 4.2)], -1, 3))), "porca_eixo")
    P = [(10.4 * math.cos(2 * math.pi * i / 24), 10.4 * math.sin(2 * math.pi * i / 24), -41.4 + i * 17.6 / 384) for i in range(385)]
    pronta(tubo([(13.5, 2.5, -42.6), (11.6, 1, -42)] + P[1:] + [(12.5, -1.5, -23.6)], 0.5, 6), "mola_borboleta")
    pronta(mais(em(quadro((-14.2, -17, -30), (-1, 0, 0), (0, 1, 0)), parafuso(1.9, 16, 3.4))), "parafuso_batente")
    sup = caixa(27.45, 29.45, 9, 24, -55, -16.6); menos(sup, cx(2.6, 20, 40, (15.9, -49.5)), cx(2.2, 20, 40, (15, -20.5)), caixa(20, 40, 21, 30, -60, -40)); pronta(sup, "suporte_cabo", 0.4)
    capa = menos(tubo(suave([(27, 15.9, -49.5), (38, 15.9, -49.5), (50, 19, -55), (57, 28, -65), (58, 42, -72), (54, 60, -76)]), 2.5, 20), tubo(suave([(20, 15.9, -49.5), (38, 15.9, -49.5), (50, 19, -55), (57, 28, -65), (58, 42, -72), (54, 60, -76), (52, 66, -77)]), 1.0, 16))
    mais(capa, menos(cx(4.2, 30, 36, (15.9, -49.5), 6), cx(2.3, 29, 37, (15.9, -49.5)))); pronta(capa, "capa_cabo")

    # Motor de passo da marcha lenta
    p = mais(em(PASSO, prisma(casco([(0, 0, 14.2), (21, 0, 5.2), (-21, 0, 5.2)]), 0.02, 3.4)), em(PASSO, cil(14.6, 3, 33)), em(PASSO, cil(13.4, 32, 36)))
    con = em(PASSO, prisma(ret(13.5, 21, 3), 35, 46)); menos(con, em(PASSO, prisma(ret(9.8, 17, 2), 38.5, 50))); mais(p, con)
    mais(p, em(PASSO, prisma(ret(3, 9, 0.8, (8.4, 0)), 33, 43)), em(PASSO, cil(6.7, -5.5, 1)), *[em(PASSO, caixa(-0.5, 0.5, y - 1.1, y + 1.1, 38, 44.5)) for y in (-6, -2, 2, 6)])
    menos(p, em(PASSO, cil(3.1, -7, -3)), *[em(PASSO, cil(2.3, -2, 6, (s * 21, 0))) for s in (1, -1)]); pronta(p, "motor_passo", 0.3)
    pronta(em(PASSO, torno([(0, -14), (1.4, -14), (4.6, -9.5), (4.6, -7), (3, -6), (3, -3.1), (0, -3.1)], 40)), "pino_passo")
    pronta(mais(*[em(PASSO @ Matrix.Translation((s * 21, 0, 3.42)), parafuso(1.9, 14)) for s in (1, -1)]), "parafusos_passo")
    pronta(em(INJ @ Matrix.Translation((-18.5, 0, 52.42)), parafuso(1.9, 16)), "parafuso_injetor")

    # TPS (sensor de posição da borboleta), com o conector para baixo como na foto da p. 57
    t = mais(prisma(casco([(0, 0, 10.5), (0, 16.4, 5.6)]), 37.05, 41), prisma(casco([(0, 2, 9.5), (0, -11, 7.6)]), 38, 49.5), em(quadro((0, -13, 43.4), (0, -1, 0), (1, 0, 0)), prisma(ret(15, 11.4, 2.4), 0, 24)))
    menos(t, em(quadro((0, -28, 43.4), (0, -1, 0), (1, 0, 0)), prisma(ret(11.6, 8, 1.6), 0, 30)), cil(4.12, 30, 44), cil(2.2, 30, 60, (0, 16.4), n=26))
    mais(t, *[caixa(x - 0.4, x + 0.4, -34, -27.5, 42.6, 44.2) for x in (-3.4, 0, 3.4)], caixa(-1.8, 1.8, -34, -16, 49, 50.6)); pronta(t, "tps", 0.3)
    pronta(em(Matrix.Translation((0, 16.4, 41.03)), parafuso(1.9, 12)), "parafuso_tps")
    # TMAP (pressão e temperatura do ar): corpo achatado, bico com anel e conector oval de 4 pinos
    m = mais(prisma(ret(27, 19, 4, (10, 0)), 0.02, 10), prisma(casco([(0, 14, 4.8), (0, 4, 8)]), 0.02, 4), cil(3.2, -20, 1), em(quadro((22, 0, 6.4), (1, 0, 0.42), (-0.42, 0, 1)), prisma(casco([(0, 6, 6.6), (0, -6, 6.6)]), 0, 17)))
    menos(m, em(quadro((22, 0, 6.4), (1, 0, 0.42), (-0.42, 0, 1)), prisma(casco([(0, 6, 5), (0, -6, 5)]), 8, 30)), cil(2.2, -2, 6, (0, 14), n=26), cil(4.2, 4.01, 12, (0, 14), n=34), cil(1.3, -24, -4), *[prisma(ret(1.2, 13, 0.4, (x, 0)), 9.2, 12) for x in (4, 7.5, 11, 14.5)])
    menos(m, menos(cil(4, -11.6, -9), cil(2.35, -13, -8))); mais(m, *[em(quadro((22, 0, 6.4), (1, 0, 0.42), (-0.42, 0, 1)), caixa(-0.8, 0.8, y - 0.4, y + 0.4, 7, 14.5)) for y in (-6, -2, 2, 6)])
    pronta(em(TMAP, m), "tmap", 0.25); pronta(em(TMAP, anel_o(2.95, 0.6, -10.3, 40, 10)), "anel_tmap")
    pronta(em(TMAP @ Matrix.Translation((0, 14, 4.03)), parafuso(1.9, 12)), "parafuso_tmap")

    # Luva de borracha e abraçadeiras. A ponta da frente veste a boca do cabeçote detalhado, que pende 16 graus menos que a admissão: a borracha faz a curva (P116)
    L = quadro((0, 0, 0), (1, 0, 0), (0, 1, 0))
    lu = em(L, torno([(0, 31), (24, 31), (24.2, 33), (23.3, 33.4), (23.3, 41.6), (24.2, 42), (23.2, 45), (0, 45)], 96))
    mais(lu, em(Matrix.Rotation(0.013, 4, "X"), virado(duto([(43, 0, 23.15), (45.5, .05, 22.9), (47.5, .25, 22.6), (49.5, .55, 22.6), (51.5, .95, 22.9), (54.5, 1.69, 23.1)], 72, 4))), em(LB @ TORCE, torno([(0, 0), (23.2, 0), (24.2, 2.2), (23.3, 2.6), (23.3, 10), (24.2, 10.4), (24, 12.3), (0, 12.3)], 96)))
    menos(lu, em(L, cil(19.56, 20, 44.2, n=96)), em(Matrix.Rotation(0.017, 4, "X"), virado(duto([(43, 0, 16.6), (45.5, .05, 16.6), (47.5, .25, 16.6), (49.5, .55, 16.6), (51.5, .95, 16.6), (54.5, 1.69, 16.6)], 72, 4))), em(LB @ TORCE, cil(19.56, 0.1, 30, n=96))); pronta(lu, "luva")
    for i, Q in enumerate((L @ Matrix.Translation((0, 0, 37.5)), LB @ Matrix.Translation((0, 0, 6.3)))):        # Z local ao longo do tubo, X local para cima
        a = mais(em(Q, torno([(23.35, -3.6), (24.3, -3.6), (24.3, 3.6), (23.35, 3.6)], 96)), em(Q, caixa(-28.5, -24, -5, 5, -3.4, 3.4)), em(Q, cil(1.8, -11, 9, (0, -26.6), "y", 20)), em(Q, cil(3.3, 9, 12.5, (0, -26.6), "y", 6)))
        menos(a, em(Q, cil(23.34, -20, 20, n=96)), em(Q, caixa(-40, -24.4, -0.8, 0.8, -9, 9))); pronta(a, f"abracadeira_{i + 1}", 0.2)
    exportar(f"{SAIDA}/inj-corpo.glb", RELATORIO.format("corpo"), ["escala: furo de 33 mm", "desvio de ar por dentro", "posição exata dos sensores"])


# ---------- Cabeçote, cilindro, sensores e central: formas simples ----------
# P116: as contas são feitas com o cilindro em pé e a boca da admissão em BOCA_M; no fim, tudo (menos o rotor, o sensor dele e a central) gira 16 graus com DO_MOTOR, para pender como o
# cabeçote detalhado, com a boca no mesmo lugar e a face de baixo a menos de 15 mm da dele.
XA, XE, XC, YF = 116, 154, 135, -27                               # válvulas, cilindro e face do cabeçote
ADM = [(50.35, 6.3, 16.5), (64, 6.4, 16.3), (80, 6.5, 15.2), (94, 4.5, 13.8), (105, -2, 12.4), (111.5, -12, 11.3), (115, -23, 11), (116, -29.5, 11)]
ESC = [(154, -29, 9.4), (154.4, -18, 9.4), (161, -5, 9.6), (172, 0.5, 10), (177, 1, 10)]
DE_PE = lambda x, y=0: quadro((x, y, 0), (0, 1, 0), (0, 0, 1))      # Z local para cima

# P102: o sensor de temperatura entra pela face de trás, ao lado direito da boca da admissão (prancha 2 da UG2, item 7; manual de serviço, p. 4-18 e 5-22): 21 mm abaixo e 32 mm
# à direita do eixo dela (suposto; mais perto, ele bateria na abraçadeira da luva). As mesmas duas medidas estão em lab/src/pecas/arrefecimento.ts (DA_BOCA). Z local para fora, X local para cima.
SENSOR = quadro((70, -14.7, 32), (-1, 0, 0), (0, 1, 0))


def valvula(r):
    return torno([(0, YF - .2), (r, YF - .2), (r, YF + .6), (r - 1.6, YF + 2.2), (4.6, YF + 6.5), (2.24, YF + 14), (2.24, YF + 90), (0, YF + 90)], 64)


def virar(o):
    """Faces todas para fora: o tubo de `duto` nasce com uma tampa virada, o que só serve para furar."""
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    if volume(o) < 0: o.data.flip_normals()


def motor():
    g = duto([(50.4, 6.3, 19.35), (60, 6.35, 19.35), (70, 6.45, 19.3), (84, 6.5, 18), (98, 3, 17)]); virar(g)
    c = mais(prisma(ret(106, 75.8, 6, (123, 11)), -32, 32), g, em(SENSOR, cil(12, -20, 0))); fundido(c, 0.9, 4, 3600)
    menos(c, caixa(40, 200, -90, YF, -60, 60), caixa(10, BOCA_M[0] + .4, -60, 60, -60, 60), virado(duto([(44, 6.3, 16.5)] + ADM)), virado(duto(ESC)))
    for x, r in ((XA, 12.2), (XE, 10.6)):
        menos(c, em(DE_PE(x) @ TORCE, cil(2.34, YF - 3, 90)), em(DE_PE(x) @ TORCE, cone(r + 0.05, YF + .65, r - 1.55, YF + 2.25)), em(DE_PE(x), cil(r + 0.06, YF - 1, YF + .7)))
    menos(c, em(SENSOR, mais(cil(4.05, -16, 9), cil(6.05, -9.5, 9)))); pronta(c, "cabecote")
    pronta(em(DE_PE(XA), valvula(12.2)), "valvula_admissao"); pronta(em(DE_PE(XE), valvula(10.6)), "valvula_escape")
    pronta(em(DE_PE(XC), torno([(36, YF - 74), (41, YF - 74), (41, YF - 0.05), (36, YF - 0.05)], 96)), "cilindro")
    p = em(DE_PE(XC), torno([(0, YF - 1.5), (35.8, YF - 1.5), (35.8, YF - 4.5), (34.9, YF - 4.6), (34.9, YF - 5.8), (35.8, YF - 5.9), (35.8, YF - 8), (34.9, YF - 8.1), (34.9, YF - 9.3), (35.8, YF - 9.4), (35.8, YF - 24), (31, YF - 24), (31, YF - 11), (0, YF - 7.5)], 96))
    pronta(p, "pistao")
    e = menos(cx(14, 176.1, 208, (1, 0)), cx(11.5, 175, 209, (1, 0)), em(DE_PE(195), cil(4.06, 1, 33))); mais(e, em(DE_PE(195), menos(cil(6.5, 13.3, 18), cil(4.06, 8, 22)))); pronta(e, "tubo_escape")
    pronta(em(DE_PE(195), mais(cil(4, 7, 19), prisma(circ(7.2, n=6), 18.1, 23), cil(5, 22.5, 37), cil(2.6, 36, 45))), "sonda", 0.3)
    # Sensor de temperatura (JG351400), deitado. Sextavado de 18 mm: é a chave do manual de serviço, p. 4-18. O resto segue a proporção da foto do anúncio (suposto).
    st = mais(cil(4, -15, 1), cil(6, -9, 1), prisma(circ(9 / math.cos(math.pi / 6), n=6), 0.02, 6), cil(7, 5.5, 14.5), prisma(ret(15, 19, 3.2), 13.5, 33)); menos(st, prisma(ret(12, 16, 2.2), 18, 40)); mais(st, *[caixa(-0.5, 0.5, y - 1.1, y + 1.1, 17.5, 29) for y in (-3.6, 3.6)])
    pronta(em(SENSOR, st), "sensor_temperatura", 0.3)
    # Rotor do magneto com 23 dentes e uma falha (manual, p. 60) e o sensor do virabrequim
    d = menos(cil(23, -6, 6, n=96), cil(15, -9, 9), cil(5, -9, 9)); mais(d, menos(cil(16, -1.5, 1.5), cil(4, -9, 9)))
    for k in range(23):
        a = math.pi / 2 - 2 * math.pi * (k + 1) / 24; mais(d, em(quadro((0, 0, 0), (0, 0, 1), (math.cos(a), math.sin(a), 0)), caixa(22.5, 25.4, -1.6, 1.6, -4, 4)))
    pronta(d, "rotor")                                            # centrado na origem: a página o põe no lugar e gira
    pronta(mais(caixa(35.5, 52, -92, -80, -7, 7), cx(3.2, 51, 58, (-86, 0)), caixa(38, 46, -101, -91, -4.5, 4.5)), "sensor_virabrequim", 0.6)
    u = prisma(ret(70, 50, 5, (152, 110)), -11, 8); mais(u, prisma(ret(62, 40, 4, (152, 112)), 7, 11), *[prisma(ret(3, 30, 1, (x, 112)), 10.5, 13) for x in range(130, 176, 8)], caixa(122, 182, 80, 88, -8, 6), prisma(ret(9, 9, 2, (113.5, 131)), -11, -5), prisma(ret(9, 9, 2, (190.5, 131)), -11, -5))
    menos(u, caixa(125, 150, 78, 85, -6, 4), caixa(154, 179, 78, 85, -6, 4)); pronta(u, "central", 0.5)
    for o in PECAS:
        if o.name.split(".")[0] not in ("rotor", "sensor_virabrequim", "central"):
            o.data.transform(DO_MOTOR)
    exportar(f"{SAIDA}/inj-motor.glb", RELATORIO.format("motor"), ["cabeçote, válvulas, cilindro e central em forma simples"])


# ---------- Módulo da bomba: coordenadas da foto AA201375 (a para trás, b para cima a partir da flange) ----------
FX, FY = 40, 165
MOD = Matrix(((-1, 0, 0, FX), (0, 1, 0, FY), (0, 0, 1, 0), (0, 0, 0, 1)))


def mod(ob):
    ob.data.transform(MOD); ob.data.flip_normals(); return ob


ca = lambda r, a0, a1, b=49, z=0, n=56: cil(r, a0, a1, (b, z), "x", n)  # cilindro deitado, ao longo de a
cb = lambda r, b0, b1, a=14, z=0, n=64: cil(r, b0, b1, (z, a), "y", n)   # cilindro em pé
CX_MANG = [(26, 155.4, -34), (26, 155.4, -43), (25.6, 155.2, -52), (14, 149.5, -66), (-10, 138, -68), (-33, 118, -48), (-42, 96, -20), (-36.5, 76, -2)]


def bomba():
    f = mais(cb(45, 0, 3, 0, n=120), menos(cb(45, 0, 9.5, 0, n=120), cb(42.6, 2, 11, 0, n=120)), menos(cb(38.4, 2, 7.5, 0, n=96), cb(33, 2.5, 9, 0, n=96)), menos(cb(34, 2, 20, 0, n=96), cb(31.2, 3, 30, 0, n=96), caixa(-60, -4, 8, 40, -14, 60)))
    mais(f, prisma([(-7, 2), (30, 2), (31, 30), (31, 66), (-1, 66), (-1, 30)], -11.5, 11.5), cb(13.6, 63, 86, 14), *[prisma([(a, 2), (a + 2.2, 2), (a + 2.2, 62), (a, 60)], -14.5, 14.5) for a in (2, 11, 20)], caixa(8, 34.5, 32, 66, -14, 14), ca(17.4, 30, 38))
    mais(f, caixa(-6, 0, 68, 74, -5, 5), caixa(28, 35, 66, 80, -4, 4))
    menos(f, ca(17.05, 34.5, 50), cb(10.1, 68, 90, 14), cb(3, -10.9, 69, 14, n=32), ca(3, 13, 36, n=32), cil(2.2, 67, 71, (0, 14), "y", 24), caixa(-2, 9, 74, 79, -3, 3), caixa(3, 25, 78, 90, -20, 20), caixa(29.5, 32.5, 69, 77, -9, 9))
    menos(f, *[caixa(a, a + 5.5, 34, 58, 9.5, 20) for a in (4.6, 13.6)], *[caixa(a, a + 5.5, 12, 30, 9.5, 20) for a in (4.6, 13.6)])
    joelho = mais(cb(6, -14.4, 1, 14, n=40), cil(4.7, -16, 0, (14, -9.6), "z", 40), cil(3.4, -40, -14, (14, -9.6), "z", 32), *[cone(3.4, z - 3, 4.1, z, (14, -9.6), "z", 32) for z in (-30, -35)])
    menos(joelho, cb(3, -10.9, 5, 14, n=32), cil(2.2, -45, 0, (14, -9.6), "z", 24)); mais(f, joelho)
    mais(f, prisma(ret(24, 2, 0.8, (-18, -0.8)), -7.5, 7.5))
    menos(f, caixa(-24, -12, -4, 6, -4, 4)); pronta(mod(f), "bomba_flange", 0.35)

    k = mais(ca(17, 38.1, 86), ca(6, 85, 96.3, n=40), *[caixa(38.1, 86, 49 + s * 13, 49 + s * 16.4, -11, 11) for s in (1, -1)], caixa(70, 84, 44, 54, 16, 19)); menos(k, ca(15.2, 36, 83, n=72), ca(3, 80, 99, n=32))
    menos(k, caixa(46, 58, 40, 46, -30, -10), caixa(64, 74, 42, 50, -30, -10)); 
    menos(k, caixa(20, 38.05, 0, 90, -30, 30)); pronta(mod(k), "bomba_carcaca", 0.3)
    m = mais(ca(12.6, 42, 76), ca(8, 39, 42.1), ca(1.5, 75, 78.5, n=24)); mais(m, *[em(Matrix.Translation((0, 49, 0)) @ Matrix.Rotation(q, 4, "X"), caixa(44, 48, -15.1, 15.1, -1.2, 1.2)) for q in (math.pi / 4, 3 * math.pi / 4)])
    pronta(mod(m), "bomba_motor", 0.3)
    r = mais(ca(6, 79, 82.5, n=48), *[em(Matrix.Translation((0, 49, 0)) @ Matrix.Rotation(2 * math.pi * i / 12, 4, "X"), caixa(79, 82.5, 5, 14.4, -0.9, 0.9)) for i in range(12)], menos(ca(14.6, 80, 81.4), ca(5, 79, 83)))
    menos(r, ca(1.56, 70, 90, n=24)); menos(r, ca(3, 81.6, 90, n=32)); pronta(mod(r), "bomba_roda")
    c = mais(ca(9.4, 88, 103), cil(8.4, -20, 7, (100, 49), "z"), prisma(ret(21, 25, 4, (98.5, 49)), -9, 9), prisma(circ(13, (100, 49), 8), -21.9, -18)); menos(c, ca(6.05, 80, 96.9, n=40), ca(3.4, 90, 100.2, n=32), cil(3.6, -30, 0.5, (100, 49), "z", 32))
    pronta(mod(c), "bomba_cotovelo", 0.4)
    T = [(58, 34, 7), (130, 28, 6), (135.5, 32, 7), (136, 74, 6), (104, 75, 5), (86, 56.5, 6), (58, 56, 7)]
    b = prisma([(x, y) for x, y, _ in T], -30.5, -22.4)
    mais(b, *[prisma(casco([p, q], 32), -30.5, -22.4) for p, q in zip(T, T[1:] + T[:1])]); fundido(b, 0.7, 8, 3400)
    aba = prisma([(x, y) for x, y, _ in T], -27.6, -25.6); mais(aba, *[prisma(casco([(*p[:2], p[2] + 1.6), (*q[:2], q[2] + 1.6)], 32), -27.6, -25.6) for p, q in zip(T, T[1:] + T[:1])]); mais(b, aba)
    menos(b, *[cil(2.6, -40, -29.4, c, "z", 20) for c in ((66, 45), (76, 46), (86, 45), (97, 46), (108, 50), (118, 42), (126, 58), (124, 70))], *[cil(2.6, -23.6, -10, c, "z", 20) for c in ((66, 45), (76, 46), (122, 40), (126, 58), (124, 70))])
    menos(b, *[prisma(casco([(x, 36, 1.1), (x, 52, 1.1)], 20), -40, -29.7) for x in (71, 81, 91.5)], caixa(80, 120, 30, 68, -21.95, -10)); menos(b, prisma(circ(13.05, (100, 49), 8), -22.6, -15), cil(3.6, -26, 0, (100, 49), "z", 32)); pronta(mod(b), "bomba_tela")
    can = menos(cb(10, 68.05, 85), cb(8.6, 71, 83.6), cb(2.4, 60, 72, n=32))
    menos(can, caixa(-2, 9, 74, 79, -3, 3)); pronta(mod(can), "regulador")
    pronta(mod(em(Matrix.Translation((14, 73.9, 0)), torno([(0, -3.2)] + [(3.2 * math.sin(math.pi * i / 20), -3.2 * math.cos(math.pi * i / 20)) for i in range(1, 20)] + [(0, 3.2)], 40))), "regulador_esfera")
    pronta(mod(tubo([(14 + 2.9 * math.cos(2 * math.pi * i / 20), 76.4 + i * 6.7 / 90, 2.9 * math.sin(2 * math.pi * i / 20)) for i in range(91)], 0.45, 8)), "regulador_mola")
    e = mais(prisma(ret(22, 21, 2.5, (-18, -12.4)), -7, 7), prisma(ret(5, 14, 1, (-18, -13)), 6, 9)); menos(e, prisma(ret(18, 30, 2, (-18, -23)), -5, 5)); mais(e, caixa(-23, -13, -3, 5.5, -3.2, 3.2), *[caixa(a - 0.4, a + 0.4, -18, -7, -0.4, 0.4) for a in (-22, -18, -14)]); pronta(mod(e), "bomba_conector", 0.4)
    i = mais(prisma(ret(11, 26, 1.5, (-8.6, 36)), 4, 12.5), prisma(ret(7, 9, 1, (-8.6, 21)), 5.5, 11.5)); menos(i, caixa(-11, -6, 28, 46, 11.5, 14)); pronta(mod(i), "bomba_chicote", 0.4)
    for n, dz in {"fio_vermelho": 0, "fio_preto": 2.6, "fio_branco": -2.6}.items():
        z0 = 20.8 + dz; pronta(mod(tubo(suave([(-8.6, 49.2, 8.2 + dz), (-9, 57, 11.5 + dz), (-1, 72, z0), (17, 70, z0), (29, 50, z0), (18, 31, z0), (2, 34, z0), (-2, 45, z0)]), 1.0, 10)), n)
    pl = menos(cb(50, -2.6, -0.1, 0, n=96), cb(36, -5, 2, 0, n=96))
    for q in range(6):
        w = math.pi / 6 + q * math.pi / 3; mais(pl, prisma(casco([(56 * math.sin(w), 56 * math.cos(w), 5), (48 * math.sin(w), 48 * math.cos(w), 8.5)], 32), -2.62, -0.09, "y"))
    menos(pl, *[cb(3.2, -5, 2, 56 * math.cos(math.pi / 6 + q * math.pi / 3), 56 * math.sin(math.pi / 6 + q * math.pi / 3), 24) for q in range(6)])
    pronta(mod(pl), "placa_bomba", 0.3)
    pq = [em(quadro((56 * math.cos(math.pi / 6 + q * math.pi / 3), -2.65, 56 * math.sin(math.pi / 6 + q * math.pi / 3)), (0, -1, 0), (1, 0, 0)), mais(cil(3, -13.5, 0.5, n=32), cil(5, 0, 5, n=32))) for q in range(6)]
    pronta(mod(mais(*pq)), "parafusos_bomba", 0.3)

    tq = prisma(ret(218, 118, 26, (-6, 0)), 0, 86); em(Matrix(((1, 0, 0, 0), (0, 0, 1, FY + 9.7), (0, -1, 0, 0), (0, 0, 0, 1))), tq)
    dentro = prisma(ret(213, 113, 23.5, (-6, 0)), 2.6, 90); em(Matrix(((1, 0, 0, 0), (0, 0, 1, FY + 9.7), (0, -1, 0, 0), (0, 0, 0, 1))), dentro)
    menos(tq, dentro, cil(35, 160, 180, (0, FX), "y"), cil(9, 160, 180, (38, -72), "y")); menos(tq, *[cil(3.3, 160, 180, (56 * math.sin(math.pi / 6 + q * math.pi / 3), 40 - 56 * math.cos(math.pi / 6 + q * math.pi / 3)), "y", 24) for q in range(6)]); pronta(tq, "tanque")
    b = mais(cil(15, 171.9, 174.6, (38, -72), "y"), cil(8.6, 172, 184, (38, -72), "y"), ligar((-72, 182, 38), (-72, 189, 38), 4), ligar((-72, 187, 38), (-93, 213, 38), 0.9), ligar((-94, 216, 30), (-94, 216, 46), 7)); pronta(b, "boia", 0.3)
    # Mangueira com o engate rápido
    q = mais(cil(6.8, -42, -17, (26, 155.4), "z", 48), prisma(ret(20, 13, 3, (26, 155.4)), -38, -26)); menos(q, cil(5.45, -30, -10, (26, 155.4), "z", 40), cil(4.15, -60, -10, (26, 155.4), "z", 40)); pronta(q, "engate", 0.4)
    G = suave([*CX_MANG, tuple(INJ @ V(0, 0, 68)), tuple(INJ @ V(0, 0, 57))], 7); s_ = lambda q: (Vector(q) - Vector(PONTA)).dot(Vector(EIXO))
    no_bico = lambda q, h: q[1] < 80 and s_(q) < h                # pontos que já entraram no bico do adaptador
    h = tubo([(26, 155.4, -42.1)] + [q for q in G if q[2] < -42.2 or q[1] < 145], 5.6, 18)
    menos(h, tubo(G, 2.4, 20), ligar(INJ @ V(0, 0, 50), INJ @ V(0, 0, 69), 4.2, 32), ligar(INJ @ V(0, 0, 40), INJ @ V(0, 0, 56.5), 9)); pronta(h, "mangueira")
    pronta(tubo([(26, 155.4, -40.1)] + [q for q in G if (q[2] < -40.2 or q[1] < 145) and not no_bico(q, 68.1)], 2.28, 20), "gas_mangueira")
    # Gasolina dentro do módulo
    s = mais(ca(2.94, 82.6, 97.2, n=32), ca(2.94, 96, 100.1, n=32), cil(3.5, -25.9, 0.4, (100, 49), "z", 32)); pronta(mod(s), "gas_succao")
    g = torno([(0, 38.2), (15.1, 38.2), (15.1, 78.8), (1.65, 78.8), (1.65, 76.15), (12.75, 76.15), (12.75, 41.85), (8.15, 41.85), (8.15, 38.85), (0, 38.85)]); em(Matrix(((0, 0, 1, 0), (1, 0, 0, 49), (0, 1, 0, 0), (0, 0, 0, 1))), g)
    menos(g, *[em(Matrix.Translation((0, 49, 0)) @ Matrix.Rotation(math.pi / 4 + k * math.pi / 2, 4, "X"), caixa(43.85, 48.15, 11.5, 16, -1.35, 1.35)) for k in range(4)]); pronta(mod(g), "gas_bomba")
    v = mais(cb(2.94, -10.8, 67.95, 14, n=32), ca(2.94, 14, 34.45, n=32), cil(2.14, -39.9, 0, (14, -9.6), "z", 24)); mais(v, ca(16.9, 34.4, 38.1, n=64)); pronta(mod(v), "gas_coluna")
    exportar(f"{SAIDA}/inj-bomba.glb", RELATORIO.format("bomba"), ["escala: flange de 90 mm", "interior da bomba e lugar do regulador", "tanque simplificado"])


QUAIS = [a for a in sys.argv[sys.argv.index("--") + 2:] if a != "depurar"]
for f in (injetor, corpo, motor, bomba):
    if not QUAIS or f.__name__ in QUAIS:
        limpar(); f()
