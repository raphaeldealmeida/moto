// Monta as entradas dos modelos a partir da base de fatos. Espelha ref/parametros.py.
// Cada função aceita substituições ({ id: valor }) para os controles da página e a sensibilidade.
import { fato } from './fatos';
import type { Corpo } from './modelos/carga';
import type { EntradaCadeia } from './modelos/freio';
import type { EntradaInercia, Trem } from './modelos/trem';
import type { EntradaAceleracao } from './modelos/aceleracao';
import { eDaRazao, type EntradaRoda, type FormulaMagica, type ParametrosAbs } from './modelos/roda';
import type { ParametrosWhipple } from './modelos/whipple';
import { cadeiaFreio } from './modelos/freio';
import { compressaoFrenagem, type GeoDirecao } from './modelos/direcao';
import { calibrar, montar } from './modelos/monoshock';
import { calibrar as calibrarEletrica, type EntradaEletrica } from './modelos/eletrica';
import type { EntradaEmbreagem } from './modelos/embreagem';
import type { EntradaCiclo } from './modelos/ciclo';
import type { EntradaCorrente } from './modelos/corrente';
import type { EntradaArrefecimento, EntradaVento } from './modelos/arrefecimento';
import type { EntradaOleo } from './modelos/lubrificacao';
import type { EntradaConsumo } from './modelos/consumo';
import { calibrarCda as calibrarCdaConsumo } from './modelos/aceleracao';
import { esc as esc3, sub as sub3, type EntradaMoto3d, type V3 } from './modelos/moto3d';
import { cadeiaTorque, interpolar } from './modelos/trem';
import type { EntradaArfagem } from './modelos/arfagem';

export type Subst = Record<string, number>;
export const valor = (id: string, s: Subst = {}) => (id in s ? s[id] : fato(id).valor);

export function corpos(s: Subst = {}): Corpo[] {
  const L = valor('moto.entre_eixos', s);
  return [
    { massa: valor('moto.massa_ordem_de_marcha', s), x: valor('moto.fracao_massa_dianteira', s) * L, h: valor('moto.altura_cg', s) },
    { massa: valor('piloto.massa', s), x: valor('piloto.x_cg', s), h: valor('piloto.altura_cg', s) },
  ];
}

export function cgTotal(s: Subst = {}) {
  const cs = corpos(s);
  const m = cs.reduce((a, c) => a + c.massa, 0);
  return { massa: m, x: cs.reduce((a, c) => a + c.massa * c.x, 0) / m, h: cs.reduce((a, c) => a + c.massa * c.h, 0) / m };
}

export const raioDinD = (s: Subst = {}) => valor('pneu.d.raio', s) * valor('pneu.fator_raio_dinamico', s);
export const raioDinT = (s: Subst = {}) => valor('pneu.t.raio', s) * valor('pneu.fator_raio_dinamico', s);

export function entradaCadeia(forcaMao: number, s: Subst = {}): EntradaCadeia {
  return {
    forcaMao,
    razaoManete: valor('freio.d.razao_manete', s),
    dMestre: valor('freio.d.cilindro_mestre_diametro', s),
    dPistaoPinca: valor('freio.d.pistao_pinca_diametro', s),
    nPistoes: valor('freio.d.n_pistoes', s),
    eficiencia: valor('freio.eficiencia_hidraulica', s),
    muPastilha: valor('freio.pastilha_mu', s),
    raioEfetivo: valor('freio.d.raio_efetivo', s),
    raioRoda: raioDinD(s),
    massa: cgTotal(s).massa,
  };
}

export function trem(s: Subst = {}): Trem {
  return {
    primaria: valor('trans.primaria', s),
    marchas: [1, 2, 3, 4, 5, 6].map((i) => valor(`trans.marcha${i}`, s)),
    final: valor('trans.final', s),
    eficiencia: valor('trans.eficiencia', s),
    raioRoda: raioDinT(s),
  };
}

