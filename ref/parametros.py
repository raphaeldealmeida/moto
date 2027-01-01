"""Monta as entradas dos modelos a partir da base de fatos. Referência de lab/src/parametros.ts."""
from __future__ import annotations

from base import fatos
from modelos.freio import cadeia_freio
from modelos.direcao import compressao_frenagem
from modelos.roda import e_da_razao

_F = fatos()

ABS_DIDATICO = dict(Ts=0.005, lambdaLim=0.2, lambdaRe=0.1, aRodaLim=60, aRefMax=13, margemRef=1.0, vMin=1.5,
                    tauInc=0.06, tauRel=0.02, tauFiltro=0.02, taxaSubida=1e7, fracaoRapida=0.7)


def valor(id_, s=None):
    s = s or {}
    return s[id_] if id_ in s else _F[id_]["valor"]


def corpos(s=None):
    L = valor("moto.entre_eixos", s)
    return [
        {"massa": valor("moto.massa_ordem_de_marcha", s), "x": valor("moto.fracao_massa_dianteira", s) * L,
         "h": valor("moto.altura_cg", s)},
        {"massa": valor("piloto.massa", s), "x": valor("piloto.x_cg", s), "h": valor("piloto.altura_cg", s)},
    ]


def cg_total(s=None):
    cs = corpos(s)
    m = 0.0
    for c in cs:
        m += c["massa"]
    sx = 0.0
    sh = 0.0
    for c in cs:
        sx += c["massa"] * c["x"]
    for c in cs:
        sh += c["massa"] * c["h"]
    return {"massa": m, "x": sx / m, "h": sh / m}


def raio_din_d(s=None):
    return valor("pneu.d.raio", s) * valor("pneu.fator_raio_dinamico", s)


def raio_din_t(s=None):
    return valor("pneu.t.raio", s) * valor("pneu.fator_raio_dinamico", s)


def entrada_cadeia(forca_mao, s=None):
    return dict(
        forcaMao=forca_mao,
        razaoManete=valor("freio.d.razao_manete", s),
        dMestre=valor("freio.d.cilindro_mestre_diametro", s),
        dPistaoPinca=valor("freio.d.pistao_pinca_diametro", s),
        nPistoes=valor("freio.d.n_pistoes", s),
        eficiencia=valor("freio.eficiencia_hidraulica", s),
        muPastilha=valor("freio.pastilha_mu", s),
        raioEfetivo=valor("freio.d.raio_efetivo", s),
        raioRoda=raio_din_d(s),
        massa=cg_total(s)["massa"],
    )


def trem(s=None):
    return {
        "primaria": valor("trans.primaria", s),
        "marchas": [valor(f"trans.marcha{i}", s) for i in range(1, 7)],
        "final": valor("trans.final", s),
        "eficiencia": valor("trans.eficiencia", s),
        "raioRoda": raio_din_t(s),
    }


def entrada_inercia(s=None, omega=None):
    """E004 · P11.1: pistão e biela na rotação dada (padrão: o corte). Massa alternada = pistão + fração da biela."""
    import math
    D = valor("motor.diametro", s)
    return {"curso": valor("motor.curso", s), "biela": valor("motor.biela", s),
            "omega": valor("motor.rot_limite", s) if omega is None else omega,
            "massaAlternada": valor("motor.massa_pistao", s) + valor("motor.fracao_biela_alternada", s) * valor("motor.massa_biela", s),
            "area": math.pi / 4 * D * D, "pressaoPico": valor("motor.pressao_pico", s)}


def curva_torque(s=None):
    f = _F["motor.curva_torque"]
    escala = valor("motor.curva_torque", s) / f["valor"]
    return [[x, y * escala] for x, y in f["pontos"]]


def config_teste(s=None):
    """Fatos da moto dos testes publicados (Pulsar 200NS carburada): calibração e validação rodam nela (docs/margens.md)."""
    s = dict(s or {})
    escala = valor("carb.torque_max", s) / valor("motor.torque_max")
    s.update({"moto.massa_ordem_de_marcha": valor("carb.massa_ordem_de_marcha", s),
              "motor.curva_torque": valor("motor.curva_torque", s) * escala,
              "trans.final": valor("carb.final", s)})
    return s


