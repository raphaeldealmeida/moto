"""P126 · Direção da NS200 UG2 por dentro: coluna com a mesa de baixo (JF121093), mesa de cima (JF151067), pistas e gaiolas de esferas (36DK0159, DK181050 e DK181051),
capa (DK181076), porca de ajuste (DK181075), parafuso de cima, guidão e, em arquivo próprio, o tubo da caixa de direção do quadro (trecho da 52JL1045).

Uso: blender -b --python ref/blender/direcao_ug2.py -- <pasta dos GLB> <pasta dos relatórios> [caixa|conjunto|guidao]
Saem `direcao-caixa.glb`, `direcao-conjunto.glb` e `direcao-guidao.glb`, no mesmo referencial, que o quadro da P128 também deve usar.

**Referencial (mm):** origem no eixo de direção, no plano da boca de baixo do tubo do quadro; Z ao longo do eixo, para cima; X para a frente da moto; Y para a esquerda.
Na moto: lab/src/pecas/direcao-viva.ts (`LUGAR_DIRECAO`).

Fontes: ChapaMotoParts 00531657 (mesa de baixo, seis ângulos), 00531656 (mesa de cima, cinco), 00515440 e 00531663 (porca, capa, parafuso e pista), 00531676 (suporte do guidão).
Proporções da mesa de baixo: 28 pontos em três fotos com a câmera ajustada (erro médio de 0,7 pixel). Mesa de cima: foto de cima, lida ponto a ponto. Escala de tudo: 190 mm entre os tubos
do garfo (suposta). Não é medida.
Nenhum contorno de foto foi extrudado: a forma é uma função de distância montada com anéis, faixas e cilindros.
Supostos: número e diâmetro das esferas, perfil das pistas, a parte do quadro (tubo, ombros e encosto do batente), a coluna maciça e o que nenhuma foto mostra.
"""
import math
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from solidos import *  # noqa: E402,F401,F403
import viga_quadro  # noqa: E402
from rede_sdf import cilindro, faixa, forte, poligono, rampa, rede, suave  # noqa: E402

ARGS = sys.argv[sys.argv.index("--") + 1:]; PASTA, REL = ARGS[:2]; SO = ARGS[2] if len(ARGS) > 2 else ""
BOCA = 2.5                          # a boca de baixo do tubo fica 2,5 mm acima do plano de cima da mesa de baixo: as cotas abaixo saem desse plano, e `poe` leva tudo à origem
AX, AY = 45, 95                     # tubos do garfo: à frente da coluna, e metade da distância entre eles
BATE = 43.5                         # graus, do eixo para trás: a face usinada do chifre
ESTERCO = math.degrees(.6264)       # dir.esterco_max (E009), calibrado pelo raio de giro: o encosto do quadro é o que sobra até o chifre
ESFERA = 3.0                        # raio


def poe(ob, nome, *a, **k):
    ob.data.transform(Matrix.Translation((0, 0, -BOCA))); return pronta(ob, nome, *a, **k)


def revolve(perfil, n=96):
    """Sólido de revolução em Z; perfil fechado [(r, z), ...] que não toca o eixo."""
    m = len(perfil); vs = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for i in range(n) for r, z in perfil]
    return malha(vs, [[i * m + k, i * m + (k + 1) % m, (i + 1) % n * m + (k + 1) % m, (i + 1) % n * m + k] for i in range(n) for k in range(m)])


