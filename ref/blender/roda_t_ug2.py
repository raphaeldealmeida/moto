"""Roda traseira da NS200 UG2 (JR131246) em peças fechadas, pelas fotos (P86): `pneu`, `aro` (aro, raios e cubo numa fundição só)
e `aro_usinado`, casca de 0,4 mm com as faces do cubo que as fotos mostram em metal claro (na peça real é o mesmo metal, sem tinta; não é peça à parte).

Uso: blender -b --python ref/blender/roda_t_ug2.py -- <saida.glb> <relatorio.json>

Fontes: inventário escrito por um juiz sem contexto (docs/lotes/p86-inventario-traseira.md), pelas fotos JR131246-roda-traseira-ml-1 a 4 e -chapa-1 a 4.
Escala: assento do aro de 17 polegadas e largura 3,5 polegadas (rodas_base.py). Pneu: medida 130/70-17.
Referencial (mm): origem no centro da roda, Y para a esquerda da moto, Z para cima, X para a frente. O disco fica do lado direito (y negativo).
O inventário conta z a partir da borda da aba do lado do disco: y = -(51 + z). Ângulos: vistos do lado do disco, sentido horário, a partir do par A (para cima).
Nada é contorno extrudado de foto: o aro é um torno, os braços são seções varridas pela linha da tabela 4 e o cubo são tornos, cascos e furos.
Os pés dos braços, das nervuras e dos apoios alargam em curva, como na peça fundida; as faces usinadas e os furos são cortados depois.
Supostos: fundo da canaleta dos braços, espessuras de parede (aro, tambor, prato), fundo do prato e do copo, cavidade cega no V, profundidade dos
alojamentos dos rolamentos e dos furos roscados, quinta janela, diâmetro do furo da válvula, haste da válvula e todo o pneu, menos raio e largura.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rodas_base import *  # noqa: E402,F401,F403
from rodas_base import R_ASSENTO, R_FORA, em_volta, perfil_aro, torno  # noqa: E402

SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]
limpar()
FUNDO, PAREDE, VAO = 202.0, 3.4, 198.6                              # canal do aro, parede e raio livre por dentro
R_TAMBOR, R_COPO, Y_DISCO, Y_BOCA = 74.0, 68.0, -51.0, 57.0         # tambor do cubo
Y_PRATO, Y_FUNDO = -37.0, -31.0                                     # faces do prato, do lado do disco e do lado do copo
Y_APOIO, Y_ANEL, Y_RESSALTO = -61.0, -69.0, 69.0                    # faces usinadas
Y_JANELA = -8.5                                                       # meio das janelas do costado
VALVULA = math.radians(-36.5)
gr = math.radians


def girado(ob, a):
    """Gira em volta do eixo da roda, no sentido dos ângulos do inventário."""
    ob.data.transform(Matrix.Rotation(a, 4, "Y")); return ob


def pino(r, a, raio, y0, y1, n=32):
    p = em_volta(r, a); return cil(raio, y0, y1, (p.z, p.x), "y", n)


# ---------------------------------------------------------------- pneu
def pneu():
    R, W = 306.9, 65.0
    fora = [(258 + 48.9 * math.sin(math.pi * k / 18) ** 0.85, -W * math.cos(math.pi * k / 18)) for k in range(19)]
    talao = [(247, 62.3), (236.5, 53), (233.2, 46.3), (230.5, 44.2), (221.8, 44.0), (219.4, 41.6), (218.7, 32), (221.5, 30.8), (236, 39.5)]
    dentro = [(257, 51.5), (284, 43), (297.4, 14)]
    lado = talao + dentro
    pn = torno(fora + lado + [(r, -y) for r, y in reversed(lado)], 84)
    for k in range(32):                                             # sulcos em V, os mesmos de antes
        for s in (-1, 1):
            t = 2 * math.pi * (k + (0.5 if s > 0 else 0)) / 32; rr = lambda y: R - 0.2 - 0.0042 * y * y
            menos(pn, tubo([(rr(y) * math.sin(t + s * y / 330), y, rr(y) * math.cos(t + s * y / 330)) for y in (s * 6, s * 18, s * 30, s * 42)], 2.6, 8))
    return pn


# ---------------------------------------------------------------- aro
def aro():
    """Assento, canal e abas do perfil comum; por dentro, o degrau e a face plana da aba que as fotos mostram."""
    base = perfil_aro(88.9, fundo=FUNDO, parede=PAREDE, meio_fundo=12.5); meia = base[:13]; w = 88.9 / 2
    meia[1:3] = [(FUNDO, 11.6), (FUNDO + 0.5, 12.9), (R_ASSENTO - 5.6, 16.9), (R_ASSENTO - 4.3, 18.4)]
    meia[-1:] = [(R_FORA - 3.8, w + 6.6), (215.4, w + 6.2), (214.0, w + 5.6), (213.3, w + 4.2), (212.2, w - 5), (209.8, w - 11.6), (205.6, w - 16.4), (203.0, w - 23), (199.0, w - 25.2), (VAO + 0.7, w - 26), (VAO, w - 27.4), (VAO, 0)]
    return torno(meia + [(r, -y) for r, y in reversed(meia[1:-1])], 92)


# ---------------------------------------------------------------- braços
# Linha do braço (ao longo do par, desvio do meio, raio do cotovelo): três trechos retos, com os cotovelos arredondados.
# Partiu da tabela 4 do inventário; depois abriu cerca de 5 mm para fora do par, pela sobra lida na ml-1, na ml-2 e na ml-4 com câmera em perspectiva ajustada (a chapa-4 ficou fora do acerto).
LINHA = [(66, 14.7, 0), (109.3, 15.3, 13), (153.7, 78.6, 16), (186, 99.5, 0)]
LARGURA = (74, 95, 108, 116, 125, 140, 150, 160, 170, 196), (19.5, 18.6, 19.4, 19.6, 17.9, 16.3, 15.2, 13.8, 12.6, 12.4)      # raio na roda e largura perpendicular


def linha_braco():
    """Pontos (ao longo, desvio) da linha: poucos nos trechos retos, mais juntos nos cotovelos e nas duas pontas, onde o pé alarga."""
    P = [Vector((z, x)) for z, x, _ in LINHA]; em = lambda a, b, z: a + (b - a) * (z - a.x) / (b.x - a.x); out = [em(P[0], P[1], z) for z in (66, 71, 72.6, 74, 75.6, 77.4, 88, 99)]
    for a, b, c, R in zip(P, P[1:], P[2:], [q[2] for q in LINHA[1:]]):
        u, v = (b - a).normalized(), (c - b).normalized(); t = math.acos(u.dot(v)); s = 1 if u.x * v.y - u.y * v.x > 0 else -1; n = max(3, round(math.degrees(t) / 9)); w = -s * R * Vector((-u.y, u.x)); centro = b - u * R * math.tan(t / 2) - w
        for k in range(n + 1):
            g = s * t * k / n; out.append(centro + Vector((w.x * math.cos(g) - w.y * math.sin(g), w.x * math.sin(g) + w.y * math.cos(g))))
        if c is P[2]:
            out += [em(b, c, z) for z in (125, 137)]
    no_raio = lambda r: min((em(P[2], P[3], P[2].x + k * (P[3].x - P[2].x) / 2000) for k in range(2001)), key=lambda q: abs(q.length - r))
    return out + [no_raio(VAO - d) for d in (8.6, 6.3, 4.5, 2.9, 1.5, -0.1)] + [P[3]]


def interpola(t, xs, ys):
    for a, b, p, q in zip(xs, xs[1:], ys, ys[1:]):
        if t <= b:
            u = max(0.0, (t - a) / (b - a)); return p + (q - p) * u * u * (3 - 2 * u)
    return ys[-1]


def secao(w, h, s):
    """Seção do braço (lateral a partir da borda de dentro do par, altura): fita plana nas duas faces e, para fora, a canaleta até a borda de fora."""
    f = s + 5.4; c = w - f
    cima = [(0.0, 0.3 * h), (0.6 * s, h - 2.6), (s + 0.4, h), (f - 0.3, h), (f + 0.04 * c, h - 1.6), (f + 0.17 * c, 0.68 * h), (f + 0.4 * c, 0.48 * h), (f + 0.7 * c, 0.385 * h), (w - 0.8, 0.36 * h), (w, 0.25 * h)]
    return cima + [(a, -z) for a, z in reversed(cima)]


def braco_t(lado):
    """Braço varrido pela linha; perto do tambor e da parede do aro cada ponto se afasta pelo raio de concordância (pé arredondado)."""
    L = linha_braco(); vs = []; n = len(L); m = 0
    for i, (z, x) in enumerate(L):
        a, b = L[max(i - 1, 0)], L[min(i + 1, n - 1)]; t = Vector((b[1] - a[1], 0, b[0] - a[0])).normalized(); lat = Vector((t.z, 0, -t.x)); r = math.hypot(x, z)
        h = interpola(r, (74, 118, 160, 196), (14, 13.6, 11.5, 10)); w = interpola(r, *LARGURA); yc = interpola(r, (74, 120, 196), (-5, -4.5, -1.5)); s = interpola(r, (74, 104, 122, 196), (0.8, 1.0, 2.4, 2.2))
        sec = secao(w, h, s); m = len(sec)
        for u, q in sec:
            p = Vector((x, yc, z)) + lat * (u - w / 2) + Vector((0, q, 0)); d = math.hypot(p.x, p.z); e = 0.0
            for R, falta in ((6.5, VAO - d + 0.9), (3.6, d - R_TAMBOR + 0.6)):
                if falta < R:
                    e += R - math.sqrt(max(0.0, R * R - (R - max(falta, 0.0)) ** 2))
            fora = (lat * (u - w / 2) / (w / 2) + Vector((0, q / h, 0)))
            if fora.length > 1e-6:
                p += fora.normalized() * e
            vs.append((lado * p.x, p.y, p.z))
    f = [[i * m + k, i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m, (i + 1) * m + k] for i in range(n - 1) for k in range(m)]
    b = malha(vs, f + [list(range(m))[::-1], [(n - 1) * m + k for k in range(m)]]); aplicar(b, "TRIANGULATE"); aplicar(b, "DECIMATE", ratio=0.74); return b      # quadrado torto confunde a booleana; o alívio tira o que está em plano


def raio_y():
    """Um par: dois braços, a alma rebaixada entre os pés, a barra e a cavidade depois dela."""
    yc = -4.8; pontas = lambda o: menos(o, cil(R_TAMBOR - 3, -60, 60, eixo="y", n=96)); topo = lambda o: comum(o, cil(VAO + 1.9, -60, 60, eixo="y", n=112))     # as pontas morrem dentro das paredes
    q = lambda z0, z1, h, c, x=10.4: solido([([(z0 + d, -x), (z1 - d, -x), (z1 - d, x), (z0 + d, x)], yc + y) for d, y in ((c, -h), (0, c - h), (0, h - c), (c, h))], "y")
    alma = mais(q(66, 97, 6.7, 0.3), q(95.6, 104.2, 10.3, 1.2), q(102.5, 108.2, 8.6, 1.0)); menos(alma, caixa(-4.2, 4.2, yc - 4.2, yc + 4.2, 104.9, 130))      # cavidade no meio da espessura, aberta para o V
    b = mais(pontas(alma), topo(pontas(braco_t(1))), topo(pontas(braco_t(-1))))
    return b


# ---------------------------------------------------------------- cubo
def cubo():
    c = torno([(R_TAMBOR - 5.5, Y_DISCO), (R_TAMBOR - 0.6, Y_DISCO), (R_TAMBOR, Y_DISCO + 0.8), (R_TAMBOR, Y_BOCA - 0.8), (R_TAMBOR - 0.6, Y_BOCA), (R_COPO + 2.2, Y_BOCA), (R_COPO + 1.9, Y_BOCA - 5), (R_COPO, Y_BOCA - 5.6), (R_COPO - 0.8, Y_FUNDO + 6),
               (R_COPO - 2, Y_FUNDO + 2.4), (R_COPO - 6, Y_FUNDO), (31, Y_FUNDO), (27.6, Y_FUNDO + 1.4), (26.4, Y_FUNDO + 4.5), (26, Y_RESSALTO + 1), (8, Y_RESSALTO + 1), (8, Y_ANEL - 1), (27, Y_ANEL - 1), (27.4, Y_ANEL + 6), (28.4, Y_PRATO - 5), (29.6, Y_PRATO - 1.6), (33, Y_PRATO),
               (R_COPO - 4.5, Y_PRATO), (R_COPO - 1, Y_PRATO - 1.4), (R_COPO + 0.3, Y_PRATO - 5)], 84)
    # Nervura em pé sobre um plano: seção com pé alargado e topo arredondado, varrida na direção do raio.
    nerv = lambda e, base, topo, s, r0, r1: solido([([(-e - 1.8, base + s), (-e - 1.6, base - 0.2 * s), (-e - 0.4, base - 1.8 * s), (-e + 0.3, topo + s), (-e + 1.1, topo), (e - 1.1, topo), (e - 0.3, topo + s), (e + 0.4, base - 1.8 * s), (e + 1.6, base - 0.2 * s), (e + 1.8, base + s)], z) for z in (r0, r1)])
    ape = lambda d: anel([(61, 0, 9.4 + d), (53.2, -7.9 - d, 1.0), (53.2, 7.9 + d, 1.0)], 34)
    ore = lambda d: anel([(32.4, 0, 5.6 + d), (24, 0, 6.4 + d)], 26)
    for k in range(6):
        a = gr(60 * k)
        mais(c, girado(solido([(ape(2.6), Y_PRATO + 1), (ape(2.4), Y_PRATO - 0.3), (ape(1.1), Y_PRATO - 1.3), (ape(0.5), Y_PRATO - 3.2), (ape(0), Y_APOIO - 1)], "y"), a))        # coluna do apoio
        mais(c, girado(nerv(2.9, Y_PRATO, Y_DISCO + 1.5, 1, 22, 58), a), girado(nerv(1.9, Y_FUNDO, Y_BOCA - 7, -1, 22, R_COPO + 2), a))                # nervuras do prato e do copo
        mais(c, girado(solido([(circ(5.0, (45, 0), 18), Y_FUNDO - 2), (circ(4.0, (45, 0), 18), Y_BOCA - 7.2), (circ(3.3, (45, 0), 18), Y_BOCA - 6.4)], "y"), a))       # botão do extrator
        if k % 2 == 0:
            mais(c, girado(solido([(ore(2.2), Y_PRATO + 1), (ore(2.0), Y_PRATO - 0.3), (ore(0.6), Y_PRATO - 2.2), (ore(0), Y_ANEL - 1)], "y"), a))          # orelha do anel
    return c


def usinagem(o):
    """Faces, janelas e furos cortados depois da fundição."""
    menos(o, cil(100, Y_ANEL - 20, Y_ANEL, eixo="y"), cil(100, Y_RESSALTO, Y_RESSALTO + 20, eixo="y"))
    menos(o, menos(cil(90, Y_ANEL - 5, Y_APOIO, eixo="y", n=48), cil(39.5, Y_ANEL - 9, Y_APOIO + 5, eixo="y", n=48)))
    menos(o, menos(cil(40, Y_RESSALTO - 11.8, Y_RESSALTO + 5, eixo="y", n=48), cil(24, Y_RESSALTO - 20, Y_RESSALTO + 9, eixo="y", n=48)))
    alto = [(21.7, Y_ANEL - 3), (21.7, Y_ANEL + 0.1), (21, Y_ANEL + 0.8), (21, Y_ANEL + 16), (17.5, Y_ANEL + 16), (17.5, Y_ANEL + 19), (15, Y_ANEL + 19), (15, Y_ANEL + 25), (11, Y_ANEL + 25), (11, Y_RESSALTO - 19),
            (13.5, Y_RESSALTO - 19), (13.5, Y_RESSALTO - 14), (17.5, Y_RESSALTO - 14), (17.5, Y_RESSALTO - 0.8), (18.3, Y_RESSALTO), (18.3, Y_RESSALTO + 3)]
    menos(o, solido([(circ(r, n=48), y) for r, y in alto], "y"))
    for k in range(6):
        a = gr(60 * k)
        menos(o, girado(prisma([(50, -14), (55.2, -14), (55.2, 14), (50, 14)], Y_ANEL, Y_APOIO + 4, "y"), a))                      # degrau do apoio
        menos(o, pino(61, a, 3.2, Y_ANEL - 5, Y_APOIO + 18, 18), pino(48.5, a + gr(30), 7.75, Y_DISCO - 5, Y_FUNDO + 8, 29))
        if k % 2 == 0:
            menos(o, pino(32.4, a, 2.7, Y_ANEL - 5, Y_ANEL + 14, 16))
    for k in range(5):                                              # janelas do costado
        jan = casco([(t * 4.4, Y_JANELA + s * 16.8, 4.6) for s in (-1, 1) for t in (-1, 1)], 24); menos(o, girado(prisma(jan, 58, 86), gr(36 + 72 * k)))
    return o


def limpa(ob):
    """Tira as agulhas que a booleana deixa: junta o que está no mesmo plano e o que não tem largura. Se a malha abrir, tenta mais fino."""
    for plano, larg in ((0.4, 0.02), (0.4, 0.01), (0.4, 0), (0, 0.01), (0, 0.006), (0, 0.002)):
        antes = ob.data.copy(); bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.002)
        if plano:
            bmesh.ops.dissolve_limit(bm, angle_limit=gr(plano), verts=bm.verts[:], edges=bm.edges[:])
        if larg:
            bmesh.ops.dissolve_degenerate(bm, edges=bm.edges[:], dist=larg)
        bmesh.ops.triangulate(bm, faces=bm.faces[:], ngon_method="BEAUTY"); bm.to_mesh(ob.data); bm.free()
        if abertas(ob) == 0:
            return ob
        ob.data = antes
    print("AGULHAS ficaram"); return ob


def capa(o):
    """Separa de `o` uma casca de 0,4 mm nas faces que a foto mostra usinadas e devolve essa casca. O que fica é o mesmo sólido, rebaixado o tanto dela."""
    e = 0.4; c = None
    boca = lambda perfil: solido([(circ(q, n=48), y) for q, y in perfil], "y")
    zonas = [boca([(41, Y_ANEL - 2), (41, Y_ANEL + e), (22.6, Y_ANEL + e), (22.6, Y_ANEL + 1.2), (21.4, Y_ANEL + 1.2), (21.4, Y_ANEL + 16.4), (17.9, Y_ANEL + 16.4), (17.9, Y_ANEL + 19.4), (15.4, Y_ANEL + 19.4), (15.4, Y_ANEL + 25.4), (5, Y_ANEL + 25.4)]),      # anel, orelhas e alojamento do disco
             torno([(q, Y_RESSALTO + y) for q, y in ((5, -14.4), (17.9, -14.4), (17.9, -1.2), (23.8, -1.2), (23.8, -10.8), (40, -10.8), (40, 3), (5, 3))], 48)]      # alojamento e ressalto do outro lado
    for k in range(6):                                              # topo, parede e degrau do apoio
        z = [(49, Y_ANEL), (49, Y_APOIO + 4 + e), (55.2 + e, Y_APOIO + 4 + e), (55.2 + e, Y_APOIO + e), (75, Y_APOIO + e), (75, Y_ANEL)]
        zonas.append(girado(malha([(x, h, q) for x in (-14, 14) for q, h in z], [list(range(6)), list(range(6, 12))] + [[a, (a + 1) % 6, 6 + (a + 1) % 6, 6 + a] for a in range(6)]), gr(60 * k)))
    for z in zonas:
        f = copia(o); aplicar(f, "BOOLEAN", operation="INTERSECT", object=z, solver="EXACT"); aplicar(o, "BOOLEAN", operation="DIFFERENCE", object=z, solver="EXACT"); bpy.data.objects.remove(z)
        assert volume(f) > 50, "capa vazia"
        limpa(f); bm = bmesh.new()                                  # as cascas não se tocam: basta pôr na mesma malha
        if c:
            bm.from_mesh(c.data); bpy.data.objects.remove(c)
        bm.from_mesh(f.data); bm.to_mesh(f.data); bm.free(); c = f
    return c


def valvula():
    """Ressalto arredondado na parede de dentro, no meio do vão estreito, com a válvula das fotos chapa: base cônica de borracha e ponta fina (o furo fica tapado por ela)."""
    radial = lambda perfil: girado(solido([(circ(r, (0, 0), 32), z) for r, z in perfil], "z"), VALVULA)
    return radial([(12.5, VAO + 2), (11.5, VAO - 0.6), (9.6, VAO - 1.9), (8.2, VAO - 2.3)]), radial([(6.4, VAO + 2), (6.4, VAO - 3.5), (3.5, VAO - 15), (2.9, VAO - 15.2), (2.9, VAO - 24.6), (2.4, VAO - 25)])


def normais(ob):
    """Normais por canto: média das faces vizinhas pela área, com quina viva acima de 38°. As faces planas ficam planas e as curvas, lisas."""
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.normal_update(); lim = math.cos(gr(38)); saida = []
    for f in bm.faces:
        for l in f.loops:
            q = sum((g.normal * g.calc_area() for g in l.vert.link_faces if g.normal.dot(f.normal) > lim), Vector())
            saida.append(q.normalized() if q.length > 1e-9 else f.normal.copy())
    bm.free()
    for p in ob.data.polygons:
        p.use_smooth = True
    ob.data.normals_split_custom_set(saida)


def exportar_suave(suposicoes):
    """Como `exportar` de solidos.py, mas com as normais já marcadas aqui (lá o sombreado sai facetado quando o Blender ainda não carregou os recursos)."""
    rel = {}; bpy.ops.object.select_all(action="DESELECT")
    for ob in PECAS:
        ob.data.transform(Matrix.Scale(0.001, 4)); ob.data.materials.clear(); ob.select_set(True); bpy.context.view_layer.update()
        rel[ob.name] = {"triangulos": sum(len(p.vertices) - 2 for p in ob.data.polygons), "dimensoes_mm": [round(d * 1000, 1) for d in ob.dimensions]}
    bpy.ops.export_scene.gltf(filepath=SAIDA, export_format="GLB", export_apply=True, use_selection=True, export_yup=False)
    json.dump({"pecas": rel, "suposicoes": suposicoes}, open(REL, "w"), indent=1, ensure_ascii=False); print("OK", rel)


# ---------------------------------------------------------------- montagem
tudo = cubo(); par = raio_y()
for i in range(5):
    mais(tudo, girado(copia(par), gr(72 * i)))
bpy.data.objects.remove(par)
usinagem(tudo); claro = capa(tudo); a = aro(); roda = mais(a, tudo, *valvula())
for ob, nome in ((pneu(), "pneu"), (roda, "aro"), (claro, "aro_usinado")):
    pronta(ob, nome); aplicar(ob, "TRIANGULATE", ngon_method="CLIP")
    if nome == "aro":
        limpa(ob)
# Rolamentos de série ISO no lugar que a prancha 34 da UG2 mostra: 6302 (15 x 42 x 13) do lado do disco, 6202 (15 x 35 x 11) do lado da coroa, e o tubo que os separa (item 15).
for nome, D, y0, y1 in (("rolamento_t_dir", 42, Y_ANEL + 3.05, Y_ANEL + 15.95), ("rolamento_t_esq", 35, Y_RESSALTO - 13.95, Y_RESSALTO - 3.05)):
    f = lambda y, s: [(D / 2 - 0.1, y), (D / 2 - 2.6, y), (D / 2 - 2.9, y + s), (11.6, y + s), (11.3, y), (7.55, y)]
    pronta(torno(f(y0, 0.45) + f(y1, -0.45)[::-1], 48), nome)
pronta(torno([(10.4, Y_ANEL + 16), (10.4, Y_RESSALTO - 14), (7.6, Y_RESSALTO - 14), (7.6, Y_ANEL + 16)], 48), "luva_t")
for ob in PECAS:
    normais(ob)
exportar_suave(["fundo da canaleta dos braços, espessuras de parede (aro, tambor, prato), fundo do prato e do copo", "cavidade no V entre os pés: cega", "profundidade dos alojamentos dos rolamentos e dos furos roscados",
                      "quinta janela do cubo, por simetria", "haste da válvula e tamanho do furo dela", "pneu: desenho dos sulcos e parte de dentro; raio e largura pela medida 130/70-17"])
