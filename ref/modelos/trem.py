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
