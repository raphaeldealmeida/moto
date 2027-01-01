"""P122: quanto cada parte da casca está fora do lugar em relação às rodas, medido nas fotos do giro. Só leitura: não muda peça nenhuma.

Uso: blender -b --python ref/blender/medir_casca.py -- <saida.json> [--sorteio 24]
Referencial da moto, em metros: x para a frente a partir do contato do pneu traseiro, y para a esquerda, z para cima; câmera de ref/casca/camera_fotos.py.

Por que não servem as câmeras de dados/casca-ug2-cameras.json: foram ajustadas pela silhueta da própria casca, e numa foto de lado a silhueta quase não prende a elevação.
Um erro de 6 graus desloca 18 mm para cima uma peça a 160 mm do meio da moto.
Aqui a casca não entra. Entram: (1) a beirada dos dois pneus, lida no canal alfa; (2) pontos da carroceria lidos em até oito fotos, com a posição no espaço livre; a única hipótese sobre eles
é que o ponto da esquerda é o espelho do da direita. Câmeras, seção dos pneus e pontos saem de um ajuste só. Depois a posição achada é comparada com a do mesmo ponto na casca.
"""
import json
import math
import multiprocessing as mp
import os
import sys

for _v in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[_v] = "1"

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, "../casca"))
from camera_fotos import ler_alfa, projetar  # noqa: E402

RAIZ = os.path.join(AQUI, "../..")
CAM = {k: np.array(v["c"], float) for k, v in json.load(open(os.path.join(RAIZ, "dados/casca-ug2-cameras.json")))["cameras"].items()}
EE, RT, RD = 1.363, .3069, .2959

