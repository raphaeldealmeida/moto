"""Modelo "carga": transferência de carga longitudinal quase estática.

Referência do modelo em lab/src/modelos/carga.ts. Corpo rígido, sem suspensão, sem
aerodinâmica, piso plano. Referencial-base ISO 8855: x para a frente a partir do contato
traseiro, z para cima (docs/referenciais.md). Unidades SI.
"""
from __future__ import annotations


def cg_combinado(corpos: list[dict]) -> dict:
    m = sum(c["massa"] for c in corpos)
    if not m > 0:
        raise ValueError("massa total precisa ser positiva")
    return {
        "massa": m,
        "x": sum(c["massa"] * c["x"] for c in corpos) / m,
        "h": sum(c["massa"] * c["h"] for c in corpos) / m,
    }


def carga(g: float, L: float, corpos: list[dict], ax: float) -> dict:
    """Cargas verticais nos dois pneus para uma aceleração longitudinal ax (m/s²).

    Equilíbrio de momentos em torno do CG:
        Fz_diant = m (g x - ax h) / L
        Fz_tras  = m (g (L - x) + ax h) / L
    com x medido à frente do contato traseiro e h a altura do CG.
    """
    if not L > 0:
        raise ValueError("entre-eixos precisa ser positivo")
    cg = cg_combinado(corpos)
    m, x, h = cg["massa"], cg["x"], cg["h"]
    peso = m * g
    fz_d0 = peso * x / L
    fz_t0 = peso * (L - x) / L
    delta = m * ax * h / L
    return {
        "massa": m,
        "xCg": x,
        "hCg": h,
        "FzDiantEstatica": fz_d0,
        "FzTrasEstatica": fz_t0,
        "deltaFz": delta,
        "FzDiant": fz_d0 - delta,
        "FzTras": fz_t0 + delta,
        "axEmpina": g * x / h,
        "axStoppie": -g * (L - x) / h,
    }
