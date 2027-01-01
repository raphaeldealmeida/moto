"""P91, lote 3 · As três peças em volta da roda de trás, pela prancha 45 da UG2: capa da corrente com para-lama (JL181205), acabamento da balança (JL181253)
e para-lama de trás com dois braços (DT181416). Substituem as da casca da artista.

Cotas em metros, no referencial da moto, lidas em seis fotos do giro (04, 05, 06, 09, 11 e 12) com as câmeras da P122 (medir_casca.py); a largura sai de duas fotos do
mesmo lado. A forma vem dos anúncios 00531714 (fotos 1, 2, 5 e 6) e 00531744; o para-lama de trás só tem foto montado. Inventário: docs/lotes/conferencia-p91.md.
Supostos: espessura, fundo dos relevos, largura no nariz e o que fica por dentro. Nível A: nada medido.
"""
import math

import numpy as np

from casca_ug2_detalhe import arredonda, painel, sup
from casca_ug2_mecanica import lado, parafusos, sobe
from casca_ug2_pecas import R, catmull, dentro_de, loft, revolucao, tubo

CZ = .3069                                                              # altura do eixo de trás


def curva(pares, n=400):
    """Função lisa que passa pelos pares (x, y), x crescente."""
    q = catmull(np.array(pares, float), n); return lambda x: float(np.interp(x, q[:, 0], q[:, 1]))


def com_normal(f, e=4e-4):
    """Superfície para `painel` a partir de f(a, b) -> ponto, com a normal para fora da roda."""
    def S(a, b):
        p = f(a, b); n = np.cross(f(a + e, b) - f(a - e, b), f(a, b + e) - f(a, b - e)); n = n / (np.linalg.norm(n) + 1e-15)
        fora = R(p[0], 3 * p[1], p[2] - CZ); return p, n if n @ fora > 0 else -n
    return S


RA = .34                                                                # a = ângulo × RA: metros ao longo do arco
ang = lambda g: math.radians(g) * RA


PNEU = lambda y: float(np.interp(y, [0, .018, .024, .030, .042, .048, .054, .060, .066, .070], [.3069, .3067, .3063, .3053, .3038, .3014, .2981, .2877, .2711, .20]))          # meia seção do pneu da casca: nenhum relevo chega a menos de 5 mm


def casco(rc, ombro_y, ombro_r, baixo_y, baixo_r, relevo, miolo=.5):
    """Superfície do para-lama: a ao longo do arco, b de través (0 no meio). Duas águas até o ombro e a saia dali para baixo; `relevo(a graus, y)` afunda."""
    def f(a, b):
        g = math.degrees(a / RA); s = 1 if b >= 0 else -1; r0, y1, r1, y2, r2 = rc(g), ombro_y(g), ombro_r(g), baixo_y(g), baixo_r(g); b1 = math.hypot(y1, r0 - r1); t = abs(b) / b1
        if t <= 1:
            k = .55 * t / miolo * (1 - .45) if t < miolo else .3025 + .6975 * ((t - miolo) / (1 - miolo)) ** 1.15
            y, r = y1 * t, r0 - (r0 - r1) * k
        else:
            d = R(y2 - y1, r2 - r1); d = d / (np.linalg.norm(d) + 1e-9); y, r = R(y1, r1) + d * (abs(b) - b1)
        r = max(min(r, PNEU(max(0, y - .005)) + .005), r - relevo(g, y)); w = math.radians(g); return R(r * math.cos(w), s * y, CZ + r * math.sin(w))
    b1 = lambda g: math.hypot(ombro_y(g), rc(g) - ombro_r(g)); return f, b1, lambda g: b1(g) + math.hypot(baixo_y(g) - ombro_y(g), baixo_r(g) - ombro_r(g))


def ate(x, z, l):
    """Distância do ponto à linha quebrada aberta l."""
    p = R(x, z); m = 9.0
    for a, b in zip(l, l[1:]):
        a, b = R(*a), R(*b); w = b - a; m = min(m, float(np.linalg.norm(p - a - w * np.clip((p - a) @ w / (w @ w), 0, 1))))
    return m


