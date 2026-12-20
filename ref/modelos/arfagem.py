"""E010 · D3 plano: arfagem, agachamento e mergulho (modelo multicorpos plano, não linear).

Corpos, no plano lateral (x para a frente, z para cima, origem no contato traseiro de referência):
- corpo suspenso (quadro, motor, tanque e piloto) com x, z e arfagem θ (positivo: frente sobe);
- balança com a roda traseira, revoluta no pivô; coordenada α = ângulo da linha pivô → eixo abaixo da
  horizontal do quadro (α cresce = a roda desce = suspensão estende); massa concentrada no eixo;
- garfo telescópico: prismático ao longo do eixo dos tubos; s = compressão (m); massa no eixo dianteiro.
Os pneus são molas radiais que só empurram (a roda pode sair do chão: empinar e stoppie).
Rodas sem inércia de giro: o torque da corrente e o do freio se equilibram com a força no contato.
A corrente puxa a roda traseira na linha do trecho de cima e o quadro no pinhão (é isso que dá o
anti-agachamento); o freio dianteiro reage no garfo. Integração RK4 de passo fixo.
Mesma conta, na mesma ordem, em lab/src/modelos/arfagem.ts.
"""
from __future__ import annotations

import math


def _rot(th, v):
    c, s = math.cos(th), math.sin(th)
    return [c * v[0] - s * v[1], s * v[0] + c * v[1]]


def _perp(v):
    """Gira 90° no sentido anti-horário (derivada da rotação)."""
    return [-v[1], v[0]]


def _resolver(A, b):
    n = len(b)
    M = [list(A[i]) + [b[i]] for i in range(n)]
    for c in range(n):
        p = c
        for r in range(c + 1, n):
            if abs(M[r][c]) > abs(M[p][c]):
                p = r
        M[c], M[p] = M[p], M[c]
        for r in range(n):
            if r != c:
                f = M[r][c] / M[c][c]
                for k in range(c, n + 1):
                    M[r][k] -= f * M[c][k]
    return [M[i][n] / M[i][i] for i in range(n)]


def tangente_corrente(A, O, rC, rP):
    """Trecho de cima da corrente: ponto na coroa, ponto no pinhão e direção (da coroa para o pinhão)."""
    dx, dz = O[0] - A[0], O[1] - A[1]
    D = math.hypot(dx, dz)
    ang = math.atan2(dz, dx)
    psi = math.asin((rC - rP) / D)
    a = ang + math.pi / 2 - psi
    n = [math.cos(a), math.sin(a)]
    St = [A[0] + rC * n[0], A[1] + rC * n[1]]
    Sp = [O[0] + rP * n[0], O[1] + rP * n[1]]
    ex, ez = Sp[0] - St[0], Sp[1] - St[1]
    k = math.hypot(ex, ez)
    return St, Sp, [ex / k, ez / k], n


def comando(e, t):
    """Força pedida no cenário (N, sempre ≥ 0), em rampa linear a partir de t0."""
    c = e["cenario"]
    if t <= c["t0"]:
        return 0.0
    if c["tSubida"] <= 0 or t >= c["t0"] + c["tSubida"]:
        return c["forca"]
    return c["forca"] * (t - c["t0"]) / c["tSubida"]


def _pontos(e, q):
    x, z, th, al, s = q
    bA = [e["bP"][0] - e["Lb"] * math.cos(al), e["bP"][1] - e["Lb"] * math.sin(al)]
    bF = [e["bH"][0] - (e["L0"] - s) * e["u0"][0], e["bH"][1] - (e["L0"] - s) * e["u0"][1]]
    rA, rF, rO = _rot(th, bA), _rot(th, bF), _rot(th, e["bO"])
    return bA, bF, [x + rA[0], z + rA[1]], [x + rF[0], z + rF[1]], [x + rO[0], z + rO[1]]


