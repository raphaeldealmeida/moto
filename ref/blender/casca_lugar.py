"""P122 · Quanto cada corpo da casca anda em relação ao lugar em que foi desenhado: o ponto único dessa correção.

As cotas de casca_ug2*.py foram lidas com câmeras que olhavam de cima demais: o que fica dos lados da moto saiu uns 10 mm alto. Medida, faixa e decisão em
docs/lotes/altura-casca-p122.md (ref/blender/medir_casca.py). As cotas continuam como foram lidas; `por`, em casca_ug2.py, soma o deslocamento do corpo em uso.
Ficam onde estavam: tanque, tampa central, banco (menos a borda de baixo, `saia_banco`), rabeta, máscara, painel, garfo, guidão, rodas, balança, amortecedor e pedaleiras (0 a 4 mm, dentro da faixa).
Metros: x para a frente, z para cima. O site usa o mesmo `quadro` em lab/src/ui/pecas-soltas.ts (DESCE_QUADRO); lab/test/casca-lugar.test.ts confere.
"""
import contextlib

import numpy as np

QUADRO = -.0105                                                         # viga, suportes, abas, radiador e defletores, quilha, protetor, cárter, cilindro e tampas laterais
MAGNETO = (.0150, -.0154)                                               # tampa esquerda do motor, com a do pinhão
EMBREAGEM = (.0035, -.0040)                                             # tampa da embreagem
ESCAPE = -.0165                                                         # embaixo; na ponta que entra no cabeçote, o mesmo que o quadro


def rampa(z, a, b):
    """0 em z = a, 1 em z = b, sem quina."""
    t = np.clip((z - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


CORPOS = {                                                              # corpo -> (dx, dz) de cada ponto (x, z)
    "quadro": lambda x, z: (0, QUADRO),
    "magneto": lambda x, z: MAGNETO,
    "embreagem": lambda x, z: EMBREAGEM,
    "escape": lambda x, z: (0, ESCAPE + (QUADRO - ESCAPE) * rampa(z, .30, .50)),
    "abas": lambda x, z: (0, QUADRO),                                     # o chifre, que se prende também à capa, tem regra própria (`chifre`)
    "faixa do bico": lambda x, z: (0, QUADRO * (1 - .5 * rampa(z, .765, .805))),     # pintada no chifre: em cima anda a metade
    "sob a capa": lambda x, z: (0, QUADRO * (1 - rampa(z, .77, .85))),    # chapa preta entre a capa, que fica, e a aba, que desce
}
_em_uso = [None]


@contextlib.contextmanager
def corpo(nome):
    """Tudo o que for posto na casca aqui dentro anda com esse corpo."""
    _em_uso.append(nome)
    try:
        yield
    finally:
        _em_uso.pop()


def leva(V, nome=None):
    """Pontos (n, 3) no lugar novo, pelo corpo em uso (ou pelo corpo `nome`)."""
    nome = nome or _em_uso[-1]
    if nome is None:
        return V
    V = np.array(V, float); dx, dz = CORPOS[nome](V[:, 0], V[:, 2]); V[:, 0] += dx; V[:, 2] += dz; return V


def leva_xz(pontos, nome):
    """O mesmo para uma lista de (x, z): as faixas pintadas, projetadas de lado."""
    return [tuple(q[[0, 2]]) for q in leva([(x, 0, z) for x, z in pontos], nome)]


def chifre(a, d, e):
    """Lâmina de cima da aba: a borda de fora (d, e) desce com a aba; a de dentro (a), junto ao garfo e à capa do tanque, já estava no lugar e só desce no nariz."""
    solta = rampa(a[0], .878, .935); fora = np.array([0, 0, QUADRO]); tras = np.array([-.003 * (1 - solta), 0, 0])          # atrás, onde assenta na capa, desce metade: nem fresta nem quina
    return a + fora * rampa(a[0], 1.09, 1.15), d + fora * (.5 + .5 * solta) + tras, e + fora * (.5 + .5 * solta) + tras


def saia_banco(linhas):
    """Banco do piloto: a borda de baixo desce com a tampa lateral em que se assenta; o topo, que está no lugar, fica. Atrás, onde a rabeta a cobre, não desce."""
    desce = (0, 0, .15, .6, 1)                                          # do meio do assento à borda de baixo
    return [[(x, y, float(z + k * QUADRO * rampa(linha[0][0], .20, .31))) for k, (x, y, z) in zip(desce, linha)] for linha in linhas]


# Pedaços da casca da artista que ainda estão nela: os que não aparecem aqui ficam parados.
def corpo_antigo(nome, lo, hi):
    """Corpo de um pedaço da casca da artista, pelo objeto e pela caixa dele (já no lugar da UG2)."""
    if nome == "Plane.005":                                             # o parafuso dela (Plane.002) fica: na foto ele está até mais alto
        return "sob a capa"
    if nome in ("Cylinder.076", "Cube.060"):
        return "quadro"                                                 # parafusos do motor
    if nome == "Cube.003" and lo[0] > .60:
        return "quadro"                                                 # suportes do radiador e do alto do quadro
    if nome == "Cylinder.084" and lo[0] > .54 and hi[2] < .30:
        return "quadro"                                                 # parafusos da quilha e eixo do cavalete
    return None
