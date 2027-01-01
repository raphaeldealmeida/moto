"""P121 e P111: linha da corrente, pinhão e eixo de saída do câmbio, medidos nas fotos do giro da UG2 (lado esquerdo) e em duas fotos do motor solto. Só leitura.

Uso: 1) blender -b --python ref/blender/medir_casca.py -- casca.json        (câmeras da P122, só pelos pneus e pela carroceria)
     2) blender -b --python ref/blender/medir_corrente.py -- casca.json saida.json
Referencial da moto, em mm: x para a frente a partir do contato do pneu traseiro, y para a esquerda, z do chão.

A corrente é a régua: as pontas dos pinos aparecem nas fotos 09 a 12, uma a cada 15,875 mm. O laço tem forma conhecida: círculo da coroa de 40 dentes (raio 101,2 mm, com o centro no
eixo da roda), dois trechos quase retos que cedem com o peso, e o pinhão de 14 dentes (raio 35,7 mm) à distância da corrente de 108 elos. Ficam livres: o ângulo entre o eixo da roda e o pinhão,
a distância das pontas dos pinos ao meio da moto e a barriga de cada trecho. As câmeras não entram no ajuste; cada foto só pode andar cerca de 1 pixel inteira.
Conferências, que não entram: a distância e o raio da coroa soltos, e o passo dos pinos.
"""
import json
import math
import os
import sys

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(AQUI, "../casca"), AQUI]
from camera_fotos import ler_alfa, projetar  # noqa: E402

RAIZ = os.path.join(AQUI, "../.."); FATO = {f["id"]: f["valor"] for f in json.load(open(os.path.join(RAIZ, "dados/fatos.json"), encoding="utf-8"))["fatos"]}
PASSO = FATO["corrente.passo"]; RC, RP = (PASSO / 2 / math.sin(math.pi / n) for n in (40, 14)); C0 = FATO["trans.distancia_pinhao_coroa"]

# Pontas dos pinos, lidas em recortes ampliados: (escala, canto do recorte, trecho de baixo, coroa, trecho de cima). Cada leitura é depois levada ao centro do brilho.
LIDO = {
    "giro-11": [(8, (560, 420), [(546, 659), (610, 677), (673, 692), (737, 708), (801, 723), (866, 739), (930, 754), (995, 771), (1058, 785), (1122, 800), (1187, 816), (1252, 829), (1317, 843), (1381, 856), (1446, 869), (1511, 881), (1576, 892)], [],
                 [(365, 112), (429, 117), (494, 121), (560, 122), (1221, 173), (1287, 175), (1352, 177), (1418, 180)]),
                (7, (720, 440), [(145, 617), (202, 628), (259, 640), (315, 650), (372, 659), (429, 669), (487, 678), (545, 689), (602, 698), (659, 709), (716, 717)],
                 [(890, 737), (948, 736), (1006, 725), (1061, 705), (1111, 678), (1158, 644), (1199, 602), (1231, 556), (1258, 502), (1275, 446), (1283, 389), (1281, 331), (1270, 273), (1252, 219), (1224, 170), (1190, 125), (1149, 87), (1099, 54), (1046, 32)], [])],
    "giro-12": [(6, (600, 420), [(544, 572), (588, 584), (629, 596), (673, 607), (715, 619), (758, 630), (801, 639), (931, 668), (976, 679), (1017, 687), (1060, 696), (1103, 704), (1147, 713), (1191, 719), (1234, 729), (1277, 736), (1320, 745), (1363, 752), (1406, 757), (1450, 763)],
                 [(1578, 778), (1621, 776), (1664, 767), (1705, 748), (1744, 724), (1778, 694), (1806, 658), (1830, 616), (1850, 570), (1862, 521), (1867, 471), (1868, 421), (1859, 373), (1847, 326), (1826, 285), (1801, 247), (1769, 213), (1733, 188)],
                 [(330, 123), (375, 125), (419, 128), (463, 134), (908, 161), (952, 163), (996, 164), (1041, 168), (1306, 162), (1349, 160), (1394, 156), (1438, 154), (1482, 152)])],
    "giro-10": [(6, (500, 420), [(394, 552), (437, 568), (481, 583), (523, 597), (566, 612), (610, 627), (654, 640), (697, 655), (741, 669), (785, 683), (829, 697), (872, 711), (917, 725), (961, 735), (1006, 747), (1051, 760), (1095, 772), (1139, 783), (1183, 796), (1228, 808), (1274, 819), (1319, 830), (1365, 841), (1410, 851), (1456, 861), (1502, 871)],
                 [(1962, 738), (1934, 785), (1902, 823), (1865, 856), (1824, 881), (1777, 895), (1843, 258), (1881, 287), (1916, 322), (1944, 365), (1970, 413)],
                 [(390, 138), (433, 143), (476, 146), (519, 152), (970, 196), (1016, 201), (1062, 205), (1432, 212), (1475, 212), (1521, 211)])],
    "giro-09": [(6, (430, 420), [(583, 532), (615, 549), (645, 564), (677, 578), (707, 593), (738, 607), (772, 622), (804, 636), (836, 656), (868, 670), (900, 685), (934, 700), (966, 714), (1000, 727), (1032, 741), (1065, 754), (1099, 767), (1130, 779), (1163, 792), (1197, 804), (1230, 816), (1263, 828), (1297, 839), (1331, 851), (1365, 862), (1400, 872), (1434, 883), (1469, 892)],
                 [(1573, 913), (1607, 907), (1638, 889), (1669, 864), (1698, 832), (1724, 792), (1745, 744), (1761, 693), (1770, 637), (1775, 580), (1774, 523), (1768, 466), (1755, 413), (1739, 362), (1715, 317), (1688, 277), (1660, 247)],
                 [(583, 110), (612, 117), (641, 123), (670, 128), (1010, 178), (1042, 183), (1322, 194), (1352, 196), (1384, 197), (1415, 197)])],
}
FOTOS = sorted(LIDO)


