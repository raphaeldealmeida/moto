"""E014 · Motor pelo ciclo: potência e torque a plena carga previstos da geometria e da literatura.

IMEP = η_i · EV(v_p) · ρ_ar · e_ar,   η_i = f · (1 − r^(1−γ))   (rendimento indicado);
FMEP = fator · (0,97 + 0,05·v_p + 0,05/9·v_p²) bar   (Heywood, eq. 13.11, em velocidade média do pistão);
BMEP = IMEP − FMEP;   T = BMEP·Vd/(4π);   P = T·ω.
Nenhum número de potência ou torque desta moto entra: eles ficam para a validação. Mesma conta em
lab/src/modelos/ciclo.ts.
"""
from __future__ import annotations

import math


def vp(e, w):
    """Velocidade média do pistão (m/s) a ω rad/s."""
    return e["S"] * w / math.pi


def ev(e, w):
    return max(0.0, e["evMax"] * (1 - e["evCurv"] * (vp(e, w) - e["vpEv"]) ** 2))


def torque(e, w):
    eta_i = e["f"] * (1 - e["r"] ** (1 - e["gama"]))
    imep = eta_i * ev(e, w) * e["rho"] * e["eAr"]
    v = vp(e, w)
    fmep = e["fAtrito"] * (0.97e5 + 0.05e5 * v + 0.05e5 / 9 * v * v)
    return (imep - fmep) * e["Vd"] / (4 * math.pi)


def curva(e, rpm0=2000.0, rpm1=12000.0, n=1000):
    out = {"rpm": [], "torque": [], "potencia": []}
    for i in range(n + 1):
        r = rpm0 + (rpm1 - rpm0) * i / n
        w = r * math.pi / 30
        T = torque(e, w)
        out["rpm"].append(r)
        out["torque"].append(T)
        out["potencia"].append(T * w)
    return out


def resumo(e):
    c = curva(e)
    iP = max(range(len(c["rpm"])), key=lambda i: c["potencia"][i])
    iT = max(range(len(c["rpm"])), key=lambda i: c["torque"][i])
    eta_i = e["f"] * (1 - e["r"] ** (1 - e["gama"]))
    return {"potenciaMax": c["potencia"][iP], "rpmPotencia": c["rpm"][iP],
            "torqueMax": c["torque"][iT], "rpmTorque": c["rpm"][iT], "rendimentoIndicado": eta_i,
            "bmepTorqueMax": c["torque"][iT] * 4 * math.pi / e["Vd"]}
