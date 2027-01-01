"""P110 · Platô da embreagem da NS200 UG2 (YJP88014, prancha 17, item 5).

Uso: blender -b --python ref/blender/embreagem_plato_ug2.py -- <saida.glb> <relatorio.json>
Fonte da forma: a foto da prancha 17 (uns 90 px), que mostra a face do MOTOR, com a peça de pé sobre as torres (a sombra diz; docs/lotes/conferencia-p110.md):
centro saliente até 0,83 do raio e aba mais baixa em volta; furo de 0,36 do raio com colar; três setores lisos e, entre eles, três pares de cavidades
(uma com rampa e um vão que atravessa, e um bolso fundo). Os setores lisos ficam nas torres; as cavidades, nos braços do cubo.
Da mesma família, para entender a construção e sem cota nenhuma: cubo da Pulsar N250 (YJR05011) e conjunto da Dominar 400 (F.C.C.).
Supostos: todas as alturas, a forma das torres (largas, com rampa de um lado e ponta usinada), o furo do parafuso e os raios de canto. Nada foi extrudado de contorno de foto; nada medido.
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
CENTRO, ABA, SALA, ATRITO, BASE, FURO, PLACA = 17.2, 20.7, 22.4, 23.5, 28.8, 43.5, 63.6   # alturas (SALA: fundo das cavidades)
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


# Corpo torneado: centro saliente do lado do motor, com a borda e o colar mais altos que a face; aba abaulada em volta, com um sulco no pé do centro
perfil = [(17, CENTRO + E), (23.0, CENTRO + E), (23.6, CENTRO + .8), (44.0, CENTRO + .8), (44.6, CENTRO + E), (RC - 1.0, CENTRO + E), (RC - E, CENTRO + .9),
          (RC - E, ABA + 1.0), (47.3, ABA + .9), (48.3, ABA + E), (52.0, ABA + E), (54.2, ABA + .7), (R - E, ABA + 1.7), (R - E, ATRITO - E), (44.6, ATRITO - E), (44.2, ATRITO - .4), (17, ATRITO - .4)]
NV, m = 144, len(perfil)
ob = malha([(*pol(r, 2 * math.pi * i / NV), s) for i in range(NV) for r, s in perfil], [[i * m + k, i * m + (k + 1) % m, (i + 1) % NV * m + (k + 1) % m, (i + 1) % NV * m + k] for i in range(NV) for k in range(m)])
# Torres: a base larga sobe em rampa até a janela do cubo; o resto passa por ela, com um lado mais inclinado, e acaba em ponta usinada, onde a placa levantadora encosta
for k in range(3):
    t = torre(k)
    base = solido([(setor(17, 38.6 - E, t - 30.9 * G, t + 30.9 * G, 2), ATRITO - .7), (setor(17, 38.3, t - 30.4 * G, t + 30.4 * G, 2), ATRITO + .8), (setor(17, 37.0, t - 23.6 * G, t + 23.6 * G, 2), BASE - E)])
    corpo = solido([(setor(20.6 + E, 36.8 - E, t - 22.9 * G, t + 22.9 * G, 3.4), BASE - 1), (setor(20.8, 36.4, t - 21.8 * G, t + 19 * G, 3.4), 40), (setor(21.4, 35.2, t - 19.5 * G, t + 13.5 * G, 3.4), 54.5), (setor(22.6, 33.6, t - 15 * G, t + 11 * G, 3.0), 56.5)])
    ob = mais(ob, base, corpo, cone(6.6, 55, 6.2, PLACA - E, pol(RCOL, t), n=48))
ob = menos(ob, solido([(circ(21.0, n=NV), CENTRO - .5), (circ(20.1 + E, n=NV), CENTRO + .5), (circ(20.1 + E, n=NV), BASE + 1)]))      # furo do meio, de uma vez
# Cavidades: cada janela tem uma rampa do lado da torre e só atravessa do outro
for k in range(3):
    m = braco(k)
    ob = menos(ob, solido([(setor(23.9, 43.1, m + 5.0 * G, m + 29.0 * G, 2.2), CENTRO - 2), (setor(24.2, 42.8, m + 5.5 * G, m + 28 * G, 2.2), SALA - E)]))
    ob = menos(ob, prisma(setor(24.2, 42.8, m + 5.5 * G, m + 17 * G, 1.6), CENTRO - 2, ATRITO + 2))
    ob = menos(ob, solido([(setor(23.9, 43.1, m - 34 * G, m - 1.5 * G, 2.6), CENTRO - 2), (setor(24.4, 42.6, m - 33 * G, m - 2.5 * G, 2.6), SALA - E)]))      # bolso
    ob = menos(ob, cil(3 + E, FURO, PLACA + 2, pol(RCOL, torre(k)), n=36))                                                                # rosca do parafuso
pronta(ob, "plato", .6)
exportar(SAIDA, REL, ["alturas", "forma, altura e rampa das torres", "profundidade dos bolsos", "furo dos parafusos", "raios de canto"])
