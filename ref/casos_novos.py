"""Casos de referência das E002 a E008 (chamado por gerar_casos.py)."""
from __future__ import annotations

import math

import parametros as P
from modelos.aceleracao import arrancada, calibrar_cda, velocidade_maxima
from modelos.freio import cadeia_freio, desaceleracao_equivalente, distancia_parada, limites_frenagem
from modelos.roda import e_da_razao, frenagem_roda, mu
from modelos.trem import aceleracao_pistao, biela_manivela, cadeia_torque, inercia_pistao, interpolar
from modelos.direcao import compressao_frenagem, esterco, esterco_maximo, mergulho, offset, raio_de_giro
from modelos.whipple import BENCHMARK, autovalores, faixa_estavel, matrizes, simular
from modelos import arfagem as ARF
from modelos import moto3d as M3
from modelos import monoshock as MS
from modelos import eletrica as EL, embreagem as EM, ciclo as CI, corrente as CO
from modelos import arrefecimento as AR, lubrificacao as LU
from modelos import consumo as CS
from modelos.freio import cadeia_freio as _cadeia, pedal_para_travar


def _num(x):
    """JSON não tem infinito: vira texto, e o TypeScript converte de volta."""
    if isinstance(x, float) and math.isinf(x):
        return "inf" if x > 0 else "-inf"
    return x


def _limpo(d):
    return {k: _num(v) for k, v in d.items() if not isinstance(v, (list, dict))}


def e002():
    out = []
    for F in (50.0, 100.0, 200.0):
        e = P.entrada_cadeia(F)
        out.append({"nome": f"base F={F}", "entrada": e, "saida": cadeia_freio(**e)})
    for id_ in ("freio.d.cilindro_mestre_diametro", "freio.d.pistao_pinca_diametro", "freio.d.razao_manete"):
        for lado in (0, 1):
            v = P._F[id_]["faixa"][lado]
            e = P.entrada_cadeia(120.0, {id_: v})
            out.append({"nome": f"{id_}={v}", "entrada": e, "saida": cadeia_freio(**e)})
    return out


def e003():
    out = []
    cg = P.cg_total()
    for mu_ in (0.4, 0.6, 0.8, 1.0, 1.2, 1.5, 2.5):
        e = {"g": P.valor("const.g"), "L": P.valor("moto.entre_eixos"), "x": cg["x"], "h": cg["h"], "mu": mu_}
        out.append({"tipo": "limites", "nome": f"mu={mu_}", "entrada": e, "saida": _limpo(limites_frenagem(**e))})
    for v0 in (5.0, 22.222222222222221, 27.77777777777778):
        for d in (3.0, 8.0, 9.5):
            for ts in (0.0, 0.25, 2.0):
                out.append({"tipo": "distancia", "nome": f"v0={v0:.2f} d={d} t={ts}", "entrada": {"v0": v0, "d": d, "tSubida": ts},
                            "saida": _limpo(distancia_parada(v0, d, ts))})
    out.append({"tipo": "equivalente", "nome": "ZigWheels 80-0", "entrada": {"v0": 80 / 3.6, "distancia": P.valor("teste.frenagem_80_0"), "tSubida": 0.25},
                "saida": {"d": desaceleracao_equivalente(80 / 3.6, P.valor("teste.frenagem_80_0"), 0.25)}})
    return out


