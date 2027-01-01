"""P92 · Discos, molas, placa levantadora, parafusos e anéis da embreagem da NS200 UG2 (prancha 17, itens 6, 7, 8, 10, 11, 15 e 16).

Uso: blender -b --python ref/blender/embreagem_pecas_ug2.py -- <saida.glb> <relatorio.json>
Fonte da forma: a foto da prancha 17, desdobrada em ângulo e raio (cada disco tem uns 85 px): 8 abas em cada disco de fricção, de 0,36 do passo; faixa de atrito
de 0,825 a 1 do raio; 30 dentes em cada um dos cinco discos de aço, com a raiz em 43,7 e a ponta em 40,9 mm (acertados com discos sintéticos borrados como a foto; conferidos de novo na P53). Pastilhas: umas 48, leitura fraca. Do manual: espessuras de 3,0 e 1,6 mm. Da prancha: parafuso M6 × 22.
Supostos: arame e voltas da mola, espessura e relevos da placa, cabeça do parafuso, cone do anel e raios de canto. Nada foi extrudado de contorno de foto; nada medido.
Um exemplar de cada, com a base em Z = 0; X e Y são o x e o z da moto e Z cresce para fora do motor. As medidas são as de lab/src/pecas/embreagem.ts, que também diz
onde fica cada exemplar (lugaresDetalhe). Trabalha em mm.
"""
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from solidos import *  # noqa: E402,F401,F403

SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]
limpar()
E = 0.02
pol = lambda r, a: (r * math.cos(a), r * math.sin(a))
c = lambda r, n=144: circ(r, n=n)


def dentado(baixo, alto, n, topo, flanco, fase=0.0, arco=5):
    """Contorno com n dentes: `topo` e `flanco` em fração do passo; o topo e o vale acompanham o círculo."""
    p = 2 * math.pi / n; out = []
    for i in range(n):
        m = i * p + fase
        out += [pol(alto, m + topo * p * (k / arco - .5)) for k in range(arco + 1)]
        v = 1 - topo - 2 * flanco; out += [pol(baixo, m + p * (topo / 2 + flanco + v * k / arco)) for k in range(arco + 1)]
    return out


def pastilhas(r0, r1, z0, z1, n=48, cheio=.86, k=2):
    """Faixa de atrito: pastilhas coladas uma a uma, com o canal de óleo entre elas."""
    p = 2 * math.pi / n; V, F = [], []
    for i in range(n):
        a = [i * p + cheio * p * (j / k - .5) for j in range(k + 1)]; cont = [pol(r1, x) for x in a] + [pol(r0, x) for x in a[::-1]]; b = len(V); m = len(cont)
        V += [(x, y, z) for z in (z0, z1) for x, y in cont]; F += [[b + j for j in range(m)], [b + m + j for j in range(m)]] + [[b + j, b + (j + 1) % m, b + m + (j + 1) % m, b + m + j] for j in range(m)]
    return malha(V, F)


T0, T1 = .81, 2.19                                                      # chapa de 1,4 mm no meio dos 3,0 mm
# Raios publicados (anúncio Newfren F1453R, P37 e P53): cinco de 110 × 91 mm e um de 109,5 × 100; os de aço, 110 mm
for nome, r0, r1 in (("", 45.5, 55), ("_estreita", 50, 54.75)):
    pronta(menos(prisma(dentado(55 - E, 60.4 - E, 8, .33, .004, arco=10), T0 + E, T1 - E), prisma(c(r0 + E), -1, 5)), f"alma{nome}", .35)
    a = pastilhas(r0 + .1, r1 - E, E, T0); b = pastilhas(r0 + .1, r1 - E, T1, 3 - E); pronta(mais(a, b), f"faixa{nome}", .16, segmentos=1)
pronta(menos(prisma(c(55 - E, 180), E, 1.6 - E), prisma(dentado(43.7, 40.9 + E, 30, .34, .04, math.pi / 30), -1, 3)), "aco", .22, segmentos=2)