/** E004 · P11.1: pistão e biela na rotação dada (padrão: o corte). Massa alternada = pistão + fração da biela. */
export function entradaInercia(s: Subst = {}, omega?: number): EntradaInercia {
  const D = valor('motor.diametro', s);
  return {
    curso: valor('motor.curso', s), biela: valor('motor.biela', s),
    omega: omega ?? valor('motor.rot_limite', s),
    massaAlternada: valor('motor.massa_pistao', s) + valor('motor.fracao_biela_alternada', s) * valor('motor.massa_biela', s),
    area: (Math.PI / 4) * D * D, pressaoPico: valor('motor.pressao_pico', s),
  };
}

/** Curva de torque com todos os pontos multiplicados por um fator (sensibilidade de ±10%). */
export function curvaTorque(s: Subst = {}): [number, number][] {
  const f = fato('motor.curva_torque');
  const escala = valor('motor.curva_torque', s) / f.valor;
  return f.pontos!.map(([x, y]) => [x, y * escala]);
}

/** Fatos da moto dos testes publicados (Pulsar 200NS carburada): calibração e validação rodam nela (docs/margens.md). */
export function configTeste(s: Subst = {}): Subst {
  const escala = valor('carb.torque_max', s) / valor('motor.torque_max');
  return {
    ...s,
    'moto.massa_ordem_de_marcha': valor('carb.massa_ordem_de_marcha', s),
    'motor.curva_torque': valor('motor.curva_torque', s) * escala,
    'trans.final': valor('carb.final', s),
  };
}

export function entradaAceleracao(s: Subst = {}, opcoes: Partial<EntradaAceleracao> = {}): EntradaAceleracao {
  const cg = cgTotal(s);
  return {
    g: valor('const.g', s), massa: cg.massa, L: valor('moto.entre_eixos', s), x: cg.x, h: cg.h,
    mu: valor('pneu.mu_pico_seco', s),
    curva: curvaTorque(s),
    omegaLimite: valor('motor.rot_limite', s),
    omegaLargada: valor('piloto.rot_largada', s),
    trem: trem(s),
    raioDianteiro: raioDinD(s),
    inerciaMotor: valor('motor.inercia_girante', s),
    inerciaRodaD: valor('roda.d.inercia_giro', s),
    inerciaRodaT: valor('roda.t.inercia_giro', s),
    rho: valor('ar.densidade', s), cda: valor('aero.cda', s), crr: valor('pneu.resistencia_rolamento', s),
    tempoTroca: valor('trans.tempo_troca', s),
    trocaEm: 'otima',
    dt: 0.001, tMax: 40,
    ...opcoes,
  };
}

export function formulaMagica(s: Subst = {}, molhado = false): FormulaMagica {
  const B = valor('pneu.mf_B', s), C = valor('pneu.mf_C', s);
  return {
    B, C, E: eDaRazao(B, C, valor('pneu.razao_travada_pico', s)),
    D: valor(molhado ? 'pneu.mu_pico_molhado' : 'pneu.mu_pico_seco', s),
  };
}

/** Parâmetros didáticos do controlador de ABS (E007). Não são os do ABS real, que são segredo do fabricante. */
export const ABS_DIDATICO: ParametrosAbs = {
  Ts: 0.005, lambdaLim: 0.2, lambdaRe: 0.1, aRodaLim: 60, aRefMax: 13, margemRef: 1.0,
  vMin: 1.5, tauInc: 0.06, tauRel: 0.02, tauFiltro: 0.02, taxaSubida: 1e7, fracaoRapida: 0.7,
};

export function entradaRoda(forcaMao: number, v0: number, s: Subst = {}, opcoes: Partial<EntradaRoda> = {}, molhado = false): EntradaRoda {
  const cg = cgTotal(s);
  const cad = cadeiaFreio(entradaCadeia(forcaMao, s));
  return {
    g: valor('const.g', s), massa: cg.massa, L: valor('moto.entre_eixos', s), x: cg.x, h: cg.h,
    raio: raioDinD(s), inercia: valor('roda.d.inercia_giro', s),
    mf: formulaMagica(s, molhado), sigma: valor('pneu.comprimento_relaxacao', s),
    torquePorPascal: cad.torquePorPascal, pressaoMax: cad.pressao, tSubida: valor('freio.tempo_subida', s),
    rho: valor('ar.densidade', s), cda: valor('aero.cda', s), crr: valor('pneu.resistencia_rolamento', s),
    v0, abs: null, dt: 1e-4, tMax: 15,
    ...opcoes,
  };
}