def e004():
    out = []
    curso, biela = P.valor("motor.curso"), P.valor("motor.biela")
    for graus in (0, 15, 45, 75, 90, 120, 170, 200, 300):
        th = math.radians(graus)
        out.append({"tipo": "biela", "nome": f"theta={graus}", "entrada": {"curso": curso, "biela": biela, "theta": th, "forcaPistao": 20000.0},
                    "saida": biela_manivela(curso, biela, th, 20000.0)})
    tr = P.trem()
    for m in range(1, 7):
        out.append({"tipo": "cadeia", "nome": f"marcha {m}", "entrada": {"trem": tr, "marcha": m, "torqueMotor": 18.6, "omegaMotor": 837.76},
                    "saida": cadeia_torque(tr, m, 18.6, 837.76)})
    curva = P.curva_torque()
    for x in (0.0, 157.08, 500.0, 837.76, 1021.02, 1300.0):
        out.append({"tipo": "interpolar", "nome": f"x={x}", "entrada": {"pontos": curva, "x": x}, "saida": {"y": interpolar(curva, x)}})
    # P11.1: pistão e biela em alta rotação (corte, potência máxima e pontas das faixas).
    for nome, s, w in (("inércia no corte", None, None), ("inércia a 9750 rpm", None, 9750 * math.pi / 30),
                       ("inércia biela curta, massas altas", {"motor.biela": 0.085, "motor.massa_pistao": 0.26, "motor.massa_biela": 0.30}, None),
                       ("inércia biela longa, massas baixas", {"motor.biela": 0.105, "motor.massa_pistao": 0.15, "motor.fracao_biela_alternada": 0.25}, None)):
        e = P.entrada_inercia(s, w)
        out.append({"tipo": "inercia", "nome": nome, "entrada": {"e": e}, "saida": inercia_pistao(e)})
    for graus in (0, 30, 76, 90, 180, 270):
        e = {"curso": curso, "biela": biela, "theta": math.radians(graus), "omega": 1099.56}
        out.append({"tipo": "acelPistao", "nome": f"aceleração theta={graus}", "entrada": e,
                    "saida": {"a": aceleracao_pistao(e["curso"], e["biela"], e["theta"], e["omega"])}})
    return out


def e005():
    out = []
    base = P.entrada_aceleracao()
    vmax_alvo = P.valor("teste.velocidade_maxima")
    teste = P.entrada_aceleracao(P.config_teste())
    out.append({"tipo": "calibrar", "nome": "CdA para 125 km/h (moto do teste)", "entrada": {"e": teste, "vAlvo": vmax_alvo}, "saida": {"cda": calibrar_cda(teste, vmax_alvo)}})
    out.append({"tipo": "vmax", "nome": "base", "entrada": {"e": base}, "saida": _limpo(velocidade_maxima(base))})
    for nome, e in (("base", base), ("troca no corte", dict(base, trocaEm="limite")),
                    ("largada 9000 rpm", P.entrada_aceleracao({"piloto.rot_largada": 942.48}))):
        e = dict(e, tMax=25.0)
        r = arrancada(e)
        out.append({"tipo": "arrancada", "nome": nome, "entrada": {"e": e},
                    "saida": {"t60": r["t60"], "t100": r["t100"], "t400m": r["t400m"], "vFinal": r["vFinal"], "nTrocas": len(r["trocas"])}})
    return out


def e006():
    out = []
    mf = P.formula_magica()
    for k in (-1.0, -0.5, -0.18, -0.1, -0.05, -0.01, 0.0, 0.05, 0.2):
        out.append({"tipo": "mu", "nome": f"kappa={k}", "entrada": {"mf": mf, "kappa": k}, "saida": {"mu": mu(mf, k)}})
    for B, C, r in ((10.0, 1.9, 0.67), (7.0, 1.7, 0.58), (14.0, 2.0, 0.75), (10.0, 1.65, 0.75)):
        out.append({"tipo": "eDaRazao", "nome": f"B={B} C={C} r={r}", "entrada": {"B": B, "C": C, "razao": r},
                    "saida": {"E": e_da_razao(B, C, r)}})
    for F, molhado in ((150.0, False), (250.0, False), (250.0, True)):
        e = P.entrada_roda(F, 80 / 3.6, molhado=molhado)
        out.append({"tipo": "frenagem", "nome": f"sem ABS F={F} {'molhado' if molhado else 'seco'}", "entrada": {"e": e},
                    "saida": _limpo(frenagem_roda(e))})
    return out


