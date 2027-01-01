"""Pele entre curvas (P92): casca fina cujo contorno, vincos e pontos foram achados no espaço cruzando fotos (curvas em 3D, não contorno de foto extrudado).

As curvas ficam onde as fotos as põem; entre elas a superfície é a mais lisa possível (mínima flexão). Serve às peças de plástico e de chapa do grupo A da P92.
Uso: `contorno` são trechos de curva em 3D que fecham a volta; `carta` leva um ponto do espaço para o plano em que a malha é traçada (qualquer vista em que a
peça não se dobre sobre si); `furos` são voltas nessa carta; `linhas`, curvas de dentro; `botoes`, rebaixos redondos com furo no meio.
"""
import numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt


def suave(C, n):
    """B-spline cúbica com as pontas presas nos pontos de controle C, em n pontos de passo quase igual."""
    C = np.asarray(C, float); K = len(C); g = min(3, K - 1); nos = np.r_[[0.] * g, np.linspace(0, 1, K - g + 1), [1.] * g]
    u = np.linspace(0, 1, 400); u[-1] = 1 - 1e-12; N = np.array([[float(nos[i] <= t < nos[i + 1]) for i in range(len(nos) - 1)] for t in u])
    for d in range(1, g + 1):
        M = np.zeros((len(u), N.shape[1] - 1))
        for i in range(M.shape[1]):
            a, b = nos[i + d] - nos[i], nos[i + d + 1] - nos[i + 1]
            M[:, i] = (0 if a == 0 else (u - nos[i]) / a * N[:, i]) + (0 if b == 0 else (nos[i + d + 1] - u) / b * N[:, i + 1])
        N = M
    return passo_igual(N @ C, n)


def passo_igual(P, n):
    P = np.asarray(P, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; u = np.linspace(0, s[-1], n)
    return np.stack([np.interp(u, s, P[:, k]) for k in range(P.shape[1])], 1)


comprimento = lambda P: float(np.linalg.norm(np.diff(np.asarray(P, float), axis=0), axis=1).sum())


def dentro(P, L):
    """Pontos dentro da volta fechada L (par-ímpar)."""
    x, y = P[:, 0], P[:, 1]; r = np.zeros(len(P), bool); A = np.asarray(L); B = np.roll(A, -1, 0)
    for a, b in zip(A, B):
        k = (a[1] > y) != (b[1] > y); r ^= k & (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1] + 1e-30) + a[0])
    return r


def ao_segmento(P, L, fecha=True):
    A = np.asarray(L, float); B = np.roll(A, -1, 0) if fecha else A[1:]; A = A if fecha else A[:-1]; d = np.full(len(P), 1e9)
    for a, b in zip(A, B):
        t = np.clip(((P - a) @ (b - a)) / ((b - a) @ (b - a) + 1e-30), 0, 1); d = np.minimum(d, np.linalg.norm(P - a - t[:, None] * (b - a), axis=1))
    return d


def laplace(V, F, n):
    """Laplaciano por cotangentes (denso) e área de cada vértice."""
    L = np.zeros((n, n)); A = np.zeros(n); T = V[F]
    for i in range(3):
        a, b, c = T[:, i], T[:, (i + 1) % 3], T[:, (i + 2) % 3]; u, v = b - a, c - a; cz = np.linalg.norm(np.cross(u, v), axis=1) if V.shape[1] == 3 else np.abs(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0])
        w = np.clip((u * v).sum(1) / (cz + 1e-9), -5, 20) / 2; j, k = F[:, (i + 1) % 3], F[:, (i + 2) % 3]
        np.add.at(L, (j, k), w); np.add.at(L, (k, j), w); np.add.at(A, F[:, i], cz / 6)
    L[np.arange(n), np.arange(n)] = -L.sum(1); return L, A


def normais(V, F):
    n = np.zeros_like(V); T = V[F]; c = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])
    for i in range(3): np.add.at(n, F[:, i], c)
    return n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12)