def entrada_aceleracao(s=None, **opcoes):
    cg = cg_total(s)
    e = dict(
        g=valor("const.g", s), massa=cg["massa"], L=valor("moto.entre_eixos", s), x=cg["x"], h=cg["h"],
        mu=valor("pneu.mu_pico_seco", s), curva=curva_torque(s),
        omegaLimite=valor("motor.rot_limite", s), omegaLargada=valor("piloto.rot_largada", s),
        trem=trem(s), raioDianteiro=raio_din_d(s),
        inerciaMotor=valor("motor.inercia_girante", s), inerciaRodaD=valor("roda.d.inercia_giro", s),
        inerciaRodaT=valor("roda.t.inercia_giro", s),
        rho=valor("ar.densidade", s), cda=valor("aero.cda", s), crr=valor("pneu.resistencia_rolamento", s),
        tempoTroca=valor("trans.tempo_troca", s), trocaEm="otima", dt=0.001, tMax=40.0,
    )
    e.update(opcoes)
    return e


def formula_magica(s=None, molhado=False):
    B, C = valor("pneu.mf_B", s), valor("pneu.mf_C", s)
    return {"B": B, "C": C, "E": e_da_razao(B, C, valor("pneu.razao_travada_pico", s)),
            "D": valor("pneu.mu_pico_molhado" if molhado else "pneu.mu_pico_seco", s)}


def entrada_roda(forca_mao, v0, s=None, molhado=False, **opcoes):
    cg = cg_total(s)
    cad = cadeia_freio(**entrada_cadeia(forca_mao, s))
    e = dict(
        g=valor("const.g", s), massa=cg["massa"], L=valor("moto.entre_eixos", s), x=cg["x"], h=cg["h"],
        raio=raio_din_d(s), inercia=valor("roda.d.inercia_giro", s), mf=formula_magica(s, molhado),
        sigma=valor("pneu.comprimento_relaxacao", s), torquePorPascal=cad["torquePorPascal"],
        pressaoMax=cad["pressao"], tSubida=valor("freio.tempo_subida", s),
        rho=valor("ar.densidade", s), cda=valor("aero.cda", s), crr=valor("pneu.resistencia_rolamento", s),
        v0=v0, abs=None, dt=1e-4, tMax=15.0,
    )
    e.update(opcoes)
    return e


def whipple_ns200(s=None):
    cg = cg_total(s)
    L = valor("moto.entre_eixos", s)
    rR, rF = valor("pneu.t.raio", s), valor("pneu.d.raio", s)
    mR, mF, mH = valor("roda.t.massa", s), valor("roda.d.massa", s), valor("garfo.massa", s)
    xH, hH = valor("garfo.x_cg", s), valor("garfo.altura_cg", s)
    mB = cg["massa"] - mR - mF - mH
    xB = (cg["massa"] * cg["x"] - mF * L - mH * xH) / mB
    hB = (cg["massa"] * cg["h"] - mR * rR - mF * rF - mH * hH) / mB
    kx, kz = valor("corpo.raio_giro_x", s), valor("corpo.raio_giro_z", s)
    IRyy, IFyy = valor("roda.t.inercia_giro", s), valor("roda.d.inercia_giro", s)
    return dict(
        w=L, c=valor("dir.trail", s), lambda_=valor("dir.caster", s), g=valor("const.g", s),
        rR=rR, mR=mR, IRxx=IRyy / 2, IRyy=IRyy,
        xB=xB, zB=-hB, mB=mB, IBxx=mB * kx * kx, IByy=mB * (kx * kx + kz * kz), IBzz=mB * kz * kz, IBxz=0.0,
        xH=xH, zH=-hH, mH=mH, IHxx=mH * 0.25 * 0.25, IHyy=mH * 0.25 * 0.25, IHzz=mH * 0.1 * 0.1, IHxz=0.0,
        rF=rF, mF=mF, IFxx=IFyy / 2, IFyy=IFyy,
    )


def geo_direcao(s=None):
    return dict(caster=valor("dir.caster", s), raio=valor("pneu.d.raio", s), trail=valor("dir.trail", s))


def entrada_mergulho(a, s=None):
    """Compressão do garfo numa desaceleração a, com a carga da E001 (moto + piloto)."""
    cg = cg_total(s)
    L = valor("moto.entre_eixos", s)
    c = compressao_frenagem(valor("garfo.rigidez", s), cg["massa"], cg["h"], L, a, valor("garfo.curso", s))
    return dict(geo_direcao(s), L=L, c=c)


