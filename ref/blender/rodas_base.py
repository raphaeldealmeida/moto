"""Partes comuns das duas rodas de liga da NS200 UG2 (P86): aro e braço do raio em Y. Usado por roda_t_ug2.py e roda_d_ug2.py.

Referencial (mm): origem no centro da roda, Y ao longo do eixo (para a esquerda da moto), Z para cima, X para a frente.
Escala: assento do talão de 17 polegadas (norma de aros: 436,6 mm de diâmetro) e aba de cerca de 14 mm; as larguras 2,5 e 3,5 polegadas são da
prancha 32 da carburada e batem com as fotos de perfil da UG2 (cerca de 76 e 102 mm por fora). Nada é contorno extrudado de foto.
"""
import math

from mathutils import Vector
from solidos import *  # noqa: F401,F403

R_ASSENTO, ABA = 218.3, 13.7
R_FORA = R_ASSENTO + ABA


def torno(perfil, n=120):
    """Sólido de revolução em volta de Y de um perfil fechado [(raio, y), ...] que não toca o eixo."""
    m = len(perfil); vs = [(r * math.sin(2 * math.pi * i / n), y, r * math.cos(2 * math.pi * i / n)) for i in range(n) for r, y in perfil]
    return malha(vs, [[i * m + k, i * m + (k + 1) % m, ((i + 1) % n) * m + (k + 1) % m, ((i + 1) % n) * m + k] for i in range(n) for k in range(m)])


def perfil_aro(largura, fundo=205.5, meio_fundo=7.0, parede=4.5):
    """Perfil do aro: abas com a borda arredondada, assento do talão, ressalto que segura o talão, degrau e canal fundo no meio.
    `largura`: entre as abas, por dentro (mm). `fundo`: raio do canal. `meio_fundo`: meia largura do canal."""
    w = largura / 2
    fora = [(fundo, 0), (fundo, meio_fundo), (R_ASSENTO - 4.5, meio_fundo + 5), (R_ASSENTO - 3.2, w - 17), (R_ASSENTO - 1.2, w - 14), (R_ASSENTO - 1.6, w - 11.5),
            (R_ASSENTO, w - 2.5), (R_ASSENTO + 2.5, w), (R_FORA - 4, w + 0.6), (R_FORA - 1, w + 2.6), (R_FORA, w + 5), (R_FORA - 1.5, w + 6.6), (R_FORA - 5, w + 6.4)]
    dentro = [(R_ASSENTO + 1, w + 5), (R_ASSENTO - 5, w + 2.5), (R_ASSENTO - 6.5, w - 6), (R_ASSENTO - 10.5, w - 15), (R_ASSENTO - 12, meio_fundo + 9), (fundo - parede, meio_fundo + 5), (fundo - parede, 0)]
    meia = fora + dentro
    return meia + [(r, -y) for r, y in reversed(meia[1:-1])]


def braco(estacoes, giro=0.0, lado=1):
    """Um braço do raio. `estacoes`: [(raio, desvio, y, meia_largura, meia_altura), ...] do cubo ao aro, em mm: `desvio` é a distância lateral à linha
    do meio do Y. `giro` (rad): direção do Y em volta do eixo (0 = para cima). `lado`: +1 ou -1 (o braço espelhado).
    A seção tem uma aresta ao longo das duas faces (a quina que pega a luz nas fotos) e flancos inclinados."""
    P = [Vector((lado * d, 0, r)) for r, d, *_ in estacoes]; vs = []; n = len(P)
    for i, (_, _, y, a, h) in enumerate(estacoes):
        u = (P[min(i + 1, n - 1)] - P[i]).normalized() if i < n - 1 else (P[i] - P[i - 1]).normalized(); v = (P[i] - P[i - 1]).normalized() if i else u
        t = (u + v).normalized(); k = 1 / max(0.6, t.dot(u)); lat = Vector((t.z, 0, -t.x)) * a * k
        for s, z in ((-1, 0.0), (-0.86, 0.62), (-0.5, 0.92), (0.05, 1.0), (0.55, 0.86), (0.9, 0.55), (1, 0.0), (0.9, -0.55), (0.55, -0.86), (0.05, -1.0), (-0.5, -0.92), (-0.86, -0.62)):
            vs.append(P[i] + lat * s + Vector((0, y + z * h, 0)))
    m = 12; f = [[i * m + k, i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m, (i + 1) * m + k] for i in range(n - 1) for k in range(m)]
    f += [list(range(m))[::-1], [(n - 1) * m + k for k in range(m)]]; c, s = math.cos(giro), math.sin(giro)
    return malha([(p.x * c + p.z * s, p.y, -p.x * s + p.z * c) for p in vs], f)


def em_volta(r, a, y=0.0):
    """Ponto a `r` do eixo, girado de `a` (rad) a partir de cima, na altura y."""
    return Vector((r * math.sin(a), y, r * math.cos(a)))


def raios(ar, estacoes, n=5, fase=0.0, r_max=203.0):
    """Junta em `ar` (aro com o cubo) os n raios em Y, cada um com os dois braços espelhados, aparados dentro da parede do canal (`r_max`)."""
    for k in range(n):
        for lado in (1, -1):
            mais(ar, comum(braco(estacoes, fase + 2 * math.pi * k / n, lado), cil(r_max, -60, 60, eixo="y", n=120)))
    return ar
