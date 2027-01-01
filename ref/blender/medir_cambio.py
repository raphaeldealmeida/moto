"""P121: triângulo do câmbio (virabrequim, eixo de entrada, eixo de saída) por caminhos que não usam a corrente. Só leitura.

Uso: blender -b --python ref/blender/medir_cambio.py -- casca.json saida.json      (casca.json é a saída de medir_casca.py, com as câmeras da P122)
1. Câmbio aberto, manual de serviço da FI ABS, p. 90 impressa (94 do PDF), "Retire Cigüeñal": na mesma foto estão o rolamento do virabrequim (28 x 68 x 18 mm, prancha 10 da UG2), a engrenagem
   movida da 1ª (34 dentes) e a da 6ª (24 dentes). O rolamento dá a escala; os vãos entre dentes, que são regulares, dão o plano e o centro de cada eixo.
2. Motor solto (52JL1822, fotos 2 e 7): a ponta do eixo de saída e os parafusos da tampa do magneto na mesma foto. Os parafusos têm lugar na moto pela P122.
3. Carcaça da p. 89 impressa, com o pinhão montado, ligada à moto pelos mesmos parafusos (o que a P116 fez, com os lugares novos).
Milímetros. Cada bloco é um ajuste por mínimos quadrados, com sorteio do erro de leitura.
"""
import json
import math
import os
import sys

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(AQUI, "../casca"), AQUI]
g = np.random.default_rng(1210)


def giro(w):
    a = np.linalg.norm(w); k = np.array(w) / (a + 1e-12); K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K


def camera(c, P, pp):
    """c = [giro (3), deslocamento (3), log do foco]; câmera comum, com o centro da foto em pp. Pixel v para baixo."""
    Q = np.atleast_2d(P) @ giro(c[:3]).T + c[3:6]; f = math.exp(c[6]); return np.stack([pp[0] + f * Q[:, 0] / Q[:, 2], pp[1] + f * Q[:, 1] / Q[:, 2]], 1)


def minimos(f, x, n=200, h=1e-5):
    """Levenberg-Marquardt com derivada numérica."""
    x = np.array(x, float); r = f(x); lam = 1e-2
    for _ in range(n):
        H = h * np.maximum(1, np.abs(x)); J = np.stack([(f(x + d) - f(x - d)) / (2 * s) for d, s in zip(np.diag(H), H)], 1); A = J.T @ J; b = -J.T @ r; melhorou = False
        for _ in range(12):
            s = np.linalg.solve(A + np.diag(lam * np.diag(A) + 1e-12), b); r1 = f(x + s)
            if r1 @ r1 < r @ r:
                ganho = r @ r - r1 @ r1; x, r, lam, melhorou = x + s, r1, lam / 6, True; break
            lam *= 6
        if not melhorou or ganho < 1e-9 * (r @ r):
            break
    return x, r


robusto = lambda r, k=2.0: np.sign(r) * np.sqrt(2 * (np.sqrt(1 + (r / k) ** 2) - 1)) * k

# ---------- 1. câmbio aberto ----------
# pixels do recorte da página a 400 pontos por polegada, ampliado 2 vezes: canto em (250, 1840) do recorte que começa em y = 700
ROL = np.array([(258, 930), (560, 1370), (720, 1395), (880, 1390), (1050, 1340), (1230, 1230), (1380, 1090), (1470, 930), (1490, 780), (1460, 660), (1400, 560), (1300, 470), (1150, 400), (1000, 385), (430, 590), (340, 700), (280, 820)]) / 2.5 + (360, 60)
PONTA_VIRA = np.array([600, 140]) / 2.5 + (360, 60); PONTA_ENT = np.array([455, 190]) / 2.5 + (1090, 220); ANEL_ENT = np.array([485, 985]) / 2.5 + (1090, 220); PONTA_SAI = np.array([1195, 850]) / 2.5 + (1090, 480)
# fundo dos vãos entre dentes: (posição na roda, px). 34 dentes da 1ª movida; 24 da 6ª motora
V34 = [(0, 545, 720), (1, 520, 830), (2, 520, 940), (3, 525, 1055), (4, 555, 1170), (5, 600, 1280), (6, 660, 1370), (7, 750, 1460), (8, 865, 1530), (9, 985, 1580), (10, 1110, 1600), (11, 1245, 1600), (12, 1385, 1590), (13, 1515, 1540), (14, 1625, 1480), (-1, 620, 620), (-5, 1000, 375), (-8, 1360, 385), (-9, 1480, 430)]
V24 = [(0, 95, 395), (1, 90, 495), (2, 100, 605), (3, 150, 690), (4, 225, 775), (5, 320, 830), (6, 430, 865)]
# flange do tambor do seletor, a borda de fora que se vê (recorte ampliado 3,5 vezes)
TAMBOR = np.array([(455, 620), (480, 700), (520, 790), (590, 880), (700, 960), (850, 1000), (1010, 1012), (1200, 1000), (1350, 965), (1480, 900), (1560, 800), (1590, 680), (1585, 580), (455, 550), (485, 460)]) / 3.5 + (1300, 330)
em = lambda L: (np.array([p[0] for p in L]), np.array([p[1:] for p in L]) / 2.5 + (1090, 480))