def entrada_arfagem(cenario="arrancada", s=None, forca_mao=150.0, opcoes=None):
    """E010: entradas do modelo plano de arfagem, montadas dos fatos (mesma conta em lab/src/parametros.ts)."""
    import math
    from modelos.trem import cadeia_torque, interpolar
    g = valor("const.g", s)
    L = valor("moto.entre_eixos", s)
    Rt, Rd = valor("pneu.t.raio", s), valor("pneu.d.raio", s)
    cg = cg_total(s)
    mTot, mT, mD = cg["massa"], valor("roda.t.massa", s), valor("roda.d.massa", s)
    M = mTot - mT - mD
    A0, F0 = [0.0, Rt], [L, Rd]
    G0 = [(mTot * cg["x"] - mT * A0[0] - mD * F0[0]) / M, (mTot * cg["h"] - mT * A0[1] - mD * F0[1]) / M]
    Lb, al0 = valor("balanca.comprimento", s), valor("balanca.angulo_pivo", s)
    P0 = [A0[0] + Lb * math.cos(al0), A0[1] + Lb * math.sin(al0)]
    eps, Lg = valor("dir.caster", s), valor("garfo.comprimento", s)
    u0 = [-math.sin(eps), math.cos(eps)]
    H0 = [F0[0] + Lg * u0[0], F0[1] + Lg * u0[1]]
    C, beta = valor("trans.distancia_pinhao_coroa", s), valor("trans.angulo_balanca", s)
    O0 = [A0[0] + C * math.cos(beta), A0[1] + C * math.sin(beta)]
    passo = valor("corrente.passo", s)
    rP = passo / (2 * math.sin(math.pi / valor("trans.z_pinhao", s)))
    rC = passo / (2 * math.sin(math.pi / valor("trans.z_coroa", s)))
    W = mTot * g
    FzD0 = W * cg["x"] / L
    FzT0 = W - FzD0
    kp = valor("pneu.rigidez_radial", s)
    zeta = valor("suspensao.amortecimento", s)
    kR = valor("balanca.rigidez_roda", s)
    lev = Lb * math.cos(al0)
    kAl = kR * lev * lev
    kF = valor("garfo.rigidez", s)
    cursoT, cursoF = valor("balanca.curso", s), valor("garfo.curso", s)
    sagT, sagD = valor("suspensao.sag_traseiro", s), valor("suspensao.sag_dianteiro", s)
    if cenario == "arrancada":
        w = valor("piloto.rot_largada", s)
        forca = cadeia_torque(trem(s), 1, interpolar(curva_torque(s), w), w)["forcaPneu"]
        tSubida = valor("piloto.tempo_embreagem", s)
    else:
        forca = cadeia_freio(**entrada_cadeia(forca_mao, s))["forcaPneu"]
        tSubida = valor("freio.tempo_subida", s)
    e = {
        "g": g, "L": L, "Rt": Rt, "Rd": Rd, "M": M, "I": M * valor("corpo.raio_giro_y", s) ** 2, "mT": mT, "mD": mD,
        "G0": G0, "bP": [P0[0] - G0[0], P0[1] - G0[1]], "bH": [H0[0] - G0[0], H0[1] - G0[1]], "bO": [O0[0] - G0[0], O0[1] - G0[1]],
        "Lb": Lb, "al0": al0, "u0": u0, "L0": Lg, "rP": rP, "rC": rC,
        "kp": kp, "cp": 2 * 0.05 * math.sqrt(kp * mT),
        "kAl": kAl, "cAl": 2 * zeta * math.sqrt(kR * FzT0 / g) * lev * lev,
        "alLivre": al0 + lev * (FzT0 - mT * g) / kAl,
        "alMin": al0 - (1 - sagT) * cursoT / lev, "alMax": al0 + sagT * cursoT / lev, "kBatAl": 20 * kAl,
        "kF": kF, "cF": 2 * zeta * math.sqrt(kF * FzD0 / g),
        "sLivre": -u0[1] * (FzD0 - mD * g) / kF,
        "sMin": -sagD * cursoF, "sMax": (1 - sagD) * cursoF, "kBatF": 20 * kF,
        "FzT0": FzT0, "FzD0": FzD0, "hTot": cg["h"], "xTot": cg["x"], "mTot": mTot,
        "mu": valor("pneu.mu_pico_seco", s),
        "cenario": {"tipo": cenario, "forca": forca, "tSubida": tSubida, "t0": 0.3},
        "tFim": 2.0, "dt": 0.0005, "amostra": 20,
    }
    # Monoshock de montagem direta: geometria pela foto e pelas suposições; rigidez e amortecimento pela taxa de roda.
    from modelos import monoshock as MS
    m = MS.montar(P0, al0, valor("monoshock.dist_pivo", s), valor("monoshock.altura_balanca", s),
                  [A0[0] + valor("monoshock.x_foto", s), A0[1] + valor("monoshock.z_foto", s)], valor("monoshock.comprimento", s))
    e["mono"] = MS.calibrar(m, al0, e["kAl"], e["cAl"], lev * (FzT0 - mT * g))
    e["traseira"] = "monoshock"
    if opcoes:
        e.update(opcoes)
    return e


