"""E011 · D3 em 3D: moto inteira, não linear, com direção revoluta, balança, garfo e pneus de verdade.

Eixos do mundo: x para a frente, y para a esquerda, z para cima; chão em z = 0.
Corpos (cadeia):
- quadro com motor, tanque e piloto (B): 6 graus de liberdade. q = x, y, z do ponto de referência do quadro
  (o eixo traseiro na geometria de projeto), guinada ψ, rolagem φ e arfagem θ (R = Rz(ψ)·Rx(φ)·Ry(−θ));
  φ > 0 inclina para a direita, θ > 0 levanta a frente;
- balança: revoluta no pivô, α como na E010 (α cresce = a roda desce); sem massa, a roda traseira no eixo;
- direção (guidão, mesa e parte de cima do garfo, H): revoluta no eixo de direção, δ > 0 vira à esquerda;
- parte de baixo do garfo: prismática ao longo do eixo de direção, s = compressão; sem massa, a roda no eixo;
- rodas: giram em volta do próprio eixo (ωR, ωF, velocidades relativas); são toros de raio r e raio de coroa rc.
Pneus: força normal de mola e amortecedor radial (só empurra), força longitudinal pelo escorregamento e
força lateral pela deriva e pelo camber, com relaxação (estados FyR, FyF) e o limite de atrito μN.
Equação de movimento pelo princípio de D'Alembert projetado nos Jacobianos (Kane):
    Σ Jvᵀ m (Jv u̇ + J̇v u) + Jωᵀ (I (Jω u̇ + J̇ω u) + ω × Iω) = Σ Jᵀ F.
J̇u sai por diferença central no tempo (com u fixo). Integração RK4 de passo fixo.
Mesma conta, na mesma ordem, em lab/src/modelos/moto3d.ts.

Estado y (20): q = [x, y, z, ψ, φ, θ, α, δ, s] (9), u = [ẋ, ẏ, ż, ψ̇, φ̇, θ̇, α̇, δ̇, ṡ, ωR, ωF] (11),
mais [FyR, FyF] (2): 22 números.
"""
from __future__ import annotations

import math

from modelos.arfagem import _resolver, energia_traseira, mola_traseira as _mola_t

NQ, NU = 9, 11
NY = NQ + NU + 2


# ---------- vetores 3D ----------
def _soma(a, b):
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]


def _sub(a, b):
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]


def _esc(k, a):
    return [k * a[0], k * a[1], k * a[2]]


def _dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def _cruz(a, b):
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]


def _norm(a):
    return math.sqrt(_dot(a, a))


def _mv(R, v):
    return [R[0][0] * v[0] + R[0][1] * v[1] + R[0][2] * v[2],
            R[1][0] * v[0] + R[1][1] * v[1] + R[1][2] * v[2],
            R[2][0] * v[0] + R[2][1] * v[1] + R[2][2] * v[2]]


def _mm(A, B):
    return [[A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j] for j in range(3)] for i in range(3)]


def _tr(A):
    return [[A[j][i] for j in range(3)] for i in range(3)]


def _rz(a):
    c, s = math.cos(a), math.sin(a)
    return [[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]]


def _rx(a):
    c, s = math.cos(a), math.sin(a)
    return [[1.0, 0.0, 0.0], [0.0, c, -s], [0.0, s, c]]


def _ry(a):
    c, s = math.cos(a), math.sin(a)
    return [[c, 0.0, s], [0.0, 1.0, 0.0], [-s, 0.0, c]]


