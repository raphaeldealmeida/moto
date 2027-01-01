"""P70 · Mecânica da casca refeita: viga do quadro com cotovelo, motor, radiador, silencioso com torre, quilha inteira e corrente.

Cotas em metros, no referencial da moto, lidas com régua nas fotos de lado do giro da Bajaj (giro-05 e giro-11, câmera conhecida). A forma foi conferida nas
pranchas 15, 16, 20, 24, 25, 26 e 54 do catálogo UG2 e em fotos de anúncio (lab/public/catalogo/fotos: motor de 2025 no quadro nu, silencioso, quilhas).
As profundidades (y) são estimadas pelas fotos de frente e pela casca anterior. Nível A: nada medido. Sem logos.
"""
import math

import numpy as np

import casca_lugar as lugar
from casca_ug2_detalhe import arredonda, painel, sup
from casca_ug2_pecas import R, bvh, chanfra, de_lado, decalque, espelho, junta, loft, revolucao, tubo


def lado(f, s):
    """Superfície lateral y = f(x, z), do lado s (+1 esquerda, −1 direita)."""
    g = sup(f, "y")
    def S(x, z):
        p, n = g(x, z); return (p[0], s * p[1], p[2]), R(n[0], s * n[1], n[2])
    return S


def acima(linha):
    """Distância (m) para cima de uma linha quebrada x -> z; negativa embaixo dela."""
    L = np.array(sorted(linha)); return lambda a, b: b - np.interp(a, L[:, 0], L[:, 1])


chato = lambda y: (lambda x, z: y)
sobe = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
circ = lambda x, z, r, n=40: [(x + r * math.cos(a), z + r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, n, endpoint=False)]


def parafusos(P, s, y, pontos, r=.0062, alto=.006, acab="prata"):
    for x, z in pontos:
        P(acab, tubo([(x, s * (y - .004), z), (x, s * (y + alto * .35), z)], r * 1.25, 16), tubo([(x, s * y, z), (x, s * (y + alto), z)], r, 6))


# ---------- viga do quadro ----------
# P95: a beirada de cima foi lida de novo na giro-05 e na giro-11 (média dos dois lados, que diferem até 18 mm); estava até 20 mm alta no cotovelo e entrava na tampa lateral
VIGA = [(.817, .752), (.760, .720), (.700, .684), (.600, .625), (.522, .576), (.494, .552), (.482, .530), (.482, .470), (.488, .400), (.497, .330), (.497, .285), (.508, .268), (.560, .266), (.567, .275), (.567, .350), (.576, .372),
        (.587, .400), (.595, .425), (.592, .450), (.584, .470), (.587, .495), (.604, .517), (.690, .561), (.760, .597), (.854, .643), (.915, .668), (.928, .690), (.915, .718), (.880, .748)]


def viga_y(x, z):
    y = .150 - .10 * max(0, x - .78) - .55 * max(0, x - .86) ** 1.0 * .5
    d = z - np.interp(x, [.48, .600], [.572, .500])                      # dobra do cotovelo: a perna fica por fora da viga
    y += .011 * float(1 - sobe((d + .010) / .026)) * float(1 - sobe((x - .60) / .03))
    c = z - np.interp(x, [.560, .605, .742, .92], [.50, .545, .647, .690])          # vinco ao longo: a faixa de baixo foge para dentro
    y -= .42 * max(0, -c) * float(sobe((x - .585) / .05))
    return y


