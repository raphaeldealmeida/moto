"""E017 · Arrefecimento parado em marcha lenta: balanço de calor de um corpo só (líquido + metal do motor).

C·dT/dt = q − UA(T)·(T − T_ar), com q = fração × potência do combustível. UA soma o motor ao ar (sempre), o
radiador sem vento (só com o termostato aberto) e a ventoinha (liga a 98 °C, desliga a 92 °C: histerese).
O termostato abre em linha reta (suposta) de tAbre, onde começa, até tPleno, toda aberta (as duas do manual, P43). Euler de 1 s.
Mesma conta em lab/src/modelos/arrefecimento.ts.
"""
from __future__ import annotations

import math

C_LIQUIDO = 1070.0 * 3400.0       # J/(m³·K): mistura água-etilenoglicol 50 %
C_ALUMINIO = 900.0                # J/(kg·K)


def capacidade(e):
    return e["volume"] * C_LIQUIDO + e["massaMetal"] * C_ALUMINIO


def abertura(e, T):
    a = (T - e["tAbre"]) / (e["tPleno"] - e["tAbre"])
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


# ---------- P11.2 · Outras perguntas: o vento sozinho segura o motor em plena carga, sem a ventoinha? ----------
# Radiador com o vento de marcha: o ar passa pelo núcleo a fracaoVento × v. Do lado do ar, UA_ar ∝ v_núcleo^n, ancorado
# no fato da ventoinha (a troca efetiva uaVentoinha com o ar a vVentoinha). A troca efetiva do núcleo com o ar de fora é
# ε·ṁ·cp, com ε = 1 − exp(−NTU) (o líquido quase não muda de temperatura no núcleo: capacidade do ar mínima).
# Calor ao líquido = k × potência no eixo: plena carga em 6ª (curva de torque na rotação da velocidade), potência
# máxima em qualquer marcha (pior caso) e estrada plana em velocidade constante (só comparação, carga parcial).
CP_AR = 1005.0                    # J/(kg·K)
EPS_MAX = 0.95                    # teto da efetividade na âncora (evita NTU infinito nas pontas das faixas)
CASOS_VENTO = ("sexta", "maxima", "plana")


def _interpolar(pontos, x):
    if x <= pontos[0][0]:
        return pontos[0][1]
    if x >= pontos[-1][0]:
        return pontos[-1][1]
    i = 1
    while pontos[i][0] < x:
        i += 1
    x0, y0 = pontos[i - 1]
    x1, y1 = pontos[i]
    return y0 + (y1 - y0) * (x - x0) / (x1 - x0)


def ar_nucleo(e, vn):
    """Capacidade do ar que atravessa o núcleo, ṁ·cp (W/K), com o ar a vn pelo núcleo."""
    return e["rhoAr"] * e["area"] * vn * CP_AR


def ua_ar_ancora(e):
    """UA do lado do ar na velocidade da ventoinha, tirado do fato da ventoinha: ε = uaVentoinha / (ṁ·cp)."""
    c = ar_nucleo(e, e["vVentoinha"])
    eps = min(EPS_MAX, e["uaVentoinha"] / c)
    return -math.log(1.0 - eps) * c


def radiador_vento(e, v):
    """Troca efetiva do radiador (W/K) com a moto a v (m/s), sem a ventoinha. Nunca abaixo do radiador sem vento."""
    vn = e["fracaoVento"] * v
    if vn <= 0.0:
        return e["uaRadiador"]
    c = ar_nucleo(e, vn)
    ua_ar = ua_ar_ancora(e) * (vn / e["vVentoinha"]) ** e["expoente"]
    return max(e["uaRadiador"], c * (1.0 - math.exp(-ua_ar / c)))


def potencia_eixo(e, v, caso):
    """Potência no eixo do motor (W) a v: 'sexta' plena carga em 6ª, 'maxima' a potência máxima, 'plana' estrada plana."""
    if caso == "plana":
        F = e["massa"] * e["g"] * e["crr"] + 0.5 * e["rhoAr"] * e["cda"] * v * v
        return F * v / e["eta"]
    if caso == "maxima":
        return max(w * t for w, t in e["curva"])
    w = v / e["raio"] * e["reducao6"]
    return _interpolar(e["curva"], w) * w


