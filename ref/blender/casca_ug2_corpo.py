"""P71 e P72 · Corpo da casca UG2 refeito como peças novas: capa e abas do tanque, bancos, rabeta e grade do radiador.

Cotas em metros, no referencial da moto, lidas com régua nas dez fotos de modelagem do giro da Bajaj (câmera conhecida); a forma de cada peça foi conferida
em fotos de peça solta (ChapaMotoParts e Mercado Livre, fichas u54.1b, u54.2b, u54.3b, p25.1, p25.7, u54.6b, u54.6c e p15.1). Nível A: nada medido.
Cada peça é uma superfície por seções: linhas de pontos de controle, em que o ponto marcado em `dobra` vira quina.
"""
import math

import numpy as np
from mathutils import Vector

from casca_ug2_pecas import R, bvh, decalque, dentro_de, dobra, espelha_linha, grade, loft, tubo
from casca_ug2_detalhe import arredonda, face_rabeta, inflar, painel
from casca_ug2_mecanica import lado


# ---------- capa do tanque: centro, meio, ombro, vinco do ombro, meio do lado, vinco baixo, borda ----------
CAPA = [
    [(.556, 0, .926), (.557, .040, .926), (.562, .068, .922), (.574, .092, .912), (.568, .100, .890), (.558, .106, .872), (.548, .106, .858)],
    [(.584, 0, .957), (.585, .040, .956), (.590, .075, .950), (.603, .106, .936), (.598, .112, .905), (.590, .116, .872), (.580, .114, .853)],
    [(.640, 0, .980), (.640, .046, .978), (.643, .090, .968), (.650, .131, .941), (.650, .131, .912), (.650, .138, .882), (.645, .134, .829)],
    [(.700, 0, .990), (.700, .050, .987), (.700, .102, .974), (.700, .153, .935), (.706, .150, .915), (.712, .157, .896), (.700, .152, .842)],
    [(.760, 0, .994), (.760, .052, .990), (.760, .110, .973), (.765, .173, .924), (.765, .167, .905), (.765, .171, .883), (.757, .163, .853)],
    [(.820, 0, .992), (.820, .054, .988), (.820, .114, .969), (.820, .189, .913), (.820, .182, .893), (.820, .180, .868), (.820, .173, .841)],
    [(.870, 0, .981), (.870, .054, .977), (.870, .114, .958), (.865, .194, .898), (.868, .188, .878), (.872, .186, .855), (.878, .180, .827)],
    [(.918, 0, .959), (.918, .054, .956), (.914, .110, .941), (.912, .180, .880), (.912, .176, .860), (.912, .174, .842), (.912, .166, .820)],
    [(.950, 0, .938), (.950, .050, .935), (.948, .096, .924), (.946, .150, .880), (.946, .150, .858), (.946, .150, .840), (.946, .142, .815)],
]
# ---------- chifre da aba: borda de cima (silhueta), crista larga e borda de baixo (tela e fenda) ----------
CHIFRE = [
    [(.878, .092, .972), (.846, .199, .911), (.850, .191, .904)],
    [(.915, .110, .953), (.885, .208, .899), (.886, .198, .889)],
    [(.955, .126, .924), (.930, .213, .876), (.925, .197, .861)],
    [(.985, .136, .899), (.962, .213, .855), (.947, .193, .834)],
    [(1.020, .143, .868), (.992, .211, .831), (.959, .189, .812)],
    [(1.055, .147, .837), (1.022, .207, .808), (1.000, .190, .797)],
    [(1.090, .149, .803), (1.052, .203, .789), (1.040, .192, .783)],
    [(1.116, .150, .775), (1.082, .199, .773), (1.074, .194, .766)],
    [(1.146, .150, .745), (1.118, .188, .755), (1.114, .188, .746)],
    [(1.1600, .1535, .7290), (1.158, .1575, .7280), (1.156, .1575, .7200)],
]
ABA = [(.808, .753), (.872, .776), (.915, .794), (.985, .789), (1.035, .7795), (1.085, .766), (1.120, .752), (1.142, .7405), (1.1545, .7320), (1.1640, .7225), (1.1685, .7135), (1.1675, .7050), (1.160, .6965), (1.1405, .6830), (1.119, .6705), (1.100, .6615), (1.080, .6565), (.949, .6515), (.938, .660), (.921, .696), (.909, .705), (.872, .722)]
VINCO = [(.905, .708), (1.120, .6860)]