def quadro(P):
    bolso = [(.623, .616), (.632, .634), (.708, .664), (.745, .646), (.735, .636), (.650, .605), (.628, .606)]
    for s in (1, -1):
        S = lado(viga_y, s); furo = circ(.562, .414, .0205, 28)
        P("grafite", painel(arredonda(VIGA, .010), S, 0, .040, .0045, .0065, [furo, arredonda(bolso, .006)], tampa=True, linhas=[[(.590, .530), (.605, .545), (.742, .647), (.93, .692)], [(.478, .563), (.602, .489)], [(.478, .589), (.602, .515)]]))
        P("grafite", *[tubo([(x, s * (viga_y(x, z) - .0012), z) for x, z in l], [.0006, .0030, .0034, .0030], 12, 30) for l in ([(.712, .680), (.76, .699), (.81, .716), (.87, .736)], [(.735, .678), (.78, .690), (.83, .706), (.88, .722)])])          # dois filetes que nascem no alto da viga
        P("fosco", painel(arredonda([(.6845 + (a - .6845) * 1.01, .635 + (b - .635) * 1.01) for a, b in bolso], .006), S, -.0035, .006, .0012, .008))          # bolso rebaixado
        y = viga_y(.562, .414)
        P("fosco", revolucao([(.0145, (y - .006) * s), (.0205, (y - .004) * s), (.0200, (y + .003) * s), (.0160, (y + .004) * s), (.0145, (y + .001) * s)], (.562, 0, .414), n=48))
        P("prata", revolucao([(.0125, (y - .012) * s), (.0158, (y - .012) * s), (.0158, (y + .0015) * s), (.0125, (y + .0015) * s)], (.562, 0, .414), n=48)); P("brilho", tubo([(.562, s * (y - .020), .414), (.562, s * (y - .004), .414)], .0126, 6))
        parafusos(P, s, viga_y(.515, .278) + .001, [(.516, .279)], .0060); v = viga_y(.551, .279); P("sulco", revolucao([(.0058, s * (v - .004)), (.0072, s * (v - .004)), (.0072, s * (v + .0006)), (.0058, s * (v + .0006))], (.551, 0, .279), n=32)); P("prata", tubo([(.551, s * (v - .012), .279), (.551, s * (v + .0008), .279), (.551, s * (v + .0016), .279)], [.0058, .0058, .0050], 28))          # ponta do eixo que passa na base da viga: redonda e clara nas fotos giro-05 e giro-11 (P91, lote 6)
        # chapa de fixação do motor, com três parafusos, e o suporte em Y (prancha 24)
        C = lado(lambda x, z: .108, s); P("fosco", painel(arredonda([(.812, .640), (.826, .598), (.846, .588), (.862, .600), (.880, .624), (.905, .626), (.926, .640), (.926, .670), (.900, .690), (.850, .668)], .007), C, 0, .008, .0022, .008, tampa=True))
        parafusos(P, s, .1185, [(.842, .607), (.871, .635), (.909, .643)], .0066)
        b = lambda pts, w, t: loft([[(x - w * nx, s * (y + t), z - w * nz), (x + w * nx, s * (y + t), z + w * nz), (x + w * nx, s * (y - t), z + w * nz), (x - w * nx, s * (y - t), z - w * nz)] for x, y, z, nx, nz in pts], .003)
        P("fosco", b([(.911, .112, .650, .97, -.2), (.905, .112, .600, .98, -.15), (.888, .108, .530, .97, -.2), (.876, .100, .470, .97, -.2), (.870, .096, .438, .97, -.2)], .0105, .0055),
          b([(.840, .112, .612, .80, .6), (.862, .110, .575, .80, .6), (.884, .108, .535, .80, .6)], .0085, .005))
        for x, y, z in ((.910, .112, .643), (.842, .112, .607), (.868, .096, .441)):
            P("fosco", tubo([(x, s * (y - .008), z), (x, s * (y + .007), z)], .0135, 28))
        parafusos(P, s, .1025, [(.868, .441)], .0070, .007)


# ---------- motor ----------
EMB = [(.595, .398), (.596, .425), (.605, .449), (.621, .465), (.640, .478), (.671, .486), (.714, .480), (.736, .470), (.758, .455), (.779, .438), (.796, .402), (.785, .367), (.768, .332), (.753, .299), (.740, .293), (.636, .297), (.603, .305), (.588, .335)]
MAG = [(.866, .408), (.861, .430), (.844, .448), (.821, .463), (.796, .469), (.763, .474), (.737, .483), (.722, .480), (.712, .498), (.704, .520), (.693, .521), (.680, .514), (.662, .509), (.651, .492), (.655, .465), (.670, .438), (.673, .418), (.664, .391), (.648, .378), (.614, .364), (.605, .352), (.616, .333), (.660, .318), (.724, .309), (.756, .314), (.789, .322), (.852, .345), (.866, .364)]
MAG_ALTO = [(.845, .410), (.834, .433), (.815, .449), (.800, .447), (.763, .461), (.727, .462), (.711, .476), (.698, .498), (.682, .507), (.668, .502), (.662, .488), (.668, .467), (.680, .439), (.690, .421), (.678, .391), (.663, .374), (.650, .371), (.625, .358), (.621, .351), (.678, .338), (.712, .333), (.755, .337), (.799, .348), (.848, .358), (.858, .370), (.862, .390)]
A_, B_ = R(math.sin(math.radians(9)), 0, math.cos(math.radians(9))), R(math.cos(math.radians(9)), 0, -math.sin(math.radians(9)))          # eixo do cilindro e a perpendicular, no plano xz
CIL = lambda b, y, t: R(.795, 0, .470) + B_ * b + R(0, y, 0) + A_ * t


