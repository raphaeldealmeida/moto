"""Freio dianteiro da NS200 UG2 em peças fechadas: pinça (JL132013), pastilhas (JR131827), disco (JR131026) e cilindro mestre com manete (P38).

Uso: blender -b --python ref/blender/freio_d_ug2.py -- <pinca|disco|mestre> <saida.glb> <relatorio.json>

Fonte da forma: foto da pinça JL132013, foto das pastilhas JR131827, foto do disco JR131026 e pranchas 32 e 33 do catálogo UG2, lidas em proporções
por um agente sem contexto. Escala da pinça: bojo de 35 mm para o pistão SUPOSTO de 27 mm (0,146 mm por px); das pastilhas: 88 mm de comprimento, também suposto.
Nada foi extrudado de contorno traçado de foto: são cilindros, cascos e prismas com as posições do inventário.
Supostos: tudo o que a foto não mostra (alojamentos, vedadores, canais, largura axial, dedo do lado da roda, posição da entrada do fluido).
Referencial da pinça e do disco: X tangente ao disco (para cima), Y radial (para fora), Z para fora da roda, com Z = 0 no meio do disco.
Pinça: origem no raio efetivo (133 mm). Disco: origem no eixo da roda. Mestre: X para a frente, Y para a esquerda, Z para cima, origem no eixo do cilindro.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from solidos import *  # noqa: E402,F403
from abs_ug2 import fonica, rosca, sensor, torx  # noqa: E402

QUAL, SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:3]
limpar()

if QUAL == "pinca":
    XP, RP, RB = 18.6, 13.5, 17.5                    # pistões em ±XP; raio do pistão; raio do bojo
    GA, GB = (48, 18), (-12.6, -26)                  # pinos-guia
    FA, FB = (50.7, -22.4), (8, -54.6)               # furos de fixação no garfo
    PINO = (-42, 14.8)

    # Corpo inteiro (perfil em C por cima do disco), depois serrado nas duas metades da prancha 33.
    C = [(8, 17), (8, 40), (17, 40), (38, 19), (38, -17), (31, -24), (-13, -24), (-13, -14.9), (22, -14.9), (22, 17)]
    corpo = prisma(C, -33, 33, "x")
    menos(corpo, prisma([(-33.5, 40), (-33.5, 27), (-24, 40)], -30, 45), prisma([(33.5, 40), (24, 40), (33.5, 27)], -30, 45))   # cantos da ponte em chanfro
    for s in (-1, 1):
        mais(corpo, solido([(circ(RB, (s * XP, 0)), 17), (circ(RB, (s * XP, 0)), 38.5), (circ(RB - 0.6, (s * XP, 0)), 40.6), (circ(RB - 2, (s * XP, 0)), 42.2), (circ(RB - 4.2, (s * XP, 0)), 43)]))
    mais(corpo, prisma([(-14, -11), (14, -11), (14, 12), (-14, 12)], 17, 38.5))               # cintura entre os bojos
    mais(corpo, prisma(casco([(26, 10, 9), (*GA, 8.5)]), 34, 42.5), prisma(casco([(-16, -10, 7), (*GB, 8)]), 34, 42.5))    # orelhas das guias
    mais(corpo, prisma(casco([(-27, 20, 8), (*PINO, 6)]), 17, 27), prisma(casco([(-27, 20, 8), (*PINO, 6)]), -24, -14.9))   # orelhas do pino das pastilhas
    for s in (-1, 1):                                                                        # os bojos crescem para dentro da ponte
        mais(corpo, solido([(anel([(s * XP, 0, RB - 0.3), (s * 20, 20, 9)]), 17.3), (anel([(s * XP, 0, RB - 0.3), (s * 20, 20, 9)]), 30), (anel([(s * XP, 0, RB - 1), (s * 20, 12, 7)]), 37)]))
    mais(corpo, prisma(casco([(-10, 24, 3), (14, 24, 3), (-10, 36, 3), (14, 36, 3)]), -4, 22.5))   # moldura da janela
    menos(corpo, caixa(-40, 40, 38.8, 60, -40, 60))
    menos(corpo, caixa(-9, 13, 20, 50, -2, 27))                                               # janela da ponte: mostra a mola
    mais(corpo, ligar((26, 26, 12), (40, 33, 12), 6.5))                                       # bossa do sangrador
    mais(corpo, ligar((-26, 30, 6), (-38, 30, 6), 7))                                         # bossa da mangueira (posição suposta)
    for x in (-18, -6, 6, 18):                                                               # nervuras do dorso, lado da roda: vales fundos entre cinco nervuras
        menos(corpo, prisma(casco([(x, 4, 3), (x, 40, 3)]), -26, -21))
    for s in (-1, 1):
        menos(corpo, cil(9, -26, -21.5, (s * XP, -3)))                                        # dois rebaixos redondos
    fundido(corpo, 0.55, 7, 15000)
    # Usinado depois de fundido: faces de apoio, furos e canais.
    menos(corpo, caixa(-60, 60, -60, 21.9, -14.9, 17))
    for s in (-1, 1):
        menos(corpo, cil(RP + 0.1, 10, 37, (s * XP, 0)))                                      # alojamento do pistão
        menos(corpo, cil(16, 24, 27, (s * XP, 0)), cil(15.6, 19, 21, (s * XP, 0)))
        menos(corpo, cone(13.7, 21.7, 16, 24.02, (s * XP, 0)))                                # rampa do canal, para onde a borracha se deforma            # canais dos vedadores
        menos(corpo, cil(3.05, -30, 14, (s * 27, 29.5), n=32), cil(5.2, -30, -20, (s * 27, 29.5), n=40))    # parafusos das metades
    menos(corpo, ligar((-XP, 0.3, 34.4), (XP, 0.3, 34.4), 1.9))                                         # canal entre os alojamentos
    menos(corpo, ligar((-39, 30, 6), (-20, 24, 20), 2), ligar((-20, 24, 20), (-XP, 0.5, 34.2), 1.8))   # canal de entrada
    menos(corpo, cil(4.1, 30, 45, GA, n=40), cil(4.1, 30, 45, GB, n=40), cil(2.65, -30, 30, PINO, n=32))
    d = Vector((14, 7, 0)).normalized(); a = Vector((40, 33, 12))
    menos(corpo, ligar(a - d * 7.6, a + d * 6, 3.35))                                         # rosca do sangrador
    lado_roda = copia(corpo)
    menos(corpo, caixa(-90, 90, -90, 90, -60, -6)); menos(lado_roda, caixa(-90, 90, -90, 90, -6.02, 60))
    pronta(corpo, "metade_pistoes"); pronta(lado_roda, "metade_roda")

    for k, s in enumerate((-1, 1)):                                                          # parafusos longos, cabeça do lado da roda
        p = mais(cil(3, -21, 13.5, (s * 27, 29.5), n=32), cil(5, -25, -20.05, (s * 27, 29.5), n=40))
        menos(p, cil(2.5, -26, -22.5, (s * 27, 29.5), n=6)); pronta(p, f"parafuso_metades_{k}", 0.3)
        # Pistão em copo, aberto para a pastilha; dois vedadores por alojamento.
        p = menos(cil(RP, 14.9, 34.9, (s * XP, 0), n=96), cil(9.8, 10, 29.5, (s * XP, 0), n=96)); pronta(p, f"pistao_{k}", 0.5)
        v = menos(cil(15.95, 24.05, 26.95, (s * XP, 0), n=96), cil(RP + 0.1, 20, 30, (s * XP, 0), n=96)); pronta(v, f"vedador_{k}")
        v = menos(cil(15.55, 19.05, 20.95, (s * XP, 0), n=96), cil(RP + 0.02, 15, 25, (s * XP, 0), n=96)); pronta(v, f"guarda_po_{k}")

    # Suporte: arco do pino-guia de cima, desce pelos dois furos do garfo e volta à guia de baixo.
    sup = prisma(casco([(*GA, 9), (56, 17, 11)]), 24, 33)
    ARCO = [(56, 17, 11), (61, 8, 11.5), (61.5, -4, 12), (57, -15, 12.5), (*FA, 13)]
    for q0, q1 in zip(ARCO, ARCO[1:]):
        mais(sup, prisma(casco([q0, q1]), 24, 33))
    mais(sup, prisma(casco([(*FA, 13), (*FB, 12.5)]), 24, 33), prisma(casco([(*FB, 12.5), (0, -48, 11.5)]), 24, 33), prisma(casco([(0, -48, 11.5), (-8, -36, 10)]), 24, 33), prisma(casco([(-8, -36, 10), (*GB, 8.4)]), 24, 33))
    menos(sup, prisma(casco([(41, -26, 5), (22, -40, 5), (36, -32, 7)]), 30.6, 34))           # rebaixo entre os furos
    fundido(sup, 0.55, 5, 7000)
    menos(sup, caixa(-60, 90, -90, 60, 10, 24.1), caixa(-60, 90, -90, 60, 32.95, 50))         # faces usinadas
    menos(sup, cil(9.4, 32.4, 34, FA), cil(9.4, 32.4, 34, FB), cil(4.2, 20, 40, FA, n=40), cil(4.2, 20, 40, FB, n=40))
    pronta(sup, "suporte")
    for k, f in enumerate((FA, FB)):
        pronta(menos(cil(9.1, 32.45, 33.8, f), cil(4.2, 30, 36, f, n=40)), f"arruela_{k}", 0.25)
    for k, (g, fim) in enumerate(((GA, 53), (GB, 47))):
        menos(PECAS[[p.name for p in PECAS].index("suporte")], cil(4.05, 26, 40, g, n=40))
        pronta(cil(4, 26.05, fim, g, n=40), f"guia_{k}", 0.4)
        topo, r = fim + 5.5, 7.6 if k == 0 else 6.6                                          # capa de borracha, presa na orelha do corpo
        c = solido([(circ(r, g), 42.55), (circ(r, g), topo - 1.5), (circ(r - 1.5, g), topo)])
        menos(c, cil(4.1, 40, topo - 1.8, g, n=40)); pronta(c, f"capa_{k}", 0.3)

    # Pastilhas: placa em barco com corcova, orelha furada numa ponta e gancho na outra; atrito com sulco no meio.
    # Corcova e orelha para fora (lado da mola, prancha 33); borda de dentro côncava, como a pista; orelha na ponta de baixo, onde a foto da JL132013 mostra os grampos do pino.
    placa = [(40.3, 11.8), (37.6, 12.0), (35.8, 9.8), (18, 12.2), (6.5, 16.2), (-6.5, 16.2), (-15.5, 13.6), (-34, 13.8), (-44, 8.0), (-37.5, 0.2), (-29.6, -10.2), (-26, -12.4), (-20, -12.3), (-10, -11.2), (0, -10.8), (10, -11.2), (20, -12.3), (26, -12.4), (30.5, -6.8), (35.5, -1.6), (40.3, -1.4)]
    atrito = [(36, 6), (28, 9.6), (15.5, 11.7), (0, 12.4), (-15.5, 11.7), (-29, 9), (-36, 5), (-36, 0.6), (-21, -11.5), (-17, -12.4), (-9, -11.4), (0, -11), (9, -11.4), (17, -12.4), (21, -11.5), (36, -0.6)]
    for nome, s in (("pastilha_pistao", 1), ("pastilha_fixa", -1)):
        z = lambda a: s * (a + 3.0)                                                          # folga desenhada de 3 mm em cada lado
        pl = mais(prisma(placa, *sorted((z(7.85), z(11.85)))), cil(6.6, *sorted((z(7.85), z(11.85))), PINO), prisma(casco([(PINO[0] + 0.6, PINO[1] - 0.8, 5.6), (-32, 7, 6)]), *sorted((z(7.85), z(11.85)))))
        menos(pl, cil(2.95, -40, 40, PINO, n=40)); pronta(pl, f"{nome}_placa", 0.6)
        at = prisma(atrito, *sorted((z(2.5), z(7.83)))); menos(at, caixa(-1.1, 1.1, -20, 20, *sorted((z(0), z(6.0))))); pronta(at, f"{nome}_atrito", 0.35)

    pino = mais(cil(2.5, -26, 30, PINO, n=32), cil(3.6, -28.5, -26, PINO, n=32)); TRAVA = [(PINO[0] - 9 + 14 * t / 12, PINO[1] + 3.2 * math.sin(t * math.pi / 4) * (1 if t < 9 else 0.4) + 3.2, 28.6) for t in range(13)]
    menos(pino, tubo(TRAVA, 0.95)); pronta(pino, "pino", 0.2)
    pronta(tubo(TRAVA, 0.7), "trava")
    mola = menos(prisma([(-15, 19.4), (-9, 20.6), (9, 20.6), (15, 19.4), (15, 18.7), (9, 19.9), (-9, 19.9), (-15, 18.7)], -13, 13), caixa(-5, -2, 15, 25, -9, 9), caixa(2, 5, 15, 25, -9, 9))
    pronta(mola, "mola")
    sg = mais(ligar(a - d * 7, a + d * 3, 3.2), ligar(a + d * 0.1, a + d * 5, 5), ligar(a + d * 4, a + d * 12, 2.6), ligar(a + d * 9.5, a + d * 12.5, 3.4))
    pronta(sg, "sangrador", 0.25)
    bj = mais(ligar((-38.2, 30, 6), (-43, 30, 6), 7.5), ligar((-42.9, 30, 6), (-47, 30, 6), 5.5)); pronta(bj, "banjo", 0.3)
    exportar(SAIDA, REL, ["diâmetro e curso dos pistões", "alojamentos, vedadores e canais", "largura axial e dedo do lado da roda", "posição da entrada do fluido e do sangrador", "espessura do suporte", "comprimento das pastilhas (88 mm)", "folga desenhada de 3 mm, muito maior que a real"])

elif QUAL == "disco":
    pista = menos(cil(150, -2.5, 2.5, n=256), cil(122, -5, 5, n=256))
    for i in range(45):                                                                     # 45 furos em diagonais de três
        t = -2 * math.pi * i / 45; r = (144, 136, 128)[i % 3]; menos(pista, cil(2.9, -5, 5, (r * math.cos(t), r * math.sin(t)), n=20))
    pronta(pista, "pista", 0.3, segmentos=1)
    ar = menos(cil(121.9, -2.3, 1.7, n=200), cil(46.5, -5, 5, n=128))
    # 11 janelas em gota inclinada, com cantos arredondados: o que sobra são os braços. Pontos em [graus, raio].
    GOTA = [(-1, 114), (9, 114.5), (20, 113), (24.5, 103), (30, 90), (38, 72.5), (33, 72.5), (24, 81), (13, 93), (4, 104)]
    for i in range(11):
        P = [(r * math.cos(-math.radians(g + i * 360 / 11)), r * math.sin(-math.radians(g + i * 360 / 11))) for g, r in GOTA]
        cx, cy = sum(x for x, _ in P) / len(P), sum(y for _, y in P) / len(P); P = [(cx + 1.09 * (x - cx), cy + 1.09 * (y - cy)) for x, y in P]   # o arredondamento encolhe
        for _ in range(3):
            P = [q for a, b in zip(P, P[1:] + P[:1]) for q in ((0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]), (0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]))]
        menos(ar, prisma(P, -5, 5))
    for i in range(5):
        t = 2 * math.pi * i / 5 + 0.3; c = (54.5 * math.cos(t), 54.5 * math.sin(t))
        menos(ar, cil(5.2, -5, 5, c, n=32))
        t += math.pi / 5; menos(ar, prisma(casco([(55 * math.cos(t - 0.13), 55 * math.sin(t - 0.13), 2.2), (55 * math.cos(t + 0.13), 55 * math.sin(t + 0.13), 2.2)], 20), -5, 5))
    pronta(ar, "aranha", 0.4, segmentos=1)
    # Roda fônica por fora da aranha, nos mesmos cinco parafusos (prancha 31 da UG2, itens 7 a 9). Parafuso com a parte lisa que centra as duas chapas (foto 00531665).
    fonica("fonica_d", 1.75, 80.2, 61.5, 56, 65.3, 77.4, 4.0, 5, 54.5, 5.3, 9.1, 5, 0.3)
    for i in range(5):
        t = 2 * math.pi * i / 5 + 0.3; c = (54.5 * math.cos(t), 54.5 * math.sin(t))
        q = mais(rosca(3.95, -18.5, -3.2, 1.25, c), cil(3.5, -3.4, -2, c, n=24), cil(5.0, -2.25, 3.85, c, n=40), solido([(circ(8.1, c, 32), 3.8), (circ(8.3, c, 32), 4.6), (circ(8.1, c, 32), 5.8), (circ(6.6, c, 32), 6.9)])); menos(q, torx(2.6, 3.4, 9, c)); pronta(q, f"parafuso_disco_d_{i}")
    # Sensor no bojo do pé do garfo, à frente do eixo: nas fotos 00531738 e 00515500, com os dois furos da pinça de régua, o centro cai a 73 a 75 mm do eixo. Aqui, no meio das janelas.
    sensor("d", (70.8, 5), 4.75, 19, (2, 12.4), (0.85, 0, 0.53))
    exportar(SAIDA, REL, ["diâmetro do furo central e dos parafusos lidos da foto em proporção", "número e lugar dos furos da pista", "junção da pista com a aranha", "espessura da roda fônica", "tamanho do sensor e folga dele", "comprimento da rosca dos parafusos"])

else:
    # Mestre: o cilindro corre ao longo do guidão; a boca olha para fora (−Y) e a manete gira num pino à frente.
    RM, PIV = 6.5, (20, -20)
    corpo = cil(10.5, -46, 16, eixo="y")                                                     # solido eixo y: contorno (z, x); altura = y
    corpo.data.transform(Matrix.Scale(-1, 4, Vector((0, 1, 0)))); corpo.data.flip_normals()   # boca em −Y
    mais(corpo, prisma(casco([(-14, 40, 4), (17, 40, 4), (-14, -6, 4), (17, -6, 4)]), 7, 27))     # reservatório
    menos(corpo, prisma(casco([(-14, 40, 1.5), (17, 40, 1.5), (-14, -6, 1.5), (17, -6, 1.5)]), 12, 40))
    for s in (-1, 1):
        mais(corpo, prisma(casco([(0, 2, 9), (*PIV, 8)]), *sorted((s * 6, s * 10))))          # garfo que segura o pino da manete
    mais(corpo, caixa(-24, -6, 6, 24, -7, 7)); mais(corpo, cil(17, 5, 25, (0, -33), eixo="y")); menos(corpo, cil(11.1, 0, 30, (0, -33), eixo="y"))    # abraçadeira do guidão
    mais(corpo, solido([(anel([(0, 2, 9), (0, 30, 9)]), -3), (anel([(0, 0, 13), (0, 34, 13)]), 9)]))   # o reservatório nasce do cilindro
    for z in (-15.5, 15.5):                                                                  # orelhas da braçadeira
        mais(corpo, prisma(casco([(z, -26, 5.5), (z * 0.6, -26, 6)]), 7, 23, "y"))
    fundido(corpo, 0.55, 5, 13000)
    menos(corpo, cil(11.13, 0, 30, (0.07, -33.04), eixo="y", n=70))
    menos(corpo, prisma(casco([(-14, 40, 1.5), (17, 40, 1.5), (-14, -6, 1.5), (17, -6, 1.5)]), 12, 40), caixa(-60, 60, -60, 60, 27, 60), caixa(-60, -33.1, -60, 60, -40, 40))
    menos(corpo, caixa(-12, 12, -40, -15.9, -5.9, 5.9), caixa(2, 40, -40, -7, -5.9, 5.9))
    menos(corpo, cil(RM + 0.05, -40, 40, eixo="y")); mais(corpo, cil(9, 40, 47.5, eixo="y"))
    menos(corpo, cil(2, 38, 52, eixo="y", n=32), cil(0.6, 5, 14, (0, 8.4), n=24))             # saída para a mangueira e furo do reservatório
    menos(corpo, cil(3.05, -20, 20, PIV, n=32)); pronta(corpo, "corpo_mestre", 0.7)
    tp = prisma(casco([(-14, 40, 5.2), (17, 40, 5.2), (-14, -6, 5.2), (17, -6, 5.2)]), 27.05, 30.5); mais(tp, prisma(casco([(-11, 37, 3), (14, 37, 3), (-11, -3, 3), (14, -3, 3)]), 30.4, 32))
    for c in ((17, 40), (-14, -6)):                                                          # dois parafusos em cantos opostos, como na prancha
        mais(tp, cil(3, 30, 32.4, c, n=32))
    pronta(tp, "tampa", 0.5)
    pronta(cil(3, -12, 12, PIV, n=32), "pivo", 0.4)
    # Pistão do mestre: dois lábios de borracha e a ponta em que a manete empurra.
    p = cil(6.3, -22, 8, eixo="y"); menos(p, menos(cil(9, 4.4, 7.4, eixo="y"), cil(4, 0, 8.5, eixo="y", n=64)), menos(cil(9, -11, -8.5, eixo="y"), cil(4, -20, 0.5, eixo="y", n=64))); pronta(p, "pistao_mestre", 0.4)
    pronta(menos(solido([(circ(6.4), 4.45), (circ(6.5), 7.35)], "y"), cil(4.02, 0, 8, eixo="y")), "labio_0")
    pronta(menos(cil(6.45, -10.95, -8.55, eixo="y"), cil(4.02, -20, 0, eixo="y")), "labio_1")
    pronta(tubo([(4.4 * math.cos(t * math.pi / 8), 8.9 + 30.2 * t / 112, 4.4 * math.sin(t * math.pi / 8)) for t in range(113)], 0.65), "mola_mestre")
    # Manete: braço curto que empurra o pistão, braço longo dos dedos e bola na ponta.
    m = mais(prisma(casco([(*PIV, 7.5), (4, -30.5, 3)]), -4.4, 4.4), prisma(casco([(0, -27.65, 5.6), (4, -30.8, 2.6)]), -4.3, 4.3))
    CAM = [(20, -20, 7.5), (25, -29, 7), (31, -40, 6.2), (35, -54, 5.6), (36.5, -70, 5.4), (35.5, -88, 5.4), (32.5, -106, 5.3), (28.5, -124, 5), (25, -140, 4.6), (24, -152, 4.4)]
    alt = lambda k: 4.6 + 1.4 * min(1, k / 4)
    for k, (a, b) in enumerate(zip(CAM, CAM[1:])):
        mais(m, solido([(anel([(*a[:2], a[2] * f), (*b[:2], b[2] * f)], 40), h * alt(k)) for f, h in ((0.6, -1), (0.92, -0.6), (1, 0), (0.92, 0.6), (0.6, 1))]))
    mais(m, esfera(6.8, (23.8, -157, 0)))
    ponta = copia(m); menos(m, caixa(-20, 90, -200, -31, -20, 20)); fundido(ponta, 0.5, 6, 6000)
    menos(ponta, caixa(-20, 90, -30.9, 20, -20, 20)); mais(m, ponta); menos(m, cil(3.05, -10, 10, PIV, n=32)); pronta(m, "manete")
    # Outra metade da braçadeira, com dois parafusos, e a saída da mangueira com o parafuso oco.
    ab = prisma(casco([(-15.5, -38, 5.5), (15.5, -38, 5.5), (0, -36, 15.5)]), 7, 23, "y"); menos(ab, caixa(-32.9, 60, -60, 60, -40, 40)); fundido(ab, 0.55, 4, 3000)
    menos(ab, cil(11.1, 0, 30, (0, -33), eixo="y"), caixa(-33.15, 60, -60, 60, -40, 40))
    for z in (-15.5, 15.5):
        menos(ab, ligar((-60, 15, z), (0, 15, z), 2.6), ligar((-60, 15, z), (-45.1, 15, z), 5.2))
    pronta(ab, "bracadeira")
    for k, z in enumerate((-15.5, 15.5)):
        pronta(mais(ligar((-50, 15, z), (-33.2, 15, z), 2.5), ligar((-50, 15, z), (-45.2, 15, z), 4.4, 6)), f"parafuso_bracadeira_{k}", 0.3)
    pronta(mais(cil(8, 47.6, 54.4, eixo="y"), cil(5.6, 54.3, 59.4, eixo="y", n=6), ligar((0, 51, -7), (0, 51, -22), 3.2)), "saida_mangueira", 0.4)   # o bocal desce: para trás ele entraria no suporte do guidão (P132)
    exportar(SAIDA, REL, ["curso do pistão do mestre", "furo do reservatório e sua posição", "comprimentos da manete, com razão 5 da base", "medidas externas do corpo"])