def voltas(l):
    """Linha fechada em trechos: cada um ganha as paralelas do vinco no lado certo."""
    return [[l[i], l[(i + 1) % len(l)]] for i in range(len(l))]


def chapa(y, s):
    """Face y(x, z) do lado s, com a parede sempre de través: em canto de chanfro a normal da face viraria a parede do avesso."""
    return lambda x, z: ((x, s * y(x, z), z), R(0, s, 0))


# ---------- capa da corrente com para-lama ----------
F_RC = curva([(2, .3320), (12, .3330), (25, .3370), (41, .3405), (49, .3402), (55, .3390), (60, .3380), (66, .3380), (72, .3388), (81, .3430), (87, .3485), (92, .3550), (97, .3610), (100, .3650)])
F_OY = curva([(2, .066), (12, .066), (45, .067), (65, .068), (75, .064), (84, .052), (88, .041), (92, .027), (95, .013), (97, .001), (100, .001)])
F_OR = curva([(2, .289), (12, .2900), (30, .2910), (45, .2925), (55, .2940), (65, .2985), (75, .3040), (84, .3190), (88, .3280), (92, .3390), (95, .3500), (97, .3600), (100, .3640)])
F_BY = curva([(2, .086), (12, .090), (30, .096), (45, .097), (55, .094), (65, .088), (75, .080), (84, .068), (88, .058), (92, .042), (95, .022), (97, .0025), (100, .002)])
F_BR = curva([(2, .268), (12, .262), (35, .248), (45, .2455), (55, .2525), (65, .2645), (75, .2850), (84, .3040), (88, .3135), (92, .3240), (95, .3440), (97, .3590), (100, .3630)])
FLECHA = [(56.5, 0), (45, .0430), (36, .0500), (1, .0530), (1, -.0530), (36, -.0500), (45, -.0430)]          # rebaixo liso em ponta de flecha, aberto na frente (graus, y)


