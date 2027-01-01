"""P69 · Peças da casca refeitas a pedido do dono: farol numa peça só, tampa do tanque, tampas laterais fechadas, escape, esticador em caracol,
amortecedor, para-lama, pneus e lanterna.

Cotas em metros, no referencial da moto, lidas com régua nas fotos de modelagem do giro da Bajaj (câmera conhecida); a forma de cada peça foi
conferida nas fotos do dono, nas pranchas 20, 26, 41, 46 e 47 do catálogo UG2 e em fotos de anúncio (lab/public/catalogo/fotos). Nível A: nada medido.
Nada é contorno de foto extrudado: cada peça é um painel sobre uma superfície curva, com borda arredondada e parede.
"""
import math

import numpy as np
from mathutils import Vector, geometry
from mathutils.bvhtree import BVHTree

from casca_ug2_pecas import (R, dobra, bvh, catmull, chanfra, de_lado, decalque, dentro_de, espelha_linha, espelha_poli, espelho, grade, loft,
                             no_garfo, pisca, revolucao, tubo)


# ---------- ferramenta: painel sobre superfície ----------
def reamostra(poli, passo):
    out = []
    for (a, b), (c, d) in zip(poli, poli[1:] + poli[:1]):
        n = max(1, int(math.ceil(math.hypot(c - a, d - b) / passo))); out += [(a + (c - a) * i / n, b + (d - b) * i / n) for i in range(n)]
    return out


def arredonda(poli, r, n=4):
    """Corta cada canto do polígono com uma curva de corda até r."""
    out, m = [], len(poli)
    for i in range(m):
        p, a, c = R(*poli[i]), R(*poli[i - 1]), R(*poli[(i + 1) % m]); la, lc = np.linalg.norm(a - p), np.linalg.norm(c - p)
        p0, p1 = p + (a - p) * min(r / la, .45), p + (c - p) * min(r / lc, .45)
        out += [tuple((1 - t) ** 2 * p0 + 2 * t * (1 - t) * p + t * t * p1) for t in np.linspace(0, 1, n)]
    return out


def painel(poli, S, folga=0.0, fundo=0.008, borda=0.0025, passo=0.007, furos=(), relevo=None, tampa=False, rampa=None, linhas=()):
    """Chapa que segue a superfície S(a, b) -> (ponto, normal), afastada `folga`, com borda arredondada e parede de `fundo` para dentro.
    `linhas`: vincos da superfície; a malha ganha arestas em cima deles, para a quina sair limpa."""
    lacos = [reamostra(list(poli), passo)] + [reamostra(list(f), passo) for f in furos]; pts = [p for l in lacos for p in l]; ar, k = [], 0
    for l in lacos:
        ar += [(k + i, k + (i + 1) % len(l)) for i in range(len(l))]; k += len(l)
    dist = lambda a, b: np.where(dentro_de(a, b, lacos[0]) > 0, np.minimum.reduce([np.abs(borda_a(a, b, l)) for l in lacos]), 0) * np.prod([dentro_de(a, b, l) == 0 for l in lacos[1:]] or [np.ones(len(a), bool)], axis=0)
    # anéis junto da borda (dão o arredondado) e miolo em grade
    aneis = []
    for w in (borda * .35, borda, borda + passo * .55):
        for l in lacos:
            q = np.array(l); t = np.roll(q, -1, 0) - np.roll(q, 1, 0); nn = np.stack([-t[:, 1], t[:, 0]], 1) / (np.linalg.norm(t, axis=1)[:, None] + 1e-12)
            for s in (1, -1):
                c = q + nn * w * s; d = dist(c[:, 0], c[:, 1]); aneis += [tuple(x) for x, y in zip(c, d) if y > w * .85]
    q = np.array(lacos[0]); ga, gb = np.meshgrid(np.arange(q[:, 0].min(), q[:, 0].max(), passo), np.arange(q[:, 1].min(), q[:, 1].max(), passo)); d = dist(ga.ravel(), gb.ravel())
    miolo = [(x, y) for x, y, z in zip(ga.ravel(), gb.ravel(), d) if z > borda + passo * .95]
    vinco = []
    for l, k_ in [(l, k_) for l in linhas for k_ in (0, 1, -1)]:         # o vinco e uma paralela de cada lado: a sombra muda numa faixa só
        l = np.array(l, float); u_ = l[-1] - l[0]; l = l + R(-u_[1], u_[0]) / np.linalg.norm(u_) * k_ * passo * .6
        q = np.array([a + (b - a) * u for a, b in zip(np.array(l, float), np.array(l, float)[1:]) for u in np.linspace(0, 1, max(2, int(np.linalg.norm(b - a) / (passo * .7))), endpoint=False)] + [np.array(l[-1], float)]); q = q[dist(q[:, 0], q[:, 1]) > borda * 1.15]
        ar += [(len(pts) + len(vinco) + i, len(pts) + len(vinco) + i + 1) for i in range(len(q) - 1) if np.linalg.norm(q[i + 1] - q[i]) < passo * 1.5]; vinco += [tuple(x) for x in q]
    if vinco:
        q = np.array(vinco); miolo = [p for p in miolo if np.min(np.hypot(q[:, 0] - p[0], q[:, 1] - p[1])) > passo * .75]
    tudo = [Vector(p) for p in pts + vinco + aneis + miolo]
    vs, _, fs, *_ = geometry.delaunay_2d_cdt(tudo, ar, [], 4 if furos else 1, 1e-7)
    A = np.array([(v.x, v.y) for v in vs])
    if furos:                                                            # nem sempre a triangulação reconhece o furo: tira o que cair dentro dele
        m = np.array([A[list(f)].mean(0) for f in fs]); fs = [f for f, x in zip(fs, sum(dentro_de(m[:, 0], m[:, 1], l) > 0 for l in lacos[1:])) if not x]
    d = dist(A[:, 0], A[:, 1]); h = folga - borda * (1 - np.sqrt(np.clip(1 - (1 - np.clip(d / borda, 0, 1)) ** 2, 0, 1)))
    if relevo:
        h = h + relevo(A[:, 0], A[:, 1]) * np.clip((d - borda) / (rampa or borda), 0, 1)
    PN = [S(a, b) for a, b in A]; V = [np.array(p) + np.array(n) * y for (p, n), y in zip(PN, h)]; F = [list(f) for f in fs]
    k = len(V); cont = {}
    for f in F:
        for i in range(len(f)):
            e = (f[i], f[(i + 1) % len(f)]); cont[e] = 1
    soltas = [e for e in cont if (e[1], e[0]) not in cont]; ix = {}
    for e in soltas:
        for i in e:
            if i not in ix:
                ix[i] = len(V); V.append(np.array(PN[i][0]) + np.array(PN[i][1]) * (folga - borda - fundo))
    F += [[b, a, ix[a], ix[b]] for a, b in soltas]
    if tampa:
        n0 = len(V); V += [np.array(p) + np.array(n) * (folga - borda - fundo) for p, n in PN]; F += [[i + n0 for i in f][::-1] for f in fs]
    return np.array(V), F