/**
 * NS200 + piloto como bicicleta de Whipple. Corpo traseiro B = tudo menos rodas e conjunto dianteiro;
 * seu CG sai do CG total (E001) descontando as outras peças. Regras de inércia (estimativas):
 * rodas como disco fino (Ixx = Iyy/2); garfo com raios de giração 0,25 m (rolagem) e 0,10 m (em torno
 * do próprio eixo); produto de inércia IBxz = 0 por falta de dado (sensibilidade alta: ver E008).
 */
export function whippleNs200(s: Subst = {}): ParametrosWhipple {
  const cg = cgTotal(s);
  const L = valor('moto.entre_eixos', s);
  const rR = valor('pneu.t.raio', s), rF = valor('pneu.d.raio', s);
  const mR = valor('roda.t.massa', s), mF = valor('roda.d.massa', s), mH = valor('garfo.massa', s);
  const xH = valor('garfo.x_cg', s), hH = valor('garfo.altura_cg', s);
  const mB = cg.massa - mR - mF - mH;
  const xB = (cg.massa * cg.x - mF * L - mH * xH) / mB;
  const hB = (cg.massa * cg.h - mR * rR - mF * rF - mH * hH) / mB;
  const kx = valor('corpo.raio_giro_x', s), kz = valor('corpo.raio_giro_z', s);
  const IRyy = valor('roda.t.inercia_giro', s), IFyy = valor('roda.d.inercia_giro', s);
  return {
    w: L, c: valor('dir.trail', s), lambda: valor('dir.caster', s), g: valor('const.g', s),
    rR, mR, IRxx: IRyy / 2, IRyy,
    xB, zB: -hB, mB, IBxx: mB * kx * kx, IByy: mB * (kx * kx + kz * kz), IBzz: mB * kz * kz, IBxz: 0,
    xH, zH: -hH, mH, IHxx: mH * 0.25 * 0.25, IHyy: mH * 0.25 * 0.25, IHzz: mH * 0.1 * 0.1, IHxz: 0,
    rF, mF, IFxx: IFyy / 2, IFyy,
  };
}

export function geoDirecao(s: Subst = {}): GeoDirecao {
  return { caster: valor('dir.caster', s), raio: valor('pneu.d.raio', s), trail: valor('dir.trail', s) };
}

/** Compressão do garfo numa desaceleração a, com a carga da E001 (moto + piloto). */
export function entradaMergulho(a: number, s: Subst = {}) {
  const cg = cgTotal(s);
  const L = valor('moto.entre_eixos', s);
  const c = compressaoFrenagem(valor('garfo.rigidez', s), cg.massa, cg.h, L, a, valor('garfo.curso', s));
  return { ...geoDirecao(s), L, c };
}