def motor(P):
    # cárter: miolo fechado entre as duas tampas
    car = [(.600, .330), (.600, .430), (.625, .470), (.700, .492), (.760, .482), (.850, .482), (.872, .440), (.868, .360), (.835, .318), (.790, .290), (.640, .288)]
    P("motor", loft([[(x, y, z) for x, z in car] for y in (-.098, -.092, .086, .092)], .004))
    P("borracha", loft([[(x, y, z) for x, z in ((.560, .560), (.700, .575), (.840, .665), (.840, .745), (.620, .720), (.540, .620))] for y in (-.085, .085)], .010))          # caixa de ar e vão do quadro, escuros atrás da viga
    cilindro(P); direita(P)
    with lugar.corpo("magneto"):
        esquerda(P)
    # motor de partida e corpo de borboleta, atrás do cilindro
    P("motor", tubo([(.680, -.072, .518), (.680, -.066, .518), (.680, .050, .518), (.680, .058, .518)], [.024, .028, .028, .022], 36), tubo([(.680, -.074, .518), (.680, -.079, .518)], [.018, .014], 24))
    P("borracha", tubo([CIL(-.050, 0, .118), CIL(-.085, 0, .128), CIL(-.120, 0, .132)], [.024, .027, .026], 28)); P("motor", tubo([CIL(-.120, 0, .132), CIL(-.165, 0, .136)], .028, 28))
    # trambulador e chapa da embreagem, atrás à direita
    P("prata", loft([[(x, y, z) for x, z in ((.603, .452), (.612, .462), (.655, .488), (.660, .480), (.622, .452), (.612, .443))] for y in (-.122, -.126)], .0008), tubo([(.606, -.124, .456), (.632, -.128, .442)], .0055, 14), tubo([(.624, -.110, .500), (.655, -.124, .483)], .0040, 10))
    P("borracha", tubo([(.625, -.112, .502), (.615, -.105, .530), (.640, -.09, .570)], .0045, 10, 20))


def cilindro(P):
    def bloco(b0, b1, w, t0, t1, c=.004, acab="motor"):
        P(acab, loft([[CIL(b, y, t) for b, y in ((b0, -w), (b1, -w), (b1, w), (b0, w))] for t in (t0, t1)], c))
    bloco(-.050, .050, .058, -.012, .058); bloco(-.053, .053, .063, .052, .060, .002); bloco(-.053, .053, .063, .063, .071, .002)
    bloco(-.050, .052, .060, .070, .150, .006); bloco(-.047, .046, .056, .150, .178, .008); bloco(-.053, .054, .064, -.014, -.004, .002)
    bloco(-.055, .055, .0615, .0595, .0635, .0004, "prata")                                # junta do cabeçote
    for s in (1, -1):
        for b in (-.040, .036):                                          # colunas dos prisioneiros
            P("motor", tubo([CIL(b, .060 * s, -.012), CIL(b, .060 * s, .140), CIL(b, .060 * s, .146)], [.0095, .0095, .007], 18)); P("brilho", tubo([CIL(b, .060 * s, .146), CIL(b, .060 * s, .153)], .006, 6))
        for t0, t1 in ((.004, .048), (.080, .128)):                      # nervuras em X
            for (b0, c0), (b1, c1) in (((-.028, t0), (.024, t1)), ((-.028, t1), (.024, t0)), ((-.002, t0), (-.002, t1))):
                q = lambda b, t: [CIL(b + i * .0016, s * y, t) for i, y in ((-1, .056), (1, .056), (1, .0625), (-1, .0625))]; P("motor", loft([q(b0, c0), q(b1, c1)]))
    # bobina e cabo da vela, lado direito; vela à esquerda
    P("borracha", tubo([(.800, -.066, .572), (.806, -.086, .577), (.810, -.094, .580)], [.018, .018, .013], 24), tubo([(.812, -.090, .582), (.826, -.098, .586), (.838, -.100, .566), (.852, -.100, .549), (.872, -.098, .543), (.905, -.085, .550), (.925, -.06, .575)], .0072, 14, 50), tubo([(.812, -.090, .582), (.822, -.097, .586)], .0105, 16))
    P("borracha", tubo([(.845, .090, .600), (.852, .094, .565), (.838, .096, .545), (.815, .090, .553), (.795, .074, .570), (.786, .058, .580)], .0062, 14, 50)); P("placa_clara", tubo([(.781, .052, .583), (.788, .066, .577)], .0070, 14))
    # saída de escape e flange, à frente; sensor de temperatura
    P("motor", tubo([CIL(.045, 0, .108), CIL(.082, 0, .092)], [.030, .026], 32)); P("fosco", loft([[CIL(b, y, t + b * .2) for y, t in ((-.044, .080), (-.022, .108), (.022, .108), (.044, .080), (.022, .062), (-.022, .062))] for b in (.080, .088)], .001))
    P("motor", tubo([CIL(.040, -.050, .124), CIL(.066, -.062, .134)], .017, 24)); P("prata", tubo([CIL(.066, -.062, .134), CIL(.082, -.068, .140)], [.012, .010], 16))


