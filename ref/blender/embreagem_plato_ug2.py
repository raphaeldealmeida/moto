"""P110 · Platô da embreagem da NS200 UG2 (YJP88014, prancha 17, item 5).

Uso: blender -b --python ref/blender/embreagem_plato_ug2.py -- <saida.glb> <relatorio.json>
Fonte da forma: a foto da prancha 17 (uns 90 px), que mostra a face do MOTOR, com a peça de pé sobre as torres (a sombra diz; docs/lotes/conferencia-p110.md):
centro saliente até 0,83 do raio e aba mais baixa em volta; furo de 0,36 do raio com colar; três setores lisos e, entre eles, três pares de cavidades
(uma janela que atravessa e um bolso fundo). Os setores lisos ficam nas torres; as cavidades, nos braços do cubo.
Da mesma família, para entender a construção e sem cota nenhuma: cubo da Pulsar N250 (YJR05011) e conjunto da Dominar 400 (F.C.C.).
Supostos: todas as alturas, a forma das torres (largas, com rampa de um lado e topo plano), o furo do parafuso e os raios de canto. Nada foi extrudado de contorno de foto; nada medido.
X e Y são o x e o z da moto e Z = s, distância ao plano da engrenagem primária, para fora do motor. As medidas são as de lab/src/pecas/embreagem.ts:
lab/test/embreagem3d.test.ts confere que a malha cabe no modelo simples. Trabalha em mm.
"""
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from solidos import *  # noqa: E402,F401,F403

SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]
limpar()
E, G = .02, math.pi / 180                                               # folga para caber no modelo simples
CENTRO, ABA, ATRITO, BASE, FURO, PLACA = 17.2, 20.7, 23.5, 28.8, 43.5, 63.6   # alturas
R, RC, RCOL = 55.3, 46.0, 28.0
pol = lambda r, a: (r * math.cos(a), r * math.sin(a))
torre = lambda k: math.pi / 2 + k * 2 * math.pi / 3
braco = lambda k: torre(k) + math.pi / 3


def setor(r0, r1, a0, a1, canto, n=18, nc=6):
    """Setor de coroa entre os ângulos a0 e a1 (rad), com os quatro cantos arredondados."""
    pts = []
    for r, s in ((r1, 1), (r0, -1)):
        cc = r - s * canto; da = canto / cc; ini, fim = (a0 + da, a1 - da) if s > 0 else (a1 - da, a0 + da); base = 0 if s > 0 else math.pi
        quina = lambda a, de: [(pol(cc, a)[0] + canto * math.cos(a + base + de + math.pi / 2 * i / nc), pol(cc, a)[1] + canto * math.sin(a + base + de + math.pi / 2 * i / nc)) for i in range(nc + 1)]
        pts += quina(ini, -math.pi / 2) + [pol(r, ini + (fim - ini) * i / n) for i in range(1, n)] + quina(fim, 0)
    return pts


# Corpo: centro saliente do lado do motor, com a borda chanfrada, e a aba que aperta o primeiro disco
ob = solido([(circ(RC - 1.3, n=144), CENTRO + E), (circ(RC - E, n=144), CENTRO + 1.5), (circ(RC - E, n=144), ABA + .6)])
ob = mais(ob, solido([(circ(R - 1.0, n=144), ABA + E), (circ(R - E, n=144), ABA + .9), (circ(R - E, n=144), ATRITO - E)]))
# Torres: a base larga entra no cubo; o resto passa pela janela dele, com um lado em rampa, e chega à placa levantadora
for k in range(3):
    t = torre(k)
    ob = mais(ob, solido([(setor(17, 38.6 - E, t - 30.9 * G, t + 30.9 * G, 2), ATRITO - 1), (setor(17, 37.9, t - 29.6 * G, t + 29.6 * G, 2), BASE - E)]))          # o furo do meio corta a face de dentro
    a = [(setor(21.5 + E, 36.8 - E, t - 21.9 * G, t + 21.9 * G, 4.2), BASE - 1), (setor(21.7, 36.4, t - 20.9 * G, t + 17 * G, 4.2), 42), (setor(22.1, 35.4, t - 19.4 * G, t + 12.5 * G, 4.2), PLACA - E)]
    ob = mais(ob, solido(a))
# Furo do meio, com a entrada chanfrada, e as cavidades
ob = menos(ob, solido([(circ(21.8, n=144), CENTRO - 1), (circ(20.1 + E, n=144), CENTRO + 1.7), (circ(20.1 + E, n=144), BASE + 1)]))
for k in range(3):
    m = braco(k)
    ob = menos(ob, prisma(setor(24.0, 43.0, m + 5.5 * G, m + 28.5 * G, 2.2), CENTRO - 2, ATRITO + 2))                                         # janela
    ob = menos(ob, solido([(setor(23.9, 43.1, m - 34 * G, m - 1.5 * G, 2.6), CENTRO - 2), (setor(24.4, 42.6, m - 33 * G, m - 2.5 * G, 2.6), 22.7 - E)]))   # bolso
    ob = menos(ob, cil(3 + E, FURO, PLACA + 2, pol(RCOL, torre(k)), n=36))                                                                # rosca do parafuso
pronta(ob, "plato", .6)
exportar(SAIDA, REL, ["alturas", "forma, altura e rampa das torres", "profundidade dos bolsos", "furo dos parafusos", "raios de canto"])