def _rot_eixo(u, a):
    """Rotação de ângulo a em volta do vetor unitário u (Rodrigues)."""
    c, s = math.cos(a), math.sin(a)
    C = 1 - c
    x, y, z = u
    return [[c + x * x * C, x * y * C - z * s, x * z * C + y * s],
            [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
            [z * x * C - y * s, z * y * C + x * s, c + z * z * C]]


EX, EY, EZ = [1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]


def comando(e, t):
    """Torque do piloto no guidão (N·m): pulso retangular, ou degrau quando a duração é zero."""
    c = e["cenario"]
    if t < c["t0"]:
        return 0.0
    if c["duracao"] > 0 and t >= c["t0"] + c["duracao"]:
        return 0.0
    return c["torque"]


# ---------- cinemática ----------
def cinematica(e, q):
    """Posições, eixos e Jacobianos (3 × 11, por coluna) de tudo que tem massa ou recebe força."""
    x, y, z, psi, phi, th, al, de, s = q
    O = [x, y, z]
    Rz = _rz(psi)
    Rzx = _mm(Rz, _rx(phi))
    R = _mm(Rzx, _ry(-th))
    a_psi, a_phi, a_th = EZ, _mv(Rz, EX), _esc(-1.0, _mv(Rzx, EY))
    w = lambda pb: _soma(O, _mv(R, pb))     # ponto do quadro, coordenadas do quadro → mundo

    def jv_quadro(p):
        cols = [[0.0, 0.0, 0.0] for _ in range(NU)]
        cols[0], cols[1], cols[2] = list(EX), list(EY), list(EZ)
        r = _sub(p, O)
        cols[3], cols[4], cols[5] = _cruz(a_psi, r), _cruz(a_phi, r), _cruz(a_th, r)
        return cols

    jw_quadro = [[0.0, 0.0, 0.0] for _ in range(NU)]
    jw_quadro[3], jw_quadro[4], jw_quadro[5] = list(a_psi), list(a_phi), list(a_th)

    # Balança: gira em −y do quadro, no pivô.
    P = w(e["bP"])
    a_al = _esc(-1.0, _mv(R, EY))
    bA = [e["bP"][0] - e["Lb"] * math.cos(al), 0.0, e["bP"][2] - e["Lb"] * math.sin(al)]
    A = w(bA)
    JvA = jv_quadro(A)
    JvA[6] = _cruz(a_al, _sub(A, P))
    eixoR = _mv(R, EY)
    JwR = [list(c) for c in jw_quadro]
    JwR[6] = list(a_al)
    JwR[9] = list(eixoR)

    # Direção: gira em u (eixo de direção) pelo ponto S; o garfo desliza em u.
    Rd = _rot_eixo(e["u0"], de)
    u = _mv(R, e["u0"])
    S = w(e["bS"])
    JwH = [list(c) for c in jw_quadro]
    JwH[7] = list(u)

    def jv_direcao(pb_rel):
        """Ponto da direção dado em coordenadas do quadro relativas a S, na direção reta."""
        p = _soma(S, _mv(R, _mv(Rd, pb_rel)))
        cols = jv_quadro(p)
        cols[7] = _cruz(u, _sub(p, S))
        return p, cols

    GH, JvGH = jv_direcao(e["bGH_S"])
    F, JvF = jv_direcao(_soma(e["bF_S"], _esc(s, e["u0"])))
    JvF[8] = list(u)
    eixoF = _mv(R, _mv(Rd, EY))
    JwF = [list(c) for c in JwH]
    JwF[10] = list(eixoF)

    G = w(e["bG"])
    JvG = jv_quadro(G)
    return {"R": R, "Rd": Rd, "u": u, "S": S, "P": P, "O": O,
            "G": G, "JvG": JvG, "JwB": jw_quadro,
            "GH": GH, "JvGH": JvGH, "JwH": JwH,
            "A": A, "JvA": JvA, "JwR": JwR, "eixoR": eixoR,
            "F": F, "JvF": JvF, "JwF": JwF, "eixoF": eixoF,
            "Sp": w(e["bSp"]), "JvSp": jv_quadro(w(e["bSp"]))}


def _aplicar_cols(cols, v):
    return [_dot(c, v) for c in cols]


def _prod_cols(cols, u):
    r = [0.0, 0.0, 0.0]
    for j in range(NU):
        if u[j] != 0.0:
            c = cols[j]
            r[0] += c[0] * u[j]
            r[1] += c[1] * u[j]
            r[2] += c[2] * u[j]
    return r


def contato(C, eixo, r, rc):
    """Ponto mais baixo do toro: centro C, eixo da roda, raio r, raio da coroa rc."""
    k = _dot(EZ, eixo)
    d = _sub(_esc(k, eixo), EZ)          # para baixo, no plano da roda
    nd = _norm(d)
    d = _esc(1.0 / nd, d)
    return _soma(_soma(C, _esc(r - rc, d)), _esc(-rc, EZ))


def _pneu(e, lado, C, JvC, Jw, eixo, u, Fy):
    """Forças do pneu (vetor no mundo), o ponto de contato e o Jacobiano dele, e a derivada do estado de relaxação."""
    r, rc = (e["rR"], e["rcR"]) if lado == "T" else (e["rF"], e["rcF"])
    Pc = contato(C, eixo, r, rc)
    pen = -Pc[2]
    # A força age no ponto do chão abaixo do ponto mais baixo do toro: o raio de rolamento é a altura do centro.
    Pc = [Pc[0], Pc[1], 0.0]
    rel = _sub(Pc, C)
    Jc = [_soma(JvC[j], _cruz(Jw[j], rel)) for j in range(NU)]
    vP = _prod_cols(Jc, u)
    vC = _prod_cols(JvC, u)
    t = _cruz(eixo, EZ)
    t = _esc(1.0 / _norm(t), t)
    l = _cruz(EZ, t)
    N = 0.0
    if pen > 0:
        N = max(0.0, e["kp"] * pen - e["cp"] * vP[2])
    V = abs(_dot(vC, t))
    Vd = max(V, e["vEps"])
    vx, vy = _dot(vP, t), _dot(vP, l)
    gama = math.asin(max(-1.0, min(1.0, _dot(eixo, EZ))))
    Fx = -e["Ck"] * N * vx / Vd
    Fy_ss = -N * (e["Ca"] * vy / Vd + e["Cg"] * gama)
    lim = e["mu"] * N
    Fy_ss = max(-lim, min(lim, Fy_ss))
    dFy = (Vd / e["sigma"]) * (Fy_ss - Fy)
    # Atrito combinado: a resultante no chão não passa de μN.
    Fyu = Fy
    tot = math.hypot(Fx, Fyu)
    if tot > lim and tot > 0:
        f = lim / tot
        Fx *= f
        Fyu *= f
    Fv = _soma(_soma(_esc(N, EZ), _esc(Fx, t)), _esc(Fyu, l))
    return {"P": Pc, "J": Jc, "F": Fv, "N": N, "Fx": Fx, "Fy": Fyu, "dFy": dFy, "gama": gama, "V": V,
            "deriva": vy / Vd}


def _tensor(Id, Ip, eixo):
    """Tensor de inércia de corpo de revolução (diametral Id, polar Ip) com eixo de simetria `eixo`."""
    return [[Id * (1.0 if i == j else 0.0) + (Ip - Id) * eixo[i] * eixo[j] for j in range(3)] for i in range(3)]


def _corpos(e, k):
    """(massa, Jv do CG, Jω, tensor de inércia no mundo) de cada corpo."""
    R = k["R"]
    IB = _mm(_mm(R, e["IB"]), _tr(R))
    RH = _mm(R, k["Rd"])
    IH = _mm(_mm(RH, e["IH"]), _tr(RH))
    return [(e["mB"], k["JvG"], k["JwB"], IB),
            (e["mH"], k["JvGH"], k["JwH"], IH),
            (e["mR"], k["JvA"], k["JwR"], _tensor(e["IRd"], e["IRp"], k["eixoR"])),
            (e["mF"], k["JvF"], k["JwF"], _tensor(e["IFd"], e["IFp"], k["eixoF"]))]


def _vies(e, q, u, h=1e-6):
    """J̇u de cada corpo (linear e angular), por diferença central no tempo com u fixo."""
    qd = u[:NQ]
    kp = cinematica(e, [q[i] + h * qd[i] for i in range(NQ)])
    km = cinematica(e, [q[i] - h * qd[i] for i in range(NQ)])
    cp, cm = _corpos(e, kp), _corpos(e, km)
    out = []
    for b in range(4):
        av = _esc(0.5 / h, _sub(_prod_cols(cp[b][1], u), _prod_cols(cm[b][1], u)))
        aw = _esc(0.5 / h, _sub(_prod_cols(cp[b][2], u), _prod_cols(cm[b][2], u)))
        out.append((av, aw))
    return out


def mola_traseira(e, al, wal):
    """Torque generalizado na balança: a mola da E010 (monoshock ou linear) mais os batentes."""
    Q = _mola_t(e, al, wal)
    if al < e["alMin"]:
        Q += e["kBatAl"] * (e["alMin"] - al)
    if al > e["alMax"]:
        Q -= e["kBatAl"] * (al - e["alMax"])
    return Q


def mola_dianteira(e, s, vs):
    Q = -e["kF"] * (s - e["sLivre"]) - e["cF"] * vs
    if s < e["sMin"]:
        Q += e["kBatF"] * (e["sMin"] - s)
    if s > e["sMax"]:
        Q -= e["kBatF"] * (s - e["sMax"])
    return Q


def forcas(e, t, y):
    q, u, Fy = y[:NQ], y[NQ:NQ + NU], y[NQ + NU:]
    k = cinematica(e, q)
    pT = _pneu(e, "T", k["A"], k["JvA"], k["JwR"], k["eixoR"], u, Fy[0])
    pD = _pneu(e, "D", k["F"], k["JvF"], k["JwF"], k["eixoF"], u, Fy[1])
    return k, pT, pD


def derivadas(e, t, y):
    Mm, Q, pT, pD = sistema(e, t, y)
    acc = _resolver(Mm, Q)
    return list(y[NQ:NQ + NQ]) + acc + [pT["dFy"], pD["dFy"]]


def sistema(e, t, y):
    """Matriz de massa e forças generalizadas (já com os termos de velocidade) no estado y."""
    q, u = y[:NQ], y[NQ:NQ + NU]
    k, pT, pD = forcas(e, t, y)
    corpos = _corpos(e, k)
    vies = _vies(e, q, u)
    g = e["g"]
    Mm = [[0.0] * NU for _ in range(NU)]
    Q = [0.0] * NU
    for b, (m, Jv, Jw, I) in enumerate(corpos):
        av, aw = vies[b]
        w = _prod_cols(Jw, u)
        Iw = _mv(I, w)
        IJw = [_mv(I, c) for c in Jw]
        for i in range(NU):
            for j in range(i, NU):
                v = m * _dot(Jv[i], Jv[j]) + _dot(Jw[i], IJw[j])
                Mm[i][j] += v
                if j != i:
                    Mm[j][i] += v
        Fb = _soma(_esc(-m * g, EZ), _esc(-m, av))
        Tb = _esc(-1.0, _soma(_mv(I, aw), _cruz(w, Iw)))
        for i in range(NU):
            Q[i] += _dot(Jv[i], Fb) + _dot(Jw[i], Tb)
    for p in (pT, pD):
        for i in range(NU):
            Q[i] += _dot(p["J"][i], p["F"])
    # Molas da suspensão, piloto e amortecimento na direção, controle de velocidade na roda traseira.
    Q[6] += mola_traseira(e, q[6], u[6])
    Q[8] += mola_dianteira(e, q[8], u[8])
    Q[7] += comando(e, t) - e["cDir"] * u[7]
    if e["Kv"] > 0:
        vfrente = _dot(_prod_cols(k["JvA"], u), _cruz(k["eixoR"], EZ)) / max(1e-9, _norm(_cruz(k["eixoR"], EZ)))
        tau = e["Kv"] * (e["vRef"] - vfrente)
        Q[9] += tau          # na roda (em volta do eixo dela)
        Q[6] += tau          # a reação gira a balança (−y do quadro), como um motor no cubo
    return Mm, Q, pT, pD


# ---------- equilíbrio, energia, simulação, linearização ----------
def estado_inicial(e, v=0.0):
    """Moto em pé, reta, a v m/s: equilíbrio estático exato (Newton em z, θ, α, s) e rodas girando sem escorregar."""
    q = [0.0, 0.0, e["rR"] - e["FzT0"] / e["kp"], 0.0, 0.0, 0.0, e["al0"], 0.0, 0.0]
    e = dict(e, Kv=0.0)          # o controle de velocidade não entra no equilíbrio
    idx = [2, 5, 6, 8]
    # Newton nas forças generalizadas de z, θ, α e s (parada, a força é só mola, pneu e peso).
    for _ in range(40):
        r0 = [sistema(e, 0.0, q + [0.0] * NU + [0.0, 0.0])[1][i] for i in idx]
        J = [[0.0] * 4 for _ in range(4)]
        for j in range(4):
            qh = list(q)
            qh[idx[j]] += 1e-8
            Qh = sistema(e, 0.0, qh + [0.0] * NU + [0.0, 0.0])[1]
            for i in range(4):
                J[i][j] = (Qh[idx[i]] - r0[i]) / 1e-8
        d = _resolver(J, [-x for x in r0])
        for i in range(4):
            q[idx[i]] += d[i]
        if max(abs(x) for x in d) < 1e-14:
            break
    u = [0.0] * NU
    if v != 0.0:
        k = cinematica(e, q)
        u[0] = v
        u[9] = v / k["A"][2]
        u[10] = v / k["F"][2]
    return q + u + [0.0, 0.0]


def energia(e, y):
    """Energia mecânica: cinética + gravidade + molas da suspensão + pneus (sem os batentes)."""
    q, u = y[:NQ], y[NQ:NQ + NU]
    k = cinematica(e, q)
    E = 0.0
    for m, Jv, Jw, I in _corpos(e, k):
        v, w = _prod_cols(Jv, u), _prod_cols(Jw, u)
        E += 0.5 * m * _dot(v, v) + 0.5 * _dot(w, _mv(I, w))
    E += e["g"] * (e["mB"] * k["G"][2] + e["mH"] * k["GH"][2] + e["mR"] * k["A"][2] + e["mF"] * k["F"][2])
    E += energia_traseira(e, q[6]) + 0.5 * e["kF"] * (q[8] - e["sLivre"]) ** 2
    for C, eixo, r, rc in ((k["A"], k["eixoR"], e["rR"], e["rcR"]), (k["F"], k["eixoF"], e["rF"], e["rcF"])):
        pen = -contato(C, eixo, r, rc)[2]
        if pen > 0:
            E += 0.5 * e["kp"] * pen * pen
    return E


def passo_rk4(e, t, y, dt):
    k1 = derivadas(e, t, y)
    k2 = derivadas(e, t + dt / 2, [y[i] + dt / 2 * k1[i] for i in range(NY)])
    k3 = derivadas(e, t + dt / 2, [y[i] + dt / 2 * k2[i] for i in range(NY)])
    k4 = derivadas(e, t + dt, [y[i] + dt * k3[i] for i in range(NY)])
    return [y[i] + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) for i in range(NY)]