def direita(P):
    s = -1          # a tampa da embreagem é a peça detalhada da P92: tampa_embreagem(), em casca_ug2.py
    # cárter da frente: tampa da bomba de água, filtro de óleo
    P("motor", painel(arredonda([(.775, .470), (.848, .474), (.876, .452), (.872, .400), (.866, .352), (.835, .325), (.790, .280), (.756, .292), (.772, .340), (.792, .400)], .008), lado(chato(.100), s), 0, .012, .003, .009))
    P("motor", revolucao([(.0005, -.095), (.0270, -.095), (.0270, -.118), (.0250, -.121), (.0195, -.121), (.0185, -.1185), (.0005, -.1185)], (.790, 0, .3160), n=48), *[loft([[(.790 + r * math.cos(g) - w * math.sin(g), y, .316 + r * math.sin(g) + w * math.cos(g)) for r, w in ((.002, -.002), (.0175, -.002), (.0175, .002), (.002, .002))] for y in (-.117, -.1215)]) for g in np.radians((90, 210, 330))])
    P("motor", tubo([(.834, -.098, .388), (.834, -.116, .388), (.834, -.122, .388)], [.0235, .0225, .0150], 32), tubo([(.834, -.112, .391), (.866, -.114, .393)], .0115, 20)); P("prata", tubo([(.872, -.114, .3935), (.879, -.114, .394)], .0136, 20))
    P("borracha", tubo([(.858, -.114, .3925), (.885, -.113, .394), (.907, -.110, .405), (.920, -.106, .430), (.921, -.103, .470), (.925, -.100, .505)], [.0118, .0118, .0118, .0118, .0118, .0118], 18, 40))
    parafusos(P, s, .102, [(.836, .458), (.823, .419), (.859, .417), (.795, .369), (.805, .339), (.773, .292), (.852, .358)], .0056)


def esquerda(P):
    s = 1; S = lado(chato(.102), s); D = (.7530, .3970)
    P("motor", painel(arredonda(MAG, .005), S, 0, .016, .003, .008)); P("motor", painel(arredonda(MAG_ALTO, .008), S, .016, .018, .006, .007))
    P("motor", revolucao([(.0005, .108), (.0665, .108), (.0665, .1262), (.0645, .1298), (.0620, .1305), (.0600, .1285), (.0400, .1272), (.0330, .1300), (.0265, .1338), (.0240, .1345), (.0005, .1345)], (D[0], 0, D[1]), n=84))
    for g in np.radians([8, 80, 152, 224, 296]):                         # cinco nervuras em cunha: nascem no cubo e alargam até a borda
        e, f = R(math.cos(g), 0, math.sin(g)), R(-math.sin(g), 0, math.cos(g)); c = R(D[0], 0, D[1]); q = lambda r, w, h0, h1: [c + e * r + f * k * w + R(0, h, 0) for k, h in ((-1, h0), (1, h0), (.35, h1), (-.35, h1))]
        P("motor", loft([q(.0230, .0026, .125, .1348), q(.0300, .0034, .124, .1352), q(.0590, .0066, .124, .1350), q(.0635, .0062, .124, .1312)], .0006))
    P("prata", revolucao([(.0148, .134), (.0208, .134), (.0208, .1385), (.0148, .1385)], (D[0], 0, D[1]), n=56)); P("brilho", revolucao([(.0005, .130), (.0148, .130), (.0148, .1360), (.0005, .1370)], (D[0], 0, D[1]), n=40))
    # tampa do pinhão: chapa com um arco em relevo, aberto para trás
    pin = [(.591, .490), (.609, .485), (.641, .471), (.659, .456), (.666, .436), (.665, .409), (.655, .391), (.640, .377), (.612, .366), (.575, .350), (.566, .362), (.575, .377), (.581, .404), (.586, .429), (.581, .456), (.582, .480)]
    arco = [(.572, .450), (.606, .4455), (.625, .433), (.631, .418), (.626, .403), (.607, .3945), (.572, .388)]; base = [(.581, .456), (.606, .4455), (.625, .433), (.631, .418), (.626, .403), (.607, .3945), (.577, .3885), (.584, .418)]
    pin = [(a - lugar.MAGNETO[0] * (a < .60), b) for a, b in pin]          # P122: a tampa foi para a frente; a borda de trás continua escondida pela viga
    P("motor", painel(arredonda(pin, .006), S, .016, .030, .005, .0055, [arredonda(base, .004)], tampa=False), painel(arredonda([(.6 + (a - .6) * 1.03, .418 + (b - .418) * 1.05) for a, b in base], .004), S, .0075, .004, .001, .006))
    for a, b in (((.596, .4405), (.612, .4365)), ((.6235, .426), (.6240, .409)), ((.610, .3995), (.593, .3955))):
        P("sulco", tubo([(a[0], .1108, a[1]), (b[0], .1108, b[1])], .0014, 6))
    P("fosco", painel(arredonda([(.691, .306), (.622, .326), (.618, .316), (.687, .296)], .002), lado(chato(.108), s), 0, .010, .0015, .006))          # chapinha do número (sem escrita)
    parafusos(P, s, .104, [(.852, .421), (.797, .461), (.736, .476), (.700, .515), (.651, .478), (.677, .427), (.659, .382), (.609, .361), (.852, .351), (.796, .3285), (.716, .3165), (.660, .3245)])