/** E010: entradas do modelo plano de arfagem, montadas dos fatos (espelha entrada_arfagem do Python). */
export function entradaArfagem(cenario: 'arrancada' | 'freada' = 'arrancada', s: Subst = {}, forcaMao = 150, opcoes: Partial<EntradaArfagem> = {}): EntradaArfagem {
  const g = valor('const.g', s), L = valor('moto.entre_eixos', s);
  const Rt = valor('pneu.t.raio', s), Rd = valor('pneu.d.raio', s);
  const cg = cgTotal(s);
  const mTot = cg.massa, mT = valor('roda.t.massa', s), mD = valor('roda.d.massa', s);
  const M = mTot - mT - mD;
  const A0: [number, number] = [0, Rt], F0: [number, number] = [L, Rd];
  const G0: [number, number] = [(mTot * cg.x - mT * A0[0] - mD * F0[0]) / M, (mTot * cg.h - mT * A0[1] - mD * F0[1]) / M];
  const Lb = valor('balanca.comprimento', s), al0 = valor('balanca.angulo_pivo', s);
  const P0 = [A0[0] + Lb * Math.cos(al0), A0[1] + Lb * Math.sin(al0)];
  const eps = valor('dir.caster', s), Lg = valor('garfo.comprimento', s);
  const u0: [number, number] = [-Math.sin(eps), Math.cos(eps)];
  const H0 = [F0[0] + Lg * u0[0], F0[1] + Lg * u0[1]];
  const C = valor('trans.distancia_pinhao_coroa', s), beta = valor('trans.angulo_balanca', s);
  const O0 = [A0[0] + C * Math.cos(beta), A0[1] + C * Math.sin(beta)];
  const passo = valor('corrente.passo', s);
  const rP = passo / (2 * Math.sin(Math.PI / valor('trans.z_pinhao', s)));
  const rC = passo / (2 * Math.sin(Math.PI / valor('trans.z_coroa', s)));
  const W = mTot * g, FzD0 = (W * cg.x) / L, FzT0 = W - FzD0;
  const kp = valor('pneu.rigidez_radial', s), zeta = valor('suspensao.amortecimento', s), kR = valor('balanca.rigidez_roda', s);
  const lev = Lb * Math.cos(al0), kAl = kR * lev * lev, kF = valor('garfo.rigidez', s);
  const cursoT = valor('balanca.curso', s), cursoF = valor('garfo.curso', s);
  const sagT = valor('suspensao.sag_traseiro', s), sagD = valor('suspensao.sag_dianteiro', s);
  let forca: number, tSubida: number;
  if (cenario === 'arrancada') {
    const w = valor('piloto.rot_largada', s);
    forca = cadeiaTorque(trem(s), 1, interpolar(curvaTorque(s), w), w).forcaPneu;
    tSubida = valor('piloto.tempo_embreagem', s);
  } else {
    forca = cadeiaFreio(entradaCadeia(forcaMao, s)).forcaPneu;
    tSubida = valor('freio.tempo_subida', s);
  }
  return {
    g, L, Rt, Rd, M, I: M * valor('corpo.raio_giro_y', s) ** 2, mT, mD,
    G0, bP: [P0[0] - G0[0], P0[1] - G0[1]], bH: [H0[0] - G0[0], H0[1] - G0[1]], bO: [O0[0] - G0[0], O0[1] - G0[1]],
    Lb, al0, u0, L0: Lg, rP, rC,
    kp, cp: 2 * 0.05 * Math.sqrt(kp * mT),
    kAl, cAl: 2 * zeta * Math.sqrt((kR * FzT0) / g) * lev * lev,
    alLivre: al0 + (lev * (FzT0 - mT * g)) / kAl,
    alMin: al0 - ((1 - sagT) * cursoT) / lev, alMax: al0 + (sagT * cursoT) / lev, kBatAl: 20 * kAl,
    kF, cF: 2 * zeta * Math.sqrt((kF * FzD0) / g),
    sLivre: (-u0[1] * (FzD0 - mD * g)) / kF,
    sMin: -sagD * cursoF, sMax: (1 - sagD) * cursoF, kBatF: 20 * kF,
    FzT0, FzD0, hTot: cg.h, xTot: cg.x, mTot,
    mu: valor('pneu.mu_pico_seco', s),
    cenario: { tipo: cenario, forca, tSubida, t0: 0.3 },
    tFim: 2.0, dt: 0.0005, amostra: 20,
    // Monoshock de montagem direta: geometria pela foto e pelas suposições; rigidez e amortecimento pela taxa de roda.
    traseira: 'monoshock',
    mono: calibrar(
      montar([P0[0], P0[1]], al0, valor('monoshock.dist_pivo', s), valor('monoshock.altura_balanca', s),
        [A0[0] + valor('monoshock.x_foto', s), A0[1] + valor('monoshock.z_foto', s)], valor('monoshock.comprimento', s)),
      al0, kAl, 2 * zeta * Math.sqrt((kR * FzT0) / g) * lev * lev, lev * (FzT0 - mT * g)),
    ...opcoes,
  };
}

