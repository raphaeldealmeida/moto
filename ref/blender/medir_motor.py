"""P116: lugar do motor na moto (virabrequim, cilindro, eixos do câmbio e pinhão) lido em figuras de lado, com a faixa.

Uso: blender -b --python ref/blender/medir_motor.py [-- saida.json]
Referencial da moto, em mm: x para a frente a partir do contato do pneu traseiro, y para a esquerda, z para cima. Só leitura: não muda peça nenhuma.

Câmera de cada figura: 7 números (os de ref/casca/camera_fotos.py), acertados por mínimos quadrados só nas rodas: a beirada dos pneus (toros de tamanho conhecido) e as
pontas dos eixos. O motor não entra no ajuste. A faixa sai de sorteio: erro de leitura de 1 pixel, profundidades (y) supostas com ±12 a 15 mm e distância da câmera com ±1,5 m.
Carcaça: a foto do manual (p. 89 impressa) mostra virabrequim, balanceador e pinhão na mesma peça; os furos da tampa do magneto a ligam à foto da UG2 em que os parafusos aparecem.
"""
import json
import math
import os
import sys

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, "../casca"))
from camera_fotos import projetar  # noqa: E402

CAM = json.load(open(os.path.join(AQUI, "../../dados/casca-ug2-cameras.json")))["cameras"]
EE, RT, RD, ST, SD = 1.363, .3069, .2959, .065, .050          # entre-eixos, raio dos dois pneus e meia largura de cada um (m)
g0 = np.random.default_rng(116)


def toro(x, r, s, n=160, m=16):
    a, b = np.meshgrid(np.linspace(0, 2 * math.pi, n, endpoint=False), np.linspace(-math.pi / 2, math.pi / 2, m)); q = (r - s) + s * np.cos(b)
    return np.stack([(x + q * np.cos(a)).ravel(), (s * np.sin(b)).ravel(), (r + q * np.sin(a)).ravel()], 1)


PT, PD = toro(0, RT, ST), toro(EE, RD, SD)

# Leituras em pixels da figura. pneu: [esquerda, direita, alto, baixo] (None = coberto). eixos: ponta do eixo do lado da câmera.
FIG = {
    "giro-11": dict(fonte="UG2, foto do giro 11 (lado esquerdo)", lado=1, px=1.0, c0=CAM["giro-11"]["c"], eixos=[(850.9, 493.7), (142.4, 513.8)], t=[691.4, 1008.6, 330.6, 648.6], d=[7.6, None, None, 665.1],
                    pontos={"virabrequim": ((453.5, 466.0), .135), "pivo": ((556.75, 452.0), .160)}),
    "giro-05": dict(fonte="UG2, foto do giro 5 (lado direito)", lado=-1, px=1.0, c0=CAM["giro-05"]["c"], eixos=[(207.3, 486.8), (899.5, 492.4)], t=[54.9, 365.7, 326.8, 638.4], d=[None, 1042.2, None, 636.8],
                    pontos={"entrada": ((555.5, 447.0), -.140), "pivo": ((496.75, 439.2), -.160)}),
    # desenho de computador, sem perspectiva: a distância fica em 60 m
    "nota-p45": dict(fonte="versão anterior, nota de treinamento da FI USD, p. 45 do PDF (desenho de lado)", lado=1, px=2.0, c0=[90, 0, 0, 60, 960, 1000, 550], fixa=True, eixos=[(1641, 817.5), (328, 838)], t=[1347.5, 1935, 525, None], d=[42.5, 611.5, None, 1125],
                     pontos={"virabrequim": ((904.5, 765.5), .135)}),
}
# Cilindro: duas retas da base e da junta do cabeçote (atravessadas ao eixo) e as colunas dos prisioneiros, na face do cilindro (y = ±62 mm).
CIL = {"giro-05": [((560 + 255 / 9, 330 + 670 / 9), (560 + 630 / 9, 330 + 738 / 9), "base"), ((560 + 215 / 9, 330 + 395 / 9), (560 + 700 / 9, 330 + 490 / 9), "junta"),
                   ((560 + 545 / 9, 330 + 880 / 9), (560 + 600 / 9, 330 + 510 / 9), "coluna"), ((560 + 262 / 9, 330 + 735 / 9), (560 + 330 / 9, 330 + 420 / 9), "coluna")]}
