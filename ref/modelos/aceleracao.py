"""Modelo "aceleracao" (E005). Referência de lab/src/modelos/aceleracao.ts."""
from __future__ import annotations

import math

from .trem import interpolar


def _reducao(e, marcha):
    t = e["trem"]
    return t["primaria"] * t["marchas"][marcha - 1] * t["final"]


def resistencia(e, v):
    return 0.5 * e["rho"] * e["cda"] * v * v + e["crr"] * e["massa"] * e["g"]


def forca_motor(e, marcha, v):
    G = _reducao(e, marcha)
    r = e["trem"]["raioRoda"]
    omega = v / r * G
    if marcha == 1 and omega < e["omegaLargada"]:
        return {"forca": interpolar(e["curva"], e["omegaLargada"]) * G * e["trem"]["eficiencia"] / r,
                "omega": e["omegaLargada"], "acoplado": False, "corte": False}
    if omega >= e["omegaLimite"]:
        return {"forca": 0.0, "omega": omega, "acoplado": True, "corte": True}
    return {"forca": interpolar(e["curva"], omega) * G * e["trem"]["eficiencia"] / r,
            "omega": omega, "acoplado": True, "corte": False}


def _aceleracao(e, marcha, v, em_troca):
    Fres = resistencia(e, v)
    r = e["trem"]["raioRoda"]
    m_rodas = e["inerciaRodaD"] / e["raioDianteiro"] ** 2 + e["inerciaRodaT"] / r ** 2
    if em_troca:
        G = _reducao(e, marcha)
        return -Fres / (e["massa"] + m_rodas), "troca", v / r * G
    fm = forca_motor(e, marcha, v)
    G = _reducao(e, marcha)
    m_eq = e["massa"] + m_rodas + (e["inerciaMotor"] * G * G / r ** 2 if fm["acoplado"] else 0)
    a_motor = (fm["forca"] - Fres) / m_eq
    if fm["corte"]:
        return a_motor, "corte", fm["omega"]
    denom = m_eq - e["mu"] * e["massa"] * e["h"] / e["L"]
    a_tracao = (e["mu"] * e["massa"] * e["g"] * (e["L"] - e["x"]) / e["L"] - Fres) / denom if denom > 0 else math.inf
    a_empinar = e["g"] * e["x"] / e["h"]
    a, lim = a_motor, "motor"
    if a_tracao < a:
        a, lim = a_tracao, "tracao"
    if a_empinar < a:
        a, lim = a_empinar, "empinar"
    return a, lim, fm["omega"]


def arrancada(e) -> dict:
    t = s = v = 0.0
    marcha, fim_troca = 1, -1.0
    trocas = []
    t60 = t100 = t400 = math.nan
    k = 0
    h = e["dt"]
    while t < e["tMax"] - 1e-12:
        em_troca = fim_troca > 0 and t < fim_troca
        a1 = _aceleracao(e, marcha, v, em_troca)[0]
        v1 = v
        v2 = v + 0.5 * h * a1
        a2 = _aceleracao(e, marcha, v2, em_troca)[0]
        v3 = v + 0.5 * h * a2
        a3 = _aceleracao(e, marcha, v3, em_troca)[0]
        v4 = v + h * a3
        a4 = _aceleracao(e, marcha, v4, em_troca)[0]
        v_novo = max(0.0, v + (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4))
        s_novo = s + (h / 6) * (v1 + 2 * v2 + 2 * v3 + v4)
        if math.isnan(t60) and v_novo >= 60 / 3.6:
            t60 = t + h * (60 / 3.6 - v) / (v_novo - v)
        if math.isnan(t100) and v_novo >= 100 / 3.6:
            t100 = t + h * (100 / 3.6 - v) / (v_novo - v)
        if math.isnan(t400) and s_novo >= 402.336:
            t400 = t + h * (402.336 - s) / (s_novo - s)
        t, s, v = t + h, s_novo, v_novo
        k += 1
        if fim_troca > 0 and t >= fim_troca:
            marcha += 1
            fim_troca = -1.0
        if fim_troca < 0 and marcha < 6:
            G = _reducao(e, marcha)
            omega = v / e["trem"]["raioRoda"] * G
            trocar = False
            if e["trocaEm"] == "limite":
                trocar = omega >= 0.995 * e["omegaLimite"]
            elif omega > e["omegaLargada"]:
                trocar = (forca_motor(e, marcha + 1, v)["forca"] >= forca_motor(e, marcha, v)["forca"]
                          or omega >= 0.995 * e["omegaLimite"])
            if trocar:
                trocas.append({"t": t, "v": v, "de": marcha})
                fim_troca = t + e["tempoTroca"]
    return {"t60": t60, "t100": t100, "t400m": t400, "vFinal": v, "trocas": trocas}


def velocidade_maxima(e) -> dict:
    melhor = {"v": 0.0, "marcha": 1, "limitadaPeloCorte": False}
    for m in range(1, 7):
        G = _reducao(e, m)
        v_corte = e["omegaLimite"] / G * e["trem"]["raioRoda"] * 0.999999

        def saldo(v):
            return forca_motor(e, m, v)["forca"] - resistencia(e, v)

        corte = False
        if saldo(v_corte) >= 0:
            v, corte = v_corte, True
        else:
            hi = v_corte
            lo = hi
            while lo > 0.5 and saldo(lo) < 0:
                lo -= 0.25
            if lo <= 0.5:
                continue
            for _ in range(80):
                meio = 0.5 * (lo + hi)
                if saldo(meio) >= 0:
                    lo = meio
                else:
                    hi = meio
            v = lo
        if v > melhor["v"]:
            melhor = {"v": v, "marcha": m, "limitadaPeloCorte": corte}
    return melhor


def calibrar_cda(e, v_alvo) -> float:
    lo, hi = 0.05, 3.0
    for _ in range(100):
        meio = 0.5 * (lo + hi)
        if velocidade_maxima(dict(e, cda=meio))["v"] > v_alvo:
            lo = meio
        else:
            hi = meio
    return 0.5 * (lo + hi)