def inflar(V, F, esp):
    """Espessura para dentro pela normal média de cada vértice (não estoura em quina nem em face fina) e parede na borda. Vale para a metade esquerda e para peças de frente."""
    V = np.asarray(V, float); F = [list(dict.fromkeys(f)) for f in F]; ch = {}; ix = [ch.setdefault(tuple(np.round(v, 5)), i) for i, v in enumerate(V)]; F = [list(dict.fromkeys(ix[i] for i in f)) for f in F]; F = [f for f in F if len(f) > 2]
    N = np.zeros_like(V)
    for f in F:
        n = np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]]) + (np.cross(V[f[2]] - V[f[0]], V[f[3]] - V[f[0]]) if len(f) > 3 else 0); N[f] += n
    c = V[sorted({i for f in F for i in f})].mean(0); s = np.sign(sum(float(N[f[0]] @ (V[f[0]] - R(c[0] - .15, 0, c[2] - .05))) for f in F)) or 1          # para fora: longe do meio da moto
    N /= np.linalg.norm(N, axis=1)[:, None] + 1e-15; k = len(V); W = V - N * s * abs(esp)
    cont = {(f[i], f[(i + 1) % len(f)]) for f in F for i in range(len(f))}; borda = [e for e in cont if (e[1], e[0]) not in cont]
    return np.concatenate([V, W]), F + [[i + k for i in f][::-1] for f in F] + [[b, a, a + k, b + k] for a, b in borda]


def borda_a(a, b, l):
    """Distância de cada ponto à linha fechada l."""
    q = np.array(l); p = np.stack([a, b], 1); r = np.full(len(p), 9.0)
    for u, v in zip(q, np.roll(q, -1, 0)):
        w = v - u; t = np.clip(((p - u) @ w) / (w @ w + 1e-15), 0, 1); r = np.minimum(r, np.linalg.norm(p - u - t[:, None] * w, axis=1))
    return r


def placa_xyz(pts, suave=1e-5):
    """x = f(y, z): superfície lisa (thin-plate spline) que passa pelos pontos (x, y, z)."""
    Q = np.array(pts, float); A, X = Q[:, 1:], Q[:, 0]; n = len(A); U = lambda r2: r2 * np.log(r2 + 1e-12)
    M = np.zeros((n + 3, n + 3)); M[:n, :n] = U(((A[:, None] - A[None]) ** 2).sum(-1)) + suave * np.eye(n); M[:n, n] = M[n, :n] = 1; M[:n, n + 1:] = A; M[n + 1:, :n] = A.T
    w = np.linalg.solve(M, np.r_[X, 0, 0, 0])
    return lambda y, z: float(U((A[:, 0] - y) ** 2 + (A[:, 1] - z) ** 2) @ w[:n] + w[n] + w[n + 1] * y + w[n + 2] * z)


def sup(f, eixo):
    """Superfície para o painel a partir de x = f(y, z) (eixo 'x', olhando para a frente) ou y = f(x, z) (eixo 'y')."""
    def S(a, b, e=1e-4):
        c = f(a, b); da, db = (f(a + e, b) - f(a - e, b)) / (2 * e), (f(a, b + e) - f(a, b - e)) / (2 * e); n = R(1, -da, -db); n /= np.linalg.norm(n)
        return ((c, a, b), n) if eixo == "x" else ((a, c, b), R(n[1], n[0], n[2]))
    return S


simet = lambda meia: meia + [(-a, b) for a, b in meia[::-1] if abs(a) > 1e-6]


# ---------- farol (uma peça só), máscara, asas e para-brisa ----------
ROSTO = [(1.292, 0, .955), (1.303, 0, .935), (1.316, 0, .912), (1.332, 0, .880), (1.340, 0, .858), (1.337, 0, .838), (1.334, 0, .800), (1.331, 0, .770), (1.318, 0, .742), (1.312, 0, .728),
         (1.286, .05, .935), (1.303, .05, .900), (1.323, .05, .866), (1.326, .05, .830), (1.322, .042, .785), (1.312, .036, .752), (1.302, .035, .728),
         (1.262, .080, .945), (1.276, .080, .905), (1.292, .080, .865), (1.300, .080, .825), (1.298, .072, .785), (1.236, .106, .948), (1.258, .106, .902), (1.272, .102, .866), (1.284, .098, .832), (1.292, .088, .800),
         (1.200, .128, .975), (1.226, .130, .930), (1.250, .120, .885)]


def farol(P, dois):
    f = placa_xyz([(x, s * y, z) for x, y, z in ROSTO for s in ((1, -1) if y else (1,))]); S = sup(f, "x")
    # contornos lidos na foto de frente (giro-01) e conferidos na foto do dono: metade esquerda, do centro para fora
    # abaixo de z = 0,86 a triangulação entre a giro-01 e a giro-02 põe o farol 15 mm mais alto e mais estreito embaixo: `sobe` corrige os contornos
    sobe = lambda l: [(a * (1 - .16 * min(1, max(0, (.86 - b) / .06))), b if b > .86 else .86 - (.86 - b) * .82) for a, b in l]
    caixa = sobe(simet([(0, .912), (.020, .916), (.100, .953), (.111, .949), (.1125, .902), (.109, .880), (.098, .861), (.088, .849), (.0885, .836), (.073, .800), (.041, .757), (.028, .761), (.018, .768), (0, .768)]))
    lente = simet([(0, .893), (.014, .895), (.024, .912), (.098, .946), (.1055, .942), (.1055, .910), (.047, .870), (.037, .858), (.036, .851), (.0455, .840), (.0455, .826), (.028, .776), (.020, .773), (0, .779)]); lente = sobe(lente)
    luz = sobe([(.1055, .898), (.1040, .884), (.093, .866), (.080, .852), (.0805, .838), (.066, .803), (.0365, .764), (.0275, .772), (.0515, .826), (.0535, .842), (.045, .853), (.048, .860), (.060, .870)])
    ar = lambda p, r: arredonda(p, r)
    # máscara (item 6): anel em volta do farol, com o vão recortado
    fora = simet([(0, .922), (.021, .933), (.104, .9715), (.112, .971), (.127, .966), (.131, .930), (.121, .884), (.105, .850), (.084, .826), (.0755, .806), (.070, .791), (.062, .776), (.052, .763), (.040, .7510), (.024, .7440), (0, .7450)])
    rasgo = [(.0610, .8035), (.0668, .8045), (.0672, .7970), (.0540, .7785), (.0485, .7790), (.0500, .7850)]          # um de cada lado do queixo
    P("mascara", painel(ar(fora, .003), S, .0005, .012, .0018, .009, [caixa, rasgo, espelha_poli(rasgo)]))
    q = reamostra(ar([(a * 1.022, .853 + (b - .853) * 1.022) for a, b in caixa], .005), .006); P("mascara", tubo([np.array(p) + n * .0006 for p, n in (S(*k) for k in q + q[:2])], .0034, 10))          # lábio em volta do farol
    # farol (item 9): carcaça preta funda, refletor, luz diurna e uma lente só por cima
    P("brilho", painel(caixa, S, -.0300, .001, .0005, .006)); P("brilho", painel(ar(caixa, .002), S, -.0045, .016, .0006, .006, [ar([(a * .975, .855 + (b - .855) * .972) for a, b in caixa], .003)]))
    canelura = lambda a, b: np.where(b > .866, .0009 * np.sin(a * 2 * math.pi / .0085), .0012 * np.sin(b * 2 * math.pi / .0095))
    P("refletor_farol", painel([(a * .97, .856 + (b - .856) * .96) for a, b in lente], S, -.0070, .012, .001, .0026, relevo=canelura))
    # uma lente só: o V de cima desce no trapézio, que é um degrau saliente da mesma peça
    unica = sobe(simet([(0, .893), (.014, .895), (.024, .912), (.098, .946), (.1055, .942), (.1055, .910), (.047, .869), (.0405, .859), (.0385, .848), (.0370, .826), (.0245, .7775), (.018, .7745), (0, .778)]))
    P("lente", painel(ar(unica, .0025), S, .0012, .011, .0025, .0045, relevo=lambda a, b: .0030 * np.clip((.8555 - b) / .006, 0, 1), rampa=.003))
    P("brilho", painel(ar(sobe(simet([(0, .8500), (.0440, .8500), (.0425, .826), (.0290, .7725), (.020, .7690), (0, .7725)])), .003), S, .0020, .015, .001, .005, [sobe(simet([(0, .8470), (.0375, .8470), (.0362, .826), (.0238, .7785), (.018, .7755), (0, .779)]))]))          # aro do trapézio
    for m in (luz, espelha_poli(luz)):
        P("led", painel(ar(m, .002), S, .0006, .014, .0016, .006))
    P("mascara", painel(ar(simet([(0, .891), (.011, .893), (.016, .904), (.0245, .927), (.021, .934), (0, .926)]), .002), S, .0050, .012, .002, .005))          # bico da sobrancelha (na moto leva o emblema, que fica de fora)
    P("prata", painel([(.0095 * math.cos(a), .908 + .0095 * math.sin(a)) for a in np.radians(range(0, 360, 60))], S, .0068, .003, .0008, .004))
    # queixo: placa do meio e bochechas com fenda
    P("mascara", painel(ar(simet([(0, .7885), (.0095, .7885), (.0240, .7780), (.0145, .7490), (0, .7485)]), .0010), S, .0075, .014, .0016, .005))
    for s in (1, -1):
        m = [(.0245, .7775), (.0350, .7745), (.0480, .7900), (.0635, .8120), (.0730, .8330), (.0800, .8300), (.0755, .8060), (.0700, .7910), (.0620, .7760), (.0520, .7630), (.0400, .7510), (.0240, .7430), (.0155, .7470)]; g = rasgo
        P("mascara", painel(ar(m if s > 0 else espelha_poli(m), .0015), S, .0066, .014, .0016, .006, [ar(g if s > 0 else espelha_poli(g), .0015)])); P("sulco", painel(g if s > 0 else espelha_poli(g), S, -.0010, .001, .0003))
    asas(P, dois); cobertura(P, dois)
    # carcaça de trás
    q = lambda x, w0, w1, z0, z1: [(x, -w0, z0), (x, w0, z0), (x, w1, z1), (x, -w1, z1)]
    P("fosco", loft([q(1.272, .034, .056, .748, .84), q(1.228, .046, .084, .770, .90), q(1.205, .056, .092, .806, .95), q(1.150, .056, .090, .862, .965), q(1.110, .050, .086, .900, .966)], .006))
    painel_instrumentos(P); pisca(P, dois, R(1.250, .098, .826), R(-.010, .118, .004), 1)