def capa_corrente(P):
    F = [(ang(g), y) for g, y in FLECHA]
    fundo = lambda g, y: (.0045 + .0085 * float(sobe((56.5 - g) / 18))) * float(sobe(dentro_de(R(ang(g)), R(y), F)[0] / .0070)) if g < 57 else 0.0
    f, b1, bb = casco(F_RC, F_OY, F_OR, F_BY, F_BR, fundo); S = com_normal(f); gs = [97, 95.5, 93.5, 91, 88, 84, 79, 73, 66, 59, 52, 46, 40, 34, 28, 22, 16, 11, 7.5, 3.5]
    borda = lambda s: [(ang(g), s * bb(g)) for g in gs]; u = [(1.5, .066), (1.5, .031), (11, .0285), (14.5, .0240)]                # frente: recorte em U no meio
    def esquerda(g):                                                     # do lado da corrente a saia para antes dela: ou acima (z > .440) ou por dentro (y < .0655)
        b = bb(g)
        while g < 60 and b > .5 * b1(g) and (lambda p: p[2] < .440 and p[1] > .0655)(f(ang(g), b)):
            b -= .0005
        return b
    cont = [(ang(97.3), 0)] + [(ang(g), esquerda(g)) for g in gs] + [(ang(1.5), min(esquerda(3.5), bb(1.5))), *[(ang(a), b) for a, b in u[1:]]] + [(ang(a), -b) for a, b in u[:0:-1]] + [(ang(1.5), -.98 * bb(1.5))] + borda(-1)[::-1]
    lb = lambda fr, s, g0, g1: [(ang(g), s * fr * b1(g)) for g in np.linspace(g0, g1, 18)]
    vin = [[(ang(g), 0) for g in np.linspace(95, 57, 12)]] + [l for s in (1, -1) for l in (lb(1, s, 94, 24), lb(.5, s, 92, 47))]
    for k in (0, 1):                                                     # beirada de cima e de baixo do rebaixo
        q = [(a, b) for a, b in F[3::-1]] if not k else [(a - (.0100 if i == 3 else .003), b - (.0068 if i < 3 else 0)) for i, (a, b) in enumerate(F[3::-1])]
        q = [(a, b * b1(math.degrees(a / RA)) / F_OY(math.degrees(a / RA))) for a, b in q]; vin += [q, [(a, -b) for a, b in q]]
    P("fosco", painel(cont, S, 0, .0022, .0009, .0052, linhas=vin, tampa=True))
    # pés da frente: chapa que sai da beirada do casco e sobe até o anel, sobre a travessa da balança
    for s in (1, -1):
        k = .78 if s > 0 else 1.0                                        # do lado da corrente o pé é mais estreito e, com isso, vai à frente (e) para não entrar no pneu
        A, B, C = (R(x + (e if s > 0 else 0), s * y * k, z) for x, y, z, e in ((.3200, .0340, .3165, .0060), (.2700, .0850, .3150, .0210), (.3500, .0620, .3410, .0060))); u =(B - A) / np.linalg.norm(B - A); n = np.cross(B - A, C - A); n = n / np.linalg.norm(n); n = n if n[2] > 0 else -n
        v = np.cross(n, u); v = v if v @ (C - A) > 0 else -v; c = R((C - A) @ u, (C - A) @ v); l = np.linalg.norm(B - A); q = [R(0, 0), R(l, 0)] + [c + .0135 * R(math.cos(t), math.sin(t)) for t in np.linspace(-.5, math.pi + .5, 17)]
        P("fosco", painel([tuple(k_) for k_ in q], lambda a, b: (A + u * a + v * b, n), .0016, .0026, .0006, .006, [[(c[0] + .0090 * math.cos(t), c[1] + .0090 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 20, endpoint=False)]], tampa=True), revolucao([(.0090, -.0016), (.0135, -.0016), (.0135, .0105), (.0090, .0105)], C, tuple(n), 36))
    # chapa do lado direito, por dentro da saia e por trás do acabamento
    c = [(.1960, .4280), (.1700, .3960), (.1700, .3830), (.2020, .3300), (.2200, .3080), (.2430, .3110), (.2450, .3390), (.2790, .3420), (.2720, .3900), (.2560, .4280)]
    P("fosco", painel(arredonda(c, .005), lado(lambda x, z: .0905, -1), 0, .0022, .0008, .009, [arredonda([(.2195, .4110), (.2305, .4120), (.2305, .4030), (.2200, .4020)], .003), arredonda([(.2230, .3240), (.2330, .3250), (.2330, .3160), (.2240, .3160)], .003)], tampa=True))
    # capa: saia de fora, com a janela em cunha, e a aba de cima
    y = lambda x, z: float(np.interp(x, [-.155, 0, .16, .40], [.112, .128, .136, .120]))+ .005 * float(np.clip((float(np.interp(x, [a for a, _ in DOBRA][::-1], [b for _, b in DOBRA][::-1])) - z + .004) / .005, 0, 1))
    S = chapa(y, 1)
    P("fosco", painel(arredonda(CAPA, .004), S, 0, .0028, .0014, .008, [arredonda(JANELA, .005)], tampa=True, linhas=[DOBRA[1:], [(x, z - .004) for x, z in DOBRA[1:]]]))
    alto = lambda x: float(np.interp(x, [a for a, _ in CAPA[:6]][::-1], [b for _, b in CAPA[:6]][::-1]))
    dentro = lambda x: float(np.interp(x, [-.15, -.05, .02, .14, .20, .40], [.098, .075, .0662, .0662, .0730, .0730]))          # beirada de dentro da aba de cima: por dentro da corrente
    xs = np.r_[np.linspace(-.1500, -.0160, 9), -.0055, np.linspace(.02, .4195, 22)]
    P("fosco", loft([[(x, y(x, .45) - .0012, alto(x) - .0004), (x, dentro(x), alto(x) + .0012), (x, dentro(x), alto(x) - .0014), (x, y(x, .45) - .0012, alto(x) - .0032)] for x in xs]))
    # parede de dentro, entre a corrente e a roda, com a lingueta pendurada (fotos 1, 5 e 6 da peça solta)
    baixo = [(-.1400, .006), (-.0310, .029), (.0340, .0660), (.0940, .0680), (.1700, .0640), (.1740, .0840), (.2020, .0840), (.2060, .0600), (.2180, .0590)]
    P("fosco", painel(arredonda([(x, alto(x) - h) for x, h in baixo] + [(x, alto(x) - .0008) for x in (.2180, .0960, -.0055, -.0153, -.1400)], .003), chapa(lambda x, z: .0662 + (dentro(x) - .0662) * (1 if x < .02 else float(sobe((z - .428) / .022))), 1), 0, .0012, .0006, .010, tampa=True))
    for x, z in ((.1564, .3896), (.0703, .3746)):
        v = y(x, z); P("borracha", tubo([(x, v - .002, z), (x, v + .0016, z)], .0092, 24)); P("fosco", tubo([(x, v + .0010, z), (x, v + .0038, z)], [.0062, .0050], 20)); P("sulco", tubo([(x, v + .0036, z), (x, v + .0041, z)], .0024, 6))