def brilho(img, p, r=2.2, n=4):
    """Centro do brilho em volta de p (px)."""
    p = np.array(p, float); h, w = img.shape
    for _ in range(n):
        i, j = int(p[0]), int(p[1]); xs, ys = np.meshgrid(np.arange(i - 3, i + 4), np.arange(j - 3, j + 4)); v = img[np.clip(ys, 0, h - 1), np.clip(xs, 0, w - 1)]
        k = np.hypot(xs + .5 - p[0], ys + .5 - p[1]) < r; m = np.clip(v - np.median(v), 0, None) ** 1.5 * k
        if m.sum() < 1e-6:
            return p
        p = np.array([(m * (xs + .5)).sum(), (m * (ys + .5)).sum()]) / m.sum()
    return p


def leituras():
    """[(foto, trecho 0/1/2, u, v)]: 0 baixo, 1 coroa, 2 cima; e quanto o centro do brilho andou."""
    o, andou = [], []
    for i, n in enumerate(FOTOS):
        q = ler_alfa(os.path.join(RAIZ, f"lab/public/pecas/ug2/{n}.png")); img = (q[..., :3] * q[..., 3:]).mean(2) + 0 * q[..., 3]
        for esc, canto, *T in LIDO[n]:
            for t, pts in enumerate(T):
                for a, b in pts:
                    p0 = np.array([canto[0] + a / esc, canto[1] + b / esc]); p = brilho(img, p0); d = np.hypot(*(p - p0)); andou.append(d); p = p0 if d > 1.2 else p; o.append((i, t, *p))
    return np.array(o), np.array(andou)


def volta(c, uv, y):
    """Pixels -> (x, z) em m, no plano lateral y (Newton, todos de uma vez)."""
    P = np.tile([.3, y, .35], (len(uv), 1))
    for _ in range(8):
        f = projetar(P, c); J = np.stack([(projetar(P + d, c) - f) / 1e-4 for d in (np.array([1e-4, 0, 0]), np.array([0, 0, 1e-4]))], 2); s = np.linalg.solve(J, (uv - f)[..., None])[..., 0]; P[:, 0] += s[:, 0]; P[:, 2] += s[:, 1]
    return P[:, [0, 2]]


NOMES = ["ângulo", "y dos pinos", "barriga de baixo", "barriga de cima", "coroa x", "coroa z", "distância", "raio da coroa"]; N0 = np.array([.15, .125, .005, .005, 0, 0, 0, 0]); HP = np.array([.002, .002, .001, .001, .001, .001, .002, .001])


def desvio(q, O, cam, eixo, C):
    """Distância (px) de cada pino à linha do laço, projetada. O erro é medido no plano da corrente, com a escala local da foto."""
    b, y, f0, f1, dx, dz, dc, dr = q[:8]; uv = O[:, 2:] - q[8:].reshape(-1, 2)[O[:, 0].astype(int)]; r = np.empty(len(O)); A = np.array([eixo[0] + dx, eixo[1] + dz]); Rc = RC + dr; L = C + dc
    u = np.array([math.cos(b), math.sin(b)]); P = A + u * L; psi = math.asin((Rc - RP) / L)
    for i, n in enumerate(FOTOS):
        k = O[:, 0] == i; w = volta(cam[n], uv[k], y); t = O[k, 1]; e = np.empty(k.sum()); cir = t == 1; e[cir] = np.hypot(*(w[cir] - A).T) - Rc
        for tr, s, f in ((0, -1, f0), (2, 1, f1)):
            m = t == tr; a = b + s * (math.pi / 2 - psi); nn = np.array([math.cos(a), math.sin(a)]); T0, T1 = A + nn * Rc, P + nn * RP; d = T1 - T0; l = np.hypot(*d); d = d / l; h = w[m] - T0; x = h @ d / l
            e[m] = (h @ np.array([-d[1], d[0]])) + 4 * f * x * (1 - x)           # a barriga pende para baixo
        r[k] = e * cam[n][4] * (cam[n][3] / (cam[n][3] - y))
    return r


