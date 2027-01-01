"""P92 · Tampa central do tanque da NS200 UG2 (JL171048, prancha 42, item 6): a peça em U atrás da coluna de direção, que fecha a frente do tanque entre as duas abas.

Uso: blender -b --python-exit-code 1 --python ref/blender/tampa_central_ug2.py -- <saida.glb> <relatorio.json>
Fontes: dois anúncios da ChapaMotoParts (estoque 00531721, três fotos; 00515559, cinco), de duas peças usadas. Uns 180 pontos em oito fotos deram, juntos, a câmera de cada foto
e o lugar dos pontos (erro típico de 2 pixels em 450), com a peça simétrica por suposição. As curvas (beirada de fora, beirada livre, ponta, vincos) foram achadas no espaço
cruzando de 9 a 17 traçados: não são contorno de foto. Entre elas a pele é a mais lisa possível (pele.py).
Escala e lugar: a beirada segue a borda da frente da capa do tanque e das abas da moto inteira (erro médio de 4 mm) e a peça cai onde aparece nas fotos giro-02 e giro-03.
Isso dá a escala; a casca da moto pode errar uns 3 %.
Referencial (mm): origem no meio dos dois furos de cima; X para a frente, Y para a esquerda, Z para cima, antes de deitar a peça 35,1 graus no lugar dela (tampa_central, em casca_ug2.py).
Supostos: espessura de 2,5 mm; fundo do vale da asa (5 mm), do bolso da ponta (7 mm) e dos botões dos parafusos (1,9 mm); nervuras dos ganchos; simetria, menos a lingueta da esquerda. Fora: número de fundição, grade de textura, trincas e soldas das peças usadas.
"""
import pathlib
import sys

import numpy as np
from mathutils.kdtree import KDTree

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from pele import casa, chapa_lisa, comprimento, passo_igual, pele, saia, suave  # noqa: E402
from solidos import *  # noqa: E402,F401,F403