def bem_condicionado(e, rel=1e-8):
    """Um caso só serve para comparar Python e TypeScript se ruído de arredondamento não muda a saída.

    O ABS decide por limiares: perto de um limiar, mudar a entrada em 1e-12 troca o número de ciclos e a
    distância muda 0,3 %. Esses casos são caóticos e não dizem nada sobre a fórmula (docs/margens.md).
    """
    base = frenagem_roda(e)["distancia"]
    for f in (1e-12, -1e-12):
        d = frenagem_roda({**e, "v0": e["v0"] * (1 + f)})["distancia"]
        if abs(d - base) > rel * abs(base):
            return False
    return True


def e007():
    out = []
    # Para cada pista, a primeira força da lista que dá um caso bem condicionado.
    for molhado, forcas in ((False, (250.0, 400.0)), (False, (400.0, 300.0, 350.0)), (True, (250.0, 200.0, 300.0, 220.0, 280.0, 180.0))):
        for F in forcas:
            if any(c["nome"] == f"com ABS F={F} {'molhado' if molhado else 'seco'}" for c in out):
                continue
            e = P.entrada_roda(F, 80 / 3.6, molhado=molhado, abs=P.ABS_DIDATICO)
            if bem_condicionado(e):
                out.append({"tipo": "frenagem", "nome": f"com ABS F={F} {'molhado' if molhado else 'seco'}", "entrada": {"e": e},
                            "saida": _limpo(frenagem_roda(e))})
                break
        else:
            raise RuntimeError(f"nenhum caso bem condicionado para molhado={molhado}")
    return out


def _ts(p):
    """Parâmetros de Whipple com a chave 'lambda' do TypeScript."""
    q = dict(p)
    q["lambda"] = q.pop("lambda_")
    return q


def e008():
    out = []
    ns = P.whipple_ns200()
    for nome, p in (("benchmark", BENCHMARK), ("NS200", ns)):
        m = matrizes(p)
        out.append({"tipo": "matrizes", "nome": nome, "entrada": {"p": _ts(p)}, "saida": m})
        for v in (0.0, 2.0, 5.0, 10.0, 20.0):
            av = autovalores(p, v)
            out.append({"tipo": "autovalores", "nome": f"{nome} v={v}", "entrada": {"p": _ts(p), "v": v},
                        "saida": {"re": [r.real for r in av], "im": [r.imag for r in av]}})
        fe = faixa_estavel(p, 30.0)
        out.append({"tipo": "faixa", "nome": nome, "entrada": {"p": _ts(p), "vMax": 30.0},
                    "saida": {"vWeave": fe["vWeave"], "vCapsize": _num(fe["vCapsize"])} if fe else {"nula": True}})
        amostras = simular(p, 6.0, 5.0, 0.0, 0.2, 2.0, 0.001)
        out.append({"tipo": "simular", "nome": f"{nome} pulso", "entrada": {"p": _ts(p), "v": 6.0, "T": 5.0, "t0": 0.0, "t1": 0.2, "tFim": 2.0, "dt": 0.001},
                    "saida": {"phi": [a["phi"] for a in amostras[::20]], "delta": [a["delta"] for a in amostras[::20]]}})
    return out


def e009():
    out = []
    g = P.geo_direcao()
    geos = [("base", g), ("caster 20", dict(g, caster=math.radians(20))), ("caster 30 trail 110", dict(g, caster=math.radians(30), trail=0.11)), ("trail 0", dict(g, trail=0.0))]
    for nome, gg in geos:
        out.append({"tipo": "offset", "nome": f"offset {nome}", "entrada": {"g": gg}, "saida": {"d": offset(**gg)}})
        for graus in (-35, -10, 0, 5, 20, 36):
            dl = math.radians(graus)
            out.append({"tipo": "esterco", "nome": f"esterco {nome} {graus}", "entrada": {"g": gg, "delta": dl}, "saida": esterco(delta=dl, **gg)})
    L = P.valor("moto.entre_eixos")
    for rg in (2.0, 2.5, 3.2):
        out.append({"tipo": "estercoMax", "nome": f"esterco max R={rg}", "entrada": {"L": L, "caster": g["caster"], "raioGiro": rg},
                    "saida": {"delta": esterco_maximo(L, g["caster"], rg)}})
    for graus in (10, 25, 36):
        out.append({"tipo": "raioGiro", "nome": f"raio de giro {graus}", "entrada": {"L": L, "caster": g["caster"], "delta": math.radians(graus)},
                    "saida": {"R": raio_de_giro(L, g["caster"], math.radians(graus))}})
    for c in (0.0, 0.03, 0.086, 0.13):
        out.append({"tipo": "mergulho", "nome": f"mergulho c={c}", "entrada": {"g": g, "L": L, "c": c}, "saida": mergulho(L=L, c=c, **g)})
    for a in (0.0, 3.0, 7.0, 9.81, 14.0):
        e = P.entrada_mergulho(a)
        out.append({"tipo": "compressao", "nome": f"compressao a={a}", "entrada": {"a": a}, "saida": {"c": e["c"]}})
    return out