def aberto(ruido=0.0, vira_ent=84.9, usa=None, ponta=57.0):
    """Devolve (distância entre os eixos do câmbio, virabrequim a saída, virabrequim a entrada, raio do fundo dos 34, idem dos 24, foco, sobra) e os números do ajuste."""
    r_ = lambda a: a + g.normal(0, ruido, np.shape(a)); i34, p34 = em(V34); i24, p24 = em(V24); tb, rol, p34, p24, pv, pe, an, ps = r_(TAMBOR), r_(ROL), r_(p34), r_(p24), r_(PONTA_VIRA), r_(PONTA_ENT), r_(ANEL_ENT), r_(PONTA_SAI); pp = (900, 620)

    def f(x):
        c = x[:7]; cam = lambda P: camera(c, P, pp); sx, sy, ex, ey, z34, r34, f34, z24, r24, f24, zv, ze, zs, za, tx, ty, tr, tz = x[7:25]
        # rolamento: cada ponto lido, levado ao plano z = 0, deve cair a 33,6 mm do centro (34 menos a quebra do canto)
        def no_plano(uv, z):
            R = giro(c[:3]); d = np.stack([(uv[:, 0] - pp[0]) / math.exp(c[6]), (uv[:, 1] - pp[1]) / math.exp(c[6]), np.ones(len(uv))], 1) @ R; o = -R.T @ c[3:6]; t = (z - o[2]) / d[:, 2]; return o + d * t[:, None]
        q = no_plano(rol, 0.); e1 = (np.hypot(q[:, 0], q[:, 1]) - 33.6) * 7.2 / 2; q = no_plano(tb, tz); e5 = (np.hypot(q[:, 0] - tx, q[:, 1] - ty) - tr) * 7.2 / 4
        a = f34 + i34 * 2 * math.pi / 34; G = np.stack([sx + r34 * np.cos(a), sy + r34 * np.sin(a), np.full(len(a), z34)], 1); e2 = (cam(G) - p34).ravel() / 3.5
        a = f24 + i24 * 2 * math.pi / 24; G = np.stack([ex + r24 * np.cos(a), ey + r24 * np.sin(a), np.full(len(a), z24)], 1); e3 = (cam(G) - p24).ravel() / 3.5
        E = np.array([[0, 0, zv], [ex, ey, ze], [ex, ey, za], [sx, sy, zs]]); e4 = (cam(E) - np.array([pv, pe, an, ps])).ravel() / 3
        pr = [(zv - ponta) / 4, (math.hypot(ex, ey) - vira_ent) / 1.5, (c[6] - math.log(2300)) / .5, (z34 + 22) / 15, (z24 - z34 + 13) / 5, (ze - 40) / 40, (zs - z34 - 20) / 20, (za - z34 - 12) / 12, (tr - 20) / 2, (tz - z34 + 12) / 4]
        # raio do fundo dos dois: pares do mesmo módulo; o deslocamento dos perfis fica livre em ±0,4 módulo
        m = math.hypot(sx - ex, sy - ey) / 23; pr += [(r34 - m * 15.75) / (.4 * m), (r24 - m * 10.75) / (.4 * m)]; return np.r_[robusto(np.r_[e1, e2, e3, e4, e5]), pr]
    # começo: câmera de cima, inclinada 35 graus; y do mundo para cima na foto
    R0 = giro([math.pi - .6, 0, 0]); x0 = np.r_[[math.pi - .6, 0, 0], [(708 - 900) / 7.2, (418 - 620) / 7.2, 320], math.log(2300), [120, -60, 82, -25, -22, 39, math.pi, -35, 27, math.pi - .3, 57, 40, 0, -10, 124, -5, 21.5, -36]]
    x, r = minimos(f, x0, 300); sx, sy, ex, ey = x[7:11]; return np.array([math.hypot(sx - ex, sy - ey), math.hypot(sx, sy), math.hypot(ex, ey), x[12], x[15], math.exp(x[6]), math.sqrt((r[:-12] ** 2).mean())]), x