# Leituras em pixel da foto de 1059 x 706 (recortes ampliados 4 a 4,5 vezes). Direita: 04 a 07; esquerda: 09 a 12.
PONTOS = ["pivo", "bolsoT", "bolsoF", "cotovelo", "tampaF", "telaB", "telaF", "tampaC", "junta", "paraf_tanque", "abaT", "rabetaF", "bac1", "bac2", "ped1", "ped2", "q_ver", "q_bra", "q_ponta", "q_par1", "q_par2", "defl1", "defl2", "mot1", "mot2", "embreagem", "magneto", "faixa_tanque"]
SO_UM_LADO = {"embreagem": -1, "magneto": 1}
LIDO = {
    "giro-04": dict(pivo=(428.75, 443.75), bolsoT=(466, 343.75), bolsoF=(519.5, 327), cotovelo=(445.5, 399.25), tampaF=(496.5, 301), telaB=(403.75, 331), telaF=(447.5, 308.25), tampaC=(435.75, 275.5), junta=(490.75, 230.25), paraf_tanque=(533, 232.5), abaT=(553.25, 274), rabetaF=(340.5, 268.75), bac1=(345.75, 325.5), bac2=(386.5, 353), ped1=(400, 420), ped2=(417.75, 466.5), q_ver=(580, 514), q_bra=(551, 546.25), q_par1=(595.5, 502.5), q_par2=(471, 525.75), defl1=(629.75, 350.75), defl2=(607.5, 405), mot1=(581.25, 337), embreagem=(487, 455.75), faixa_tanque=(583.5, 232.5)),
    "giro-05": dict(pivo=(496.8, 439.7), bolsoT=(528.6, 337.3), bolsoF=(591.7, 321.7), cotovelo=(511.4, 394.9), tampaF=(558.3, 296.3), telaB=(463, 329), telaF=(511.7, 305), tampaC=(487, 274), junta=(540.7, 227.5), paraf_tanque=(598.5, 228.7), abaT=(626.2, 268), rabetaF=(378, 268.7), bac1=(391, 327), bac2=(437.6, 352.6), ped1=(464.9, 417.2), ped2=(487.5, 462.2), q_ver=(649.8, 498.3), q_bra=(619.9, 531.3), q_ponta=(681.5, 517.7), q_par1=(658.2, 486.6), q_par2=(543.5, 516.5), defl2=(690.2, 391), mot1=(655.2, 327.4), mot2=(640.6, 342.3), embreagem=(555.8, 447.1), faixa_tanque=(663.4, 226.6)),
    "giro-06": dict(pivo=(558.75, 457.5), bolsoT=(589, 348), bolsoF=(653, 332.5), cotovelo=(572, 411.25), tampaF=(619.5, 305.75), telaB=(529.5, 338.75), telaF=(577, 312.25), tampaC=(553, 279.25), junta=(598.25, 231.5), paraf_tanque=(660.5, 234.5), abaT=(683, 276.75), rabetaF=(437, 275.5), bac1=(453, 333.5), bac2=(498.75, 362.5), ped1=(529, 432.5), ped2=(551, 482), q_ver=(694.5, 523), q_bra=(666.25, 558), q_ponta=(712, 543.75), q_par1=(696, 510.75), q_par2=(600.75, 542.25), defl2=(745, 410), mot1=(711.5, 341.5), mot2=(694, 356), embreagem=(611.75, 467.75), faixa_tanque=(726, 234.5)),
    "giro-07": dict(pivo=(590.75, 465), bolsoT=(606.25, 352.5), bolsoF=(656.5, 336.75), cotovelo=(598, 411), tampaF=(627.5, 308), telaB=(568, 343.75), telaF=(602.25, 316.75), tampaC=(571.75, 281), junta=(605.75, 231.75), paraf_tanque=(657, 233.5), abaT=(673, 277), rabetaF=(493.75, 278), bac1=(507.5, 338), bac2=(538.5, 368.75), ped1=(570, 441.25), ped2=(587.5, 492.5), q_bra=(655, 569.25), q_par2=(618, 553.5), defl2=(722.25, 414.75), mot1=(695.75, 344.5), mot2=(678.5, 359.5), embreagem=(622.5, 476.25), faixa_tanque=(712, 235.5)),
    "giro-09": dict(pivo=(468.75, 457), bolsoT=(455.75, 345.75), bolsoF=(410.25, 329.25), cotovelo=(463.75, 400), tampaF=(437, 300.5), telaB=(490.75, 335.25), telaF=(458.5, 310.25), tampaC=(486.75, 274.25), junta=(460.25, 224), paraf_tanque=(408.75, 226.75), abaT=(395, 268.25), rabetaF=(561.5, 269.75), bac1=(547.5, 330), bac2=(518.5, 359.25), ped1=(487, 431.25), q_bra=(409.5, 555.5), defl2=(345, 403.25), mot1=(371.75, 336.25), mot2=(389, 351), magneto=(399.5, 466.25), faixa_tanque=(359, 226.25)),
    "giro-10": dict(pivo=(500.75, 463), bolsoT=(478.75, 353), bolsoF=(418.75, 335), cotovelo=(491.25, 414.5), tampaF=(448.75, 308), telaB=(530.25, 341.75), telaF=(486, 317), tampaC=(516.5, 282.25), junta=(472.5, 232), paraf_tanque=(412.75, 234.25), abaT=(392.5, 275.75), rabetaF=(618.75, 277), bac1=(602.5, 336.25), bac2=(560.5, 365.25), ped1=(529, 436.75), ped2=(508.25, 485.75), q_ver=(382.5, 524.75), q_bra=(408.75, 561.5), q_ponta=(359, 546.5), q_par1=(376.25, 513), q_par2=(478, 548.5), mot1=(362.5, 342.5), mot2=(381, 358), magneto=(408.5, 473), faixa_tanque=(349, 234.25)),
    "giro-11": dict(pivo=(557.1, 452.2), bolsoT=(525, 352), bolsoF=(462.6, 337.3), cotovelo=(543, 408.1), tampaF=(493.9, 310.5), telaB=(589, 340.2), telaF=(539.1, 318), tampaC=(563.4, 286), junta=(506.7, 237), paraf_tanque=(448.2, 241.5), abaT=(423.3, 281), rabetaF=(674.5, 276.2), bac1=(662.1, 335.7), bac2=(614.3, 362.9), ped1=(589.8, 429.8), ped2=(567.1, 475.9), q_ver=(411.3, 516), q_bra=(433.1, 554), q_ponta=(368.8, 538), q_par1=(394.5, 505), q_par2=(519.9, 534.7), defl2=(358.6, 408.1), mot1=(392.6, 343.7), mot2=(408, 358), magneto=(453.8, 466.4), faixa_tanque=(383.5, 239.9)),
    "giro-12": dict(pivo=(616.25, 459.5), bolsoT=(584.5, 357), bolsoF=(528, 338.25), cotovelo=(603.25, 414.25), tampaF=(554.25, 311.75), telaB=(647, 344), telaF=(602.75, 321.75), tampaC=(617, 287), junta=(561.25, 238), paraf_tanque=(514, 239.75), abaT=(492.75, 280.75), rabetaF=(715.5, 280.75), bac1=(707.25, 339), bac2=(664.25, 366.25), ped1=(647.75, 435.25), ped2=(626.75, 483.5), q_ver=(473, 526.25), q_bra=(498.75, 561.75), q_par1=(447.5, 516), q_par2=(570.75, 543.5), defl1=(409.5, 357.75), defl2=(431.75, 414), mot1=(460, 346.5), magneto=(522.75, 474.25), faixa_tanque=(460.5, 239.25)),
}
FOTOS = sorted(LIDO); LADO = {n: (-1 if n < "giro-08" else 1) for n in FOTOS}
OBS = [(i, PONTOS.index(k), *uv) for i, n in enumerate(FOTOS) for k, uv in LIDO[n].items()]
OI, OK = np.array([o[0] for o in OBS]), np.array([o[1] for o in OBS]); OUV = np.array([o[2:] for o in OBS], float); OS = np.array([LADO[FOTOS[i]] for i in OI], float)