def forcas(e, t, y):
    """Forças de contato, tensão da corrente e o que cada uma faz, no estado y."""
    x, z, th, al, s, vx, vz, w, wal, vs = y
    bA, bF, A, F, O = _pontos(e, y[:5])
    # Velocidades dos eixos (para o amortecimento dos pneus).
    rA, rF = _rot(th, bA), _rot(th, bF)
    bAal = [e["Lb"] * math.sin(al), -e["Lb"] * math.cos(al)]
    vA = [vx - w * rA[1] + _rot(th, bAal)[0] * wal, vz + w * rA[0] + _rot(th, bAal)[1] * wal]
    ru = _rot(th, e["u0"])
    vF = [vx - w * rF[1] + ru[0] * vs, vz + w * rF[0] + ru[1] * vs]
    penT = e["Rt"] - A[1]
    penD = e["Rd"] - F[1]
    FzT = max(0.0, e["kp"] * penT - e["cp"] * vA[1]) if penT > 0 else 0.0
    FzD = max(0.0, e["kp"] * penD - e["cp"] * vF[1]) if penD > 0 else 0.0
    cmd = comando(e, t)
    FxT = 0.0
    FxD = 0.0
    if e["cenario"]["tipo"] == "arrancada":
        FxT = min(cmd, e["mu"] * FzT)
    else:
        FxD = -min(cmd, e["mu"] * FzD)
    # Corrente: a roda sem inércia equilibra o torque do contato com o da corrente.
    St, Sp, ec, n = tangente_corrente(A, O, e["rC"], e["rP"])
    braco = n[0] * ec[1] - n[1] * ec[0]          # (n × e): sinal do torque da corrente em volta do eixo
    T = -A[1] * FxT / (e["rC"] * braco) if FxT != 0.0 else 0.0
    return {"A": A, "F": F, "O": O, "St": St, "Sp": Sp, "ec": ec, "FzT": FzT, "FzD": FzD, "FxT": FxT, "FxD": FxD, "T": T,
            "penT": penT, "penD": penD}


def mola_traseira(e, al, wal):
    """Torque da suspensão traseira na balança (sem os batentes): monoshock pela geometria, ou mola linear em α."""
    if e.get("traseira") == "monoshock":
        from modelos import monoshock as MS
        return MS.torque(e["mono"], al, wal)
    return -e["kAl"] * (al - e["alLivre"]) - e["cAl"] * wal


def energia_traseira(e, al):
    if e.get("traseira") == "monoshock":
        from modelos import monoshock as MS
        return MS.energia(e["mono"], al)
    return 0.5 * e["kAl"] * (al - e["alLivre"]) ** 2


def derivadas(e, t, y):
    x, z, th, al, s, vx, vz, w, wal, vs = y
    g = e["g"]
    bA, bF, A, F, O = _pontos(e, y[:5])
    f = forcas(e, t, y)
    rA, rF = _rot(th, bA), _rot(th, bF)
    bAal = [e["Lb"] * math.sin(al), -e["Lb"] * math.cos(al)]
    bAalal = [e["Lb"] * math.cos(al), e["Lb"] * math.sin(al)]
    rAal, rAalal = _rot(th, bAal), _rot(th, bAalal)
    ru = _rot(th, e["u0"])
    pA, pF = _perp(rA), _perp(rF)
    # Jacobianos (2 × 5) dos dois eixos e acelerações de viés (termos de velocidade).
    JA = [[1.0, 0.0, pA[0], rAal[0], 0.0], [0.0, 1.0, pA[1], rAal[1], 0.0]]
    JF = [[1.0, 0.0, pF[0], 0.0, ru[0]], [0.0, 1.0, pF[1], 0.0, ru[1]]]
    pAal, pu = _perp(rAal), _perp(ru)
    aA = [-w * w * rA[i] + 2 * w * wal * pAal[i] + rAalal[i] * wal * wal for i in (0, 1)]
    aF = [-w * w * rF[i] + 2 * w * vs * pu[i] for i in (0, 1)]
    # Matriz de massa.
    Mm = [[0.0] * 5 for _ in range(5)]
    Mm[0][0] += e["M"]
    Mm[1][1] += e["M"]
    Mm[2][2] += e["I"]
    for J, m in ((JA, e["mT"]), (JF, e["mD"])):
        for i in range(5):
            for j in range(5):
                Mm[i][j] += m * (J[0][i] * J[0][j] + J[1][i] * J[1][j])
    Q = [0.0] * 5
    Q[1] += -e["M"] * g

    def aplicar(J, Fv):
        for i in range(5):
            Q[i] += J[0][i] * Fv[0] + J[1][i] * Fv[1]

    # Eixo traseiro: peso, contato e corrente (a roda é parte da balança).
    aplicar(JA, [f["FxT"] - e["mT"] * aA[0], f["FzT"] - e["mT"] * g - e["mT"] * aA[1]])
    aplicar(JA, [f["T"] * f["ec"][0], f["T"] * f["ec"][1]])
    # Quadro: a corrente puxa o pinhão para trás, na linha do trecho de cima.
    rSp = [f["Sp"][0] - x, f["Sp"][1] - z]
    JS = [[1.0, 0.0, -rSp[1], 0.0, 0.0], [0.0, 1.0, rSp[0], 0.0, 0.0]]
    aplicar(JS, [-f["T"] * f["ec"][0], -f["T"] * f["ec"][1]])
    # Eixo dianteiro: peso e viés; o contato age num ponto preso à parte de baixo do garfo (o freio reage nele).
    aplicar(JF, [-e["mD"] * aF[0], -e["mD"] * g - e["mD"] * aF[1]])
    rC = [F[0] - x, -z]
    JC = [[1.0, 0.0, -rC[1], 0.0, ru[0]], [0.0, 1.0, rC[0], 0.0, ru[1]]]
    aplicar(JC, [f["FxD"], f["FzD"]])
    # Molas, amortecedores e batentes.
    Q[3] += mola_traseira(e, al, wal)
    if al < e["alMin"]:
        Q[3] += e["kBatAl"] * (e["alMin"] - al)
    if al > e["alMax"]:
        Q[3] -= e["kBatAl"] * (al - e["alMax"])
    Q[4] += -e["kF"] * (s - e["sLivre"]) - e["cF"] * vs
    if s < e["sMin"]:
        Q[4] += e["kBatF"] * (e["sMin"] - s)
    if s > e["sMax"]:
        Q[4] -= e["kBatF"] * (s - e["sMax"])
    acc = _resolver(Mm, Q)
    return [vx, vz, w, wal, vs] + acc