def entrada_moto3d(s=None, v=20.0, torque=0.0, t0=0.5, duracao=0.0, opcoes=None):
    """E011: entradas do modelo 3D (ref/modelos/moto3d.py), montadas dos fatos. A geometria do plano lateral, as
    massas, as molas e o monoshock são os da E010; as inércias de rolagem e guinada, as da E008."""
    import math
    from modelos.moto3d import _sub, _esc
    a = entrada_arfagem("arrancada", s)
    w = whipple_ns200(s)
    Rt, Rd, L = a["Rt"], a["Rd"], a["L"]
    b = lambda X, Z: [X, 0.0, Z - Rt]          # ponto do plano da E010 (chão em z = 0) → quadro (eixo traseiro na origem)
    eps = valor("dir.caster", s)
    u0 = [-math.sin(eps), 0.0, math.cos(eps)]
    n = [math.cos(eps), 0.0, math.sin(eps)]
    d = Rd * math.sin(eps) - valor("dir.trail", s) * math.cos(eps)
    F0 = b(L, Rd)
    S = _sub(F0, _esc(d, n))
    GH = b(w["xH"], -w["zH"])
    P0 = [a["G0"][0] + a["bP"][0], a["G0"][1] + a["bP"][1]]
    O0 = [a["G0"][0] + a["bO"][0], a["G0"][1] + a["bO"][1]]
    ky = valor("corpo.raio_giro_y", s)
    Ck = valor("pneu.mf_B", s) * valor("pneu.mf_C", s) * valor("pneu.mu_pico_seco", s)
    e = {
        "g": a["g"], "rR": Rt, "rF": Rd, "rcR": valor("pneu.t.raio_secao", s), "rcF": valor("pneu.d.raio_secao", s),
        "mB": w["mB"], "bG": b(w["xB"], -w["zB"]),
        "IB": [[w["IBxx"], 0.0, 0.0], [0.0, w["mB"] * ky * ky, 0.0], [0.0, 0.0, w["IBzz"]]],
        "mH": w["mH"], "bGH_S": _sub(GH, S),
        "IH": [[w["IHxx"], 0.0, 0.0], [0.0, w["IHyy"], 0.0], [0.0, 0.0, w["IHzz"]]],
        "mR": w["mR"], "IRd": w["IRxx"], "IRp": w["IRyy"], "mF": w["mF"], "IFd": w["IFxx"], "IFp": w["IFyy"],
        "bP": b(P0[0], P0[1]), "Lb": a["Lb"], "al0": a["al0"], "u0": u0, "bS": S, "bF_S": _esc(d, n),
        "bSp": b(O0[0], O0[1]),
        "kAl": a["kAl"], "cAl": a["cAl"], "alLivre": a["alLivre"], "alMin": a["alMin"], "alMax": a["alMax"],
        "kBatAl": a["kBatAl"], "traseira": a["traseira"], "mono": a["mono"],
        "kF": a["kF"], "cF": a["cF"], "sLivre": a["sLivre"], "sMin": a["sMin"], "sMax": a["sMax"], "kBatF": a["kBatF"],
        "kp": a["kp"], "cp": a["cp"],
        "Ca": valor("pneu.rigidez_deriva", s), "Ck": Ck, "Cg": valor("pneu.rigidez_camber", s),
        "sigma": valor("pneu.comprimento_relaxacao", s), "mu": valor("pneu.mu_pico_seco", s), "vEps": 1.0,
        "cDir": valor("dir.amortecimento", s), "Kv": a["mTot"] * Rt, "vRef": v,
        "FzT0": a["FzT0"], "FzD0": a["FzD0"], "mTot": a["mTot"],
        "cenario": {"torque": torque, "t0": t0, "duracao": duracao}, "phiQueda": 1.0,
        "tFim": 3.0, "dt": 0.001, "amostra": 10,
    }
    if opcoes:
        e.update(opcoes)
    return e