ASA = [   # da ponta de trás à cauda: borda da frente, meia face, crista (dupla: quina), dobra, borda de trás
    [(1.150, .134, .988), (1.137, .140, .989), (1.122, .141, .986), (1.115, .134, .979), (1.112, .118, .968)],
    [(1.190, .134, .977), (1.172, .147, .968), (1.152, .153, .960), (1.138, .142, .945), (1.112, .119, .925)],
    [(1.222, .132, .942), (1.205, .150, .938), (1.183, .160, .934), (1.165, .146, .914), (1.120, .119, .884)],
    [(1.245, .126, .903), (1.232, .143, .902), (1.214, .150, .900), (1.195, .137, .878), (1.142, .114, .842)],
    [(1.263, .118, .872), (1.253, .130, .869), (1.240, .134, .866), (1.222, .124, .846), (1.170, .109, .806)],
    [(1.282, .104, .832), (1.275, .112, .830), (1.265, .114, .828), (1.250, .109, .812), (1.212, .101, .780)],
    [(1.293, .094, .800), (1.287, .099, .797), (1.278, .099, .794), (1.266, .094, .780), (1.238, .084, .752)],
    [(1.304, .068, .766), (1.300, .072, .762), (1.292, .071, .758), (1.282, .064, .750), (1.270, .052, .739)],
]


def asas(P, dois):
    """Suportes laterais da máscara (itens 26 e 27): da ponta atrás do para-brisa à cauda sob o pisca, com crista e dobra para dentro."""
    vira = lambda c, k: tuple(np.array(c) - R(*k)); G = [[l[0], l[1], l[2], l[2], vira(l[2], (.004, .009, .003)), vira(l[2], (.012, .034, .009))] for l in ASA]; V, F = grade(G, 57, 31); P("mascara", *dois(inflar(V, F, -.003))); arv = BVHTree.FromPolygons([Vector(v) for v in V], F)
    verm = [(1.158, .964), (1.190, .946), (1.222, .918), (1.240, .897), (1.254, .869), (1.238, .879), (1.210, .908), (1.184, .938)]; clara = [(1.254, .866), (1.272, .831), (1.259, .834), (1.214, .901), (1.236, .876)]
    P("faixa_mascara", *dois(decalque(verm, arv, de_lado(1), .0014, .007))); P("faixa2", *dois(decalque(clara, arv, de_lado(1), .0014, .007)))
    c = R(1.250, .104, .826); P("fosco", *dois(tubo([c + R(0, -.004, 0), c + R(0, .006, 0), c + R(0, .009, 0)], [.021, .021, .017], 28)))                                                # base do pisca
    for x, y, z in ((1.242, .1005, .792), (1.119, .113, .907), (1.154, .108, .828)):          # parafusos do corpo (giro-05)
        P("grafite", *dois(tubo([R(x, y - .012, z), R(x, y + .0025, z), R(x, y + .0035, z)], [.0125, .0115, .0100], 24))); P("prata", *dois(tubo([R(x, y, z), R(x, y + .0055, z)], .0045, 6)))
    # corpo do farol atrás das asas: escuro, recuado, em degraus (visto na giro-04 e na giro-05)
    cp = [(1.104, .966), (1.128, .972), (1.160, .952), (1.186, .922), (1.212, .892), (1.236, .858), (1.252, .826), (1.272, .782), (1.288, .754), (1.282, .748), (1.229, .748), (1.226, .763), (1.212, .766), (1.201, .783), (1.178, .799), (1.150, .808), (1.122, .846), (1.106, .892), (1.100, .930)]
    yc = lambda x, z: .108 - .75 * max(0, .80 - z) - .10 * max(0, x - 1.20) + .010 * max(0, min(1, (z - .84) / .10)); T = sup(yc, "y")
    dg = lambda a, b: -.006 * np.clip((.92 - b - (a - 1.12) * 1.15) / .012, 0, 1)
    P("fosco", *dois(painel(arredonda(cp, .006), T, 0, .030, .003, .007, relevo=dg, rampa=.016)))
    for l in ([(1.140, .925), (1.178, .872), (1.206, .846)], [(1.126, .880), (1.160, .856), (1.196, .806)], [(1.186, .800), (1.216, .790), (1.232, .772)]):
        P("fosco", *dois(tubo([R(x, yc(x, z) - .002, z) for x, z in l], .0032, 8)))          # nervuras
    # fundo escuro atrás da junta entre o ombro, a testa e a asa
    P("fosco", *dois(inflar(*grade([[(1.225, .050, .978), (1.196, .085, .987), (1.156, .121, .994), (1.116, .129, .998)], [(1.240, .074, .945), (1.208, .102, .950), (1.170, .122, .955), (1.120, .128, .966)], [(1.236, .094, .900), (1.208, .112, .905), (1.170, .120, .910), (1.120, .122, .930)]], 25, 13), -.003)))