def aba_y(x, z):
    """Lado da aba, com a média de pontos vizinhos no bico: sem ela a normal pula de um trecho para o outro e a borda sai serrilhada."""
    return sum(aba_crua(x + a, z + b) for a in (-.007, 0, .007) for b in (-.006, 0, .006)) / 9 if x > 1.06 else aba_crua(x, z)


def aba_crua(x, z):
    u = min(1, max(0, (z - .700) / .062)); bojo = .0065 * math.sin(math.pi * u) * float(np.interp(x, [.84, .93, 1.06, 1.14], [0, 1, 1, 0]))          # barriga entre o vinco e a fenda
    x += 1.170 - float(np.interp(z, [.655, .684, .712], [1.092, 1.141, 1.170])) if z < .712 else 0          # a borda da frente vira para dentro em toda a altura
    y = float(np.interp(x, [.80, .87, .94, 1.01, 1.07, 1.11, 1.14, 1.16, 1.175], [.162, .176, .189, .1975, .196, .187, .173, .159, .144]))
    d = float(np.interp(x, [a for a, _ in VINCO], [b for _, b in VINCO]))
    return y + bojo - .10 * max(0, z - .752) - .05 * max(0, .752 - z) - .30 * max(0, d - z)          # embaixo do vinco a aba vira para dentro


def chifre():
    """Lâmina de cima da aba. Atrás há uma fenda entre as duas; da metade para a frente elas são uma pele só, que dobra no nariz sem vinco."""
    G = []; alto = lambda x: float(np.interp(x, [p[0] for p in ABA[3:10]], [p[1] for p in ABA[3:10]]))
    for a, d, e in CHIFRE:
        a, d, e = R(*a), R(*d), R(*e); k = min(1, max(0, (d[0] - .985) / .060))          # 0: solta; 1: encostada na aba
        if k:
            z = alto(d[0]) + .001; d = d * (1 - k) + R(d[0], aba_y(d[0], z) + .0012, z) * k; e = e * (1 - k) + (d + R(-.002, -.007, -.012)) * k
        n = R(.10, .62, .78); w = np.linalg.norm(d - a)
        dentro = a + R(-.016, -.020, -.022) * float(np.interp(a[0], [1.09, 1.16], [1, .08])); G.append([dentro, a, a + (d - a) * .33 + n * w * (.10 + .05 * k), a + (d - a) * .70 + n * w * (.115 + .125 * k), d, e, e + R(-.002, -.022 + .015 * k, -.002)])
    return dobra(G, 73, 61, qv=(1, 5))