SAIDA, REL = sys.argv[sys.argv.index("--") + 1:][:2]
PASSO, ESP = 4.5, 2.5
CURVAS = {
    'topo': ((9.5, -0.1, -15.6), (10.9, 28.5, -14.3), (7.6, 64.3, -18.2), (4.6, 68.3, 5.6), (-14.6, 85.5, 23.3), (-11.5, 113.1, 14), (-2.3, 130.4, -15.1), (7.9, 139.8, -42.3), (13.1, 144, -69.4), (18.1, 145.3, -91.9),
        (22.8, 145.8, -113.5), (26.5, 146.2, -134.9), (30.1, 145.6, -157.5), (32.3, 144.1, -181.3), (35.7, 143, -207.1), (35.7, 140.1, -232.8), (41.3, 138.6, -268.3), (35.7, 133.4, -301.8)),
    'livre': ((-15.5, -0.2, -64.4), (-14.9, 12.7, -64.7), (-15.8, 26.5, -64.9), (-17.1, 39.7, -64.3), (-20.3, 55.9, -65), (-27.8, 72.2, -60.3), (-36.7, 82.9, -61.1), (-38.8, 100.2, -78.7), (-40.3, 104.7, -91.4),
        (-43.3, 106.6, -105.1), (-46.5, 109.6, -119.1), (-50.2, 112.3, -133.3), (-54.7, 115.6, -146.6), (-62.4, 123.3, -160.3)),
    'ponta': ((41, 135.2, -298.4), (23.1, 139.2, -308.3), (6.7, 141.9, -305.9), (-10.8, 142.4, -305.6), (-27.5, 143.6, -304.3), (-46.3, 142.1, -302.7), (-63.1, 141.8, -299.6), (-77.7, 145.8, -288.5), (-92.2, 149.1, -278.8),
        (-105.6, 151.9, -269.2), (-118.9, 154.7, -259.1), (-132.5, 157.7, -249.4), (-146.7, 160.4, -237.5), (-165, 160.9, -224)),
    'borda': ((6.6, -0.1, -8.9), (3.9, 18.8, -9.4), (-1.6, 22.7, 3.5), (-2.1, 43.7, 10.2), (-2.9, 64.4, 9.7), (-6.1, 63.8, 19.9), (-13.4, 82.3, 31), (-14.4, 95.8, 26.8), (-14.1, 113.3, 17.1), (-13.7, 124.8, 12.4),
        (-9.2, 133.2, -1.1), (-6, 139.5, -11.7), (-1.9, 143.4, -21.2), (-1.2, 144.9, -27.1), (-0.9, 146.7, -30.3), (1.6, 147.4, -36.8), (5, 148.6, -42.8), (5.8, 149.2, -47.1), (14.2, 154.4, -73.7), (24.5, 153.7, -123.6),
        (35.4, 148.8, -151.9), (35.8, 148.9, -162.2), (34.6, 148.7, -168.1), (38.9, 147.2, -177.2), (47.1, 143.4, -199.5), (44.2, 139.6, -255)),
    'dobra': ((2.8, 59.7, -11.7), (-3.4, 61.6, -23.1), (-9.5, 62.5, -34), (-15.2, 63.7, -44), (-17.9, 66.6, -52.7), (-17.8, 63.2, -60.4)),
    'vale': ((0.9, 68.6, 7.3), (-3.9, 69.3, -3.3), (-8.3, 70.4, -14.4), (-11.6, 71.7, -27.2), (-14.2, 73.5, -42.5), (-17.1, 73.8, -60)),
    'crista': ((-17.4, 89.9, 22.7), (-18.1, 87.3, 7.6), (-18.2, 88, -9.3), (-19.5, 87.8, -27.7), (-24.3, 88.2, -47), (-33.9, 89.7, -66.2)),
    'vinco': ((-3.1, 147.8, -294.8), (5.9, 140.3, -276.7), (6.7, 143.1, -250.8), (8.9, 144.6, -227.5), (11.1, 145.2, -209.1), (11.9, 145.5, -195.1), (16.2, 147.9, -172.8), (17.3, 145.1, -110.9)),
    'fr1': ((-9.8, 138.3, -100.7), (-8.3, 134.9, -85.6), (-8.8, 129.8, -71.4), (-12.3, 123.5, -58.1), (-18.8, 115.9, -47), (-27.3, 106.5, -37.2)),
    'fr2': ((-21.3, 137.3, -124.5), (-20.6, 132.9, -109.5), (-21.1, 127.5, -95.2), (-22.7, 120.6, -82), (-26.6, 112.2, -70.9), (-34, 102.3, -62.1)),
}
PONTOS = {'E': (-62, 141.9, -299.3), 'N1': (-63.4, 123.7, -159.3), 'N3': (-92.6, 138.6, -186.4), 'Na': (-40.3, 138.7, -179.6), 'Nb': (-62.9, 143.1, -204.5), 'T': (-161.8, 162.1, -225.8), 'h1': (-2.7, 136.7, -40.5),
        'h2': (11.6, 144.9, -116.4), 'h3': (20, 140.8, -238), 'h4': (13.8, 138.7, -282), 'h5': (-49.7, 143.1, -275.7), 'h6': (-114, 145.5, -211.9), 'k': (0, 49.2, 0), 'm': (-34.3, 102.4, 19.9), 'r1': (-26, 106.3, -38.1),
        'r2': (-33.4, 102.7, -62), 's1': (-10, 138.6, -100.6), 's2': (-20.9, 137.1, -124.1)}
# vista em que a metade esquerda não se dobra sobre si: a da foto 7 do anúncio 00515559
GIRO, DESLOCA, ESCALA, PERSP = np.array([[0.15702, 0.65485, -0.97725], [0.9626, 0.4952, 0.4865], [0.6762, -0.857, -0.46562]]), np.array([-162.44, 89.36, -35.7]), 1.0166, 0.0018847
P = {k: np.array(v, float) for k, v in PONTOS.items()}


def carta(Q):
    q = np.asarray(Q, float) @ GIRO.T + DESLOCA; return q[:, :2] * (ESCALA / (1 + q[:, 2] * PERSP))[:, None]


def linha(nome, passo=PASSO):
    c = suave(CURVAS[nome], 200); return passo_igual(c, max(4, round(comprimento(c) / passo) + 1))


