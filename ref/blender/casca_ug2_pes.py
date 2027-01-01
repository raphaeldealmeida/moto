"""P91, lote 5 · Os pés, pelas pranchas 27 e 9 da UG2: suportes das pedaleiras do piloto (56JL5F4X à direita, 56JL3X4X à esquerda) e do garupa (direito e esquerdo),
pedaleiras do piloto e do garupa, pedal de câmbio com a haste e a alavanca, e o cilindro mestre do freio de trás visto por fora.

Cotas em metros, no referencial da moto, trianguladas nas fotos 04, 05, 06, 11, 12 e 14 do giro com as câmeras da P122 (medir_casca.py); altura e alcance das pedaleiras, nas fotos 01
e 08. A forma vem dos anúncios 00531640, 00531639, 00531632, 00531633, 00531636, 00531646, 00515305 (fotos 1 a 3) e 00515310. Inventário: docs/lotes/conferencia-p91.md.
Supostos: espessuras, fundo dos bolsos e rebaixos, face de dentro (sem as nervuras), o suporte traseiro esquerdo como espelho do direito e o cilindro mestre, simples. Nível A: nada medido.
Tudo é desenhado do lado esquerdo (y > 0); o que é da direita sai espelhado.
"""
import math

import bmesh
import numpy as np

from casca_ug2_detalhe import arredonda, painel
from casca_ug2_pecas import R, dentro_de, espelho, loft, revolucao, tubo

I = lambda v, a, b: float(np.interp(v, a, b))
U = lambda v: R(*v) / np.linalg.norm(v)


def certo(VF):
    """Normais para fora: as peças saem também espelhadas."""
    V, F = VF; bm = bmesh.new(); vs = [bm.verts.new(v) for v in V]
    for f in F:
        try:
            bm.faces.new([vs[i] for i in f])
        except ValueError:
            pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.verts.index_update(); r = np.array([v.co[:] for v in bm.verts]), [[v.index for v in f.verts] for f in bm.faces]; bm.free(); return r


def do_lado(P, s):
    return lambda ac, *ms: P(ac, *[espelho(certo(m)) if s < 0 else certo(m) for m in ms])


def face(y, e=5e-4):
    """Superfície y(x, z) com a normal de verdade e a parede de través."""
    return lambda x, z: ((x, y(x, z), z), R(0, 1, 0))


def olhal(P, x, z, y0, y1, r=.0118):
    """Olhal com rebaixo para a cabeça do parafuso, e o parafuso de sextavado interno (M8, item 6 da prancha 27) dentro dele."""
    P("fosco", revolucao([(.0040, y0), (r, y0), (r, y1 - .0012), (r - .0012, y1), (.0090, y1), (.0084, y1 - .0070), (.0040, y1 - .0070)], (x, 0, z), n=36))
    P("grafite", tubo([(x, y1 - .0075, z), (x, y1 - .0012, z), (x, y1 - .0006, z)], [.0068, .0068, .0060], 24)); P("sulco", tubo([(x, y1 - .0008, z), (x, y1 - .0003, z)], .0033, 6))


def barra(pts, n, w, t, ch=.003):
    """Barra chata pelos pontos: meia largura w e meia espessura t (uma por ponto), face virada para n."""
    pts = [R(*p) for p in pts]; n = U(n); out = []
    for i, p in enumerate(pts):
        d = U(pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]); b = U(np.cross(n, d)); m = np.cross(d, b); out.append([p + b * a * w[i] + m * c * t[i] for a, c in ((-1, -.6), (-.8, -1), (.8, -1), (1, -.6), (1, .6), (.8, 1), (-.8, 1), (-1, .6))])
    return loft(out, ch * .4, 1)


def orelha(c, eixo, para, r, alto, esp, furo=.0046):
    """Orelha de dobradiça: placa de topo redondo, normal ao eixo, com furo; `para` aponta do furo para a raiz, que fica a `alto`."""
    a = U(eixo); v = U(R(*para) - a * (R(*para) @ a)); u = np.cross(a, v); c = R(*c); circ = [(math.cos(t) * r, math.sin(t) * r) for t in np.linspace(math.pi, 2 * math.pi, 13)]
    return painel(circ + [(r * 1.12, alto), (-r * 1.12, alto)], lambda p, q: (c + u * p + v * q, a), esp / 2, esp - .0012, .0006, .006, [[(math.cos(t) * furo, math.sin(t) * furo) for t in np.linspace(0, 2 * math.pi, 16, endpoint=False)]], tampa=True)


