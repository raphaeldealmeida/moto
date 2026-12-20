"""E018 · Pressão do óleo quente em marcha lenta.

Bomba de engrenagens (vazão ∝ rotação) contra os mancais e folgas, que vazam em regime laminar: p ∝ μ·rpm.
Calibrada no teste do manual (60 a 100 kPa a 1300–1500 rpm com o óleo a 50 °C). A viscosidade do 20W-50 segue a
equação de Walther (ASTM D341), ajustada pelos valores de catálogo a 40 °C e 100 °C; a densidade cai 0,064 %/K.
Mesma conta em lab/src/modelos/lubrificacao.ts.
"""
from __future__ import annotations

import math


def walther(nu40, nu100):
    """Coeficientes A, B de log10(log10(ν_cSt + 0,7)) = A − B·log10(T)."""
    y1 = math.log10(math.log10(nu40 * 1e6 + 0.7))
    y2 = math.log10(math.log10(nu100 * 1e6 + 0.7))
    x1, x2 = math.log10(313.15), math.log10(373.15)
    B = (y1 - y2) / (x2 - x1)
    return y1 + B * x1, B


def viscosidade_cinematica(e, T):
    A, B = walther(e["nu40"], e["nu100"])
    return (10 ** (10 ** (A - B * math.log10(T))) - 0.7) * 1e-6


def viscosidade_dinamica(e, T):
    rho = 870.0 * (1 - 0.00064 * (T - 288.15))
    return viscosidade_cinematica(e, T) * rho


def pressao(e, T, w):
    return e["pCal"] * viscosidade_dinamica(e, T) / viscosidade_dinamica(e, e["tCal"]) * w / e["wCal"]


def resumo(e):
    p_quente = pressao(e, e["tQuente"], e["wLenta"])
    return {"pressaoQuente": p_quente, "pressaoFria": pressao(e, e["tCal"], e["wLenta"]),
            "razao": p_quente / e["pCal"], "alerta": p_quente < e["pAlerta"],
            "nu50": viscosidade_cinematica(e, e["tCal"]), "nuQuente": viscosidade_cinematica(e, e["tQuente"])}


def curva(e, n=30):
    out = {"T": [], "pressao": []}
    for i in range(n + 1):
        T = 293.15 + 110.0 * i / n
        out["T"].append(T)
        out["pressao"].append(pressao(e, T, e["wLenta"]))
    return out