# ---------- radiador e tampas ----------
def radiador(P):
    u = R(.560, 0, .829); n = R(.829, 0, -.560); c = R(1.004, 0, .5675)          # inclinado: em cima vai para a frente, como o contorno das tampas nas fotos de lado
    q = lambda a, y, h=0.0: c + u * a + R(0, y, 0) + n * h; cx = lambda a0, a1, y0, y1, h0, h1, w=0: loft([[q(a, y, h) for y, h in ((y0, h0), (y1, h0), (y1, h1), (y0, h1))] for a in (a0, a1)], w)
    P("radiador", cx(-.084, .092, -.138, .138, -.012, .001)); P("fosco", cx(-.090, -.080, -.146, .146, -.016, .003, .002), cx(.088, .102, -.146, .146, -.016, .003, .002), *[cx(-.088, .095, y - .008, y + .008, -.016, .003, .002) for y in (-.142, .142)])
    P("fosco", *[cx(a, a + .0028, -.135, .135, .001, .0030) for a in np.arange(-.085, .086, .0095)])
    P("sulco", *[cx(-.088, .088, y, y + .0012, .001, .0016) for y in np.arange(-.130, .131, .0065)])
    P("brilho", tubo([q(0, 0, -.018), q(0, 0, -.040)], .078, 40), tubo([q(0, 0, -.040), q(0, 0, -.062)], .030, 24))          # ventoinha
    from casca_ug2_corpo import grade_radiador
    grade_radiador(P, q)
    cunha = [(.966, .646), (1.094, .652), (1.071, .593), (1.058, .595), (1.027, .604), (1.001, .623)]; placa = [(1.025, .600), (1.061, .583), (1.061, .578), (.968, .478), (.956, .476), (.922, .477), (.915, .489), (.946, .4875), (.962, .499), (1.003, .581), (1.018, .588)]
    tanque = [(.931, .657), (.970, .645), (.952, .596), (.932, .533), (.907, .533), (.909, .554), (.928, .623)]
    f = lambda x, z: .176 - .06 * max(0, x - 1.03) - .05 * max(0, .53 - z)
    for s in (1, -1):
        P("fosco", painel(arredonda(cunha, .003), lado(f, s), .001, .009, .0025, .008), painel(arredonda(placa, .004), lado(f, s), 0, .0075, .0025, .008))          # finas onde as orelhas do defletor passam por trás
        P("fosco", painel([(.9700, .4802), (1.0610, .5780), (1.0610, .5830), (1.0570, .5820), (.9663, .4836)], lado(f, s), -.002, .032, .0012, .008), painel([(1.071, .593), (1.094, .652), (1.088, .652), (1.065, .594)], lado(f, s), -.001, .038, .0012, .008))          # a parede da frente das duas continua funda
        P("fosco", painel([(.965, .649), (1.090, .659), (1.096, .652), (1.092, .649), (.967, .643)], lado(f, s), .0035, .030, .0015, .010))          # friso de cima
        P("fosco", painel(arredonda([(.940, .640), (1.085, .640), (1.050, .580), (.968, .490), (.925, .490)], .004), lado(lambda x, z: f(x, z) - .028, s), 0, .005, .002, .012))          # fundo escuro entre as tampas
        P("motor", painel(arredonda(tanque, .004), lado(lambda x, z: f(x, z) - .022, s), 0, .030, .004, .008)); P("fosco", painel(arredonda([(.934, .628), (.950, .622), (.940, .588), (.924, .588)], .002), lado(lambda x, z: f(x, z) - .018, s), 0, .010, .001, .006))
        parafusos(P, s, .1748, [(.938, .511)], .0062, .0045); parafusos(P, s, .1668, [(.991, .614)], .0062, .0045)          # os dois que atravessam o defletor (P92, casca_ug2.py)


# ---------- quilha ----------
QUILHA = [(.598, .300), (.671, .2875), (.729, .280), (.763, .270), (.790, .276), (.814, .304), (.834, .309), (.868, .349), (.888, .338), (.925, .260), (.897, .256), (.853, .238), (.813, .220), (.786, .204), (.773, .206), (.701, .225), (.653, .236), (.632, .258)]


