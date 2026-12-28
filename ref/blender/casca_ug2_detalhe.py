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

from casca_ug2_pecas import (R, bvh, catmull, chanfra, de_lado, decalque, dentro_de, espelha_linha, espelha_poli, espelho, grade, loft,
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
    caixa = simet([(0, .912), (.020, .916), (.100, .953), (.111, .949), (.1125, .902), (.109, .880), (.098, .861), (.088, .849), (.0885, .836), (.073, .800), (.041, .757), (.028, .761), (.018, .768), (0, .768)])
    lente = simet([(0, .893), (.014, .895), (.024, .912), (.098, .946), (.1055, .942), (.1055, .910), (.047, .870), (.037, .858), (.036, .851), (.0455, .840), (.0455, .826), (.028, .776), (.020, .773), (0, .779)])
    luz = [(.1055, .898), (.1040, .884), (.093, .866), (.080, .852), (.0805, .838), (.066, .803), (.0365, .764), (.0275, .772), (.0515, .826), (.0535, .842), (.045, .853), (.048, .860), (.060, .870)]
    ar = lambda p, r: arredonda(p, r)
    # máscara (item 6): anel em volta do farol, com o vão recortado
    fora = simet([(0, .935), (.045, .962), (.112, .986), (.129, .975), (.131, .930), (.121, .884), (.104, .834), (.092, .800), (.068, .766), (.036, .737), (0, .735)])
    P("mascara", painel(ar(fora, .006), S, .0005, .012, .003, .009, [caixa]))
    q = reamostra(ar([(a * 1.022, .853 + (b - .853) * 1.022) for a, b in caixa], .005), .006); P("mascara", tubo([np.array(p) + n * .0006 for p, n in (S(*k) for k in q + q[:2])], .0034, 10))          # lábio em volta do farol
    # farol (item 9): carcaça preta funda, refletor, luz diurna e uma lente só por cima
    P("brilho", painel(caixa, S, -.0300, .001, .0005, .006)); P("brilho", painel(ar(caixa, .002), S, -.0045, .016, .0006, .006, [ar([(a * .975, .855 + (b - .855) * .972) for a, b in caixa], .003)]))
    canelura = lambda a, b: np.where(b > .866, .0022 * np.sin(a * 2 * math.pi / .0085), .0022 * np.sin(b * 2 * math.pi / .0095))
    P("refletor_farol", painel([(a * .97, .856 + (b - .856) * .96) for a, b in lente], S, -.0070, .012, .001, .0026, relevo=canelura))
    # uma lente só: o V de cima desce no trapézio, que é um degrau saliente da mesma peça
    unica = simet([(0, .893), (.014, .895), (.024, .912), (.098, .946), (.1055, .942), (.1055, .910), (.047, .869), (.0405, .859), (.0385, .848), (.0370, .826), (.0245, .7775), (.018, .7745), (0, .778)])
    P("lente", painel(ar(unica, .0025), S, .0012, .011, .0025, .0045, relevo=lambda a, b: .0030 * np.clip((.8555 - b) / .006, 0, 1), rampa=.003))
    P("brilho", painel(ar(simet([(0, .8500), (.0440, .8500), (.0425, .826), (.0290, .7725), (.020, .7690), (0, .7725)]), .003), S, .0020, .015, .001, .005, [simet([(0, .8470), (.0375, .8470), (.0362, .826), (.0238, .7785), (.018, .7755), (0, .779)])]))          # aro do trapézio
    for m in (luz, espelha_poli(luz)):
        P("led", painel(ar(m, .003), S, .0010, .014, .0035, .006))
    P("mascara", painel(ar(simet([(0, .888), (.015, .891), (.023, .906), (.030, .930), (.020, .942), (0, .944)]), .004), S, .0095, .012, .003, .006))          # bico da sobrancelha (na moto leva o emblema, que fica de fora)
    P("prata", painel([(.0095 * math.cos(a), .908 + .0095 * math.sin(a)) for a in np.radians(range(0, 360, 60))], S, .0112, .003, .0008, .004))
    # queixo: placa do meio e bochechas com fenda
    P("brilho", painel(ar(simet([(0, .769), (.018, .769), (.0275, .757), (.019, .738), (0, .7355)]), .003), S, .0045, .012, .003, .006))
    for s in (1, -1):
        m = [(.030, .758), (.043, .756), (.075, .797), (.0905, .836), (.0965, .832), (.091, .800), (.067, .766), (.036, .737), (.022, .739)]; g = [(.060, .770), (.066, .772), (.0815, .797), (.080, .804), (.072, .795)]
        P("mascara", painel(ar(m if s > 0 else espelha_poli(m), .003), S, .0060, .014, .003, .006, [ar(g if s > 0 else espelha_poli(g), .0015)])); P("sulco", painel(g if s > 0 else espelha_poli(g), S, -.004, .001, .0003))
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
    verm = [(1.158, .964), (1.182, .950), (1.200, .930), (1.216, .923), (1.235, .903), (1.254, .869), (1.236, .879), (1.206, .912)]; clara = [(1.254, .866), (1.272, .831), (1.259, .834), (1.214, .901), (1.236, .876)]
    P("faixa_mascara", *dois(decalque(verm, arv, de_lado(1), .0014, .007))); P("faixa2", *dois(decalque(clara, arv, de_lado(1), .0014, .007)))
    c = R(1.250, .104, .826); P("fosco", *dois(tubo([c + R(0, -.004, 0), c + R(0, .006, 0), c + R(0, .009, 0)], [.021, .021, .017], 28)))                                                # base do pisca
    for x, y, z in ((1.242, .1005, .792), (1.119, .113, .907), (1.154, .108, .828)):          # parafusos do corpo (giro-05)
        P("grafite", *dois(tubo([R(x, y - .012, z), R(x, y + .0025, z), R(x, y + .0035, z)], [.0125, .0115, .0100], 24))); P("prata", *dois(tubo([R(x, y, z), R(x, y + .0055, z)], .0045, 6)))
    # corpo do farol atrás das asas: escuro, recuado, em degraus (visto na giro-04 e na giro-05)
    cp = [(1.104, .966), (1.128, .972), (1.160, .952), (1.186, .922), (1.212, .892), (1.236, .858), (1.252, .826), (1.268, .782), (1.276, .752), (1.250, .742), (1.226, .750), (1.204, .762), (1.150, .794), (1.122, .846), (1.106, .892), (1.100, .930)]
    yc = lambda x, z: .108 - .16 * max(0, .82 - z) - .10 * max(0, x - 1.20) + .010 * max(0, min(1, (z - .84) / .10)); T = sup(yc, "y")
    dg = lambda a, b: -.006 * np.clip((.92 - b - (a - 1.12) * 1.15) / .012, 0, 1)
    P("fosco", *dois(painel(arredonda(cp, .006), T, 0, .030, .003, .007, relevo=dg, rampa=.016)))
    for l in ([(1.140, .925), (1.178, .872), (1.206, .846)], [(1.126, .880), (1.160, .856), (1.196, .806)], [(1.186, .800), (1.216, .790), (1.232, .772)]):
        P("fosco", *dois(tubo([R(x, yc(x, z) - .002, z) for x, z in l], .0032, 8)))          # nervuras
    # fundo atrás da junta entre o ombro e a asa
    P("mascara", *dois(inflar(*grade([[(1.232, .092, .972), (1.200, .121, .983), (1.160, .134, .986), (1.122, .134, .988)], [(1.222, .094, .945), (1.196, .120, .950), (1.158, .130, .956), (1.122, .130, .966)]], 25, 9), -.003)))


def cobertura(P, dois):
    """Ombros da cobertura do painel e o para-brisa fumê (itens 1 e 22)."""
    B = [(1.306, .018, .929), (1.270, .055, .951), (1.238, .090, .969), (1.206, .122, .980), (1.165, .137, .984), (1.120, .137, .989)]
    C = [(1.308, .018, .938), (1.268, .058, .964), (1.234, .094, .986), (1.202, .125, .997), (1.162, .139, 1.000), (1.118, .136, 1.004)]
    D = [(1.296, .030, .952), (1.254, .060, .990), (1.218, .092, 1.011), (1.186, .110, 1.024), (1.154, .114, 1.031), (1.114, .118, 1.017)]
    E_ = [(1.286, .026, .958), (1.246, .044, .998), (1.212, .056, 1.020), (1.184, .076, 1.033), (1.156, .088, 1.040), (1.112, .100, 1.020)]
    G = [B, [tuple((R(*a) + R(*b)) / 2 + R(.002, .001, 0)) for a, b in zip(B, C)], C, C, D, D, E_]; P("mascara", *dois(inflar(*grade(G, 37, 41), -.003)))
    # miolo escuro sob o para-brisa
    P("mascara", inflar(*grade([[(x - .004, y * k, z - .005 + .004 * (1 - k * k)) for k in (-1, -.5, 0, .5, 1)] for x, y, z in E_[:5]], 21, 17), -.003))
    v = [[(1.170, 0, 1.081), (1.168, .032, 1.078), (1.162, .062, 1.067), (1.152, .091, 1.046)], [(1.217, 0, 1.047), (1.213, .028, 1.044), (1.205, .052, 1.036), (1.192, .076, 1.025)],
         [(1.258, 0, 1.007), (1.255, .022, 1.005), (1.249, .040, .999), (1.240, .053, .992)], [(1.289, 0, .967), (1.287, .015, .966), (1.283, .028, .963), (1.276, .038, .958)], [(1.308, 0, .938), (1.3075, .007, .938), (1.306, .013, .939), (1.303, .019, .941)]]
    v = [[(x + .003, y, z + .002) for x, y, z in l] for l in v]
    P("fume", inflar(*grade([espelha_linha(l) for l in v], 41, 41), -.0035)); topo = catmull(espelha_linha(v[0]), 41); P("brilho", tubo(topo, .0022, 8))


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
    arv = bvh(SAIDA["pintura"]); q = np.array([tuple(arv.ray_cast(Vector((.862 + .056 * math.cos(g), .056 * math.sin(g), 1.4)), Vector((0, 0, -1)))[0]) for g in np.linspace(0, 2 * math.pi, 16, endpoint=False)])
    k = np.linalg.lstsq(np.c_[q[:, 0] - .862, np.ones(16)], q[:, 2], rcond=None)[0]; c = R(.862, 0, k[1] + .0018 + float(np.max(q[:, 2] - np.c_[q[:, 0] - .862, np.ones(16)] @ k))); d = R(-k[0], 0, 1); d /= np.linalg.norm(d)          # assenta no tanque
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
def tira(SAIDA, acab, fora):
    """Remove de um acabamento os triângulos cujo centro cai em fora(centros)."""
    for k, (V, F) in enumerate(SAIDA[acab]):
        if F:
            c = np.array([V[f].mean(0) for f in F]); m = fora(c); SAIDA[acab][k] = (V, [f for f, x in zip(F, m) if not x])


def remenda(SAIDA, poli, eixo, s=1, passo=.008, sobra=.0012, folga=.022, grau=3):
    """Pele lisa sobre um trecho defeituoso da pintura: lê a casca por raios, ajusta uma superfície pela parte de fora e emenda com ela na borda. eixo 'y': de lado; 'z': de cima."""
    arv = bvh(SAIDA["pintura"]); q = np.array(poli); xs = np.arange(q[:, 0].min() - .012, q[:, 0].max() + .012, .005); ws = np.arange(q[:, 1].min() - .012, q[:, 1].max() + .012, .005); C = np.full((len(xs), len(ws)), np.nan)
    for i, x in enumerate(xs):
        for j, w in enumerate(ws):
            h = arv.ray_cast(Vector((x, s * .6, w)), Vector((0, -s, 0)))[0] if eixo == "y" else arv.ray_cast(Vector((x, w, 1.4)), Vector((0, 0, -1)))[0]
            if h and (abs(h.y) > .05 if eixo == "y" else h.z > .80): C[i, j] = abs(h.y) if eixo == "y" else h.z
    X, W = np.meshgrid(xs, ws, indexing="ij"); d = np.where(dentro_de(X.ravel(), W.ravel(), list(poli)) > 0, borda_a(X.ravel(), W.ravel(), list(poli)), 0).reshape(X.shape); ok = ~np.isnan(C)
    if eixo == "z":                                                      # de cima: só tira rasgos (mediana 5 × 5), sem encher os vincos
        Q = np.pad(np.where(ok, C, np.nan), 2, mode="edge"); C = np.where(ok, np.nanmedian(np.stack([Q[2 + a:Q.shape[0] - 2 + a, 2 + b:Q.shape[1] - 2 + b] for a in range(-2, 3) for b in range(-2, 3)]), 0), C)
    u, v = (X - q[:, 0].mean()) / .15, (W - q[:, 1].mean()) / .15; B = np.stack([u ** a * v ** b for a in range(grau + 1) for b in range(grau + 1 - a)], -1); p = np.ones(ok.sum())
    for _ in range(25):                                                  # mínimos quadrados assimétricos: o que está para dentro quase não pesa
        k = np.linalg.lstsq(B[ok] * p[:, None], C[ok] * p, rcond=None)[0]; r = C[ok] - B[ok] @ k; p = np.where(r > 0, 1, .06)
    fit = B @ k; C = np.where(ok, C, fit); C = np.where(W < .895, np.maximum(C, fit - .0025), C) if eixo == "y" else C; m = np.clip(d / folga, 0, 1); m = m * m * (3 - 2 * m); Y = (C + m * (np.maximum(fit, C) - C) if eixo == "y" else C)
    for _ in range(16):                                                  # alisa, menos na borda
        Z = np.pad(Y, 1, mode="edge"); Z = (Z[:-2, 1:-1] + Z[2:, 1:-1] + Z[1:-1, :-2] + Z[1:-1, 2:] + 4 * Z[1:-1, 1:-1]) / 8; Y = Y + np.clip(d / .010, 0, 1) * (Z - Y)
    def g(x, w):
        i, j = np.clip((x - xs[0]) / .005, 0, len(xs) - 1.001), np.clip((w - ws[0]) / .005, 0, len(ws) - 1.001); a, b = int(i), int(j); e, f = i - a, j - b
        return float(Y[a, b] * (1 - e) * (1 - f) + Y[a + 1, b] * e * (1 - f) + Y[a, b + 1] * (1 - e) * f + Y[a + 1, b + 1] * e * f)
    if eixo == "y":
        S = lambda x, z: (lambda p, n: ((p[0], s * p[1], p[2]), R(n[0], s * n[1], n[2])))(*sup(g, "y")(x, z))
    else:
        def S(x, y, e=1e-3):
            n = R(-(g(x + e, y) - g(x - e, y)) / (2 * e), -(g(x, y + e) - g(x, y - e)) / (2 * e), 1); return ((x, y, g(x, y)), n / np.linalg.norm(n))
    return painel(arredonda(list(poli), .012), S, sobra, .018 if eixo == "y" else .004, .0012, passo)


def corpo(P, SAIDA):
    # tanque: o lado era côncavo na casca antiga e na UG2 é uma face só; o alto tinha rasgos
    lado_ = [(1.054, .799), (1.050, .822), (1.030, .872), (.996, .918), (.930, .940), (.840, .940), (.745, .930), (.665, .908), (.650, .890), (.662, .868), (.742, .850), (.862, .826), (.905, .806), (.985, .790)]
    novas = [remenda(SAIDA, lado_, "y", s) for s in (1, -1)]; P("pintura", *novas)
    P("pintura", remenda(SAIDA, [(.970, -.060), (.985, 0), (.970, .060), (.900, .092), (.840, .102), (.700, .102), (.600, .085), (.580, 0), (.600, -.085), (.700, -.102), (.840, -.102), (.900, -.092)], "z", sobra=.0010))
    aba = [(.808, .753), (.872, .722), (.909, .705), (.921, .696), (.938, .660), (.947, .6535), (1.082, .660), (1.104, .673), (1.167, .727), (1.164, .742), (1.150, .748), (1.075, .778), (.985, .790), (.915, .792), (.870, .772)]
    pint = bvh(SAIDA["pintura"]); sup_ = {}
    for s in (1, -1):
        q = [(x, z, abs(h.y)) for x in np.linspace(.84, 1.14, 19) for z in np.linspace(.67, .785, 12) if dentro_de(np.array([x]), np.array([z]), aba)[0] > .004 for h in [pint.ray_cast(Vector((x, s * .6, z)), Vector((0, -s, 0)))[0]] if h and abs(h.y) > .08]
        q = np.array(q); base = lambda x, z: np.stack([np.ones_like(x), x - 1, z - .72, (x - 1) ** 2, (x - 1) * (z - .72), (z - .72) ** 2], -1); m = np.ones(len(q), bool)
        for _ in range(4):
            k = np.linalg.lstsq(base(q[m, 0], q[m, 1]), q[m, 2], rcond=None)[0]; r = np.abs(base(q[:, 0], q[:, 1]) @ k - q[:, 2]); m = r < max(.004, np.percentile(r, 70))
        sup_[s] = (lambda k: lambda x, z: float(base(np.array(x), np.array(z)) @ k))(k)
    limpa = [(.79, .60), (1.20, .60), (1.20, .742), (1.145, .742), (1.072, .7715), (1.030, .7820), (.985, .7930), (.918, .802), (.880, .800), (.862, .775), (.79, .742)]
    tira(SAIDA, "pintura", lambda c: (np.abs(c[:, 1]) > .085) & (dentro_de(c[:, 0], c[:, 2], limpa) > 0))
    for s in (1, -1):
        dobra = lambda x: float(np.interp(x, [.90, 1.105], [.708, .6735]))          # vinco vivo: embaixo dele a aba vira para o chão (foto da moto cinza)
        g = (lambda q: lambda x, z: q(x, max(z, dobra(x))) + .004 - .62 * max(0, dobra(x) - z))(sup_[s]); S = lambda x, z: (lambda p, n: ((p[0], s * p[1], p[2]), R(n[0], s * n[1], n[2])))(*sup(g, "y")(x, z))
        P("pintura", painel(arredonda(aba, .0015), S, .0022, .030, .0012, .006, linhas=[[(.90, .708), (1.105, .6735)]]))
    tira(SAIDA, "fosco", lambda c: (c[:, 0] > 1.09) & (c[:, 0] < 1.20) & (np.abs(c[:, 1]) > .10) & (c[:, 2] > .63) & (c[:, 2] < .80))
    todos = bvh(SAIDA["pintura"] + SAIDA["fosco"] + SAIDA["grafite"])
    for s in (1, -1):                                                    # entrada de ar em cunha, com o vinco que sai dela para a frente
        P("tela", inflar(*decalque([(.838, .916), (.874, .901), (.908, .879), (.934, .846), (.948, .816), (.910, .824), (.877, .838)], todos, de_lado(s), .0022), -.001))
        g = sup_[s]; S = lambda x, z: (lambda p, n: ((p[0], s * p[1], p[2]), R(n[0], s * n[1], n[2])))(*sup(g, "y")(x, z))
        P("fosco", painel(arredonda([(.850, .800), (.876, .832), (.912, .820), (.952, .811), (1.074, .776), (1.066, .766), (.985, .778), (.915, .784), (.872, .762)], .004), S, .0100, .034, .003, .007))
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
def paralama(P, dois, L, RD):
    ang = lambda g, r, y: (L + r * math.cos(math.radians(g)), y, RD + r * math.sin(math.radians(g)))
    # corpo: frente larga e reta, como nas fotos de frente e do anúncio 52JL2584; ressalto no meio, atrás
    sec = [(58.5, .3225, .083, .013, 0), (60, .3245, .087, .018, 0), (64, .3275, .091, .026, 0), (74, .3295, .094, .036, 0), (88, .3315, .097, .042, 0), (101, .3320, .098, .046, .001), (116, .3300, .096, .050, .006), (136, .3280, .090, .052, .007), (156, .3285, .082, .049, .004), (172, .3300, .075, .044, 0), (184, .331, .069, .038, 0), (192, .331, .060, .028, 0)]
    # seção em trapézio: alto quase plano, quina suave e abas que abrem para os lados (giro-01)
    G = [espelha_linha([ang(g, r + e, 0), ang(g, r + e * .6, .010), ang(g, r - .01 * h - .0006, w * .38), ang(g, r - .06 * h, w * .60), ang(g, r - .34 * h, w * .78), ang(g, r - h, w)]) for g, r, w, h, e in sec]
    P("fosco", inflar(*grade(G, 81, 41), -.003))
    # saia de baixo, da aba do garfo até perto da ponta, com o filete claro
    s = [[(1.262, .076, .588), (1.300, .0765, .592), (1.360, .0755, .589), (1.420, .0735, .578), (1.466, .070, .565)], [(1.258, .090, .578), (1.300, .092, .581), (1.360, .088, .576), (1.415, .080, .566), (1.446, .073, .557)], [(1.268, .104, .560), (1.305, .108, .562), (1.350, .101, .558), (1.385, .087, .550), (1.408, .074, .546)]]
    aba = s + [[(1.276, .113, .535), (1.310, .118, .536), (1.350, .113, .534), (1.366, .104, .532), (1.374, .092, .530)], [(1.284, .117, .500), (1.316, .124, .500), (1.346, .122, .500), (1.362, .114, .502), (1.366, .104, .504)], [(1.303, .117, .445), (1.328, .124, .443), (1.350, .122, .443), (1.362, .115, .445), (1.366, .106, .446)], [(1.322, .115, .398), (1.339, .121, .394), (1.353, .120, .394), (1.361, .114, .395), (1.364, .107, .396)], [(1.338, .112, .356), (1.343, .115, .350), (1.347, .115, .350), (1.350, .113, .352), (1.353, .110, .354)]]
    V, F = grade(aba, 57, 29); P("fosco", *dois(inflar(V, F, -.004))); P("prata", *dois(tubo([(1.340, .117, .432), (1.340, .1245, .432)], .0065, 6)))
    P("faixa2", *dois(decalque([(1.316, .584), (1.436, .565), (1.392, .5525), (1.372, .5535)], BVHTree.FromPolygons([Vector(v) for v in V], F), de_lado(1), .0016, .007)))
    G = [[(1.150, .070, .500), (1.205, .092, .492), (1.255, .108, .468)], [(1.128, .072, .462), (1.200, .094, .455), (1.262, .108, .436)], [(1.120, .072, .430), (1.170, .090, .430), (1.225, .100, .424)]]
    P("fosco", *dois(inflar(*grade(G, 15, 17), -.004)), *dois(tubo([(1.245, .100, .437), (1.245, .114, .437)], .0085, 12)))


# ---------- pneus ----------
def banda(cx, raio, larg):
    """Pontos do pneu: t de −1 a 1 atravessa a banda e desce a lateral; a = ângulo."""
    def f(t, a, h=0.0):
        y = larg / 2 * math.sin(t * math.pi / 2 * 1.16) / math.sin(math.pi / 2) if abs(t) < .86 else larg / 2 * math.copysign(1 - (abs(t) - .86) / .14 * .22, t)
        r = raio - (raio - .2185) * abs(t) ** 3.1 + h; return (cx + r * math.cos(a), y, raio + r * math.sin(a))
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
def lanterna(P, SAIDA):
    """Item 7 da prancha 47: uma lente de cada lado, rente à rabeta, sem vãos."""
    f = lambda y, z: float(np.interp(z, [.820, .844, .868, .880, .892, .904], [-.010, -.048, -.087, -.107, -.128, -.169])); n = R(-.86, 0, .51); S = lambda y, z: ((f(y, z), y, z), n)
    def sobra(c):                                                        # lascas da casca antiga que furavam a lente
        fora = np.array([np.dot(q - R(f(q[1], q[2]), q[1], q[2]), n) for q in c]); return (np.abs(c[:, 1]) < .108) & (c[:, 2] > .818) & (c[:, 2] < .8915) & (c[:, 0] < .02) & (fora > .0008)
    tira(SAIDA, "pintura", sobra)
    # beirada pintada entre as lanternas e o banco: na casca antiga havia duas frestas ali (foto giro-08)
    zz = [.884, .896, .908, .920]; xc = lambda z: np.interp(z, zz, [-.110, -.135, -.176, -.192]); xl = lambda z: np.interp(z, zz, [-.097, -.107, -.116, -.124])
    X = lambda y, z: (float(np.interp(abs(y), [.018, .100], [xc(z), xl(z)])), y, z)
    beira = [(.016, .8935), (.052, .8935), (.070, .886), (.100, .890), (.100, .920), (.016, .920)]
    for p in (beira, espelha_poli(beira)):
        P("pintura", painel(arredonda(p, .002), lambda y, z: (X(y, z), n), .001, .008, .001, .008))
    m = [(.0125, .8925), (.062, .8925), (.082, .866), (.101, .823), (.064, .823), (.046, .845), (.024, .853), (.017, .872)]
    for p in (m, espelha_poli(m)):
        P("brilho", painel(arredonda([(a + (.0022 if a > 0 else -.0022) * (1 if abs(a) > .04 else -1), b + (.002 if b > .858 else -.002)) for a, b in p], .003), S, .0022, .010, .001, .008))
        P("lanterna", painel(arredonda(p, .003), S, .0095, .012, .0020, .0035, relevo=lambda a, b: .0014 * np.sin(b * 2 * math.pi / .011)))
