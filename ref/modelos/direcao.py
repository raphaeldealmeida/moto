"""Modelo "direcao" (E009). Referência de lab/src/modelos/direcao.ts."""
from __future__ import annotations

import math


def _dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def _cross(a, b):
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]


def _add(a, b):
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]


def _sub(a, b):
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]


def _mul(a, k):
    return [a[0] * k, a[1] * k, a[2] * k]


def _norm(a):
    return math.sqrt(_dot(a, a))


def offset(caster, raio, trail):
    return raio * math.sin(caster) - trail * math.cos(caster)


def _girar(v, u, a):
    return _add(_add(_mul(v, math.cos(a)), _mul(_cross(u, v), math.sin(a))), _mul(u, _dot(u, v) * (1 - math.cos(a))))


def esterco(caster, raio, trail, delta) -> dict:
    e, R = caster, raio
    G = [trail, 0.0, 0.0]
    u = [-math.sin(e), 0.0, math.cos(e)]
    W0 = [0.0, 0.0, R]
    Q = _add(G, _mul(u, _dot(_sub(W0, G), u)))
    o = _sub(W0, Q)
    W = _add(Q, _girar(o, u, delta))
    n = _girar([0.0, 1.0, 0.0], u, delta)
    zh = [0.0, 0.0, 1.0]
    pz = _sub(zh, _mul(n, _dot(zh, n)))
    P = _add(W, _mul(pz, -R / _norm(pz)))
    queda = P[2]
    c = _cross(n, zh)
    rumo = _mul(c, 1 / _norm(c))
    s = queda / math.cos(e)
    Gd = _sub(_add(G, _mul(u, s)), [0.0, 0.0, queda])
    Pd = _sub(P, [0.0, 0.0, queda])
    d = _sub(Gd, Pd)
    return {
        "queda": queda,
        "trailSolo": _dot(d, rumo),
        "lateralContato": Pd[1],
        "trailNormal": _norm(_cross(_sub(Pd, Gd), u)),
        "anguloSolo": math.atan2(rumo[1], rumo[0]),
        "contato": Pd,
        "eixoNoSolo": Gd,
    }


def angulo_no_solo(caster, delta):
    return math.atan(math.tan(delta) * math.cos(caster))


def raio_de_giro(L, caster, delta):
    return L / math.sin(angulo_no_solo(caster, delta))


def esterco_maximo(L, caster, raio_giro):
    solo = math.asin(L / raio_giro)
    return math.atan(math.tan(solo) / math.cos(caster))


def mergulho(caster, raio, trail, L, c) -> dict:
    vx = L - c * math.sin(caster)
    vz = c * math.cos(caster)
    arfagem = math.atan2(vz, vx)
    novo = caster - arfagem
    d = offset(caster, raio, trail)
    return {
        "arfagem": arfagem,
        "caster": novo,
        "trail": (raio * math.sin(novo) - d) / math.cos(novo),
        "entreEixos": math.hypot(vx, vz),
    }


def compressao_frenagem(rigidez, massa, h, L, a, curso):
    return min(max(massa * a * h / L / rigidez, 0.0), curso)