# Parafusos da tampa do magneto, na giro-11 e na carcaça da p. 89 (mesma ordem); na do motor de 2025 no quadro, só os que aparecem.
PAR = [(402.25, 455.5), (429.5, 435.25), (460.5, 426.5), (478.75, 405.75), (506, 424.75), (490.25, 449.25), (500.25, 472.75), (529.75, 483.25), (503.5, 502.75), (470.5, 511.75), (437, 503.5), (403.5, 491.25)]
CAR = [(132, 512), (289, 316), (489, 181), None, (815, 72), (756, 281), (876, 425), (1102, 439), (953, 633), (737, 768), (474, 786), (217, 764)]
CARC = {"virabrequim": (533, 467), "pinhao": (975, 222), "balanceador": (315, 590)}
QUAD = [(425, 657), (542, 586), (666, 553), (741, 482), (842, 562), (777, 654), (803, 737)]
QCIL = [((320 + a / 4.5) * 1.3, (190 + b / 4.5) * 1.3) for a, b in ((340, 1005), (960, 915), (270, 665), (935, 580))]


def nelder(f, x, p, n=900):
    k = len(x); S = [np.array(x, float)] + [np.array(x, float) + np.eye(k)[i] * p[i] for i in range(k)]; y = [f(s) for s in S]
    for _ in range(n):
        o = np.argsort(y); S = [S[i] for i in o]; y = [y[i] for i in o]; m = np.mean(S[:-1], 0); r = 2 * m - S[-1]; fr = f(r)
        if fr < y[0]:
            e = 3 * m - 2 * S[-1]; fe = f(e); S[-1], y[-1] = (e, fe) if fe < fr else (r, fr)
        elif fr < y[-2]:
            S[-1], y[-1] = r, fr
        else:
            q = (m + S[-1]) / 2; fq = f(q)
            if fq < y[-1]:
                S[-1], y[-1] = q, fq
            else:
                S = [S[0]] + [(s + S[0]) / 2 for s in S[1:]]; y = [y[0]] + [f(s) for s in S[1:]]
    i = int(np.argmin(y)); return S[i], y[i]


