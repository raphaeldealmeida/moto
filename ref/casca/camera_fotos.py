"""P68 · Câmera de cada foto da moto, ajustada pela silhueta, e o IoU da casca contra a foto.

Uso: blender -b --python ref/casca/camera_fotos.py -- <casca.glb> <saida.json> [--inicio cameras.json] [--so giro-01,giro-05] [--imagens pasta]
Fotos: dados/fotos-ug2.json (fundo transparente: a silhueta sai do canal alfa).
Câmera (graus de liberdade, os mesmos para qualquer casca): azimute, elevação, rolagem, distância, escala e centro (7 números).
Referencial da moto: x para a frente, y para a esquerda, z para cima, origem no contato do pneu traseiro. Azimute 0 = câmera à frente; 90 = à esquerda.
Custo, do grosso ao fino: distância (até 6 px) de cada pixel errado até o contorno da foto: um espelho fora do lugar não puxa a câmera inteira;
no último passo, 1 − IoU. A rotina é a mesma para a casca antiga e para a nova.
"""
import json
import math
import os
import pathlib
import sys

for _v in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"):   # um fio por processo: já há um processo por foto
    os.environ[_v] = "1"

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from glb_aberto import aberto  # noqa: E402

RAIZ = pathlib.Path(__file__).resolve().parents[2]
W, H = 1059, 706
DENSO = None                                                            # amostra densa, só para o IoU final
ALVO = np.array([0.66, 0.0, 0.58])
CHUTE = {1: 0, 2: -32, 3: -42, 4: -68, 5: -90, 6: -108, 7: -138, 8: 180, 9: 142, 10: 118, 11: 90, 12: 70, 13: 42, 14: 55}


def projetar(P, c):
    """Pontos (n, 3) → pixels (n, 2) na foto de 1059 × 706. c = [az, el, rol, dist, escala px/m no alvo, cx, cy], graus e metros."""
    az, el, ro, d, s, cx, cy = c
    a, e, r = math.radians(az), math.radians(el), math.radians(ro)
    f = np.array([math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)])     # do alvo para a câmera
    di = np.array([-math.sin(a), math.cos(a), 0.0]); ci = np.cross(f, di)
    di, ci = di * math.cos(r) + ci * math.sin(r), ci * math.cos(r) - di * math.sin(r)
    Q = P - ALVO; z = d / (d - Q @ f)
    return np.stack([cx + s * z * (Q @ di), cy - s * z * (Q @ ci)], 1)


def amostrar(V, F, n, semente=1):
    A, B, C = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    ar = np.linalg.norm(np.cross(B - A, C - A), axis=1); g = np.random.default_rng(semente)
    k = g.choice(len(F), n, p=ar / ar.sum()); u, v = g.random((2, n)); t = u + v > 1; u[t], v[t] = 1 - u[t], 1 - v[t]
    return A[k] + (B - A)[k] * u[:, None] + (C - A)[k] * v[:, None]


def cresce(m):
    o = m.copy(); o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]; return o


def mancha(P, c, esc):
    w, h = int(W * esc), int(H * esc); q = np.floor(projetar(P, c) * esc).astype(int) + 4
    ok = (q[:, 0] >= 0) & (q[:, 0] < w + 8) & (q[:, 1] >= 0) & (q[:, 1] < h + 8)
    m = np.zeros((h + 8, w + 8), bool); m[q[ok, 1], q[ok, 0]] = True
    return ~cresce(~cresce(m))[4:-4, 4:-4]


def distancia(m, teto=6):
    """Distância (px) até a mancha m, por crescimento, limitada."""
    d = np.zeros(m.shape); a = m.copy()
    for k in range(1, teto + 1):
        b = cresce(a); d[b & ~a] = k; a = b
    d[~a] = teto; return d


def reduz(alfa, esc):
    w, h = int(W * esc), int(H * esc); y = ((np.arange(h) + 0.5) / esc).astype(int); x = ((np.arange(w) + 0.5) / esc).astype(int)
    return alfa[np.ix_(y, x)]


def nelder(f, x0, passo, n):
    k = len(x0); S = [np.array(x0, float)] + [np.array(x0, float) + np.eye(k)[i] * passo[i] for i in range(k)]; y = [f(s) for s in S]
    for _ in range(n):
        o = np.argsort(y); S = [S[i] for i in o]; y = [y[i] for i in o]; m = np.mean(S[:-1], 0); r = 2 * m - S[-1]; fr = f(r)
        if fr < y[0]:
            e = 3 * m - 2 * S[-1]; fe = f(e); S[-1], y[-1] = (e, fe) if fe < fr else (r, fr)
        elif fr < y[-2]:
            S[-1], y[-1] = r, fr
        else:
            q = (m + S[-1]) / 2 if fr >= y[-1] else (m + r) / 2; fq = f(q)
            if fq < min(fr, y[-1]):
                S[-1], y[-1] = q, fq
            else:
                S = [S[0]] + [(s + S[0]) / 2 for s in S[1:]]; y = [y[0]] + [f(s) for s in S[1:]]
    i = int(np.argmin(y)); return S[i], y[i]