/** E011: entradas do modelo 3D (src/modelos/moto3d.ts), montadas dos fatos. Mesma conta de ref/parametros.py. */
export function entradaMoto3d(s: Subst = {}, v = 20, torque = 0, t0 = 0.5, duracao = 0, opcoes: Partial<EntradaMoto3d> = {}): EntradaMoto3d {
  const a = entradaArfagem('arrancada', s);
  const w = whippleNs200(s);
  const { Rt, Rd, L } = a;
  const b = (X: number, Z: number): V3 => [X, 0, Z - Rt];
  const eps = valor('dir.caster', s);
  const u0: V3 = [-Math.sin(eps), 0, Math.cos(eps)];
  const n: V3 = [Math.cos(eps), 0, Math.sin(eps)];
  const d = Rd * Math.sin(eps) - valor('dir.trail', s) * Math.cos(eps);
  const F0 = b(L, Rd);
  const S = sub3(F0, esc3(d, n));
  const GH = b(w.xH, -w.zH);
  const P0 = [a.G0[0] + a.bP[0], a.G0[1] + a.bP[1]];
  const O0 = [a.G0[0] + a.bO[0], a.G0[1] + a.bO[1]];
  const ky = valor('corpo.raio_giro_y', s);
  const Ck = valor('pneu.mf_B', s) * valor('pneu.mf_C', s) * valor('pneu.mu_pico_seco', s);
  return {
    g: a.g, rR: Rt, rF: Rd, rcR: valor('pneu.t.raio_secao', s), rcF: valor('pneu.d.raio_secao', s),
    mB: w.mB, bG: b(w.xB, -w.zB),
    IB: [[w.IBxx, 0, 0], [0, w.mB * ky * ky, 0], [0, 0, w.IBzz]],
    mH: w.mH, bGH_S: sub3(GH, S),
    IH: [[w.IHxx, 0, 0], [0, w.IHyy, 0], [0, 0, w.IHzz]],
    mR: w.mR, IRd: w.IRxx, IRp: w.IRyy, mF: w.mF, IFd: w.IFxx, IFp: w.IFyy,
    bP: b(P0[0], P0[1]), Lb: a.Lb, al0: a.al0, u0, bS: S, bF_S: esc3(d, n),
    bSp: b(O0[0], O0[1]),
    kAl: a.kAl, cAl: a.cAl, alLivre: a.alLivre, alMin: a.alMin, alMax: a.alMax,
    kBatAl: a.kBatAl, traseira: a.traseira, mono: a.mono,
    kF: a.kF, cF: a.cF, sLivre: a.sLivre, sMin: a.sMin, sMax: a.sMax, kBatF: a.kBatF,
    kp: a.kp, cp: a.cp,
    Ca: valor('pneu.rigidez_deriva', s), Ck, Cg: valor('pneu.rigidez_camber', s),
    sigma: valor('pneu.comprimento_relaxacao', s), mu: valor('pneu.mu_pico_seco', s), vEps: 1.0,
    cDir: valor('dir.amortecimento', s), Kv: a.mTot * Rt, vRef: v,
    FzT0: a.FzT0, FzD0: a.FzD0, mTot: a.mTot,
    cenario: { torque, t0, duracao }, phiQueda: 1.0,
    tFim: 3.0, dt: 0.001, amostra: 10,
    ...opcoes,
  };
}

/** E012: alternador calibrado (tensão em vazio e corrente de carga publicadas) e o consumo.
 *  A base usa a H4 da FI anterior; 'eletrica.farol_led' troca pela potência suposta do LED da UG2. */