def cobertura(P, dois):
    """Alto da máscara em planos de aresta viva: ombro, degrau e testa, que desce até a moldura do farol (JL181704; cotas lidas na giro-01 e na giro-05); por cima, a bolha (JL184000)."""
    f = placa_xyz([(x, s * y, z) for x, y, z in ROSTO for s in ((1, -1) if y else (1,))]); S = sup(f, "x")
    # abas da bolha: nascem ao lado do pé, acompanham a bolha até o recorte e abrem até a orelha do parafuso; a borda de baixo faz um S (JL184000)
    aba = [[(1.296, .0210, .9475), (1.270, .0355, .9730), (1.240, .0490, 1.0000), (1.214, .0660, 1.0135), (1.164, .0910, 1.0410), (1.128, .1150, 1.0310), (1.097, .1290, 1.0130)],
           [(1.295, .0260, .9510), (1.271, .0480, .9720), (1.241, .0690, .9895), (1.212, .0910, 1.0010), (1.176, .1160, 1.0145), (1.136, .1330, 1.0110), (1.092, .1350, 1.0010)],
           [(1.2945, .0310, .9530), (1.277, .0550, .9680), (1.249, .0800, .9780), (1.221, .1050, .9877), (1.188, .1270, .9905), (1.146, .1415, .9840), (1.098, .1395, .9880)]]
    P("mascara", *dois(inflar(*grade(aba, 9, 31), -.003)))
    P("sulco", *dois(tubo([(1.2290, .0590, 1.0095), (1.2375, .0540, 1.0025), (1.2480, .0490, .9930)], [.0008, .0018, .0008], 8)))          # rasgo entre a bolha e a aba
    # degrau: a face virada para baixo é da moldura, não da bolha
    degrau = [[tuple(R(*p) + R(-.0015, -.0010, -.0006)) for p in aba[2]], [(1.2925, .0280, .9440), (1.270, .0520, .9545), (1.241, .0780, .9650), (1.213, .1025, .9755), (1.183, .1220, .9785), (1.142, .1350, .9750), (1.106, .1330, .9800)]]
    P("mascara", *dois(inflar(*grade(degrau, 3, 31), -.003)))
    P("grafite", *dois(tubo([(1.138, .126, 1.006), (1.138, .1365, 1.006), (1.138, .1375, 1.006)], [.0075, .0070, .0055], 20)))
    # testa: do pé do degrau à moldura do farol
    pe = [(1.305, 0, .9365), (1.288, .031, .9430), (1.262, .058, .9560), (1.2035, .1115, .9760), (1.170, .1300, .9785)]
    beira = [(0, .9225), (.0230, .9235), (.0600, .9395), (.1030, .9590), (.1165, .9540)]; beira = [np.array(S(a, b)[0]) + np.array(S(a, b)[1]) * f_ for (a, b), f_ in zip(beira, (.0042, .0042, .0042, .0034, .0006))]
    T = [pe, [tuple(R(*a) * .45 + b * .55 + R(.0035, 0, .0045)) for a, b in zip(pe, beira)], [tuple(b) for b in beira]]
    P("mascara", inflar(*dobra([espelha_linha(l) for l in T], 7, 33, qu=(1,), qv=(1, 2, 3, 4, 5, 6, 7)), -.004))
    P("fosco", inflar(*grade([espelha_linha([(x, 0, z), (x, w * .6, z - .002), (x - .003, w, z - .004)]) for x, w, z in ((1.262, .014, .934), (1.238, .030, .962), (1.210, .044, .994), (1.172, .066, 1.020), (1.120, .096, 1.026))], 31, 21), -.003))
    # bolha: centro abaulado, vinco comprido de cada lado, orelha larga em cima e recorte antes do pescoço
    v = [[(1.166, 0, 1.083), (1.166, .034, 1.0805), (1.165, .061, 1.0690), (1.161, .0815, 1.056), (1.156, .0940, 1.0445)], [(1.194, 0, 1.062), (1.192, .032, 1.059), (1.188, .058, 1.050), (1.185, .074, 1.041), (1.180, .089, 1.034)],
         [(1.217, 0, 1.044), (1.215, .029, 1.041), (1.211, .053, 1.033), (1.207, .068, 1.027), (1.201, .084, 1.0225)], [(1.229, 0, 1.034), (1.227, .025, 1.031), (1.224, .043, 1.024), (1.221, .053, 1.019), (1.217, .0625, 1.0155)],
         [(1.2435, 0, 1.0215), (1.2435, .023, 1.019), (1.243, .038, 1.012), (1.242, .0455, 1.008), (1.2405, .0515, 1.0040)], [(1.2755, 0, .9925), (1.276, .018, .990), (1.2755, .029, .983), (1.274, .035, .978), (1.2715, .0395, .9730)],
         [(1.301, 0, .9600), (1.301, .014, .958), (1.300, .021, .953), (1.299, .025, .950), (1.297, .0280, .9465)], [(1.315, 0, .9335), (1.314, .007, .935), (1.311, .013, .937), (1.309, .018, .939), (1.306, .0215, .9410)]]
    P("fume", inflar(*dobra([espelha_linha(l) for l in v], 57, 57, qu=(2, 3, 4), qv=(2, 6)), -.0035)); P("brilho", *[tubo([np.array(q) for q in catmull(espelha_linha(v[0]), 41)], .0018, 8)])


def painel_instrumentos(P):
    """Painel de tela colorida (TFT), larga, com moldura; os desenhos da tela não são os da Bajaj."""
    n, u = R(-.70, 0, .714), R(.714, 0, .70); c0 = R(1.106, 0, 1.000); q = lambda a, b, h=0.0: c0 + R(0, a, 0) + u * b + n * h; S = lambda a, b: (q(a, b), n)
    mold = [(-.106, -.004), (-.094, .034), (-.060, .044), (-.048, .036), (.048, .036), (.060, .044), (.094, .034), (.106, -.004), (.082, -.036), (-.082, -.036)]; tela = [(-.092, -.004), (-.082, .024), (.082, .024), (.092, -.004), (.072, -.024), (-.072, -.024)]
    P("fosco", painel(arredonda(mold, .006), S, .006, .034, .003, .010, [arredonda(tela, .004)], tampa=True)); P("visor", painel(arredonda(tela, .004), S, .0025, .002, .0006, .012))
    seg = lambda a0, a1, b0, b1: painel([(a0, b0), (a1, b0), (a1, b1), (a0, b1)], S, .0034, .0008, .0002, .02)
    P("led", *[seg(-.052 + .0086 * k, -.0452 + .0086 * k, .014, .018) for k in range(12)], seg(-.011, -.008, -.014, .008), seg(.008, .011, -.014, .008), seg(-.011, .011, .0055, .0085), seg(-.011, .011, -.0145, -.0115), seg(.034, .056, -.014, -.011), seg(.034, .056, -.007, -.004), seg(-.056, -.036, -.014, -.011))
    for s in (1, -1):
        P("borracha", tubo([q(.012 * s, -.0305, .004), q(.012 * s, -.0305, .010)], .0055, 18))
    P("brilho", tubo([no_garfo(.458, 0, .020), no_garfo(.470, 0, .020)], .0185, 28)); P("prata", tubo([no_garfo(.468, 0, .020), no_garfo(.4715, 0, .020)], .0095, 20))          # miolo da chave, rente à mesa


