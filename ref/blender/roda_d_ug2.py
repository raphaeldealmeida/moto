"""Roda dianteira de liga da NS200 UG2 (JR131040) em peças fechadas: aro com raios e cubo, pneu, válvula, rolamentos e bucha (P86).

Uso: blender -b --python ref/blender/roda_d_ug2.py -- <saida.glb> <relatorio.json> [so_aro.glb]
O terceiro arquivo, opcional, traz só o `aro_d` de pé, na posição que ref/blender/comparar_foto.py espera.

Fonte da forma: fotos JR131040-roda-dianteira-chapa-1 a 4, lidas por um juiz sem contexto em docs/lotes/p86-inventario-dianteira.md. Escala: aba de 464 mm.
A linha e a largura dos braços são a tabela 4a do inventário; cubo, orelhas, janelas, rasgos e cavidades, as seções 2 e 4d. Aro: rodas_base.py.
Nada foi extrudado de contorno traçado de foto: são barras de faces planas ao longo de uma linha, anéis, tornos e furos.
Referencial (mm): origem no centro da roda, Y para a esquerda da moto, Z para cima, X para a frente. O disco fica em y negativo (o z do inventário é -y).
A roda já sai girada (FASE) para as cinco orelhas caírem nos furos da aranha de freio-d-disco.glb como a página a monta.
Ajuste declarado: a face das orelhas fica em y = -57,7, onde a aranha do disco já estava; o inventário leu 63 a 66 mm, com erro de 5. Os furos ficam no raio
da aranha, 54,5 mm (o inventário leu 55, com erro de 2).
Supostos: interior do cubo (tubo central, paredes, alojamentos), altura do braço no eixo e inclinação dos flancos, fundo das cavidades,
espessura das orelhas, três dos cinco rasgos e duas das janelas de trás (repetidos por simetria), comprimentos da luva, do retentor e do espaçador, pneu e sulcos.
"""
import bisect
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rodas_base import *  # noqa: E402,F403

ARGS = sys.argv[sys.argv.index("--") + 1:]
SAIDA, REL = ARGS[:2]
limpar()

N, PASSO = 112, 2 * math.pi / 5
FASE = 0.35 - 0.3                                        # ângulo da pinça (fato) menos o do primeiro furo da aranha (freio_d_ug2.py)
FACE, COSTAS = -57.7, 39.0                               # face usinada do disco; face pintada oposta
R_ORELHA = 54.5


def girado(ob, a):
    """Gira em volta de Y como `em_volta`: o que estava em cima (Z) vai para o ângulo `a`."""
    ob.data.transform(Matrix.Rotation(a, 4, "Y")); return ob


def interpola(tabela, x):
    """Valor em x numa tabela [(x, y), ...], em cúbica suave (sem passar dos pontos)."""
    X = [t[0] for t in tabela]; i = max(0, min(len(X) - 2, bisect.bisect(X, x) - 1))
    (x0, y0), (x1, y1) = tabela[i:i + 2]; t = max(0, min(1, (x - x0) / (x1 - x0)))
    d = lambda k: 0 if k in (0, len(X) - 1) else (tabela[k + 1][1] - tabela[k - 1][1]) / (X[k + 1] - X[k - 1])
    h = x1 - x0; return (2 * t**3 - 3 * t**2 + 1) * y0 + (t**3 - 2 * t**2 + t) * h * d(i) + (3 * t**2 - 2 * t**3) * y1 + (t**3 - t**2) * h * d(i + 1)


# ---------- Braços ----------
# Linha do meio de um braço: trechos retos (distância ao longo do meio do par, desvio lateral, raio da dobra), ajustados à tabela 4a do inventário com menos de 1,5 mm de erro.
LINHA = [(48, 15.5, 0), (74, 16.5, 40), (100.9, 12.6, 13), (142.8, 67.1, 45), (190, 100.2, 0)]
LARGURA = [(48, 20), (64, 19), (78, 17.8), (95, 17.4), (102.5, 17.1), (109, 16.2), (115.5, 15), (127, 13.8), (139, 12.6), (145, 11.9), (190, 11.8)]      # tabela 4a menos 0,4 (a silhueta dela inclui um pouco do flanco), por distância ao longo do meio do par
ALTURA = [(46, 10), (95, 10), (112, 9.2), (150, 8.4), (215, 8)]                                   # meia altura na direção do eixo, por raio
CENTRO = [(46, -2), (215, -1.5)]                                                                  # meio do braço em y, por raio