def e010():
    """Arfagem (D3 plano): resumo e série amostrada de cada cenário, e o anti-agachamento geométrico."""
    out = []
    cenarios = [("arrancada base", P.entrada_arfagem("arrancada")),
                ("freada 150 N", P.entrada_arfagem("freada")),
                ("freada 100 N", P.entrada_arfagem("freada", forca_mao=100.0)),
                ("arrancada pivô baixo", P.entrada_arfagem("arrancada", {"balanca.angulo_pivo": 0.12})),
                ("arrancada embreagem lenta", P.entrada_arfagem("arrancada", {"piloto.tempo_embreagem": 0.4}))]
    for nome, e in cenarios:
        e = dict(e, tFim=1.2)
        r = ARF.simular(e)
        s = r["serie"]
        out.append({"tipo": "arfagem", "nome": nome, "entrada": {"e": e},
                    "saida": {"resumo": r["resumo"], "theta": s["theta"][::4], "compT": s["compT"][::4], "compD": s["compD"][::4],
                              "FzT": s["FzT"][::4], "FzD": s["FzD"][::4]}})
    for b in (0.0, 0.06, 0.15):
        e = P.entrada_arfagem("arrancada", {"trans.angulo_balanca": b})
        out.append({"tipo": "antiAgachamento", "nome": f"anti-agachamento beta={b}", "entrada": {"e": e}, "saida": ARF.anti_agachamento(e)})
    return out


def e011():
    """D3 em 3D: equilíbrio, derivadas num estado inclinado, simulação curta com pulso no guidão, modos laterais
    da NS200 e do benchmark; e a curva do monoshock."""
    out = []
    e = P.entrada_moto3d()
    y = M3.estado_inicial(e, 20.0)
    out.append({"tipo": "estado3d", "nome": "moto em pé a 20 m/s", "entrada": {"e": e, "v": 20.0}, "saida": y})
    yp = list(y)
    for i, v in ((4, 0.1), (7, 0.05), (9 + 4, 0.2), (9 + 7, -0.3), (9 + 3, 0.1)):
        yp[i] += v
    yp[20], yp[21] = 100.0, -50.0
    out.append({"tipo": "derivadas3d", "nome": "derivadas num estado inclinado e esterçado",
                "entrada": {"e": e, "y": yp, "t": 0.0}, "saida": M3.derivadas(e, 0.0, yp)})
    e2 = P.entrada_moto3d(None, 20.0, 15.0, 0.05, 0.15, {"tFim": 0.4, "amostra": 20})
    r = M3.simular(e2)
    out.append({"tipo": "simular3d", "nome": "pulso de 15 N·m no guidão a 20 m/s",
                "entrada": {"e": e2}, "saida": {"serie": r["serie"], "resumo": r["resumo"]}})
    for v in (10.0, 30.0):
        m = M3.modos(e, v)
        out.append({"tipo": "modos3d", "nome": f"modos laterais da NS200 a {v:g} m/s", "entrada": {"e": e, "v": v}, "saida": m})
    eb = M3.entrada_benchmark()
    for v in (4.0, 6.0):
        out.append({"tipo": "laterais3d", "nome": f"benchmark, autovalores laterais a {v:g} m/s",
                    "entrada": {"e": eb, "v": v}, "saida": M3.autovalores_laterais(eb, v)})
    a = P.entrada_arfagem()
    out.append({"tipo": "monoshock", "nome": "curva do monoshock (base)",
                "entrada": {"m": a["mono"], "Lb": a["Lb"], "al0": a["al0"], "alMin": a["alMin"], "alMax": a["alMax"]},
                "saida": MS.curva(a["mono"], a["Lb"], a["al0"], a["alMin"], a["alMax"], 10)})
    return out