def entrada_eletrica(s=None, farol="eletrica.farol"):
    """E012: alternador calibrado (tensão em vazio e corrente de carga publicadas) e o consumo.
    A base usa a H4 da FI anterior; farol="eletrica.farol_led" troca pela potência suposta do LED da UG2."""
    import math
    from modelos.eletrica import calibrar
    e = {"Rph": valor("eletrica.resistencia_estator", s) / 2, "Vd": valor("eletrica.queda_retificador", s),
         "Vreg": valor("eletrica.tensao_regulada", s), "base": valor("eletrica.consumo_base", s),
         "farol": valor(farol, s), "posicao": valor("eletrica.posicao", s),
         "ventoinha": valor("eletrica.ventoinha", s), "w_lenta": valor("motor.rot_marcha_lenta", s),
         "consumoChave": valor("eletrica.consumo_chave", s), "cargaBateria": valor("eletrica.bateria_carga", s),
         "fracUtil": valor("eletrica.fracao_util_partida", s)}
    return calibrar(e, 4000 * math.pi / 30, valor("eletrica.tensao_vazio_4000", s), valor("eletrica.corrente_4000", s), 14.0)


def entrada_embreagem(s=None):
    """E013: embreagem nova e no limite de serviço."""
    return {"molas": valor("embreagem.molas", s), "discos": valor("embreagem.discos_friccao", s),
            "k": valor("embreagem.rigidez_mola", s), "x0": valor("embreagem.compressao_mola", s),
            "mu": valor("embreagem.mu", s), "ri": valor("embreagem.raio_interno", s), "ro": valor("embreagem.raio_externo", s),
            "tf": valor("embreagem.disco_friccao", s), "tf_lim": valor("embreagem.disco_friccao_limite", s),
            "ta": valor("embreagem.disco_aco", s), "ta_lim": valor("embreagem.disco_aco_limite", s),
            "Lmola": valor("embreagem.mola_livre", s), "Lmola_lim": valor("embreagem.mola_livre_limite", s),
            "T_motor": valor("motor.torque_max", s), "primaria": valor("trans.primaria", s)}


def entrada_ciclo(s=None):
    """E014: geometria do motor e parâmetros de literatura (nada de potência ou torque desta moto)."""
    import math
    D, S = valor("motor.diametro", s), valor("motor.curso", s)
    return {"S": S, "Vd": math.pi / 4 * D * D * S, "r": valor("motor.taxa_compressao", s),
            "gama": valor("motor.gama_mistura", s), "f": valor("motor.fator_ciclo_real", s),
            "evMax": valor("motor.ev_max", s), "vpEv": valor("motor.vp_ev_max", s), "evCurv": valor("motor.ev_curvatura", s),
            "fAtrito": valor("motor.fator_atrito", s), "eAr": valor("motor.energia_ar", s), "rho": valor("ar.densidade", s)}


def entrada_corrente(s=None):
    """E015: geometria da E010 (pivô, eixo, pinhão) no referencial do quadro, e a folga do manual."""
    a = entrada_arfagem("arrancada", s)
    P = [a["G0"][0] + a["bP"][0], a["G0"][1] + a["bP"][1]]
    O = [a["G0"][0] + a["bO"][0], a["G0"][1] + a["bO"][1]]
    return {"P": P, "O": O, "Lb": a["Lb"], "al0": a["al0"], "alMin": a["alMin"], "alMax": a["alMax"],
            "rC": a["rC"], "rP": a["rP"], "folga": valor("corrente.folga_manual", s),
            "elos": valor("corrente.elos", s), "passo": valor("corrente.passo", s),
            "L20": valor("corrente.comprimento_20_elos", s), "L20lim": valor("corrente.limite_20_elos", s)}