def tanque(P, dois, SAIDA):
    n0 = len(SAIDA.get("pintura", []))
    P("pintura", inflar(*dobra([espelha_linha(l + [tuple(R(*l[-1]) - R(0, .016, .003))]) for l in CAPA], 65, 127, qv=(1, 2, 4, 10, 12, 13)), -.003))
    # traseira do tanque: fecho pintado e, por cima, a almofada preta em U com as duas pontas que abraçam o canto (giro-09)
    P("pintura", inflar(*grade([espelha_linha(l) for l in ([(.5595, 0, .931), (.561, .068, .924), (.574, .092, .913)], [(.549, 0, .895), (.551, .070, .893), (.566, .099, .888)], [(.537, 0, .855), (.539, .075, .856), (.548, .105, .858)])], 13, 25), -.002))
    # a almofada segue a superfície pintada em volta do canto: ângulo em torno de um eixo vertical × altura (giro-05 e anúncio 56JL222V)
    arv = bvh(SAIDA["pintura"][n0:]); raio = .14
    A, Z = np.radians(np.arange(-64, 65, 2.0)), np.arange(.845, .9601, .005); D = np.full((len(A), len(Z)), np.nan)
    for i, a in enumerate(A):
        d = R(-math.cos(a), math.sin(a), 0)
        for j, z in enumerate(Z):
            h = arv.ray_cast(Vector(R(.70, 0, z) + d * .4), Vector(-d))[0]; D[i, j] = np.linalg.norm(R(*h) - R(.70, 0, z)) if h else np.nan
    D = np.where(np.isnan(D), np.nanmedian(D), D)
    for _ in range(6):          # alisa a emenda da capa com a traseira
        E = np.pad(D, 1, mode="edge"); D = (E[1:-1, 1:-1] * 2 + E[:-2, 1:-1] + E[2:, 1:-1] + E[1:-1, :-2] + E[1:-1, 2:]) / 6
    def toca(a, z):
        i, j = np.interp(a, A, range(len(A))), np.interp(z, Z, range(len(Z))); i0, j0 = min(int(i), len(A) - 2), min(int(j), len(Z) - 2); u, v = i - i0, j - j0
        r = (1 - u) * ((1 - v) * D[i0, j0] + v * D[i0, j0 + 1]) + u * ((1 - v) * D[i0 + 1, j0] + v * D[i0 + 1, j0 + 1]); return R(.70 - r * math.cos(a), r * math.sin(a), z)
    def concha(s, z, e=.05):
        a = s / raio; q = np.cross(toca(a + e, z) - toca(a - e, z), toca(a, z + .006) - toca(a, z - .006)); q /= np.linalg.norm(q); p = toca(a, z); return p, q if q @ (p - R(.70, 0, z)) > 0 else -q
    G = lambda l: [(math.radians(a) * raio, z) for a, z in l]; al = G([(0, .919), (15, .918), (25, .931), (37, .9445), (48, .9455), (46.5, .936), (38, .889), (33, .879), (20, .866), (0, .865)]); vao = G([(29, .925), (42, .9365), (33.5, .894), (30, .891)])
    P("fosco", painel(arredonda(al + [(-a, b) for a, b in al[-2:0:-1]], .003), concha, .0055, .009, .0026, .006, [vao, [(-a, b) for a, b in vao[::-1]]]))
    V, F = chifre(); P("pintura", *dois((V, F)))
    for s in (1, -1):
        P("pintura", painel(arredonda(ABA, .004), lado(aba_y, s), .0010, .006, .0026, .006, linhas=[VINCO]))
        P("fosco", painel([(1.0 + (x - 1.0) * .955, .725 + (z - .725) * .92) for x, z in ABA], lado(lambda x, z: aba_y(x, z) - .0075, s), 0, .002, .0005, .010, tampa=True))          # avesso escuro
        # chapa preta sob a borda da capa e fundo sob o banco: fecham os vãos que se viam contra a luz
        yb = lambda x, z: float(np.interp(x, [.58, .645, .757, .878], [.104, .124, .151, .168])) - .022 * min(1, max(0, (z - float(np.interp(x, [.58, .645, .70, .757, .82, .878], [.853, .829, .842, .853, .841, .827])) + .013) / .011)); P("fosco", painel([(.614, .818), (.642, .846), (.757, .868), (.880, .842), (.930, .800), (.880, .750), (.800, .745), (.700, .735), (.650, .760)], lado(yb, s), 0, .010, .002, .010, tampa=True))
        P("fosco", painel([(.296, .694), (.302, .754), (.600, .775), (.665, .800), (.700, .735), (.660, .690)], lado(lambda x, z: .122, s), 0, .010, .002, .012, tampa=True))
        # fundo preto entre a aba e o chifre: tela da entrada de ar em cima e fenda que sai dela para a frente
        fundo = [(.800, .752), (.880, .830), (.846, .912), (.886, .902), (.930, .868), (.965, .815), (1.080, .776), (1.074, .758), (.960, .775), (.880, .760)]
        P("fosco", painel(fundo, lado(lambda x, z: min(aba_y(x, .75) - .012, .1835), s), 0, .020, .002, .009, tampa=True))
        rede = [(.848, .902), (.886, .888), (.922, .860), (.944, .834), (.956, .812), (.925, .812), (.890, .822), (.872, .848)]; T = lado(lambda x, z: .1910, s)
        P("tela", painel(rede, T, 0, .004, .0006, .008)); V, F = [], []
        for x in np.arange(.85, .96, .0062):
            for j, z in enumerate(np.arange(.812, .902, .0054)):
                a = x + (.0031 if j % 2 else 0)
                if dentro_de(np.array([a]), np.array([z]), rede)[0] > .003:
                    k = len(V); V += [(a + .0023 * math.sin(q), s * .1916, z + .0023 * math.cos(q)) for q in np.radians(range(0, 360, 60))]; F.append(list(range(k, k + 6)))
        P("sulco", (np.array(V), F))