def quilha(P):
    """Uma lâmina só de cada lado (itens 7 e 8 da prancha 54), da ponta de trás à da frente: crista no meio e triângulo da frente em outro plano."""
    k1 = acima([(.590, .296), (.805, .2335), (.925, .2595)]); k2 = acima([(.80, .316), (.862, .2985), (.930, .256)])
    def y(x, z):
        h = float(k1(x, z)); g = float(k2(x, z)); v = .150 + .06 * min(0, x - .74) - .10 * max(0, x - .84)
        return v - ((.80 * -h) if h < 0 else .16 * h) - (.55 * max(0, g) if x > .79 else 0)
    for s in (1, -1):
        S = lado(y, s); P("fosco", painel(arredonda(QUILHA, .0025), S, 0, .006, .0018, .0045, [circ(.878, .322, .0095, 24), circ(.655, .262, .0095, 24)], tampa=True, linhas=[[(.590, .296), (.805, .2335), (.925, .2595)], [(.80, .316), (.862, .2985), (.930, .256)]])); arv = bvh([painel(arredonda(QUILHA, .0025), S, 0, .001, .0018, .0045)])
        for x, z in ((.878, .322), (.655, .262)):
            v = y(x, z); P("fosco", tubo([(x, s * (v - .014), z), (x, s * (v - .004), z)], .0105, 24)); parafusos(P, s, v - .006, [(x, z)], .0056, .004)
        P("quilha", decalque([(.614, .2935), (.649, .2870), (.729, .2762), (.763, .2662), (.782, .2715), (.895, .2612), (.8045, .2370), (.701, .2705), (.640, .2895)], arv, de_lado(s), .0012, .005)); P("quilha_frente", decalque([(.784, .2745), (.861, .2975), (.915, .2625), (.905, .2595)], arv, de_lado(s), .0012, .005))
    # travessa que segura a quilha (tubo visto no motor de 2025)
    P("brilho", *[tubo([(.632, s * .110, .262), (.655, s * .122, .262), (.74, s * .112, .272), (.84, s * .108, .300), (.870, s * .118, .318)], .0062, 12, 30) for s in (1, -1)])


# ---------- corrente ----------
def corrente(P, cz, raio, y):
    """Elos em oito com pino, no passo de 12,7 mm, entre a coroa e o pinhão; a folga de baixo acompanha a corrente da casca anterior."""
    c1, c2, r2 = R(0, cz), R(.585, .412), .044; d = c2 - c1; L = np.hypot(*d); g = math.atan2(d[1], d[0]); b = math.acos((raio - r2) / L); a0, a1 = g + b, g - b
    p = lambda c, r, a: c + r * R(math.cos(a), math.sin(a)); T = np.linspace
    cam = [p(c1, raio, a) for a in T(a0, a1 + 2 * math.pi, 90)]; ini, fim = p(c1, raio, a1), p(c2, r2, a1)
    cam += [ini + (fim - ini) * t - R(0, .009 * math.sin(math.pi * t)) for t in T(0, 1, 60)[1:]] + [p(c2, r2, a) for a in T(a1, a0 - 0, 40)[1:]] + [p(c2, r2, a0) + (cam[0] - p(c2, r2, a0)) * t for t in T(0, 1, 60)[1:]]
    cam = np.array(cam); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(cam, axis=0), axis=1))]; n = int(round(s[-1] / .0127 / 2) * 2); u = T(0, s[-1], n, endpoint=False); X = np.stack([np.interp(u, s, cam[:, k]) for k in (0, 1)], 1)
    ch, pin = [], []
    for k in range(n):
        a, e = X[k], X[(k + 1) % n]; t = (e - a) / np.linalg.norm(e - a); m = R(-t[1], t[0]); h = np.linalg.norm(e - a); oito = [(-.0055, 0), (-.0040, .0042), (0, .0056), (.0035, .0048), (h / 2, .0030), (h - .0035, .0048), (h, .0056), (h + .0040, .0042), (h + .0055, 0)]; oito += [(q, -w) for q, w in oito[-2:0:-1]]
        pts = [a + t * q + m * w for q, w in oito]; f = .0074 if k % 2 else .0052
        for i in (1, -1):
            ch.append(loft([[(x, y + i * f, z) for x, z in pts], [(x, y + i * (f + .0016), z) for x, z in pts]]))
        pin.append(tubo([(a[0], y - .0100, a[1]), (a[0], y + .0100, a[1])], .0021, 8)); ch.append(tubo([(a[0], y - .0045, a[1]), (a[0], y + .0045, a[1])], .0040, 8))
    P("corrente", junta(*ch)); P("prata", junta(*pin))