# comuns: largura dos dois pneus (mm), potência da queda da banda, guidão virado (graus), lado da roda da frente (mm)
COMUNS = ["largura_t", "largura_d", "banda_t", "banda_d", "guidao", "lado_d"]; X0 = np.array([130, 100, 3, 3, 0, 0.]); HC = np.array([2, 2, .2, .2, .3, 1.]); DP = np.array([6, 6, 1, 1, 3, 3.]); K = 6
HCAM = np.array([.2, .2, .1, .3, 2, 1, 1.]); DIST = (8.0, 1.5)           # distância da câmera: pouco presa pelos dados; faixa das câmeras da P68
SP, SB = .8, 1.0                                                         # desvio de leitura, em pixels: ponto e beirada do pneu (a beirada tem 29 leituras por roda, que erram juntas)
CASTER = .4538; EIXO_DIR = np.array([-math.sin(CASTER), 0, math.cos(CASTER)])


def secao(cx, raio, larg, exp, aba, n=120, m=25):
    """Pontos do pneu: banda que cai com a potência `exp` até o ombro; do ombro ao aro (raio 231 mm) a parede entra `aba` da meia largura."""
    t = np.linspace(-1, 1, m); u = np.abs(t); f = np.minimum(u / .8, 1); y = larg / 2 * np.sign(t) * np.where(u < .8, np.sin(f * math.pi / 2), 1 - aba * ((u - .8) / .2) ** 2)
    meio = raio - .5 * (raio - .2312); r = np.where(u < .8, raio - (raio - meio) * f ** exp, meio - (meio - .2312) * (u - .8) / .2); a = np.linspace(0, 2 * math.pi, n, endpoint=False)
    return np.stack([(cx + r[:, None] * np.cos(a)).ravel(), np.repeat(y, n), (raio + r[:, None] * np.sin(a)).ravel()], 1)


def pneus(x=X0, k=(0, 0)):
    """k: erro de raio de cada pneu, para o sorteio. A roda da frente gira em volta da coluna de direção (caster e trail do fato)."""
    T = secao(0, RT + k[0], x[0] / 1000, x[2], .22); D = secao(EE, RD + k[1], x[1] / 1000, x[3], .22); D[:, 1] += x[5] / 1000; g = math.radians(x[4]); o = np.array([EE + .085, 0, 0])
    v = D - o; D = o + v * math.cos(g) + np.cross(EIXO_DIR, v) * math.sin(g) + np.outer(v @ EIXO_DIR, EIXO_DIR) * (1 - math.cos(g)); return T, D


def borda(A, p, u, alcance=9):
    """Distância (px, com fração) de p até a beirada do alfa na direção u; nan se não houver uma só passagem de dentro para fora."""
    t = np.arange(-alcance, alcance + .01, .5); q = p[:, None] + u[:, None] * t[None, :, None] - .5; i = np.floor(q).astype(int); f = q - i; h, w = A.shape
    g = lambda dx, dy: A[np.clip(i[..., 1] + dy, 0, h - 1), np.clip(i[..., 0] + dx, 0, w - 1)]
    a = (g(0, 0) * (1 - f[..., 0]) + g(1, 0) * f[..., 0]) * (1 - f[..., 1]) + (g(0, 1) * (1 - f[..., 0]) + g(1, 1) * f[..., 0]) * f[..., 1]
    d = a >= .5; troca = d[:, :-1] & ~d[:, 1:]; so = (troca.sum(1) == 1) & d[:, 0] & ~d[:, -1]; k = troca.argmax(1); r = np.arange(len(p)); a0, a1 = a[r, k], a[r, k + 1]
    return np.where(so, t[k] + .5 * (a0 - .5) / np.maximum(a0 - a1, 1e-6), np.nan)