# ---------- suportes do piloto ----------
SUP, INF = (.4992, .4485), (.5452, .3600)                                # os dois olhais, média dos dois lados
CALCANHAR = [(.3585, .4175), (.3650, .4250), (.4120, .4262), (.4560, .4045), (.4690, .3710), (.4630, .3530), (.4200, .3545), (.3960, .3680), (.3580, .3990)]
JANELA = [(.4030, .4005), (.4140, .4025), (.4385, .3725), (.4320, .3695), (.4215, .3735)]
RAMPA = [(.3900, .3960), (.4040, .4085), (.4230, .4085), (.4480, .3740), (.4370, .3625), (.4150, .3640)]          # rebaixo em volta da janela, mais fundo junto dela
CORPO = {"d": [(.4872, .4520), (.4862, .4200), (.4830, .3950), (.4740, .3760), (.4560, .3640), (.4420, .3500), (.4340, .3330), (.4230, .3230), (.4060, .3140), (.4060, .2970), (.4180, .2880), (.4500, .2890), (.4800, .2995), (.5300, .3390), (.5570, .3540), (.5580, .3650), (.5120, .4560), (.5010, .4610), (.4900, .4580)],
         "e": [(.4872, .4520), (.4850, .4200), (.4760, .4020), (.4640, .3820), (.4480, .3620), (.4330, .3500), (.4270, .3370), (.4400, .3010), (.4640, .2990), (.4800, .3110), (.4950, .3130), (.5240, .3180), (.5570, .3500), (.5580, .3650), (.5120, .4560), (.5010, .4610), (.4900, .4580)]}
BOLSO = {"d": [(.4990, .4240), (.5040, .4190), (.5275, .3700), (.5240, .3590), (.5010, .3530), (.4960, .3620)], "e": [(.4985, .4280), (.5040, .4200), (.5270, .3730), (.5220, .3640), (.4860, .3760), (.4830, .3880)]}
NERVURAS = {"d": [[SUP, INF], [SUP, (.4905, .4050), (.4800, .3600)], [INF, (.5130, .3420), (.4440, .3075)]],
            "e": [[SUP, INF], [SUP, (.4905, .4050), (.4790, .3800), (.4560, .3560)], [INF, (.5079, .3312), (.4640, .3160)]]}          # em volta do bolso: barras altas de aresta viva
TUBO_D, PIVO_E = (.4215, .3060), (.5079, .3312)
PIVO = R(.4625, .1880, .3300); EIXO = U((.77, 0, .64))                   # dobradiça da pedaleira: eixo no plano do suporte, inclinado (fotos 1 e 2 dos dois anúncios)


def y_corpo(x, z):
    return I(x, [.425, .455, .487, .550], [.1500, .1620, .1700, .1735])