def simular(e, y0=None):
    """Integra de 0 a tFim, a partir da moto em pé a vRef. Série a cada `amostra` passos e resumo."""
    y = list(y0) if y0 is not None else estado_inicial(e, e["vRef"])
    dt, n = e["dt"], int(round(e["tFim"] / e["dt"]))
    nomes = ("t", "x", "y", "psi", "phi", "delta", "theta", "v", "FzT", "FzD", "FyT", "FyD", "torque")
    out = {k: [] for k in nomes}
    estados = []
    t = 0.0
    resumo = {"phiMax": 0.0, "deltaMax": 0.0, "FzMin": math.inf, "caiu": False, "tCaiu": None}
    for i in range(n + 1):
        if i % e["amostra"] == 0 or i == n:
            k, pT, pD = forcas(e, t, y)
            v = math.hypot(y[NQ], y[NQ + 1])
            for nome, val in zip(nomes, (t, y[0], y[1], y[3], y[4], y[7], y[5], v, pT["N"], pD["N"], pT["Fy"], pD["Fy"],
                                          comando(e, t))):
                out[nome].append(val)
            estados.append(list(y))
            resumo["phiMax"] = max(resumo["phiMax"], abs(y[4]))
            resumo["deltaMax"] = max(resumo["deltaMax"], abs(y[7]))
            resumo["FzMin"] = min(resumo["FzMin"], pT["N"], pD["N"])
        if abs(y[4]) > e["phiQueda"]:
            resumo["caiu"] = True
            resumo["tCaiu"] = t
            break
        if i == n:
            break
        y = passo_rk4(e, t, y, dt)
        t = (i + 1) * dt
    resumo.update({"phiFim": y[4], "deltaFim": y[7], "psiFim": y[3], "vFim": math.hypot(y[NQ], y[NQ + 1]),
                   "yFim": y[1], "xFim": y[0]})
    return {"serie": out, "resumo": resumo, "final": y, "estados": estados}


