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