def suporte(P, lado):
    """Suporte da pedaleira do piloto: corpo com bolso triangular, dois olhais, garfo e placa de calcanhar com janela. À direita tem o tubo do pedal do freio; à esquerda, o ressalto do pivô do câmbio."""
    b, nv = BOLSO[lado], NERVURAS[lado]
    y = lambda x, z: y_corpo(x, z) - .0110 * float(np.clip(dentro_de(R(x), R(z), b)[0] / .0040, 0, 1)) - .0022 * float(np.clip(1 - dentro_de(R(x), R(z), CORPO[lado])[0] / .0050, 0, 1))
    c = np.mean(b, 0); dentro = [tuple((R(*p) - c) * .74 + c) for p in b]
    P("fosco", painel(arredonda(CORPO[lado], .0035), face(y), 0, .0100, .0012, .0034, [[(TUBO_D[0] + .0150 * math.cos(t), TUBO_D[1] + .0150 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 24, endpoint=False)]] if lado == "d" else [], tampa=True, linhas=[[p, q] for l in (b, dentro) for p, q in zip(l, l[1:] + l[:1])]))
    for n, l in enumerate(nv):                                           # nervuras: saem de junto dos olhais, estreitam no meio, e a ponta livre some no corpo
        l = [R(*q_) for q_ in l]; l[0] = l[0] + U(l[1] - l[0]) * .0095; fim = l[-1] - U(l[-1] - l[-2]) * .0095 if n == 0 else l[-1]; q_ = [l[0] + (fim - l[0]) * t for t in (0, .25, .5, .75, 1)] if n == 0 else [l[0], (l[0] + l[1]) / 2, l[1], (l[1] + fim) / 2, fim]
        P("fosco", barra([(x, y_corpo(x, z) + h, z) for (x, z), h in zip(q_, (.0004, .0008, .0010, .0008, .0004) if n == 0 else (.0002, .0006, .0004, -.0010, -.0036))], (0, 1, 0), (.0084, .0070, .0064, .0070, .0084) if n == 0 else (.0066, .0056, .0054, .0050, .0044), [.0032] * 5))
    olhal(P, *SUP, .1600, .1735); olhal(P, *INF, .1610, .1770)
    # placa de calcanhar: mais para fora que o corpo, com a rampa que desce até a janela
    jc = np.mean(JANELA, 0)
    yp = lambda x, z: I(x, [.357, .413, .452, .466], [.1835, .1790, .1690, .1640]) - .0054 * float(np.clip(dentro_de(R(x), R(z), RAMPA)[0] / .0120, 0, 1)) - .0012 * float(np.clip(1 - dentro_de(R(x), R(z), CALCANHAR)[0] / .0025, 0, 1))
    P("fosco", painel(arredonda(CALCANHAR, .0035), face(yp), 0, .0045, .0010, .0035, [arredonda(JANELA, .0016)], tampa=True, linhas=[[p, q] for p, q in zip(RAMPA, RAMPA[1:] + RAMPA[:1])]))
    # pescoço curto, do corpo à placa, e a base do garfo
    q = lambda x, z0, z1, y0, y1: [(x, y0, z0), (x, y1, z0), (x, y1, z1), (x, y0, z1)]
    P("fosco", loft([q(.4360, .3560, .3790, .1560, .1700), q(.4560, .3480, .3850, .1560, .1680), q(.4780, .3450, .3800, .1560, .1700)], .003))
    for k in (-1, 1):                                                    # garfo: uma orelha de cada lado da pedaleira
        P("fosco", orelha(PIVO + EIXO * .0158 * k, EIXO, (0, -1, 0), .0128, .0310, .0072))
    P("fosco", barra([PIVO + EIXO * e + R(0, -.0230, 0) for e in (-.0235, 0, .0235)], (0, 1, 0), [.0165] * 3, [.0085] * 3)); P("prata", tubo([PIVO - EIXO * .0200, PIVO + EIXO * .0200], .0044, 16))
    if lado == "d":
        x, z = TUBO_D; P("fosco", revolucao([(.0137, .1290), (.0190, .1290), (.0190, .1680), (.0178, .1694), (.0137, .1694)], (x, 0, z), n=40)); P("prata", revolucao([(.0137, .1282), (.0155, .1282), (.0155, .1700), (.0137, .1700)], (x, 0, z), n=40))
        o = R(x - .0235, .1560, z - .0120); P("fosco", orelha(o, (0, 1, 0), (.9, 0, .45), .0062, .0100, .0070, .0026))          # a orelhinha furada, na beirada do tubo
    else:
        x, z = PIVO_E; P("fosco", revolucao([(.0035, .1630), (.0165, .1630), (.0165, .1726), (.0155, .1736), (.0035, .1736)], (x, 0, z), n=40))