def e012():
    out = []
    for nome, s in (("base", None), ("estator 0,6 Ω e 70 V em vazio", {"eletrica.resistencia_estator": 0.6, "eletrica.tensao_vazio_4000": 70.0})):
        e = P.entrada_eletrica(s)
        out.append({"tipo": "eletrica", "nome": nome, "entrada": {"e": e}, "saida": {"resumo": EL.resumo(e), "curva": EL.curva(e, 20), "parada": EL.bateria_parada(e)}})
    e = P.entrada_eletrica(farol="eletrica.farol_led")
    out.append({"tipo": "eletrica", "nome": "farol de LED da UG2 (potência suposta)", "entrada": {"e": e}, "saida": {"resumo": EL.resumo(e), "curva": EL.curva(e, 20), "parada": EL.bateria_parada(e)}})
    return out


def e013():
    out = []
    for nome, s in (("base", None), ("mola mais comprimida", {"embreagem.compressao_mola": 0.011})):
        e = P.entrada_embreagem(s)
        out.append({"tipo": "embreagem", "nome": nome, "entrada": {"e": e}, "saida": EM.resumo(e)})
    return out


def e014():
    out = []
    for nome, s in (("base", None), ("atrito 30 % menor e enchimento 1,05", {"motor.fator_atrito": 0.7, "motor.ev_max": 1.05})):
        e = P.entrada_ciclo(s)
        c = CI.curva(e, 2000.0, 12000.0, 50)
        out.append({"tipo": "ciclo", "nome": nome, "entrada": {"e": e}, "saida": {"resumo": CI.resumo(e), "curva": c}})
    return out


def e015():
    out = []
    for nome, s in (("base", None), ("pinhão na altura do eixo", {"trans.angulo_balanca": 0.0})):
        e = P.entrada_corrente(s)
        out.append({"tipo": "corrente", "nome": nome, "entrada": {"e": e}, "saida": {"resumo": CO.resumo(e), "curva": CO.ao_longo(e, 20), "esticador": CO.recuo_esticador(e)}})
    return out


def e016():
    out = []
    for nome, s in (("base", None), ("pedal 3:1 e pistão de 27 mm", {"freio.t.razao_pedal": 3.0, "freio.t.pistao_pinca_diametro": 0.027})):
        e = P.entrada_pedal(s)
        c = _cadeia(**e["cadeia"])
        out.append({"tipo": "pedal", "nome": nome, "entrada": {"e": e}, "saida": pedal_para_travar(c, e["g"], e["L"], e["x"], e["h"], e["mu"])})
    return out


def e017():
    out = []
    for nome, s in (("base", None), ("radiador parado fraco e 40 °C de ar", {"arrefecimento.ua_radiador_parado": 5.0, "ar.temperatura_quente": 313.15})):
        e = P.entrada_arrefecimento(s)
        r = AR.simular(e, 2400.0, 1.0, 60)
        out.append({"tipo": "arrefecimento", "nome": nome, "entrada": {"e": e}, "saida": r})
    # P11.2: o vento de marcha contra o calor de plena carga, sem a ventoinha.
    for nome, s in (("vento: base", None), ("vento: núcleo com metade do vento e 40 °C de ar", {"arrefecimento.fracao_vento_nucleo": 0.25, "ar.temperatura_quente": 313.15}),
                    ("vento: radiador fraco e muito calor", {"arrefecimento.ua_ventoinha": 60.0, "arrefecimento.calor_por_potencia_plena": 0.8})):
        e = P.entrada_vento(s)
        out.append({"tipo": "vento", "nome": nome, "entrada": {"e": e}, "saida": AR.vento(e, 12)})
    return out


