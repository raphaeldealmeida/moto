"""E017 · Arrefecimento parado em marcha lenta: balanço de calor de um corpo só (líquido + metal do motor).

C·dT/dt = q − UA(T)·(T − T_ar), com q = fração × potência do combustível. UA soma o motor ao ar (sempre), o
radiador sem vento (só com o termostato aberto) e a ventoinha (liga a 98 °C, desliga a 92 °C: histerese).
O termostato abre de forma linear numa janela de 4 K em volta da temperatura de abertura. Euler de 1 s.
Mesma conta em lab/src/modelos/arrefecimento.ts.
"""
from __future__ import annotations

C_LIQUIDO = 1070.0 * 3400.0       # J/(m³·K): mistura água-etilenoglicol 50 %
C_ALUMINIO = 900.0                # J/(kg·K)


def capacidade(e):
    return e["volume"] * C_LIQUIDO + e["massaMetal"] * C_ALUMINIO


def abertura(e, T):
    a = (T - (e["tAbre"] - 2.0)) / 4.0
    return min(1.0, max(0.0, a))


def ua(e, T, ventoinha):
    return e["uaMotor"] + abertura(e, T) * (e["uaRadiador"] + (e["uaVentoinha"] if ventoinha else 0.0))


def equilibrio_sem_ventoinha(e):
    """Temperatura em que o calor que entra iguala o que sai, sem a ventoinha (bisseção em T)."""
    q = e["fracao"] * e["potencia"]
    lo, hi = e["tAr"], e["tAr"] + 500.0
    for _ in range(100):
        m = 0.5 * (lo + hi)
        if ua(e, m, False) * (m - e["tAr"]) < q:
            lo = m
        else:
            hi = m
    return 0.5 * (lo + hi)


def simular(e, t_fim=3600.0, dt=1.0, amostra=30):
    C = capacidade(e)
    q = e["fracao"] * e["potencia"]
    T, vent = e["tAr"], False
    out = {"t": [], "T": [], "ventoinha": []}
    t_liga, t_max, ligado = None, T, 0.0
    n = int(round(t_fim / dt))
    for i in range(n + 1):
        t = i * dt
        if not vent and T >= e["tLiga"]:
            vent = True
            if t_liga is None:
                t_liga = t
        elif vent and T <= e["tDesliga"]:
            vent = False
        if i % amostra == 0:
            out["t"].append(t)
            out["T"].append(T)
            out["ventoinha"].append(1.0 if vent else 0.0)
        t_max = max(t_max, T)
        if t >= t_fim - 600.0 and vent:
            ligado += dt
        if i == n:
            break
        T += dt * (q - ua(e, T, vent) * (T - e["tAr"])) / C
    return {"serie": out, "tLiga": t_liga, "tMax": t_max, "fracaoLigada": ligado / 600.0,
            "tEquilibrioSem": equilibrio_sem_ventoinha(e), "calor": q, "capacidade": C,
            "alerta": t_max >= e["tAlerta"]}