def arco(c, r, a0, a1, n=12):
    return [(c[0] + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), c[1] + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def setor(x, y, ang, meio, r0, r1):
    """Distância aproximada a um setor de coroa: de `r0` a `r1`, a `meio` graus de cada lado de `ang`."""
    a, m = math.radians(ang), math.radians(meio); u, v = x * math.cos(a) + y * math.sin(a), np.abs(-x * math.sin(a) + y * math.cos(a)); r = np.hypot(x, y)
    return np.maximum(np.maximum(r0 - r, r - r1), v * math.cos(m) - u * math.sin(m))


def caixa_(x, y, z, lo, hi, q=1.5):
    """Caixa de cantos arredondados."""
    d = [np.maximum(a - v, v - b) + q for v, a, b in zip((x, y, z), lo, hi)]; fora = np.sqrt(sum(np.maximum(e, 0) ** 2 for e in d)); return fora + np.minimum(np.maximum(np.maximum(d[0], d[1]), d[2]), 0) - q


# ---------- mesa de baixo, com a coluna ----------
def mesa_baixo(x, y, z):
    e, s = y > 0, np.abs(y)                                                                       # e: lado esquerdo da moto
    anel = forte(np.hypot(x - AX, s - AY) - 31, np.maximum(z, -43 - z), 5)
    bloco = caixa_(x, s, z, (40, 62, -43), (74, 101, -1.5), 7)                                    # onde entram os parafusos que apertam o tubo
    # a viga: desce dos anéis para o meio, e a face de cima do meio é mais baixa
    alto = -2 - 10.5 * rampa(x, 18, 40) * (1 - rampa(s, 36, 62)); baixo = -38 + 11 * rampa(x, 20, 52) * (1 - rampa(s, 44, 72)) + 16 * (1 - rampa(x, 20, 44)) * (1 - rampa(s, 26, 66))
    plano = suave(faixa(x, s, [(44, 0, 26), (46, 40, 25), (45, 95, 24)]), faixa(x, s, [(4, 0, 27), (14, 30, 23), (30, 62, 22), (43, 92, 24)]), 9)
    viga = forte(plano, np.maximum(z - alto, baixo - z), 4)
    q = np.hypot(x, y); cubo = forte(q - np.interp(z, [-43, -38, -25, -18], [21.5, 23.5, 28.6, 29.4]), np.maximum(z + 4.6, -43 - z), 2)
    d = suave(suave(suave(anel, bloco, 5), viga, 7), cubo, 6)
    # chifres do batente: aba curva que sobe por trás, com a face de contato num plano que passa pelo eixo
    a = math.radians(BATE); face = x * math.sin(a) + s * math.cos(a)                               # zero na face; positivo para dentro do chifre
    casco_ = faixa(x, s, [(-29, 31, 5), (-17, 35, 7), (4, 34, 9)]); topo = -.5 - .12 * np.maximum(x + 25, 0) - .035 * np.maximum(s - 30, 0) ** 2
    chifre = forte(forte(casco_, np.maximum(z - topo, -25 - .5 * (x + 30) - z), 3), q - 46, 2); chifre = np.maximum(chifre, 30.6 - q + np.maximum(0, -4.6 - z) * 3)
    d = suave(d, chifre, 4); d = np.maximum(d, -np.maximum(np.maximum(face - .15, -40 * np.ones_like(x) - face), np.maximum(30.4 - q, np.maximum(x + 4, q - 60))))
    d = np.maximum(d, -np.maximum(np.maximum(setor(x, y, 180, 22, 28.5, 40), z + 9), -19 - z))     # faixa usinada na parede de trás do cubo
    # bolsos de baixo: três na frente e um grande de cada lado, com a parede inclinada da fundição
    teto = alto - 6.5; rasga = lambda b: -forte(b - .1 * np.maximum(-20 - z, 0), z - teto, 2)
    for b in (np.maximum(np.abs(x - 58) - 6.5, np.abs(y) - 13), np.maximum(np.abs(x - 58) - 6.5, np.abs(s - 41.5) - 9.5), casco_sdf(x, s, [(13, 38, 6), (38, 34, 5), (40, 59, 8), (30, 60, 6)])):
        d = forte(d, rasga(b - 1), 2)
    # torres com furo, ressaltos claros e a base de um parafuso só do lado esquerdo
    d = suave(d, np.maximum(np.hypot(x - 43, s - 55.5) - 8.2 - .1 * (15.4 - z), np.maximum(z - 15.4, -12 - z)), 2.5)
    d = suave(d, np.maximum(faixa(x, s, [(45, 22.8, 7.4), (51, 22.8, 7.4)]), np.maximum(z + 11.2, -27.5 - z)), .8)
    d = np.where(e, suave(d, cilindro(x, y, z, (19.5, 52), 6.6, -12, -.6), 2), d)
    d = np.where(~e, suave(d, np.maximum(faixa(x, s, [(31, 41, 7), (39, 59, 7)]), np.maximum(z + 15, -39 - z)), 1.5), d)
    furo = lambda c, r, z0, z1: -cilindro(x, s, z, c, r, z0, z1)
    d = np.maximum(d, furo((48, 22.8), 3.3, -60, 10))
    d = np.where(e, np.maximum(d, furo((19.5, 52), 2.6, -9, 10)), np.maximum(d, np.maximum(furo((32, 43), 2.4, -60, -27), furo((38, 57), 2.4, -60, -27))))
    d = np.maximum(d, 24.9 - np.hypot(x - AX, s - AY))                                             # furo do tubo do garfo
    d = np.maximum(d, -np.maximum(faixa(x, s, [(50, 76, .8), (96, 54, .8)]), -60 - z))              # rasgo do aperto
    for h in (-16, -35):                                                                          # parafusos que fecham o rasgo: a cabeça entra pela frente
        f = np.hypot(s - 74, z - h); d = np.maximum(d, -np.maximum(f - 7, 70 - x)); d = np.maximum(d, -np.maximum(f - 4.3, 63 - x))
    d = np.maximum(d, -np.maximum(q - 16.5, z + 39.5))                                             # fundo rebaixado do cubo, com o pino no meio
    d = np.minimum(d, np.maximum(q - 5.5, np.maximum(z + 38, -41 - z)))
    d = np.maximum(d, -np.maximum(q - 28.5, -4.75 - z))                                            # rebaixo do anel de borracha e da pista
    return np.maximum(d, np.minimum(14.72 - q, z + 35.6))                                  # assento da coluna


def aro_c(r0, r1, ang, folga, z0, z1):
    """Luva aberta: a parede usinada do furo do tubo do garfo, com o rasgo do aperto no ângulo `ang`."""
    return prisma([(AX + x, AY + y) for x, y in arco((0, 0), r1, ang + folga, ang + 360 - folga, 72) + arco((0, 0), r0, ang + 360 - folga, ang + folga, 72)], z0, z1)


def reune(ps):
    o = ps[0]
    for p in ps[1:]:
        o = junta(o, p)
    return o


def espelho(ob):
    d = copia(ob); d.data.transform(Matrix.Scale(-1, 4, (0, 1, 0))); d.data.flip_normals(); return d


def usinada_baixo():
    """O alumínio à vista, sem tinta: lâminas de meio milímetro nas faces que a fábrica usina (as que as fotos mostram claras)."""
    a = math.radians(180 - BATE); ux, uy = math.cos(a), math.sin(a); nx, ny = math.sin(a), -math.cos(a)        # ao longo da face e para dentro do chifre
    ch = prisma([(ux * r + nx * e, uy * r + ny * e) for r, e in ((32.5, 0), (42, 0), (42, .6), (32.5, .6))], -13, -4)
    ov = menos(prisma(casco([(45, 22.8, 7), (51, 22.8, 7)]), -11.8, -11.05), cil(3.35, -20, 0, (48, 22.8)))
    luva = aro_c(24.55, 25.3, -60, 5, -42.6, -.4); ps = [ch, ov, luva]; ps += [espelho(p) for p in ps]
    ps.append(menos(cil(6.2, -1.1, -.45, (19.5, 52)), cil(2.65, -9, 9, (19.5, 52))))
    ps.append(menos(prisma(casco([(31, -41, 6.5), (39, -59, 6.5)]), -39.15, -38.5), cil(2.45, -60, 0, (32, -43)), cil(2.45, -60, 0, (38, -57))))
    ps.append(prisma([(r * math.cos(math.radians(g)), r * math.sin(math.radians(g))) for r, gs in ((28.55, range(160, 201, 2)), (27.6, range(200, 159, -2))) for g in gs], -18, -10))
    ps.append(revolve([(17, -43.15), (20.6, -43.15), (20.6, -42.4), (17, -42.4)])); return reune(ps)


def usinada_cima():
    pl = mais(prisma(casco(PLACA), 203.5, 204.3), cil(24.6, 203.5, 204.3, (AX, AY))); menos(pl, cil(21.45, 190, 210, (AX, AY)), *[cil(3.55, 190, 210, c) for c in M8])
    fr = prisma([(58, 87.1), (92, 69.1), (92, 70.9), (58, 88.9)], 190, 210); menos(pl, fr); ps = [pl, aro_c(21.35, 21.9, -28, 5, 175.5, 203.4)]; ps += [espelho(p) for p in ps]
    ps.append(revolve([(14.4, 205.5), (20.6, 205.5), (20.6, 206.05), (14.4, 206.05)])); return reune(ps)


PASSO = 1.0                                                                                       # da rosca da coluna e da porca: suposto


def rosca_coluna():
    """O fio da ponta da coluna, em malha à parte: a moto inteira não o mostra, porque a mesa de cima o cobre."""
    fio = [(r, 164.6 + k * PASSO + z) for k in range(11) for r, z in ((15, .1), (15, .25), (14.35, .6), (14.35, .75))]
    return revolve([(13.9, 164.7), *fio, (13.9, 175.3)])


def coluna():
    fora = [(.01, -35.5), (14.4, -35.5), (14.7, -35.2), (14.7, 6.6), (13.5, 8), (13.5, 118), (15, 121), (15, 164.4), (14.35, 164.9), (14.35, 175.6), (14.2, 175.8), (14.2, 203.6), (13.2, 204.6), (10, 204.6), (10, 200), (7, 197.5), (7, 164), (.01, 160)]
    return revolve(fora)


# ---------- rolamentos: cada um com duas pistas de garganta curva e uma gaiola de esferas ----------
# As esferas encostam nas pistas em diagonal: uma recebe por dentro e de um lado, a outra por fora e do outro. Por isso o par segura peso e balanço.
BAIXO, CIMA = (21.5, 3.6, 20, 25.5), (19.5, 157.6, 18, 23.5)                                      # raio da fila, altura do centro das esferas, quantas, raio de fora da pista do quadro


LABIO = -.25                                                                                       # o alto do lábio, abaixo do centro das esferas: na foto inclinada ele passa a beira em 0,13 a 0,15 do raio, uns 3 mm


def garganta(rf, r0, z0, r1):
    """A face em que as esferas correm: uma curva só, sem degrau, do lábio junto ao furo (r0, z0), onde é quase de pé, até a beira (r1), onde é quase deitada (fotos da pista da UG2).
    É um quarto de elipse; a altura dele sai da conta que o deixa a seis centésimos da esfera, sem a atravessar. Referencial da fila: z = 0 no centro das esferas."""
    curva = lambda b, n: [(r1 - (r1 - r0) * math.cos(u * math.pi / 2 / n), z0 - b * math.sin(u * math.pi / 2 / n)) for u in range(n + 1)]
    perto = lambda b: min(math.hypot(r - rf, z) for r, z in curva(b, 400)); lo, hi = 1, 9
    for _ in range(40):
        m = (lo + hi) / 2; lo, hi = (m, hi) if perto(m) < ESFERA + .06 else (lo, m)
    return curva(hi, 28)


def perfil_pista(rf, ri, ra, z0, zf):
    """Furo, lábio fino, garganta, beira grossa com a quina quebrada e, na face de baixo, o rebaixo da volta toda, atrás de um risco fundo."""
    g = garganta(rf, ri + .6, z0, ra - .45); k = ri + .64 * (ra - ri)
    return [(ri, zf + .5), (ri + .5, zf), (k, zf), (k + .15, zf + .75), (k + .6, zf + .75), (k + .75, zf + .35), (ra - .4, zf + .35), (ra, zf + .75), (ra, g[-1][1] - .4), *g[::-1], (ri + .15, z0), (ri, z0 - .2)]


def pista_coluna(rf, zc, sentido, ri, ra):
    """Pista que gira com a coluna. `sentido`: 1, apoiada por baixo (a de baixo); −1, espelhada (a de cima)."""
    return revolve([(r, zc + sentido * z) for r, z in perfil_pista(rf, ri, ra, LABIO, -7.6)], 128)


def pista_quadro(rf, zc, sentido, re):
    """Pista prensada no tubo do quadro: a mesma forma, virada do avesso em volta da fila de esferas."""
    g = [(2 * rf - r, -z) for r, z in garganta(rf, 2 * rf - re + .6, LABIO, rf + 2.2)]; rh = rf - 2.65
    return revolve([(r, zc + sentido * z) for r, z in [(re, .8), (re, 5.5), (re - .4, 5.9), (rh + .4, 5.9), (rh, 5.5), (rh, g[-1][1] + .3), *g[::-1], (re - .2, .6)]], 128)


def gaiola(rf, zc, n, sentido):
    """Anel fino de chapa com uma janela por esfera: segura as esferas à mesma distância, sem carregar peso."""
    perfil = [(-2.1, -1.0), (-1.5, -1.5), (1.5, 1.5), (1.0, 2.1)]; g = revolve([(rf + r * .95, zc + sentido * (z * .95)) for r, z in perfil], 120)
    b = None
    for i in range(n):
        a = 2 * math.pi * i / n; e = esfera(ESFERA + .22, (rf * math.cos(a), rf * math.sin(a), zc)); b = e if b is None else junta(b, e)
    return menos(g, b)


def junta(a, b):
    bpy.ops.object.select_all(action="DESELECT"); a.select_set(True); b.select_set(True); bpy.context.view_layer.objects.active = a; bpy.ops.object.join(); return a


def esferas(rf, zc, n):
    o = None
    for i in range(n):
        a = 2 * math.pi * i / n; bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=ESFERA, location=(rf * math.cos(a), rf * math.sin(a), zc)); e = bpy.context.active_object
        bpy.ops.object.transform_apply(); o = e if o is None else junta(o, e)
    return o


