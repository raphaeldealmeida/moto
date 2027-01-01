"""P112: lugar da bomba d'água e do cilindro mestre dianteiro, pelas fotos do giro da UG2 com as câmeras da P122. Só leitura.

Uso: blender -b --python ref/blender/medir_bomba_mestre.py -- casca.json saida.json      (casca.json: saída de medir_casca.py)
Bomba: cabeças dos cinco parafusos da tampa, nas fotos 03 a 06. Tubo de entrada: meio dele, no olho. Mestre: cabeça do parafuso da mangueira e meio do
alto do reservatório, nas fotos 04 e 12, uma de cada lado; supõe o guidão reto.
Conferência, que não entra em conta: dois parafusos da tampa da embreagem. Milímetros: x para a frente, y para a esquerda, z contado dos eixos das rodas (306,9 no de trás).
"""
import json
import os
import sys

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(AQUI, "../casca"), AQUI]
from camera_fotos import projetar  # noqa: E402

# Leituras nos recortes de 6 vezes (5 no mestre), em pixels da montagem: (fator da montagem vista, [(coluna, linha), canto do recorte])
A = 2064 / 2000
REC = {"b": (A, 840, {"giro-03": ((0, 0), (440, 400)), "giro-04": ((1, 0), (520, 380)), "giro-05": ((0, 1), (530, 390)), "giro-06": ((1, 1), (560, 380))}),
       "m": (2024 / 1941, 650, {"giro-04": ((0, 0), (580, 60)), "giro-12": ((1, 2), (300, 50))}),
       "t": (2064 / 1932, 1020, {"giro-04": ((0, 0), (540, 330)), "giro-05": ((1, 0), (560, 330)), "giro-06": ((0, 1), (590, 330)), "giro-07": ((1, 1), (620, 330))})}
PONTOS = {
    "bomba, de cima atrás": ("b", {"giro-03": (598, 299), "giro-04": (1327, 413), "giro-05": (587, 1106), "giro-06": (1633, 1285)}),
    "bomba, de cima na frente": ("b", {"giro-03": (665, 308), "giro-04": (1426, 422), "giro-05": (693, 1110), "giro-06": (1738, 1290)}),
    "bomba, de baixo atrás": ("b", {"giro-04": (1247, 565), "giro-05": (504, 1253)}),
    "bomba, de baixo na frente": ("b", {"giro-03": (648, 488), "giro-04": (1402, 605), "giro-05": (675, 1284), "giro-06": (1716, 1476)}),
    "bomba, o mais alto": ("b", {"giro-05": (622, 988), "giro-06": (1675, 1160)}),
    "tampa da embreagem, frente": ("b", {"giro-03": (422, 345), "giro-04": (1165, 465), "giro-05": (491, 1160), "giro-06": (1598, 1343)}),
    "tampa da embreagem, frente embaixo": ("b", {"giro-03": (378, 495), "giro-04": (1102, 617), "giro-05": (427, 1313), "giro-06": (1530, 1503)}),
    "emblema": ("b", {"giro-03": (143, 322), "giro-05": (153, 1162), "giro-06": (1307, 1333)}),
    "mestre, cabeça do parafuso da mangueira": ("m", {"giro-04": (478, 287), "giro-12": (1062, 1612)}),
    "mestre, meio do alto do reservatório": ("m", {"giro-04": (376, 187), "giro-12": (1046, 1532)}),
    "tubo da bomba, na boca": ("t", {"giro-04": (305, 752), "giro-05": (1497, 683), "giro-06": (610, 1765)}),
    "tubo da bomba, na curva": ("t", {"giro-04": (385, 735), "giro-05": (1590, 665), "giro-06": (690, 1745)}),
    "tubo da bomba, na abraçadeira": ("t", {"giro-04": (435, 640), "giro-05": (1650, 560), "giro-06": (715, 1645)}),
    "mangueira, perto do radiador": ("t", {"giro-04": (445, 560), "giro-05": (1655, 500)}),
}


def px(q, n, p):
    f, alt, R = REC[q]; (c, l), canto = R[n]; e = 5 if q == "m" else 6; larg = 1000 if q == "m" else 1020
    return np.array([(p[0] * f - 6 - c * (larg + 12)) / e + canto[0], (p[1] * f - 6 - l * (alt + 12)) / e + canto[1]])


def triangula(L, cam, P0):
    P = np.array(P0, float)
    f = lambda P: np.concatenate([projetar(P[None], cam[n])[0] - uv for n, uv in L.items()])
    for _ in range(20):
        r = f(P); J = np.stack([(f(P + d) - r) / 1e-5 for d in np.eye(3) * 1e-5], 1); P = P - np.linalg.lstsq(J, r, rcond=None)[0]
    return P, float(np.sqrt((f(P) ** 2).mean()))


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]; J = json.load(open(a[0])); C = {n: np.array(c) for n, c in J["cameras"].items()}; S = [{n: np.array(c) for n, c in s["cameras"].items()} for s in J["sorteio"]]; g = np.random.default_rng(112); fim = {}
    v = J["pneus"]; print("fotos com câmera:", sorted(C))
    def dos_eixos(P):
        x, y, z = P * 1000; zt = 306.9 + v["raio_t"]; return np.array([x, y, z - (zt + (v["raio_d"] - v["raio_t"]) * x / 1363) + 306.9])
    for k, (q, L) in PONTOS.items():
        L = {n: px(q, n, p) for n, p in L.items() if n in C}; P0 = (1.05, -.2, .95) if q == "m" else (.8, -.12, .35)
        if len(L) < 2:
            print(k, "sem câmera"); continue
        P, e = triangula(L, C, P0); Z = np.array([triangula({n: p + g.normal(0, .5, 2) for n, p in L.items()}, c, P0)[0] for c in S]); d = 2000 * Z.std(0); P = dos_eixos(P)
        fim[k] = {"mm": P.round(1).tolist(), "faixa": d.round(1).tolist(), "sobra_px": round(e, 2), "fotos": len(L)}; print(f"{k}: {P.round(1)} ± {d.round(1)}; sobra {e:.2f} px em {len(L)} fotos")
    json.dump(fim, open(a[1], "w"), ensure_ascii=False, indent=1)