def quebrada(pts, r=3.5):
    """Linha reta entre os pontos, com os cantos arredondados."""
    o = [pts[0]]
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        u, v = a - b, c - b; p = b + u * min(r / np.linalg.norm(u), .4); q = b + v * min(r / np.linalg.norm(v), .4); o += [(1 - t) ** 2 * p + 2 * t * (1 - t) * b + t * t * q for t in (0, .33, .67, 1)]
    return passo_igual(np.array(o + [pts[-1]]), round(comprimento(o + [pts[-1]]) / 3) + 1)


limpar()
topo, livre, ponta = linha("topo"), linha("livre"), linha("ponta"); topo[0, 1] = livre[0, 1] = 0; topo[-1] = ponta[0] = (topo[-1] + ponta[0]) / 2
k = int(np.abs(topo[:, 2] + 30).argmin())                                          # a beirada da frente é uma curva só, sem as ondas da leitura
for _ in range(40): topo[k + 1:-1] = (topo[k:-2] + 2 * topo[k + 1:-1] + topo[k + 2:]) / 4
# o canto da asa é redondo (foto 2): curva de 16 mm entre as duas beiradas, partida no meio
a, b, c = topo[-4], topo[-1], ponta[3]; arco = np.array([(1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c for t in np.linspace(0, 1, 9)]); topo = np.vstack([topo[:-4], arco[:5]]); ponta = np.vstack([arco[4:], ponta[4:]])
dente = quebrada([livre[-1], P["Na"], P["Nb"], P["N3"], ponta[-1]]); meio = passo_igual([livre[0], topo[0]], 13)


def fresta(nome):
    """Folha em volta da linha do meio, na vista: ponta fina embaixo, cabeça redonda em cima (meias larguras lidas na foto 7)."""
    c = carta(suave(CURVAS[nome], 22)); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; n = np.c_[-t[:, 1], t[:, 0]]; w = np.interp(np.linspace(0, 1, 22), (0, .25, .5, .75, .92, 1), (1.5, 4.8, 7, 8.2, 8.6, 8.6))[:, None]
    a = np.arctan2(*n[-1][::-1]); s = np.sign(t[-1] @ (np.cos(a - .5), np.sin(a - .5)) - t[-1] @ (np.cos(a + .5), np.sin(a + .5))); g = a - s * np.linspace(0, np.pi, 9)[1:-1]
    return np.vstack([c - n * w, (c[-1] - t[-1] * 0 + 8.6 * np.c_[np.cos(g), np.sin(g)])[::-1], (c + n * w)[::-1]])


# a chapa do meio é plana até uma dobra; dali a parede recua até o fundo da calha e volta em curva para a asa (fotos 4 e 3)
em = lambda c, y, desde=0: c[desde + int(np.abs(c[desde:, 1] - y).argmin())]
reta = lambda a, b: passo_igual([a, b], max(3, round(np.linalg.norm(b - a) / PASSO) + 1))
# a asa é quase plana: y sai de uma função lisa de (x, z) pelas beiradas, e a pele, a beirada e os furos assentam nela
A_ = np.vstack([topo[topo[:, 2] < -95], ponta, dente, livre[livre[:, 2] < -115]]); CHAPA = chapa_lisa(A_[:, [0, 2]], A_[:, 1], .5)
print("beiradas até a chapa lisa, MM:", np.abs(CHAPA(A_[:, [0, 2]]) - A_[:, 1]).mean().round(2), np.abs(CHAPA(A_[:, [0, 2]]) - A_[:, 1]).max().round(2))


def asa(X):
    X = np.array(X, float); w = np.clip((-118 - X[:, 2]) / 45, 0, 1); w = w * w * (3 - 2 * w); k = w > 0; X[k, 1] += w[k] * (CHAPA(X[k][:, [0, 2]]) - X[k, 1]); return X


topo, ponta, dente, livre = map(asa, (topo, ponta, dente, livre))
VINCO = suave(CURVAS["vinco"], 90)


def relevo(X):
    """O vale da asa (foto 2): a faixa dos parafusos desce até ele e a asa sobe de novo. Some nas duas pontas; os 5 mm de fundo são supostos."""
    d = np.linalg.norm(X[:, None] - VINCO[None], axis=2); k = d.argmin(1); d = d.min(1); s = k / (len(VINCO) - 1); fundo = 5 * np.clip(s / .12, 0, 1) ** .7 * np.clip((1 - s) / .75, 0, 1) ** .8 * np.clip((.999 - s) * 60, 0, 1)
    b = np.linalg.norm(X[:, None] - np.vstack([topo, ponta])[None], axis=2).min(1); return fundo * np.exp(-(np.sqrt(d * d + 16) - 4) / 15) * (lambda t: t * t * (3 - 2 * t))(np.clip(b / 20, 0, 1))


def botao(p, r, h, parede):
    """Rebaixo redondo com furo: raio r do pé, ou o que couber até a beirada."""
    r = min(r, np.linalg.norm(np.vstack([topo, ponta, dente, livre]) - p, axis=1).min() - 3.2); return p, 1.8, r - parede, r, h


BOTOES = [botao(P[k], 9, 1.9, 1.7) for k in ("h2", "h3", "h4", "h5")]
V, F, tr, N = pele([topo, ponta, dente[::-1], livre[::-1], meio], carta, PASSO, [(reta(em(topo, 62.5), em(livre, 62)), 5, True)],
                   [(p, 3) for f in ("fr1", "fr2") for p in suave(CURVAS[f], 16)], [fresta(f) for f in ("fr1", "fr2")],
                   BOTOES, 1, relevo=relevo, ajuste=asa)
V[tr[4], 1] = 0; PELE, NPELE, miolo = V.copy(), N.copy(), np.setdiff1d(np.arange(len(V)), np.concatenate(tr[:4]))
assert N[np.abs(V[:, 1]) > 130][:, 1].mean() < -.5                      # a normal olha para o meio da moto
# beirada de fora: a aba larga em volta do lóbulo e dos furos de cima afina ao descer e vira um friso de 3,5 mm, que também contorna a ponta
it, ip = tr[0], tr[1]; borda = linha("borda", 2); ate = int(np.linalg.norm(topo - P["h2"], axis=1).argmin()); fora = np.empty_like(topo); fora[:ate + 1] = casa(topo[:ate + 1], borda[:int(np.linalg.norm(borda - P["h2"], axis=1).argmin()) + 1]); fora[0, 1] = 0
ult = fora[ate] - topo[ate]; k = np.minimum(1, np.linspace(0, 3, len(topo) - ate)); friso = -N[it[ate:]] * 3.5; fora[ate:] = topo[ate:] + ult * (1 - k)[:, None] + friso * k[:, None]
deg = np.clip((np.abs(topo[:, 1] - 42) < 23) * 1., 0, 1)[:, None]; passo1 = topo + (fora - topo) * (.35 * (1 - deg) + deg * np.array((.92, .5, .12)))      # entre as paredes, a beirada recua primeiro e só depois sobe
V, F = saia(V, F, it, [passo1, fora])
n = -N[ip] * 3.5; n[0] = fora[-1] - topo[-1]; V2, F = saia(V, F, ip[1:], [ponta[1:] + n[1:] * t for t in (.4, 1)]); ini = len(V); V = V2
# o friso da ponta começa onde o da beirada acaba
a = [it[-1], ini - len(topo) - 1, ini - 1]; b = [ip[1], ini, ini + len(ponta) - 1]; F += [[a[0], b[0], b[1], a[1]], [a[1], b[1], b[2], a[2]]]
W = V * (1, -1, 1); ob = malha(np.vstack([V, W]).tolist(), [list(f) for f in F] + [[i + len(V) for i in f][::-1] for f in F])
aplicar(ob, "WELD", merge_threshold=.02)
bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.faces.ensure_lookup_table()
asa = [f for f in bm.faces if f.calc_center_median().y > 130]; s = sum(f.normal.y * f.calc_area() for f in asa)
if s > 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
bm.to_mesh(ob.data); bm.free()
aplicar(ob, "SOLIDIFY", thickness=ESP, offset=-1, use_even_offset=True, thickness_clamp=1.2, use_quality_normals=True)
# a face de fora do miolo sai pelas normais da pele: o modificador enruga onde a malha é miúda
k = KDTree(2 * len(miolo)); [k.insert(p * (1, s, 1), i + j * len(miolo)) for j, s in enumerate((1, -1)) for i, p in enumerate(PELE[miolo])]; k.balance(); nv = len(ob.data.vertices) // 2
for i in range(nv):
    _, j, d = k.find(ob.data.vertices[i].co)
    if d < .03: s = 1 if j < len(miolo) else -1; q = miolo[j % len(miolo)]; ob.data.vertices[i + nv].co = (PELE[q] - NPELE[q] * ESP) * (1, s, 1)
print("casca", len(ob.data.polygons), "abertas", abertas(ob), "volume", round(volume(ob)))


def chapa(cantos, esp, dentro):
    """Chapa plana entre os cantos, com a espessura para o lado de `dentro`."""
    c = np.array(cantos, float); n = np.cross(c[1] - c[0], c[2] - c[0]); n /= np.linalg.norm(n); n *= np.sign(n @ (np.array(dentro) - c.mean(0))); m = len(c)
    bm = bmesh.new(); [bm.verts.new(v) for v in np.vstack([c, c + n * esp])]; bmesh.ops.convex_hull(bm, input=bm.verts[:]); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); me = bpy.data.meshes.new("c"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("c", me); bpy.context.collection.objects.link(o); return o


def prisma_em(a, b, d):
    """Cunha fina ao longo de a-b, 0,8 mm para dentro da face."""
    y = np.array((0, .45, 0)); return malha([a - y + d * 2, a + y + d * 2, a + y - d * .8, a - y - d * .8, b - y + d * 2, b + y + d * 2, b + y - d * .8, b - y - d * .8], [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]])