def calor_vento(e, v, caso):
    return e["k"] * potencia_eixo(e, v, caso)


def ua_vento(e, T, v):
    return e["uaMotor"] + abertura(e, T) * radiador_vento(e, v)


def margem_vento(e, v, caso):
    """Calor que o ar tira com o líquido a 98 °C menos o calor que entra (W). Positivo: equilibra abaixo de 98 °C."""
    return ua_vento(e, e["tLiga"], v) * (e["tLiga"] - e["tAr"]) - calor_vento(e, v, caso)


def equilibrio_vento(e, v, caso):
    q = calor_vento(e, v, caso)
    lo, hi = e["tAr"], e["tAr"] + 1000.0
    for _ in range(100):
        m = 0.5 * (lo + hi)
        if ua_vento(e, m, v) * (m - e["tAr"]) < q:
            lo = m
        else:
            hi = m
    return 0.5 * (lo + hi)


def v_max_sexta(e):
    """Velocidade no corte de giro em 6ª (fim do eixo das curvas)."""
    return e["omegaLimite"] * e["raio"] / e["reducao6"]


def v_max_plana(e):
    """Velocidade máxima em plano: a potência pedida pela estrada iguala a de plena carga em 6ª (bisseção)."""
    lo, hi = 0.3 * v_max_sexta(e), v_max_sexta(e)
    if potencia_eixo(e, hi, "plana") <= potencia_eixo(e, hi, "sexta"):
        return hi
    for _ in range(100):
        m = 0.5 * (lo + hi)
        if potencia_eixo(e, m, "plana") < potencia_eixo(e, m, "sexta"):
            lo = m
        else:
            hi = m
    return 0.5 * (lo + hi)


def faixas_vento(e, caso, dv=0.25):
    """Faixas de velocidade [a, b] (m/s), de 0 ao corte em 6ª, em que o equilíbrio sem ventoinha fica abaixo de 98 °C."""
    vmax = v_max_sexta(e)
    n = int(math.ceil(vmax / dv))
    xs = [vmax * i / n for i in range(n + 1)]
    ms = [margem_vento(e, x, caso) for x in xs]

    def cruza(a, b):
        sa = margem_vento(e, a, caso) > 0
        for _ in range(60):
            m = 0.5 * (a + b)
            if (margem_vento(e, m, caso) > 0) == sa:
                a = m
            else:
                b = m
        return 0.5 * (a + b)

    faixas, inicio = [], (xs[0] if ms[0] > 0 else None)
    for i in range(1, len(xs)):
        if (ms[i] > 0) != (ms[i - 1] > 0):
            x = cruza(xs[i - 1], xs[i])
            if ms[i] > 0:
                inicio = x
            else:
                faixas.append([inicio, x])
                inicio = None
    if inicio is not None:
        faixas.append([inicio, xs[-1]])
    return faixas


def a_partir_de(faixas, vmax):
    """Resposta da pergunta: a menor velocidade a partir da qual segura até o fim do eixo; None se não segura no fim."""
    if faixas and abs(faixas[-1][1] - vmax) < 1e-9:
        return faixas[-1][0]
    return None


def vento(e, n=40):
    """Curvas (calor, troca, equilíbrio) de 0 ao corte em 6ª e as faixas que seguram abaixo de 98 °C em cada caso."""
    vmax = v_max_sexta(e)
    out = {"v": [], "radiador": []}
    for c in CASOS_VENTO:
        out["calor_" + c] = []
        out["T_" + c] = []
    for i in range(n + 1):
        v = vmax * i / n
        out["v"].append(v)
        out["radiador"].append(radiador_vento(e, v))
        for c in CASOS_VENTO:
            out["calor_" + c].append(calor_vento(e, v, c))
            out["T_" + c].append(equilibrio_vento(e, v, c))
    faixas = {c: faixas_vento(e, c) for c in CASOS_VENTO}
    return {"curva": out, "vMax": vmax, "faixas": faixas, "aPartirDe": {c: a_partir_de(faixas[c], vmax) for c in CASOS_VENTO},
            "vMaxPlana": v_max_plana(e),
            "uaArAncora": ua_ar_ancora(e), "T100sexta": equilibrio_vento(e, 100 / 3.6, "sexta")}
