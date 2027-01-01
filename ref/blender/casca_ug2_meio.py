"""P91, lote 4 · A chapa preta entre a tampa do tanque e a tampa lateral, com o parafuso, dos dois lados.

Na UG2 ela é a ponta de cima da tampa lateral do tanque (fichas u54.2b e u54.3b): losango preto com a beirada de baixo em faixa levantada.
Contorno lido nas fotos giro-05 e giro-11; o parafuso sai da reta cruzada de giro-04, -05 e -06 (erro de 0,5 pixel ou menos). A profundidade (y) é
suposta: 2 mm para dentro das peças vizinhas da casca, com o parafuso no lugar lido. Referencial e unidades: os de casca_ug2.py. Só verificação.
"""
import numpy as np

from casca_ug2_detalhe import painel
from casca_ug2_mecanica import lado
from casca_ug2_pecas import dentro_de, tubo

LOSANGO = [(.6520, .8215), (.6900, .8310), (.7480, .8385), (.7720, .8378), (.8620, .8180), (.8960, .8055), (.8360, .7560), (.8200, .7420), (.8090, .7375), (.7600, .7610), (.6590, .8060)]
VINCO = [(.6640, .8160), (.7000, .7985), (.7600, .7720), (.8230, .7440)]                                 # dali para baixo, a faixa levantada
PARAFUSO = (.7624, .8186)


def y_chapa(x, z):
    c = float(np.clip(dentro_de(np.array([x]), np.array([z]), LOSANGO)[0] / .018, 0, 1))
    return float(np.interp(x, [.655, .70, .762, .82, .90], [.1040, .1175, .1320, .1530, .1760])) + .004 * c



def tudo(P):
    faixa = lambda a, b: .0018 * np.clip((np.interp(a, *zip(*VINCO)) - b) / .004, 0, 1)
    for s in (1, -1):
        P("fosco", painel(LOSANGO, lado(y_chapa, s), 0, .003, .0018, .006, relevo=faixa, tampa=True, linhas=[VINCO, [(x, z - .004) for x, z in VINCO]]))
        x, z = PARAFUSO; y = y_chapa(x, z)
        P("fosco", tubo([(x, s * (y - .001), z), (x, s * (y + .0018), z)], .0098, 28)); P("prata", tubo([(x, s * (y + .001), z), (x, s * (y + .0062), z)], [.0062, .0052], 24)); P("sulco", tubo([(x, s * (y + .0060), z), (x, s * (y + .0066), z)], .0026, 6))
