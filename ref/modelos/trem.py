"""Modelo "trem" (E004). Referência de lab/src/modelos/trem.ts."""
from __future__ import annotations

import math


def interpolar(pontos, x):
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


def biela_manivela(curso, biela, theta, forcaPistao) -> dict:
    r = curso / 2
    l = biela
    raiz = math.sqrt(l * l - r * r * math.sin(theta) ** 2)
    posicao = r * math.cos(theta) + raiz
    braco = r * math.sin(theta) * (1 + r * math.cos(theta) / raiz)
    ang = math.asin(r * math.sin(theta) / l)
    return {
        "posicao": posicao,
        "deslocamentoDoPMS": r + l - posicao,
        "braco": braco,
        "torque": forcaPistao * braco,
        "forcaBiela": forcaPistao / math.cos(ang),
        "forcaLateral": forcaPistao * math.tan(ang),
        "anguloBiela": ang,
    }


def reducao_total(trem, marcha):
    return trem["primaria"] * trem["marchas"][marcha - 1] * trem["final"]


def cadeia_torque(trem, marcha, torqueMotor, omegaMotor) -> dict:
    G = reducao_total(trem, marcha)
    torque_roda = torqueMotor * G * trem["eficiencia"]
    return {
        "reducao": G,
        "torqueRoda": torque_roda,
        "forcaPneu": torque_roda / trem["raioRoda"],
        "omegaRoda": omegaMotor / G,
        "velocidade": omegaMotor / G * trem["raioRoda"],
    }


# ---------- P11.1: pistão e biela em alta rotação (inércia alternada) ----------

def _dx(r, l, th):
    """dx/dθ da posição do pino do pistão (medida do centro do virabrequim)."""
    R = math.sqrt(l * l - r * r * math.sin(th) ** 2)
    return -r * math.sin(th) - r * r * math.sin(th) * math.cos(th) / R


def _d2x(r, l, th):
    """d²x/dθ²: com ω constante, a aceleração do pistão é ω² vezes isto."""
    R = math.sqrt(l * l - r * r * math.sin(th) ** 2)
    return -r * math.cos(th) - r * r * math.cos(2 * th) / R - r ** 4 * math.sin(th) ** 2 * math.cos(th) ** 2 / R ** 3


def aceleracao_pistao(curso, biela, theta, omega):
    """Aceleração do pistão (m/s², positiva para fora do virabrequim) com ω constante."""
    return omega * omega * _d2x(curso / 2, biela, theta)


def inercia_pistao(e):
    """Velocidades, acelerações e força de inércia alternada a ω constante (cinemática exata).

    e: curso, biela (m), omega (rad/s), massaAlternada (kg), area (m²), pressaoPico (Pa).
    A velocidade máxima fica onde a aceleração zera, entre 0 e 90°: achada por bissecção (200 passos).
    """
    r, l, w, m = e["curso"] / 2, e["biela"], e["omega"], e["massaAlternada"]
    lam = r / l
    a, b = 0.0, math.pi / 2
    for _ in range(200):
        c = 0.5 * (a + b)
        if _d2x(r, l, c) < 0:
            a = c
        else:
            b = c
    th_v = 0.5 * (a + b)
    a_pms = -aceleracao_pistao(e["curso"], l, 0.0, w)       # módulo, para dentro
    a_pmi = aceleracao_pistao(e["curso"], l, math.pi, w)    # módulo, para fora
    f1 = m * r * w * w
    f_gas = e["pressaoPico"] * e["area"]
    return {
        "lambda": lam,
        "vMedia": e["curso"] * w / math.pi,
        "vMax": abs(_dx(r, l, th_v)) * w,
        "thetaVMax": th_v,
        "aPms": a_pms,
        "aPmi": a_pmi,
        "forcaPms": m * a_pms,
        "forcaPmi": m * a_pmi,
        "forca1": f1,
        "forca2": f1 * lam,
        "forcaGas": f_gas,
        "razaoGas": m * a_pms / f_gas,
    }