# ---------- pedaleiras ----------
def pedaleira(P, pivo, d, cima, comp=.1090, garupa=False, eixo=None):
    """Corpo de metal com garfo na raiz; do piloto: almofada de borracha com o hexágono em relevo e o pino apalpador; do garupa: fenda comprida e quatro frisos. d: para onde aponta; cima: normal do piso."""
    o = R(*pivo); d = U(d); n = U(R(*cima) - d * (R(*cima) @ d)); l = np.cross(n, d); p = lambda a, b, c: o + d * a + l * b + n * c; eixo = eixo if eixo is not None else n; w = comp * .150
    larg = lambda a: w * I(a / comp, [0, .12, .26, .60, .86, .96, 1.0], [.72, .80, 1.0, .95, .80, .60, .36])
    sec = lambda a, c0, c1, k=1.0: [p(a, larg(a) * k * s, c) for s, c in ((-.86, c0), (.86, c0), (1, c0 + .003), (1, c1 - .002), (.84, c1), (-.84, c1), (-1, c1 - .002), (-1, c0 + .003))]
    if garupa:                                                           # a fenda é vazada: duas longarinas, a raiz e a ponta
        for s in (1, -1):
            P("fosco", loft([[p(a, s * b, c) for b, c in ((.0022, -.008), (larg(a) * .9, -.008), (larg(a), -.004), (larg(a), .005), (larg(a) * .80, .008), (.0022, .008))] for a in np.linspace(comp * .33, comp * .86, 9)], .0008, 1))
            for a in (.40, .47, .70, .77):
                P("fosco", loft([[p(comp * (a + e + .05 * abs(b_)), s * (.0022 + b_ * (larg(comp * a) * .78 - .0022)), c) for e, c in ((-.013, .0074), (.013, .0074), (.008, .0094), (-.008, .0094))] for b_ in (0, 1)]))
        P("fosco", loft([sec(a, -.008, .008) for a in np.linspace(comp * .20, comp * .34, 4)], .0010, 1), loft([sec(a, -.008, .008 - .004 * k) for a, k in ((comp * .85, 0), (comp * .93, .2), (comp * .98, .6), (comp, 1))], .0010, 1))
    else:
        P("fosco", loft([sec(a, c, -.0005) for a, c in ((comp * .20, -.0165), (comp * .40, -.0155), (comp * .70, -.0130), (comp * .88, -.0110), (comp * .96, -.0095), (comp, -.0080))], .0010, 1))
        # almofada: superfície um pouco abaulada, com a borda redonda e o desenho em relevo baixo
        cont = [(a, larg(a) * 1.04) for a in np.linspace(comp * .225, comp * .95, 12)] + [(comp * .985, larg(comp * .97) * .70), (comp * 1.008, larg(comp) * .55)]; cont = cont + [(a, -b) for a, b in cont[::-1]]
        hx = [(.34, 0), (.42, .40), (.66, .40), (.76, 0), (.66, -.40), (.42, -.40), (.34, 0)]; tr = [hx, [(.235, 0), (.34, 0)], [(.76, 0), (.97, 0)], [(.42, .40), (.36, .95)], [(.66, .40), (.72, .95)], [(.42, -.40), (.36, -.95)], [(.66, -.40), (.72, -.95)]]
        tr = [[R(a * comp, b * larg(a * comp)) for a, b in t] for t in tr]

        def risco(a, b):
            m = np.full(len(a), 9.0)
            for t in tr:
                for u, v in zip(t, t[1:]):
                    e = v - u; k = np.clip(((a - u[0]) * e[0] + (b - u[1]) * e[1]) / (e @ e), 0, 1); m = np.minimum(m, np.hypot(a - u[0] - k * e[0], b - u[1] - k * e[1]))
            return -.0018 * np.clip(1 - (m - .0006) / .0008, 0, 1)
        P("borracha", painel(cont, lambda a, b: (p(a, b, .0075 - 14 * b * b), n), 0, .0055, .0026, .0030, relevo=risco, tampa=True, linhas=[[u, v] for t in tr for u, v in zip(t, t[1:])]))
        t = p(comp * .93, 0, -.0080); e = U(d * .62 - n * .78); P("fosco", tubo([t, t + e * .0070], .0075, 20), tubo([t + e * .0065, t + e * .0115], .0062, 6)); P("prata", tubo([t + e * .0110, t + e * .0190, t + e * .0225, t + e * .0240], [.0044, .0044, .0034, .0014], 18))
    # garfo da pedaleira: duas placas com furo entre as orelhas do suporte
    for k in (-1, 1):
        P("fosco", orelha(o + U(eixo) * .0062 * k, eixo, d, .0125, comp * .24, .0058))


def pedaleiras(P):
    for s in (1, -1):
        Q = do_lado(P, s); pedaleira(Q, PIVO + R(0, -.0020, 0), (-.0080, .0820, .0165), (0, -.2, .98), eixo=EIXO)
        pedaleira(Q, GAR, GAR_D, GAR_N, .1010, True, eixo=GAR_E)