# ---------- capa, porca, parafuso ----------
def capa():
    """Anel de borracha com a aba virada para baixo: cobre a boca do tubo e tem um lábio por dentro."""
    return revolve([(19, 165.3), (19, 166.9), (21.8, 167), (25.4, 166.7), (27.3, 165.4), (28.1, 163.2), (28.1, 156.6), (27, 156.2), (26.7, 156.8), (26.7, 162.6), (25.2, 165.1), (23.8, 165.3)])


def porca():
    p = revolve([(15.9, 167), (24.5, 167), (25, 167.5), (25, 174.5), (24.5, 175), (21.9, 175), (21.5, 175.4), (21.1, 177), (15.9, 177)], 128)
    for k in range(4):
        b = caixa(22.6, 30, -2.9, 2.9, 160, 180); b.data.transform(Matrix.Rotation(math.radians(20 + 90 * k), 4, "Z")); menos(p, b)
    return p


def rosca_porca():
    """O fio por dentro da porca, encaixado no da coluna com décimos de folga. Também em malha à parte."""
    fio = [(r, 166.6 + k * PASSO + z) for k in range(11) for r, z in ((15.15, .05), (15.15, .3), (14.5, .55), (14.5, .8))]; fio = [(r, z) for r, z in fio if 167.5 < z < 176.5]
    return revolve([(15.95, 167), (15.5, 167), (15.2, 167.4), *fio, (15.2, 176.6), (15.5, 177), (15.95, 177)], 128)