def residuo(c, A, W):
    """Distâncias da beirada dos dois pneus ao alfa: arco de baixo de cada um, e o lado de fora."""
    out = []; q = [projetar(P, c) for P in W]; esq = q[0][:, 0].mean() < q[1][:, 0].mean()
    for i, Q in enumerate(q):
        para_esq = esq if i == 0 else not esq; g = np.radians(np.arange(35, 176, 5)); g = g if para_esq else math.pi - g          # 90 = para baixo; 180 = para a esquerda
        u = np.stack([np.cos(g), np.sin(g)], 1); p = Q[(Q @ u.T).argmax(0)]; out.append(borda(A, p, u))
    return np.concatenate(out)


def projeta_pontos(C, M, qual=None):
    """Cada leitura projetada: C câmeras (n, 7), M pontos (m, 3) com y do lado esquerdo."""
    P = M[OK] * np.stack([np.ones(len(OK)), OS, np.ones(len(OK))], 1); o = np.empty((len(OK), 2))
    for i in range(len(C)) if qual is None else qual:
        k = OI == i; o[k] = projetar(P[k], C[i])
    return o


def ajuste(AL, C, M, comuns=X0, n=30, erro_b=None, erro_p=None, k=(0, 0), usa=None):
    """Câmeras, pneus e pontos de uma vez (Gauss-Newton com peso robusto)."""
    N, m = len(FOTOS), len(PONTOS); S = np.array(comuns, float); C = np.array(C, float); M = np.array(M, float); usa = np.ones(len(OK), bool) if usa is None else usa; eb = erro_b if erro_b is not None else np.zeros((N, 58)); ep = erro_p if erro_p is not None else np.zeros((len(OK), 2)); lam = 1e-3
    pneu_r = lambda S, C: np.stack([residuo(C[i], AL[i], W) + eb[i] for W in [pneus(S, k)] for i in range(N)]) / SB; ponto_r = lambda C, M: (projeta_pontos(C, M) - OUV - ep) / SP * usa[:, None]
    rob = lambda r: (np.sqrt(1 + (r / 2) ** 2) - 1) * 4; custo = lambda a, b, S, C: rob(np.where(np.isnan(a), 4, a)).sum() + rob(np.hypot(b[:, 0], b[:, 1])).sum() + (((S - X0) / DP) ** 2).sum() / 2 + (((C[:, 3] - DIST[0]) / DIST[1]) ** 2).sum() / 2
    a, b = pneu_r(S, C), ponto_r(C, M); y = custo(a, b, S, C); T = K + 7 * N + 3 * m
    for _ in range(n):
        H, g = np.zeros((T, T)), np.zeros(T); Ja = np.zeros((N, 58, K + 7)); Jb = np.zeros((len(OK), 2, 10))
        for j in range(K):
            d = np.eye(K)[j] * HC; Ja[:, :, j] = (pneu_r(S + d, C) - pneu_r(S - d, C)) / 2
        for j in range(7):
            d = np.eye(7)[j] * HCAM; Ja[:, :, K + j] = (pneu_r(S, C + d) - pneu_r(S, C - d)) / 2; Jb[:, :, j] = (ponto_r(C + d, M) - ponto_r(C - d, M)) / 2
        for j in range(3):
            d = np.eye(3)[j] * .002; Jb[:, :, 7 + j] = (ponto_r(C, M + d) - ponto_r(C, M - d)) / 2
        for i in range(N):
            J = Ja[i]; r = a[i]; ok = ~np.isnan(r) & ~np.isnan(J).any(1); J, r = J[ok], r[ok]; w = 1 / np.sqrt(1 + (r / 2) ** 2); ix = np.r_[np.arange(K), K + 7 * i + np.arange(7)]; H[np.ix_(ix, ix)] += (J * w[:, None]).T @ J; g[ix] += (J * w[:, None]).T @ r
        for q in range(len(OK)):
            J, r = Jb[q], b[q]; w = 1 / math.sqrt(1 + (r @ r) / 4); ix = np.r_[K + 7 * OI[q] + np.arange(7), K + 7 * N + 3 * OK[q] + np.arange(3)]; H[np.ix_(ix, ix)] += J.T @ J * w; g[ix] += J.T @ r * w
        H[range(K), range(K)] += (HC / DP) ** 2; g[:K] += (S - X0) / DP * HC / DP; iD = K + 7 * np.arange(N) + 3; H[iD, iD] += (HCAM[3] / DIST[1]) ** 2; g[iD] += (C[:, 3] - DIST[0]) / DIST[1] * HCAM[3] / DIST[1]; andou = False
        for _ in range(8):
            s = np.linalg.solve(H + np.diag(lam * np.diag(H) + 1e-9), -g); S1, C1, M1 = S + s[:K] * HC, C + s[K:K + 7 * N].reshape(N, 7) * HCAM, M + s[K + 7 * N:].reshape(m, 3) * .002; a1, b1 = pneu_r(S1, C1), ponto_r(C1, M1); y1 = custo(a1, b1, S1, C1)
            if y1 < y:
                andou = y - y1 > 1e-5 * y; S, C, M, a, b, y, lam = S1, C1, M1, a1, b1, y1, lam / 5; break
            lam *= 8
        if not andou:
            break
    return S, C, M, a * SB, b * SP