def na_pele(base, Q, ajuste=None):
    """Ponto em 3D e normal de cada ponto Q da carta: quádrica local ajustada aos vértices vizinhos da pele (uv, F, X). Não copia as facetas da malha.
    ajuste: função que leva os pontos do espaço para uma superfície mais bem conhecida."""
    uv, F, X = base; N0 = normais(X, F); e = np.linalg.norm(uv[F[:, 0]] - uv[F[:, 1]], axis=1); r = 1.5 * np.median(e); P, N = [], []
    for q in np.atleast_2d(Q):
        d2 = ((uv - q) ** 2).sum(1); k = np.argsort(d2)[:26]; h = max(r, np.sqrt(d2[k[9]])); w = np.exp(-d2[k] / h ** 2 * 1.6); u, v = ((uv[k] - q) / h).T
        A = np.stack([np.ones(len(k)), u, v, u * u, u * v, v * v], 1) * w[:, None]; c = np.linalg.solve(A.T @ A + np.diag([0, 1e-6, 1e-6, 1e-3, 1e-3, 1e-3]), A.T @ (X[k] * w[:, None])); n = np.cross(c[1], c[2]); n /= np.linalg.norm(n) + 1e-12
        s = np.sign(n @ N0[k[0]])
        if ajuste: c = ajuste(np.array([c[0], c[0] + c[1] * .05, c[0] + c[2] * .05])); n = np.cross(c[1] - c[0], c[2] - c[0]); n /= np.linalg.norm(n) + 1e-12
        P.append(c[0]); N.append(n * s)
    return np.array(P), np.array(N)


def chapa_lisa(P, v, lisura):
    """Função lisa de duas coordenadas pelos pontos P (n, 2) com valores v: placa fina com folga (lisura)."""
    P = np.asarray(P, float) / 100; U = lambda r2: r2 * np.log(r2 + 1e-12); n = len(P); M = np.zeros((n + 3, n + 3)); M[:n, :n] = U(((P[:, None] - P[None]) ** 2).sum(-1)) + lisura * np.eye(n); M[:n, n] = M[n, :n] = 1; M[:n, n + 1:] = P; M[n + 1:, :n] = P.T
    w = np.linalg.solve(M, np.r_[v, 0, 0, 0]); return lambda Q: (lambda q: U(((q[:, None] - P[None]) ** 2).sum(-1)) @ w[:n] + w[n] + q @ w[n + 1:])(np.asarray(Q, float) / 100)


