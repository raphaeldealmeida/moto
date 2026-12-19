"""Modelo "whipple" (E008), de Meijaard et al. (2007), Apêndice A. Referência de lab/src/modelos/whipple.ts."""
from __future__ import annotations

import cmath
import math

BENCHMARK = dict(
    w=1.02, c=0.08, lambda_=math.pi / 10, g=9.81,
    rR=0.3, mR=2, IRxx=0.0603, IRyy=0.12,
    xB=0.3, zB=-0.9, mB=85, IBxx=9.2, IByy=11, IBzz=2.8, IBxz=2.4,
    xH=0.9, zH=-0.7, mH=4, IHxx=0.05892, IHyy=0.06, IHzz=0.00708, IHxz=-0.00756,
    rF=0.35, mF=3, IFxx=0.1405, IFyy=0.28,
)


def matrizes(p) -> dict:
    w, c, lam = p["w"], p["c"], p["lambda_"]
    sl, cl = math.sin(lam), math.cos(lam)
    IRzz, IFzz = p["IRxx"], p["IFxx"]
    mR, mB, mH, mF = p["mR"], p["mB"], p["mH"], p["mF"]
    rR, rF, xB, zB, xH, zH = p["rR"], p["rF"], p["xB"], p["zB"], p["xH"], p["zH"]
    mT = mR + mB + mH + mF
    xT = (xB * mB + xH * mH + w * mF) / mT
    zT = (-rR * mR + zB * mB + zH * mH - rF * mF) / mT
    ITxx = p["IRxx"] + p["IBxx"] + p["IHxx"] + p["IFxx"] + mR * rR ** 2 + mB * zB ** 2 + mH * zH ** 2 + mF * rF ** 2
    ITxz = p["IBxz"] + p["IHxz"] - mB * xB * zB - mH * xH * zH + mF * w * rF
    ITzz = IRzz + p["IBzz"] + p["IHzz"] + IFzz + mB * xB ** 2 + mH * xH ** 2 + mF * w ** 2
    mA = mH + mF
    xA = (xH * mH + w * mF) / mA
    zA = (zH * mH - rF * mF) / mA
    IAxx = p["IHxx"] + p["IFxx"] + mH * (zH - zA) ** 2 + mF * (rF + zA) ** 2
    IAxz = p["IHxz"] - mH * (xH - xA) * (zH - zA) + mF * (w - xA) * (rF + zA)
    IAzz = p["IHzz"] + IFzz + mH * (xH - xA) ** 2 + mF * (w - xA) ** 2
    uA = (xA - w - c) * cl - zA * sl
    IAll = mA * uA ** 2 + IAxx * sl ** 2 + 2 * IAxz * sl * cl + IAzz * cl ** 2
    IAlx = -mA * uA * zA + IAxx * sl + IAxz * cl
    IAlz = mA * uA * xA + IAxz * sl + IAzz * cl
    mu = c / w * cl
    SR, SF = p["IRyy"] / rR, p["IFyy"] / rF
    ST = SR + SF
    SA = mA * uA + mu * mT * xT
    M = [[ITxx, IAlx + mu * ITxz], [IAlx + mu * ITxz, IAll + 2 * mu * IAlz + mu ** 2 * ITzz]]
    K0 = [[mT * zT, -SA], [-SA, -SA * sl]]
    K2 = [[0.0, (ST - mT * zT) / w * cl], [0.0, (SA + SF * sl) / w * cl]]
    C1 = [[0.0, mu * ST + SF * cl + ITxz / w * cl - mu * mT * zT],
          [-(mu * ST + SF * cl), IAlz / w * cl + mu * (SA + ITzz / w * cl)]]
    return {"M": M, "C1": C1, "K0": K0, "K2": K2}


def polinomio(m, v, g):
    def q(i, j):
        return [m["M"][i][j], v * m["C1"][i][j], g * m["K0"][i][j] + v * v * m["K2"][i][j]]

    def mult(a, b):
        return [a[0] * b[0], a[0] * b[1] + a[1] * b[0], a[0] * b[2] + a[1] * b[1] + a[2] * b[0],
                a[1] * b[2] + a[2] * b[1], a[2] * b[2]]

    p1, p2 = mult(q(0, 0), q(1, 1)), mult(q(0, 1), q(1, 0))
    return [x - p2[i] for i, x in enumerate(p1)]