# Placa levantadora (entra no copo da aba do cubo quando a manete é puxada: raio de 38,4 mm, 4 % menos que os 40 da foto, dentro do erro de 1 px): disco com o assento do rolamento rebaixado no furo, dois relevos em anel e três furos
ob = menos(cil(38.4 - E, 0 + E, 2.4 - E, n=150), cil(14.6 + E, -1, 5, n=96), cil(17.8 - E, 1.2 - E, 5, n=96))
ob = mais(ob, menos(cone(37.2 - E, 2.1, 36.7, 3 - E, n=150), cil(35 + E, 1, 5, n=150)), menos(cone(21.3 - E, 2, 20.8, 3 - E, n=96), cil(18.7 + E, 1, 5, n=96)))
for k in range(3):
    ob = menos(ob, cil(3.1 + E, -1, 6, pol(28, math.pi / 2 + k * 2 * math.pi / 3), n=36))
pronta(ob, "placa", .45)

# Parafuso M6 × 22 de cabeça sextavada com aba: a base da aba fica em Z = 0 e a haste entra no motor
NA, dz, z0 = 36, .125, -22 + E; m = int((22 - E + .4) / dz); V = []
for k in range(m + 1):
    z = z0 + k * dz; ponta = min(1, (z - z0 + .15) / .9); fim = min(1, max(0, (z + 2.6) / .8))                # chanfro da ponta e fim da rosca perto da cabeça
    for i in range(NA):
        t = (z - i / NA) % 1; crista = min(1, max(0, 1.35 - abs(t - .5) * 3.4)); V.append((*pol((2.37 + .53 * crista) * (.78 + .22 * ponta) * (1 - fim) + 2.62 * fim, 2 * math.pi * i / NA), z))
F = [list(range(NA)), [m * NA + i for i in range(NA)]] + [[k * NA + i, k * NA + (i + 1) % NA, (k + 1) * NA + (i + 1) % NA, (k + 1) * NA + i] for k in range(m) for i in range(NA)]
ob = malha(V, F)
ob = mais(ob, cone(6.4 - E, E, 6.1, 1.2 - E, n=48), menos(prisma(circ(4.6 - E, n=6), 1, 5.6 - E), cil(3, 4.9, 7, n=36)))
pronta(ob, "parafuso", .18, segmentos=2)

# Mola montada (36,6 mm): a volta de cada ponta encosta na seguinte e tem a face de apoio esmerilhada
fio, rm, voltas, L = 1.6, 7.7, 9, 36.6
n = voltas * 40; pts = []; d0 = 2 * fio + .06; ini = -.5 * fio; q = (L - 2 * ini - 2 * d0) / (voltas - 2)      # pontas: a primeira volta encosta na segunda
for i in range(n + 1):
    v = i / n * voltas; h = ini + (v * d0 if v < 1 else d0 + (v - 1) * q if v < voltas - 1 else L - 2 * ini - (voltas - v) * d0)
    pts.append((*pol(rm, v * 2 * math.pi), h))
ob = tubo(pts, fio - E, 14)
pronta(menos(ob, cil(14, -4, E), cil(14, L - E, L + 4)), "mola")

# Anéis dentro do último disco: o assento é plano; a mola é um prato raso. Largura de 4,2 mm (±1) pela foto (P53)
pronta(menos(cil(49.5 - E, E, 1.6 - E, n=144), cil(45.3 + E, -1, 3, n=144)), "assento", .2, segmentos=2)
perfil, N = [(45.3 + E, E), (49.5 - E, .35), (49.5 - E, 1 - E), (45.3 + E, .65)], 144
V = [(*pol(r, 2 * math.pi * i / N), h) for i in range(N) for r, h in perfil]
pronta(malha(V, [[i * 4 + k, i * 4 + (k + 1) % 4, (i + 1) % N * 4 + (k + 1) % 4, (i + 1) % N * 4 + k] for i in range(N) for k in range(4)]), "anel")
exportar(SAIDA, REL, ["arame e número de voltas da mola", "espessura e relevos da placa", "cabeça e rosca do parafuso", "canal entre as pastilhas", "raios de canto"])