# Estados da linearização: posições sem x e y (cíclicas), todas as velocidades e as forças de relaxação.
# A guinada ψ fica: ẋ e ẏ estão nos eixos do mundo, e girar ψ com elas fixas muda a deriva dos pneus.
IDX_LIN = [2, 3, 4, 5, 6, 7, 8] + list(range(NQ, NY))


def jacobiana(e, y, h=1e-6):
    """Matriz A da linearização em y (diferença central), nos estados IDX_LIN."""
    n = len(IDX_LIN)
    A = [[0.0] * n for _ in range(n)]
    for j, sj in enumerate(IDX_LIN):
        esc = h * max(1.0, abs(y[sj]))
        yp, ym = list(y), list(y)
        yp[sj] += esc
        ym[sj] -= esc
        fp, fm = derivadas(e, 0.0, yp), derivadas(e, 0.0, ym)
        for i, si in enumerate(IDX_LIN):
            A[i][j] = (fp[si] - fm[si]) / (2 * esc)
    return A


def autovalores_reta(e, v):
    """Autovalores da moto andando reta e em pé a v m/s (sem o controle de velocidade)."""
    from modelos.autoval import autovalores
    e2 = dict(e, Kv=0.0)
    y = estado_inicial(e2, v)
    return autovalores(jacobiana(e2, y))


