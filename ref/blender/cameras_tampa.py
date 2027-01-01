"""P101: câmera de quatro das seis fotos da tampa da caixa de ar (ChapaMotoParts 00515524), achada só por pontos da tampa, e os onze anéis do duto triangulados entre elas.

Uso: blender -b --python ref/blender/cameras_tampa.py -- <saida.json>
Os pontos foram lidos à mão (±3 pontos da foto ampliada) e a tampa é a do modelo, com o teto mais alto (ZT) e a orelha da frente à esquerda e a alça onde as fotos as põem, em mm no referencial de caixa_ar_ug2.py (x frente, y esquerda, z cima). Centro óptico suposto no meio da
foto. P123: a foto 4 não usa mais o X do teto nem a barra como régua (o X do desenho era 30 % largo demais, e isso encolhia o resto); entram a beira da aba, os bolsos e, na 4, a beira de trás do teto, que a foto 5 põe a uns 25 mm da borda; a aba de trás some atrás do teto, e por isso cai no máximo na beira dele. Na 5, o X entra com o tamanho medido, 82 x 52 mm. O que sai: onde a peça solta tem o duto, para comparar com o que o modelo desenha. Não é medida: as mesmas fotos serviram para modelar a tampa.
"""
import json
import math
import sys

import numpy as np

ZT = 75.0                                                                  # altura do teto nos bolsos; no modelo são 47. Com 75 a 79 as fotos 3, 4 e 5 dão a mesma focal e o desvio da 5 cai de 21,7 para 5 pontos
ORE = 14.0
# foto: (escala da ampliação, canto do recorte na foto, pontos da tampa [ponto, pixel], anéis da boca do duto para a caixa)
FOTOS = {
 "1": (2687 / 1024, (1023, 210), [[(87.5, 80, 10), (15, 270)], [(87.5, -80, 10), (660, 270)], [(95, 64, 10), (90, 293)], [(95, -56, 10), (582, 293)], [(-87.5, 80, 10), (105, 38)], [(-87.5, -80, 10), (570, 38)], [(-95, 56, 11), (175, 30)], [(-95, -56, 11), (493, 30)], [(95, 7, 11), (335, 287)]],
       [(140, 1348), (256, 1328), (382, 1308), (494, 1270), (570, 1192), (612, 1078), (615, 953), (607, 828), (593, 712), (560, 614), (510, 533), (455, 460)]),
 "4": (2407 / 1024, (853, 221), [[(60, -62, ZT), (153, 445)], [(60, 20, ZT), (440, 443)], [(26, 62, ZT), (578, 348)], [(95, 64, ORE), (555, 565)], [(80, -80, 12), (111, 489)], [(80, 80, 12), (626, 496)], [(-62, -2, ZT + 5), (365, 52)], [(-87.5, 0, 12), (365, 46)]],
       [(560, 1353), (445, 1318), (325, 1292), (200, 1245), (130, 1150), (107, 1068), (118, 965), (133, 877), (157, 780), (197, 690), (250, 597), (290, 530)]),
 "5": (3282 / 1024, (949, 583), [[(-95, 56, 15), (85, 1000)], [(-95, -56, 15), (660, 1235)], [(-94, 0, 12), (385, 1100)], [(-87.5, -80, 12), (835, 1285)], [(87.5, -80, 12), (1168, 965)], [(-52, 41, ZT + 5), (325, 600)], [(0, 41, ZT + 5), (490, 540)], [(-52, -41, ZT + 5), (790, 722)], [(0, -41, ZT + 5), (880, 640)]],
       [(1015, 105), (1095, 120), (1197, 138), None, None, None, None, None, None, None, None, None]),
 "3": (2871 / 1024, (703, 532), [[(95, 64, 11), (893, 100)], [(95, -56, 11), (577, 380)], [(-95, 56, 11), (1440, 530)], [(-95, -56, 11), (1228, 820)], [(87.5, 80, 10), (980, 88)], [(87.5, -80, 10), (570, 455)], [(-87.5, 80, 10), (1440, 435)], [(-87.5, -80, 10), (1140, 855)], [(95, 7, 11), (772, 250)], [(-94, 0, 11), (1320, 655)]],
       [None, None, None, None, None, None, None, None, (295, 355), (385, 370), (480, 385), None]),
}