def parafuso():
    """Flange larga, sextavado de 21 mm e rosca fina."""
    rosca = [(7 - (.4 if k % 2 else 0), 176.6 + k * .75) for k in range(34)]
    c = revolve([(.01, 174.6), (4, 174.6), (4, 175.4), (6.2, 175.6), *rosca, (6.7, 202.4), (6.7, 206.02), (18.4, 206.02), (18.7, 206.6), (18.5, 207.6), (13, 209.2), (.01, 209.2)], 72)
    h = revolve([(.01, 208.6), (13, 208.6), (13, 217.6), (11.2, 219.6), (8.6, 219.6), (7.6, 218.8), (.01, 218.8)], 72)
    return mais(c, comum(h, prisma([(12.15 * math.cos(math.radians(60 * k)), 12.15 * math.sin(math.radians(60 * k))) for k in range(6)], 200, 230)))


# ---------- mesa de cima ----------
M8 = ((39.6, 51.4), (22.5, 70.3)); CHAVE = (69.4, -26.7)                                          # furos do suporte do guidão; centro do anel da chave (fica do lado direito)
PLACA = [(61, 74, 9), (40.5, 51, 6.6), (21.5, 70, 6.6), (30, 88, 14)]


def mesa_cima(x, y, z):
    s = np.abs(y); q = np.hypot(x, y); tubo_ = np.hypot(x - AX, s - AY)
    anel = forte(tubo_ - 26.2, np.maximum(z - 203.4, 174.5 - z), 3)
    orelha = forte(faixa(x, s, [(60, 86, 10), (62, 104, 11)]), np.maximum(z - 202, 175.5 - z), 3.5)
    braco = faixa(x, s, [(2, 4, 24), (24, 52, 19.5), (40, 88, 21)]); estrela = suave(braco, faixa(x, s, [(30, 0, 14), (41, 50, 14)]), 8)
    topo = 202.3 - 4 * rampa(-(x - .42 * s), -6, 14) * rampa(s, 14, 40); viga = forte(estrela, np.maximum(z - topo, 176.5 - z), 3)
    cubo = forte(q - 24.6, np.maximum(z - 203.4, 177 - z), 2.5); colar = np.maximum(q - 21, np.maximum(z - 206, 177 - z))
    d = suave(suave(suave(anel, orelha, 4), viga, 5), cubo, 5)
    # braço do anel da chave, num degrau mais baixo
    ponte = forte(faixa(x, y, [(40, 20, 13), (58, -8, 11), (CHAVE[0], CHAVE[1], 12)]), np.maximum(z - 194, 176 - z), 3); ponte = suave(ponte, forte(faixa(x, y, [(38, -24, 12), (52, -44, 8)]), np.maximum(z - 195, 178 - z), 3), 4)
    chave = forte(np.hypot(x - CHAVE[0], y - CHAVE[1]) - 20.8, np.maximum(z - 197.5, 168.5 - z), 1.2); d = suave(suave(d, ponte, 4), chave, 3)
    # placas usinadas, um nada acima da pintura, e o colar do centro
    placa = casco_sdf(x, s, PLACA); d = np.minimum(d, np.maximum(np.minimum(placa, tubo_ - 24.6), np.maximum(z - 204.2, 196 - z))); d = np.minimum(d, colar)
    # janelas: uma cava que afunila até a fresta que atravessa
    cava = poligono(x, s, sentido([(44.5, 38.5), (34.5, 23), (11, 33.5), (14.5, 55.5)]), 3); fresta = poligono(x, s, sentido([(33, 30), (25.5, 29), (15.5, 40), (16.5, 50)]), 2)
    d = forte(d, -np.maximum(cava + .22 * (204 - z), 186 - z), 1.5); d = np.maximum(d, -fresta)
    # por baixo: bolsos em leque a partir do centro, com nervuras
    teto = 195.5; dentro_ = forte(estrela + 3.8, 27.5 - q, 2); leque = np.abs(((np.degrees(np.arctan2(y, x + 14)) + 360) % 24) - 12); nervura = 1.3 - np.radians(leque) * np.hypot(x + 14, y)
    bolso = forte(forte(dentro_, nervura, 1), np.maximum(z - teto, -(cava - 2.6)), 1.5); bolso = np.maximum(bolso, 30.5 - tubo_); d = forte(d, -bolso, 1)
    # dois pinos compridos e duas abas, para baixo
    for cx, cy in ((36, -44), (55, 6)):
        d = suave(d, cilindro(x, y, z, (cx, cy), 8, 150, 192), 2); d = np.maximum(d, -cilindro(x, y, z, (cx, cy), 2.8, 140, 166))
    aba = caixa_(x, s, z, (40, 57, 160), (47, 69, 186), 2.5); d = suave(d, aba, 1.5); d = np.maximum(d, -np.maximum(np.hypot(s - 63, z - 165.5) - 2.4, np.abs(x - 43) - 9))
    # furos
    d = np.maximum(d, 21.7 - tubo_); d = np.maximum(d, 14.6 - q); d = np.maximum(d, -np.maximum(q - 26, z - 177.1)); d = np.maximum(d, 16.2 - np.hypot(x - CHAVE[0], y - CHAVE[1]))
    for cx, cy in M8:                                                                             # roscados e cegos
        d = suave(d, cilindro(x, s, z, (cx, cy), 6.4, 179, 200), 1.5); d = np.maximum(d, -cilindro(x, s, z, (cx, cy), 3.5, 183, 220))
    d = np.maximum(d, -np.maximum(faixa(x, s, [(58, 88, .9), (92, 70, .9)]), 150 - z))                # rasgo do aperto, na frente
    f = np.hypot(x - 66, z - 189); d = np.maximum(d, -np.maximum(f - 6.4, 108 - s)); return np.maximum(d, -np.maximum(f - 4.2, 76 - s))