CAPA = [(.4206, .4809), (.2455, .4685), (.0960, .4540), (-.0055, .4437), (-.0153, .4452), (-.1517, .4322), (-.1361, .4250), (-.1050, .4180), (-.0567, .4135), (-.0220, .4080), (.0093, .3931), (.0368, .3708), (.0601, .3612), (.1177, .3634), (.1636, .3705), (.1806, .3824), (.2027, .4176), (.2465, .4322), (.2752, .4377), (.2830, .4331), (.2726, .3923), (.3091, .3951), (.3610, .4021), (.3817, .4219), (.4004, .4456), (.4173, .4615)]
DOBRA = [(.2150, .3000), (.2110, .4230), (.1700, .4145), (.0747, .3920), (.0516, .3945), (.0280, .4100), (.0060, .4300), (-.0150, .4450)]          # dali para baixo, a aba dos dois parafusos sai um pouco
JANELA = [(.1700, .4120), (.1354, .4210), (.1068, .4262), (.0352, .4292), (.0086, .4285), (.0300, .4190), (.0560, .4095), (.0780, .4070), (.1200, .4095)]


# ---------- acabamento da balança, lado direito ----------
ACAB = [(.0605, .3506), (.0663, .3735), (.0839, .3985), (.1190, .4260), (.1780, .4670), (.2050, .4800), (.2370, .4890), (.2560, .4780), (.2994, .4178), (.3085, .4030), (.3040, .4010), (.2935, .4115), (.2575, .4095), (.2612, .3885)]
CHAN = [(.0655, .3560), (.0725, .3730), (.0895, .3940), (.1240, .4195), (.1830, .4590), (.2080, .4705), (.2360, .4785), (.2480, .4730), (.2900, .4130), (.2990, .4000)]
CURVA_ACAB = [(.0600, .3600), (.1260, .4165), (.1855, .4540), (.2040, .4580), (.2300, .4480), (.2600, .4300), (.2990, .4000)]          # dali para cima a face já vem virando para dentro
REB = arredonda([(.0957, .3722), (.2267, .3955), (.2326, .4151), (.2168, .4385), (.1972, .4455), (.1816, .4446), (.1034, .3957), (.0917, .3820)], .012, 5)


def acabamento(P):
    """Bandeja com o rebaixo dos dois parafusos, a aba que vira para dentro em cima e o recorte com o dedo no canto da frente."""
    c, d_ = np.array(CHAN), np.array(CURVA_ACAB)

    def y(x, z):
        v = float(np.interp(x, [.06, .1024, .2248, .30], [.1350, .1352, .1275, .1120]))
        v -= (1.55 - 1.10 * float(sobe((x - .225) / .035))) * max(0, z - float(np.interp(x, c[:, 0], c[:, 1]))) + 9 * max(0, z - float(np.interp(x, d_[:, 0], d_[:, 1]))) ** 2; k = float(dentro_de(R(x), R(z), REB)[0]); return v - .0032 * float(sobe(k / .0042))
    S = chapa(y, -1); dentro = [(float(a), float(b)) for a, b in (np.array(REB) - np.mean(REB, 0)) * (.935, .90) + np.mean(REB, 0)]
    P("fosco", painel(arredonda(ACAB, .0035), S, 0, .0026, .0011, .0052, linhas=[CHAN] + voltas(REB) + voltas(dentro), tampa=True))
    for x, z in ((.1024, .3814), (.2248, .4059)):
        v = y(x, z); P("borracha", tubo([(x, -v, z), (x, -v - .0018, z)], [.0098, .0090], 26)); P("fosco", tubo([(x, -v - .0012, z), (x, -v - .0042, z)], [.0064, .0050], 20)); P("sulco", tubo([(x, -v - .0040, z), (x, -v - .0045, z)], .0024, 6))