def ajustar(arg):
    nome, alfa, P, c0 = arg
    ys, xs = np.nonzero(alfa)
    if c0 is None:
        az = CHUTE[int(nome[-2:])] if nome.startswith("giro") else -90
        chutes = []
        for da in (-12, -6, 0, 6, 12):
            for el in (2, 8):
                c = np.array([az + da, el, 0, 5.0, 400, 0, 0], float); q = projetar(P, c)
                lo, hi = np.percentile(q, 0.2, 0), np.percentile(q, 99.8, 0)
                c[4] *= ((ys.max() - ys.min()) / (hi[1] - lo[1]))
                q = projetar(P, c); lo, hi = np.percentile(q, 0.2, 0), np.percentile(q, 99.8, 0)
                c[5:] = [(xs.min() + xs.max()) / 2 - (lo[0] + hi[0]) / 2, (ys.min() + ys.max()) / 2 - (lo[1] + hi[1]) / 2]; chutes.append(c)
    else:
        chutes = [np.array(c0, float)]
    melhor = None
    for esc, n, k in ((0.125, 130, 1.0), (0.25, 110, 0.6), (0.33, 90, 0.4)):
        a = reduz(alfa, esc); fora, dentro = distancia(a), distancia(~a); p = P[::{0.125: 12, 0.25: 4, 0.33: 1}[esc]]

        def custo(c):
            if not (2.2 < c[3] < 14 and -12 < c[1] < 30 and abs(c[2]) < 6):
                return 1e9
            m = mancha(p, c, esc)
            if esc > 0.3:                                                # último passo: a própria medida (1 − IoU)
                return 1 - (m & a).sum() / (m | a).sum()
            return (fora[m].sum() + dentro[~m].sum()) / a.sum()
        passo = np.array([6, 3, 1, 1.2, 25, 20, 20]) * k; res = []
        for c in chutes:
            for volta in range(1 if esc < 0.2 else 3):                   # recomeça com o simplex aberto: sai de mínimo local
                c, y = nelder(custo, c, passo * (1 if volta % 2 == 0 else -0.6), n)
            res.append((c, y))
        res.sort(key=lambda r: r[1]); chutes = [r[0] for r in res[:4 if esc < 0.2 else 1]]; melhor = res[0]
    m = mancha(DENSO, melhor[0], 0.5); a = reduz(alfa, 0.5)
    return nome, [round(float(x), 4) for x in melhor[0]], float((m & a).sum() / (m | a).sum())


def ler_casca(caminho):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=aberto(caminho)); V, F, n = [], [], 0
    dep = bpy.context.evaluated_depsgraph_get()
    for o in bpy.context.scene.objects:
        if o.type != "MESH":
            continue
        me = o.evaluated_get(dep).data; me.calc_loop_triangles(); v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", v)
        M = np.array(o.matrix_world); v = v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
        f = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get("vertices", f); V.append(v); F.append(f.reshape(-1, 3) + n); n += len(v)
    V, F = np.concatenate(V), np.concatenate(F)
    # Triângulos sempre na mesma ordem, a começar pelo mesmo canto: a amostra sorteada não muda quando só a ordem do arquivo muda (P100).
    rep = np.unique(np.round(V * 1e7).astype(np.int64), axis=0, return_inverse=True)[1].reshape(-1)[F]; k = rep.argmin(1); i = np.arange(len(F))[:, None]; g = (k[:, None] + np.arange(3)) % 3
    F, rep = F[i, g], rep[i, g]; return V, F[np.lexsort(rep.T[::-1])]


def ler_alfa(caminho):
    import bpy
    im = bpy.data.images.load(str(caminho)); w, h = im.size; p = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(p); return p.reshape(h, w, 4)[::-1]


def gravar(caminho, rgb):
    import bpy
    h, w = rgb.shape[:2]; im = bpy.data.images.new("x", w, h); q = np.ones((h, w, 4), np.float32); q[..., :3] = rgb[::-1]; im.pixels.foreach_set(q.ravel()); im.filepath_raw = str(caminho); im.file_format = "PNG"; im.save()


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]; op = lambda n: a[a.index(n) + 1] if n in a else None
    V, F = ler_casca(a[0]); P = amostrar(V, F, 110000); DENSO = amostrar(V, F, 2500000)
    ini = json.load(open(op("--inicio")))["cameras"] if op("--inicio") else {}
    fotos = [pathlib.Path(f["arquivo"]) for f in json.load(open(RAIZ / "dados/fotos-ug2.json"))["fotos"] if "galeria" not in f["arquivo"]]
    if op("--so"):
        fotos = [f for f in fotos if f.stem in op("--so").split(",")]
    A = {f.stem: ler_alfa(RAIZ / "lab/public" / f) for f in fotos}
    import multiprocessing as mp
    with mp.get_context("fork").Pool(14) as ex:
        R = ex.map(ajustar, [(n, x[..., 3] > 0.5, P, ini.get(n, {}).get("c")) for n, x in A.items()], chunksize=1)
    cams = {n: {"c": c, "iou": round(i, 4)} for n, c, i in R}
    json.dump({"casca": a[0], "cameras": cams}, open(a[1], "w"), indent=1)
    for n, c in cams.items():
        print("CAM", n, c["iou"], c["c"])
    if op("--imagens"):
        d = pathlib.Path(op("--imagens")); d.mkdir(parents=True, exist_ok=True)
        for n, x in A.items():
            m = mancha(DENSO, cams[n]["c"], 0.5); al = reduz(x[..., 3] > 0.5, 0.5); r = np.ones(m.shape + (3,), np.float32)
            r[m & al] = 0.72; r[al & ~m] = (0.9, 0.15, 0.1); r[m & ~al] = (0.1, 0.3, 0.95); gravar(d / f"{n}.png", r)
