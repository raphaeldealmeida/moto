"""P128 · Onde passa cada tubo do quadro: pontos lidos em três figuras do quadro nu, postos no lugar da moto.

Uso: blender -b --python ref/blender/medir_quadro.py -- saida.json     (segundos; só lê, não muda peça)

Figuras (todas do desenho do fabricante; nenhuma é foto de peça):
  R  figura do quadro da primeira 200 NS, publicada em 2012 (riotengine.in; a mesma vista está no manual de serviço da FI ABS, PDF p. 24)
  B  quadro da BS6, 99rpm (JL111246-quadro-99rpm-1.jpg); o catálogo da UG2, prancha 25, traz a mesma vista
  F  quadro da BS4, 99rpm (JL111233-quadro-99rpm-1.jpg)
Cada figura tem a sua câmera, com a perspectiva livre (o inverso da distância). Câmeras e pontos saem juntos de um ajuste só. O que se sabe da moto entra como âncora, com a faixa dele: os dois
extremos da caixa de direção (P126), o pivô e o cotovelo da viga medidos nas fotos do giro da UG2 (P122). O lado direito é o espelho do esquerdo.
Pixels: nas ampliações do laudo (R ×2,003; B ×3, a partir de 80,280; F ×3, a partir de 20,200).
"""
import json
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import lugar_motor as lugar  # noqa: E402

# ponto: (lado, {figura: (x, y)}); lado 0 = no meio da moto, 1 = esquerda, -1 = direita (mesmo ponto, espelhado)
L = [
    ("caixa_alto", 0, dict(R=(163, 35), B=(130, 110), F=(210, 160))), ("caixa_baixo", 0, dict(R=(48, 232), F=(112, 436))),
    ("pivo", 1, dict(R=(778, 943), B=(607, 1205), F=(1042, 998))), ("joelho_tras", 1, dict(R=(900, 738), B=(762, 1045), F=(1128, 785))), ("joelho_frente", 1, dict(R=(735, 795), B=(578, 1050), F=(968, 835))),
    ("perna_baixo_frente", 1, dict(R=(783, 1143), B=(620, 1355))), ("perna_baixo_tras", 1, dict(R=(884, 1158),)),
    ("viga_alto_frente", 1, dict(R=(125, 92), F=(205, 235))), ("viga_baixo_frente", 1, dict(R=(66, 215), F=(150, 395))),
    ("trilho_frente", 1, dict(R=(540, 440), B=(410, 625), F=(725, 490))), ("presilha", 1, dict(R=(1143, 455), B=(1045, 862), F=(1302, 395))),
    ("caixa_rabeta", 1, dict(R=(1690, 345), B=(1780, 955), F=(1780, 185))), ("caixa_rabeta", -1, dict(R=(1745, 225), B=(1880, 790), F=(1640, 185))),
    ("escora_tras", 1, dict(R=(1588, 428), B=(1608, 1013))), ("escora_tras", -1, dict(R=(1655, 292), B=(1645, 800))), ("escora_frente", 1, dict(R=(815, 655), B=(690, 940), F=(1015, 690))),
    ("reforco_alto", 1, dict(R=(875, 470), B=(735, 755), F=(1020, 445))), ("reforco_baixo", 1, dict(R=(905, 605), B=(790, 940), F=(1060, 660))),
    ("travessa_trilhos", 1, dict(R=(890, 450), B=(780, 725))), ("travessa_trilhos", -1, dict(R=(958, 310), B=(950, 603))),
    ("orelha", 1, dict(R=(515, 390), B=(382, 580))), ("orelha", -1, dict(R=(597, 230), B=(612, 418))),
    ("placa_banco", 1, dict(R=(1400, 400), B=(1395, 880), F=(1555, 280))), ("placa_banco", -1, dict(R=(1480, 255), B=(1530, 725), F=(1330, 290))),
    ("travessa_frente", -1, dict(R=(325, 230), B=(335, 365))), ("travessa_frente", 1, dict(B=(225, 455),)),
    ("furo_grande", -1, dict(R=(403, 227), B=(425, 365))), ("furo_de_tras", -1, dict(R=(648, 405), B=(655, 603))),
    ("travessa_baixo", -1, dict(R=(945, 875), B=(925, 1085), F=(790, 1192))), ("travessa_baixo", 1, dict(F=(1010, 1190),)),
    ("presilha_frente", 1, dict(R=(715, 430), B=(575, 680))), ("presilha_frente", -1, dict(R=(795, 262), B=(790, 500))),
    ("trilho_curva", 1, dict(R=(1290, 445), F=(1340, 375))),
]
# figura e pixel, com a distância do meio suposta (mm)
SOZINHOS = [("suporte do motor, furo da frente", "F", (275, 628), -115), ("suporte do motor, furo do meio", "F", (325, 648), -115), ("suporte do motor, furo de trás", "F", (372, 690), -115),
            ("travessa alta do motor", "F", (820, 842), 45), ("orelha alta do motor, direita", "F", (795, 905), 14), ("orelha alta do motor, esquerda", "F", (866, 905), 80),
            ("orelha baixa do motor, direita", "F", (805, 1125), -16), ("orelha baixa do motor, esquerda", "F", (908, 1120), 79),
            *[("viga, borda de cima", "F", q, y) for q, y in (((300, 250), 60), ((430, 300), 120), ((560, 375), 150), ((700, 470), 150), ((900, 620), 150))],
            *[("viga, borda de baixo", "F", q, y) for q, y in (((300, 455), 60), ((430, 510), 120), ((560, 590), 150), ((700, 675), 150), ((850, 765), 150))]]
