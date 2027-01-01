"""Sombreado suave dos GLB de peças: mede quanto sai facetado e grava as normais certas, sem mudar a forma (P93).

Uso (precisa de numpy; roda dentro ou fora do Blender):
  python3 ref/blender/facetas.py [arquivos]         mede (sem arquivos: todos os de lab/public/pecas/detalhado/)
  python3 ref/blender/facetas.py alisar [arquivos]  grava as normais nos que passam de 10 % (sem arquivos: em todos)

Aresta suave: de 3 a 30 graus entre os dois triângulos. Facetada: os dois lados não têm a mesma normal nela.
Ao alisar, arestas até QUINA graus ficam lisas e as outras continuam vivas; triângulos, posições e nomes não mudam, e só os
vértices repetidos à toa somem do arquivo.
"""
import glob, json, struct, sys
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1])); from glb_aberto import aberto, comprimido, comprimir  # noqa: E402

QUINA, LIMITE = 32, 10
TIPO = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
TAM = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def abre(arq):
    d = Path(aberto(arq)).read_bytes(); n = struct.unpack("<I", d[12:16])[0]; j = json.loads(d[20:20 + n]); return j, d[28 + n:]


def le(j, b, i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; n = TAM[a["type"]]; assert "byteStride" not in v
    return np.frombuffer(b, TIPO[a["componentType"]], a["count"] * n, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, n)


def arestas(P, I):
    """Pontos soldados, normal e área de cada triângulo, e os pares de cantos dos dois lados de cada aresta de dois triângulos, com o ângulo."""
    q = np.unique(np.round(P.astype(float) * 1e6).astype(np.int64), axis=0, return_inverse=True)[1].reshape(-1); Q = q[I]; p = P.astype(float)
    G = np.cross(p[I[:, 1]] - p[I[:, 0]], p[I[:, 2]] - p[I[:, 0]]); area = np.linalg.norm(G, axis=1); G = G / (area[:, None] + 1e-20)
    m = len(I); ca, cb = (np.concatenate([np.arange(m) * 3 + k for k in ks]) for ks in ((0, 1, 2), (1, 2, 0))); c = Q.reshape(-1)     # canto = 3·triângulo + k
    k = np.sort(np.stack([c[ca], c[cb]], 1), 1); o = np.lexsort((k[:, 1], k[:, 0])); k = k[o]; ig = (k[1:] == k[:-1]).all(1)
    dois = ig & ~np.r_[False, ig[:-1]] & ~np.r_[ig[1:], False]; s = np.where(dois)[0]; A, B = o[s], o[s + 1]
    ang = np.degrees(np.arccos(np.clip((G[ca[A] // 3] * G[ca[B] // 3]).sum(1), -1, 1))); ang[(area[ca[A] // 3] < 1e-14) | (area[ca[B] // 3] < 1e-14)] = 0
    igual = c[ca[A]] == c[ca[B]]; b1, b2 = np.where(igual, ca[B], cb[B]), np.where(igual, cb[B], ca[B])                              # o mesmo ponto do outro lado
    return c, G, area, ang, (ca[A], b1), (cb[A], b2)


def mede(arq):
    j, b = abre(arq); suaves = facet = 0
    for p in (p for m in j["meshes"] for p in m["primitives"]):
        P, N, I = le(j, b, p["attributes"]["POSITION"]), le(j, b, p["attributes"]["NORMAL"]), le(j, b, p["indices"]).reshape(-1, 3).astype(int)
        *_, ang, (a, d), _ = arestas(P, I); v = I.reshape(-1); s = (ang > 3) & (ang < 30)
        dif = np.degrees(np.arccos(np.clip((N[v[a]].astype(float) * N[v[d]]).sum(1), -1, 1))); suaves += int(s.sum()); facet += int((s & (dif > 2)).sum())
    return 100 * facet / max(suaves, 1), suaves


def normais(P, I, N):
    """Normal por canto: média dos triângulos ligados por arestas até QUINA, com peso de área e de ângulo (faces grandes e planas ficam planas).
    Triângulo sem área não tem direção: fica com a normal que já tinha (N, por canto)."""
    c, G, area, ang, p1, p2 = arestas(P, I); s = ang <= QUINA; x = np.concatenate([p1[0][s], p2[0][s]]); y = np.concatenate([p1[1][s], p2[1][s]]); g = np.arange(len(c))
    while True:
        antes = g.copy(); m = np.minimum(g[x], g[y]); np.minimum.at(g, x, m); np.minimum.at(g, y, m)
        if (g == antes).all(): break
    p = P.astype(float)[I]; e1 = np.roll(p, -1, 1) - p; e2 = np.roll(p, 1, 1) - p; co = (e1 * e2).sum(2) / (np.linalg.norm(e1, axis=2) * np.linalg.norm(e2, axis=2) + 1e-20)
    peso = (np.arccos(np.clip(co, -1, 1)) * area[:, None]).reshape(-1); S = np.zeros((len(c), 3)); np.add.at(S, g, np.repeat(G, 3, 0) * peso[:, None]); S = S[g]; t = np.linalg.norm(S, axis=1, keepdims=True)
    r = np.where(t > 1e-14, S / (t + 1e-30), np.repeat(G, 3, 0)); c1 = np.linalg.norm(r, axis=1); ruim = abs(c1 - 1) > 1e-3; n = N.astype(float); cn = np.linalg.norm(n, axis=1, keepdims=True)
    r[ruim] = np.where(cn > .5, n / (cn + 1e-30), (0, 0, 1))[ruim]; return r.astype(np.float32)


def alisa(arq, limite=LIMITE):
    """Regrava o arquivo se ele passa do limite. Devolve (antes, depois) em %."""
    antes = mede(arq)[0]
    if antes <= limite: return antes, antes
    estava = comprimido(arq); j, b = abre(arq); partes, vistas, acess = [], [], []
    def poe(x, tipo, alvo, limites=False):
        x = np.ascontiguousarray(x); d = x.tobytes(); vistas.append({"buffer": 0, "byteLength": len(d), "byteOffset": sum(map(len, partes)), "target": alvo}); partes.append(d + b"\0" * (-len(d) % 4))
        a = {"bufferView": len(vistas) - 1, "componentType": {np.dtype(np.uint16): 5123, np.dtype(np.uint32): 5125, np.dtype(np.float32): 5126}[x.dtype], "count": len(x), "type": tipo}
        if limites: a.update(max=x.max(0).tolist(), min=x.min(0).tolist())
        acess.append(a); return len(acess) - 1
    for p in (p for m in j["meshes"] for p in m["primitives"]):
        I = le(j, b, p["indices"]).reshape(-1, 3).astype(int); v = I.reshape(-1); at = {k: le(j, b, i)[v] for k, i in p["attributes"].items()}; P = le(j, b, p["attributes"]["POSITION"])
        # posição só se junta se for idêntica, bit a bit: arredondar abre frestas, e as conferências de colisão contam cruzamentos
        at["NORMAL"] = normais(P, I, at["NORMAL"]); chave = np.concatenate([at[k].copy().view(np.int32).astype(np.int64) if k == "POSITION" else np.round(at[k].astype(float) * 1e4).astype(np.int64) for k in at], 1)
        _, prim, inv = np.unique(chave, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); ordem = np.argsort(prim); novo = np.empty(len(ordem), int); novo[ordem] = np.arange(len(ordem)); prim = prim[ordem]
        p["attributes"] = {k: poe(x[prim], "VEC%d" % x.shape[1], 34962, k == "POSITION") for k, x in at.items()}
        p["indices"] = poe(novo[inv].astype(np.uint16 if len(prim) < 65535 else np.uint32)[:, None], "SCALAR", 34963)
    bin_ = b"".join(partes); j.update(accessors=acess, bufferViews=vistas, buffers=[{"byteLength": len(bin_)}])
    t = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode(); t += b" " * (-len(t) % 4)
    Path(arq).write_bytes(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(bin_)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(bin_), 0x004E4942) + bin_)
    if estava: comprimir(arq)                                                 # P100: arquivo comprimido volta comprimido
    return antes, mede(arq)[0]


if __name__ == "__main__":
    alisar = sys.argv[1:2] == ["alisar"]; arqs = sys.argv[1 + alisar:] or sorted(glob.glob(str(Path(__file__).resolve().parents[2] / "lab/public/pecas/detalhado/*.glb")))
    for f in arqs:
        if alisar:
            t = Path(f).stat().st_size; a, d = alisa(f); print(f"{Path(f).name}: {a:.0f}% -> {d:.0f}%, {t / 1e6:.2f} -> {Path(f).stat().st_size / 1e6:.2f} MB")
        else:
            a, n = mede(f); print(f"{Path(f).name}: {a:.0f}% de {n}")