def rot(w):
    a = np.linalg.norm(w)
    if a < 1e-12: return np.eye(3)
    k = w / a; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K


def proj(p, X):
    """p = giro (3), posição (3), focal em pontos da foto de 1024. Câmera olhando para +z."""
    q = np.atleast_2d(X) @ rot(p[:3]).T + p[3:6]; return np.stack([512 + p[6] * q[:, 0] / q[:, 2], 384 + p[6] * q[:, 1] / q[:, 2]], 1)


def ajusta(f, p, n=300):
    lam = 1e-2; r = f(p); c = r @ r
    for _ in range(n):
        J = np.empty((len(r), len(p)))
        for i in range(len(p)):
            h = 1e-5 * max(1, abs(p[i])); q = p.copy(); q[i] += h; J[:, i] = (f(q) - r) / h
        A = J.T @ J; d = np.linalg.solve(A + lam * np.diag(np.diag(A) + 1e-12), -J.T @ r); rn = f(p + d); cn = rn @ rn
        if cn < c: p, r, fim, c, lam = p + d, rn, c - cn < 1e-10 * c, cn, lam / 4
        else: lam *= 6; fim = lam > 1e12
        if fim: break
    return p, math.sqrt(c / (len(r) / 2))


na_foto = lambda e, c, q: ((q[0] + c[0]) / e, (q[1] + c[1]) / e)
CAMS = {}
for nome, (e, c, pts, _) in FOTOS.items():
    X = np.array([a for a, _ in pts], float); U = np.array([na_foto(e, c, b) for _, b in pts]); melhor = None; rng = np.random.default_rng(4)
    for k in range(30):
        R0 = rng.normal(size=3); R0 *= rng.uniform(.3, 3.0) / np.linalg.norm(R0); p0 = np.array([*R0, 0, 0, 900, 1000.0]); p0[3:5] = (U.mean(0) - (512, 384)) * .9
        try: p, err = ajusta(lambda p: np.concatenate([(proj(p, X) - U).ravel(), [(p[6] - 850) / 30]]), p0, 80)
        except np.linalg.LinAlgError: continue
        if (X @ rot(p[:3]).T + p[3:6])[:, 2].min() > 50 and (nome in '13' or (-rot(p[:3]).T @ p[3:6])[2] > 90) and (melhor is None or err < melhor[1]): melhor = (p, err)
    CAMS[nome] = melhor[0]; print('   desvios', [(a[0], np.round(v, 1).tolist()) for a, v in zip(pts, proj(melhor[0], X) - U)]); print("CAMERA", nome, "erro medio (pontos da foto de 1024)", round(melhor[1], 2), "focal", round(melhor[0][6]), "distancia", round(float(np.linalg.norm(melhor[0][3:6]))))
AN = []
for i in range(12):
    V = [(CAMS[n], na_foto(e, c, a[i])) for n, (e, c, _, a) in FOTOS.items() if a[i]]
    x, err = ajusta(lambda x: np.concatenate([proj(p, x)[0] - np.array(u) for p, u in V]), np.array([150.0, 0, 50]), 60); AN.append(x); print("ANEL", i, "fotos", len(V), np.round(x, 1).tolist(), "erro", round(err, 2))
AN = np.array(AN); d = np.linalg.norm(np.diff(AN, axis=0), axis=1); print("PASSO", np.round(d, 1).tolist(), "DA BOCA AO PRIMEIRO ANEL", round(float(d.sum()), 1))
c = AN.mean(0); n = np.linalg.svd(AN - c)[2][2]; n = n * np.sign(n[2]); print("PLANO normal", np.round(n, 3).tolist(), "inclinacao", round(math.degrees(math.acos(n[2])), 1), "fora do plano ate", round(float(np.abs((AN - c) @ n).max()), 1))
json.dump({"cameras": {k: v.tolist() for k, v in CAMS.items()}, "aneis": AN.tolist()}, open(sys.argv[sys.argv.index("--") + 1], "w"), indent=1)