def estado_inicial(e):
    """Referência com a moto já apoiada: desce e gira pelo quanto cada pneu afunda com a carga estática."""
    dT, dD = e["FzT0"] / e["kp"], e["FzD0"] / e["kp"]
    th = -(dD - dT) / e["L"]
    xg = e["G0"][0]
    zg = e["G0"][1] - dT - (dD - dT) * xg / e["L"]
    q = [xg, zg, th, e["al0"], 0.0]
    # Newton em z, θ, α e s (x não tem força que o segure): acelerações nulas, velocidades nulas, sem entrada.
    for _ in range(30):
        f0 = derivadas(e, 0.0, q + [0.0] * 5)[6:]
        J = [[0.0] * 4 for _ in range(4)]
        for j in range(4):
            h = 1e-7
            qh = list(q)
            qh[j + 1] += h
            fh = derivadas(e, 0.0, qh + [0.0] * 5)[6:]
            for i in range(4):
                J[i][j] = (fh[i] - f0[i]) / h
        d = _resolver(J, [-v for v in f0])
        for i in range(4):
            q[i + 1] += d[i]
        if max(abs(v) for v in d) < 1e-14:
            break
    return q + [0.0] * 5


def energia(e, y):
    """Energia mecânica (cinética + gravitacional + molas), para conferir a integração sem amortecimento."""
    x, z, th, al, s, vx, vz, w, wal, vs = y
    bA, bF, A, F, O = _pontos(e, y[:5])
    rA, rF = _rot(th, bA), _rot(th, bF)
    rAal = _rot(th, [e["Lb"] * math.sin(al), -e["Lb"] * math.cos(al)])
    ru = _rot(th, e["u0"])
    vA = [vx - w * rA[1] + rAal[0] * wal, vz + w * rA[0] + rAal[1] * wal]
    vF = [vx - w * rF[1] + ru[0] * vs, vz + w * rF[0] + ru[1] * vs]
    K = 0.5 * e["M"] * (vx * vx + vz * vz) + 0.5 * e["I"] * w * w
    K += 0.5 * e["mT"] * (vA[0] ** 2 + vA[1] ** 2) + 0.5 * e["mD"] * (vF[0] ** 2 + vF[1] ** 2)
    U = e["g"] * (e["M"] * z + e["mT"] * A[1] + e["mD"] * F[1])
    U += energia_traseira(e, al) + 0.5 * e["kF"] * (s - e["sLivre"]) ** 2
    for pen in (e["Rt"] - A[1], e["Rd"] - F[1]):
        if pen > 0:
            U += 0.5 * e["kp"] * pen * pen
    return K + U