def linha_dobrada():
    """A linha com arcos nas dobras: poucos pontos nos trechos retos, para as faces saírem planas."""
    P = [Vector((x, d)) for x, d, _ in LINHA]; out = [P[0]]
    for i in range(1, len(P) - 1):
        u, v = (P[i] - P[i - 1]).normalized(), (P[i + 1] - P[i]).normalized(); a = u.angle(v); R = LINHA[i][2]; k = R * math.tan(a / 2); n = max(2, math.ceil(math.degrees(a) / 9))
        ini = P[i] - u * k; lado = 1 if u.x * v.y - u.y * v.x > 0 else -1; c = ini + Vector((-u.y, u.x)) * R * lado
        for j in range(n + 1):
            b = lado * a * j / n; q = ini - c; out.append(c + Vector((q.x * math.cos(b) - q.y * math.sin(b), q.x * math.sin(b) + q.y * math.cos(b))))
    return out + [P[-1]]


def secao(a, h, q=1.0):
    """Barra de faces planas: frente estreita, costas um pouco mais largas, flancos inclinados com a quina do molde no meio. `q`: quina quebrada (mm)."""
    F, C, M = 0.52 * a, 0.7 * a, 0.06 * h; nf, nc = (a - F) / (h + M), (a - C) / (h - M)              # inclinação dos flancos
    meia = [(F - q * 0.75, -h), (F + nf * q * 0.75, -h + q * 0.75), (a, M), (C + nc * q, h - q), (C - q, h)]
    return meia + [(-x, y) for x, y in reversed(meia)]


def braco_d(lado, giro, menor=0.0, ate=999.0):
    """Um braço. `menor`: encolhe a seção (mm), para o miolo fundido ficar por dentro das faces planas; `ate`: para nesse raio."""
    L = linha_dobrada(); PE = 7.0; fino = [L[0]]
    for a, b in zip(L, L[1:]):                                                                       # estações do pé, onde o braço alarga até o aro
        rs = [r for r in (193.5, 196, 198, 199.4, 200.4, 201, 206) if a.length < r < b.length]
        for r in rs:
            u = b - a; A, B, C = u.dot(u), 2 * a.dot(u), a.dot(a) - r * r; fino.append(a + u * ((-B + math.sqrt(B * B - 4 * A * C)) / (2 * A)))
        fino.append(b)
    L = [q for q in fino if q.length < ate]; P = [Vector((lado * q.y, 0, q.x)) for q in L]; n = len(P); vs = []
    for i, q in enumerate(L):
        u = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]) if 0 < i < n - 1 else (P[1] - P[0] if i == 0 else P[-1] - P[-2]); d = u.normalized(); lat = Vector((d.z, 0, -d.x)) * lado; r = q.length
        x = max(0.0, min(PE, r - (201 - PE))); pe = PE - math.sqrt(PE * PE - x * x)                    # pé: arco que se funde no aro
        a = interpola(LARGURA, q.x) / 2 + pe - menor; h = interpola(ALTURA, r) + pe * 0.25 - menor; y = interpola(CENTRO, r)
        vs += [P[i] + lat * s + Vector((0, y + z, 0)) for s, z in secao(a, h)]
    m = 10; f = [[i * m + k, i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m, (i + 1) * m + k] for i in range(n - 1) for k in range(m)]
    return girado(malha(vs, f + [list(range(m)), [(n - 1) * m + k for k in range(m)]]), giro)


