"""Contorno de roda numa foto lateral, por programa (P20): raio a cada passo a partir de um centro aproximado, borda onde o escuro (pneu)
acaba contra o fundo claro, só nos arcos pedidos; elipse livre por mínimos quadrados e descarte de pontos a mais de `tol` px dela.
Uso: python3 ref/reprojecao/contorno.py foto.jpg cx cy rmin rmax a0 a1 [--passo 2] [--limiar 100] [--tol 1.5] [--claro] [--saida pts.json]
 - ângulos em graus, no sentido da imagem (0 = direita, 90 = para baixo); a0..a1 pode passar de 360 (ex.: 150 400).
 - padrão: pneu ESCURO por dentro e fundo CLARO por fora (luminância > limiar nos 6 px seguintes). Com --claro: peça CLARA por dentro, fundo escuro por fora.
Com --gradiente: em vez do limiar, a borda é o maior degrau de luminância (de escuro para claro, ou o contrário com --claro) numa janela
de ±`--janela` px em volta do raio esperado `--r` (útil quando o pneu e o fundo têm brilhos parecidos).
Só biblioteca padrão; lê a imagem pelo ImageMagick (convert)."""
import json, math, subprocess, sys, statistics

def ler(foto):
    raw = subprocess.run(["convert", foto, "-colorspace", "Gray", "-depth", "8", "pgm:-"], capture_output=True, check=True).stdout
    p = raw.split(b"\n", 3); W, H = map(int, p[1].split()); return W, H, p[3]

def elipse(pts):
    rows = [[x * x, x * y, y * y, x, y] for x, y in pts]; n = 5
    M = [[sum(r[i] * r[j] for r in rows) for j in range(n)] for i in range(n)]; v = [sum(r[i] for r in rows) for i in range(n)]
    for i in range(n):
        q = max(range(i, n), key=lambda k: abs(M[k][i])); M[i], M[q] = M[q], M[i]; v[i], v[q] = v[q], v[i]
        for k in range(i + 1, n):
            f = M[k][i] / M[i][i]
            for j in range(i, n): M[k][j] -= f * M[i][j]
            v[k] -= f * v[i]
    s = [0.0] * n
    for i in reversed(range(n)): s[i] = (v[i] - sum(M[i][j] * s[j] for j in range(i + 1, n))) / M[i][i]
    a, b, c, d, e = s; den = b * b - 4 * a * c
    x0 = (2 * c * d - b * e) / den; y0 = (2 * a * e - b * d) / den
    f0 = 1 + a * x0 * x0 + b * x0 * y0 + c * y0 * y0
    tr, dt = a + c, a * c - b * b / 4; l1 = tr / 2 + math.sqrt(tr * tr / 4 - dt); l2 = tr / 2 - math.sqrt(tr * tr / 4 - dt)
    return x0, y0, math.sqrt(f0 / l1), math.sqrt(f0 / l2), 0.5 * math.atan2(b, a - c)

def main():
    a = sys.argv[1:]; foto = a[0]; cx, cy, rmin, rmax, a0, a1 = map(float, a[1:7])
    op = lambda n, d: a[a.index("--" + n) + 1] if "--" + n in a else d
    passo, limiar, tol, claro = float(op("passo", 2)), float(op("limiar", 100)), float(op("tol", 1.5)), "--claro" in a
    W, H, D = ler(foto)
    def L(x, y):
        x0, y0 = int(x), int(y)
        if not (0 <= x0 < W - 1 and 0 <= y0 < H - 1): return None
        fx, fy = x - x0, y - y0; g = lambda i, j: D[j * W + i]
        return g(x0, y0) * (1 - fx) * (1 - fy) + g(x0 + 1, y0) * fx * (1 - fy) + g(x0, y0 + 1) * (1 - fx) * fy + g(x0 + 1, y0 + 1) * fx * fy
    dentro = (lambda v: v > limiar) if claro else (lambda v: v < limiar)
    pts = []; ang = a0
    while ang <= a1:
        co, si = math.cos(math.radians(ang)), math.sin(math.radians(ang)); borda = None
        if "--gradiente" in a:
            r0, jan = float(op("r", (rmin + rmax) / 2)), float(op("janela", 15)); melhor = (0, None)
            r = r0 - jan
            while r <= r0 + jan:
                v1 = L(cx + (r - 3) * co, cy + (r - 3) * si); v2 = L(cx + (r + 3) * co, cy + (r + 3) * si)
                if v1 is not None and v2 is not None:
                    deg = (v1 - v2) if claro else (v2 - v1)
                    if deg > melhor[0]: melhor = (deg, r)
                r += 0.5
            if melhor[1] is not None and melhor[0] > float(op("minimo", 30)): borda = (cx + melhor[1] * co, cy + melhor[1] * si, melhor[1])
            if borda: pts.append(borda)
            ang += passo; continue
        r = rmax
        while r >= rmin:                                   # de fora para dentro: a primeira peça (escura) que encontra
            v = L(cx + r * co, cy + r * si)
            if v is not None and dentro(v):
                fora = [L(cx + (r + k) * co, cy + (r + k) * si) for k in (2, 3, 4, 5, 6)]
                if all(f is not None and not dentro(f) for f in fora): borda = (cx + r * co, cy + r * si, r); break
            r -= 0.5
        if borda: pts.append(borda)
        ang += passo
    med = statistics.median(p[2] for p in pts)
    P = [(p[0], p[1]) for p in pts if abs(p[2] - med) < 0.06 * med]
    for it in range(4):
        x0, y0, A, B, t = elipse(P); c, s = math.cos(-t), math.sin(-t)
        dd = lambda p: (math.hypot(((p[0] - x0) * c - (p[1] - y0) * s) / A, ((p[0] - x0) * s + (p[1] - y0) * c) / B) - 1) * min(A, B)
        if it < 3: P = [p for p in P if abs(dd(p)) < tol]
    rms = (sum(dd(p) ** 2 for p in P) / len(P)) ** .5
    res = {"centro": [x0, y0], "semieixos": [A, B], "angulo_graus": math.degrees(t), "razao": min(A, B) / max(A, B), "rms_px": rms, "n_bruto": len(pts), "n": len(P), "pontos": [[round(x, 1), round(y, 1)] for x, y in P]}
    print({k: (round(v, 3) if isinstance(v, float) else v) for k, v in res.items() if k != "pontos"})
    if "--saida" in a: json.dump(res, open(op("saida", ""), "w"))

if __name__ == "__main__": main()
