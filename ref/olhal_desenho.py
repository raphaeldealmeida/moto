"""P05 · Onde o amortecedor prende na balança, lido nos desenhos de computador da peça, e a rigidez da mola lida em fotos.

Uso: python3 ref/olhal_desenho.py   (só biblioteca padrão; imprime mediana e faixa de 90 %)

Desenho: as bordas paralelas continuam paralelas (o vetor entre os dois pivôs e o vetor entre os dois rasgos do eixo têm a
mesma inclinação), então a projeção é ortográfica e basta conhecer um comprimento: o da balança (0,553 m
na época da P05; a P111 o pôs em 0,571, 3 % a mais, o que mudaria o olhal em 3 %, bem dentro da faixa dele).
Hipóteses: a vertical da moto é a vertical do desenho; a linha pivô-eixo desce de 0 a 0,15 rad para trás; o suporte fica no
meio da moto, com até 20 mm de desvio. As três figuras parecem o mesmo modelo de computador: não são fontes independentes.

Mola: k = G d^4 / (8 D^3 n). Escala pelo comprimento entre olhais (monoshock.comprimento, 0,29 a 0,34 m).
"""
import math
import random

# Pontos em pixels da imagem ampliada: pivô esquerdo e direito, rasgo do eixo esquerdo e direito, furo do suporte esquerdo e direito.
DESENHOS = {
    "BikeAparts (JL122013)": ([(124, 285), (241, 243), (419, 500), (597, 435), (304, 283), (331, 273.6)], 1.5),
    "99rpm (JL122013)": ([(218.5, 349.5), (317.5, 312.5), (467, 535), (620, 479), (370.5, 349), (393.5, 340.5)], 2.0),
    "Prancha 26 da UG2 (DT122029)": ([(75, 180), (308, 95), (660, 611), (1028, 480), (433, 180), (485, 163)], 5.0),
}
# Arame e diâmetro médio, em fração da distância entre olhais. O arame da frente aparece maior e o de trás menor (perspectiva).
# De 9 a 10 voltas à vista; 6 a 8,5 trabalham (as das pontas apoiam).
MOLAS = {"JL122006, em pé (Promart)": ((0.036, 0.042), (0.200, 0.215)), "JL122006, deitado (Mercado Livre)": ((0.033, 0.041), (0.195, 0.212))}
L_BALANCA = (0.54, 0.553, 0.57)


def olhal(p, L, teta, lateral):
    pe, pd, re, rd, fe, fd = p
    meio = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    P, R, F = meio(pe, pd), meio(re, rd), meio(fe, fd)
    ro = (pd[1] - pe[1] + rd[1] - re[1]) / (pd[0] - pe[0] + rd[0] - re[0])
    vx, vy, c, s = R[0] - P[0], R[1] - P[1], math.cos(teta), math.sin(teta)
    a, k = vx / (L * c), vx / L
    for _ in range(200):
        b = (vy / L - s * k) / c
        c2 = -a * b / ro
        k = 0.5 * k + 0.5 * math.sqrt(max(1.0, a * a + c2 * (1 - ro * ro) - b * b))
    cy = math.sqrt(c2)
    dx, dy = F[0] - P[0] - lateral * cy, F[1] - P[1] - lateral * cy * ro
    u = dx / a
    w = (dy - u * b) / k
    return u * c + w * s, u * s - w * c, math.hypot(pd[0] - pe[0], pd[1] - pe[1]) / math.hypot(cy, cy * ro)


def resumo(v):
    v = sorted(v)
    return v[len(v) // 2], v[int(0.05 * len(v))], v[int(0.95 * len(v))]


def rigidez(d, D, n, G=79.3e9):
    return G * d ** 4 / (8 * D ** 3 * n)


if __name__ == "__main__":
    rnd = random.Random(5)
    todos_b, todos_h = [], []
    for nome, (p, e) in DESENHOS.items():
        bs, hs, ws = [], [], []
        for _ in range(4000):
            q = [(x + rnd.uniform(-e, e), y + rnd.uniform(-e, e)) for x, y in p]
            b, h, w = olhal(q, rnd.triangular(L_BALANCA[0], L_BALANCA[2], L_BALANCA[1]), rnd.uniform(0, 0.15), rnd.uniform(-0.02, 0.02))
            bs.append(b), hs.append(h), ws.append(w)
        todos_b += bs; todos_h += hs
        print(nome, "| distância %.3f (%.3f a %.3f)" % resumo(bs), "| altura %.3f (%.3f a %.3f)" % resumo(hs), "| entre pivôs %.3f (%.3f a %.3f) m" % resumo(ws))
    print("juntas | distância %.3f (%.3f a %.3f)" % resumo(todos_b), "| altura %.3f (%.3f a %.3f)" % resumo(todos_h))
    ks = {n: [] for n in MOLAS}
    for nome, (d, D) in MOLAS.items():
        for _ in range(20000):
            L = rnd.uniform(0.29, 0.34)
            ks[nome].append(rigidez(rnd.uniform(*d) * L, rnd.uniform(*D) * L, rnd.uniform(6, 8.5)) / 1000)
        print("mola,", nome, "| %.0f N/mm (%.0f a %.0f)" % resumo(ks[nome]))
    print("mola, juntas | %.0f N/mm (%.0f a %.0f)" % resumo(sum(ks.values(), [])))
    print("arame para dar 457 N/mm, com D = 63 mm e 7 voltas: %.1f mm" % (1000 * (457e3 * 8 * 0.063 ** 3 * 7 / 79.3e9) ** 0.25))
