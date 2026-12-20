"""E012 · Carga elétrica: alternador trifásico de ímã permanente, retificador e regulador, contra o consumo.

Por fase (estrela): E = k·ω (força eletromotriz), R (resistência) e X = Λ·ω (reatância). A ponte retificadora
ligada à bateria regulada impõe, na fundamental, uma tensão de fase V = (Vdc + 2·Vd)/2,34 em fase com a corrente:
    E² = (V + I·R)² + (I·X)²   →   I de fase;   corrente contínua = I·√(3/2).
k sai da tensão em vazio; Λ sai da corrente de carga publicada a 4000 rpm em 14 V. Mesma conta em
lab/src/modelos/eletrica.ts.
"""
from __future__ import annotations

import math

K_PONTE = 2.34          # Vdc ≈ 2,34 × tensão de fase RMS (ponte de 6 pulsos)


def corrente(e, w, vdc):
    """Corrente contínua disponível (A) a ω rad/s, entregando em vdc volts."""
    E = e["k"] * w
    V = (vdc + 2 * e["Vd"]) / K_PONTE
    if E <= V:
        return 0.0
    R, X = e["Rph"], e["Lam"] * w
    a = R * R + X * X
    disc = V * V * R * R - a * (V * V - E * E)
    I = (-V * R + math.sqrt(disc)) / a
    return I * math.sqrt(1.5)


def calibrar(e, w_cal, vazio, i_cal, v_cal):
    """k pela tensão em vazio (entre fases) e Λ pela corrente de carga publicada."""
    k = vazio / math.sqrt(3) / w_cal
    V = (v_cal + 2 * e["Vd"]) / K_PONTE
    I = i_cal / math.sqrt(1.5)
    E = k * w_cal
    X2 = (E * E - (V + I * e["Rph"]) ** 2) / (I * I)
    if X2 <= 0:
        raise ValueError("a tensão em vazio não basta para a corrente publicada")
    return dict(e, k=k, Lam=math.sqrt(X2) / w_cal)


def consumo(e, farol=True, ventoinha=False):
    """Corrente de consumo (A) com o motor ligado."""
    c = e["base"]
    if farol:
        c += (e["farol"] + e["posicao"]) / e["Vreg"]
    if ventoinha:
        c += e["ventoinha"]
    return c


def rot_inicio(e, carga):
    """Rotação (rad/s) em que a corrente disponível iguala a carga: daí para cima, a bateria carrega."""
    lo, hi = 1.0, 2000.0
    if corrente(e, hi, e["Vreg"]) < carga:
        return math.inf
    for _ in range(80):
        m = 0.5 * (lo + hi)
        if corrente(e, m, e["Vreg"]) >= carga:
            hi = m
        else:
            lo = m
    return 0.5 * (lo + hi)


def resumo(e):
    so_farol = consumo(e, True, False)
    tudo = consumo(e, True, True)
    wl = e["w_lenta"]
    return {
        "consumoFarol": so_farol, "consumoTudo": tudo,
        "rotInicioFarol": rot_inicio(e, so_farol), "rotInicioTudo": rot_inicio(e, tudo),
        "sobraLentaTudo": corrente(e, wl, e["Vreg"]) - tudo,
        "corrente4000": corrente(e, 4000 * math.pi / 30, 14.0),
        "k": e["k"], "Lam": e["Lam"],
    }


def curva(e, n=60, rpm_max=10000.0):
    out = {"rpm": [], "corrente": []}
    for i in range(n + 1):
        r = rpm_max * i / n
        out["rpm"].append(r)
        out["corrente"].append(corrente(e, r * math.pi / 30, e["Vreg"]))
    return out


def bateria_parada(e):
    """Com a chave ligada e o motor parado: horas até a bateria cair à fração que ainda dá partida."""
    carga_util = e["fracUtil"] * e["cargaBateria"]
    return {"consumoChave": e["consumoChave"], "segundos": carga_util / e["consumoChave"],
            "horas": carga_util / e["consumoChave"] / 3600}