def casco_sdf(x, y, circulos):
    """Distância aproximada até o casco convexo de círculos (x, y, r), em ordem."""
    return np.minimum.reduce([poligono(x, y, sentido([(a, b) for a, b, _ in circulos]), .01), *[faixa(x, y, [p, r]) for p, r in zip(circulos, circulos[1:] + circulos[:1])]])


def sentido(p):
    return p if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) > 0 else p[::-1]


# ---------- tubo da caixa de direção ----------
def caixa_direcao():
    """Tubo com um assento em cada boca, o encosto do batente atrás e embaixo, e o começo das vigas."""
    t = revolve([(25.5, BOCA), (30.2, BOCA), (30.4, BOCA + .4), (30.4, 15), (28.4, 18), (28.4, 140), (30, 143), (30, 151), (28.5, 152.6), (25.3, 152.8), (25.3, 158.3), (24.9, 158.7), (23.5, 158.7), (23.5, 151.7), (18.5, 151.7), (18.5, 149), (21.5, 146), (21.5, 16), (18.8, 13), (18.8, 9.5), (25.5, 9.5)])
    # dente que desce atrás da mesa de baixo, entre os dois chifres: a largura é o ângulo que sobra do esterço máximo
    m = BATE - ESTERCO; dente = prisma(arco((0, 0), 41.5, 180 - m, 180 + m, 6) + arco((0, 0), 32.2, 180 + m, 180 - m, 6), -19, 14)
    raiz = prisma([(9, -26.5), (9, -44), (20, -44), (62, -30), (62, -26.5)], -7.5, 7.5, "y"); e = mais(raiz, dente)
    def vigas(x, y, z):                                            # o começo das vigas do quadro (P128): a mesma forma, cortada no plano em que o arquivo dele começa; de trás se vê a caixa oca
        d = viga_quadro.viga(*viga_quadro.na_moto(x, y, z - BOCA), tubo=25); return np.maximum(np.maximum(d, -viga_quadro.CHAPA - np.maximum(d, x + 33)), viga_quadro.EMENDA - 5 - x)
    v = menos(rede(vigas, (-67, 2, 8), (6, 108, 138), 1.1, False, 9000), prisma([(-90, -5), (viga_quadro.EMENDA, -5), (viga_quadro.EMENDA, 130), (-90, 130)], -20, 170)); w = copia(v); w.data.transform(Matrix.Scale(-1, 4, (0, 1, 0))); w.data.flip_normals()
    return mais(t, e, v, w)