# ---------- suporte do garupa ----------
GAR, GAR_D, GAR_N = R(.2335, .2000, .4620), U((-.0560, .0150, .0860)), U((-.62, .68, -.40))          # dobradiça, para onde aponta a pedaleira recolhida e a normal do piso
GAR_E = U(np.cross(GAR_D, (.25, .93, .05)))
BRACOS = [(.3440, .6330), (.3330, .6140), (.2800, .5440), (.2570, .5150), (.2330, .4960), (.2170, .4790), (.2200, .4640), (.2400, .4450), (.2540, .4470), (.2710, .4600), (.2860, .4750), (.3020, .4890), (.3220, .4990), (.3420, .5050), (.4470, .5600), (.4590, .5660), (.4590, .5830), (.4450, .5870), (.3640, .6320)]
VAO = [(.3535, .6010), (.3010, .5340), (.3035, .5295), (.3240, .5310), (.4265, .5790), (.4230, .5825), (.3600, .6075)]
GUARDA = [(.1700, .5600), (.1760, .5630), (.2400, .5270), (.2620, .5160), (.2660, .4960), (.2460, .4800), (.2100, .4850), (.1960, .4990)]          # a base entra por trás do braço
GUARDA_V = [(.1815, .5510), (.2330, .5225), (.2345, .5120), (.2120, .4965), (.2035, .5035)]
FILETE_G = [(.2440, .5010), (.2545, .4880), (.2680, .4690)]                 # filete de través, antes do garfo
OLHAIS_G = [(.3543, .6237), (.4472, .5742)]


def suporte_garupa(P):
    """Suporte da pedaleira do garupa: dois braços em A, com aresta ao longo, a travessa fina entre os olhais, o garfo e o protetor de calcanhar em moldura."""
    eixo_ = [[(.3440, .6200), (.2880, .5340), (.2460, .4760)], [(.4480, .5720), (.3330, .5150), (.2970, .5050), (.2460, .4760)], [(.3543, .6237), (.4472, .5742)]]

    def y(x, z):
        m = min(float(np.linalg.norm(R(x, z) - R(*a) - (R(*b) - R(*a)) * np.clip((R(x, z) - R(*a)) @ (R(*b) - R(*a)) / ((R(*b) - R(*a)) @ (R(*b) - R(*a))), 0, 1))) for l in eixo_ for a, b in zip(l, l[1:]))
        return I(x, [.235, .260, .295, .350, .447], [.1880, .1780, .1620, .1450, .1430]) - .62 * min(max(0, m - .0006), .0105)
    P("fosco", painel(arredonda(BRACOS, .0030), face(y), 0, .0120, .0008, .0034, [arredonda(VAO, .003)], tampa=True, linhas=eixo_)); P("fosco", barra([(x, y(x, z) + .0004, z) for x, z in FILETE_G], (0, 1, 0), [.0020] * 3, [.0016] * 3, .0008))
    for x, z in OLHAIS_G:
        olhal(P, x, z, .1200, .1490, .0135)
    yg = lambda x, z: I(x, [.170, .236, .266], [.2200, .1915, .1770]); P("fosco", painel(arredonda(GUARDA, .003), face(yg), 0, .0075, .0012, .0045, [arredonda(GUARDA_V, .002)], tampa=True))
    e = GAR_E
    for k in (-1, 1):
        P("fosco", orelha(GAR + e * .0148 * k, e, (0, -1, 0), .0125, .0270, .0070))
    P("fosco", barra([GAR + e * t + R(0, -.0200, 0) for t in (-.0195, 0, .0195)], (0, 1, 0), [.0140] * 3, [.0070] * 3))          # base do garfo, na ponta do corpo
    P("prata", tubo([GAR - e * .0175, GAR + e * .0175], .0042, 16))


# ---------- câmbio ----------
JUNTA_P, JUNTA_A, EIXO_C = R(.4969, .1830, .2922), R(.5948, .1699, .2477), R(.6143, .1300, .3010)        # as duas juntas da haste e a ponta do eixo do câmbio: triangulados nas fotos 11 e 12, com erro de 0,7 pixel ou menos


