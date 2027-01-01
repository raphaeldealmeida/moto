"""Suspensão traseira da NS200 UG2 em peças fechadas: amortecedor (JL122006), balança (JL122013) e trecho do quadro (P40).
A roda traseira tem script próprio: roda_t_ug2.py (P86).

Uso: blender -b --python ref/blender/susp_t_ug2.py -- <amortecedor|balanca|quadro> <saida.glb> <relatorio.json>

Fonte da forma: fotos do amortecedor JL122006 (Promart e Mercado Livre) e JF122134 (Crosland), desenhos da balança JL122013 (99rpm, BikeAparts)
e pranchas 28 (BS IV) e 26 (UG2). Escala do amortecedor: olho a olho de 308 mm (0,3 m do fato monoshock.comprimento, com a roda no fim da extensão).
As duas pranchas mostram a ponta dourada, a do reservatório, embaixo, presa à balança; a ponta preta, a da haste, em cima, presa ao quadro.
O reservatório fica para o lado do eixo do olhal (o parafuso é transversal), do lado direito da moto: na foto deitada o furo aponta para quem olha
e o reservatório está atrás do corpo; nas duas pranchas ele aparece do lado das peças 18 e 19, oposto ao da corrente.
Nada foi extrudado de contorno traçado de foto: são cilindros, cascos e seções com as proporções lidas nas fotos.
Larguras da balança (P111, docs/lotes/cambio-corrente-p121.md): face de fora do braço esquerdo nas fotos 09 a 12 do giro (138,6 mm do meio a 250 mm do eixo da roda; 149 a 152 mm perto dele),
pontas do eixo (167,5 e 170) e proporções da foto de cima da peça solta (JL122013-balanca-ml-1, simétrica).
Esticadores (P131): o caracol de esticador_corrente.py, o mesmo da casca. Rasgo do eixo e pino do encosto pela foto JL122013-balanca-ml-2: o pino fica um comprimento de rasgo à frente do meio dele;
o eixo está perto da frente do rasgo, como com corrente nova. Calço na janela da parede de dentro, como na prancha 26.
Supostos: todo o interior do amortecedor, espessuras da balança, o braço direito (espelho do esquerdo), os espaçadores e o quadro (formas simples).
Referenciais (mm). Amortecedor: Z do olhal de baixo para o de cima, X para a frente, Y para a esquerda, origem no olhal de baixo.
Balança: origem no pivô, X para a frente (do eixo da roda para o pivô), Z para cima. Quadro: origem no pivô, X para a frente, Z para cima (moto).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from solidos import *  # noqa: E402,F403
import lugar_motor as lugar  # noqa: E402
import esticador_solido as caracol  # noqa: E402

QUAL, SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:3]
limpar()
_pronta = pronta
pronta = lambda ob, nome, bisel=0.0: _pronta(ob, nome, bisel, segmentos=2)      # arquivo mais leve
furo = lambda ob, r, h0, h1, c=(0, 0), eixo="z", n=48: menos(ob, cil(r, h0, h1, c, eixo, n))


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
    LB = lugar.FATOS["balanca.comprimento"] * 1000
    # Meio do braço, do meio da moto (mm), ao longo dele: sai do pivô rente à corrente e abre, para passar por fora dela e da coroa.
    # P135: a borda de fora lida na foto 1 do JL122013 (115 mm a 179 do pivô, 126 a 318, 137 a 416 e 146 a 533, ±5) abre quase em linha reta; até ali a curva saía cedo demais.
    LARGO = [(-700, 136), (-LB + 62, 136), (-416, 122.5), (-318, 112.5), (-200, 103.5), (-90, 98.5), (-30, 97.2), (0, 97), (50, 97)]
    def reta(x):
        x = max(LARGO[0][0], min(LARGO[-1][0], x))
        for (a, ya), (b, yb) in zip(LARGO, LARGO[1:]):
            if x <= b: return ya + (yb - ya) * (x - a) / (b - a)
    yc = lambda x: sum(reta(x + 10 * k) for k in range(-5, 6)) / 11       # sem quina: média de 100 mm
    # Rasgo do eixo (o eixo perto da frente dele: sobra para recuar) e janela do calço na parede de dentro do braço.
    RASGO = casco([(0, -LB + .6, 8.2), (0, -LB - 23.4, 8.2)]); JANELA = casco([(z, x, 3) for z in (-11.8, 11.8) for x in (-LB - 43, -LB + 19)])
    AB = 28.0                                                     # quanto a ponta do braço fica mais para fora que no primeiro desenho (108 mm)
    ret = lambda y, z, l, a, r: anel([(y - l + r, z - a + r, r), (y + l - r, z - a + r, r), (y + l - r, z + a - r, r), (y - l + r, z + a - r, r)], 64)
    b = None
    for s in (-1, 1):
        # Tubo retangular em seções [x, y do centro, z do centro, meia largura, meia altura], de trás para a frente.
        SEC = [(x, yc(x), z, l, a) for x, z, l, a in ((-LB - 50, 2, 15, 26), (-LB + 20, 2, 15, 26.6), (-LB + 73, 2, 15, 27), (-460, 1.8, 15, 27.5), (-420, 1.5, 15, 28.1), (-380, 1.3, 15, 28.6), (-LB + 250, 1, 15, 29), (-280, .8, 15, 29.4), (-240, .4, 15, 29.8), (-200, 0, 15, 30), (-150, 0, 14.8, 28.4), (-90, 0, 14.5, 26), (-30, 0, 14, 21), (0, 0, 14, 18))]
        viga = solido([(ret(s * y, z, l, a, 5), x) for x, y, z, l, a in SEC], "x"); mais(viga, cil(23, *sorted((s * 79, s * 112)), eixo="y"))
        b = mais(b, viga) if b else viga
    # Lugar e contorno da travessa pela foto de cima (JL122013-balanca-ml-1): entre 190 e 247 mm atrás do pivô no meio, uma janela de cantos redondos na frente dela, por onde passa a torre do
    # silencioso, e a borda de trás que abre até a face de dentro dos braços.
    # Travessa de chapa dobrada entre os braços: em cima, uma chapa que sobe até os braços; atrás, uma parede alta em U para o pneu; por baixo, oca.
    no_braco = lambda y: next(-x for x in range(0, 400, 2) if yc(-x) >= y)            # de onde o meio do braço passa de `y`
    def fr(y):
        u = abs(y); return -190 + 42 * (u / 70) ** 5 if u <= 70 else -148 + 5.8 * (u - 70) if u < 79 else -95.8 + 1.5 * (u - 79) if u < 84 else -88.3 if u < 97 else no_braco(u) - 20      # a chapa começa 89 mm atrás do pivô (foto 6)
    tr = lambda y: -247 - 0.56 * max(0.0, (abs(y) - 37) / 1.08) ** 1.29
    def topo(y):
        u = min(1.0, max(0.0, (abs(y) - 26) / 66)); return MEIO + (28 - MEIO) * u * u * (3 - 2 * u)             # P135: sobe em curva até o alto dos braços, sem degrau nem bico (fotos 2, 3 e 4)
    MEIO = 17.0                                                    # alto da travessa no meio, sob o suporte (suposto)
    Y = [-114 + 4 * k for k in range(58)]
    baixo = lambda y: -29 + 8 * min(1.0, max(0.0, (abs(y) - 66) / 8))            # perto do pivô o braço é mais baixo
    faixa = lambda x0, x1, z0, z1: [(z0, x0), (z1 - 4, x0), (z1 - 1.2, x0 + 1.2), (z1, x0 + 4), (z1, x1 - 4), (z0, x1)]
    t = solido([(faixa(tr(y), fr(y), baixo(y), topo(y)), y) for y in Y], "y")
    menos(t, solido([(faixa(tr(y) + 5, fr(y) - 5, -40, topo(y) - 5), y) for y in Y if abs(y) < 68], "y")); mais(b, t)
    mais(b, solido([([(-6, tr(y) - 1.6), (-1, tr(y) - 1.6), (-1, tr(y) + 3), (-6, tr(y) + 3)], y) for y in Y if abs(y) < 80], "y"))          # vinco da parede
    # P135: orelhas soldadas, cada uma do seu jeito, com o lugar ao longo do braço lido nas fotos 1, 2 e 5 (±8 mm): chapa em pé com furo, gancho dobrado para dentro, tira baixa e as duas pontas
    # do fim do braço direito. Alturas e larguras pela foto 2. (x, lado, do meio do braço, altura, meia largura da base, raio de cima, dobra para dentro)
    alto_ = lambda x: 29.5                                         # alto do braço
    ORELHAS = [(-420, 1, -11, 17, 11, 6, 0), (-446, 1, -12, 19, 11, 3, 10), (-505, 1, -10, 23, 11.5, 6.5, 0), (-311, 1, -13, 10, 11, 3, 8),
               (-312, -1, -12, 17, 5, 3, 8), (-353, -1, -11, 23, 11, 5.5, 0), (-392, -1, -12, 20, 11, 3, 11), (-466, -1, -11, 23, 11, 5.5, 0), (-541, -1, -11, 20, 13, 5.5, 0)]
    for x, l, d, h, m, r, dobra in ORELHAS:
        y = l * (yc(x) + d); z = alto_(x); mais(b, prisma(casco([(z - 5, x - m + 2, 2), (z - 5, x + m - 2, 2), (z + h - r, x - max(0, m * .95 - r), r), (z + h - r, x + max(0, m * .95 - r), r)]), y - 1.6, y + 1.6, "y"))
        if dobra: mais(b, caixa(x - m * .7, x + m * .7, *sorted((y - l * dobra, y + l * 1.6)), z + h - 3.2, z + h)); menos(b, caixa(x - 2.2, x + 2.2, *sorted((y - l * (dobra + 1), y - l * (dobra - 4))), z + h - 5, z + h + 1))
    for k in (1, -1):                                             # as duas pontas do fim do braço direito
        mais(b, prisma(casco([(2 + k * 17, -LB - 44, 4), (2 + k * 23, -LB - 46, 2), (2 + k * 25, -LB - 62, 3.2)]), -yc(-LB) + 5, -yc(-LB) + 8.2, "y"))
    mais(b, prisma(casco([(-10, -512, 5), (-10, -496, 5), (-45, -510, 6), (-45, -498, 6)]), yc(-504) - 5.5, yc(-504) - 2.3, "y"))       # a de baixo, do braço esquerdo
    # Chapa em U com furo, do lado direito da travessa, tira baixa perto do pivô e as duas porcas compridas (fotos 1, 4 e 6)
    mais(b, caixa(-216, -196, -83, -61, 12, 29.5), caixa(-216, -213.4, -83, -61, 27, 34), caixa(-198.6, -196, -83, -61, 27, 34), caixa(-86, -72, -101, -79, 20, 28), caixa(-86, -72, -81, -78.6, 10, 28))
    for s in (-1, 1): mais(b, cil(8.5, 4, topo(50) + 1.2, (-222, s * 50), n=40), cil(5, 4, topo(50) + 8, (-222, s * 50), n=40))
    fundido(b, 1.1, 4, 13000)
    for s in (-1, 1):
        menos(b, caixa(-LB - 90, -LB - 41.9, *sorted((s * (97 + AB), s * (119 + AB))), -20, 24)); furo(b, 16.1, *sorted((s * 60, s * 125)), eixo="y")
        menos(b, prisma(RASGO, *sorted((s * 60, s * 190)), "y"), prisma(JANELA, *sorted((s * 100, s * 126.2)), "y"))
        menos(b, caixa(-LB - 90, -LB + 50, *sorted((s * (121.6 + AB), s * 190)), -40, 25.5))
    PF = [(0, 0, 27), (-90, 0, 32)]; larg = lambda d: casco([(z, x, r + d) for x, z, r in PF] + [(0, -190, 36 + d)])
    menos(b, menos(prisma(larg(0.8), 86.4, 125, "y"), prisma(larg(-4.8), 60, 130, "y"), caixa(-320, -196, 60, 130, -80, 80)))      # vão da guia da corrente
    menos(b, caixa(-245, -178, -20.8, 20.8, MEIO - 1, 60), caixa(-273, -243.4, -20.8, 20.8, -7.5, 60))
    for x, l, d, h, m, r, dobra in ORELHAS:
        if not dobra: furo(b, 3.1, *sorted((l * (yc(x) + d) - 5, l * (yc(x) + d) + 5)), (alto_(x) + h - r - .5, x), "y", 24)
    furo(b, 3.1, yc(-504) - 12, yc(-504) + 3, (-43, -504), "y", 24); furo(b, 3, 22, 40, (-206, -72), n=24)
    for k in (1, -1): furo(b, 2, -yc(-LB) + 3, -yc(-LB) + 10, (2 + k * 24.8, -LB - 61), "y", 20)
    for s in (-1, 1): furo(b, 3.1, 7, 60, (-222, s * 50), n=24)
    pronta(b, "balanca")
    # Suporte do amortecedor (P135, fotos 2, 3, 4 e 6): chapa dobrada em U, fechada do lado do pneu, com duas abas de alto bem redondo e largo; os pés passam um pouco da borda da frente.
    sp = mais(prisma(casco([(-241, 17, 2.5), (-241, -17, 2.5), (-194, 17, 2.5), (-194, -17, 2.5)]), MEIO - .5, MEIO + 3), prisma(casco([(-242, 12, 7.5), (-242, -12, 7.5), (-226, 19.3, .2), (-226, -19.3, .2)]), -6, MEIO + 27))
    menos(sp, prisma(casco([(-240.6, 9.6, 5.6), (-240.6, -9.6, 5.6), (-170, 15, .2), (-170, -15, .2)]), MEIO + 3, 120))
    for y in (-16.5, 16.5):
        mais(sp, prisma(casco([(OZ, OX, 14.6), (OZ - 9, OX - 12, 13), (OZ - 9, OX + 12, 13), (MEIO + 34, -243, 5), (MEIO + 3, -244, 3), (MEIO + 3, -193, 3), (MEIO + 14, -194, 5)]), *sorted((math.copysign(15.2, y), math.copysign(19.5, y))), "y"), prisma(casco([(MEIO + 4, -200, 3.4), (MEIO + 3, -184, 2.6)]), *sorted((math.copysign(15.2, y), math.copysign(19.5, y))), "y"))
    menos(sp, caixa(-246, -192, -40, 40, -40, MEIO)); furo(sp, 5.15, -30, 30, (OZ, OX), "y")
    pronta(sp, "suporte_amortecedor", 0.9)
    q = mais(cil(5, -24, 22, (OZ, OX), "y"), cil(8, -30, -23.9, (OZ, OX), "y")); furo(q, 4, -31, -26, (OZ, OX), "y", 6); mais(q, cil(8, 19.6, 27, (OZ, OX), "y", 6)); pronta(q, "parafuso_baixo", 0.4)
    # Pivô: eixo, luvas, rolamentos e espaçador central.
    ex = mais(cil(8, -134, 134, eixo="y"), cil(12.5, 125.2, 134, eixo="y", n=6)); pronta(ex, "eixo_pivo", 0.6)
    pronta(cil(12.5, -133, -125.2, eixo="y", n=6), "porca_pivo", 0.6); menos(PECAS[-1], cil(8.05, -140, -120, eixo="y"))
    pronta(menos(cil(12, -75.5, 75.5, eixo="y"), cil(8.1, -90, 90, eixo="y")), "espacador_central", 0.4)
    # Caracol (esticador_solido.py): a chapa encosta na do braço e a borda, no pino.
    ESP, Y0, RP = 3.5, 124 + AB, 3.6
    PINO = caracol.pino(RP)
    for n, s in (("e", 1), ("d", -1)):
        y = lambda a, c: sorted((s * a, s * c))
        pronta(menos(cil(11.9, *y(75.6, 112.5), eixo="y"), cil(8.1, -140, 140, eixo="y")), f"luva_{n}", 0.3)
        pronta(menos(cil(15.95, *y(80, 104), eixo="y"), cil(12, -140, 140, eixo="y")), f"rolamento_{n}", 0.4)
        pronta(menos(solido([(circ(17), y(134.2, 144)[0]), (circ(17), y(134.2, 144)[1])], "y"), cil(13.6, *y(120, 141), eixo="y")), f"tampa_pivo_{n}", 1.2)
        # Chapa da ponta com o rasgo e o pino em que o caracol encosta.
        ch = menos(prisma(casco([(-20, -LB - 46, 2), (20, -LB - 46, 2), (-20, -LB + 45, 2), (20, -LB + 45, 2)]), *y(121.75 + AB, 123.85 + AB), "y"), prisma(RASGO, *y(110, 190), "y"))
        aplicar(ch, "TRIANGULATE", ngon_method="BEAUTY"); pronta(caracol.junta([ch, cil(RP, *y(122.3 + AB, 128.3 + AB), (0, -LB + PINO), "y", 32)]), f"chapa_ponta_{n}", 0.3)
        pronta(caracol.peca(s, -LB, Y0, ESP), f"esticador_{n}")
        # Calço: barra com o miolo redondo, na janela da parede de dentro; o espaçador da roda encosta nele. Anda com o eixo.
        pronta(menos(mais(prisma(casco([(z, x, 2.5) for z in (-4.5, 4.5) for x in (-LB - 17.5, -LB + 15.5)]), *y(120.7, 126), "y"), cil(13.6, *y(120.7, 126), (0, -LB), "y", 64)), cil(7.7, *y(100, 190), (0, -LB), "y")), f"calco_esticador_{n}", 0.5)
        # Eixo de 15 mm: é o furo dos rolamentos 6202 e 6302 da prancha 34. Entre os dois espaçadores da direita e o braço da balança fica o olhal do suporte da pinça.
        # Do lado do disco são dois (prancha 34 da UG2, itens 22 e 23): o curto entre o cubo e o suporte da pinça e o comprido por fora dele, até o braço. Comprimentos: o que sobra entre as peças (supostos).
        for nome, r0, h0, h1 in (((f"espacador_roda_{n}", 13, 66, 92.6 + AB),) if n == "e" else (("espacador_roda_d2", 12.6, 66.1, 73.9), ("espacador_roda_d", 13, 93, 92.6 + AB))):
            pronta(menos(cil(r0, *y(h0, h1), (0, -LB), "y"), cil(7.6, -190, 190, (0, -LB), "y")), nome, 0.5)
        pronta(menos(prisma([(-16, -LB - 44), (20, -LB - 44), (20, -LB - 53), (-16, -LB - 53)], *y(98.5 + AB, 117.5 + AB), "y")), f"tampa_ponta_{n}", 0.8)
    pronta(mais(cil(7.5, -142 - AB, 142 + AB, (0, -LB), "y"), cil(12, 133.2 + AB, 142 + AB, (0, -LB), "y", 6), cil(12, -142 - AB, -133.2 - AB, (0, -LB), "y", 6),
                *[cil(15, *sorted((s * (Y0 + ESP + .5), s * (133.3 + AB))), (0, -LB), "y") for s in (-1, 1)]), "eixo_roda", 0.6)          # com as duas arruelas redondas que as fotos mostram sob a porca e a cabeça
    # Protetor da corrente: fita dobrada em volta da ponta do braço esquerdo, com a corrente (101 mm do meio) em cima dela.
    PF = [(0, 0, 27), (-90, 0, 32)]; f = prisma(casco([(z, x, r) for x, z, r in PF] + [(0, -190, 36)]), 87, 110.5, "y"); menos(f, prisma(casco([(z, x, r - 4) for x, z, r in PF] + [(0, -190, 32)]), 60, 130, "y"), caixa(-300, -175, 60, 130, -80, 80))
    pronta(f, "protetor_corrente", 0.8)
    exportar(SAIDA, REL, ["espessuras da balança e o braço direito, espelho do esquerdo", "comprimento dos espaçadores da roda", "posição do suporte do amortecedor (fatos monoshock.dist_pivo e altura_balanca, medidos no desenho da peça, confiança baixa)", "rolamentos, luvas e eixo", "escala, espessura e fundura dos riscos do esticador, lado da dobra da garra, raio do pino, calço e janela dele"])

elif QUAL == "quadro":
    U = (-63.90, 293.20)                                         # olhal de cima, em relação ao pivô (modelo monoshock)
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
    fundido(q, 1.03, 4, 8500)
    menos(q, cil(23, -13.2, 13.2, (U[1], U[0]), "y")); furo(q, 5.15, -40, 40, (U[1], U[0]), "y"); furo(q, 8.1, -140, 140, eixo="y")
    menos(q, cil(20, -30, -19.4, (U[1], U[0]), "y"), cil(20, 19.4, 30, (U[1], U[0]), "y"))
    menos(q, cil(26, 110, 113.05, eixo="y"), cil(26, -113.05, -110, eixo="y"), cil(20, 124.9, 130, eixo="y"), cil(20, -130, -124.9, eixo="y")); pronta(q, "quadro")
    p = mais(cil(5, -24, 22, (U[1], U[0]), "y"), cil(8, -30, -19.5, (U[1], U[0]), "y"), cil(8, 19.5, 27, (U[1], U[0]), "y", 6)); furo(p, 4, -31, -26, (U[1], U[0]), "y", 6); pronta(p, "parafuso_cima", 0.4)
    exportar(SAIDA, REL, ["forma do trecho do quadro inteira: só o lugar do pivô e do olhal de cima vêm do modelo"])

else:
    sys.exit("A roda saiu daqui (P86): use ref/blender/roda_t_ug2.py")