def entrada_pedal(s=None):
    """E016: a cadeia do freio traseiro com 1 N no pedal, e o que a E003 precisa para o limite de travamento."""
    cg = cg_total(s)
    cadeia = dict(forcaMao=1.0, razaoManete=valor("freio.t.razao_pedal", s), dMestre=valor("freio.t.cilindro_mestre_diametro", s),
                  dPistaoPinca=valor("freio.t.pistao_pinca_diametro", s), nPistoes=valor("freio.t.n_pistoes", s),
                  eficiencia=valor("freio.eficiencia_hidraulica", s), muPastilha=valor("freio.pastilha_mu", s),
                  raioEfetivo=valor("freio.t.raio_efetivo", s), raioRoda=raio_din_t(s), massa=cg["massa"])
    return {"cadeia": cadeia, "g": valor("const.g", s), "L": valor("moto.entre_eixos", s), "x": cg["x"], "h": cg["h"],
            "mu": valor("pneu.mu_pico_seco", s)}


def entrada_arrefecimento(s=None):
    """E017: calor em marcha lenta, capacidade térmica, trocas com o ar e os limiares publicados."""
    return {"potencia": valor("motor.potencia_combustivel_lenta", s), "fracao": valor("arrefecimento.fracao_calor", s),
            "volume": valor("arrefecimento.volume_liquido", s), "massaMetal": valor("arrefecimento.massa_metal", s),
            "uaMotor": valor("arrefecimento.ua_motor", s), "uaRadiador": valor("arrefecimento.ua_radiador_parado", s),
            "uaVentoinha": valor("arrefecimento.ua_ventoinha", s), "tAbre": valor("arrefecimento.termostato_abre", s),
            "tPleno": valor("arrefecimento.termostato_pleno", s),
            "tLiga": valor("arrefecimento.ventoinha_liga", s), "tDesliga": valor("arrefecimento.ventoinha_desliga", s),
            "tAlerta": valor("arrefecimento.alerta", s), "tAr": valor("ar.temperatura_quente", s)}


def entrada_vento(s=None):
    """E017, P11.2: a E017 mais o radiador com o vento de marcha e o calor ao líquido em plena carga (moto BR)."""
    e = entrada_arrefecimento(s)
    ea = entrada_aceleracao(s)
    t = ea["trem"]
    e.update({"k": valor("arrefecimento.calor_por_potencia_plena", s), "fracaoVento": valor("arrefecimento.fracao_vento_nucleo", s),
              "vVentoinha": valor("arrefecimento.velocidade_ar_ventoinha", s), "expoente": valor("arrefecimento.expoente_aletas", s),
              "area": valor("arrefecimento.radiador_largura", s) * valor("arrefecimento.radiador_altura", s),
              "rhoAr": ea["rho"], "curva": ea["curva"], "omegaLimite": ea["omegaLimite"], "raio": t["raioRoda"],
              "reducao6": t["primaria"] * t["marchas"][5] * t["final"], "eta": t["eficiencia"],
              "massa": ea["massa"], "g": ea["g"], "crr": ea["crr"], "cda": ea["cda"]})
    return e


def entrada_oleo(s=None):
    """E018: calibração do manual (50 °C, 1400 rpm, o meio dos 1300 a 1500 do teste; não é a marcha lenta), viscosidades do 20W-50 e o cenário quente em marcha lenta."""
    import math
    return {"pCal": valor("oleo.pressao_50c", s), "tCal": 323.15, "wCal": 1400 * math.pi / 30,
            "nu40": valor("oleo.viscosidade_40c", s), "nu100": valor("oleo.viscosidade_100c", s),
            "tQuente": valor("oleo.temperatura_quente", s), "wLenta": valor("motor.rot_marcha_lenta", s),
            "pAlerta": valor("oleo.pressao_alerta", s), "tAlertaMin": valor("oleo.alerta_temp_min", s),
            "tAlertaMax": valor("oleo.alerta_temp_max", s), "wAlerta": valor("oleo.alerta_rotacao", s)}


def entrada_consumo(s=None):
    """E019: a moto testada (E005), com o CdA recalibrado na velocidade máxima, e o consumo específico de cruzeiro."""
    from modelos.aceleracao import calibrar_cda
    st = config_teste(s)
    ea = entrada_aceleracao(st)
    return {"massa": ea["massa"], "g": ea["g"], "crr": ea["crr"], "rho": ea["rho"],
            "cda": calibrar_cda(ea, valor("teste.velocidade_maxima", s)), "eta": valor("trans.eficiencia", s),
            "bsfc": valor("motor.bsfc_cruzeiro", s), "rhoComb": valor("combustivel.densidade", s),
            "v": valor("estrada.velocidade_cruzeiro", s), "tanque": valor("moto.tanque", s)}