def e018():
    out = []
    for nome, s in (("base", None), ("óleo a 120 °C, viscosidade baixa", {"oleo.temperatura_quente": 393.15, "oleo.viscosidade_100c": 1.7e-05})):
        e = P.entrada_oleo(s)
        out.append({"tipo": "oleo", "nome": nome, "entrada": {"e": e}, "saida": {"resumo": LU.resumo(e), "curva": LU.curva(e, 10)}})
    return out


def e019():
    out = []
    for nome, s in (("base (80 km/h)", None), ("90 km/h e 320 g/kWh", {"estrada.velocidade_cruzeiro": 25.0, "motor.bsfc_cruzeiro": 0.320 / 3.6e6})):
        e = P.entrada_consumo(s)
        out.append({"tipo": "consumo", "nome": nome, "entrada": {"e": e}, "saida": {"resumo": CS.resumo(e), "curva": CS.curva(e, 10)}})
    return out


def parametros():
    """Entradas montadas a partir dos fatos, para conferir ref/parametros.py contra lab/src/parametros.ts."""
    return [
        {"tipo": "cadeia", "nome": "entradaCadeia(100)", "saida": P.entrada_cadeia(100.0)},
        {"tipo": "aceleracao", "nome": "entradaAceleracao()", "saida": P.entrada_aceleracao()},
        {"tipo": "roda", "nome": "entradaRoda(250, 80 km/h)", "saida": P.entrada_roda(250.0, 80 / 3.6)},
        {"tipo": "whipple", "nome": "whippleNs200()", "saida": _ts(P.whipple_ns200())},
        {"tipo": "direcao", "nome": "geoDirecao()", "saida": P.geo_direcao()},
        {"tipo": "mergulho", "nome": "entradaMergulho(9,81)", "saida": P.entrada_mergulho(9.81)},
        {"tipo": "arfagem", "nome": "entradaArfagem(freada)", "saida": P.entrada_arfagem("freada")},
        {"tipo": "moto3d", "nome": "entradaMoto3d()", "saida": P.entrada_moto3d()},
        {"tipo": "eletrica", "nome": "entradaEletrica()", "saida": P.entrada_eletrica()},
        {"tipo": "eletricaLed", "nome": "entradaEletrica() com o farol de LED", "saida": P.entrada_eletrica(farol="eletrica.farol_led")},
        {"tipo": "embreagem", "nome": "entradaEmbreagem()", "saida": P.entrada_embreagem()},
        {"tipo": "ciclo", "nome": "entradaCiclo()", "saida": P.entrada_ciclo()},
        {"tipo": "corrente", "nome": "entradaCorrente()", "saida": P.entrada_corrente()},
        {"tipo": "pedal", "nome": "entradaPedal()", "saida": P.entrada_pedal()},
        {"tipo": "arrefecimento", "nome": "entradaArrefecimento()", "saida": P.entrada_arrefecimento()},
        {"tipo": "vento", "nome": "entradaVento()", "saida": P.entrada_vento()},
        {"tipo": "oleo", "nome": "entradaOleo()", "saida": P.entrada_oleo()},
        {"tipo": "consumo", "nome": "entradaConsumo()", "saida": P.entrada_consumo()},
        {"tipo": "inercia", "nome": "entradaInercia()", "saida": P.entrada_inercia()},
    ]


TODOS = [("e002-freio.json", e002), ("e003-frenagem.json", e003), ("e004-trem.json", e004),
         ("e005-aceleracao.json", e005), ("e006-roda.json", e006), ("e007-abs.json", e007),
         ("e008-whipple.json", e008), ("e009-direcao.json", e009), ("e010-arfagem.json", e010), ("e011-moto3d.json", e011), ("e012-eletrica.json", e012), ("e013-embreagem.json", e013), ("e014-motor.json", e014), ("e015-corrente.json", e015), ("e016-freio-traseiro.json", e016), ("e017-arrefecimento.json", e017), ("e018-lubrificacao.json", e018), ("e019-consumo.json", e019), ("parametros.json", parametros)]
