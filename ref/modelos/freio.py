"""Modelos "freio" (E002) e "frenagem" (E003). Referência de lab/src/modelos/freio.ts."""
from __future__ import annotations

import math


def _area(d: float) -> float:
    return math.pi * d * d / 4


def cadeia_freio(forcaMao, razaoManete, dMestre, dPistaoPinca, nPistoes, eficiencia, muPastilha,
                 raioEfetivo, raioRoda, massa) -> dict:
    forca_mestre = forcaMao * razaoManete
    pressao = forca_mestre / _area(dMestre)
    area_pinca = nPistoes * _area(dPistaoPinca)
    forca_aperto = pressao * eficiencia * area_pinca
    forca_atrito = 2 * muPastilha * forca_aperto
    torque = forca_atrito * raioEfetivo
    forca_pneu = torque / raioRoda
    return {
        "forcaMestre": forca_mestre,
        "pressao": pressao,
        "ganhoHidraulico": area_pinca / _area(dMestre),
        "forcaAperto": forca_aperto,
        "forcaAtrito": forca_atrito,
        "torqueDisco": torque,
        "forcaPneu": forca_pneu,
        "desaceleracao": forca_pneu / massa,
        "ganhoTotal": forca_pneu / forcaMao,
        "torquePorPascal": eficiencia * area_pinca * 2 * muPastilha * raioEfetivo,
    }


def limites_frenagem(g, L, x, h, mu) -> dict:
    d_stoppie = g * (L - x) / h
    denom = L - mu * h
    d_pneu_d = mu * g * x / denom if denom > 0 else math.inf
    return {
        "dDianteiro": min(d_pneu_d, d_stoppie),
        "dTraseiro": mu * g * (L - x) / (L + mu * h),
        "dAmbos": min(mu * g, d_stoppie),
        "dStoppie": d_stoppie,
        "limitaDianteiro": "pneu" if d_pneu_d < d_stoppie else "stoppie",
    }


def distancia_parada(v0, d, tSubida) -> dict:
    if not d > 0:
        return {"distancia": math.inf, "tempo": math.inf}
    if not tSubida > 0:
        return {"distancia": v0 * v0 / (2 * d), "tempo": v0 / d}
    perda = d * tSubida / 2
    if v0 <= perda:
        t = math.sqrt(2 * v0 * tSubida / d)
        return {"distancia": v0 * t - d * t * t * t / (6 * tSubida), "tempo": t}
    v1 = v0 - perda
    s_rampa = v0 * tSubida - d * tSubida * tSubida / 6
    return {"distancia": s_rampa + v1 * v1 / (2 * d), "tempo": tSubida + v1 / d}


def desaceleracao_equivalente(v0, distancia, tSubida) -> float:
    lo, hi = 0.01, 50.0
    for _ in range(200):
        meio = 0.5 * (lo + hi)
        if distancia_parada(v0, meio, tSubida)["distancia"] > distancia:
            lo = meio
        else:
            hi = meio
    return 0.5 * (lo + hi)


def pedal_para_travar(cadeia, g, L, x, h, mu):
    """E016: só com o freio traseiro, a desaceleração em que a roda traseira trava (limite da E003) e a força no
    pedal que leva a ela. `cadeia` é a saída de cadeia_freio com a força de entrada de 1 N (ganho por newton)."""
    d = limites_frenagem(g, L, x, h, mu)["dTraseiro"]
    massa = cadeia["forcaPneu"] / cadeia["desaceleracao"]
    forca_pneu = massa * d
    forca_pe = forca_pneu / cadeia["ganhoTotal"]
    return {"dTraseiro": d, "forcaPneu": forca_pneu, "forcaPe": forca_pe,
            "pressao": cadeia["pressao"] * forca_pe}
