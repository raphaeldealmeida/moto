"""P128 · Quadro perimetral da NS200 UG2 (52JL1045) com o subchassi, em peças fechadas.

Uso: blender -b --python ref/blender/quadro_ug2.py -- <saida.glb> <relatorio.json> <direcao-caixa.glb>
A caixa de direção da P126 entra no arquivo, no lugar dela na moto: é parte do quadro, e assim a ficha e a moto inteira usam um arquivo só. Rode antes ref/blender/direcao_ug2.py.

**Referencial (mm): o da moto.** x para a frente a partir do contato do pneu de trás, y para a esquerda, z para cima. A caixa de direção é a da P126 (direcao-caixa.glb), e a viga começa onde a dela acaba.
Forma da viga: viga_quadro.py. Lugares dos tubos e das chapas: três figuras do fabricante do quadro nu (medir_quadro.py; 2012, BS4 e BS6; a prancha 25 da UG2 traz a mesma vista da BS6), com as câmeras ajustadas.
Fixações: pivô e olhal do amortecedor, os do 3D; chapa do motor e pedaleiras, fotos da UG2 (P122); orelhas do motor, carcaça do manual da FI ABS com as da figura. Tabela em docs/lotes/referencias-p128.md.
Nenhum contorno de foto foi extrudado. Supostos: diâmetro dos tubos, espessura das chapas, o lado direito (espelho), as presilhas, a distância do meio das orelhas do motor e tudo o que as figuras não mostram.
"""
import math
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from solidos import *  # noqa: E402,F401,F403
from rede_sdf import curva, encosta, rede, uma_rede  # noqa: E402,F401
import viga_quadro as vq  # noqa: E402

ARGS = sys.argv[sys.argv.index("--") + 1:]; SAIDA, REL, CAIXA = ARGS[:3]
U = (499.3, 694.5)                                                                    # olhal de cima do amortecedor (monoshock.*)
T = (462, 716)                                                                        # travessa dele. As figuras a põem em (522; 717): ali fica a caixa de ar do 3D, e ela foi para trás do olhal (pendência no laudo)
MOTOR = [(844.6, 596), (873.4, 624.2), (909, 632.5)]                                  # chapa da frente
LUG_A, LUG_B = (619, 458), (588, 342)                                                 # orelhas de trás: em cima e embaixo
TUBO_A, TUBO_B = (596, 522), (527, 306)
PEDAL = [(355.8, 625), (448, 575)]
LADOS = (1, -1)
NO_TUBO = Matrix(((vq.COS, 0, -vq.SEN, vq.eixo(0)[0]), (0, 1, 0, 0), (vq.SEN, 0, vq.COS, vq.eixo(0)[2]), (0, 0, 0, 1)))


def espelho(ob):
    o = copia(ob); o.data.transform(Matrix.Scale(-1, 4, (0, 1, 0))); o.data.flip_normals(); return o


def dois(ob, nome, *a, **k):
    d = espelho(ob); pronta(ob, nome + "_e", *a, **k); pronta(d, nome + "_d", *a, **k)


def chapa(P, y0, y1, furos=(), liso=1):
    """Chapa de lado, com contorno (x, z) amaciado, entre y0 e y1. `furos`: (x, z, raio)."""
    o = prisma([(z, x) for x, z in (vq.chaikin(P, liso) if liso else P)], y0, y1, "y")
    return menos(o, *[cil(r, y0 - 5, y1 + 5, (z, x), "y", 32) for x, z, r in furos]) if furos else o


bucha = lambda c, r, y0, y1, n=36: cil(r, y0, y1, (c[1], c[0]), "y", n)
def argola(c, R_, r, y0, y1):
    return menos(bucha(c, R_, y0, y1), bucha(c, r, y0 - 2, y1 + 2))
def bolsa(c, r1, d, r2, y0, y1):
    """Chapa que une um tubo (raio r1 em c) a um furo (em d)."""
    return prisma(casco([(c[1], c[0], r1), (d[1], d[0], r2)]), y0, y1, "y")
def dentro_de(P, d):
    """O contorno (x, z) recolhido de `d` mm."""
    n = len(P); s = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(P, P[1:] + P[:1])); g = 1 if s > 0 else -1; r = []
    for i in range(n):
        a, b, c = Vector(P[i - 1]), Vector(P[i]), Vector(P[(i + 1) % n]); u, v = (b - a).normalized(), (c - b).normalized(); m = Vector((-(u + v).y, (u + v).x)).normalized(); r.append(tuple(b + m * g * d / max(.5, m.dot(Vector((-u.y, u.x))))))
    return r