# ---------- tampa do tanque ----------
def tampa_tanque(P, SAIDA):
    """Item 2 da prancha 41: flange redondo com seis parafusos e a aba da fechadura; lugar pelo furo da capa do tanque (anúncio 56JL227T)."""
    arv = bvh(SAIDA["pintura"]); q = np.array([tuple(arv.ray_cast(Vector((.8173 + .056 * math.cos(g), .056 * math.sin(g), 1.4)), Vector((0, 0, -1)))[0]) for g in np.linspace(0, 2 * math.pi, 16, endpoint=False)])
    k = np.linalg.lstsq(np.c_[q[:, 0] - .8173, np.ones(16)], q[:, 2], rcond=None)[0]; c = R(.8173, 0, k[1] + .0018 + float(np.max(q[:, 2] - np.c_[q[:, 0] - .8173, np.ones(16)] @ k))); d = R(-k[0], 0, 1); d /= np.linalg.norm(d)          # assenta no tanque
    e = np.cross(d, R(0, 1, 0)); e = e if e[0] > 0 else -e; S = lambda a, b: (c + R(0, -a, 0) + e * b, d)          # b: para a frente da moto; a: para a direita
    k_ = .0535 / 362; u = lambda pts: [((x - 403) * k_, (400 - y) * k_) for x, y in pts]          # pontos lidos na foto do anúncio, centrada e na razão certa
    disco = [(.0535 * math.cos(a), max(-.0487, min(.0487, .0535 * math.sin(a)))) for a in np.linspace(0, 2 * math.pi, 96, endpoint=False)]
    furos = u([(195, 215), (645, 230), (105, 420), (708, 440), (187, 620), (612, 630)]); miolo = u([(272, 198), (576, 198), (660, 478), (632, 540), (545, 618), (524, 650), (284, 650), (262, 618), (178, 540), (152, 480)]); trava = u([(326, 236), (514, 236), (512, 500), (482, 531), (366, 531), (323, 504)])
    cf = lambda q, r: [(q[0] + r * math.cos(a), q[1] + r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 18, endpoint=False)]; cresce = lambda p, f: [(a * f, b * f) for a, b in p]
    P("grafite", painel(disco, S, .0042, .024, .0016, .0026, [arredonda(cresce(miolo, 1.03), .003), *[cf(q, .0044) for q in furos]]))
    for q in furos:
        P("brilho", painel(cf(q, .0046), S, .0004, .002, .0004, .003)); P("prata", tubo([c + R(0, -q[0], 0) + e * q[1] + d * h for h in (-.001, .0022)], .0031, 6))
    P("brilho", painel(arredonda(cresce(miolo, 1.06), .003), S, .0008, .004, .0005, .006)); P("grafite", painel(arredonda(cresce(miolo, .985), .003), S, .0060, .006, .0014, .0026, [arredonda(trava, .001), u([(322, 540), (502, 540), (518, 630), (306, 630)])]))
    P("grafite", painel(arredonda([(a * .97, b) for a, b in trava], .0015), S, .0064, .008, .0010, .0045)); P("brilho", painel(trava, S, .0012, .001, .0002, .006))
    r0, r1 = u([(322, 536), (502, 536)]), u([(518, 632), (306, 632)]); at = lambda q, h: c + R(0, -q[0], 0) + e * q[1] + d * h; P("grafite", (np.array([at(r0[0], .0015), at(r0[1], .0015), at(r1[0], .0058), at(r1[1], .0058)]), [[0, 1, 2, 3]]))          # rampa do dedo


# ---------- abas do tanque, tampas laterais, protetor da corrente ----------
def corpo(P, SAIDA):
    # tampas laterais: na casca da artista havia um vão; a da UG2 é fechada, com uma tela de colmeia em cavidade
    fecha = [(.330, .690), (.360, .640), (.420, .612), (.500, .592), (.540, .609), (.600, .640), (.640, .661), (.655, .680), (.600, .690), (.480, .694), (.380, .694)]; rede = [(.334, .7035), (.420, .7055), (.500, .699), (.545, .686), (.584, .675), (.490, .631), (.494, .649)]
    y = lambda x, z: .1665 - .10 * max(0, .625 - z) - .05 * max(0, x - .56)
    for s in (1, -1):
        S = lambda x, z: ((x, s * y(x, z), z), R(0, s, 0)); P("fosco", painel(arredonda(fecha, .010), S, 0, .010, .002, .012, tampa=True))
        yr = lambda x, z: float(np.interp(z, [.630, .660, .678, .690, .706], [.1700, .1722, .1722, .1690, .1575])) - .05 * max(0, x - .54); T = lambda x, z: ((x, s * yr(x, z), z), R(0, s, 0))
        P("tela", painel(rede, T, 0, .006, .0005, .008)); F, V = [], []
        for x in np.arange(.34, .585, .0062):
            for j, z in enumerate(np.arange(.633, .706, .0054)):
                a = x + (.0031 if j % 2 else 0)
                if dentro_de(np.array([a]), np.array([z]), rede)[0] > .0035:
                    k = len(V); V += [(a + .0023 * math.sin(q), s * (yr(a, z) + .0006), z + .0023 * math.cos(q)) for q in np.radians(range(0, 360, 60))]; F.append(list(range(k, k + 6)))
        P("sulco", (np.array(V), F)); q = reamostra(rede, .01); P("grafite", tubo([(x, s * (yr(x, z) + .0002), z) for x, z in q + q[:1]], .0017, 8))
    # protetor da corrente: chapa cheia com a janela em cunha e dois parafusos
    S = lambda x, z: ((x, .1005 + .012 * max(0, x - .2), z), R(0, 1, 0)); chapa = [(.400, .474), (.180, .468), (.0, .457), (-.155, .447), (-.050, .4375), (.030, .396), (.055, .384), (.130, .399), (.165, .411), (.300, .430), (.352, .436)]
    P("fosco", painel(arredonda(chapa, .006), S, 0, .003, .0018, .010, [arredonda([(.168, .432), (.125, .4415), (.012, .4405), (.046, .417), (.085, .414)], .003)], tampa=True), loft([[(.400, y, .474), (.0, y, .457), (-.155, y, .447), (-.155, y, .444), (.0, y, .454), (.400, y, .471)] for y in (.060, .099)]))
    for x, z in ((.136, .4085), (.050, .3945)):
        P("borracha", tubo([(x, .099, z), (x, .1025, z)], .0095, 20)); P("prata", tubo([(x, .102, z), (x, .1055, z)], .0050, 6))


# ---------- esticador da corrente e coroa ----------
circ_ = lambda cz, r: [(r * math.cos(a), cz + r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 24, endpoint=False)]


