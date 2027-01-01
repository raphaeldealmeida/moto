"""P111: largura e lugar da balança, medidos nas fotos do giro com as câmeras da P122, e as proporções de cima pela foto da peça solta. Só leitura.

Uso: blender -b --python ref/blender/medir_balanca.py -- casca.json saida.json      (casca.json: saída de medir_casca.py)
Braço esquerdo: cantos da etiqueta colada na face de fora e canto da ponta, em quatro fotos (09 a 12). Braço direito: a borda de cima da face de fora, uma reta vista em três fotos (04 a 06).
Milímetros, no referencial da moto: x para a frente, y para a esquerda, z do chão.
"""
import json
import os
import sys

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(AQUI, "../casca"), AQUI]
from camera_fotos import projetar  # noqa: E402
from medir_corrente import volta  # noqa: E402

REC = {"giro-09": (6, (430, 420)), "giro-10": (6, (500, 420)), "giro-11": (7, (720, 440)), "giro-12": (6, (600, 420)), "giro-04": (6, (150, 400)), "giro-05": (6, (190, 410)), "giro-06": (6, (240, 420))}
PONTOS = {                                                              # pixels do recorte ampliado
    "etiqueta, canto da frente, em cima": {"giro-09": (942, 325), "giro-10": (935, 345), "giro-11": (15, 170), "giro-12": (965, 300)},
    "etiqueta, canto da frente, embaixo": {"giro-09": (932, 437), "giro-10": (925, 452), "giro-11": (8, 285), "giro-12": (955, 395)},
    "etiqueta, degrau de baixo": {"giro-09": (1097, 527), "giro-10": (1165, 537), "giro-11": (330, 370), "giro-12": (1210, 487)},
    "etiqueta, canto de trás, embaixo": {"giro-09": (1278, 583), "giro-10": (1415, 588), "giro-11": (660, 412), "giro-12": (1470, 503)},
    "etiqueta, canto de trás, em cima": {"giro-09": (1293, 420), "giro-10": (1433, 432), "giro-11": (680, 243), "giro-12": (1486, 362)},
    "ponta do braço, em cima": {"giro-09": (1585, 500), "giro-10": (1812, 500), "giro-11": (1150, 297), "giro-12": (1832, 402)},
}
BORDA = {"giro-04": [(250, 373), (1080, 262)], "giro-05": [(300, 332), (1160, 205)], "giro-06": [(390, 378), (1180, 245)]}
px = lambda n, p: np.array(REC[n][1]) + np.array(p) / REC[n][0]


def triangula(L, cam):
    """Ponto (m) que melhor explica as leituras; devolve também a sobra em pixels."""
    P = np.array([.3, .14, .35])
    f = lambda P: np.concatenate([projetar(P[None], cam[n])[0] - uv for n, uv in L.items()])
    for _ in range(12):
        r = f(P); J = np.stack([(f(P + d) - r) / 1e-5 for d in np.eye(3) * 1e-5], 1); P = P - np.linalg.lstsq(J, r, rcond=None)[0]
    return P, float(np.sqrt((f(P) ** 2).mean()))


def borda(cam, ruido=None):
    """Plano y em que a borda de cima do braço direito é a mesma reta nas três fotos."""
    R = {n: np.array([px(n, p) for p in v]) + (0 if ruido is None else ruido.normal(0, .5, (2, 2))) for n, v in BORDA.items()}; xs = np.array([.12, .33]); m = None
    for y in np.arange(-.19, -.09, .0005):
        z = []
        for n, uv in R.items():
            w = volta(cam[n], uv, y); z.append(w[0, 1] + (w[1, 1] - w[0, 1]) * (xs - w[0, 0]) / (w[1, 0] - w[0, 0]))
        e = np.std(z, 0).sum(); m = (e, y, np.mean(z, 0)) if m is None or e < m[0] else m
    return m


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]; J = json.load(open(a[0])); C = {n: np.array(c) for n, c in J["cameras"].items()}; S = [{n: np.array(c) for n, c in s["cameras"].items()} for s in J["sorteio"]]; g = np.random.default_rng(111); fim = {}
    for k, L in PONTOS.items():
        L = {n: px(n, p) for n, p in L.items()}; P, e = triangula(L, C); Z = np.array([triangula({n: p + g.normal(0, .5, 2) for n, p in L.items()}, c)[0] for c in S]); d = 2 * Z.std(0); fim[k] = [(P * 1000).round(1).tolist(), (d * 1000).round(1).tolist()]; print(f"{k:38s} {(P * 1000).round(1)} ± {(d * 1000).round(1)}  sobra {e:.2f} px")
    e, y, z = borda(C); Y = [borda(c, g)[1] for c in S]; fim["borda direita"] = [y * 1000, 2000 * float(np.std(Y))]; print(f"braço direito, borda de cima: y {y * 1000:.1f} ± {2000 * np.std(Y):.1f}; z {z[0] * 1000:.1f} em x 120 e {z[1] * 1000:.1f} em x 330; discordância {e * 1000:.1f} mm")
    p, v = np.array(J["pontos"]["pivo"]["m"]) * 1000, J["pneus"]; zt = 306.9 + v["raio_t"]; w = zt + (v["raio_d"] - v["raio_t"]) * p[0] / 1363; L = np.hypot(p[0], p[2] - zt); print(f"pivô: x {p[0]:.1f}, z {p[2]:.1f} do chão, {p[2] - w + 306.9:.1f} contado dos eixos; do eixo da roda ao pivô {L:.1f} mm, ângulo {np.arctan2(p[2] - zt, p[0]):.4f} rad"); fim["pivô"] = [p.round(1).tolist(), float(L)]
    json.dump(fim, open(a[1], "w"), ensure_ascii=False, indent=1)