def bandeja(P, y0, y1, furos=(), e=2.6, fundo=0):
    """Chapa dobrada: fundo de um lado e a borda virada para o outro (`fundo` 0: o fundo fica em y0; 1: em y1)."""
    C = vq.chaikin(P, 1); o = prisma([(z, x) for x, z in C], y0, y1, "y"); m = prisma([(z, x) for x, z in dentro_de(C, e)], *((y0 + e, y1 + 2) if not fundo else (y0 - 2, y1 - e)), "y")
    return menos(o, m, *[cil(r, y0 - 5, y1 + 5, (z, x), "y", 32) for x, z, r in furos])
def junta(a, *b):
    """União que tolera peças soltas e faces quase iguais."""
    return mais(a, *b)


def vigas():
    lo, hi = (474, 2, 250), (1075, 172, 850); corte = lambda f, a: lambda x, y, z: np.maximum(f(x, y, z), vq.no_tubo(x, y, z)[0] - vq.EMENDA - a)
    fora = rede(corte(vq.viga, 7), lo, hi, 2.0, False, 30000); dentro = rede(corte(vq.miolo, 14), lo, hi, 2.6, False, 9000)
    faca = caixa(vq.EMENDA, 80, -5, 140, -80, 220); faca.data.transform(NO_TUBO); fora = menos(fora, faca)                                   # a emenda com a caixa de direção é um plano
    v = menos(menos(fora, dentro), *[cil(r, a, b, (z, x), 'y', 48) for x, z, r, a, b in vq.furos()])
    if volume(v) <= 0:
        raise SystemExit("viga vazia")
    dois(v, "viga")


def frente():
    # chapa de prender o motor, encostada por dentro da viga
    P = [(806, 627), (815, 590), (836, 578), (858, 586), (872, 606), (903, 612), (924, 622), (928, 655), (900, 672), (850, 650)]; y1 = 92.0
    c = chapa(P, y1 - 4, y1, [(x, z, 5.2) for x, z in MOTOR]); c = mais(c, *[argola(m, 10, 5.2, y1 - 9, y1 - 3.5) for m in MOTOR]); dois(c, "chapa_motor", .8, segmentos=2)
    # travessa da frente, entre as vigas
    pronta(menos(cil(9.5, -71, 71, (756, 931), "y", 32), cil(7.5, -90, 90, (756, 931), "y", 32)), "travessa_frente", .4, segmentos=1)
    # duas chapas de reforço atrás do tubo da direção: em cima, inteira; embaixo, com furo
    def leque(s, cheia):
        pts = [(-30.5, 9), (-44, 19), (-57, 28)]; o = prisma([(x, y) for x, y in pts] + [(x, -y) for x, y in pts[::-1]], s, s + 3)
        if not cheia:
            o = menos(o, prisma(casco([(-46, 0, 7), (-42, 0, 7)]), s - 3, s + 6))
        o.data.transform(NO_TUBO); return o
    pronta(leque(104, True), "reforco_cima", .5, segmentos=1); pronta(leque(44, False), "reforco_baixo", .5, segmentos=1)


def motor():
    a = cil(13, -112.5, 112.5, (TUBO_A[1], TUBO_A[0]), "y", 40)
    for y in (14, 80):
        a = mais(a, prisma(casco([(TUBO_A[1], TUBO_A[0], 16), (LUG_A[1], LUG_A[0], 12.5), (502, 618, 9)]), y - 2.5, y + 2.5, "y"))
    pronta(menos(a, cil(5.2, 0, 100, (LUG_A[1], LUG_A[0]), "y", 32), cil(10.5, -130, 130, (TUBO_A[1], TUBO_A[0]), "y", 32)), "travessa_alta", .7, segmentos=2)
    b = cil(12.5, -113.5, 113.5, (TUBO_B[1], TUBO_B[0]), "y", 40)
    for y in (-16, 79):
        b = mais(b, prisma(casco([(TUBO_B[1], TUBO_B[0], 16), (LUG_B[1], LUG_B[0], 12.5), (307, 562, 9)]), y - 2.5, y + 2.5, "y"))
    pronta(menos(b, cil(5.2, -40, 100, (LUG_B[1], LUG_B[0]), "y", 32), cil(10, -130, 130, (TUBO_B[1], TUBO_B[0]), "y", 32)), "travessa_baixo", .7, segmentos=2)