def macio(perfil, raio=3.6, passo=48):
    """Perfil do aro com as quinas em arco, como na chapa-2. O canto do talão, onde o pneu encosta, fica como é."""
    out = []; n = len(perfil); V = [Vector(p) for p in perfil]
    for i in range(n):
        a, p, b = V[i - 1], V[i], V[(i + 1) % n]; u, v = (p - a).normalized(), (b - p).normalized(); ang = u.angle(v)
        if ang < math.radians(13) or (p.x > 217 and 28 < abs(p.y) < 33):
            out.append(tuple(p)); continue
        k = min(raio * math.tan(ang / 2), 0.42 * (p - a).length, 0.42 * (b - p).length); q0, q1 = p - u * k, p + v * k; m = max(1, math.ceil(math.degrees(ang) / passo))
        out += [tuple(q0 * (1 - w)**2 + p * 2 * w * (1 - w) + q1 * w * w) for w in (j / m for j in range(m + 1))]
    return out


# ---------- Casca fundida ----------
def fundir(ob, triangulos):
    """Como `fundido`, com raio de fundição maior onde os braços nascem do cubo e na forquilha. Devolve a casca fina, de onde saem as normais."""
    aplicar(ob, "REMESH", mode="VOXEL", voxel_size=0.6, adaptivity=0); aplicar(ob, "SMOOTH", factor=0.5, iterations=4)
    g = ob.vertex_groups.new(name="raiz"); rampa = lambda x, a, b: max(0.0, min(1.0, (x - a) / (b - a)))
    for q in ob.data.vertices:
        x, y, z = q.co; r = math.hypot(x, z); a = (math.atan2(x, z) - FASE + PASSO / 2) % PASSO - PASSO / 2
        w = rampa(r, 44, 49) * rampa(-r, -78, -66) * rampa(-abs(y + 10), -37, -30)                       # em volta da raiz
        w = max(w, rampa(r, 82, 87) * rampa(-r, -101, -96) * rampa(-abs(r * math.sin(a)), -9, -6))       # na forquilha
        w = max(w, 0.6 * rampa(r, 190, 196))                                                           # no pé
        if w > 0:
            g.add([q.index], w, "REPLACE")
    aplicar(ob, "SMOOTH", factor=0.5, iterations=45, vertex_group="raiz"); fina = copia(ob)
    aplicar(ob, "DECIMATE", ratio=triangulos / sum(len(p.vertices) - 2 for p in ob.data.polygons)); assert abertas(ob) == 0, "fundir abriu a malha"
    return fina


def concordar(ob, raio):
    """Raio de fundição nos cantos de dentro: engorda a casca `raio` mm e emagrece de novo; o que era canto vivo fica redondo, o resto volta ao lugar."""
    for s in (raio, -raio):
        aplicar(ob, "REMESH", mode="VOXEL", voxel_size=1.0, adaptivity=0); aplicar(ob, "SMOOTH", factor=0.5, iterations=3); aplicar(ob, "DISPLACE", strength=s, mid_level=0)
    aplicar(ob, "REMESH", mode="VOXEL", voxel_size=0.8, adaptivity=0); return ob


def normais_da_fina(ob, fina):
    """A luz corre pela casca aliviada como correria pela fina: cada canto de face fundida toma a normal da casca antes de aliviar. Faces usinadas ficam como estão."""
    from mathutils.bvhtree import BVHTree
    F = fina.data; tree = BVHTree.FromPolygons([q.co for q in F.vertices], [tuple(p.vertices) for p in F.polygons]); nv = [q.normal.copy() for q in F.vertices]
    me = ob.data; novas = [Vector(n.vector) for n in me.corner_normals]
    for p in me.polygons:
        _, n, _, d = tree.find_nearest(p.center, 0.22)
        if n is None or n.dot(p.normal) < 0.8:
            continue
        for li in p.loop_indices:
            q, m, i, d = tree.find_nearest(me.vertices[me.loops[li].vertex_index].co, 0.3)
            if m is None:
                continue
            vs = F.polygons[i].vertices; w = [1 / (0.02 + (F.vertices[k].co - q).length) for k in vs]; v = sum((nv[k] * c for k, c in zip(vs, w)), Vector()).normalized()
            if v.dot(p.normal) > 0.5:
                novas[li] = v
    me.normals_split_custom_set(novas)


