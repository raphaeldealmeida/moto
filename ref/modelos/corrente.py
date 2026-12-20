"""E015 · Folga da corrente ao longo do curso da suspensão traseira.

O comprimento do caminho em volta da coroa (no eixo) e do pinhão (no quadro) muda com o ângulo da balança.
A folga é medida no cavalete (suspensão toda estendida). O excesso de corrente nessa posição sai da folga do
manual pela flecha de um trecho frouxo de vão s: excesso = 8·δ²/(3·s), com a folga = 2·δ (para cima e para baixo).
Ao comprimir, o caminho cresce e come o excesso; se ele ficar negativo, a corrente estica.
Mesma conta em lab/src/modelos/corrente.ts.
"""
from __future__ import annotations

import math


def caminho(A, O, rC, rP):
    """Comprimento do caminho da corrente (correia aberta) e o vão reto entre as rodas dentadas."""
    D = math.hypot(O[0] - A[0], O[1] - A[1])
    psi = math.asin((rC - rP) / D)
    vao = math.sqrt(D * D - (rC - rP) ** 2)
    return 2 * vao + rC * (math.pi + 2 * psi) + rP * (math.pi - 2 * psi), vao


def eixo(e, al):
    return [e["P"][0] - e["Lb"] * math.cos(al), e["P"][1] - e["Lb"] * math.sin(al)]


def ao_longo(e, n=40):
    """Do todo estendido (cavalete) ao todo comprimido: curso da roda, excesso de corrente e folga."""
    L0, s0 = caminho(eixo(e, e["alMax"]), e["O"], e["rC"], e["rP"])
    d0 = e["folga"] / 2
    exc0 = 8 * d0 * d0 / (3 * s0)
    out = {"curso": [], "excesso": [], "folga": []}
    for i in range(n + 1):
        al = e["alMax"] + (e["alMin"] - e["alMax"]) * i / n
        L, s = caminho(eixo(e, al), e["O"], e["rC"], e["rP"])
        exc = exc0 - (L - L0)
        out["curso"].append((e["alMax"] - al) * e["Lb"] * math.cos(e["al0"]))
        out["excesso"].append(exc)
        out["folga"].append(2 * math.sqrt(3 * s * exc / 8) if exc >= 0 else -1.0)
    return out


def resumo(e):
    c = ao_longo(e, 200)
    i = min(range(len(c["excesso"])), key=lambda k: c["excesso"][k])
    return {"excessoMin": c["excesso"][i], "cursoNoAperto": c["curso"][i], "folgaMin": c["folga"][i],
            "excessoInicial": c["excesso"][0], "estica": c["excesso"][i] < 0}


def recuo_esticador(e):
    """Corrente no limite de alongamento do manual: quanto o eixo tem de recuar ao longo da balança (esticador)
    para a folga voltar à de corrente nova, na posição de referência da suspensão."""
    along = e["L20lim"] / e["L20"] - 1
    dL = along * e["elos"] * e["passo"]
    import math
    c, s = math.cos(e["al0"]), math.sin(e["al0"])
    base, _ = caminho([e["P"][0] - e["Lb"] * c, e["P"][1] - e["Lb"] * s], e["O"], e["rC"], e["rP"])
    lo, hi = 0.0, 0.2
    for _ in range(80):
        m = 0.5 * (lo + hi)
        L, _ = caminho([e["P"][0] - (e["Lb"] + m) * c, e["P"][1] - (e["Lb"] + m) * s], e["O"], e["rC"], e["rP"])
        if L - base < dL:
            lo = m
        else:
            hi = m
    return {"alongamento": along, "comprimentoExtra": dL, "recuo": 0.5 * (lo + hi)}