export function entradaEletrica(s: Subst = {}, farol: 'eletrica.farol' | 'eletrica.farol_led' = 'eletrica.farol'): EntradaEletrica {
  const e = {
    Rph: valor('eletrica.resistencia_estator', s) / 2, Vd: valor('eletrica.queda_retificador', s),
    Vreg: valor('eletrica.tensao_regulada', s), base: valor('eletrica.consumo_base', s),
    farol: valor(farol, s), posicao: valor('eletrica.posicao', s),
    ventoinha: valor('eletrica.ventoinha', s), w_lenta: valor('motor.rot_marcha_lenta', s),
    consumoChave: valor('eletrica.consumo_chave', s), cargaBateria: valor('eletrica.bateria_carga', s), fracUtil: valor('eletrica.fracao_util_partida', s),
  };
  return calibrarEletrica(e, (4000 * Math.PI) / 30, valor('eletrica.tensao_vazio_4000', s), valor('eletrica.corrente_4000', s), 14.0);
}

/** E013: embreagem nova e no limite de serviço. */
export function entradaEmbreagem(s: Subst = {}): EntradaEmbreagem {
  return {
    molas: valor('embreagem.molas', s), discos: valor('embreagem.discos_friccao', s),
    k: valor('embreagem.rigidez_mola', s), x0: valor('embreagem.compressao_mola', s),
    mu: valor('embreagem.mu', s), ri: valor('embreagem.raio_interno', s), ro: valor('embreagem.raio_externo', s),
    tf: valor('embreagem.disco_friccao', s), tf_lim: valor('embreagem.disco_friccao_limite', s),
    ta: valor('embreagem.disco_aco', s), ta_lim: valor('embreagem.disco_aco_limite', s),
    Lmola: valor('embreagem.mola_livre', s), Lmola_lim: valor('embreagem.mola_livre_limite', s),
    T_motor: valor('motor.torque_max', s), primaria: valor('trans.primaria', s),
  };
}

/** E014: geometria do motor e parâmetros de literatura (nada de potência ou torque desta moto). */
export function entradaCiclo(s: Subst = {}): EntradaCiclo {
  const D = valor('motor.diametro', s), S = valor('motor.curso', s);
  return {
    S, Vd: (Math.PI / 4) * D * D * S, r: valor('motor.taxa_compressao', s),
    gama: valor('motor.gama_mistura', s), f: valor('motor.fator_ciclo_real', s),
    evMax: valor('motor.ev_max', s), vpEv: valor('motor.vp_ev_max', s), evCurv: valor('motor.ev_curvatura', s),
    fAtrito: valor('motor.fator_atrito', s), eAr: valor('motor.energia_ar', s), rho: valor('ar.densidade', s),
  };
}

/** E015: geometria da E010 (pivô, eixo, pinhão) no referencial do quadro, e a folga do manual. */
export function entradaCorrente(s: Subst = {}): EntradaCorrente {
  const a = entradaArfagem('arrancada', s);
  return {
    P: [a.G0[0] + a.bP[0], a.G0[1] + a.bP[1]], O: [a.G0[0] + a.bO[0], a.G0[1] + a.bO[1]],
    Lb: a.Lb, al0: a.al0, alMin: a.alMin, alMax: a.alMax, rC: a.rC, rP: a.rP, folga: valor('corrente.folga_manual', s),
    elos: valor('corrente.elos', s), passo: valor('corrente.passo', s), L20: valor('corrente.comprimento_20_elos', s), L20lim: valor('corrente.limite_20_elos', s),
  };
}

/** E016: a cadeia do freio traseiro com 1 N no pedal, e o que a E003 precisa para o limite de travamento. */
export function entradaPedal(s: Subst = {}) {
  const cg = cgTotal(s);
  const cadeia: EntradaCadeia = {
    forcaMao: 1.0, razaoManete: valor('freio.t.razao_pedal', s), dMestre: valor('freio.t.cilindro_mestre_diametro', s),
    dPistaoPinca: valor('freio.t.pistao_pinca_diametro', s), nPistoes: valor('freio.t.n_pistoes', s),
    eficiencia: valor('freio.eficiencia_hidraulica', s), muPastilha: valor('freio.pastilha_mu', s),
    raioEfetivo: valor('freio.t.raio_efetivo', s), raioRoda: valor('pneu.t.raio', s) * valor('pneu.fator_raio_dinamico', s), massa: cg.massa,
  };
  return { cadeia, g: valor('const.g', s), L: valor('moto.entre_eixos', s), x: cg.x, h: cg.h, mu: valor('pneu.mu_pico_seco', s) };
}