def esticador(P, SAIDA, ENC):
    """Itens 8 e 9 da prancha 26: chapa em caracol (o raio cresce conforme gira), com dentes na borda larga, riscos de medida e a janela em meia-lua."""
    cz = ENC["raioT"]; raio = lambda g: float(np.interp(g, [0, 45, 90, 135, 180, 225, 268], [.0232, .0258, .0310, .0358, .0398, .0440, .0465]))          # 0° = frente, 90° = cima, 180° = trás; razões lidas no anúncio
    p = lambda g, r: (r * math.cos(math.radians(g)), cz + r * math.sin(math.radians(g))); cont = []
    for g in np.arange(0, 268.1, 1.5):                                   # borda levemente ondulada
        cont.append(p(g, raio(g) + .00028 * math.cos(math.radians(g) * 60)))
    cont += [p(275, .0447), p(283, .0415), p(299, .0425), p(308, .0425), p(314, .0405), p(309, .0385), p(301, .0345), p(293, .0300), p(288, .0245), p(291, .0205), p(302, .0190), p(325, .0190), p(345, .0205)]          # garra do encosto
    for s in (1, -1):
        S = lambda x, z: ((x, s * .1262, z), R(0, s, 0)); P("esticador", painel(cont, S, .0022, .0040, .0006, .005, [circ_(cz, .0098)], tampa=True))
        for g in np.arange(8, 268, 6.5):                                 # riscos em leque, do furo quase até a borda, com a marca da medida na ponta
            fim = raio(g) - (.0068 if raio(g) > .030 else .0045); a, b = p(g, .0155), p(g, fim); t = R(-(b[1] - a[1]), b[0] - a[0]); t = t / np.linalg.norm(t) * .00030
            P("sulco", (np.array([(a[0] - t[0], s * .1287, a[1] - t[1]), (b[0] - t[0], s * .1287, b[1] - t[1]), (b[0] + t[0], s * .1287, b[1] + t[1]), (a[0] + t[0], s * .1287, a[1] + t[1])]), [[0, 1, 2, 3]]))
            if raio(g) > .030:
                q = p(g, raio(g) - .0046); P("metal", (np.array([(q[0] + .0011 * math.cos(w), s * .1287, q[1] + .0011 * math.sin(w)) for w in np.linspace(0, 2 * math.pi, 6, endpoint=False)]), [list(range(6))]))
        P("prata", revolucao([(.0095, .1284 * s), (.0148, .1284 * s), (.0148, .1306 * s), (.0095, .1312 * s)], (0, 0, cz), n=40), tubo([(0, .131 * s, cz), (0, .1405 * s, cz)], .0112, 6), tubo([(0, .139 * s, cz), (0, .147 * s, cz)], .0072, 18))
        P("prata", tubo([(.030, .1235 * s, cz + .004), (.030, .1280 * s, cz + .004)], .0032, 12))                                # pino de encosto
    # coroa: passa por dentro da corrente que já está na casca
    r, y, n = .0789, .0765, 39                                             # 39 dentes, passo de 12,7 mm
    import casca_ug2_mecanica as m; m.corrente(P, cz, r, y)
    fora = [(q * math.cos(a), cz + q * math.sin(a)) for k in range(n) for a, q in ((2 * math.pi * (k + e) / n, r + h) for e, h in ((0, -.0040), (.18, -.0020), (.38, .0042), (.62, .0042), (.82, -.0020)))]
    jan = [arredonda([(q * math.cos(a), cz + q * math.sin(a)) for a, q in [(t, r - .016) for t in np.radians(np.linspace(k * 72 + 14, k * 72 + 58, 6))] + [(t, r - .036) for t in np.radians(np.linspace(k * 72 + 54, k * 72 + 18, 6))]], .003, 3) for k in range(5)]
    P("coroa", painel(fora, lambda x, z: ((x, y, z), R(0, 1, 0)), .0025, .0044, .0006, .008, jan + [[(.030 * math.cos(a), cz + .030 * math.sin(a)) for a in np.radians(range(0, 360, 15))]], tampa=True))
    for k in range(5):
        a = math.radians(72 * k); c = R((r - .045) * math.cos(a), 0, cz + (r - .045) * math.sin(a)); P("prata", tubo([c + R(0, y + .002, 0), c + R(0, y + .009, 0)], .0062, 6))
    P("fosco", revolucao([(.012, y - .030), (.050, y - .030), (.050, y - .004), (.034, y + .004), (.012, y + .010)], (0, 0, cz), n=48))


# ---------- amortecedor ----------
def amortecedor(P, ENC):
    """Pela foto do dono e pelo anúncio JF122134: mola progressiva vermelha, tubo claro, anel de regulagem em castelo, reservatório ao lado e copo do freio traseiro."""
    a = ENC["amortecedor"]; M = np.array([a["x"], a["y"], a["z"]]).T; o = R(*a["o"]); L = lambda *p: M @ R(*p) + o; leva = lambda VF: (np.array([M @ v + o for v in VF[0]]), VF[1]); ez = (0, 0, 1); rev = lambda perf, n=48: leva(revolucao(perf, (0, 0, 0), ez, n))
    # mola: 8,5 voltas, juntas embaixo e abertas em cima; fio de 9,7 mm (razão lida no anúncio, com 300 mm entre olhais)
    voltas = np.array([0, 1, 2, 3, 4, 5, 6, 7, 8, 8.5]); alt = np.array([.081, .0915, .103, .1155, .130, .147, .170, .197, .226, .238]); t = np.linspace(0, 8.5, 210); z = np.interp(t, voltas, alt)
    P("mola", leva(tubo([(.0288 * math.cos(2 * math.pi * k), .0288 * math.sin(2 * math.pi * k), h) for k, h in zip(t, z)], .0057, 14)))
    P("prata", rev([(.0005, .070), (.0215, .070), (.0215, .186), (.0200, .190), (.0005, .190)])); P("cromado", rev([(.0005, .185), (.0075, .185), (.0075, .262), (.0005, .262)], 24)); P("placa_clara", rev([(.0076, .214), (.0140, .214), (.0155, .222), (.0135, .236), (.0076, .238)], 32))
    P("brilho", rev([(.0080, .243), (.0350, .243), (.0360, .246), (.0350, .2495), (.0190, .254), (.0150, .262), (.0080, .262)]))
    # anel em castelo e came de degraus
    for k in range(12):
        g0, g1 = 30 * k + 4, 30 * k + 22; s = lambda r, h: [L(r * math.cos(math.radians(g)), r * math.sin(math.radians(g)), h) for g in (g0, g1)]; q = lambda h: s(.0300, h) + s(.0370, h)[::-1]; P("brilho", loft([q(.0665), q(.0765)], .0008))
    P("brilho", rev([(.0215, .0705), (.0345, .0705), (.0355, .0725), (.0345, .0770), (.0215, .0770)])); n = 72; V, F = [], []
    for k in range(n):
        g = 2 * math.pi * k / n; h = .058 - .0030 * int((k / n * 12) % 6); V += [(r * math.cos(g), r * math.sin(g), z) for r, z in ((.0270, .0705), (.0310, .0705), (.0310, h), (.0270, h))]
    F = [[k * 4 + i, k * 4 + (i + 1) % 4, ((k + 1) % n) * 4 + (i + 1) % 4, ((k + 1) % n) * 4 + i] for k in range(n) for i in range(4)]; P("brilho", leva((np.array(V, float), F)))
    # corpo fundido, com nervuras, garfo de baixo e parafuso
    P("brilho", rev([(.0005, .014), (.0180, .016), (.0240, .024), (.0285, .036), (.0290, .060), (.0265, .066), (.0005, .070)]))
    for g in (20, 160, 250):
        c, e = math.cos(math.radians(g)), math.sin(math.radians(g)); P("brilho", loft([[L((r * c - w * e), (r * e + w * c), h) for r, w in ((.018, -.005), (.018 + k, -.004), (.018 + k, .004), (.018, .005))] for h, k in ((.006, .006), (.024, .0125), (.050, .0145), (.062, .010))], .0015))
    ey = tuple(M @ R(0, 1, 0)); P("brilho", revolucao([(.0080, -.0165), (.0175, -.0165), (.0185, -.0130), (.0185, .0130), (.0175, .0165), (.0080, .0165)], L(0, 0, 0), ey, 36), loft([[L(x, y, .000) for x, y in ((-.015, -.012), (.015, -.012), (.015, .012), (-.015, .012))], [L(x, y, .022) for x, y in ((-.021, -.016), (.021, -.016), (.021, .016), (-.021, .016))]], .002))
    P("prata", tubo([L(0, -.034, 0), L(0, -.026, 0)], .0095, 28), tubo([L(0, -.0345, 0), L(0, .034, 0)], .0050, 16)); P("prata", tubo([L(0, .026, 0), L(0, .034, 0)], .0090, 6)); P("brilho", revolucao([(.0080, -.0125), (.0160, -.0125), (.0160, .0125), (.0080, .0125)], L(0, 0, .308), ey, 32), rev([(.0005, .256), (.0105, .256), (.0115, .298), (.0005, .298)], 24)); P("prata", tubo([L(0, -.0165, .308), L(0, .0165, .308)], .0075, 20))
    # reservatório de gás: do lado direito, ligado por uma ponte, com moldura em relevo (sem a marca)
    cy = -.0655; pl = lambda k, h: [L(.0225 * k * math.copysign(abs(math.cos(g)) ** .8, math.cos(g)), cy + .0215 * k * math.sin(g), h) for g in np.linspace(0, 2 * math.pi, 32, endpoint=False)]
    P("brilho", loft([pl(.70, -.020), pl(.92, -.016), pl(1, -.008), pl(1, .080), pl(.97, .086), pl(.80, .090)])); P("brilho", loft([[L(x, y, z) for x, z in ((-.012, .020), (.012, .020), (.013, .054), (-.013, .054))] for y in (-.020, -.052)], .003), loft([[L(x, y, z) for x, z in ((-.006, .012), (.006, .012), (.006, .062), (-.006, .062))] for y in (-.024, -.048)], .002))
    for u0, u1, v0, v1 in ((-.0085, -.0065, -.002, .070), (.0065, .0085, -.002, .070), (-.0085, .0085, -.004, -.002), (-.0085, .0085, .068, .070)):
        P("brilho", loft([[L(u, cy - .0215 - h, v) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))] for h in (-.004, .0016)]))
    # copo do fluido do freio traseiro, ao lado da mola (visto na foto do dono e na giro-05)
    c = R(.312, -.094, .603); up = R(.10, 0, 1); up /= np.linalg.norm(up); A = lambda h: c + up * h
    P("placa_clara", tubo([A(-.021), A(-.0195), A(-.014), A(.006)], [.0130, .0190, .0235, .0245], 36)); P("borracha", tubo([A(.004), A(.006), A(.0185), A(.0205)], [.0255, .0275, .0275, .0245], 44))
    e1 = np.cross(up, R(0, 1, 0)); P("borracha", *[tubo([A(.006) + (e1 * math.cos(g) + R(0, 1, 0) * math.sin(g)) * .0272, A(.0180) + (e1 * math.cos(g) + R(0, 1, 0) * math.sin(g)) * .0272], .0022, 6) for g in np.linspace(0, 2 * math.pi, 18, endpoint=False)])
    P("placa_clara", loft([[tuple(A(h) + R(x, y, 0)) for x, y in ((.014, -.002), (.046, -.002), (.046, .002), (.014, .002))] for h in (-.012, .004)], .001)); P("prata", tubo([A(-.004) + R(.038, -.008, 0), A(-.004) + R(.038, .003, 0)], .0065, 6))
    P("borracha", tubo([A(-.020), A(-.040), (.330, -.100, .520), (.372, -.108, .430), (.392, -.112, .372)], .0052, 12, 40)); P("prata", tubo([A(-.024), A(-.030)], .0075, 16))