# ---------- escapamento ----------
def escape(P):
    """Item 6 da prancha 20 e anúncio do silencioso: caixa baixa arredondada com a torre alta por trás do quadro, dois coxins no topo, e a curva de entrada (item 3)."""
    sec = lambda y, e: [(x, y, z) for x, z in arredonda([(.338 + e, .332 - e), (.343 + e, .295), (.356 + e, .258), (.380 + e, .2115 + e), (.396, .2075 + e), (.552, .2055 + e), (.567 - e, .219 + e), (.582 - e, .252), (.582 - e, .300), (.560 - e, .338 - e), (.360 + e, .342 - e)], .012, 4)]
    P("escape", loft([sec(-.104, .022), sec(-.101, .012), sec(-.094, .004), sec(-.084, 0), sec(.066, 0), sec(.076, .004), sec(.083, .012), sec(.086, .022)]))
    P("escape", loft([sec(y, -.0028) for y in (-.0112, -.0068)]))                          # costura da solda
    t = lambda z, x0, x1, w, y=-.004: [(x, y + v, z + (x - x0) * .10) for x, v in arredonda([(x0, -w), (x1, -w), (x1, w), (x0, w)], .020, 5)]
    P("escape", loft([t(.318, .392, .572, .078), t(.336, .404, .560, .073), t(.350, .418, .543, .064), t(.366, .427, .527, .056), t(.392, .428, .522, .053), t(.440, .424, .514, .052), t(.496, .420, .502, .050), t(.520, .423, .496, .045), t(.531, .432, .486, .034)]))
    for s in (1, -1):                                                    # painel rebaixado em moldura, dos dois lados da torre
        q = [(.442, .388), (.500, .392), (.488, .500), (.434, .496)]; P("escape", tubo([(x, -.004 + s * (.0531 - .018 * (z - .38)), z) for x, z in arredonda(q, .010, 4) + q[:0]] + [(.442, -.004 + s * .0529, .398)], .0028, 8))
        y = -.004 + s * .026; P("fosco", loft([[(x, v, z) for x, z in ((.428, .522), (.437, .550), (.452, .562), (.467, .550), (.478, .526))] for v in (y - .003, y + .003)], .0008)); P("borracha", tubo([(.452, y - .010, .545), (.452, y + .010, .545)], .0135, 28)); P("prata", tubo([(.452, y - .0115, .545), (.452, y + .0115, .545)], .0060, 16))
    P("fosco", tubo([(.505, -.098, .262), (.505, -.110, .262)], .0185, 28)); P("borracha", tubo([(.505, -.106, .262), (.505, -.117, .262)], .0135, 28)); P("prata", tubo([(.505, -.110, .262), (.505, -.1185, .262)], .0060, 16))          # coxim de lado
    # ponteira curta, à direita, com a chapa preta
    P("brilho", tubo([(.366, -.088, .276), (.344, -.098, .272), (.322, -.106, .262), (.312, -.110, .254)], .0148, 26, 20)); P("sulco", tubo([(.3118, -.1101, .2538), (.3104, -.1106, .2527)], .0122, 26))
    P("fosco", loft([[(x, y, z) for x, z in arredonda([(.342, .322), (.346, .270), (.366, .256), (.414, .258), (.426, .290), (.400, .322)], .008, 3)] for y in (-.100, -.111, -.114)]))
    parafusos(P, -1, .1145, [(.394, .299), (.389, .274)], .0055, .004)
    # curva de entrada: engrossa depois da abraçadeira, com emendas em anel (anúncio da curva)
    eixo = [(.572, -.012, .236), (.640, -.010, .232), (.740, -.006, .234), (.810, -.002, .238), (.862, .004, .254), (.900, .010, .292), (.915, .012, .345), (.917, .010, .400), (.914, .006, .455), (.905, .002, .505), (.892, 0, .545), (.880, 0, .566)]
    r = [.0215, .0245, .0245, .0245, .0245, .0240, .0225, .0205, .0195, .0190, .0190, .0190]; P("escape", tubo(eixo, r, 26, 90))
    from casca_ug2_pecas import catmull
    q = catmull(np.c_[np.array(eixo), r], 90)
    for i in (18, 34, 46, 54, 60):
        P("escape", tubo([q[i - 1][:3], q[i][:3], q[i + 1][:3]], [q[i][3], q[i][3] + .0024, q[i][3]], 26))
    P("prata", tubo([(.590, -.012, .235), (.612, -.011, .2335)], .0268, 28), tubo([(.601, -.034, .214), (.601, .012, .214)], .0045, 10), tubo([(.601, -.012, .222), (.601, -.012, .205)], .0085, 12))
    P("prata", tubo([(.915, .030, .440), (.918, .046, .444)], .0088, 6), tubo([(.918, .046, .444), (.920, .062, .448)], .0066, 14)); P("borracha", tubo([(.920, .062, .448), (.915, .080, .470), (.890, .088, .520)], .0035, 8, 16))
    # cavalete lateral recolhido e a sua mola
    P("brilho", tubo([(.575, .112, .262), (.50, .128, .238), (.42, .142, .245), (.330, .150, .262)], [.011, .009, .008, .008], 12, 30), loft([[(.332, y, .276), (.342, y, .266), (.330, y, .232), (.318, y, .240)] for y in (.140, .160)], .004), tubo([(.585, .085, .262), (.585, .125, .262)], .016, 16))
    P("prata", tubo([(.575, .122, .288), (.47, .132, .262)], .0045, 8))