# ---------- bancos ----------
PILOTO = [
    [(.196, 0, .866), (.196, .055, .866), (.196, .104, .862), (.200, .120, .855), (.204, .124, .842)],
    [(.250, 0, .855), (.250, .058, .857), (.250, .112, .848), (.255, .131, .822), (.264, .132, .790)],
    [(.300, 0, .842), (.300, .060, .845), (.300, .116, .832), (.303, .137, .800), (.316, .134, .746)],
    [(.360, 0, .832), (.360, .058, .834), (.360, .110, .818), (.360, .138, .782), (.360, .133, .738)],
    [(.430, 0, .829), (.430, .050, .830), (.430, .096, .815), (.430, .136, .775), (.430, .133, .736)],
    [(.500, 0, .845), (.497, .044, .845), (.495, .086, .828), (.495, .132, .776), (.495, .132, .738)],
    [(.537, 0, .871), (.537, .041, .869), (.545, .083, .848), (.550, .129, .785), (.550, .131, .744)],
    [(.566, 0, .882), (.566, .044, .878), (.582, .096, .848), (.594, .128, .796), (.595, .130, .752)],
    [(.590, 0, .880), (.592, .050, .874), (.632, .114, .826), (.642, .127, .805), (.643, .129, .778)],
]
GARUPA = [   # vista de cima, alarga até um terço da frente e afina no nariz (anúncio JL191004)
    [(-.078, 0, .949), (-.078, .034, .949), (-.074, .058, .943), (-.071, .066, .929), (-.069, .076, .910)],
    [(-.040, 0, .945), (-.040, .046, .948), (-.040, .080, .941), (-.040, .090, .924), (-.040, .101, .902)],
    [(.040, 0, .937), (.040, .054, .942), (.040, .098, .934), (.040, .112, .912), (.040, .119, .888)],
    [(.110, 0, .934), (.110, .060, .939), (.110, .108, .930), (.110, .126, .904), (.110, .126, .878)],
    [(.146, 0, .9325), (.148, .056, .9375), (.146, .100, .926), (.147, .121, .895), (.149, .122, .862)],
    [(.174, 0, .9255), (.178, .047, .931), (.172, .080, .917), (.170, .104, .882), (.172, .108, .850)],
    [(.197, 0, .8945), (.203, .040, .899), (.193, .066, .888), (.188, .086, .866), (.190, .090, .849)],
    [(.2165, 0, .8615), (.220, .036, .862), (.208, .058, .860), (.202, .072, .858), (.202, .074, .856)],
]
TIRA = [(-.046, .052), (-.041, .063), (.060, .0935), (.112, .1030), (.133, .0990), (.139, .062), (.127, .066), (.119, .082), (.098, .0875), (.060, .0790)]          # tira lisa de cada lado, com o pé virado para dentro na frente
TIRA_PILOTO = [(.268, .082), (.262, .098), (.300, .112), (.345, .108), (.390, .092), (.420, .070), (.408, .068), (.372, .083), (.330, .092), (.300, .092)]