def camera(F, ruido=False, n=900, inicio=None):
    r = (lambda s: g0.normal(0, s)) if ruido else (lambda s: 0.0)
    ob = [(k, i, v + r(F["px"])) for k in ("t", "d") for i, v in enumerate(F[k]) if v is not None]; ex = [(u + r(F["px"]), v + r(F["px"])) for u, v in F["eixos"]]
    yt, yd = F["lado"] * (.125 + r(.012)), F["lado"] * (.095 + r(.012)); dist = F["c0"][3] + r(0 if F.get("fixa") else 1.5); E = np.array([[0, yt, RT], [EE, yd, RD]]); c0 = np.array(F["c0"], float)

    def custo(q):
        c = np.array([q[0], q[1], q[2], dist, q[3], q[4], q[5]]); p = projetar(E, c); e = [(p[i][j] - ex[i][j]) for i in (0, 1) for j in (0, 1)]
        for k, P in (("t", PT), ("d", PD)):
            w = projetar(P, c); lim = (w[:, 0].min(), w[:, 0].max(), w[:, 1].min(), w[:, 1].max()); e += [lim[i] - v for kk, i, v in ob if kk == k]
        s = sum(x * x for x in e) / F["px"] ** 2; return s + (1e3 * (q[0] - 90) ** 2 + 1e3 * q[1] ** 2 if F.get("fixa") else 0)
    q0 = c0[[0, 1, 2, 4, 5, 6]] if inicio is None else inicio; q, y = nelder(custo, q0, [2, 2, 1, 15, 8, 8], n); q, y = nelder(custo, q, [-.7, .7, -.3, 4, 2, -2], n // 2)
    return np.array([q[0], q[1], q[2], dist, q[3], q[4], q[5]]), math.sqrt(y * F["px"] ** 2 / max(1, len(ob) + 4)), q


def volta(c, uv, y):
    """Pixel -> (x, z) em mm, no plano lateral y."""
    p = np.array([.7, .4])
    for _ in range(12):
        f = lambda q: projetar(np.array([[q[0], y, q[1]]]), c)[0]
        J = np.stack([(f(p + d) - f(p)) / 1e-4 for d in np.eye(2) * 1e-4], 1); p = p + np.linalg.solve(J, np.array(uv) - f(p))
    return p * 1000


def simil(A, B):
    """Semelhança do plano (giro, escala, deslocamento) que leva A em B; A e B como x + iy."""
    k = ((B - B.mean()) * np.conj(A - A.mean())).sum() / (abs(A - A.mean()) ** 2).sum(); t = B.mean() - k * A.mean(); return k, t, abs(k * A + t - B)


# Pontos do quadro (cantos da treliça, parafusos da placa do pivô) que aparecem em mais de uma figura. Casam as figuras entre si sem usar as rodas: a foto do dono não tem câmera medida.
# Leituras num recorte ampliado; `px` volta ao pixel da figura. y = plano lateral suposto do ponto.
Y_QUADRO = dict(pivo=.160, p1=.155, p2=.155, c1=.112, c2=.112)
QUADRO = {
    "giro-11": (lambda a, b: (390 + a / 5.5, 300 + b / 5.5), dict(ponta=(390, 200), baixo=(690, 327), alto=(742, 280), vinco=(825, 575), entalhe=(838, 795), pivo=(919, 840), p1=(1098, 712), p2=(974, 965), c1=(97, 322), c2=(15, 240))),
    "nota-p45": (lambda a, b: (780 + a / 2.9, 440 + b / 2.9), dict(ponta=(388, 240), baixo=(682, 350), alto=(714, 314), vinco=(825, 625), entalhe=(830, 805))),
    "dono-esq": (lambda a, b: (560 + a / 3.5, 430 + b / 3.5), dict(ponta=(403, 283), baixo=(690, 380), alto=(733, 342), entalhe=(800, 830), pivo=(878, 872), p1=(1040, 748), p2=(930, 982), c1=(130, 392), c2=(48, 318))),
    "giro-05": (lambda a, b: (420 + a / 4, 270 + b / 4), dict(pivo=(307, 677), p1=(176, 590), p2=(268, 767), c1=(881, 288), c2=(942, 230))),
    "dono-dir": (lambda a, b: (620 + a / 3.5, 470 + b / 3.5), dict(pivo=(416, 782), p1=(262, 670), p2=(376, 892), c1=(1134, 298), c2=(1210, 229))),
}
ALVO_DONO = {"dono-esq": (362, 935), "dono-dir": (713, 812)}          # virabrequim e embreagem nas fotos do dono, no mesmo recorte


def pelo_quadro(cam):
    """Virabrequim e embreagem levados ao lugar pelos pontos do quadro, sem as rodas da figura de origem."""
    def no_plano(n):
        f, P = QUADRO[n]
        if n in cam:
            return {k: complex(*volta(cam[n], f(*v), FIG[n]["lado"] * Y_QUADRO.get(k, .148))) for k, v in P.items()}
        s = -1 if n == "dono-esq" else 1; return {k: complex(s * f(*v)[0], -f(*v)[1]) for k, v in {**P, "alvo": ALVO_DONO[n]}.items()}
    for n, base, nome in (("nota-p45", "giro-11", "virabrequim"), ("dono-esq", "giro-11", "virabrequim"), ("dono-dir", "giro-05", "entrada")):
        A, B = no_plano(n), no_plano(base); alvo = A.pop("alvo", None) or complex(*volta(cam[n], FIG[n]["pontos"][nome][0], FIG[n]["pontos"][nome][1])); ks = [k for k in A if k in B]
        k, t, s = simil(np.array([A[q] for q in ks]), np.array([B[q] for q in ks])); w = k * alvo + t
        print(f"  {n} sobre {base}: {nome} ({w.real:.1f}; {w.imag:.1f}), {len(ks)} pontos, sobra até {s.max():.1f} mm")
        yield dict(figura=n, base=base, eixo=nome, valor=[round(w.real, 1), round(w.imag, 1)], sobra=round(float(s.max()), 1))


cplx = lambda u, v: complex(u, -v)                                   # pixel (v para baixo) -> plano visto da esquerda, com a frente para a esquerda


def lidas(nome, ruido=False, inicio=None):
    F = FIG[nome]; c, erro, q = camera(F, ruido, 260 if ruido else 900, inicio); r = (lambda s: g0.normal(0, s)) if ruido else (lambda s: 0.0); o = {}
    for k, (uv, y) in F["pontos"].items():
        o[k] = volta(c, (uv[0] + r(F["px"]), uv[1] + r(F["px"])), y + F["lado"] * r(.015))
    for a, b, tipo in CIL.get(nome, []):
        p, s = volta(c, (a[0] + r(.5), a[1] + r(.5)), F["lado"] * .062), volta(c, (b[0] + r(.5), b[1] + r(.5)), F["lado"] * .062); d = s - p
        o.setdefault("cilindro", []).append(math.degrees(math.atan2(-d[1], d[0]) if tipo != "coluna" else math.atan2(d[0], d[1])))
    if nome == "giro-11":
        y = .118 + r(.008); B = np.array([volta(c, (u + r(.6), v + r(.6)), y) for u, v in PAR]); Bi = np.array([complex(-x, z) for x, z in B]); i = [j for j, q_ in enumerate(CAR) if q_]
        k, t, s = simil(np.array([cplx(*CAR[j]) for j in i]), Bi[i])
        for n, (u, v) in CARC.items():
            w = k * cplx(u + r(4), v + r(4)) + t; o["carcaca." + n] = np.array([-w.real, w.imag])
        o["sobra da carcaça"] = float(s.max()); o["giro da carcaça"] = math.degrees(np.angle(k))
        k, t, s = simil(np.array([cplx(*p) for p in QUAD]), Bi[:len(QUAD)]); q4 = [k * cplx(u + r(1), v + r(1)) for u, v in QCIL]
        o["sobra do motor no quadro"] = float(s.max()); o["cilindro"] = [math.degrees(math.atan2((b - a).imag, (b - a).real)) for a, b in (q4[:2], q4[2:])]
    return o, c, erro, q


if __name__ == "__main__":
    fim, cam = {}, {}
    for nome, F in FIG.items():
        o, c, erro, q = lidas(nome); cam[nome] = c; L = [lidas(nome, True, q)[0] for _ in range(60)]
        print(f"\n{nome}: {F['fonte']}\n  câmera az {c[0]:.1f} el {c[1]:.1f} rol {c[2]:.1f} dist {c[3]:.1f} escala {c[4]:.0f} px/m; erro nas rodas {erro:.1f} px"); R = {}
        for k, v in o.items():
            a = np.array([x[k] for x in L]).reshape(len(L), -1); v1 = np.atleast_1d(v); v1 = [float(np.mean(v1))] if k == "cilindro" else v1; a = a.mean(1, keepdims=True) if k == "cilindro" else a
            R[k] = {"valor": [round(float(x), 1) for x in v1], "dp2": [round(float(2 * x), 1) for x in a.std(0)]}; print(f"  {k}: {R[k]['valor']} ± {R[k]['dp2']}")
        fim[nome] = {"fonte": F["fonte"], "camera": [round(float(x), 3) for x in c], "erro_px": round(erro, 2), "lido": R}
    print("\nPelo quadro:"); fim["pelo quadro"] = list(pelo_quadro(cam))
    if "--" in sys.argv:
        json.dump(fim, open(sys.argv[sys.argv.index("--") + 1], "w"), ensure_ascii=False, indent=1)
