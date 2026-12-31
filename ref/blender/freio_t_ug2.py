"""Freio traseiro da NS200 UG2 em peças fechadas: pinça de um pistão com suporte (JR131883), pastilhas (36DH4174), disco, pedal com cilindro mestre (JL131990) e reservatório (P39).

Uso: blender -b --python ref/blender/freio_t_ug2.py -- <pinca|disco|mestre|reserva> <saida.glb> <relatorio.json>

Fonte da forma: foto da pinça JR131883 (e DT131826, versão anterior, para o lado), foto das pastilhas 36DH4174, foto do mestre JL131990, foto do reservatório
JG131821, desenho do disco (99rpm e prancha 36) e prancha 36 do catálogo UG2 (pedal). Nada foi extrudado de contorno traçado de foto: cilindros, cascos e prismas
nas posições lidas. Escalas SUPOSTAS: pinça, 98 mm do olhal do eixo ao centro do pistão (raio efetivo da base); mestre, 0,2 mm por px; pastilhas, 54 mm de atrito.
Referencial da pinça e do disco: X tangente para a frente da moto, Y radial para fora, Z para fora da roda, Z = 0 no meio do disco. Pinça: origem no raio
efetivo; disco: no eixo da roda. Mestre e pedal: X frente, Y esquerda, Z cima, origem no pino do garfo da haste. Reservatório: X frente, Z cima, origem no meio.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from solidos import *  # noqa: E402,F403
from abs_ug2 import borda_com_abas, fonica, juntas, rosca, sensor, torx, trapezio  # noqa: E402

QUAL, SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:3]
limpar()


def inter(a, b):
    aplicar(a, "BOOLEAN", operation="INTERSECT", object=b, solver="EXACT"); bpy.data.objects.remove(b)
    assert volume(a) > 100, "interseção vazia"
    return a


def varrido(estacoes, n=36, cheio=0.7):
    """Barra de seção oval que segue uma curva: [((x, y, z), meia-altura, meia-largura), ...], curva lisa entre as estações."""
    P = []
    E4 = [estacoes[0]] + estacoes + [estacoes[-1]]
    cr = lambda a, b, c, d, t: 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
    pl = lambda e: (*e[0], e[1], e[2])
    for k in range(len(estacoes) - 1):
        q = [pl(E4[k + j]) for j in range(4)]
        for t in range(8):
            P.append([cr(q[0][i], q[1][i], q[2][i], q[3][i], t / 8) for i in range(5)])
    P.append(list(pl(estacoes[-1])))
    vs, fs = [], []
    for i, p in enumerate(P):
        a, b = P[max(i - 1, 0)], P[min(i + 1, len(P) - 1)]
        d = Vector((b[0] - a[0], b[1] - a[1], b[2] - a[2])).normalized(); w = Vector((0, 1, 0)); w = (w - d * w.dot(d)).normalized(); u = w.cross(d)
        for j in range(n):
            t = 2 * math.pi * j / n; c, s = math.cos(t), math.sin(t); f = lambda x: math.copysign(abs(x) ** cheio, x)     # oval de cantos cheios
            vs.append(Vector(p[:3]) + u * (p[3] * f(c)) + w * (p[4] * f(s)))
    fs = [list(range(n)), list(range(len(vs) - n, len(vs)))]
    for k in range(len(P) - 1):
        for i in range(n):
            j = (i + 1) % n; fs.append([k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i])
    return malha(vs, fs)


def contrapino(esq, dir_, r=0.95):
    """Arame de meia-cana dobrado: duas pernas (x, z), de cima para baixo, com as faces planas juntas, e um olhal em gota acima delas."""
    topo = esq[0][1]; R = 1.35; c = topo + 2.6
    olho = [(R * math.cos(t), c + R * math.sin(t)) for t in [math.radians(205 - 230 * k / 20) for k in range(21)]]
    P = [Vector((x, 0, z)) for x, z in esq[::-1] + olho + dir_]; vs = []
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); n = Vector((-d.z, 0, d.x))      # para fora: à esquerda de quem anda
        vs += [p + n * (r * math.sin(math.pi * k / 10)) + Vector((0, r * math.cos(math.pi * k / 10), 0)) for k in range(11)]
    fs = [list(range(11)), list(range(len(vs) - 11, len(vs)))] + [[i * 11 + k, i * 11 + (k + 1) % 11, (i + 1) * 11 + (k + 1) % 11, (i + 1) * 11 + k] for i in range(len(P) - 1) for k in range(11)]
    return malha(vs, fs)


def PRISMA_XZ(ob):
    """O contorno dos prismas em y é (z, x); aqui ele foi escrito como (x, z)."""
    ob.data.transform(Matrix(((0, 0, 1, 0), (0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 0, 1)))); ob.data.flip_normals(); return ob


if QUAL == "pinca":
    RP, RB = 15, 20                                   # pistão (30 mm supostos) e bojo
    GA, GB, PINO = (47.5, 17), (-4, -33), (-32.4, 17.8)
    EIXO = (0, -98)

    # Corpo inteiro, em C por cima do disco: bojo do pistão por fora, parede do lado da roda; perfil e contorno de cantos redondos.
    corpo = prisma(casco([(31, 30, 8), (31.5, -14, 8.5), (-15, -17.2, 5.3), (-8, 25, 13)]), -26, 28, "x")
    inter(corpo, prisma(casco([(-10.5, 30, 9.2), (17, 30, 9.5), (20.5, -13, 8.5), (-15.5, -13, 8), (-17.5, 16, 5.5)]), -40, 60))
    menos(corpo, caixa(-60, 60, -60, 23.3, -14.05, 16.5), caixa(-60, 60, -60, 4, 10, 60))
    mais(corpo, solido([(circ(RB), 16.5), (circ(RB), 38.5), (circ(RB - 0.7), 40.6), (circ(RB - 2.4), 42), (circ(RB - 5), 42.6)]))
    mais(corpo, solido([(anel([(0, 0, RB - 0.4), (4, 20, 15)]), 16.8), (anel([(0, 0, RB - 0.4), (4, 20, 15)]), 31), (anel([(0, 0, RB - 1.5), (3, 14, 9)]), 39.5)]))   # o bojo nasce da ponte
    mais(corpo, solido([(anel([(17, 5, 12), (*GA, 8)]), 17), (anel([(17, 5, 12), (*GA, 8)]), 25), (anel([(14, 4, 8), (*GA, 7)]), 27)]))       # orelha curta e larga do pino-guia da frente
    mais(corpo, solido([(anel([(-1, -9, 11), (*GB, 9)]), 30), (anel([(-1, -9, 11), (*GB, 9)]), 40)]))
    mais(corpo, prisma(casco([(-16, 24, 9), (*PINO, 6.6)]), 16.5, 27), prisma(casco([(-16, 24, 9), (*PINO, 6.6)]), -22.3, -14.05))    # orelhas do pino das pastilhas
    d = Vector((0.5, 0.866, 0)).normalized(); a = Vector((9.6, 37, 34.5)); d2 = Vector((0.78, 0.626, 0)).normalized(); b = Vector((29.5, 22.5, 33.4))
    mais(corpo, ligar(a - d * 24, a, 7.8), ligar(b - d2 * 26, b, 7))                        # bossas do sangrador (em cima) e da mangueira (à frente), nos lugares da foto
    for x in (-11, 2.5, 16):                                                                  # três rebaixos rasos nas costas, como na prancha 35
        menos(corpo, prisma(casco([(x, -4, 3), (x, 26, 3)]), -26, -21.6))
    menos(corpo, prisma(casco([(-14.5, 24, 1.3), (-13, 45, 1.3)]), 36.6, 45), prisma(casco([(21, 28, 1.6), (21, 45, 1.6)]), 35.5, 45))
    fundido(corpo, 0.55, 12, 8500)
    # Usinado depois: faces de apoio, alojamento, canais e furos.
    menos(corpo, caixa(-60, 60, -60, 23.3, -14.05, 16.5))
    menos(corpo, cil(RP + 0.1, 10, 37, n=96), cil(17.5, 24, 27, n=96), cil(17.1, 18.9, 20.9, n=96), cone(15.2, 21.6, 17.5, 24.02, n=96))      # rampa: para onde a borracha se deforma
    menos(corpo, cil(4.1, 10, 40, GA, n=40), cil(4.1, 25, 45, GB, n=40), cil(2.65, -30, 30, PINO, n=32))
    menos(corpo, ligar(a, a + d * 14, 8.6), ligar(b, b + d2 * 7, 7.6))
    menos(corpo, ligar(a - d * 9, a + d * 6, 3.35), ligar(b - d2 * 13, b + d2 * 3, 3.4), ligar(b - d2 * 12, (9, 9.5, 35.4), 1.7), ligar(a - d * 8, (4.5, 12.5, 35.4), 1.5))
    pronta(corpo, "corpo_pinca")

    p = menos(cil(RP, 14.05, 34.5, n=96), cil(11, 10, 29, n=96)); pronta(p, "pistao", 0.5)
    pronta(menos(cil(17.45, 24.05, 26.95, n=96), cil(RP + 0.15, 20, 30, n=96)), "vedador")
    pronta(menos(cil(17.05, 18.95, 20.85, n=96), cil(RP + 0.02, 15, 25, n=96)), "guarda_po")

    # Suporte: uma placa só. Olhal embaixo, atrás; a borda da frente sobe reta até o pino-guia; janela para as pastilhas atrás do bojo.
    sup = prisma(casco([(*GB, 9), (28, -30, 7), (62, -16, 4), (79, -92, 5.5), (25, -103, 6), (-8, -79, 5)]), 11, 21)
    mais(sup, prisma(casco([(34, -13, 5.5), (60, -12, 4), (62, -30, 4), (32, -30, 6)]), 11, 20), prisma(casco([(42.6, -12, 6), (42.8, 18, 6.2), (*GA, 7.8), (62, -14, 4)]), 11, 16.4))
    mais(sup, cil(17, 11, 26, EIXO), cil(9.6, 11, 22.5, GB))
    mais(sup, prisma(casco([(-3, -80, 2), (78, -68.5, 2)]), 20, 23.2), prisma(casco([(14, -86, 1.8), (79, -76.5, 1.8)]), 20, 24.4))        # as duas nervuras
    mais(sup, prisma(casco([(26, -104.5, 2.6), (80, -93.8, 2.6)]), 20, 23.6))                 # aba de baixo do canal
    menos(sup, prisma(casco([(-0.5, -51, 4.5), (57.5, -40.5, 4.5), (67.5, -59.5, 4.5), (-1.5, -69.5, 4.5)]), 17, 30))                       # rebaixo raso
    menos(sup, prisma(casco([(25, -93.8, 5), (110, -78.5, 5)]), 15, 40), prisma(casco([(24, -13, 2.4), (75, -6.4, 2.4)]), 15.2, 30))      # canal reto, aberto na frente, e a faixa de cima
    mais(sup, prisma(casco([(13.8, -45.3, 8.6), (25.7, -55.1, 8.6)]), 11, 18.6))
    fundido(sup, 0.55, 7, 7000)
    menos(sup, caixa(-60, 120, -140, 60, 0, 11.1), cil(18, 25.9, 40, EIXO), cil(7.7, 0, 40, EIXO, n=48), prisma(casco([(13.8, -45.3, 7.35), (25.7, -55.1, 7.35)]), 0, 40))
    menos(sup, caixa(36, 70, -6, 40, 16.45, 30), cil(4.02, 0, 50, GA, n=40), cil(4.02, 13, 50, GB, n=40)); pronta(sup, "suporte")
    ins = prisma(casco([(13.8, -45.3, 7.3), (25.7, -55.1, 7.3)]), 12, 23.2); menos(ins, cil(3.05, 0, 40, (14.9, -46), n=32), cil(4.6, 0, 40, (25, -53.6), n=48)); pronta(ins, "inserto_suporte", 0.5)     # peça oblonga de metal, em relevo: o furo grande guia o sensor de roda, o pequeno é do parafuso dele
    sensor("t", (25, -53.6), 9.05, 23.25, (-10.1, 7.6), (0.75, 0.55, 0.3))
    pronta(menos(cil(17, 25.95, 29.8, EIXO), cil(7.7, 20, 40, EIXO, n=48)), "arruela_eixo", 0.6)     # luva clara do olhal: termina onde o braço da balança começa
    pronta(mais(cil(4, 11.2, 30.4, GA, n=40), cil(2.6, 30.3, 31, GA, n=40)), "guia_0", 0.3)
    pronta(menos(solido([(circ(7, GA), 27.1), (circ(7, GA), 28.4), (circ(5.8, GA), 29.8)]), cil(4.15, 20, 40, GA, n=40)), "coifa_guia", 0.2)
    pronta(cil(4, 13.05, 44, GB, n=40), "guia_1", 0.4)
    c = solido([(circ(8.8, GB), 40.05), (circ(8.8, GB), 48.2), (circ(7.8, GB), 49.4)])         # tampa do pino de baixo, com fenda
    menos(c, cil(4.3, 39, 47.6, GB, n=40), caixa(-14, 6, -33.8, -32.2, 48.3, 51)); pronta(c, "capa_guia", 0.2)
    sf = solido([(circ(r, GB), z) for r, z in ((6.2, 23), (7.6, 24), (6.2, 25.2), (7.6, 26.4), (6.2, 27.6), (7.6, 28.8), (7.6, 29.95))])
    menos(sf, cil(4.15, 20, 32, GB, n=40)); pronta(sf, "sanfona")

    # Pastilhas: orelha furada atrás, aba de apoio na frente, bico no meio da borda de fora e borda de dentro côncava, como a pista.
    e = 0.108; T = lambda L: [(x * e, y * e) for x, y in L]
    arco = lambda xa, ya, xb, yb: [(xa + (xb - xa) * k / 10, ya + (yb - ya) * k / 10 + 15 * (1 - (k / 5 - 1) ** 2)) for k in range(11)]     # borda de baixo: um arco só, sem quina
    placa = T([(313, 150), (298, 157), (280, 148), (240, 120), (150, 134), (0, 148), (-40, 152), (-62, 180), (-76, 180), (-96, 154), (-190, 146), (-235, 130), (-250, 35), (-240, 5), (-222, -75), (-206, -112), (-186, -122), *arco(-172, -124, 190, -136), (206, -130), (218, -112), (232, -75), (243, -10), (313, -4)])
    atrito = T([(236, 105), (222, 116), (120, 132), (0, 141), (-120, 138), (-215, 124), (-243, 106), (-244, 60), (-230, 5), (-210, -78), (-192, -108), *arco(-168, -116, 182, -128), (206, -106), (222, -70), (236, 0)])
    def curva(P, voltas=2):                                                                  # quinas em curva, como na foto; os trechos retos ficam
        for _ in range(voltas):
            Q = []
            for A, B in zip(P, P[1:] + P[:1]):
                L = math.dist(A, B); f = min(0.25, 0.9 / L); Q += [(A[0] + f * (B[0] - A[0]), A[1] + f * (B[1] - A[1])), (B[0] - f * (B[0] - A[0]), B[1] - f * (B[1] - A[1]))]
            P = Q
        return P
    placa, atrito = curva(placa), curva(atrito, 3)
    for nome, s in (("pastilha_pistao", 1), ("pastilha_fixa", -1)):
        z = lambda q: s * (q + 3.0)                                                          # folga desenhada de 3 mm em cada lado
        h = sorted((z(7.0), z(11.0)))
        pl = mais(prisma(placa, *h), prisma(casco([(*PINO, 6.2), (-22, 4, 3.5), (-20, 11.5, 4)]), *h)); menos(pl, cil(2.95, -40, 40, PINO, n=40)); pronta(pl, f"{nome}_placa", 0.4)
        pronta(prisma(atrito, *sorted((z(2.0), z(6.98)))), f"{nome}_atrito", 0.5)

    pino = mais(cil(2.5, -25, 30.5, PINO, n=32), cil(3.6, 30.4, 32.4, PINO, n=32))
    TR = lambda z: [(PINO[0] - 9 + 14 * t / 12, PINO[1] + 3.2 * math.sin(t * math.pi / 4) * (1 if t < 9 else 0.4) + 3.2, z) for t in range(13)]
    menos(pino, tubo(TR(28.8), 0.95), tubo(TR(-23.8), 0.95)); pronta(pino, "pino", 0.2)
    pronta(tubo(TR(28.8), 0.7), "trava_0"); pronta(tubo(TR(-23.8), 0.7), "trava_1")
    mola = menos(prisma([(-12, 20.5), (-7, 22), (12, 22), (18, 20.8), (18, 20.1), (12, 21.3), (-7, 21.3), (-12, 19.8)], -13, 14), caixa(-6, -3, 15, 25, -9, 9), caixa(5, 8, 15, 25, -9, 9))
    pronta(mola, "mola")
    ap = prisma([(29.6, -6.3), (35.2, -5.6), (35.2, 14), (34.6, 14), (34.6, -5), (29.6, -5.7)], 9, 16); pronta(ap, "chapinha")      # chapa em que a aba da pastilha se apoia
    sg = mais(ligar(a - d * 8, a + d * 3, 3.2), ligar(a + d * 0.1, a + d * 5, 5.2, 6), ligar(a + d * 4, a + d * 16, 2.6)); pronta(sg, "sangrador", 0.25)
    cp = solido([(circ(4.6), 0), (circ(4.9), 2.5), (circ(3.9), 3.2), (circ(4.3), 5.5), (circ(3), 9.6)]); menos(cp, cil(2.7, -1, 8.2, n=32))
    cp.data.transform(Matrix.Translation(a + d * 8.2) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4()); pronta(cp, "capa_sangrador", 0.2)
    c2 = b + d2 * 3.4; bj = mais(ligar(b + d2 * 0.1, b + d2 * 6.6, 6.2), ligar(b + d2 * 6.5, b + d2 * 11, 5.2, 6), ligar(c2 + Vector((0, 0, 3)), (37.5, 17, 48), 3.2)); pronta(bj, "banjo", 0.35)
    exportar(SAIDA, REL, ["diâmetro do pistão e escala da pinça", "corpo numa peça só", "alojamento, vedadores e canais", "largura axial, dedo e dorso do lado da roda", "espessura e degraus do suporte", "comprimento das pastilhas", "folga desenhada de 3 mm"])

elif QUAL == "disco":
    # Disco redondo e miolo preto com seis abas, pela foto 00515315 com a perspectiva desfeita: escala pela borda (230 mm). O círculo dos parafusos deu raio 61,4, o dos apoios do cubo é 61.
    # FASE põe os parafusos nos apoios da roda como a página a monta: o ângulo da pinça (fato freio.t.angulo_pinca) conta a partir da frente; o cubo, a partir de cima.
    FASE = (math.pi - 1.42) % (math.pi / 3); AP = [FASE + 2 * math.pi * i / 6 for i in range(6)]; em = lambda r, a: (r * math.cos(a), r * math.sin(a))
    pista = menos(cil(115, -2, 2, n=240), cil(77, -5, 5, n=160))
    menos(pista, juntas([cil(3.1, -5, 5, em((105.5, 94, 105.5, 87.5, 99.5, 87.5)[i % 6], FASE + 2 * math.pi * i / 36), n=20) for i in range(36)])); pronta(pista, "disco", 0.3, segmentos=1)
    mi = menos(cil(76.95, -2, 1.7, n=200), prisma(borda_com_abas(69.6, 6, FASE, trapezio(53.6, 6.9, 0.5, 0.8), 15), -5, 5), juntas([cil(3.2, -5, 5, em(61, a), n=32) for a in AP])); pronta(mi, "miolo_disco", 0.3, segmentos=1)
    for i, t in enumerate(AP):                                                                 # M6 de cabeça cilíndrica (foto 00531668)
        c = em(61, t); q = mais(rosca(2.95, -14, 1.9, 1.0, c, 20), cil(5, 1.75, 5.5, c, n=40)); menos(q, torx(2.2, 3.2, 7, c)); pronta(q, f"parafuso_disco_{i}", 0.3, segmentos=1)
    # Roda fônica nas três orelhas do cubo, em volta do rolamento (prancha 34, itens 20 e 21).
    FF = math.pi - 1.42
    fonica("fonica_t", 6.05, 56.4, 38.5, 48, 41.8, 53.8, 3.0, 3, 32.4, 3.2, 6.8, 15, FF)
    for i in range(3):
        c = em(32.4, FF + 2 * math.pi * i / 3); q = mais(cil(2.6, -4.5, 8.2, c, n=32), solido([(circ(5.2, c, 28), 8.1), (circ(5.2, c, 28), 9.6), (circ(3.6, c, 28), 10.9)])); menos(q, caixa(c[0] - 2.6, c[0] + 2.6, c[1] - 0.6, c[1] + 0.6, 9, 12), caixa(c[0] - 0.6, c[0] + 0.6, c[1] - 2.6, c[1] + 2.6, 9, 12)); pronta(q, f"parafuso_fonica_{i}")
    exportar(SAIDA, REL, ["diferença de altura entre a pista e o miolo", "espessura da roda fônica", "encaixe da cabeça dos parafusos"])

elif QUAL == "mestre":
    RM, PIV = 7, (37.5, -25)                          # pivô do pedal em (x, y); z = 0
    # Corpo do cilindro: boca embaixo, saída em cima, duas orelhas furadas na frente e o bico do reservatório atrás.
    corpo = solido([(circ(11.4), 24), (circ(11.6), 36.5), (circ(10.4), 38.5), (circ(10), 58), (circ(9.8), 90), (circ(9.2), 106)])
    for z in (48, 83):
        mais(corpo, prisma(casco([(z, 17, 5.6), (z + 1, 4, 8)]), -3.5, 3.5, "y"))
    mais(corpo, prisma(casco([(50, 9, 3), (81, 9, 3), (81, 13, 2), (50, 13, 2)]), -2.6, 2.6, "y"))
    mais(corpo, ligar((-4, 0, 61.8), (-17, 0, 61.8), 6.6), ligar((-8, 0, 61.8), (-13, 0, 61.8), 8))
    mais(corpo, prisma(casco([(70, 0, 5), (86, 0, 5)]), -10.8, 10.8, "y"))                    # almofadas em relevo dos lados
    fundido(corpo, 0.5, 5, 5500)
    menos(corpo, cil(RM + 0.05, 10, 99, n=96), cil(8.6, 20, 30, n=72), cil(4.6, 95, 110, n=48), cil(20, 105.9, 112), caixa(-60, 60, -60, 60, 0, 24.2))
    menos(corpo, ligar((-9.3, 0.17, 61.83), (-5.9, 0.17, 61.83), 0.6), ligar((-20, 0, 61.8), (-8.6, 0, 61.8), 4))
    for z in (48, 83):
        menos(corpo, cil(3.1, -12, 12, (z, 17), eixo="y", n=32))
    pronta(corpo, "corpo_mestre")
    # Cotovelo do reservatório, que sobe, e a braçadeira da mangueira.
    cv = lambda a, b: [(a, 0, 61.8), (-14, 0, 61.8)] + [(-16.5 - 6 * math.sin(k * math.pi / 16), 0, 67.8 - 6 * math.cos(k * math.pi / 16)) for k in range(9)] + [(-22.5, 0, 74), (-22.5, 0, b)]
    pronta(menos(tubo(cv(-9, 82), 3.9, 28), tubo(cv(-8, 83), 2, 20)), "cotovelo", 0.3)
    br = mais(menos(cil(7, 74, 79, (-22.5, 0)), cil(6.1, 70, 82, (-22.5, 0))), caixa(-33, -28.9, -2.4, 2.4, 74.4, 78.6)); pronta(br, "bracadeira_mestre", 0.3)
    pronta(mais(cil(4.4, 99.3, 106.5, n=40), cil(7.4, 106.05, 112.5), cil(5.8, 112.4, 118, n=6), ligar((0, 0, 109.4), (14, 0, 109.4), 3.1)), "banjo_mestre", 0.35)
    # Pistão com dois lábios, mola, coifa e haste com porca e garfo.
    p = cil(6.8, 31, 61); menos(p, menos(cil(9, 57.1, 60.3), cil(4.2, 50, 65, n=64)), menos(cil(9, 38, 40.6), cil(4.2, 30, 45, n=64)), cone(5.4, 30.9, 2.7, 34), esfera(2.85, (0, 0, 34.4))); pronta(p, "pistao_mestre", 0.3, segmentos=1)
    pronta(menos(solido([(circ(6.8), 57.15), (circ(6.98), 60.25)]), cil(4.25, 50, 65)), "labio_0"); pronta(menos(cil(6.95, 38.05, 40.55), cil(4.25, 30, 45)), "labio_1")
    pronta(tubo([(5 * math.cos(t * math.pi / 8), 5 * math.sin(t * math.pi / 8), 61.9 + 36.2 * t / 112) for t in range(113)], 0.75), "mola_mestre")
    hs = mais(cil(2.5, 14, 34.2, n=32), esfera(2.55, (0, 0, 34.4)), cil(5, 17.1, 19.6, n=6))
    gf = menos(cil(7, -7.5, 17), menos(caixa(-9, 9, -9, 9, -9, 0), cil(6.95, -10, 10, eixo="y"))); menos(gf, caixa(-20, 20, -3.3, 3.3, -20, 11), cil(3.05, -20, 20, eixo="y", n=32)); mais(hs, gf); pronta(hs, "haste", 0.6, segmentos=1)
    pronta(menos(solido([(circ(4.2), 19.7), (circ(4.4), 20.4), (circ(6.8), 23.9), (circ(6.8), 27.4)]), cil(2.62, 15, 35, n=32)), "coifa_haste", 0.2)     # coifa cônica da haste
    pg = mais(cil(3, -12.4, 8, eixo="y", n=32), cil(4.6, 7.2, 9, eixo="y", n=32)); menos(pg, cil(1.15, -9, 9, (0, -10), n=20)); pronta(pg, "pino_garfo", 0.3)
    # Contrapino do pino do garfo, com o olhal para cima e as pernas abertas em volta do pino (manual de serviço, p. 12-9 e 12-17).
    abre = lambda k: [(k * 0.05, 3.5), (k * 0.05, 0), (k * 0.05, -3.3), (k * 0.5, -4.5), (k * 2.3, -5), (k * 4.2, -3.9), (k * 5, -1.8)]
    ct = contrapino(abre(-1), abre(1)); ct.data.transform(Matrix.Translation((0, -10, 0))); pronta(ct, "contrapino")
    # Eixo do pedal: passa pelo quadro e leva o braço curto que empurra o garfo da haste.
    cy = lambda r, y0, y1, n=72: cil(r, y0, y1, (0, PIV[0]), eixo="y", n=n)
    ex = mais(cy(7.5, -38, 46), prisma(casco([(0, PIV[0], 11), (0, 0, 6.2)]), -3, 3, "y"), cy(11.5, -6, 6)); fundido(ex, 0.5, 4, 3000)
    menos(ex, cil(3.1, -20, 20, eixo="y", n=32)); pronta(ex, "eixo_pedal")
    # Pedal: cubo com abraçadeira partida em bloco, tubo comprido para dentro, gancho da mola, braço quase reto e anguloso, sapata pequena para fora.
    x0 = PIV[0]; Y0 = PIV[1] - 5
    pd = varrido([((x0 - 2, Y0, 0), 10, 5.2), ((x0 + 40, Y0 - 1, -7), 8.2, 4.8), ((x0 + 90, Y0 - 3, -17), 6.8, 4.5), ((x0 + 136, Y0 - 5, -26.5), 6, 4.5), ((x0 + 150, Y0 - 6, -29), 5, 5)], cheio=0.35)
    mais(pd, cy(13, Y0 - 5.5, Y0 + 6.5), cy(10.6, Y0, -6.7), caixa(x0 - 22, x0, Y0 - 5.5, Y0 + 6.5, -9.5, 9.5))
    mais(pd, prisma([(x0 + 135, Y0 - 32), (x0 + 156, Y0 - 32), (x0 + 156, Y0 - 1), (x0 + 135, Y0 - 1)], -33, -24.5))
    mais(pd, ligar((x0 + 6, -11, 5), (x0 + 20, -11, 9), 2.6), ligar((x0 + 20, -11, 8), (x0 + 20, -11, 15), 2.2), ligar((x0 + 20, -11, 14.4), (x0 + 15.5, -11, 15.2), 2.2))     # gancho
    menos(pd, varrido([((x0 + 24, Y0 - 5.6, -4.2), 3.2, 2.2), ((x0 + 60, Y0 - 6.6, -11), 2.8, 2.2), ((x0 + 122, Y0 - 9, -23.6), 2.2, 2.2)], cheio=0.4))    # canal ao longo do braço
    fundido(pd, 0.55, 3, 7000)
    Yp = Y0 + 0.5
    menos(pd, cy(7.6, -60, 20), caixa(x0 - 40, x0 - 5, -60, 20, -1.3, 1.3), cil(3.1, -40, 40, (x0 - 15.5, Yp), n=32))
    for k in range(4):
        menos(pd, caixa(x0 + 137 + 5 * k, x0 + 138.8 + 5 * k, Y0 - 60, Y0 + 20, -25.8, -10))                              # estrias da sapata
    pronta(pd, "pedal")
    pronta(mais(cil(3, -13, 9.8, (x0 - 15.5, Yp), n=32), cil(5, 9.7, 14.5, (x0 - 15.5, Yp), n=6)), "parafuso_pedal", 0.3)
    mv = [(x0 + 10.4 * math.cos(t * math.pi / 10), 9 + 24 * t / 90, 10.4 * math.sin(t * math.pi / 10)) for t in range(91)]
    pronta(tubo([(x0 + 40, 8.6, 9), (x0 + 24, 8.8, 5)] + mv + [(x0 - 10, 33.4, -14), (x0 - 10, 33.6, -30)], 1.3), "mola_pedal")
    exportar(SAIDA, REL, ["escala do mestre (0,2 mm por px)", "interior do mestre: pistão, lábios, mola e furo do reservatório", "curso do pedal", "comprimentos do pedal e do braço (razão 4 suposta)", "lugar exato da mola de retorno"])

elif QUAL == "avulsas":
    # Contrapino novo, como na prancha 35 da UG2 (item 16): pernas quase juntas, uma mais comprida. Fio de 2 e comprimento de 15 supostos.
    pronta(contrapino([(-0.05, 0), (-0.05, -6), (-0.15, -15)], [(0.05, 0), (0.05, -6), (1.1, -16.5)]), "contrapino_novo")
    # Presilha da mangueira (foto na prancha 39 do catálogo de 2019, item 19): dois grampos em C numa peça só, um de boca para baixo e outro de boca para o lado.
    Px = lambda c, h=4: PRISMA_XZ(prisma(c, -h, h, "y"))
    e = Px(casco([(0, 0, 7.8), (-6.6, -10, 0.9), (6.6, -10, 0.9)]))                                  # grampo maior: arco e duas pernas que afinam
    mais(e, Px(casco([(11.5, 6.6, 5.0), (12, 7.5, 5)])), Px(casco([(11, 10.2, 1.5), (18, 8.6, 1.2)])), Px(casco([(11.5, 3.0, 1.4), (16.5, 3.2, 1.1)])), Px(casco([(5, 4, 2.6), (9, 6, 3.2)])))
    menos(e, cil(5.1, -9, 9, eixo="y"), Px([(-3.4, 0), (3.4, 0), (5.6, -14), (-5.6, -14)], 9), Px(casco([(12, 6.4, 2.7), (12.4, 6.2, 2.7)]), 9), Px(casco([(13, 6.1, 1.9), (25, 5.8, 1.9)]), 9))
    pronta(e, "presilha", 0.5)
    exportar(SAIDA, REL, ["fio e comprimento do contrapino", "escala da presilha (vão de 10 mm) e direção do grampo menor"])
else:
    tp = cil(26, 8, 24.5, n=144)
    for i in range(24):
        t = 2 * math.pi * i / 24; menos(tp, cil(1.5, 5, 21.5, (26.4 * math.cos(t), 26.4 * math.sin(t)), n=16))
    menos(tp, cil(24, 0, 20.5, n=96)); pronta(tp, "tampa_reserva", 0.6, segmentos=1)
    # Copo translúcido: gargalo com nervuras e rosca, fundo arredondado; aba em pé e bico do mesmo lado, como na foto.
    d = Vector((0.8, 0, -0.6)); f = Vector((8, 0, -20))
    cp = solido([(circ(10), -29), (circ(17), -27.4), (circ(21), -23.5), (circ(23), -17), (circ(23.4), -6), (circ(23.4), 5.6), (circ(23.2), 18)])
    mais(cp, ligar(f, f + d * 26, 4.6), prisma(casco([(-7, 18, 3), (4, 18, 3), (3, 42, 2.4), (-7.5, 42, 2.4)]), -2.3, 2.3, "y")); fundido(cp, 0.6, 4, 3500)
    menos(cp, solido([(circ(8), -27), (circ(16), -25.4), (circ(19.2), -22.6), (circ(21), -16.6), (circ(21.4), -6), (circ(21.4), 30)]), ligar(f, f + d * 30, 2.6), prisma(casco([(-2, 34, 4), (-2, 36, 4)]), -10, 10, "y"), caixa(27, 31.5, -5, 5, 3.4, 12))
    mais(cp, *[menos(cil(rr, z - 0.9, z + 0.9, n=72), cil(22.3, z - 3, z + 3, n=48)) for rr, z in ((24.6, -8), (25, -2.5), (25.4, 3), (23.85, 8), (23.85, 11.5), (23.85, 15))])
    pronta(cp, "copo_reserva")
    pronta(solido([(circ(7.7), -26.7), (circ(15.7), -25.1), (circ(18.9), -22.4), (circ(20.7), -16.5), (circ(21.2), -6), (circ(21.2), 4)]), "fluido_reserva")
    c = f + d * 21.5
    br = menos(cil(7, -2.4, 2.4), cil(6.1, -5, 5)); mais(br, caixa(6.6, 11, -2.4, 2.4, -2, 2)); br.data.transform(Matrix.Translation(c) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4()); pronta(br, "bracadeira_reserva", 0.3)
    exportar(SAIDA, REL, ["escala do reservatório (0,2 mm por px)", "nível do fluido"])