# ---------- para-lama de trás, com os dois braços no lado direito ----------
T_RC = curva([(99, .3370), (101, .3395), (106, .3460), (112, .3520), (120, .3572), (128, .3640), (135, .3705), (143, .3722), (151, .3740), (160, .3755), (170, .3795), (177, .3840), (181, .3860)])
T_BY = curva([(99, .016), (100.4, .026), (102, .041), (105, .053), (111, .064), (120, .0730), (130, .0770), (150, .0780), (165, .0745), (174, .0725), (181, .0715)])
T_BR = curva([(99, .3350), (101, .3350), (104, .3150), (108, .3030), (115, .2960), (119, .2885), (123, .2815), (129, .2870), (141, .2990), (155, .3160), (165, .3250), (174, .3280), (181, .3300)])
TRAP = arredonda([(ang(136.8), .061), (ang(147.5), .050), (ang(147.5), -.050), (ang(136.8), -.061)], .011, 6)                               # rebaixo do meio, com o parafuso (a, y)


BOLSO_D = [(-.2860, .4960), (-.2620, .5270), (-.2360, .5470), (-.1980, .5440), (-.1900, .4850), (-.2330, .4640)]          # entre os dois braços, com o parafuso (giro-05 e -06); a beirada fica escondida atrás da raiz deles


def abobada(rc, by, br, relevo):
    """Casco de través todo curvo, sem quina no ombro: b vai de 0 no meio a ±largura(g) na beirada."""
    def f(a, b):
        g = math.degrees(a / RA); s = 1 if b >= 0 else -1; t = min(1.05, abs(b) / larg(g)); q = t * math.pi / 2; y = by(g) * math.sin(q) ** .92 if q > 0 else 0.0
        r = rc(g) - (rc(g) - br(g)) * (1 - math.cos(q)) ** 1.25 - relevo(g, y); w = math.radians(g); x, z = r * math.cos(w), CZ + r * math.sin(w)
        if s < 0 and y > .045 and 125 < g < 155:                         # só do lado dos braços
            y -= .0100 * float(sobe(dentro_de(R(x), R(z), BOLSO_D)[0] / .0080))
        return R(x, s * y, z)
    larg = lambda g: math.hypot(by(g), rc(g) - br(g)) * 1.10
    return f, larg


def relevo_tras(g, y):
    h = .0110 * float(sobe(dentro_de(R(ang(g)), R(y), TRAP)[0] / .0030)) * float(sobe((147.5 - g) / 7)) if 136 < g < 148 else 0.0          # fundo junto da faixa de cima, raso embaixo
    lado_ = float(sobe((y - .034 - .0008 * (165 - g)) / .0032)); desce = lado_ * float(sobe((153 - g) / 1.2)) + (1 - lado_) * float(sobe((166 - g) / 16))
    faixa = -.0028 * float(sobe((g - 130.5) / 1.2)) * desce                  # a faixa de través, que recebe os braços, é mais alta: embaixo acaba em degrau nos flancos e some no meio
    flanco = .0110 * float(sobe((g - 151.2) / 1.0)) * float(sobe((176 - g) / 24)) * lado_          # dos lados do gomo do meio, rasos embaixo
    lombo = .0045 * float(sobe((y - .030 - .0011 * (g - 104)) / .0032)) * float(sobe((129.5 - g) / 1.5)) * float(sobe((g - 104) / 8))          # em cima, o meio é um gomo que alarga para trás
    return h + faixa + flanco + lombo