# ---------- Cubo ----------
def anel_cubo(rb, c, re, n=180):
    """Contorno do cubo numa altura: círculo `rb` com cinco lombadas (círculos `re` a `c` do eixo), unidos por um máximo suave. Pontos (z, x)."""
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n; d = (a - FASE + PASSO / 2) % PASSO - PASSO / 2; q = re * re - (c * math.sin(d))**2
        lob = c * math.cos(d) + math.sqrt(q) if q > 0 else 0; k = 3.2
        r = max(rb, lob) + k * math.log(1 + math.exp(-abs(rb - lob) / k)) - k * math.log(2) * math.exp(-abs(rb - lob) / k); out.append((r * math.cos(a), r * math.sin(a)))
    return out


def setor(r0, r1, meia, canto, n=4):
    """Janela em setor de anel com cantos redondos, centrada em cima. Pontos (z, x)."""
    P = []
    for r, s, a0 in ((r1, 1, 0), (r0, 1, 90), (r0, -1, 180), (r1, -1, 270)):
        rc = r - canto if r == r1 else r + canto; t = s * (meia - canto / rc)
        for i in range(n + 1):
            b = math.radians(a0 + 90 * i / n); P.append((rc + canto * math.cos(b), t + canto * math.sin(b) / rc))
    Q = []
    for (ra, ta), (rb, tb) in zip(P, P[1:] + P[:1]):
        m = 4 if abs(ta - tb) > 0.15 else 1; Q += [(ra + (rb - ra) * k / m, ta + (tb - ta) * k / m) for k in range(m)]
    return [(r * math.cos(t), r * math.sin(t)) for r, t in Q]


vaos = [FASE + PASSO * (k + 0.5) for k in range(5)]; pares = [FASE + PASSO * k for k in range(5)]
VALVULA, RESSALTO = vaos[2], vaos[2] - math.radians(108)   # onde a chapa-1 mostra a válvula e o ressalto com furo alongado, um em relação ao outro

estrela = solido([(anel_cubo(*q), y) for y, *q in ((-61, 47.6, 54.5, 8), (-52, 48, 54, 8.2), (-46, 48.8, 52, 9.6), (-36, 50.6, 47, 14), (-24, 53.5, 44, 17), (-12, 56.5, 42, 19), (0, 58, 40, 20), (12, 58, 39, 19), (24, 56, 38, 16),
                                                    (33, 54.8, 37, 14), (37, 53.4, 36, 12), (39.4, 51, 34, 10), (40.2, 48, 32, 9))], "y")
for a in pares:
    # Alma entre os braços, mais baixa que eles nas duas faces.
    mais(estrela, girado(solido([([(43.3, -16.7), (43.3, 16.7), (72, 14.6), (86, 11.7), (92, 7), (95, 3), (95.6, 0), (95, -3), (92, -7), (86, -11.7), (72, -14.6)], y) for y in (-6.53, 4.07)], "y"), a))
for a in pares:
    for lado in (1, -1):
        mais(estrela, braco_d(lado, a, 0.5, 118))                                                     # miolo dos troncos: dele saem os raios de fundição
concordar(estrela, 6)
for a in pares:
    menos(estrela, girado(ligar((0, 19, 73), (0, 2.6, 75), 6.5, 32), a))                             # bolso raso nas costas do tronco
mais(estrela, girado(solido([(anel([(70, 0, 5), (78, 0, 5)], 32), y) for y in (0, 6.5)], "y"), RESSALTO))
for a in pares:
    menos(estrela, girado(prisma(casco([(0, -2.2, 3.2), (0, 0, 3.2)], 20), 86, 112), a))              # bolso na forquilha, aberto para fora
fina = fundir(estrela, 6300)
for a in pares:
    for lado in (1, -1):
        mais(estrela, braco_d(lado, a))                                                               # as barras de faces planas, por cima do miolo
menos(estrela, girado(solido([(anel([(71.5, 0, 2), (76.5, 0, 2)], 24), y) for y in (3, 20)], "y"), RESSALTO))