# ---------- guidão: suportes, barras e manoplas (A, pelas fotos do suporte; o lugar é o da casca da moto) ----------
BARRA0, BARRA1 = np.array([51.5, 90, 325.]), np.array([-24.6, 400, 347.]); EIXO = (BARRA1 - BARRA0) / np.linalg.norm(BARRA1 - BARRA0)


def suporte(x, y, z):
    base = np.maximum(casco_sdf(x, y, [(AX, AY, 26), (40.5, 51, 7), (21.5, 70, 7)]), np.maximum(z - 217, 204.3 - z)); base = forte(base, z - 217, 2)
    p = np.stack([x, y, z], -1) - BARRA0; t = p @ EIXO; r = np.linalg.norm(p - t[..., None] * EIXO, axis=-1); luva = forte(r - 19.5, np.maximum(-4 - t, t - 52), 2.5)   # até 145 mm do meio da moto (a foto de trás do giro dá 151, mais ou menos 7): aí começa a barra nua, e logo depois a braçadeira do cilindro mestre (P132)
    k = np.clip((z - 212) / (322 - 212), 0, 1); cx, cy = AX - 5 + 10 * k, AY - 8 + 30 * k; a, b = 24 - 10 * k, 27 - 6 * k; coluna_ = np.maximum((np.hypot((x - cx) / a, (y - cy) / b) - 1) * 15, np.maximum(z - 322, 212 - z))
    d = suave(suave(base, coluna_, 10), luva, 9); d = np.maximum(d, 204.3 - z); d = np.maximum(d, 11.2 - r)
    d = np.maximum(d, -np.maximum(np.hypot(x - AX, y - AY) - 21.8, z - 214)); janela = np.maximum(np.hypot((x - cx - 1) / (a * .42), (z - 268) / 30) - 1, 0) * 12 - .1; d = np.maximum(d, -np.maximum(janela, cy - y - 2))
    for cx_, cy_ in M8:
        d = np.maximum(d, -cilindro(x, y, z, (cx_, cy_), 4.2, 200, 240)); d = np.maximum(d, -cilindro(x, y, z, (cx_, cy_), 6.8, 213, 300))
    return d


