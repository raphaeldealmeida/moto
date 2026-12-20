"""E019 · Consumo em velocidade constante: força de estrada × consumo específico do motor.

F = m·g·Crr + ½·ρ·CdA·v²;  potência no motor = F·v / η_transmissão;  vazão de combustível = BSFC × potência;
distância por volume = v / (vazão ÷ densidade do combustível). Mesma conta em lab/src/modelos/consumo.ts.
"""
from __future__ import annotations


def ponto(e, v):
    F = e["massa"] * e["g"] * e["crr"] + 0.5 * e["rho"] * e["cda"] * v * v
    P = F * v / e["eta"]
    vazao = e["bsfc"] * P / e["rhoComb"]          # m³/s
    return {"forca": F, "potencia": P, "economia": v / vazao, "litrosPor100km": vazao / v * 1e3 * 1e5}


def resumo(e):
    p = ponto(e, e["v"])
    return dict(p, autonomia=p["economia"] * e["tanque"], v=e["v"])


def curva(e, n=24, v0=8.0, v1=38.0):
    out = {"v": [], "economia": []}
    for i in range(n + 1):
        v = v0 + (v1 - v0) * i / n
        out["v"].append(v)
        out["economia"].append(ponto(e, v)["economia"])
    return out