# ---------- 2. motor solto ----------
# parafusos da tampa do magneto e centro da ponta do eixo de saída, em pixels da foto de 1200 x 800
SOLTO = {"foto 2": dict(m1=(203, 536), m2=(447, 429), m3=(717, 395), m4=(900, 266), m7=(985, 725), m8=(1187, 818), saida=(1165, 612)), "foto 7": dict(m2=(438, 108), m3=(586, 156), m4=(692, 90), m5=(852, 290), m6=(738, 398), m7=(775, 560), m8=(908, 730), saida=(880, 508))}
RECORTE = {"foto 2": (2.8, (340, 320)), "foto 7": (2.5, (230, 360))}


def solto(M, ruido=0.0, mexe=0.0, tira=None):
    """Ponta do eixo de saída (x, y, z na moto) triangulada pelas duas fotos; os parafusos podem andar o que a medida da P122 deixa."""
    nomes = [k for k in ("m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8") if k != tira]; B0 = np.array([M[k] for k in nomes]) + g.normal(0, 1, (len(nomes), 3)) * mexe; L = {n: {k: np.array(RECORTE[n][1]) + np.array(v) / RECORTE[n][0] + g.normal(0, ruido, 2) for k, v in d.items() if k != tira} for n, d in SOLTO.items()}
    Tm = np.array([[-1, 0, 0], [0, 0, 1], [0, -1, 0]], float)         # moto (x, y, z) -> (esquerda da foto, para a câmera, para baixo): x' = -x, y' = -z, profundidade = -y

    def f(x):
        B = B0 + x[14:14 + 3 * len(nomes)].reshape(-1, 3); S = x[14 + 3 * len(nomes):]; e = []
        for j, n in enumerate(SOLTO):
            c = np.r_[x[7 * j:7 * j + 6], x[6]]; ks = [k for k in L[n] if k != "saida"]; P = np.array([B[nomes.index(k)] for k in ks] + [S]); P = (P - (720, 110, 390)) * (-1, -1, -1); P = P[:, [0, 2, 1]]; e.append((camera(c, P, (600, 400)) - np.array([L[n][k] for k in ks] + [L[n]["saida"]])).ravel() / .8)
        return np.r_[robusto(np.concatenate(e)), (x[14:14 + 3 * len(nomes)].reshape(-1, 3) / (1.5, 3, 1.5)).ravel(), (x[6] - math.log(2200)) / .5, x[13] / 100, (S[1] - 115) / 15]
    melhor = None
    for r0 in ((-.5, .35), (-.4, .1), (-.5, .7)):
        x0 = np.r_[[r0[0], r0[1], 0, 0, 0, 1400], math.log(2200), [-.5, -.8, 0, 0, 0, 1400], 0, np.zeros(3 * len(nomes)), [635, 115, 410]]; x, r = minimos(f, x0, 150)
        if melhor is None or r @ r < melhor[1] @ melhor[1]:
            melhor = x, r
    x, r = melhor; n = 2 * sum(len(d) for d in L.values()); return x[-3:], math.sqrt((r[:n] ** 2).mean()) * .8, math.exp(x[6]), r


# ---------- 3. carcaça da p. 89 ----------
PAR = {"m1": (132, 512), "m2": (289, 316), "m3": (489, 181), "m5": (815, 72), "m6": (756, 281), "m7": (876, 425), "m8": (1102, 439), "m12": (953, 633), "m11": (737, 768), "m10": (474, 786), "m9": (217, 764)}
CARC = {"virabrequim": (533, 467), "pinhão": (975, 222), "balanceador": (315, 590), "eixo de troca": (1215, 611)}


