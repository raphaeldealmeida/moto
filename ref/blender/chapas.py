"""Chapas plásticas da P92: folhas de espessura igual sobre uma grade de pontos, chapas planas e a junção delas numa peça só (a grade fina de `fundido` funde o que se cruza)."""
import bmesh
import bpy
import numpy as np

from solidos import malha, volume

ESP = 2.3          # espessura suposta das capas de plástico, em mm
N = np.array


def folha(G, esp=ESP, vira=1):
    """Chapa fechada sobre a grade G (linhas × pontos × 3); a espessura cresce contra a normal (ou a favor, se vira = -1)."""
    G = np.asarray(G, float); m, n = G.shape[:2]; a, b = np.gradient(G, axis=0), np.gradient(G, axis=1); nn = np.cross(b, a); nn /= np.linalg.norm(nn, axis=2)[..., None] + 1e-12; H = G - nn * esp * vira; k = m * n; i = lambda r, c: r * n + c; F = []
    for r in range(m - 1):
        for c in range(n - 1): q = [i(r, c), i(r, c + 1), i(r + 1, c + 1), i(r + 1, c)]; F += [q, [v + k for v in q[::-1]]]
    volta = [i(0, c) for c in range(n)] + [i(r, n - 1) for r in range(1, m)] + [i(m - 1, c) for c in range(n - 2, -1, -1)] + [i(r, 0) for r in range(m - 2, 0, -1)]
    F += [[p, q, q + k, p + k] for p, q in zip(volta, volta[1:] + volta[:1])]; ob = malha(np.vstack([G.reshape(-1, 3), H.reshape(-1, 3)]).tolist(), F)
    if volume(ob) < 0: bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.to_mesh(ob.data); bm.free()
    return ob


def chapa(cantos, esp):
    """Chapa plana entre os cantos, metade da espessura para cada lado."""
    c = N(cantos, float); n = np.zeros(3)
    for a, b in zip(c, np.roll(c, -1, 0)): n += np.cross(a - c[0], b - c[0])
    n *= esp / 2 / np.linalg.norm(n); m = len(c); return malha(np.vstack([c - n, c + n]).tolist(), [list(range(m)), list(range(m, 2 * m))] + [[i, (i + 1) % m, (i + 1) % m + m, i + m] for i in range(m)])


def arco(a, b, c, n=7):
    """Curva de a até c, puxada para b."""
    t = np.linspace(0, 1, n)[:, None]; return ((1 - t) ** 2 * N(a, float) + 2 * t * (1 - t) * N(b, float) + t * t * N(c, float)).tolist()


def junta(a, *outros):
    """Põe sólidos fechados numa malha só; quem os funde é a grade fina de fundido()."""
    for o in outros:
        if volume(o) < 0: bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()
    bm = bmesh.new(); [bm.from_mesh(o.data) for o in (a, *outros)]; bm.to_mesh(a.data); bm.free(); [bpy.data.objects.remove(o) for o in outros]; return a


def so_a_maior(ob):
    """Tira as cascas miúdas que a grade deixa (bolhas por dentro e lascas soltas). Recusa se alguma tiver mais de 60 vértices."""
    bm = bmesh.new(); bm.from_mesh(ob.data); visto, L = set(), []
    for v in bm.verts:
        if v in visto: continue
        g = [v]; pilha = [v]; visto.add(v)
        while pilha:
            for e in pilha.pop().link_edges:
                for w in e.verts:
                    if w not in visto: visto.add(w); pilha.append(w); g.append(w)
        L.append(g)
    L.sort(key=len); print("cascas", [(len(g), tuple(round(x) for x in g[0].co)) for g in L]); assert all(len(g) < 60 for g in L[:-1]), "peça solta"
    bmesh.ops.delete(bm, geom=[v for g in L[:-1] for v in g], context="VERTS"); bm.to_mesh(ob.data); bm.free(); return ob