# ---------- para-lama dianteiro ----------
PARALAMA = [   # ângulo no eixo da roda (0 = frente, 90 = alto), raio do lombo, meia largura, altura da aba; degrau entre 106,5 e 108: a capa da frente cobre a de trás
    (58, .3240, .058, .018), (60, .3258, .0635, .022), (64, .3280, .067, .030), (74, .3300, .071, .046), (88, .3320, .071, .050), (100, .3325, .070, .050), (106.5, .3322, .0695, .050),
    (108, .3282, .0670, .049), (118, .3275, .0665, .049), (136, .3265, .066, .050), (156, .3275, .064, .048), (172, .3295, .061, .043), (184, .3305, .058, .037), (192, .3305, .050, .028)]
PERFIL = [(0, 0), (.36, .03), (.62, .14), (.78, .32), (.90, .64), (1, 1)]          # meia seção: lombo quase plano, vinco no ombro e parede (giro-01 e anúncio 52JL2584)


def paralama(P, dois, L, RD):
    """Para-lama dianteiro. Cotas da perna, da saia e do braço lidas por triangulação entre a giro-01, a giro-02 e a giro-05."""
    ang = lambda g, r, y: (L + r * math.cos(math.radians(g)), y, RD + r * math.sin(math.radians(g)))
    G = []
    for g, r, w, h in PARALAMA:
        recuo = float(np.interp(g, [58, 80], [5, 0]))                    # vista de cima, a ponta é arredondada: os lados recuam
        G.append(espelha_linha([ang(g + recuo * u ** 3, r - h * q, w * u) for u, q in PERFIL]))
    P("fosco", inflar(*dobra(G, 66, 41, qu=(6, 7), qv=(2, 8)), -.003))
    # ressalto do alto: língua que nasce atrás, passa por cima do degrau e termina em ponta para a frente
    T = [(93, .0015, .0002), (96, .0095, .0030), (100, .0165, .0052), (104, .0205, .0064), (108, .0220, .0066), (116, .0210, .0062), (126, .0150, .0042), (138, .0015, .0002)]; L_ = []
    raio = lambda g: float(np.interp(g, [a[0] for a in PARALAMA if a[0] != 108], [a[1] for a in PARALAMA if a[0] != 108])); larg = lambda g: float(np.interp(g, [a[0] for a in PARALAMA], [a[2] for a in PARALAMA])); alt = lambda g: float(np.interp(g, [a[0] for a in PARALAMA], [a[3] for a in PARALAMA]))
    pele = lambda g, y: float(np.interp(g, [a[0] for a in PARALAMA], [a[1] for a in PARALAMA])) - alt(g) * float(np.interp(abs(y) / larg(g), *zip(*PERFIL)))
    for g, m, h in T:
        L_.append(espelha_linha([ang(g, raio(g) + h, 0), ang(g, raio(g) + h * .95, m * .5), ang(g, max(pele(g, m) + h * .72, raio(g) + h * .6 - .002), m), ang(g, pele(g, m + .0065) - .0012, m + .0065)]))
    P("fosco", dobra(L_, 57, 25, qv=(1, 5)))
    # emenda da ponta de trás, com os três parafusos
    g = 168; P("sulco", tubo([ang(g, pele(g, y) + .0004, y) for y in np.linspace(-larg(g) * .97, larg(g) * .97, 41)], .0011, 6)); P("prata", tubo([ang(g - 3, pele(g, 0) - .001, 0), ang(g - 3, pele(g, 0) + .0028, 0)], .0052, 16), *dois(tubo([ang(g - 5, raio(g) - .030, larg(g) * .95), ang(g - 5, raio(g) - .030, larg(g) + .004)], .0050, 16)))
    # saia: painel claro que desce do vinco do corpo; embaixo dele, um recuo escuro até a beira da frente da perna
    s = [[(1.262, .052, .592), (1.300, .060, .594), (1.360, .062, .590), (1.410, .062, .580), (1.444, .060, .5635)], [(1.2685, .0625, .5775), (1.304, .0690, .5800), (1.355, .0720, .5775), (1.409, .0725, .5660), (1.4460, .0675, .5590)],
         [(1.2740, .0690, .5680), (1.297, .0745, .5640), (1.335, .0785, .5555), (1.374, .0800, .5475), (1.4460, .0675, .5575)]]
    V, F = dobra(s, 17, 41, qu=(1,), qv=(3,)); P("fosco", *dois(inflar(V, F, -.0025))); arv = BVHTree.FromPolygons([Vector(v) for v in V], F)
    r = [[(1.297, .0735, .5640), (1.335, .0770, .5560), (1.374, .0780, .5480), (1.408, .0750, .5525), (1.444, .0630, .5585)], [(1.299, .0710, .5610), (1.334, .0710, .5500), (1.372, .0720, .5370), (1.402, .0715, .5480), (1.438, .0620, .5570)],
         [(1.301, .0740, .5600), (1.333, .0790, .5430), (1.368, .0790, .5220), (1.396, .0775, .5400), (1.4300, .0660, .5555)]]
    P("fosco", *dois(inflar(*dobra(r, 9, 33, qv=(2,)), -.003)))
    # perna: chapa larga, virada para a frente, com um vinco comprido; estreita até a ponta cortada em diagonal. Colunas: beira de trás, vinco, beira da frente
    perna = [[(1.2685, .0640, .5765), (1.2850, .0715, .5700), (1.2970, .0755, .5640)], [(1.2787, .0820, .5520), (1.3060, .0880, .5520), (1.3335, .0830, .5440)], [(1.2867, .1066, .5283), (1.3300, .1005, .5300), (1.3690, .0830, .5230)],
             [(1.2708, .1210, .5046), (1.3415, .1050, .5080), (1.3645, .0850, .5050)], [(1.2748, .1246, .4775), (1.3470, .1075, .4740), (1.3645, .0880, .4745)], [(1.2858, .1240, .4511), (1.3495, .1080, .4500), (1.3660, .0895, .4480)],
             [(1.3001, .1225, .4256), (1.3510, .1085, .4260), (1.3670, .0910, .4270)], [(1.3115, .1200, .3992), (1.3525, .1090, .4000), (1.3670, .0940, .3995)], [(1.3242, .1165, .3717), (1.3520, .1100, .3730), (1.3605, .1020, .3725)], [(1.3360, .1130, .3500), (1.3440, .1110, .3480), (1.3500, .1085, .3530)]]
    borda = lambda l: [tuple(R(*l[0]) + R(.004, -.016, 0)), l[0], tuple((R(*l[0]) + R(*l[1])) / 2), l[1], tuple((R(*l[1]) + R(*l[2])) / 2), l[2], tuple(R(*l[2]) + R(-.005, -.010, 0))]          # as duas beiras viram para dentro
    P("fosco", *dois(inflar(*dobra([borda(l) for l in perna], 61, 37, qu=(3,), qv=(1, 3, 5)), -.003)))
    n = R(.26, .966, 0); c = R(1.3385, .1115, .4205); P("sulco", *dois(tubo([c, c + n * .0012], .0085, 18))); P("prata", *dois(tubo([c, c + n * .0040], .0062, 6)))
    P("faixa2", *dois(decalque([(1.312, .5735), (1.336, .5745), (1.406, .5605), (1.384, .5530)], arv, de_lado(1), .0014, .007)))
    # aba de dentro da perna, com o furo que a prende ao garfo (52JL2584)
    P("fosco", *dois(painel(arredonda([(1.243, .584), (1.286, .580), (1.296, .548), (1.290, .522), (1.264, .500), (1.250, .500)], .003), sup(lambda x, z: .0655, "y"), 0, .003, .001, .008, [[(1.271 + .0045 * math.cos(q), .526 + .0045 * math.sin(q)) for q in np.linspace(0, 2 * math.pi, 14, endpoint=False)]], tampa=True)))
    # braço de trás: uma prateleira larga sai da parede do corpo e desce até a quina; dela pende a faixa de fora, que afina até a orelha do parafuso
    G = [[(1.118, .0640, .4790), (1.146, .0650, .5040), (1.168, .0665, .5190), (1.199, .0880, .4900), (1.240, .1000, .4590)], [(1.128, .0740, .4880), (1.158, .0840, .4980), (1.190, .0925, .4840), (1.222, .0995, .4685), (1.252, .1035, .4430)],
         [(1.118, .0720, .4600), (1.155, .0820, .4690), (1.190, .0925, .4590), (1.220, .1000, .4440), (1.255, .1050, .4300)], [(1.108, .0640, .4370), (1.152, .0770, .4405), (1.1895, .0890, .4346), (1.2155, .0985, .4207), (1.2400, .1035, .4090)]]
    P("fosco", *dois(inflar(*dobra(G, 13, 25, qu=(1,)), -.003)))
    cf = lambda x, z, r, n=18: [(x + r * math.cos(q), z + r * math.sin(q)) for q in np.linspace(0, 2 * math.pi, n, endpoint=False)]
    P("fosco", *dois(painel(cf(1.2452, .4227, .0150, 28), sup(lambda x, z: .1050, "y"), 0, .005, .0015, .006, [cf(1.2452, .4227, .0052)], tampa=True)))
    ye = lambda x, z: .0665 + .30 * max(0, x - 1.172); o = [(1.160, .5150), (1.176, .5040), (1.194, .4990), (1.2085, .5050), (1.2125, .5165), (1.2060, .5270), (1.1920, .5310), (1.1780, .5320)]
    P("fosco", *dois(painel(arredonda(o, .003), sup(ye, "y"), 0, .004, .0015, .006, [cf(1.1985, .5155, .0050)], tampa=True)))
    P("prata", *dois(tubo([(1.2452, .100, .4227), (1.2452, .1110, .4227)], .0085, 12)))