def pele(contorno, carta, passo, linhas=(), pontos=(), furos=(), botoes=(), voltas=3, cru=False, relevo=None, ajuste=None):
    """contorno: [curva em 3D (n, 3), ...] em volta; linhas: [(curva, peso, vinco)]; pontos: [(p, peso)]; furos: [volta (n, 2) na carta];
    botoes: [(centro em 3D, raio do furo, raio do topo, raio do pé, altura na direção da normal)]; relevo: função que dá, para pontos
    do espaço, quanto a superfície anda na direção da normal (zero na beirada). Devolve V, F e os índices do contorno, trecho a trecho."""
    base = None if cru else pele(contorno, carta, passo, linhas, pontos, (), (), voltas, True)      # a superfície sem botões nem furos: os anéis miúdos enrugariam a conta
    pts3, trechos = [], []
    for C in contorno:
        C = np.asarray(C, float); ini = len(pts3); pts3 += list(C[:-1]); trechos.append([ini, ini + len(C) - 1])
    nb = len(pts3); borda3 = np.array(pts3); borda = carta(borda3); ligas = [(i, (i + 1) % nb) for i in range(nb)]
    U = [tuple(p) for p in borda]; alvo = [(i, p, 1e3) for i, p in enumerate(borda3)]; vincos = set(range(nb)); evita = []
    cen = [carta(np.asarray(b[0], float)[None])[0] for b in botoes]
    def roda(c, r, n):
        """Volta redonda de raio r na superfície em volta de c, vista na carta (que estica)."""
        h = 2.; p = na_pele(base, np.array([c, c + (h, 0), c + (0, h)]), ajuste)[0]; J = (p[1:] - p[0]) / h; u = J[0] / np.linalg.norm(J[0]); v = J[1] - u * (u @ J[1]); v /= np.linalg.norm(v)
        t = np.linspace(0, 2 * np.pi, n, endpoint=False); return c + np.linalg.solve(np.array([[u @ J[0], u @ J[1]], [0, v @ J[1]]]), r * np.array([np.cos(t), np.sin(t)])).T
    for i, b in enumerate(botoes):                                                  # o centro do botão é o pé da normal que passa pelo furo achado
        for _ in range(6):
            p = na_pele(base, np.array([cen[i], cen[i] + (2, 0), cen[i] + (0, 2)]), ajuste)[0]; J = (p[1:] - p[0]).T / 2; cen[i] = cen[i] + np.linalg.lstsq(J, np.asarray(b[0], float) - p[0], rcond=None)[0]
    for c, b in zip(cen, botoes): evita.append((c, np.linalg.norm(roda(c, b[3] + .9, 24) - c, axis=1).max() + passo * .5))
    for f in furos:
        i0 = len(U); U += [tuple(p) for p in f]; ligas += [(i0 + i, i0 + (i + 1) % len(f)) for i in range(len(f))]
    for C, peso, vinco in linhas:
        C = np.asarray(C, float); q = carta(C); ok = dentro(q, borda) & (ao_segmento(q, borda) > passo * .55)
        for f in furos: ok &= ~dentro(q, f) & (ao_segmento(q, f) > passo * .5)
        for c, r in evita: ok &= np.linalg.norm(q - c, axis=1) > r
        ant = None
        for j in range(len(C)):
            if not ok[j]: ant = None; continue
            U.append(tuple(q[j])); k = len(U) - 1; alvo.append((k, C[j], peso))
            if vinco: vincos.add(k)
            if ant is not None: ligas.append((ant, k))
            ant = k
    aneis = []
    for c, b in zip(cen, botoes):
        meio = (b[2] + b[3]) / 2
        for r, h, n in ((b[1], 1, 16), ((b[1] + b[2]) / 2, 1, 18), (b[2] - .7, 1, 28), (b[2], .93, 28), (b[2] + (b[3] - b[2]) * .3, .72, 28), (meio, .5, 28), (b[2] + (b[3] - b[2]) * .7, .28, 28), (b[3], .07, 28), (b[3] + .7, 0, 28)):
            i0 = len(U); U += [tuple(q) for q in roda(c, r, n)]; aneis.append((i0, n, h * b[4])); ligas += [(i0 + i, i0 + (i + 1) % n) for i in range(n)]
        furos = [*furos, np.array(U[aneis[-9][0]:aneis[-9][0] + 16])]
    lo, hi = borda.min(0), borda.max(0); g = np.array([(x + (j % 2) * passo / 2, y) for j, y in enumerate(np.arange(lo[1], hi[1], passo * .866)) for x in np.arange(lo[0], hi[0], passo)])
    g += np.random.default_rng(1).uniform(-.04, .04, g.shape) * passo
    ok = dentro(g, borda) & (ao_segmento(g, borda) > passo * .6)
    for f in furos: ok &= ao_segmento(g, f) > passo * .6
    for c, r in evita: ok &= np.linalg.norm(g - c, axis=1) > r
    fixos = np.array(U); d = np.min([np.linalg.norm(g - p, axis=1) for p in fixos], 0); U += [tuple(p) for p in g[ok & (d > passo * .6)]]
    r = delaunay_2d_cdt([Vector(p) for p in U], ligas, [], 0, 1e-4); uv = np.array([tuple(v) for v in r[0]]); F = np.array([list(f) for f in r[2]]); n = len(uv)
    de = {o: i for i, os_ in enumerate(r[3]) for o in os_}; alvo = [(de[i], p, w) for i, p, w in alvo]; vincos = {de[i] for i in vincos if i in de}
    F = F[dentro(uv[F].mean(1), borda)]                                             # os furos ficam tampados até a superfície estar pronta
    a = uv[F]; lado_ = np.max([np.linalg.norm(a[:, i] - a[:, (i + 1) % 3], axis=1) for i in range(3)], 0); naborda = np.isin(F, [de[i] for i in range(nb)]).all(1)
    F = F[~(naborda & (np.abs((a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0])) < .03 * passo * lado_))]      # lascas entre pontos quase em linha do contorno
    tem = {tuple(sorted(e)) for f in F for e in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0]))}; falta = [e for e in ligas if de[e[0]] != de[e[1]] and tuple(sorted((de[e[0]], de[e[1]]))) not in tem]
    if falta: print("PELE: arestas de linha que faltam na malha:", len(falta), [tuple(np.round(U[i], 1)) for i, _ in falta[:6]])
    usa = np.zeros(n, bool); usa[F] = True; novo = np.cumsum(usa) - 1; F = novo[F]; uv = uv[usa]; alvo = [(novo[i], p, w) for i, p, w in alvo if usa[i]]; vincos = [novo[i] for i in vincos if usa[i]]; n = len(uv)
    if not cru:                                                                     # a pele já está pronta: cada vértice novo cai nela; só a beirada guarda o lugar exato
        V, N = na_pele(base, uv, ajuste); ib = [novo[de[i]] for i in range(nb)]; V = V + N * (relevo(V)[:, None] if relevo else 0); V[ib] = borda3 + N[ib] * (relevo(borda3)[:, None] if relevo else 0)
        ok = np.ones(len(F), bool); m = uv[F].mean(1)
        for f in furos: ok &= ~dentro(m, f)
        F = F[ok]
        for i0, m, h in aneis:
            q = [novo[de[i]] for i in range(i0, i0 + m)]; V[q] += N[q] * h
        usa = np.zeros(n, bool); usa[F] = True; k = np.cumsum(usa) - 1
        return V[usa], k[F], [[int(k[novo[de[i % nb]]]) for i in range(a, b + 1)] for a, b in trechos], N[usa]
    Cp = []
    for p, w in pontos:                                                             # ponto solto: prende o lugar da malha onde ele cai na carta
        q = carta(np.asarray(p, float)[None])[0]; k = np.argsort(np.linalg.norm(uv - q, axis=1))[:3]; h = 1 / (np.linalg.norm(uv[k] - q, axis=1) + .3); Cp.append((k, h / h.sum(), np.asarray(p, float), w))
    bordas = np.zeros(n, bool); e = {}
    for f in F:
        for i in range(3): k = tuple(sorted((f[i], f[(i + 1) % 3]))); e[k] = e.get(k, 0) + 1
    for (i, j), c in e.items():
        if c == 1: bordas[i] = bordas[j] = True
    livre = ~bordas; livre[vincos] = False; X = uv
    for volta in range(voltas):
        L, A = laplace(X, F, n); M = -L * 1e-3; B = np.zeros((n, 3))                     # um pouco de tração, para nenhum vértice ficar solto
        for i in np.nonzero(livre)[0]:                                              # LᵀL linha a linha: o numpy do Blender multiplica matriz cheia devagar
            k = np.nonzero(L[i])[0]; M[np.ix_(k, k)] += np.outer(L[i, k], L[i, k]) * passo ** 2 / (A[i] + 1e-9)
        for i, p, w in alvo: M[i, i] += w; B[i] += w * np.asarray(p)
        for k, h, p, w in Cp:
            M[np.ix_(k, k)] += w * np.outer(h, h); B[k] += w * h[:, None] * p
        M[np.arange(n), np.arange(n)] += 1e-9; X = np.linalg.solve(M, B)
    return uv, F, X