def modos_laterais(ev, limite=60.0):
    """Os autovalores 'lentos' (|λ| < limite) — onde ficam weave, capsize, wobble e os de arfagem."""
    return [p for p in ev if math.hypot(p[0], p[1]) < limite]


def entrada_benchmark(p=None):
    """A moto do benchmark de Meijaard et al. (2007) no modelo 3D, com suspensão travada (molas muito duras),
    pneus quase rígidos e rodas de faca: no limite, os modos lentos têm de ser os de Whipple (E008)."""
    from modelos.whipple import BENCHMARK
    p = p or BENCHMARK
    rR, rF, w, c, lam = p["rR"], p["rF"], p["w"], p["c"], p["lambda_"]
    u0 = [-math.sin(lam), 0.0, math.cos(lam)]
    n = [math.cos(lam), 0.0, math.sin(lam)]
    d = rF * math.sin(lam) - c * math.cos(lam)
    F0 = [w, 0.0, rF - rR]
    S = _sub(F0, _esc(d, n))
    GH = [p["xH"], 0.0, -p["zH"] - rR]
    bP = [0.4, 0.0, 0.1]
    mT = p["mR"] + p["mB"] + p["mH"] + p["mF"]
    xT = (p["xB"] * p["mB"] + p["xH"] * p["mH"] + w * p["mF"]) / mT
    FzD0 = mT * p["g"] * xT / w
    return {
        "g": p["g"], "rR": rR, "rF": rF, "rcR": 0.0, "rcF": 0.0,
        "mB": p["mB"], "bG": [p["xB"], 0.0, -p["zB"] - rR],
        "IB": [[p["IBxx"], 0.0, -p["IBxz"]], [0.0, p["IByy"], 0.0], [-p["IBxz"], 0.0, p["IBzz"]]],
        "mH": p["mH"], "bGH_S": _sub(GH, S),
        "IH": [[p["IHxx"], 0.0, -p["IHxz"]], [0.0, p["IHyy"], 0.0], [-p["IHxz"], 0.0, p["IHzz"]]],
        "mR": p["mR"], "IRd": p["IRxx"], "IRp": p["IRyy"], "mF": p["mF"], "IFd": p["IFxx"], "IFp": p["IFyy"],
        "bP": bP, "Lb": _norm(bP), "al0": math.atan2(bP[2], bP[0]), "u0": u0, "bS": S, "bF_S": _esc(d, n),
        "bSp": [0.3, 0.0, 0.05],
        "kAl": 1e7, "cAl": 0.0, "alLivre": math.atan2(bP[2], bP[0]), "alMin": -9.0, "alMax": 9.0, "kBatAl": 0.0,
        "kF": 1e8, "cF": 0.0, "sLivre": 0.0, "sMin": -9.0, "sMax": 9.0, "kBatF": 0.0,
        "kp": 1e8, "cp": 0.0, "Ca": 1e4, "Ck": 1e4, "Cg": 0.0, "sigma": 1e-4, "mu": 1e3, "vEps": 0.1,
        "cDir": 0.0, "Kv": 0.0, "vRef": 5.0, "FzT0": mT * p["g"] - FzD0, "FzD0": FzD0,
        "cenario": {"torque": 0.0, "t0": 0.0, "duracao": 0.0}, "phiQueda": 1.2,
        "tFim": 1.0, "dt": 0.001, "amostra": 10,
    }