def junta(P, c, d):
    """Junta esférica com a capa de pó (itens 16 e 17 da prancha 9)."""
    P("borracha", revolucao([(.0010, -.0085), (.0060, -.0080), (.0092, -.0035), (.0094, .0030), (.0070, .0080), (.0010, .0085)], c, (0, 1, 0), 24), tubo([c + d * .0070, c + d * .0180], [.0068, .0058], 18))


def pedal_cambio(P):
    """Braço, pedalinho de borracha e a orelha que puxa a haste. Pontos lidos nas fotos 01, 08, 11, 12 e 14."""
    x, z = PIVO_E; pad = R(.6080, 0, .2895)
    P("fosco", revolucao([(.0062, .1742), (.0112, .1742), (.0112, .2050), (.0104, .2058), (.0062, .2058)], (x, 0, z), n=36))          # cubo comprido e vazado
    m = [R(x, .1915, z), R(.5400, .1900, .3172), R(.5830, .1870, .2990), R(*pad[[0]], .1860, pad[2])]
    P("fosco", barra(m, (0, 1, 0), [.0140, .0115, .0088, .0078], [.0048, .0042, .0040, .0042]))
    for e, w in ((.62, .0011), (-.62, .0011)):                            # a face do braço é rebaixada entre duas bordas altas
        k_ = [.0140, .0115, .0088, .0078]; c_ = [m[n] + R(0, .0046 if n else .0050, k_[n] * e) for n in range(4)]; c_[0] = c_[0] + (c_[1] - c_[0]) * .34; c_[3] = c_[3] + (c_[2] - c_[3]) * .16; P("fosco", barra(c_, (0, 1, 0), [w * 1.5] * 4, [.0010] * 4, .0006))
    P("fosco", tubo([(pad[0], .1830, pad[2]), (pad[0], .2300, pad[2])], .0066, 20)); P("borracha", tubo([(pad[0], .1910, pad[2]), (pad[0], .2290, pad[2])], .0088, 24), *[tubo([(pad[0], .1915 + .0044 * k, pad[2]), (pad[0], .1923 + .0044 * k, pad[2]), (pad[0], .1940 + .0044 * k, pad[2]), (pad[0], .1948 + .0044 * k, pad[2])], [.0090, .0104, .0104, .0090], 24) for k in range(9)], tubo([(pad[0], .2290, pad[2]), (pad[0], .2325, pad[2]), (pad[0], .2345, pad[2])], [.0092, .0082, .0045], 24))
    j = JUNTA_P
    P("fosco", barra([(x - .0005, .1930, z), (x - .0065, .1935, .3100), (j[0], .1935, j[2])], (0, 1, 0), [.0105, .0085, .0076], [.0046, .0042, .0040]), tubo([j + R(0, .0105, 0), j + R(0, .0150, 0)], .0066, 20))
    junta(P, j, U(JUNTA_A - j))


def pivo_cambio(P):
    """Parafuso em que o pedal de câmbio gira, com a arruela."""
    x, z = PIVO_E; P("grafite", tubo([(x, .1700, z), (x, .2070, z)], .0060, 20), tubo([(x, .2056, z), (x, .2088, z), (x, .2098, z)], [.0092, .0092, .0078], 24)); P("sulco", tubo([(x, .2096, z), (x, .2103, z)], .0030, 6))


