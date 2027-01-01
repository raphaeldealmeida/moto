"""P131 · O caracol do esticador da corrente (JL122001 e JL122009): contorno, riscos e pino, num lugar só, para a casca e para a balança.

Forma lida nas fotos do anúncio (lab/public/catalogo/fotos/JL122001-esticador-ml-1.webp e -2.webp); montagem na nota de treinamento da FI (p. 30 do PDF) e nas fotos 05 e 11 do giro da UG2.
O tamanho é suposto: proporção de foto de anúncio, na escala da casca. Nada medido.
Sem Blender nem numpy. Metros; g em graus: 0 = frente da moto, 90 = cima, 180 = trás. O lado direito é o espelho do esquerdo.
A casca (casca_ug2_detalhe.esticador) ainda traz os mesmos números escritos lá; lab/test/esticador.test.ts acusa se as duas formas se separarem.
"""
import math

ESPIRAL = ((0, 45, 90, 135, 180, 225, 268), (.0232, .0258, .0310, .0358, .0398, .0440, .0465))          # raio da borda, que cresce conforme gira
GARRA = ((275, .0447), (283, .0415), (299, .0425), (308, .0425), (314, .0405), (309, .0385), (301, .0345), (293, .0300), (288, .0245), (291, .0205), (302, .0190), (325, .0190), (345, .0205))
NUMEROS = 50                                                            # riscos na peça, um por número; os pares vêm escritos
PASSO, ULTIMO = 6.5, 268                                                # graus entre riscos e onde fica o 50
MARCA = 10                                                              # número que o desenho põe no pino, dos dois lados (suposto)


def _interpola(g, xs, ys):
    if g <= xs[0]:
        return ys[0]
    for a, b, ya, yb in zip(xs, xs[1:], ys, ys[1:]):
        if g <= b:
            return ya + (yb - ya) * (g - a) / (b - a)
    return ys[-1]


def raio(g):
    """Raio da espiral, sem a onda, de 0 a 268 graus."""
    return _interpola(g, *ESPIRAL)


def borda(g):
    """O mesmo, também no trecho estreito antes do zero (até -69 graus), que vem depois da garra."""
    return raio(g) if g >= 0 else _interpola(g, (-69, -58, -35, -15, 0), (.0205, .0190, .0190, .0205, .0232))


def grau(n):
    """Direção do risco de número n."""
    return ULTIMO - PASSO * (NUMEROS - n)


def onda_casca(g):
    return .00028 * math.cos(math.radians(g) * 60)


def onda_funda(g):
    """Da foto: um vale em cada risco, onde o pino assenta, e uma crista no meio; funda do lado largo, quase lisa do lado estreito."""
    u = (g - ULTIMO) / PASSO; return -_interpola(raio(g), (.026, .034, .0465), (.0001, .0004, .0009)) * math.cos(math.pi * (u - round(u)))


def ponto(g, r, cz=0.0):
    return (r * math.cos(math.radians(g)), cz + r * math.sin(math.radians(g)))


def contorno(cz=0.0, onda=onda_casca, passo=1.5, entre=0):
    """Volta fechada de (x, z): a espiral e a garra do encosto. Com os valores de fábrica, é o da casca, ponto a ponto.
    `entre`: pontos a mais entre dois da garra, numa curva que passa por todos."""
    n = int(ULTIMO / passo + .05) + 1
    volta = [ponto(k * passo, raio(k * passo) + onda(k * passo), cz) for k in range(n)]; garra = [ponto(g, r, cz) for g, r in GARRA]
    if not entre:
        return volta + garra
    q = [volta[-2], volta[-1]] + garra + [volta[0], volta[1]]; f = []
    for a, b, c, d in zip(q, q[1:], q[2:], q[3:]):                         # Catmull-Rom centrípeta: não faz laço na ponta fina
        t = [0.0]
        for m, o in ((a, b), (b, c), (c, d)):
            t.append(t[-1] + max(1e-5, math.hypot(o[0] - m[0], o[1] - m[1])) ** .5)
        mist = lambda p, r, t0, t1, x: tuple((p[i] * (t1 - x) + r[i] * (x - t0)) / (t1 - t0) for i in (0, 1))
        for k in range(1, entre + 2):
            x = t[1] + (t[2] - t[1]) * k / (entre + 1); A, B, C = mist(a, b, t[0], t[1], x), mist(b, c, t[1], t[2], x), mist(c, d, t[2], t[3], x)
            f.append(mist(mist(A, B, t[0], t[2], x), mist(B, C, t[1], t[3], x), t[1], t[2], x))
    return volta + f[:-1]


def gira(pontos, graus):
    c, s = math.cos(math.radians(graus)), math.sin(math.radians(graus)); return [(c * x - s * z, s * x + c * z) for x, z in pontos]


def distancia(p, volta):
    """Do ponto à linha do contorno."""
    d = 9.0
    for (ax, az), (bx, bz) in zip(volta, volta[1:] + volta[:1]):
        ux, uz = bx - ax, bz - az; q = ux * ux + uz * uz; t = max(0, min(1, ((p[0] - ax) * ux + (p[1] - az) * uz) / q)) if q else 0
        d = min(d, math.hypot(p[0] - ax - t * ux, p[1] - az - t * uz))
    return d


def pino(volta, r, folga=.0001):
    """Quanto à frente do eixo fica o centro do pino de raio r, na altura do eixo, encostado na borda."""
    b = .08                                                             # de fora para dentro: b não toca, a toca
    while distancia((b - .0005, 0), volta) > r + folga:
        b -= .0005
    a = b - .0005
    while b - a > 1e-7:
        m = (a + b) / 2
        if distancia((m, 0), volta) > r + folga:
            b = m
        else:
            a = m
    return b