CARCACA = {"virabrequim": (367, 335), "pinhão": (663, 172), "balanceador": (222, 415), "apoio da frente": (75, 300), "apoio de trás, alto": (670, 35), "apoio de trás, baixo": (830, 300)}
NOMES = sorted({n for n, _, _ in L}); FIG = ["R", "B", "F"]

cast = lugar.FATOS["dir.caster"]; chao = (lugar.FATOS["moto.entre_eixos"] + lugar.FATOS["dir.trail"]) * 1000
BOCA = 816.7                                     # BOCA_DIRECAO (freio-d.ts), ao longo do eixo; conferido pelo teste da página do quadro
eixo = lambda s: (chao - np.sin(cast) * (BOCA + s), 0.0, np.cos(cast) * (BOCA + s))
# âncora: ponto -> (x, y, z), (faixa em cada eixo)
FIXO = {
    "caixa_alto": (eixo(156), (3, .1, 3)), "caixa_baixo": (eixo(0), (3, .1, 3)), "pivo": ((563.2, 158, 401.3), (3, 6, 3)),
    "joelho_tras": ((484, 155, 538), (8, 8, 8)), "joelho_frente": ((604, 153, 507), (8, 8, 8)), "perna_baixo_frente": ((563, 155, 256), (8, 8, 8)), "perna_baixo_tras": ((500, 155, 258), (8, 8, 8)),
}


def rot(w):
    a = np.linalg.norm(w) + 1e-12; k = w / a; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K


def base(dir_, up=(0, 0, 1)):
    d = np.array(dir_, float); d /= np.linalg.norm(d); r = np.cross(up, d); r /= np.linalg.norm(r); return np.array([r, -np.cross(d, r), d])        # linhas: direita, baixo, para a câmera


# chute: olhando da esquerda; R e B de trás e de cima, F da frente e de baixo
C0 = {"R": base((-.35, .9, .3)), "B": base((-.5, .7, .55)), "F": base((.35, .9, -.15))}


def desmonta(p):
    cam = {f: (rot(p[6 * i:6 * i + 3]) @ C0[f], np.exp(p[6 * i + 3]), p[6 * i + 4:6 * i + 6] * 1000, p[18 + i]) for i, f in enumerate(FIG)}
    return cam, p[21:].reshape(-1, 3) * 1000


CENTRO = np.array([550.0, 0, 600])


def projeta(cam, q):
    """Ponto da moto (mm) na figura (pixels). A perspectiva é contada do meio do quadro."""
    R, e, t, k = cam; v = R @ (np.array(q) - CENTRO); return v[:2] * e / (1 - k * v[2] / 1000) + t


def residuo(p):
    cam, P = desmonta(p); r = []
    for n, s, v in L:
        q = P[NOMES.index(n)] * np.array([1, s if s else 0, 1])
        for f, uv in v.items():
            r += list((projeta(cam[f], q) - np.array(uv)) / 5)
    for n, (q, fx) in FIXO.items():
        r += list((P[NOMES.index(n)] - np.array(q)) / np.array(fx))
    for i in range(len(NOMES)):
        r += list((P[i] - np.array([600, 110, 650])) / 600)           # rédea fraca
    r += [cam[f][3] / .4 for f in FIG]                                # perspectiva: nenhuma, mais ou menos uma distância de 2,5 m
    return np.array(r)