def protetor(P):
    """Barra de aço em volta do motor: sai da chapa de cima, dá a volta por fora e desce em diagonal até o suporte de baixo (giro-01 e giro-02)."""
    c = [(.912, .100, .628), (.913, .175, .627), (.913, .222, .624), (.912, .249, .613), (.910, .263, .592), (.907, .263, .570), (.903, .250, .546), (.895, .220, .510), (.884, .168, .456), (.879, .142, .436), (.873, .100, .428)]
    P("protetor", *[tubo([(x, s * y, z) for x, y, z in c], .0125, 22, 90) for s in (1, -1)])


def pedal(P):
    """Pedal do freio traseiro: braço fino que sai do eixo sob a pedaleira e acaba antes da quilha (giro-05)."""
    a = lambda x, y, z, w, h: [(x, y - w, z - h), (x, y + w, z - h), (x, y + w, z + h), (x, y - w, z + h)]
    P("brilho", tubo([(.4215, -.116, .3060), (.4215, -.1706, .3060)], .0132, 28), loft([a(.4215, -.122, .3060, .005, .013), a(.480, -.140, .2960, .005, .009), a(.545, -.163, .303, .005, .007), a(.590, -.170, .314, .005, .006)], .003), loft([a(.577, -.186, .315, .020, .006), a(.606, -.188, .316, .020, .006)], .003))
    parafusos(P, -1, .1700, [(.4215, .3060)], .0060, .004)          # o eixo é o tubo do suporte direito (casca_ug2_pes.TUBO_D)


CHAPA_SUB = {1: [(.3116, .6928), (.4052, .6500), (.4740, .6150), (.4820, .6000), (.4820, .5750), (.4679, .5641), (.4366, .5621), (.4131, .5894), (.3720, .5980), (.3450, .5980), (.3156, .6244), (.3000, .6439), (.2941, .6693)],
             -1: [(.3116, .6928), (.4052, .6500), (.4740, .6150), (.4820, .6000), (.4820, .5750), (.4679, .5641), (.4366, .5621), (.4131, .5894), (.3750, .5970), (.3520, .6000), (.3490, .6300), (.3180, .6345), (.3000, .6470), (.2941, .6693)]}          # à direita, acaba acima do reservatório do amortecedor desenhado


def sob_a_tampa(P):
    """P95: o que se vê por baixo e pela fresta da tampa lateral: fundo escuro entre ela e a viga e a chapa do subquadro em que o suporte do garupa se prende (contorno da giro-05; profundidade suposta)."""
    for s in (1, -1):
        P("fosco", painel([(.490, .545), (.522, .566), (.600, .615), (.700, .674), (.760, .710), (.800, .738), (.838, .752), (.838, .790), (.775, .775), (.760, .740), (.700, .705), (.600, .655), (.490, .590)], lado(chato(.1045), s), 0, .008, .001, .025, tampa=True))
        P("fosco", painel(arredonda(CHAPA_SUB[s], .006), lado(chato(.1120), s), 0, .008, .0015, .018, [arredonda([(.3068, .6547), (.3165, .6537), (.3165, .6362), (.3078, .6391)], .002)] if s > 0 else [], tampa=True))
        with lugar.corpo(None):
            P("fosco", painel([(.285, .725), (.330, .715), (.480, .715), (.520, .728), (.640, .775), (.650, .800), (.635, .822), (.585, .795), (.540, .775), (.330, .765), (.285, .785)], lado(chato(.0990), s), 0, .006, .001, .025, tampa=True))          # fundo escuro sob o banco, que fecha a fresta entre ele e a aba da tampa
            P("fosco", *[tubo([(x, s * .106, z), (x, s * y, z)], .0085, 20) for x, y, z in ((.3543, .1215, .6237), (.4472, .1215, .5742))])          # pinos dos dois olhais do suporte do garupa (casca_ug2_pes.OLHAIS_G), que não anda com o quadro
        P("fosco", tubo([(.4778, s * .104, .5755), (.4778, s * .1332, .5755)], .0049, 16)); parafusos(P, s, .1335, [(.4778, .5755)], .0050, .004)          # parafuso de baixo da tampa (M6 suposto), que aparece na giro-11


def tudo(P, cz):
    pedal(P)
    with lugar.corpo("quadro"):
        protetor(P); sob_a_tampa(P); quadro(P); motor(P); radiador(P); quilha(P)
    with lugar.corpo("escape"):
        escape(P)