# Bloco lateral da linearização (na moto em pé e reta, ele se desacopla do plano lateral por simetria):
# ψ, φ, δ, ẏ, ψ̇, φ̇, δ̇ e as forças de relaxação dos dois pneus.
IDX_LATERAL = [3, 4, 7, NQ + 1, NQ + 3, NQ + 4, NQ + 7, NQ + NU, NQ + NU + 1]


def autovalores_laterais(e, v):
    """Autovalores do movimento fora do plano (rolagem, guinada, esterço), da moto em pé e reta a v m/s."""
    from modelos.autoval import autovalores
    e2 = dict(e, Kv=0.0)
    y = estado_inicial(e2, v)
    A = jacobiana(e2, y)
    pos = [IDX_LIN.index(i) for i in IDX_LATERAL]
    return autovalores([[A[i][j] for j in pos] for i in pos])


def modos(e, v):
    """Capsize, weave e wobble a v m/s. Weave e wobble são os pares complexos (o de menor e o de maior frequência
    abaixo de 20 Hz); capsize é o real mais lento. Cada um: parte real (1/s, > 0 cresce) e frequência (Hz)."""
    ev = autovalores_laterais(e, v)
    cplx = sorted([p for p in ev if p[1] > 1e-6 and p[1] < 2 * math.pi * 20], key=lambda p: p[1])
    reais = sorted([p for p in ev if abs(p[1]) <= 1e-6 and abs(p[0]) > 1e-7], key=lambda p: abs(p[0]))
    out = {"v": v, "autovalores": ev}
    out["capsize"] = {"re": reais[0][0], "f": 0.0} if reais else None
    out["weave"] = {"re": cplx[0][0], "f": cplx[0][1] / (2 * math.pi)} if cplx else None
    out["wobble"] = {"re": cplx[-1][0], "f": cplx[-1][1] / (2 * math.pi)} if len(cplx) > 1 else None
    return out


def varredura(e, vs):
    """Modos ao longo das velocidades vs (m/s)."""
    return [modos(e, v) for v in vs]


def limiar(e, modo, v0, v1, n=40):
    """Velocidade entre v0 e v1 em que a parte real do modo troca de sinal (bisseção); None se não troca."""
    f = lambda v: modos(e, v)[modo]["re"]
    a, b = f(v0), f(v1)
    if a * b > 0:
        return None
    lo, hi = v0, v1
    for _ in range(n):
        m = 0.5 * (lo + hi)
        if f(m) * a > 0:
            lo = m
        else:
            hi = m
    return 0.5 * (lo + hi)