def tras():
    oco = lambda P, r, n: menos(tubo(curva(P, 5), r, n), tubo([tuple(np.array(P[0]) * 1.0 + (np.array(P[0]) - P[1]) * .1)] + curva(P, 5)[1:-1] + [tuple(np.array(P[-1]) + (np.array(P[-1]) - P[-2]) * .3)], r - 2.2, n))
    dois(oco(vq.TRILHO, vq.R_TRILHO, 24), "trilho"); dois(oco(vq.ESCORA, vq.R_ESCORA, 20), "escora")
    # ampulheta entre o trilho e a escora, com a chapa do começo da escora e a bucha
    A = [(490, 716), (576, 706), (570, 678), (545, 656), (539, 630), (552, 606), (562, 588), (548, 556), (508, 562), (446, 606), (450, 630), (486, 630), (506, 650), (506, 680)]
    am = bandeja(A, 90.6, 99.5, [(536, 690, 5), (524, 644, 4), (478, 614, 5)])
    dois(am, "ampulheta", .5, segmentos=1)
    # caixa da raiz da escora: chapa dobrada que a prende à viga, com a bucha
    cx = bandeja([(566, 571), (562, 594), (532, 614), (500, 626), (494, 604), (504, 575)], 100.5, 116, [(526, 592, 7)], 3, 1); cx = mais(cx, argola((526, 592), 12, 7, 112, 119)); dois(cx, "raiz_escora", .8, segmentos=2)
    # travessa de cima do amortecedor: tubo entre os trilhos, com as duas orelhas do olhal
    t = cil(11, -92.5, 92.5, (T[1], T[0]), "y", 36)
    for y in (-15.3, 15.3):
        t = mais(t, bolsa(T, 14, U, 10.5, y - 2.1, y + 2.1))
    t = menos(t, cil(5.15, -40, 40, (U[1], U[0]), "y", 32), cil(9, -110, 110, (T[1], T[0]), "y", 32)); pronta(t, "travessa_amortecedor", .6, segmentos=2)
    # ponte do banco: chapa estampada de trilho a trilho, com o miolo mais alto e estreito
    zs = lambda x: np.interp(x, [140, 180, 225], [813, 797, 778]); aneis = []; FAIXAS_P = ((-108, 158, 212, -3), (-90, 150, 222, 2), (-72, 152, 218, 3.5), (-52, 164, 206, 8), (52, 164, 206, 8), (72, 152, 218, 3.5), (90, 150, 222, 2), (108, 158, 212, -3))
    for y, x0, x1, h in FAIXAS_P:
        s = [(zs(x) + h, x) for x in np.linspace(x0, x1, 6)]; aneis.append(([(a + 3.4, b) for a, b in s] + s[::-1], y))
    b = solido(aneis, "y"); saia = []
    for (c, y), (_, y0, y1, h) in zip(aneis, FAIXAS_P):                                                     # a chapa vira para baixo nas beiradas
        s = [(zs(x) + h, x) for x in np.linspace(y0, y1, 6)]; saia.append(([(a + 1, b_) for a, b_ in s] + [(a - 8, b_) for a, b_ in s[::-1]], y))
    s2 = [([(a if i < 6 else a - 3, b_ + (3 if k in (0,) else -3 if k == 5 else 0)) for i, (a, b_) in enumerate(c) for k in [i if i < 6 else 11 - i]], y * 1.01) for c, y in saia]
    b = mais(b, menos(solido(saia, "y"), solido([([(a - (2 if i < 6 else 0), b_) for i, (a, b_) in enumerate(c)], y) for c, y in s2], "y"))); dz = lambda x, y, r: cil(r, 740, 860, (x, y), "z", 28); pronta(menos(b, dz(186, 0, 9), *[dz(186, s * 87, 5) for s in LADOS], *[dz(x, s * 38, 4) for s in LADOS for x in (176, 196)]), "ponte_banco", .7, segmentos=2)
    # tampas em U na ponta dos trilhos, com dois furos, e a travessa da ponta
    u = prisma([(50, 838), (50, 874), (90, 874), (90, 838), (87, 838), (87, 871), (53, 871), (53, 838)], -27, 28, "x"); u.data.transform(Matrix.Translation((0, 0, 846)) @ Matrix.Rotation(.30, 4, "Y") @ Matrix.Translation((0, 0, -846)))
    bico = prisma([(820, -40), (862, -40), (838, -8), (820, -8)], 40, 100, "y"); dois(menos(u, bico, *[cil(3.4, 820, 900, (x, 70), "z", 24) for x in (-12, 14)]), "ponta", .6, segmentos=1)
    pronta(cil(8, -58, 58, (843, 8), "y", 28), "travessa_rabeta", .5, segmentos=1)
    # orelha do tanque, na ponta da frente do trilho
    o = prisma([(x, y) for x, y in vq.chaikin([(736, 88), (736, 122), (772, 122), (786, 114), (786, 96), (772, 88)])], 717, 720.5); o = mais(o, prisma([(89, 695), (89, 719), (92.5, 719), (92.5, 695)], 738, 764, "x")); o = menos(o, cil(8, 700, 740, (763, 104), "z", 32))
    o = juntas(o, prisma([(697, 732), (707, 760), (729.5, 815), (741, 846), (737, 846), (722, 817), (699, 762), (689, 734)], 96, 120, 'y')); dois(o, "orelha_tanque", .5, segmentos=1)
    # chapas da pedaleira, embaixo da escora: os furos das fotos da UG2
    z_esc = lambda x: np.interp(x, [p[0] for p in vq.ESCORA[::-1]], [p[2] for p in vq.ESCORA[::-1]]); q = None
    for (x, z), w in zip(PEDAL, (17, 19)):
        topo = z_esc(x); c = bandeja([(x - w - 11, topo + 3), (x + w + 11, topo - 8), (x + w, z + 4), (x + w - 7, z - 15), (x - w + 7, z - 13), (x - w - 1, z + 8)], 108, 116.5, [(x, z, 5)], 2.6, 1); c = mais(c, argola((x, z), 9.5, 5, 109, 114.5)); q = c if q is None else juntas(q, c)
    dois(q, "chapa_pedaleira", .6, segmentos=1)
    # argola embaixo da escora e presilhas em cima do trilho
    g = mais(argola((282, 674), 16, 9, 86, 91), chapa([(258, 711), (306, 690), (296, 680), (268, 682)], 86, 91, liso=0)); pronta(g, "argola", .6, segmentos=1)
    zt = lambda x: np.interp(x, [p[0] for p in vq.TRILHO[::-1]], [p[2] for p in vq.TRILHO[::-1]]) + vq.R_TRILHO; pr = None
    for x in (632, 440, 348):
        z = zt(x) - vq.R_TRILHO; c = menos(mais(caixa(x - 10, x + 10, 117.5, 120, z - 12, z + 16), caixa(x - 10, x + 10, 117.5, 126, z + 13.5, z + 16)), cil(3.2, 112, 124, (z, x), 'y', 20)); pr = c if pr is None else juntas(pr, c)
    dois(pr, "presilhas", .4, segmentos=1)


def juntas(a, b):
    """Duas chapas separadas numa malha só."""
    bpy.ops.object.select_all(action="DESELECT"); b.select_set(True); a.select_set(True); bpy.context.view_layer.objects.active = a; bpy.ops.object.join(); return a


def caixa_de_direcao():
    """A malha de direcao-caixa.glb, sem mudança, do referencial do eixo de direção para o da moto."""
    antes = set(bpy.context.scene.objects); bpy.ops.import_scene.gltf(filepath=CAIXA); o, = [x for x in bpy.context.scene.objects if x not in antes]
    o.data.transform(NO_TUBO @ Matrix.Scale(1000, 4) @ Matrix.Rotation(-math.pi / 2, 4, "X") @ o.matrix_world); o.matrix_world = Matrix(); pronta(o, "caixa")


limpar(); caixa_de_direcao(); vigas(); frente(); motor(); tras()
exportar(SAIDA, REL, ["seção fechada das vigas, com chapa de 2,5 mm (faixa de 1,5 a 4) e sem nervura de dentro", "lado direito: espelho do esquerdo", "diâmetro do trilho (27 mm) e da escora (20 mm)", "distância do meio das orelhas do motor", "espessura das chapas e presilhas", "soldas não desenhadas"])