/** E017: calor em marcha lenta, capacidade térmica, trocas com o ar e os limiares publicados. */
export function entradaArrefecimento(s: Subst = {}): EntradaArrefecimento {
  return {
    potencia: valor('motor.potencia_combustivel_lenta', s), fracao: valor('arrefecimento.fracao_calor', s),
    volume: valor('arrefecimento.volume_liquido', s), massaMetal: valor('arrefecimento.massa_metal', s),
    uaMotor: valor('arrefecimento.ua_motor', s), uaRadiador: valor('arrefecimento.ua_radiador_parado', s),
    uaVentoinha: valor('arrefecimento.ua_ventoinha', s), tAbre: valor('arrefecimento.termostato_abre', s), tPleno: valor('arrefecimento.termostato_pleno', s),
    tLiga: valor('arrefecimento.ventoinha_liga', s), tDesliga: valor('arrefecimento.ventoinha_desliga', s),
    tAlerta: valor('arrefecimento.alerta', s), tAr: valor('ar.temperatura_quente', s),
  };
}

/** E017, P11.2: a E017 mais o radiador com o vento de marcha e o calor ao líquido em plena carga (moto BR). */
export function entradaVento(s: Subst = {}): EntradaVento {
  const ea = entradaAceleracao(s), t = ea.trem;
  return {
    ...entradaArrefecimento(s),
    k: valor('arrefecimento.calor_por_potencia_plena', s), fracaoVento: valor('arrefecimento.fracao_vento_nucleo', s),
    vVentoinha: valor('arrefecimento.velocidade_ar_ventoinha', s), expoente: valor('arrefecimento.expoente_aletas', s),
    area: valor('arrefecimento.radiador_largura', s) * valor('arrefecimento.radiador_altura', s),
    rhoAr: ea.rho, curva: ea.curva, omegaLimite: ea.omegaLimite, raio: t.raioRoda,
    reducao6: t.primaria * t.marchas[5] * t.final, eta: t.eficiencia,
    massa: ea.massa, g: ea.g, crr: ea.crr, cda: ea.cda,
  };
}

/** E018: calibração do manual (50 °C, 1400 rpm, o meio dos 1300 a 1500 do teste; não é a marcha lenta), viscosidades do 20W-50 e o cenário quente em marcha lenta. */
export function entradaOleo(s: Subst = {}): EntradaOleo {
  return {
    pCal: valor('oleo.pressao_50c', s), tCal: 323.15, wCal: (1400 * Math.PI) / 30,
    nu40: valor('oleo.viscosidade_40c', s), nu100: valor('oleo.viscosidade_100c', s),
    tQuente: valor('oleo.temperatura_quente', s), wLenta: valor('motor.rot_marcha_lenta', s), pAlerta: valor('oleo.pressao_alerta', s),
    tAlertaMin: valor('oleo.alerta_temp_min', s), tAlertaMax: valor('oleo.alerta_temp_max', s), wAlerta: valor('oleo.alerta_rotacao', s),
  };
}

/** E019: a moto testada (E005), com o CdA recalibrado na velocidade máxima, e o consumo específico de cruzeiro. */
export function entradaConsumo(s: Subst = {}): EntradaConsumo {
  const ea = entradaAceleracao(configTeste(s));
  return {
    massa: ea.massa, g: ea.g, crr: ea.crr, rho: ea.rho, cda: calibrarCdaConsumo(ea, valor('teste.velocidade_maxima', s)),
    eta: valor('trans.eficiencia', s), bsfc: valor('motor.bsfc_cruzeiro', s), rhoComb: valor('combustivel.densidade', s),
    v: valor('estrada.velocidade_cruzeiro', s), tanque: valor('moto.tanque', s),
  };
}