def simular(e, y0=None):
    """Integra de 0 a tFim. Devolve amostras a cada `amostra` passos e o resumo do cenário."""
    y = list(y0) if y0 is not None else estado_inicial(e)
    dt, n = e["dt"], int(round(e["tFim"] / e["dt"]))
    t0 = e["cenario"]["t0"]
    ref = None
    out = {"t": [], "theta": [], "compT": [], "compD": [], "FzT": [], "FzD": [], "T": [], "ax": []}
    resumo = {"thetaMax": -math.inf, "thetaMin": math.inf, "compTMax": -math.inf, "compTMin": math.inf,
              "compDMax": -math.inf, "compDMin": math.inf, "FzTMin": math.inf, "FzDMin": math.inf}
    t = 0.0
    vx_ant = 0.0
    for k in range(n + 1):
        if ref is None and t >= t0 - 1e-12:
            ref = list(y)
        if k % e["amostra"] == 0 or k == n:
            f = forcas(e, t, y)
            r = ref if ref is not None else y
            th = y[2] - r[2]
            cT = (r[3] - y[3]) * e["Lb"] * math.cos(e["al0"])
            cD = y[4] - r[4]
            ax = (y[5] - vx_ant) / (dt * e["amostra"]) if k > 0 else 0.0
            vx_ant = y[5]
            out["t"].append(t)
            out["theta"].append(th)
            out["compT"].append(cT)
            out["compD"].append(cD)
            out["FzT"].append(f["FzT"])
            out["FzD"].append(f["FzD"])
            out["T"].append(f["T"])
            out["ax"].append(ax)
            if t >= t0:
                resumo["thetaMax"] = max(resumo["thetaMax"], th)
                resumo["thetaMin"] = min(resumo["thetaMin"], th)
                resumo["compTMax"] = max(resumo["compTMax"], cT)
                resumo["compTMin"] = min(resumo["compTMin"], cT)
                resumo["compDMax"] = max(resumo["compDMax"], cD)
                resumo["compDMin"] = min(resumo["compDMin"], cD)
                resumo["FzTMin"] = min(resumo["FzTMin"], f["FzT"])
                resumo["FzDMin"] = min(resumo["FzDMin"], f["FzD"])
        if k == n:
            break
        k1 = derivadas(e, t, y)
        k2 = derivadas(e, t + dt / 2, [y[i] + dt / 2 * k1[i] for i in range(10)])
        k3 = derivadas(e, t + dt / 2, [y[i] + dt / 2 * k2[i] for i in range(10)])
        k4 = derivadas(e, t + dt, [y[i] + dt * k3[i] for i in range(10)])
        y = [y[i] + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) for i in range(10)]
        t = (k + 1) * dt
    f = forcas(e, t, y)
    resumo.update({"thetaFim": out["theta"][-1], "compTFim": out["compT"][-1], "compDFim": out["compD"][-1],
                   "FzTFim": f["FzT"], "FzDFim": f["FzD"], "TFim": f["T"]})
    return {"serie": out, "resumo": resumo, "final": y}


def anti_agachamento(e):
    """Anti-agachamento geométrico (%), na referência: a reta do contato traseiro pelo cruzamento da linha
    da corrente (trecho de cima) com a linha da balança, comparada com a reta do contato ao CG (h/L)."""
    bA, bF, A, F, O = _pontos(e, [e["G0"][0], e["G0"][1], 0.0, e["al0"], 0.0])
    P = [e["G0"][0] + e["bP"][0], e["G0"][1] + e["bP"][1]]
    St, Sp, ec, n = tangente_corrente(A, O, e["rC"], e["rP"])
    # Cruzamento de P + a·(A − P) com St + b·ec.
    d1 = [A[0] - P[0], A[1] - P[1]]
    den = d1[0] * ec[1] - d1[1] * ec[0]
    a = ((St[0] - P[0]) * ec[1] - (St[1] - P[1]) * ec[0]) / den
    X = [P[0] + a * d1[0], P[1] + a * d1[1]]
    C = [A[0], 0.0]
    inclinacao = (X[1] - C[1]) / (X[0] - C[0])
    return {"porcento": 100 * inclinacao / (e["hTot"] / e["L"]), "cruzamento": X, "inclinacao": inclinacao}