menos(estrela, caixa(-90, 90, COSTAS, 60, -90, 90))
# Usinado e vazado depois de fundido.
menos(estrela, caixa(-90, 90, -80, FACE, -90, 90))
menos(estrela, torno([(23, -48), (39, -48), (42.5, -45), (45, -34), (49, -12), (50.5, 6), (48.5, 22), (46.6, 30), (44.5, 32), (23, 32)], 64))      # oco, com o tubo central
menos(estrela, cil(42.5, -80, FACE + 2.5, eixo="y", n=80))                                          # a face de dentro fica recuada do lábio usinado
menos(estrela, cil(17.55, -80, -39.85, eixo="y", n=48), cil(17.55, 27.95, 80, eixo="y", n=48), cil(13.5, -80, 80, eixo="y", n=24))   # alojamentos e furo do tubo
for a, v in zip(pares, vaos):
    menos(estrela, girado(cil(4.1, -80, -38, (R_ORELHA, 0), eixo="y", n=24), a))                      # furo do parafuso do disco
    cav = cil(6.7, -30, 0.4, (74.5, 0), eixo="y", n=28)                                              # cavidade cega, com a cruz no fundo
    menos(cav, caixa(-0.8, 0.8, -1.6, 5, 60, 90), caixa(-9, 9, -1.6, 5, 73.7, 75.3)); menos(estrela, girado(cav, a))
    menos(estrela, girado(prisma(casco([(0, -6, 4), (0, 6, 4)], 20), 44, 75), v))                      # rasgo do lado
    menos(estrela, girado(prisma(setor(24.5, 39, math.radians(19), 2.4), -80, -40, "y"), v))           # janela do lado do disco
    menos(estrela, girado(prisma(setor(27.5, 45, math.radians(21), 2.6), 20, 80, "y"), v))             # janela das costas

usinada = comum(copia(estrela), *(caixa(-90, 90, FACE - 1, FACE + e, -90, 90) for e in (12, 2.5, 0.38)));   # em etapas: a guarda da booleana estranha perda grande
menos(estrela, caixa(-90, 90, -80, FACE + 0.4, -90, 90))   # lábio e orelhas sem pintura, em malha fina
aplicar(estrela, "DECIMATE", decimate_type="DISSOLVE", angle_limit=math.radians(0.3)); aplicar(usinada, "DECIMATE", decimate_type="DISSOLVE", angle_limit=math.radians(0.3))
aro = torno(macio(perfil_aro(63.5)), N)
# Os pés param no meio da parede do aro, que sobe para os lados: nada sobra por dentro nem fura para o lado do pneu.
mais(aro, comum(estrela, solido([(circ(r, n=N), y) for y, r in ((-80, 211), (-22, 211), (-14.5, 206), (-9.5, 203.3), (9.5, 203.3), (14.5, 206), (22, 211), (60, 211))], "y")))
v = em_volta(1, VALVULA); menos(aro, ligar(v * 190, v * 212, 5.8, 32))                                 # furo da válvula
pronta(aro, "aro_d"); pronta(usinada, "face_usinada_d")

# ---------- Peças soltas ----------
RADIAL = lambda perfil, n=32: solido([(circ(r, n=n), z) for z, r in perfil])                             # torno em volta do raio da roda (Z)
val = RADIAL([(180.25, 4.3), (184, 4.8), (193, 5.4), (196.5, 6.4), (198.6, 8.6), (200.2, 8.8), (200.45, 8.6), (200.5, 5.6), (205.8, 5.6), (205.9, 6.7), (208, 6.2), (209, 4.6)])
pronta(girado(val, VALVULA), "valvula_d"); pronta(girado(RADIAL([(171.5, 2.6), (172.1, 3.1), (180.2, 3.1)], 24), VALVULA), "bico_valvula_d")


def rolamento(y0, y1, nome):
    f = lambda y, s: [(17.5, y), (15.2, y), (14.9, y + s), (11.6, y + s), (11.3, y), (7.55, y)]
    pronta(torno(f(y0, 0.45) + f(y1, -0.45)[::-1], 48), nome)