def carcaca(M, ruido=0.0, mexe=0.0):
    ks = list(PAR); A = np.array([PAR[k] for k in ks], float) + g.normal(0, ruido, (len(ks), 2)); B = np.array([(-M[k][0], M[k][2]) for k in ks]) + g.normal(0, 1, (len(ks), 2)) * mexe; z = lambda p: p[..., 0] - 1j * p[..., 1]
    a, b = z(A), B[:, 0] + 1j * B[:, 1]; k = ((b - b.mean()) * np.conj(a - a.mean())).sum() / (abs(a - a.mean()) ** 2).sum(); t = b.mean() - k * a.mean(); o = {n: k * (z(np.array(p, float)) + (g.normal(0, 2 * ruido) + 1j * g.normal(0, 2 * ruido) if ruido else 0)) + t for n, p in CARC.items()}
    return {n: np.array([-w.real, w.imag]) for n, w in o.items()}, float(np.sqrt((abs(k * a + t - b) ** 2).mean()))


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]; J = json.load(open(a[0])); P = J["pontos"]; M = {k: np.array(v["m"]) * 1000 for k, v in P.items()}
    M["m8"] = np.array([608.5, 112., 360.5])                            # só aparece na giro-11: lugar pelo raio dela, com a profundidade dos vizinhos
    import json as _j
    from medir_corrente import volta
    from medir_motor import PAR as P11
    cam = np.array(J["cameras"]["giro-11"]); q = volta(cam, np.array([P11[7]]), .112)[0] * 1000; M["m8"] = np.array([q[0], 112, q[1]])
    fim = {}
    def eixos(x):
        """Tambor no plano dos eixos do câmbio: (ao longo de saída -> entrada, de lado, raio). A foto é do lado direito: de lado positivo é para baixo e para trás na moto."""
        s, e, d = x[7:9], x[9:11], x[21:23]; u = (e - s) / np.hypot(*(e - s)); return np.array([(d - s) @ u, u[0] * (d - s)[1] - u[1] * (d - s)[0], x[23]])
    o, x = aberto(); L2 = [aberto(2.0, 84.9 + g.normal(0, 1.5), ponta=57 + g.normal(0, 3)) for _ in range(14)]; L = np.array([l[0] for l in L2]); td = eixos(x); tp = 2 * np.std([eixos(l[1]) for l in L2], 0); d2 = 2 * 1.4826 * np.median(abs(L - np.median(L, 0)), 0)
    print("1. câmbio aberto, p. 90 impressa: " + "; ".join(f"{n} {v:.1f} ± {e:.1f}" for n, v, e in zip(("entre os eixos do câmbio", "virabrequim a saída", "virabrequim a entrada (dado)", "raio do fundo, 34 dentes", "raio do fundo, 24 dentes", "foco (px)", "sobra"), o, d2))); m = o[0] / 23; print(f"   módulo pela distância (46 dentes): {m:.3f} mm; tambor a {td[0]:.1f} ± {tp[0]:.1f} da saída na direção da entrada e {td[1]:.1f} ± {tp[1]:.1f} de lado, raio {td[2]:.1f}"); fim["aberto"] = {"tambor": td.round(1).tolist(), "valor": o.round(2).tolist(), "dp2": d2.round(2).tolist()}
    s, sobra, foco, r = solto(M); L = [solto(M, .6, np.array([1.3, 3, 1.3]))[0] for _ in range(16)] + [solto(M, .6, 0., k)[0] for k in ("m3", "m4", "m7", "m2")]; d2 = 2 * np.std(L, 0); print(f"2. motor solto: ponta do eixo de saída em x {s[0]:.1f} ± {d2[0]:.1f}, y {s[1]:.1f} ± {d2[1]:.1f}, z do chão {s[2]:.1f} ± {d2[2]:.1f}; sobra {sobra:.2f} px, foco {foco:.0f} px"); fim["solto"] = {"valor": s.round(1).tolist(), "dp2": d2.round(1).tolist()}
    c, e = carcaca(M); L = [carcaca(M, 2, 1.5)[0] for _ in range(200)]; print(f"3. carcaça da p. 89, sobra {e:.1f} mm: " + "; ".join(f"{n} {v[0]:.1f}; {v[1]:.1f} ± {2 * np.std([l[n] for l in L], 0).max():.1f}" for n, v in c.items())); fim["carcaca"] = {n: v.round(1).tolist() for n, v in c.items()}
    print("   pela P122: virabrequim %s, eixo de entrada %s" % (M["magneto"].round(1), M["embreagem"].round(1)))
    for n, v in (("2", s[[0, 2]]), ("3", c["pinhão"])):
        print(f"   entrada a saída pelo caminho {n}: {np.hypot(*(v - M['embreagem'][[0, 2]])):.1f} mm; virabrequim a saída: {np.hypot(*(v - M['magneto'][[0, 2]])):.1f}")
    json.dump(fim, open(a[1], "w"), ensure_ascii=False, indent=1)
