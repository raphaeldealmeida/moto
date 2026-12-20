"""Monoshock de montagem direta (sem link): geometria no plano lateral do quadro, eixo traseiro de projeto na origem.

- D: olhal de baixo, preso na balança a b do pivô (ao longo da linha pivô → eixo) e h acima dela;
- U: olhal de cima, preso no quadro; o amortecedor passa pelo ponto da mola visto na foto (Q) e tem comprimento ℓ na
  posição de referência (α = α0);
- a mola tem rigidez ks e comprimento livre ℓLivre; o amortecedor tem cs. Torque generalizado na balança:
  Q_α = [ks (ℓLivre − ℓ) − cs ℓ̇] · ∂ℓ/∂α.
ks, ℓLivre e cs saem de três condições: a taxa de roda na referência é a da E010 (balanca.rigidez_roda), a moto fica
parada no α0 com a carga estática, e o amortecimento na roda é o da E010. Só a progressividade vem da geometria.
Mesma conta em lab/src/modelos/monoshock.ts.
"""
from __future__ import annotations

import math


def pontos(m, al):
    """Olhais (x, z) no quadro para o ângulo α da balança, e ∂D/∂α."""
    P, b, h = m["P"], m["b"], m["h"]
    c, s = math.cos(al), math.sin(al)
    D = [P[0] - b * c - h * s, P[1] - b * s + h * c]
    dD = [b * s - h * c, -b * c - h * s]
    return D, dD


def comprimento(m, al):
    """ℓ(α) e ∂ℓ/∂α."""
    D, dD = pontos(m, al)
    U = m["U"]
    ex, ez = U[0] - D[0], U[1] - D[1]
    L = math.hypot(ex, ez)
    return L, -(ex * dD[0] + ez * dD[1]) / L


def montar(P, al0, b, h, Q, L0):
    """Geometria pelo pivô P, α0, b, h, o ponto visto Q e o comprimento L0 na referência."""
    m = {"P": list(P), "b": b, "h": h}
    D, _ = pontos(dict(m, U=[0.0, 0.0]), al0)
    ex, ez = Q[0] - D[0], Q[1] - D[1]
    k = math.hypot(ex, ez)
    m["U"] = [D[0] + L0 * ex / k, D[1] + L0 * ez / k]
    return m


def calibrar(m, al0, kAl, cAl, torque0):
    """ks, cs e ℓLivre a partir da rigidez e do amortecimento em α (kAl, cAl) e do torque estático na referência."""
    L, dl = comprimento(m, al0)
    ks = kAl / (dl * dl)
    m = dict(m, ks=ks, cs=cAl / (dl * dl), Llivre=L + torque0 / (ks * dl))
    return m


def torque(m, al, wal):
    L, dl = comprimento(m, al)
    return (m["ks"] * (m["Llivre"] - L) - m["cs"] * dl * wal) * dl


def energia(m, al):
    L, _ = comprimento(m, al)
    return 0.5 * m["ks"] * (m["Llivre"] - L) ** 2


def curva(m, Lb, al0, alMin, alMax, n=25):
    """Ao longo do curso: curso da roda (m, positivo comprimindo), curso do amortecedor (m), relação de alavanca
    (dℓ/d curso da roda) e taxa de roda (N/m, só a mola, com o termo geométrico)."""
    out = {"curso": [], "cursoAmort": [], "relacao": [], "taxa": []}
    L0, _ = comprimento(m, al0)
    for i in range(n + 1):
        al = alMax + (alMin - alMax) * i / n
        L, dl = comprimento(m, al)
        h = 1e-6
        Lp, dlp = comprimento(m, al + h)
        Lm, dlm = comprimento(m, al - h)
        d2l = (dlp - dlm) / (2 * h)
        lev = Lb * math.cos(al)
        rel = dl / lev
        kal = m["ks"] * dl * dl - m["ks"] * (m["Llivre"] - L) * d2l
        out["curso"].append((al0 - al) * Lb * math.cos(al0))   # como o compT da E010
        out["cursoAmort"].append(L0 - L)
        out["relacao"].append(rel)
        out["taxa"].append(kal / (lev * lev))
    return out
