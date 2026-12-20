"""Modelos "roda" (E006) e "abs" (E007). Referência de lab/src/modelos/roda.ts."""
from __future__ import annotations

import math

OMEGA0 = 0.5
V0 = 0.1


def e_da_razao(B, C, razao):
    """Fator de curvatura E que faz |mu(roda travada)| / mu(pico) = razao, com B e C dados.

    Com 1 < C ≤ 2 o pico vale exatamente D (o seno chega a 1). Na roda travada (kappa = 1) o argumento do seno
    precisa ser pi - asen(razao), no lado que desce depois do pico. Isso só existe se C > 2 (pi - asen(razao)) / pi.
    """
    alvo = (math.pi - math.asin(razao)) / C
    if not (1 < C <= 2) or not (0 < razao < 1) or alvo >= math.pi / 2:
        raise ValueError("razão travada/pico impossível com esse C")
    X = math.tan(alvo)
    return (B - X) / (B - math.atan(B))


def mu(mf, kappa):
    Bk = mf["B"] * kappa
    return mf["D"] * math.sin(mf["C"] * math.atan(Bk - mf["E"] * (Bk - math.atan(Bk))))


def _derivadas(e, t, y, modo):
    _, v, w, k, p_estado = y
    p_mestre = e["pressaoMax"] * min(1.0, t / e["tSubida"])
    abs_ = e["abs"]
    p = p_estado if abs_ else p_mestre
    Tb = e["torquePorPascal"] * p * math.tanh(w / OMEGA0)
    m = mu(e["mf"], k)
    Fres = (0.5 * e["rho"] * e["cda"] * v * v + e["crr"] * e["massa"] * e["g"]) * math.tanh(v / V0)
    a = (m * e["g"] * e["x"] / e["L"] - Fres / e["massa"]) / (1 + m * e["h"] / e["L"])
    fz = e["massa"] * (e["g"] * e["x"] - a * e["h"]) / e["L"]
    if fz < 0:
        fz = 0.0
        a = -Fres / e["massa"]
    levantou = fz > e["massa"] * e["g"]
    if levantou:
        # A traseira sairia do chão (stoppie): toda a carga na frente e a desaceleração no limite de tombar
        # para a frente. Daqui em diante o modelo quase estático não vale; a saída avisa.
        fz = e["massa"] * e["g"]
        a = -e["g"] * (e["L"] - e["x"]) / e["h"]
    fx = m * fz
    dp = 0.0
    if abs_:
        if modo == "aliviar":
            dp = -p_estado / abs_["tauRel"]
        elif modo in ("desligado", "apertar-rapido"):
            dp = (p_mestre - p_estado) / abs_["tauInc"]
        elif modo == "apertar":
            dp = min(abs_["taxaSubida"], (p_mestre - p_estado) / abs_["tauInc"])
        else:
            dp = min(0.0, (p_mestre - p_estado) / abs_["tauInc"])
    dy = [v, a, (-fx * e["raio"] - Tb) / e["inercia"], (w * e["raio"] - v - abs(v) * k) / e["sigma"], dp]
    return dy, fx, fz, p, levantou


def frenagem_roda(e) -> dict:
    t = 0.0
    y = [0.0, e["v0"], e["v0"] / e["raio"], 0.0, 0.0]
    abs_ = e["abs"]
    modo = "apertar-rapido" if abs_ else "desligado"
    v_ref = e["v0"]
    v_roda_ant = e["v0"]
    a_roda = 0.0
    ciclos = 0
    p_escorregou = math.inf
    a_ref = abs_["aRefMax"] if abs_ else 0.0
    a_estimada = 0.0
    passos_controle = max(1, round(abs_["Ts"] / e["dt"])) if abs_ else 0
    travou, tempo_travado, k = False, 0.0, 0
    levantou_tras = False
    h = e["dt"]
    while t < e["tMax"] and y[1] > 0.1:
        if abs_ and k % passos_controle == 0:
            v_roda = y[2] * e["raio"]
            v_ref = max(v_roda, v_ref - a_ref * abs_["Ts"])
            lam = (v_ref - v_roda) / max(v_ref, 1)
            a_cru = (v_roda - v_roda_ant) / abs_["Ts"]
            a_roda += (abs_["Ts"] / (abs_["Ts"] + abs_["tauFiltro"])) * (a_cru - a_roda)
            v_roda_ant = v_roda
            anterior = modo
            if v_ref < abs_["vMin"]:
                modo = "desligado"
            elif lam > abs_["lambdaLim"] or a_roda < -abs_["aRodaLim"]:
                modo = "aliviar"
            elif modo == "aliviar":
                modo = "segurar" if a_roda > 0 else "aliviar"
            elif modo == "segurar":
                modo = "apertar-rapido" if lam < abs_["lambdaRe"] else "segurar"
            elif modo == "apertar-rapido":
                modo = "apertar-rapido" if y[4] < abs_["fracaoRapida"] * p_escorregou else "apertar"
            elif modo == "desligado":
                modo = "apertar-rapido"
            if modo == "aliviar" and anterior != "aliviar":
                p_escorregou = y[4]
                # Como um ABS real: a pressão em que a roda escorregou diz quanto a moto consegue desacelerar.
                # Guarda a maior estimativa: aliviar cedo, com pressão baixa, não pode puxar a estimativa para baixo.
                a_estimada = max(a_estimada, abs_["margemRef"] * e["torquePorPascal"] * y[4] / (e["raio"] * e["massa"]))
                a_ref = min(abs_["aRefMax"], a_estimada)
                ciclos += 1
        d1 = _derivadas(e, t, y, modo)
        r1 = d1[0]
        if d1[4]:
            levantou_tras = True
        y2 = [yi + 0.5 * h * r1[i] for i, yi in enumerate(y)]
        r2 = _derivadas(e, t + 0.5 * h, y2, modo)[0]
        y3 = [yi + 0.5 * h * r2[i] for i, yi in enumerate(y)]
        r3 = _derivadas(e, t + 0.5 * h, y3, modo)[0]
        y4 = [yi + h * r3[i] for i, yi in enumerate(y)]
        r4 = _derivadas(e, t + h, y4, modo)[0]
        y = [yi + (h / 6) * (r1[i] + 2 * r2[i] + 2 * r3[i] + r4[i]) for i, yi in enumerate(y)]
        if y[2] < 0:
            y[2] = 0.0
        t += h
        k += 1
        if y[1] > 1 and y[2] * e["raio"] < 0.2 * y[1]:
            travou = True
            tempo_travado += h
    return {"distancia": y[0], "tempo": t, "travou": travou, "tempoTravado": tempo_travado,
            "desacMedia": e["v0"] / t, "ciclosAbs": ciclos, "traseiraLevantou": levantou_tras}