def bancos(P):
    for G in (PILOTO, GARUPA):
        L = [list(l) + [tuple(R(*l[-1]) + R(0, -.006, -.004)), tuple(R(*l[-1]) + R(0, -.018, -.003))] for l in G]          # a borda de baixo enrola para dentro
        P("banco", dobra([espelha_linha(l) for l in L], 65, 73, qv=(2, 4, 8, 10) if G is PILOTO else (2, 10)))
    # o tecido imita uma trama, posta no material do site (moto-cores.ts); nas tiras ele é liso, no mesmo nível da espuma: não há relevo nem risco
    for G, tiras in ((GARUPA, TIRA), (PILOTO, TIRA_PILOTO)):
        arv = bvh([dobra([espelha_linha(l) for l in G], 65, 73)]); k = arredonda(tiras, .004)
        for s in (1, -1):
            P("banco_liso", decalque([(a, s * b) for a, b in k][::s], arv, lambda a, b: ((a, b, 1.1), (0, 0, -1)), .0004, .010))


# ---------- rabeta: borda de cima, lombo, crista, barriga e borda interna (lanterna e suporte da placa) ----------
RABETA = [
    [(-.201, .030, .9365), (-.204, .043, .9345), (-.2075, .052, .930), (-.2085, .0525, .9290), (-.2073, .0505, .9275)],
    [(-.146, .074, .937), (-.148, .085, .932), (-.151, .0915, .919), (-.155, .088, .901), (-.160, .078, .886)],
    [(-.080, .099, .922), (-.083, .112, .912), (-.088, .1185, .890), (-.098, .111, .866), (-.112, .0925, .850)],
    [(-.020, .112, .906), (-.016, .130, .892), (-.012, .143, .858), (-.028, .133, .829), (-.050, .108, .8065)],
    [(.050, .120, .895), (.055, .143, .877), (.060, .160, .832), (.050, .146, .804), (.030, .114, .7815)],
    [(.120, .124, .884), (.125, .151, .861), (.126, .171, .806), (.125, .157, .776), (.110, .118, .754)],
    [(.165, .122, .868), (.180, .153, .837), (.186, .178, .782), (.180, .166, .749), (.160, .124, .728)],
    [(.205, .124, .840), (.225, .155, .807), (.236, .179, .764), (.226, .170, .738), (.200, .130, .723)],
    [(.262, .131, .791), (.272, .155, .772), (.281, .171, .750), (.275, .165, .735), (.255, .140, .727)],
    [(.319, .136, .741), (.323, .146, .739), (.326, .151, .736), (.323, .148, .733), (.315, .142, .731)],
]
SOB = [[(-.049, .107, .8065), (-.092, .058, .800)], [(.029, .114, .781), (.002, .063, .754)], [(.108, .118, .753), (.090, .074, .728)], [(.160, .124, .727), (.150, .090, .712)]]