def haste_cambio(P):
    """Haste com serrilha, as duas juntas cobertas e a alavanca em Z até o eixo do câmbio."""
    j, q = JUNTA_P, JUNTA_A; d = U(q - j)
    junta(P, q, -d)
    a, b = j + d * .018, q - d * .018; L = np.linalg.norm(b - a); f = lambda t: a + d * L * t
    P("prata", tubo([f(0), f(.14), f(.30), f(.36), f(.66), f(.72), f(.90), f(1)], [.0030, .0030, .0036, .0046, .0046, .0036, .0030, .0030], 18), tubo([f(.05), f(.13)], .0056, 6), tubo([f(.86), f(.94)], .0056, 6)); P("prata", tubo([j + d * .0040, a], .0030, 16))
    e1 = U(np.cross(d, (0, 1, 0))); e2 = np.cross(d, e1)                 # recartilhado: hélices finas nos dois sentidos
    P("sulco", *[tubo([f(t) + (e1 * math.cos(g) + e2 * math.sin(g)) * .0046 for t, g in zip(np.linspace(.37, .65, 15), np.linspace(g0, g0 + v * 2.6, 15))], .00042, 4) for v in (1, -1) for g0 in np.linspace(0, 2 * math.pi, 7, endpoint=False)])
    g = EIXO_C; v = U(R(g[0] - q[0], 0, g[2] - q[2])); a = lambda t, y: R(*(q + v * t)[[0]], y, (q + v * t)[2])          # alavanca: barra chata com a dobra em S, que entra da haste até o eixo
    P("fosco", tubo([q + R(0, -.0060, 0), q + R(0, -.0120, 0)], .0050, 16), barra([a(-.0085, .1565), a(.0130, .1562), a(.0175, .1545), a(.0285, .1375), a(.0330, .1345), a(.0500, .1335)], (0, 1, 0), [.0080, .0080, .0074, .0074, .0085, .0100], [.0034, .0034, .0036, .0036, .0036, .0060]))
    u = R(-v[2], 0, v[0]); bloco = lambda y: [tuple(g + R(0, y, 0) + v * i_ + u * k) for i_, k in ((-.0095, -.0105), (.0125, -.0105), (.0125, .0105), (-.0095, .0105))]
    P("fosco", loft([bloco(-.0100), bloco(.0080)], .0018)); P("prata", tubo([g + R(0, -.0140, 0), g + R(0, .0095, 0)], .0062, 24)); P("sulco", loft([[tuple(g + R(0, y, 0) + v * i_ + u * k) for i_, k in ((.0030, -.0016), (.0130, -.0016), (.0130, .0016), (.0030, .0016))] for y in (-.0104, .0084)]))
    c = g + v * .0095 + R(0, -.0010, 0); P("prata", tubo([c - u * .0125, c + u * .0125], .0030, 12), tubo([c + u * .0105, c + u * .0150], .0055, 6))


# ---------- cilindro mestre do freio de trás ----------
def mestre_tras(P):
    """Por trás da placa de calcanhar direita, preso aos pinos dela: corpo em pé, conexão da mangueira em cima e haste até o pedal. Simples: só o que as fotos 05 e 06 mostram. A mangueira é de casca_ug2_detalhe.amortecedor."""
    a, b = R(.3800, .1560, .3740), R(.3970, .1560, .2950); d = U(b - a); m = R(.3570, .1540, .3790)          # corpo e conexão da mangueira, lidos na foto 05
    P("fosco", revolucao([(.0005, 0), (.0100, 0), (.0118, .0016), (.0118, .0340), (.0098, .0352), (.0098, .0372), (.0005, .0372)], a, tuple(d), 28))
    P("borracha", *[tubo([a + d * (.0370 + .0042 * k), a + d * (.0384 + .0042 * k), a + d * (.0400 + .0042 * k), a + d * (.0412 + .0042 * k)], [.0076 - .0005 * k, .0094 - .0006 * k, .0094 - .0006 * k, .0076 - .0005 * k], 22) for k in range(4)])          # fole
    n = U(R(.95, 0, .30)); P("fosco", barra([a + d * .0120 - n * .0230, a + d * .0120, a + d * .0120 + n * .0260], (0, 1, 0), [.0070, .0105, .0070], [.0036] * 3)); P("prata", *[tubo([a + d * .0120 + n * k + R(0, .0030, 0), a + d * .0120 + n * k + R(0, .0080, 0)], .0050, 6) for k in (-.0180, .0210)])          # orelhas e os dois parafusos que o prendem à placa
    P("fosco", tubo([a + d * .0070, (a + d * .0070) * .45 + m * .55 + R(0, 0, .0010), m], [.0070, .0062, .0062], 18, 8)); P("prata", tubo([a + d * .0500, b], .0032, 12), tubo([m + R(0, -.0075, 0), m + R(0, .0075, 0)], .0074, 22), tubo([m + R(0, .0075, 0), m + R(0, .0120, 0)], .0058, 6))


def tudo(P):
    for lado, s in (("d", -1), ("e", 1)):
        suporte(do_lado(P, s), lado); suporte_garupa(do_lado(P, s))
    pedaleiras(P); pedal_cambio(do_lado(P, 1)); pivo_cambio(do_lado(P, 1)); haste_cambio(do_lado(P, 1)); mestre_tras(do_lado(P, -1))