def ajusta(O, cam, eixo, C=C0, solto=(False, False), pulo=None):
    pr = np.r_[[1, 1, .03, .03, .0015, .0015, .05 if solto[0] else 1e-6, .02 if solto[1] else 1e-6], np.full(2 * len(FOTOS), 1.0)]; H = np.r_[HP, np.full(2 * len(FOTOS), .2)]; q = np.r_[N0, np.zeros(2 * len(FOTOS))]; x0 = q.copy(); p = np.ones(len(O)) if pulo is None else pulo
    for _ in range(25):
        r = desvio(q, O, cam, eixo, C); J = np.stack([(desvio(q + d, O, cam, eixo, C) - desvio(q - d, O, cam, eixo, C)) / (2 * h) for d, h in zip(np.diag(H), H)], 1); w = p / (.35 ** 2 * np.sqrt(1 + (r / .7) ** 2))
        s = np.linalg.solve((J * w[:, None]).T @ J + np.diag(1 / pr ** 2), -(J * w[:, None]).T @ r - (q - x0) / pr ** 2); q = q + s
        if np.abs(s / H).max() < 1e-3:
            break
    return q, desvio(q, O, cam, eixo, C)


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]; M = json.load(open(a[0])); O, andou = leituras(); print(f"{len(O)} pinos lidos; o centro do brilho ficou a {np.median(andou):.2f} px da leitura (meio), {np.percentile(andou, 95):.2f} (95 %)")
    cam = {n: np.array(M["cameras"][n]) for n in FOTOS}; raio = FATO["pneu.t.raio"]; eixo = (0, raio + M["pneus"]["raio_t"] / 1000)
    q, r = ajusta(O, cam, eixo); print("\nlaço com a distância dos 108 elos:"); [print(f"  {n}: {v * (1 if n == 'ângulo' else 1000):.4f}") for n, v in zip(NOMES[:6], q)]; print("  sobra por foto (px): " + ", ".join(f"{n} {np.sqrt((r[O[:, 0] == i] ** 2).mean()):.2f}" for i, n in enumerate(FOTOS)))
    for nome, s in (("distância solta", (True, False)), ("raio da coroa solto", (False, True))):
        z, rz = ajusta(O, cam, eixo, solto=s); print(f"conferência, {nome}: ângulo {z[0]:.4f}, distância {(C0 + z[6]) * 1000:.1f} mm, raio {(RC + z[7]) * 1000:.1f} mm (esperado {C0 * 1000:.1f} e {RC * 1000:.1f}), y {z[1] * 1000:.1f}")
    for i, n in enumerate(FOTOS):
        uv = O[:, 2:] - q[8:].reshape(-1, 2)[O[:, 0].astype(int)]; k = (O[:, 0] == i) & (O[:, 1] == 0); w = volta(cam[n], uv[k], q[1]); d = np.hypot(*np.diff(w[np.argsort(w[:, 0])], axis=0).T) * 1000; d = d[(d > 12) & (d < 20)]; print(f"conferência, passo dos pinos em {n}: {np.median(d):.2f} mm em {len(d)} (esperado 15,875)")
        so, _ = ajusta(O[O[:, 0] == i], cam, eixo); print(f"   só esta foto: ângulo {so[0]:.4f}, y {so[1] * 1000:.1f}")
    g = np.random.default_rng(121); Z = []
    for s in M["sorteio"]:
        for _ in range(3):
            O2 = O.copy(); O2[:, 2:] += g.normal(0, .25, (len(O), 2)); c2 = {n: np.array(s["cameras"][n]) for n in FOTOS}; fica = (g.random(len(FOTOS)) > .2)[O[:, 0].astype(int)]
            if fica.sum() > 60:
                Z.append(ajusta(O2, c2, eixo, C0 + g.normal(0, .0015), pulo=fica.astype(float))[0][:6])
    Z = np.array(Z); d2 = 2 * Z.std(0); b, db = q[0], d2[0]; ch = lambda v: (C0 * math.cos(v) * 1000, (raio + C0 * math.sin(v)) * 1000); p = ch(b); print(f"\nfaixa (dois desvios, {len(Z)} sorteios): ângulo ± {db:.4f}; y ± {d2[1] * 1000:.1f}; barrigas ± {d2[2] * 1000:.1f} e ± {d2[3] * 1000:.1f}")
    print(f"PINHÃO pela corrente, com o eixo traseiro do 3D: x {p[0]:.1f}, z {p[1]:.1f} ± {C0 * 1000 * db:.1f} mm")
    json.dump({"angulo": b, "angulo_dp2": db, "y_pinos": q[1], "y_dp2": d2[1], "barrigas": q[2:4].tolist(), "pinhao_mm": p, "sobra_px": float(np.sqrt((r ** 2).mean())), "leituras": O.tolist()}, open(a[1], "w"), indent=1)