if "so" not in sys.argv:
    for s in (1, -1):
        E = lambda *p: np.array(p, float) * (1, s, 1)
        j = np.linalg.norm(PELE - P["h1"], axis=1).argmin(); n = NPELE[j]; fundo = (PELE[j] - P["h1"]) @ n; print("torre, MM:", fundo.round(1), n.round(2)); q = lambda h: (P["h1"] + n * h) * (1, s, 1)      # torre do parafuso da frente: poço por dentro, tubo grosso por fora (foto 7)
        ob = menos(mais(ob, ligar(q(-8.5), q(fundo - .8), 8.2, 40)), ligar(q(-6), q(fundo + 9), 6, 40), ligar(q(-14), q(9), 2.2, 20))
        for y in (34.5, 64.5):                                                  # paredes dos assentos dos furos (foto 3)
            d = em(topo, y); f = borda[:60][int(np.abs(borda[:60, 1] - y).argmin())]; q = [E(d[0] - .6, y, d[2] + .4), E(f[0] - 1.2, y, d[2] + .4), E(f[0] - 1.2, y, f[2] - .5), E(f[0] + 1.2, y, f[2] - .5), E(d[0] - .6, y, d[2] + 4)]; ob = mais(ob, chapa(q, 1.8, E(0, y + 9, 0)))
        # gancho: chapa com furo que sai por trás do lóbulo, aba funda do lado de dentro, lábio do lado de fora e três nervuras (foto 3)
        a1, a2, c1, c2 = E(-38.5, 118, 23), E(-48.5, 98.6, 27), E(-16, 122, 8), E(-16, 86, 4); baixo = E(-36, 95, 38.4); dobra = (baixo - a2) * .28; f = (baixo - a2) * .07
        q = [chapa([a1, a2, c2, c1], 2.2, (a1 + a2) / 2 - (0, 0, 9)), chapa([v + E(.4, .6, .2) for v in (a2 - f, baixo, E(-17, 87, 23), c2 - f + E(-3, 0, 2))], 2.2, E(-30, 110, 20)), chapa([v + E(.4, -.6, .2) for v in (a1 - f, a1 + dobra, c1 + dobra, c1 - f)], 2, E(-20, 100, 20))]
        for y in (93, 105, 115.5):
            q.append(chapa([E(-31, y, 12), E(-18, y, 11), E(-18.5, y, -2)], 1.6, E(-20, y + 5, 10)))
        ob = mais(ob, *q); m = P["m"] * (1, s, 1); n = np.cross(a1 - a2, c2 - a2); n /= np.linalg.norm(n); m = m + n * (n @ (a2 - m))
        ob = menos(ob, ligar(m - n * 8, m + n * 8, 2.6)); frente = np.array((.85, 0, .53))
        ob = menos(ob, ligar(P["k"] * (1, s, 1) - frente * 14, P["k"] * (1, s, 1) + frente * 14, 5.9, 32))
    # o parafuso da ponta fica num bolso em U, aberto na beirada do dente (fotos 2 e 4); 7 mm de fundo, supostos
    u = (ponta[-1] - P["N3"]) * (1, 0, 1); u /= np.linalg.norm(u); q = P["h6"] * (1, 0, 1); q[1] = CHAPA(q[None, [0, 2]])[0]; g = [CHAPA((q + d)[None, [0, 2]])[0] - q[1] for d in np.eye(3)[[0, 2]]]; n = np.array((g[0], -1, g[1])); n /= np.linalg.norm(n)
    u -= n * (u @ n); u /= np.linalg.norm(u); e = np.cross(u, n); e *= np.sign(e @ (P["N3"] - q)); borda_ = (P["N3"] - q) @ e; print("bolso: furo a", borda_.round(1), "mm da beirada")
    def bolso(r, a, b, fim, s):
        L = [fim * e - u * r, *(r * (np.sin(t) * u - np.cos(t) * e) for t in np.linspace(-np.pi / 2, np.pi / 2, 19)), fim * e + u * r]; m = len(L); w = [(q + v + n * h) * (1, s, 1) for h in (a, b) for v in L]
        return malha([tuple(v) for v in w], [list(range(m)), list(range(m, 2 * m))] + [[i, (i + 1) % m, (i + 1) % m + m, i + m] for i in range(m)])
    for s in (1, -1):
        ob = mais(ob, bolso(10.5, -1.6, 6.7, borda_ - .6, s)); f = (q + n * 9) * (1, s, 1), (q - n * 9) * (1, s, 1); ob = menos(ob, bolso(8.4, -9, 4.5, borda_ + 20, s), ligar(*f, 1.8))
    # só no lado esquerdo da moto: no lugar do canto do dente sai uma lingueta para fora (fotos 2, 4, 7 e 5 das duas peças)
    ob = menos(ob, prisma([(z, x) for x, z in ((-61.5, -204.6), (-77.4, -207.6), (-88, -210), (-94, -208.5), (-98.5, -203.5), (-101, -198), (-97, -176), (-61.5, -176))], 120, 175, "y"))
    r1, r2, t1, t2 = (np.array(v, float) for v in ((-62.7, 141, -206.1), (-89, 142.7, -211.6), (-104.5, 165.5, -195), (-88.5, 169, -198))); n = np.cross(r2 - r1, t1 + t2 - r1 - r2); n /= np.linalg.norm(n); o = (r1 + r2 + t1 + t2) / 4
    l = quebrada([(r1 + r2) / 2, r1, t2, t1, r2, (r1 + r2) / 2], 6); ob = mais(ob, chapa([v - n * (n @ (v - o) + .13) for v in l[:-1]], 2.4, (-60, 150, -190)))
    d = np.cross(meio[-1] - meio[0], (0, 1, 0)); d /= np.linalg.norm(d); d *= np.sign(d[0])          # risco da emenda do molde, no meio
    ob = menos(ob, prisma_em(meio[0] * 1.02 - meio[-1] * .02, meio[-1], d))
    pronta(ob, "casca", .35, 55, 2)
else:
    ob.name = "casca"; PECAS.append(ob)
exportar(SAIDA, REL, ["espessura de 2,5 mm", "fundo do vale da asa, do bolso da ponta e dos botões dos parafusos", "nervuras dos ganchos", "simetria, menos a lingueta da esquerda"])