rolamento(-50.9, -39.9, "rolamento_d_dir"); rolamento(28, 39, "rolamento_d_esq")          # 6202: 15 x 35 x 11 (série ISO); prancha 31 da UG2, item 3
pronta(torno([(17.5, -57.3), (17.5, -51), (15.5, -51), (15.5, -55.5), (13.5, -55.5), (13.5, -52), (11.2, -52), (11, -54.5), (11.2, -57), (12, -57.3)], 48), "retentor_d")     # por fora do rolamento: a prancha o põe entre ele e o disco
pronta(torno([(10.4, -39.85), (10.4, 27.95), (7.6, 27.95), (7.6, -39.85)], 48), "luva_d")                    # tubo que separa os rolamentos (item 5)
pronta(torno([(10.8, -50.95), (10.8, -62), (13, -62.6), (13, -74), (7.6, -74), (7.6, -50.95)], 48), "espacador_d")   # DT131011, entre o rolamento e o pé do garfo (item 10)
b = torno([(23.5, 39.6), (23.5, 46.2), (22.7, 47), (20.5, 47), (20.5, 59.2), (19.7, 60), (13.3, 60), (12.5, 59.2), (12.5, 45), (7.6, 45), (7.6, 39.05), (17, 39.05), (17, 39.6)], 48)
for k in (0, 1):
    menos(b, girado(caixa(-3, 3, 55.5, 70, 5, 30), k * math.pi))                                        # recortes na borda (a foto mostra ao menos um)
pronta(b, "bucha_d")

# Pneu 100/80-17: raio de fora 295,9 e largura 100; talões no assento, a 0,25 mm do aro.
meia = [(295.9, 0), (294.9, 11), (291.2, 22), (284.6, 32.5), (274, 42.5), (261, 48.6), (250, 50), (240, 45.5), (234, 35.5), (230, 31.4), (220.9, 31.3), (218.6, 29), (217.05, 20.4),
        (219, 19), (240, 37), (264, 39), (287.5, 0)]
pn = torno(meia + [(r, -y) for r, y in reversed(meia[1:-1])], 96)
for k in range(28):                                                                                 # sulcos inclinados, alternados dos dois lados (desenho suposto)
    s = 1 if k % 2 else -1; a = 2 * math.pi * k / 28; pts = []
    for y in (3, 14, 25, 34, 40):
        pts.append(em_volta(interpola([(p[1], p[0]) for p in meia[:6]], y) - 1.2 + (4.4 if y > 39 else 0), a + 0.0052 * y, s * y))
    menos(pn, tubo(pts, 3.4, 7))
pronta(pn, "pneu_d")

for ob in PECAS:                                                                                      # normais: superfície lisa, quina viva acima de 32 graus
    ob.data.shade_smooth(); ob.data.set_sharp_from_angle(angle=math.radians(50 if ob is aro else 32))
aplicar(aro, "WEIGHTED_NORMAL", keep_sharp=True, weight=70); normais_da_fina(aro, fina); bpy.data.objects.remove(fina)
if len(ARGS) > 2:                                                                                     # o aro de pé: o importador devolve Y como eixo da roda
    bpy.ops.object.select_all(action="DESELECT"); so = copia(aro); so.data.transform(Matrix.Scale(0.001, 4)); so.select_set(True); bpy.context.view_layer.objects.active = so
    bpy.ops.export_scene.gltf(filepath=ARGS[2], export_format="GLB", use_selection=True, export_yup=True); bpy.data.objects.remove(so)
exportar(SAIDA, REL, ["interior do cubo e alojamentos", "altura do braço no eixo e inclinação dos flancos", "fundo e profundidade das cavidades e bolsos", "três rasgos do lado e duas janelas das costas, por simetria",
                      "comprimento da luva, do retentor e do espaçador do eixo", "bucha das costas: degraus e número de recortes", "seção e sulcos do pneu", "face das orelhas em -57,7 mm (a do disco que já estava na moto)"])
