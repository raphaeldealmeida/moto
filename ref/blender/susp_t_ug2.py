"""Suspensão traseira da NS200 UG2 em peças fechadas: amortecedor (JL122006), balança (JL122013), trecho do quadro e roda (P40).

Uso: blender -b --python ref/blender/susp_t_ug2.py -- <amortecedor|balanca|quadro|roda> <saida.glb> <relatorio.json>

Fonte da forma: fotos do amortecedor JL122006 (Promart e Mercado Livre) e JF122134 (Crosland), desenhos da balança JL122013 (99rpm, BikeAparts)
e pranchas 28 (BS IV) e 26 (UG2). Escala do amortecedor: olho a olho de 308 mm (0,3 m do fato monoshock.comprimento, com a roda no fim da extensão).
As duas pranchas mostram a ponta dourada, a do reservatório, embaixo, presa à balança; a ponta preta, a da haste, em cima, presa ao quadro.
O reservatório fica para o lado do eixo do olhal (o parafuso é transversal), do lado direito da moto: na foto deitada o furo aponta para quem olha
e o reservatório está atrás do corpo; nas duas pranchas ele aparece do lado das peças 18 e 19, oposto ao da corrente.
Nada foi extrudado de contorno traçado de foto: são cilindros, cascos e seções com as proporções lidas nas fotos.
Supostos: todo o interior do amortecedor, larguras e espessuras da balança, o quadro e a roda (formas simples).
Referenciais (mm). Amortecedor: Z do olhal de baixo para o de cima, X para a frente, Y para a esquerda, origem no olhal de baixo.
Balança: origem no pivô, X para a frente (do eixo da roda para o pivô), Z para cima. Quadro: origem no pivô, X para a frente, Z para cima (moto). Roda: origem no eixo.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from solidos import *  # noqa: E402,F403

QUAL, SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:3]
limpar()
_pronta = pronta
pronta = lambda ob, nome, bisel=0.0: _pronta(ob, nome, bisel, segmentos=2)      # arquivo mais leve
furo = lambda ob, r, h0, h1, c=(0, 0), eixo="z", n=48: menos(ob, cil(r, h0, h1, c, eixo, n))


def torno(perfil, eixo="z", n=72):
    """Sólido de revolução de um perfil fechado [(raio, altura), ...] que não toca o eixo."""
    m = len(perfil); vs = []
    for i in range(n):
        a = 2 * math.pi * i / n; c, s = math.cos(a), math.sin(a)
        vs += [(r * c, r * s, h) if eixo == "z" else (r * s, h, r * c) for r, h in perfil]
    return malha(vs, [[i * m + k, i * m + (k + 1) % m, ((i + 1) % n) * m + (k + 1) % m, ((i + 1) % n) * m + k] for i in range(n) for k in range(m)])


# Cilindros com eixo em Y usam contorno (z, x).
if QUAL == "amortecedor":
    L0, LARG, YR = 308, 12, -66                                   # comprimento de referência, meia largura do olhal, eixo do reservatório (para a direita)

    def bucha(nome, z):
        pronta(menos(cil(11.9, -LARG, LARG, (z, 0), "y", 64), cil(8.05, -20, 20, (z, 0), "y", 48)), f"bucha_borracha_{nome}", 0.4)
        pronta(menos(cil(8, -LARG - 0.7, LARG + 0.7, (z, 0), "y", 48), cil(5.1, -20, 20, (z, 0), "y", 48)), f"bucha_aco_{nome}", 0.3)

    # Cabeça dourada: olhal, garganta com nervuras, copo do tubo e braço até o reservatório.
    c = cil(18, -LARG, LARG, (0, 0), "y")
    mais(c, solido([(anel([(-6, 0, 11.5), (6, 0, 11.5)]), 4), (anel([(-7, 0, 12), (7, 0, 12)]), 20), (anel([(-3, 0, 23), (3, 0, 23)]), 32), (anel([(0, 0, 28.5), (0, 0.01, 28.5)]), 40), (anel([(0, 0, 28.5), (0, 0.01, 28.5)]), 59.5)]))
    for x in (-1, 1):                                             # nervuras em V nas duas faces, do olhal até a borda do copo, e uma de cada lado
        for y in (-1, 1):
            mais(c, ligar((x * 14.5, y * 8.5, 4), (x * 27.5, y * 3, 52), 3.6))
        mais(c, ligar((x * 15, 0, 6), (x * 22, 0, 46), 5))
    for y in (-1, 1):
        mais(c, ligar((0, y * 9, 14), (0, y * 25.5, 46), 5))
    mais(c, solido([(circ(20), 53), (circ(30), 54), (circ(30), 58), (circ(28.5), 59.5)]))          # lábio do copo
    # Ponte até o reservatório: chapa larga com duas nervuras altas, colada nos dois corpos.
    mais(c, prisma(casco([(0, -16, 15), (0, YR + 6, 12)]), 31, 44))
    for x in (-1, 1):
        mais(c, ligar((x * 14, -14, 46), (x * 11, YR + 12, 46), 4), ligar((x * 14, -10, 31), (x * 10, YR + 10, 27), 4))
    mais(c, solido([(circ(16, (0, YR)), 18), (circ(20.5, (0, YR)), 21), (circ(22.5, (0, YR)), 26), (circ(22.5, (0, YR)), 34), (circ(21, (0, YR)), 94)]))
    for x in (-1, 1):                                             # moldura em relevo nas faces da frente e de trás (sem o nome do fabricante)
        mais(c, prisma(casco([(YR - 6, 36, 3), (YR + 6, 36, 3), (YR - 6, 84, 3), (YR + 6, 84, 3)]), *sorted((x * 15, x * 23.6)), "x"))
    fundido(c, 0.6, 5, 12500)
    for x in (-1, 1):
        menos(c, prisma(casco([(YR - 4.6, 37.5, 2), (YR + 4.6, 37.5, 2), (YR - 4.6, 82.5, 2), (YR + 4.6, 82.5, 2)]), *sorted((x * 22.3, x * 30)), "x"))
        menos(c, caixa(*sorted((x * 16.2, x * 30)), -30, 30, -30, 9))                                  # olhal de laterais achatadas
        menos(c, prisma(casco([(-5, 0, 2.5), (5, 0, 2.5), (-4, -7, 2.5), (4, -7, 2.5)]), *sorted((x * 15, x * 30)), "x"))      # rebaixo da face
    for z in (48, 60, 72):                                        # três cavas de lado, como na foto
        menos(c, ligar((-9, YR - 23.2, z), (9, YR - 23.2, z), 3.2))
    menos(c, caixa(-60, 60, LARG, 40, -30, 15), caixa(-60, 60, -40, -LARG, -30, 15))               # faces do olhal
    furo(c, 12, -30, 30, eixo="y", n=64); furo(c, 20.05, 52, 70, n=96); furo(c, 17, 46, 60, n=96)
    furo(c, 18, 26, 120, (0, YR), n=96); menos(c, caixa(-40, 40, -120, -40, 93, 130)); menos(c, caixa(-60, 60, -40, 60, 59.2, 90))
    furo(c, 3.5, 36, 48, n=32); menos(c, ligar((0, 1, 38.5), (0, YR, 38.5), 3.2)); pronta(c, "corpo")
    pronta(menos(solido([(circ(21.2, (0, YR)), 93.05), (circ(21.2, (0, YR)), 98), (circ(19.5, (0, YR)), 100.5)]), cil(4, 98.5, 120, (0, YR), n=6)), "tampa_reservatorio", 0.4)
    pronta(cil(17.9, 66, 74, (0, YR), n=96), "pistao_flutuante", 0.5)
    bucha("baixo", 0)
    pronta(menos(cil(20, 52.05, 186, n=96), cil(17, 40, 200, n=96)), "tubo", 0.3)
    a = menos(solido([(circ(28.5), 60), (circ(33), 61.5), (circ(33), 71), (circ(31), 76)]), cil(20.1, 50, 90, n=96))
    for k in range(8):                                            # entalhes da chave de regulagem
        t = 2 * math.pi * k / 8; menos(a, cil(4, 50, 69, (34 * math.cos(t), 34 * math.sin(t)), n=24))
    pronta(a, "anel_mola", 0.5)
    pronta(menos(solido([(circ(16.95), 176), (circ(16.95), 184), (circ(14), 185.8)]), cil(6.1, 170, 200, n=48)), "guia_haste", 0.3)
    # Daqui para cima anda com o olhal de cima (desenhado no comprimento de referência).
    pronta(mais(cil(6, 147, 272, n=48), cil(9.5, 142, 147.9, n=6)), "haste", 0.4)
    p = menos(cil(16.9, 149, 161, n=96), cil(6.05, 140, 170, n=48))
    for k in range(6):
        t = 2 * math.pi * (k + 0.5) / 6; furo(p, 2.4, 140, 170, (11.4 * math.cos(t), 11.4 * math.sin(t)), n=24)
    menos(p, menos(cil(20, 153.4, 156.6, n=96), cil(15.6, 150, 160, n=96))); pronta(p, "pistao", 0.35)
    pronta(menos(cil(16.95, 153.45, 156.55, n=96), cil(15.65, 150, 160, n=96)), "vedacao_pistao")
    pronta(menos(solido([(circ(8.5), 231), (circ(12), 234), (circ(10.5), 238), (circ(13.5), 242), (circ(14), 250)]), cil(6.1, 220, 260, n=48)), "batente", 0.4)
    pronta(menos(solido([(circ(23), 250.05), (circ(23), 252.5), (circ(34.5), 252.5 + 0.01), (circ(34.5), 256.5), (circ(22), 258)]), menos(cil(40, 249, 252.4, n=96), cil(23, 240, 260, n=96)), cil(6.1, 240, 270, n=48)), "prato", 0.4)
    o = mais(cil(17, -LARG, LARG, (L0, 0), "y"), solido([(circ(12.5), 258.05), (circ(12), 262), (circ(9.5), 265), (circ(9.5), 292), (circ(11), 300)]))
    fundido(o, 0.55, 5, 6000); menos(o, caixa(-40, 40, LARG, 40, 280, 340), caixa(-40, 40, -40, -LARG, 280, 340), caixa(-40, 40, -40, 40, 240, 258.1))
    furo(o, 12, -30, 30, (L0, 0), "y", 64); furo(o, 6.05, 240, 272.5, n=48); pronta(o, "olhal_cima"); bucha("cima", L0)
    exportar(SAIDA, REL, ["todo o interior: haste, pistão com furos, guia, pistão flutuante e canal até o reservatório", "diâmetro da haste (12 mm) e do tubo por dentro (34 mm)", "largura dos olhais (24 mm)"])

elif QUAL == "balanca":
    OX, OZ = -222, 83                                             # fatos monoshock.dist_pivo e altura_balanca
    LB = 553                                                      # fato balanca.comprimento
    ret = lambda y, z, l, a, r: anel([(y - l + r, z - a + r, r), (y + l - r, z - a + r, r), (y + l - r, z + a - r, r), (y - l + r, z + a - r, r)], 64)
    b = None
    for s in (-1, 1):
        # Tubo retangular em seções [x, y do centro, z do centro, meia largura, meia altura], de trás para a frente.
        SEC = [(-603, 108, 2, 15, 26), (-480, 108, 2, 15, 27), (-330, 106, 1, 15, 29), (-200, 101, 0, 15, 30), (-90, 95, 0, 14.5, 26), (-30, 92.5, 0, 14, 21), (0, 92, 0, 14, 18)]
        viga = solido([(ret(s * y, z, l, a, 5), x) for x, y, z, l, a in SEC], "x"); mais(viga, cil(23, *sorted((s * 77, s * 107)), eixo="y"))
        b = mais(b, viga) if b else viga
    # Travessa de chapa dobrada entre os braços: em cima, uma chapa que sobe até os braços; atrás, uma parede alta em U para o pneu; por baixo, oca.
    fr = lambda y: -130 + 104 * (abs(y) / 92) ** 2.2; tr = lambda y: -226 - 160 * max(0.0, (abs(y) - 30) / 62) ** 2.6
    def topo(y):
        u = min(1.0, max(0.0, (abs(y) - 34) / 34)); return 4.5 + 17 * u * u * (3 - 2 * u)
    Y = [-92 + 4 * k for k in range(47)]
    faixa = lambda x0, x1, z0, z1: [(z0, x0), (z1 - 4, x0), (z1 - 1.2, x0 + 1.2), (z1, x0 + 4), (z1, x1 - 4), (z0, x1)]
    t = solido([(faixa(tr(y), fr(y), -29, topo(y)), y) for y in Y], "y")
    menos(t, solido([(faixa(tr(y) + 5, fr(y) - 5, -40, topo(y) - 5), y) for y in Y if abs(y) < 66], "y")); mais(b, t)
    mais(b, solido([([(-6, tr(y) - 1.6), (-1, tr(y) - 1.6), (-1, tr(y) + 3), (-6, tr(y) + 3)], y) for y in Y if abs(y) < 74], "y"))          # vinco da parede
    # Orelhas soldadas de lado e em cima (paralama, protetor da corrente, freio) e a chapa em L sobre a borda da travessa.
    for x, y, z, a in ((-330, 106, 29, 16), (-425, 108, 27, 20), (-300, -105, 29, 18), (-400, -107, 28, 22), (-560, -100, 27, 16), (-500, -116, 27, 13)):
        mais(b, prisma(casco([(z - 3, x - 5, 5), (z - 3, x + 5, 5), (z + a, x, 7.5)]), y - 2.2, y + 2.2, "y"))
    mais(b, prisma(casco([(-22, -480, 9), (-46, -486, 8)]), 98, 103, "y"), caixa(-222, -196, 60, 84, 17, 23))
    fundido(b, 1.1, 4, 13000)
    for s in (-1, 1):
        menos(b, caixa(-620, -594.9, *sorted((s * 97, s * 119)), -20, 24)); furo(b, 16, *sorted((s * 60, s * 120)), eixo="y")
        menos(b, prisma(casco([(0, -LB + 14, 9), (0, -LB - 14, 9)]), *sorted((s * 60, s * 140)), "y"))    # rasgo do eixo
        menos(b, caixa(-620, -503, *sorted((s * 121.6, s * 140)), -40, 25.5))
    PF = [(0, 0, 27), (-90, 0, 32)]; larg = lambda d: casco([(z, x, r + d) for x, z, r in PF] + [(0, -190, 36 + d)])
    menos(b, menos(prisma(larg(0.8), 80.4, 104.6, "y"), prisma(larg(-4.8), 60, 130, "y"), caixa(-320, -196, 60, 130, -80, 80)))      # vão da guia da corrente
    menos(b, caixa(-224, -146, -26, 26, 3.9, 60), caixa(-252, -225, -26, 26, -40, 30))
    for x, y, z in ((-330, 106, 45), (-425, 108, 47), (-300, -105, 47), (-400, -107, 50), (-560, -100, 43), (-500, -116, 40), (-486, 100, -46)):
        furo(b, 3.2, y - 9, y + 9, (z, x), "y", 24)
    pronta(b, "balanca")
    # Suporte do amortecedor: base, duas orelhas altas de chapa e as abas que descem pela parede da travessa, do lado do pneu.
    sp = mais(prisma(casco([(-222, 21, 3), (-222, -21, 3), (-152, 21, 3), (-152, -21, 3)]), 4, 8), caixa(-229.5, -222, -24, 24, -9, 8), caixa(-229.5, -225.1, -24, -8, -25, 0))
    for y in (-16.5, 16.5):
        mais(sp, prisma(casco([(OZ, OX, 15), (6, -220, 3), (6, -154, 3)]), y - 3, y + 3, "y"))
    menos(sp, caixa(-225, -142, -40, 40, -40, 4)); furo(sp, 5.15, -30, 30, (OZ, OX), "y")
    for y in (-16.5, 16.5):
        furo(sp, 5, y - 5, y + 5, (30, -200), "y", 24)            # alívio da chapa
    pronta(sp, "suporte_amortecedor", 0.6)
    q = mais(cil(5, -24, 22, (OZ, OX), "y"), cil(8, -30, -23.9, (OZ, OX), "y")); furo(q, 4, -31, -26, (OZ, OX), "y", 6); mais(q, cil(8, 19.6, 27, (OZ, OX), "y", 6)); pronta(q, "parafuso_baixo", 0.4)
    # Pivô: eixo, luvas, rolamentos e espaçador central.
    ex = mais(cil(8, -134, 134, eixo="y"), cil(12.5, 125.2, 134, eixo="y", n=6)); pronta(ex, "eixo_pivo", 0.6)
    pronta(cil(12.5, -133, -125.2, eixo="y", n=6), "porca_pivo", 0.6); menos(PECAS[-1], cil(8.05, -140, -120, eixo="y"))
    pronta(menos(cil(12, -75.5, 75.5, eixo="y"), cil(8.1, -90, 90, eixo="y")), "espacador_central", 0.4)
    for n, s in (("e", 1), ("d", -1)):
        y = lambda a, c: sorted((s * a, s * c))
        pronta(menos(cil(11.9, *y(75.6, 112.5), eixo="y"), cil(8.1, -140, 140, eixo="y")), f"luva_{n}", 0.3)
        pronta(menos(cil(15.95, *y(80, 104), eixo="y"), cil(12, -140, 140, eixo="y")), f"rolamento_{n}", 0.4)
        pronta(menos(solido([(circ(17), y(134.2, 144)[0]), (circ(17), y(134.2, 144)[1])], "y"), cil(13.6, *y(120, 141), eixo="y")), f"tampa_pivo_{n}", 1.2)
        # Chapa da ponta com o rasgo, esticador em gota com furos de tamanhos diferentes e o calço em losango.
        ch = menos(prisma(casco([(-20, -599, 2), (20, -599, 2), (-20, -508, 2), (20, -508, 2)]), *y(121.75, 123.85), "y"), prisma(casco([(0, -LB + 14, 9), (0, -LB - 14, 9)]), *y(110, 140), "y"),
                   *[prisma(casco([(z, x, 4) for x in (-LB - 7, -LB + 7)]), *y(110, 140), "y") for z in (-22.5, 22.5)]); pronta(ch, f"chapa_ponta_{n}", 0.3)
        e = prisma(casco([(2, -LB, 36), (-34, -LB + 42, 9)]), *y(124, 128), "y")
        for g, rf in enumerate((8.5, 7.5, 6.2, 5)):
            u = 0.75 - g * 0.85; furo(e, rf, *y(110, 140), (2 + 24.5 * math.cos(u), -LB + 24.5 * math.sin(u)), "y", 28)
        furo(e, 4, *y(110, 140), (-34, -LB + 42), "y", 24); furo(e, 8.6, *y(110, 140), (0, -LB), "y"); pronta(e, f"esticador_{n}", 0.5)
        pronta(menos(prisma(casco([(0, -LB, 12.5), (-11, -LB + 13, 3), (11, -LB - 13, 3)]), *y(128.1, 133), "y"), cil(8.6, *y(100, 140), (0, -LB), "y")), f"calco_esticador_{n}", 0.6)
        # Do lado do disco são dois (prancha 34 da UG2, itens 22 e 23): o curto junto do cubo e o comprido por fora, na proporção do desenho (1 para 1,4).
        for nome, r0, h0, h1 in (((f"espacador_roda_{n}", 13, 66, 92.6),) if n == "e" else (("espacador_roda_d2", 12.6, 66, 77), ("espacador_roda_d", 13, 77.1, 92.6))):
            pronta(menos(cil(r0, *y(h0, h1), (0, -LB), "y"), cil(8.6, -140, 140, (0, -LB), "y")), nome, 0.5)
        pronta(menos(prisma([(-16, -597), (20, -597), (20, -606), (-16, -606)], *y(98.5, 117.5), "y")), f"tampa_ponta_{n}", 0.8)
    pronta(mais(cil(8.5, -142, 142, (0, -LB), "y"), cil(12, 133.2, 142, (0, -LB), "y", 6), cil(12, -142, -133.2, (0, -LB), "y", 6)), "eixo_roda", 0.6)
    # Protetor da corrente: fita dobrada em volta da ponta do braço esquerdo.
    PF = [(0, 0, 27), (-90, 0, 32)]; f = prisma(casco([(z, x, r) for x, z, r in PF] + [(0, -190, 36)]), 81, 104, "y"); menos(f, prisma(casco([(z, x, r - 4) for x, z, r in PF] + [(0, -190, 32)]), 60, 130, "y"), caixa(-300, -175, 60, 130, -80, 80))
    pronta(f, "protetor_corrente", 0.8)
    exportar(SAIDA, REL, ["larguras, alturas e espessuras da balança", "vão entre os braços, pelo pneu de 130 mm", "posição do suporte do amortecedor (fatos monoshock.dist_pivo e altura_balanca, medidos no desenho da peça, confiança baixa)", "rolamentos, luvas e eixo"])

elif QUAL == "quadro":
    U = (-56.01, 296.29)                                         # olhal de cima, em relação ao pivô (modelo monoshock)
    d = Vector((math.cos(math.radians(54.3)), 0, math.sin(math.radians(54.3)))); T = (U[0] + 48 * d.x, U[1] + 48 * d.z)
    CAM = [(0, 0, 34), (22, 70, 30), (36, 150, 27), (34, 232, 26), (10, 292, 26), (T[0] - 5, T[1] + 2, 27)]
    for _ in range(2):                                             # curva suave
        CAM = [CAM[0]] + [tuple(0.75 * a[i] + 0.25 * b[i] for i in range(3)) if k == 0 else tuple(0.25 * a[i] + 0.75 * b[i] for i in range(3)) for a, b in zip(CAM, CAM[1:]) for k in (0, 1)] + [CAM[-1]]
    q = None
    for s in (-1, 1):
        for a, b in zip(CAM, CAM[1:]):
            p = prisma(casco([(z, x, r) for x, z, r in (a, b)]), *sorted((s * 113, s * 125)), "y"); q = mais(q, p) if q else p
        for a, b in zip(CAM[4:], CAM[5:-3]):                       # rebaixo da chapa, por fora
            menos(q, prisma(casco([(z, x, r - 13) for x, z, r in (a, b)]), *sorted((s * 121, s * 130)), "y"))
        mais(q, prisma(casco([(150, 22, 22), (165, 90, 19)]), *sorted((s * 113, s * 125)), "y"))       # toco da viga do quadro
    mais(q, cil(16, -118, 118, (T[1], T[0]), "y"))
    for y in (-16.5, 16.5):
        mais(q, prisma(casco([(U[1], U[0], 13.5), (T[1], T[0], 17)]), y - 3, y + 3, "y"))
    fundido(q, 1.0, 4, 8500)
    menos(q, cil(23, -13.2, 13.2, (U[1], U[0]), "y")); furo(q, 5.15, -40, 40, (U[1], U[0]), "y"); furo(q, 8.1, -140, 140, eixo="y")
    menos(q, cil(20, -30, -19.4, (U[1], U[0]), "y"), cil(20, 19.4, 30, (U[1], U[0]), "y"))
    menos(q, cil(26, 110, 113.05, eixo="y"), cil(26, -113.05, -110, eixo="y"), cil(20, 124.9, 130, eixo="y"), cil(20, -130, -124.9, eixo="y")); pronta(q, "quadro")
    p = mais(cil(5, -24, 22, (U[1], U[0]), "y"), cil(8, -30, -19.5, (U[1], U[0]), "y"), cil(8, 19.5, 27, (U[1], U[0]), "y", 6)); furo(p, 4, -31, -26, (U[1], U[0]), "y", 6); pronta(p, "parafuso_cima", 0.4)
    exportar(SAIDA, REL, ["forma do trecho do quadro inteira: só o lugar do pivô e do olhal de cima vêm do modelo"])

else:
    R, W, RA = 306.9, 65, 216
    perfil = [(RA + 1, -46), (RA + 6, -50)] + [(RA + 42 + 48.9 * math.sin(math.pi * k / 24) ** 0.85 - 0.0, -W * math.cos(math.pi * k / 24)) for k in range(0, 25)] + [(RA + 6, 50), (RA + 1, 46), (RA + 8, 38), (RA + 36, 52), (R - 12, 30), (R - 9, 0), (R - 12, -30), (RA + 36, -52), (RA + 8, -38)]
    pn = torno(perfil, "y", 96)
    for k in range(32):                                           # sulcos em V
        for s in (-1, 1):
            t = 2 * math.pi * (k + (0.5 if s > 0 else 0)) / 32; rr = lambda y: R - 0.2 - 0.0042 * y * y
            P = [(rr(y) * math.sin(t + s * y / 330), y, rr(y) * math.cos(t + s * y / 330)) for y in (s * 6, s * 18, s * 30, s * 42)]
            menos(pn, tubo(P, 2.6, 8))
    pronta(pn, "pneu")
    ar = torno([(RA - 14, -40), (RA - 4, -48), (RA, -50), (RA, -44), (RA - 3, -36), (RA - 9, -24), (RA - 9, 24), (RA - 3, 36), (RA, 44), (RA, 50), (RA - 4, 48), (RA - 14, 40), (RA - 19, 22), (RA - 19, -22)], "y", 96)
    mais(ar, cil(44, -60, 60, eixo="y"), solido([(circ(70), -52), (circ(74), -46), (circ(74), -38), (circ(50), -28)], "y"))
    for k in range(5):                                            # cinco raios duplos
        t = 2 * math.pi * k / 5
        for g in (-0.2, 0.2):
            a = (34 * math.sin(t + g * 1.6), 34 * math.cos(t + g * 1.6)); b = (202 * math.sin(t + g), 202 * math.cos(t + g))
            mais(ar, solido([(anel([(a[1], a[0], 11 * m), (b[1], b[0], 8 * m)], 40), h) for m, h in ((0.55, -15), (1, -9), (1, 9), (0.55, 15))], "y"))
    fundido(ar, 1.6, 4, 8500); furo(ar, 8.6, -80, 80, eixo="y"); menos(ar, caixa(-80, 80, 65.9, 90, -80, 80), caixa(-80, 80, -90, -65.9, -80, 80))
    pronta(ar, "aro")
    exportar(SAIDA, REL, ["roda inteira em forma simples: cinco raios duplos, desenho dos sulcos e cubo", "raio e largura do pneu pela medida 130/70-17"])