def saia(V, F, ids, fora):
    """Aba que sai de uma beirada da malha: ids são os vértices da beirada, em ordem; fora, uma linha (ou várias) de pontos de mesmo número."""
    V = list(map(np.asarray, V)); F = [list(f) for f in F]; ant = list(ids)
    for linha in fora:
        atual = []
        for k, p in enumerate(linha):
            if np.linalg.norm(np.asarray(p) - V[ant[k]]) < 1e-3: atual.append(ant[k]); continue
            V.append(np.asarray(p, float)); atual.append(len(V) - 1)
        for i in range(len(ant) - 1):
            q = [ant[i], ant[i + 1], atual[i + 1], atual[i]]; q = [x for j, x in enumerate(q) if x not in q[:j]]
            if len(q) > 2: F.append(q)
        ant = atual
    return np.array(V), F


def casa(A, B, n=None):
    """Para cada ponto de A, um ponto de B que nunca anda para trás: o par de menor distância total (alinhamento dinâmico)."""
    A = np.asarray(A, float); B = passo_igual(B, n or 4 * len(A)); D = np.linalg.norm(A[:, None] - B[None], axis=2) ** 2; C = np.full(D.shape, 1e18); V = np.zeros(D.shape, int); C[0] = D[0]
    C[0, 1:] += 1e12
    for i in range(1, len(A)):
        m = np.minimum.accumulate(C[i - 1]); arg = np.zeros(D.shape[1], int); k = 0
        for q in range(D.shape[1]):
            if C[i - 1][q] < C[i - 1][k]: k = q
            arg[q] = k
        C[i] = m + D[i]; V[i] = arg
    j = D.shape[1] - 1; out = [j]
    for i in range(len(A) - 1, 0, -1): j = V[i, j]; out.append(j)
    return B[out[::-1]]