rms = lambda r: float(np.sqrt(np.nanmean(np.clip(r, -3, 3) ** 2)))


def sorteia(i):
    """Faixa: raio de cada pneu ±1,5 mm, beirada com 0,4 px comum a cada roda de cada foto, ponto com 0,8 px, e uma leitura em cada cinco de fora."""
    g = np.random.default_rng(1220 + i); return ajuste(AL, C_, M_, S_, 8, np.repeat(g.normal(0, .4, (len(FOTOS), 2)), 29, 1), g.normal(0, .8, (len(OK), 2)), g.normal(0, .0015, 2), g.random(len(OK)) > .2)[:3]


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]; AL = [ler_alfa(os.path.join(RAIZ, f"lab/public/pecas/ug2/{n}.png"))[..., 3] for n in FOTOS]
    M0 = np.array([(.6, .15, .5)] * len(PONTOS)); C0 = np.array([CAM[n] for n in FOTOS])
    for _ in range(6):                                                   # começo: pontos pelas câmeras da P68
        for j in range(len(PONTOS)):
            q = OK == j; J = []; r0 = projeta_pontos(C0, M0)[q] - OUV[q]
            for e in np.eye(3) * .002:
                M1 = M0.copy(); M1[j] += e; J.append(((projeta_pontos(C0, M1)[q] - OUV[q]) - r0).ravel() / .002)
            M0[j] -= np.linalg.lstsq(np.stack(J, 1), r0.ravel(), rcond=None)[0]
    S_, C_, M_, ra, rb = ajuste(AL, C0, M0, n=60); print("pneus: " + ", ".join(f"{k} {v:.2f}" for k, v in zip(COMUNS, S_)))
    for i, n in enumerate(FOTOS):
        print(f"  {n}: az {C_[i][0]:7.1f} el {C_[i][1]:5.2f} rol {C_[i][2]:5.2f} d {C_[i][3]:4.1f} | casca az {C0[i][0]:7.1f} el {C0[i][1]:5.2f} rol {C0[i][2]:5.2f} d {C0[i][3]:4.1f} | sobra: pneus {rms(ra[i]):.2f} px, pontos {rms(rb[OI == i]):.2f} px (média {rb[OI == i].mean(0).round(2)})")
    ns = int(a[a.index("--sorteio") + 1]) if "--sorteio" in a else 24
    with mp.get_context("fork").Pool(6) as ex:
        Z = ex.map(sorteia, range(ns), chunksize=1)
    dp = 2 * np.array([z[2] for z in Z]).std(0) * 1000; dc = 2 * np.array([z[1] for z in Z]).std(0); print("dois desvios das câmeras (az, el, rol):", dc[:, :3].round(2).tolist())
    for j, k in enumerate(PONTOS):
        print(f"  {k:13s} {(M_[j] * 1000).round(1)} ± {dp[j].round(1)}  sobra {rms(rb[OK == j]):.2f} px em {(OK == j).sum()} fotos")
    json.dump({"cameras": {n: C_[i].tolist() for i, n in enumerate(FOTOS)}, "pneus": dict(zip(COMUNS, S_.tolist())), "pontos": {k: {"m": M_[j].tolist(), "dp2_mm": dp[j].tolist()} for j, k in enumerate(PONTOS)},
               "sorteio": [{"cameras": {n: z[1][i].tolist() for i, n in enumerate(FOTOS)}, "pontos": z[2].tolist()} for z in Z]}, open(a[0], "w"), indent=1)