def raizes(coef):
    """Durand–Kerner, como no TypeScript; ordenadas por parte real decrescente, depois imaginária."""
    n = len(coef) - 1
    a = [c / coef[0] for c in coef]

    def avaliar(z):
        r = 1 + 0j
        for i in range(1, n + 1):
            r = r * z + a[i]
        return r

    R = 1 + max(abs(x) for x in a[1:])
    z = [cmath.rect(R, 2 * math.pi * k / n + 0.4) for k in range(n)]
    for _ in range(2000):
        max_passo = 0.0
        novo = []
        for i, zi in enumerate(z):
            den = 1 + 0j
            for j in range(n):
                if j != i:
                    den *= zi - z[j]
            passo = avaliar(zi) / den
            max_passo = max(max_passo, abs(passo))
            novo.append(zi - passo)
        z = novo
        if max_passo < 1e-15 * R:
            break
    limpo = [complex(r.real, 0.0 if abs(r.imag) < 1e-9 * max(1, abs(r.real)) else r.imag) for r in z]
    return sorted(limpo, key=lambda r: (-round(r.real, 9), -r.imag))


def autovalores(p, v):
    return raizes(polinomio(matrizes(p), v, p["g"]))


def maior_real(p, v):
    return max(r.real for r in autovalores(p, v))


def _biseccao(p, lo, hi):
    s_lo = math.copysign(1, maior_real(p, lo))
    for _ in range(100):
        meio = 0.5 * (lo + hi)
        if math.copysign(1, maior_real(p, meio)) == s_lo:
            lo = meio
        else:
            hi = meio
    return 0.5 * (lo + hi)


def faixa_estavel(p, v_max=15.0):
    passo = 0.05
    vA = vB = math.nan
    anterior = maior_real(p, 0)
    i = 1
    while i * passo <= v_max + 1e-9:
        v = i * passo
        atual = maior_real(p, v)
        if math.isnan(vA) and anterior >= 0 and atual < 0:
            vA = _biseccao(p, v - passo, v)
        elif not math.isnan(vA) and anterior < 0 and atual >= 0:
            vB = _biseccao(p, v - passo, v)
            break
        anterior = atual
        i += 1
    if math.isnan(vA):
        return None
    return {"vWeave": vA, "vCapsize": math.inf if math.isnan(vB) else vB}


def simular(p, v, T, t0, t1, t_fim, dt, phi0=0.0):
    m = matrizes(p)
    M = m["M"]
    det = M[0][0] * M[1][1] - M[0][1] * M[1][0]
    Mi = [[M[1][1] / det, -M[0][1] / det], [-M[1][0] / det, M[0][0] / det]]

    def K(i, j):
        return p["g"] * m["K0"][i][j] + v * v * m["K2"][i][j]

    def torque(t):
        return T if t0 <= t < t1 else 0.0

    def f(t, y):
        phi, delta, dphi, ddelta = y
        r0 = -v * (m["C1"][0][0] * dphi + m["C1"][0][1] * ddelta) - (K(0, 0) * phi + K(0, 1) * delta)
        r1 = torque(t) - v * (m["C1"][1][0] * dphi + m["C1"][1][1] * ddelta) - (K(1, 0) * phi + K(1, 1) * delta)
        return [dphi, ddelta, Mi[0][0] * r0 + Mi[0][1] * r1, Mi[1][0] * r0 + Mi[1][1] * r1]

    y = [phi0, 0.0, 0.0, 0.0]
    t = 0.0
    passo_amostra = max(1, round(0.01 / dt))
    out = []
    n = round(t_fim / dt)
    for k in range(n + 1):
        if k % passo_amostra == 0:
            out.append({"t": t, "phi": y[0], "delta": y[1], "dphi": y[2], "ddelta": y[3], "torque": torque(t)})
        k1 = f(t, y)
        k2 = f(t + dt / 2, [yi + dt / 2 * k1[i] for i, yi in enumerate(y)])
        k3 = f(t + dt / 2, [yi + dt / 2 * k2[i] for i, yi in enumerate(y)])
        k4 = f(t + dt, [yi + dt * k3[i] for i, yi in enumerate(y)])
        y = [yi + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) for i, yi in enumerate(y)]
        t = (k + 1) * dt
    return out