def para_lama_tras(P):
    f, larg = abobada(T_RC, T_BY, T_BR, relevo_tras); S = com_normal(f); gs = [100.2, 101, 102.5, 104.5, 107, 111, 115, 119, 123, 129, 135, 141, 148, 155, 162]

    def bde(g, y):                                                       # b de um ponto do casco a partir de y
        return math.asin(min(1, (y / T_BY(g)) ** (1 / .92))) / (math.pi / 2) * larg(g)
    meia = [(ang(g), larg(g)) for g in gs] + [(ang(g), bde(g, y)) for g, y in PONTA]; cont = meia + [(a, -b) for a, b in meia[-2::-1]]
    L = lambda g0, g1, y, n=14: [(ang(g), bde(g, y(g))) for g in np.linspace(g0, g1, n)]; vin = []; c = np.mean(TRAP, 0); meio = [(float((a - c[0]) * .79 + c[0]), float(b * .89)) for a, b in TRAP]
    for l in [L(107, 129, lambda g: .030 + .0011 * (g - 104)), L(107, 129, lambda g: .0332 + .0011 * (g - 104)), L(152, 174, lambda g: .034 + .0008 * (165 - g)), L(152, 174, lambda g: .0372 + .0008 * (165 - g))]:
        vin += [l, [(a, -b) for a, b in l]]
    for q in (TRAP, meio):
        vin += voltas([(a, math.copysign(bde(math.degrees(a / RA), abs(y)), y)) for a, y in q])
    for g, y in ((130.5, .070), (131.7, .070), (151.1, .070), (152.3, .070)):
        vin.append([(ang(g), b) for b in np.linspace(-bde(g, y), bde(g, y), 12)])
    P("fosco", painel(cont, S, 0, .0022, .0010, .0052, linhas=vin, tampa=True))
    p, n = S(ang(142.3), 0); n = np.array(n); P("borracha", tubo([p, p + n * .0012], .0085, 24)); P("prata", tubo([p + n * .0006, p + n * .0036], [.0060, .0046], 20))
    # braços e placa: uma peça só, em calha, com chanfro claro em cima de cada braço
    def no_casco(x, z):
        """Teto do braço onde ele encosta no casco: 2 mm para fora da faixa, e solto abaixo da beirada."""
        g, r = math.degrees(math.atan2(z - CZ, x)), math.hypot(x, z - CZ); r0, r1, y1 = T_RC(g) + .0028, T_BR(g) + .0028, T_BY(g)
        if r <= r1:
            return y1 + .014 + 1.6 * (r1 - r)
        k = 1 - min(1, max(0, (r0 - r) / (r0 - r1))) ** .8; return y1 * max(0, 1 - k * k) ** .46 + .002 + .012 * float(sobe(1 - k))
    yr = curva([(-.33, .046), (-.31, .056), (-.28, .071), (-.25, .083), (-.22, .0935), (-.18, .107), (-.14, .119), (-.10, .133), (-.07, .1465), (-.04, .1500), (.05, .1510)]); alto = np.array(CH_ALTO)

    def y(x, z):
        d = z - float(np.interp(x, alto[:, 0], alto[:, 1])); a_, b_ = yr(x), no_casco(x, z); return (a_ + b_ - math.sqrt((a_ - b_) ** 2 + .006 ** 2)) / 2 + .0006 - .75 * max(0, d) - .80 * max(0, .0105 - ate(x, z, CH_BAIXO))          # embaixo, o chanfro acompanha a beira do vão
    S = chapa(y, -1); P("fosco", painel(arredonda(BRACO, .007), S, 0, .016, .0020, .0055, [arredonda(VAO, .009)], tampa=True, linhas=[CH_ALTO] + [[(a[0] + n[0], a[1] + n[1]), (b[0] + n[0], b[1] + n[1])] for a, b, n in zip(CH_BAIXO, CH_BAIXO[1:], ((-.0060, -.0089), (-.0057, -.0090), (.0020, -.0103), (.0085, -.0060)))]))
    parafusos(P, -1, .1492, [(-.0739, .3542), (.0169, .3687)], .0066, .005, "grafite"); P("fosco", *[tubo([(x, -.1485, z), (x, -.1512, z)], .0105, 24) for x, z in ((-.0739, .3542), (.0169, .3687))])
    # fundo do bolso entre os braços, mais para dentro que o casco e os braços, com o parafuso
    P("fosco", painel(arredonda([(-.2680, .4980), (-.2390, .5310), (-.2170, .5340), (-.2050, .5190), (-.2110, .4870), (-.2310, .4790)], .004), lado(lambda x, z: .0715, -1), 0, .0030, .0012, .008, tampa=True))
    P("fosco", tubo([(-.2235, -.0700, .5120), (-.2235, -.0735, .5120)], .0100, 24)); parafusos(P, -1, .0735, [(-.2235, .5120)], .0062, .005, "grafite")