# ---------- pneus ----------
def banda(cx, raio, larg):
    """Pontos do pneu: t de −1 a 1 atravessa a banda e desce a lateral até a borda do aro da P86 (raio 232 mm); a = ângulo."""
    def f(t, a, h=0.0):
        y = larg / 2 * math.sin(t * math.pi / 2 * 1.16) / math.sin(math.pi / 2) if abs(t) < .86 else larg / 2 * math.copysign(1 - (abs(t) - .86) / .14 * .22, t)
        r = raio - (raio - .2312) * abs(t) ** 3.1 + h; return (cx + r * math.cos(a), y, raio + r * math.sin(a))
    return f


def pneu(P, cx, raio, larg, pares):
    f = banda(cx, raio, larg); n, m = 176, 29; ts = np.linspace(-1, 1, m)
    P("pneu", (np.array([f(t, 2 * math.pi * k / n) for k in range(n) for t in ts]), [[k * m + i, k * m + i + 1, ((k + 1) % n) * m + i + 1, ((k + 1) % n) * m + i] for k in range(n) for i in range(m - 1)]))
    # sulcos: um corte longo que sai do meio e um curto no ombro, em espinha de peixe, com pontas finas
    V, F = [], []; sent = -1 if cx else 1
    for k in range(pares):
        a0 = 2 * math.pi * k / pares
        for lado in (1, -1):
            for t0, t1, avanco, larg_, fase in ((.10, .56, .030, .0042, 0), (.50, .76, .016, .0034, .45)):
                b = len(V)
                for i in range(7):
                    u = i / 6; t = t0 + (t1 - t0) * u; a = a0 + (fase + (.5 if lado < 0 else 0)) * 2 * math.pi / pares + sent * avanco / raio * (u + .25 * u * (1 - u)); w = larg_ / raio / 2 * (math.sin(math.pi * min(1, .12 + .80 * u)) ** .5)
                    V += [f(lado * t, a - w, .00035), f(lado * t, a + w, .00035)]
                F += [[b + 2 * i, b + 2 * i + 1, b + 2 * i + 3, b + 2 * i + 2] for i in range(6)]
    P("sulco", (np.array(V), F))


# ---------- lanterna ----------
def face_rabeta(y, z):
    """Face de trás da rabeta: desce para a frente e curva para os lados, continuando a lateral (giro-06 e giro-09)."""
    g = lambda y, z: float(np.interp(z, [.790, .8065, .850, .886, .9235, .940], [-.034, -.058, -.1215, -.1665, -.2065, -.2220])) + 1.15 * y * y; e = .004
    n = R(-1, (g(y + e, z) - g(y - e, z)) / (2 * e), (g(y, z + e) - g(y, z - e)) / (2 * e)); return (g(y, z), y, z), n / np.linalg.norm(n)


def lanterna(P, SAIDA):
    """Item 7 da prancha 47: uma lente de cada lado, rente à face da rabeta, da ponta até o lado (giro-06, 08 e 09; anúncio JL401002)."""
    m = [(.012, .9285), (.0475, .9275), (.066, .899), (.083, .8515), (.052, .8515), (.041, .874), (.023, .8825), (.0175, .899)]
    for p in (m, espelha_poli(m)):
        P("brilho", painel(p, face_rabeta, .0012, .006, .0006, .008))
        q = R(*np.mean(p, 0)); d = [tuple(q + (R(*a) - q) * (1 - .0022 / max(.01, np.linalg.norm(R(*a) - q)))) for a in p]
        P("lanterna", painel(arredonda(d, .002), face_rabeta, .0032, .006, .0010, .0026, relevo=lambda a, b: .0004 * np.sin(b * 2 * math.pi / .0085)))