def rabeta(P, dois):
    P("pintura", *dois(inflar(*dobra(RABETA, 73, 45, qv=(2,)), -.003)))
    P("pintura", *dois(inflar(*grade([[a, tuple((R(*a) + R(*b)) / 2), b] for a, b in SOB], 33, 13), -.003)))          # barriga clara que desce da lanterna
    alto = [[(l[0][0], 0, l[0][2] + .002), (l[0][0], l[0][1] * .5, l[0][2] + .0015), l[0]] for l in RABETA[:4]]; P("pintura", inflar(*grade([espelha_linha(l) for l in alto], 25, 25), -.003))          # tampo atrás do banco
    P("fosco", inflar(*grade([[(b[0], b[1] * k, b[2] + .012) for k in (-1, 0, 1)] for _, b in SOB], 17, 9), -.003))          # fundo escuro no meio

    # face de trás: sobe até a ponta, sem beiço; as lentes ficam rentes a ela (giro-06, 08 e 09)
    base = [(.0505, .9275), (.078, .886), (.0925, .850), (.104, .818), (.060, .8365)]; P("pintura", painel(base + [(-a, b) for a, b in base[::-1]], face_rabeta, 0, .006, .0006, .007))

    P("pintura", inflar(*grade([espelha_linha(l) for l in ([(-.201, 0, .9385), (-.201, .030, .9365)], [(-.2070, 0, .9368), (-.204, .043, .9345)], [(-.2115, 0, .9335), (-.2075, .052, .930)], [(-.2110, 0, .9285), (-.2073, .0505, .9275)])], 13, 21), -.002))          # borda de trás
    for s in (1, -1):          # chapa preta que fecha o nascimento do braço da placa (triângulo escuro das giro-06 e 09)
        P("fosco", loft([[(x, s * y, z) for x, z in ((-.118, .842), (-.040, .804), (-.106, .803))] for y in (.0605, .0645)]))
    # alças do garupa (JL231405): lâmina curva que nasce ao lado do banco e abre para trás
    A = [((-.004, .131, .904), .010, .008), ((-.030, .134, .915), .026, .010), ((-.070, .128, .930), .030, .011), ((-.110, .111, .943), .023, .011), ((-.150, .088, .956), .016, .010), ((-.185, .064, .967), .010, .008), ((-.204, .050, .974), .004, .004)]
    P("fosco", *dois(dobra([[R(x, y - e, z + h * .45), R(x, y - e * .2, z + h * .5), R(x, y + e * .6, z + h * .25), R(x, y + e * .5, z - h * .35), R(x, y - e * .1, z - h * .5), R(x, y - e, z - h * .3), R(x, y - e, z + h * .45)] for (x, y, z), h, e in A], 49, 37, qv=(1, 2, 4, 5))))


# ---------- grade do radiador (JL601210): aletas em meia-lua, larguíssimas junto das paredes, chapa larga embaixo e travessas finas ----------
def grade_radiador(P, q):
    """q(a, y, h): ponto na altura a do radiador, largura y e distância h à frente dele. A frente fica atrás da capa em toda a altura."""
    W = .134; frente = lambda a: float(np.interp(a, [-.10, -.05, .04, .10], [.0085, .0185, .0315, .0220]))
    def aleta(a, meio, ponta, sobe=.004):
        """Chapa que nasce no radiador e desce para a frente: `meio` e `ponta` são a largura dela, vista de frente, no centro e junto da parede."""
        s = []
        for y in np.linspace(-W, W, 33):
            l = meio + (ponta - meio) * (abs(y) / W) ** 2.2; h = frente(a - l) - .010 * (1 - (y / W) ** 2); s.append([q(a, y, .002), q(a + sobe * .7, y, .003), q(a - l + .0030, y, h), q(a - l, y, h - .0012)])
        return loft(s)
    P("fosco", aleta(.092, .009, .016), aleta(.060, .009, .026), aleta(.016, .009, .028), aleta(-.030, .026, .036), aleta(-.076, .009, .012))
    trav = lambda y0, y1: loft([[q(a, y + d, h) for d, h in ((-.0014, .004), (.0014, .004), (.0014, g), (-.0014, g))] for a, y, g in ((.088, y0, frente(.088) - .012), (.0, (y0 + y1) / 2, frente(0) - .012), (-.084, y1, .006))])
    P("fosco", *[trav(s * .038, s * .066) for s in (1, -1)])
    for a, y in ((.088, 0), (-.082, .062), (-.082, -.062)):          # olhais dos três parafusos
        P("fosco", tubo([q(a, y, .002), q(a, y, frente(a) - .004)], .0085, 20)); P("prata", tubo([q(a, y, frente(a) - .005), q(a, y, frente(a) - .003)], .0055, 6))
    # paredes: abrem para fora e fecham o vão até a capa
    P("fosco", *[loft([[q(a, s * W, .0), q(a, s * (W + .004), .0), q(a, s * (W + .013), frente(a) - .014), q(a, s * (W + .009), frente(a) - .010)] for a in (.092, .04, -.02, -.06, -.088)]) for s in (1, -1)])


def tudo(P, dois, SAIDA):
    tanque(P, dois, SAIDA); bancos(P); rabeta(P, dois)