def ajusta(p, voltas=80):
    lam = 1e-2; r = residuo(p); c = r @ r
    for _ in range(voltas):
        J = np.empty((len(r), len(p)))
        for k in range(len(p)):
            q = p.copy(); q[k] += 1e-5; J[:, k] = (residuo(q) - r) / 1e-5
        A = J.T @ J; g = J.T @ r
        while True:
            d = np.linalg.solve(A + lam * np.diag(np.diag(A) + 1e-9), -g); rn = residuo(p + d); cn = rn @ rn
            if cn < c:
                fim = c - cn < 1e-7 * c; p, r, c, lam = p + d, rn, cn, max(lam / 5, 1e-9); break
            lam *= 4
            if lam > 1e9:
                return p, A
        if fim:
            break
    return p, A


if __name__ == "__main__":
    P0 = np.array([FIXO[n][0] if n in FIXO else (500, 110, 680) for n in NOMES], float) / 1000
    p = np.concatenate([np.concatenate([[0, 0, 0, np.log(1.6), 1, .6]]) for _ in FIG] + [np.zeros(3), P0.ravel()])
    p, A = ajusta(p); cam, P = desmonta(p); var = np.sqrt(np.maximum(np.diag(np.linalg.inv(A + 1e-9 * np.eye(len(p)))), 0))[21:].reshape(-1, 3) * 2000
    erro = {}
    for n, s, v in L:
        for f, uv in v.items():
            q = P[NOMES.index(n)] * np.array([1, s, 1]); erro.setdefault(n, {})[f + ("d" if s < 0 else "")] = round(float(np.linalg.norm(projeta(cam[f], q) - np.array(uv)) / cam[f][1]), 1)
    print("faixa = dois desvios, com 5 pixels de leitura na ampliação")
    for i, n in enumerate(NOMES):
        print(f"{n:20s} {np.round(P[i], 1)} ± {np.round(var[i], 1)}   sobra (mm) {erro[n]}")
    for f in FIG:
        R, e, t, k = cam[f]; print(f, "mm por pixel", round(1 / e, 3), "olha de", np.round(R[2], 3), "distância (m)", round(1 / k, 1) if abs(k) > 1e-3 else "sem perspectiva")
    def le(f, uv, y):
        """Ponto (x, z) da moto que cai no pixel `uv` da figura, com a distância `y` do meio suposta."""
        q = np.array([600., 500.])
        for _ in range(20):
            g = lambda a: projeta(cam[f], (a[0], y, a[1])) - np.array(uv); r = g(q); q = q - np.linalg.solve(np.stack([g(q + d) - r for d in np.eye(2)], 1), r)
        return q
    print("lidos numa figura só, com a distância do meio suposta (x; z):")
    for n, f, uv, y in SOZINHOS:
        print(f"  {n:34s} {f} y {y:4d}: {le(f, uv, y).round(0)}")
    # Carcaça do manual de serviço da FI ABS (PDF p. 93, recorte a 400 dpi a partir de 220, 1770): virabrequim e pinhão dão a escala e o giro; saem daí os furos de prender o motor.
    z_ = lambda uv: -uv[0] + 1j * -uv[1]; k = (complex(*lugar.K) - complex(*lugar.PINHAO)) / (z_(CARCACA["virabrequim"]) - z_(CARCACA["pinhão"])); t_ = complex(*lugar.K) - k * z_(CARCACA["virabrequim"])
    furos = {n: k * z_(uv) + t_ for n, uv in CARCACA.items()}
    print("carcaça, FI ABS (x; z):", "; ".join(f"{n} {v.real:.0f}, {v.imag:.0f}" for n, v in furos.items()), f"; escala {abs(k):.3f} mm por pixel, giro {np.degrees(np.angle(k)):.1f} graus")
    json.dump({"pontos": {n: [round(float(x), 1) for x in P[i]] for i, n in enumerate(NOMES)}, "faixa": {n: [round(float(x), 1) for x in var[i]] for i, n in enumerate(NOMES)}, "sobra": erro,
               "cameras": {f: {"R": cam[f][0].tolist(), "escala": float(cam[f][1]), "t": cam[f][2].tolist(), "k": float(cam[f][3])} for f in FIG}}, open(sys.argv[sys.argv.index("--") + 1], "w"), indent=1, ensure_ascii=False)
