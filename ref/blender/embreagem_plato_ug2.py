"""P110 · Platô da embreagem da NS200 UG2 (YJP88014, prancha 17, item 5).

Uso: blender -b --python ref/blender/embreagem_plato_ug2.py -- <saida.glb> <relatorio.json>
Fonte da forma: a foto da prancha 17 (uns 90 px), que mostra a face do MOTOR, com a peça de pé sobre as torres (a sombra diz; docs/lotes/conferencia-p110.md):
centro saliente até 0,83 do raio e aba mais baixa em volta; furo de 0,36 do raio com colar; três setores lisos e, entre eles, três pares de cavidades
(um bolso cego e, separado por uma nervura, um vão que atravessa).
Construção (P130) pelas fotos do platô da Pulsar N250 (YJR05015), que não é desta moto e não deu cota: o bolso fica atrás da torre, com o furo do parafuso no fundo, e o ombro do centro é inclinado.
Da mesma família, para entender a construção e sem cota nenhuma: cubo da Pulsar N250 (YJR05011) e conjunto da Dominar 400 (F.C.C.).
A aba fica 8 mm mais perto das torres do que na P110, porque os braços do cubo avançam para dentro do platô (P114).
Supostos: todas as alturas, a caneca em volta dos braços do cubo, a forma das torres (largas, com ponta usinada) e as rampas dos dois lados delas (P118: o princípio vem do platô da Dominar 400 e do cubo da N250; o ângulo, não), o furo do parafuso e os raios de canto. Nada foi extrudado de contorno de foto; nada medido.
X e Y são o x e o z da moto e Z = s, distância ao plano da engrenagem primária, para fora do motor. As medidas são as de lab/src/pecas/embreagem.ts:
lab/test/embreagem3d.test.ts confere que a malha cabe no modelo simples. Trabalha em mm.
"""
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from solidos import *  # noqa: E402,F401,F403
from embreagem_vao import G, setor, torre, torre_em  # noqa: E402

SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]
limpar()
E = .02                                               # folga para caber no modelo simples
CENTRO, CORPO, BOLSO, ABA, ATRITO, FURO, ALTO, PLACA = 19.2, 23.5, 28.0, 28.7, 31.5, 43.5, 46, 63.6   # alturas (BOLSO: fundo dos bolsos cegos)
R, RC, RCOL = 55.3, 46.0, 28.0
pol = lambda r, a: (r * math.cos(a), r * math.sin(a))
braco = lambda k: torre(k) + math.pi / 3


# Corpo torneado: centro saliente do lado do motor, com a borda e o colar mais altos que a face; em volta dos braços do cubo, uma caneca que leva à aba, abaulada, com um sulco no pé do centro
perfil = [(17, CENTRO + E), (21.6, CENTRO + E), (22.2, CENTRO + .6), (42.6, CENTRO + .6), (44.2, CENTRO + 1.0), (45.6, CENTRO + 2.1), (46.9, 23.3), (48.2, 25.9), (49.1, 27.5), (49.7, 28.3), (50.3, ABA - .03), (51.2, ABA + E),
          (53.6, ABA + .2), (54.7, ABA + .8), (R - E, ABA + 1.7), (R - E, ATRITO - E), (44.6, ATRITO - E), (44.2, ATRITO - .4), (40.4, ATRITO - .4), (39.3 + E, ATRITO - 1.4), (39.3 + E, CORPO - .4), (17, CORPO - .4)]
NV, m = 144, len(perfil)
ob = malha([(*pol(r, 2 * math.pi * i / NV), s) for i in range(NV) for r, s in perfil], [[i * m + k, i * m + (k + 1) % m, (i + 1) % NV * m + (k + 1) % m, (i + 1) % NV * m + k] for i in range(NV) for k in range(m)])
# Torres: nascem na caneca, sobem entre os braços do cubo, passam pela janela e acabam em ponta usinada, onde a placa levantadora encosta. Entre o pé e ALTO os lados são os de `torre_em`
for k in range(3):
    t, (b0, b1) = torre(k), torre_em(k, ALTO); d = .1 * G; lado = lambda s: (torre_em(k, s)[0] + d, torre_em(k, s)[1] - d)
    corpo = solido([(setor(20.6 + E, 39.9 if s < 29.5 else 38.2 if s < 30.5 else 36.6 - E, *lado(s), 1.4), s) for s in [CORPO - .7] + [25, 27, 29, 30, 31, 33, 35, 38, 42, ALTO]]
                   + [(setor(21.4, 35.6, b0 + 2 * d, b1 - 2 * d, 2.0), ALTO + 1.2)])
    ob = mais(ob, corpo, cone(6.15, ALTO - 2, 6.0, PLACA - E, pol(RCOL, t), n=48))               # acima da rampa, só a coluna do parafuso (como no platô da N250)
ob = menos(ob, solido([(circ(21.0, n=NV), CENTRO - .5), (circ(20.1 + E, n=NV), CENTRO + .5), (circ(20.1 + E, n=NV), CORPO + 1)]))      # furo do meio, de uma vez
# Cavidades, em pares: o bolso cego fica atrás da torre, onde há material, e por isso é fundo; o vão que atravessa fica ao lado, separado por uma nervura
for k in range(3):
    t = torre(k)
    ob = menos(ob, solido([(setor(23.9, 43.1, t - 20.6 * G, t + 11.6 * G, 2.6), CENTRO - 2), (setor(24.2, 42.8, t - 20 * G, t + 11 * G, 2.6), CORPO), (setor(24.6, 42.0, t - 19 * G, t + 10.4 * G, 2.6), BOLSO)]))
    ob = menos(ob, solido([(setor(23.9, 43.1, t + 15.2 * G, t + 39.4 * G, 2.0), CENTRO - 2), (setor(24.2, 42.8, t + 15.8 * G, t + 38.8 * G, 2.0), CORPO + .5)]))
    ob = menos(ob, prisma(setor(40.0, 42.4, t + 16.5 * G, t + 38 * G, .9), CORPO, ATRITO + 1))      # o vão segue pela caneca
    ob = menos(ob, cil(2.6, BOLSO - 1, FURO + 1, pol(RCOL, t), n=36), cil(3 + E, FURO, PLACA + 2, pol(RCOL, t), n=36))      # furo do parafuso, que aparece no fundo do bolso
aplicar(ob, "WELD", merge_threshold=0.15)      # pontos quase juntos das booleanas: sem soldar, a malha da moto inteira não alivia
pronta(ob, "plato", .6, segmentos=2)
exportar(SAIDA, REL, ["alturas", "forma e altura das torres", "ângulo das rampas", "profundidade dos bolsos", "furo dos parafusos", "raios de canto"])