def no_eixo(perfil):
    o = revolve(perfil, 48); m = Vector(EIXO).to_track_quat("Z", "Y").to_matrix().to_4x4(); m.translation = Vector(BARRA0); o.data.transform(m); return o


def dois(ob, nome, *a, **k):
    d = copia(ob); d.data.transform(Matrix.Scale(-1, 4, (0, 1, 0))); d.data.flip_normals(); poe(ob, nome + "_e", *a, **k); poe(d, nome + "_d", *a, **k)


def grava(nome, suposicoes):
    exportar(f"{PASTA}/{nome}.glb", f"{REL}/{nome}.json", suposicoes)


if SO in ("", "caixa"):
    limpar(); poe(caixa_direcao(), "caixa"); grava("direcao-caixa", ["tudo no tubo: diâmetro, parede, assentos e comprimento (saem das pistas e da altura da rosca da porca)", "encosto do batente: largura calculada do esterço máximo do E009", "começo das vigas: a forma é a do quadro (viga_quadro.py)"])
if SO in ("", "conjunto"):
    limpar()
    poe(menos(rede(mesa_baixo, (-50, -130, -48), (82, 130, 20), .9, False, 30000), *[cil(3, -6, 30, (43, s * 55.5), n=32) for s in (1, -1)]), "mesa_inferior"); poe(usinada_baixo(), "mesa_inferior_usinada"); poe(coluna(), "coluna", .3, segmentos=1); poe(rosca_coluna(), "rosca_coluna")
    poe(revolve([(14.9, -4.5), (27.6, -4.5), (28, -4.1), (28, -1.6), (27.2, .6), (26.3, .6), (26, -1.6), (25.9, -3.9), (14.9, -3.9)]), "retentor")
    rf, zc, n, re = BAIXO; poe(pista_coluna(rf, zc + .15, 1, 14.75, 25.5), "pista_mesa"); poe(gaiola(rf, zc, n, 1), "gaiola_baixo"); poe(esferas(rf, zc, n), "esferas_baixo"); poe(pista_quadro(rf, zc, 1, re - .03), "pista_quadro_baixo")
    rf, zc, n, re = CIMA; poe(pista_coluna(rf, zc, -1, 15.1, 23), "pista_porca"); poe(gaiola(rf, zc, n, -1), "gaiola_cima"); poe(esferas(rf, zc, n), "esferas_cima"); poe(pista_quadro(rf, zc, -1, re - .03), "pista_quadro_cima")
    poe(capa(), "capa"); poe(porca(), "porca"); poe(rosca_porca(), "rosca_porca"); poe(parafuso(), "parafuso")
    poe(rede(mesa_cima, (-30, -128, 145), (96, 128, 210), .9, False, 34000), "mesa_superior"); poe(usinada_cima(), "mesa_superior_usinada")
    for i, h in enumerate((-16, -35)):                                                             # parafusos Allen M8 da mesa de baixo (JY121011)
        o = mais(cil(4, 65.5, 72, (74, h), "x", 32), cil(6.5, 71, 78.5, (74, h), "x", 40)); menos(o, cil(3.4, 74, 90, (74, h), "x", 6)); dois(o, f"allen_{i + 1}", .3, segmentos=1)
    grava("direcao-conjunto", ["escala (190 mm entre os tubos)", "esferas: 20 embaixo e 18 em cima, de 6 mm", "perfil das pistas e da gaiola", "coluna maciça", "bolsos e nervuras de baixo só em parte", "altura das mesas"])
if SO in ("", "guidao"):
    limpar(); dois(rede(suporte, (-2, 40, 200), (80, 172, 352), 1.1, False, 12000), "suporte"); dois(no_eixo([(7.5, 0), (11, 0), (11, 322), (7.5, 322)]), "barra")
    dois(no_eixo([(11.1, 168), (16.5, 168), (19.5, 171), (19.5, 178), (16.8, 180), *[(16.6 + .5 * (k % 2), 186 + 8 * k) for k in range(12)], (16.5, 284), (19, 286), (19, 293), (16.5, 295), (11.1, 295)]), "manopla")
    dois(no_eixo([(.01, 322.1), (11, 322.1), (15.5, 300 + 24), (16.8, 346), (13.5, 350), (.01, 350)]), "peso"); grava("direcao-guidao", ["forma dos suportes simplificada", "barra, manopla e peso pelo desenho da casca", "sem manetes, comandos nem espelhos"])