PONTA = [(167, .0730), (171.5, .0685), (175, .0620), (177.6, .0510), (179.2, .0340), (180.1, .0160), (180.3, 0)]          # a ponta de baixo, larga e redonda (g, meia largura)
BRACO = [(-.2290, .5610), (-.2130, .5570), (-.0957, .4897), (.0225, .4170), (.0390, .3985), (.0420, .3515), (-.0070, .3434), (-.0625, .3300), (-.0618, .2730), (-.0954, .2690), (-.1060, .3250), (-.1548, .3640), (-.2344, .4190), (-.2980, .4610), (-.3020, .4700), (-.2870, .4950), (-.2620, .5290)]
VAO = [(-.1820, .5170), (-.1530, .4960), (-.1235, .4735), (-.0815, .4430), (-.0420, .4050), (-.0500, .3965), (-.0930, .3880), (-.1747, .4395), (-.2640, .4950), (-.2480, .5190), (-.2250, .5390)]
CH_ALTO = [(-.2600, .5740), (-.2067, .5440), (-.0957, .4775), (.0178, .4045), (.0270, .3900)]
CH_BAIXO = [(-.2640, .4950), (-.1747, .4395), (-.0930, .3880), (-.0500, .3965), (-.0440, .4050)]                       # a beira de baixo do vão


# ---------- fundo preto sob a rabeta (lote 6), com a fechadura do banco à esquerda ----------
# (x, z) lidos nas giro-05 (direita) e giro-11 (esquerda). A largura y vem do cruzamento das giro-11, 12 e 14: 97,5 mm na ponta da cunha (até 1,9 pixel) e 108,8 no
# meio da fechadura (até 1,1 pixel); o lado direito é tomado igual.
FUNDO_Y = lambda x: float(np.interp(x, [.1751, .2530], [.0975, .1088]))
FECHADURA = (.2530, .1088, .6884)
FUNDO_D = [(.1772, .7085), (.2316, .6722), (.2981, .6413), (.3003, .6325), (.3181, .6148), (.345, .625), (.345, .735), (.182, .735)]
FUNDO_E = [(.1772, .7090), (.2218, .6860), (.2288, .6710), (.2530, .6595), (.2681, .6621), (.2992, .6403), (.3106, .6210), (.345, .625), (.345, .735), (.182, .735)]


def fundo_rabeta(P):
    """Cunha preta entre a rabeta e as tampas laterais. Supostos: a largura por dentro e o que fica acima da borda da rabeta, escondido."""
    meio = [(.1775, .7095), (.2316, .6735), (.2981, .6500), (.345, .6500), (.345, .735), (.182, .735)]
    P("fosco", loft([[(x, s * (FUNDO_Y(x) - .002), z) for x, z in meio] for s in (-1, 1)]))
    for s, pol in ((-1, FUNDO_D), (1, FUNDO_E)):
        P("fosco", painel(arredonda(pol, .004), lambda x, z, s=s: ((x, s * FUNDO_Y(x), z), R(0, s, 0)), 0, .004, .0012, .006, tampa=True))
    x, y, z = FECHADURA; anel = [(.0095, -.003), (.0140, -.003), (.0140, .0016), (.0130, .0028), (.0108, .0028), (.0095, .0012)]
    P("prata", revolucao(anel, (x, y, z), n=40)); P("prata", tubo([(x, y - .003, z), (x, y + .0006, z), (x, y + .0012, z)], [.0096, .0096, .0088], 32))


def tudo(P):
    capa_corrente(P); acabamento(P); para_lama_tras(P); fundo_rabeta(P)
