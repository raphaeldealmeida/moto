// Python × TypeScript nas E002 a E008 e na montagem dos parâmetros (margens em docs/margens.md).
import { describe, expect, it } from 'vitest';
import e002 from '../../dados/casos/e002-freio.json';
import e003 from '../../dados/casos/e003-frenagem.json';
import e004 from '../../dados/casos/e004-trem.json';
import e005 from '../../dados/casos/e005-aceleracao.json';
import e006 from '../../dados/casos/e006-roda.json';
import e007 from '../../dados/casos/e007-abs.json';
import e008 from '../../dados/casos/e008-whipple.json';
import e009 from '../../dados/casos/e009-direcao.json';
import e010 from '../../dados/casos/e010-arfagem.json';
import e011 from '../../dados/casos/e011-moto3d.json';
import e012 from '../../dados/casos/e012-eletrica.json';
import e013 from '../../dados/casos/e013-embreagem.json';
import e014 from '../../dados/casos/e014-motor.json';
import e015 from '../../dados/casos/e015-corrente.json';
import e016 from '../../dados/casos/e016-freio-traseiro.json';
import e017 from '../../dados/casos/e017-arrefecimento.json';
import e018 from '../../dados/casos/e018-lubrificacao.json';
import e019 from '../../dados/casos/e019-consumo.json';
import parametrosCasos from '../../dados/casos/parametros.json';
import { cadeiaFreio, desaceleracaoEquivalente, distanciaParada, limitesFrenagem } from '../src/modelos/freio';
import { aceleracaoPistao, bielaManivela, cadeiaTorque, inerciaPistao, interpolar } from '../src/modelos/trem';
import { arrancada, calibrarCda, velocidadeMaxima } from '../src/modelos/aceleracao';
import { eDaRazao, frenagemRoda, mu } from '../src/modelos/roda';
import { autovalores, faixaEstavel, matrizes, simular } from '../src/modelos/whipple';
import { esterco, estercoMaximo, mergulho, offset, raioDeGiro } from '../src/modelos/direcao';
import { antiAgachamento, simular as simularArfagem } from '../src/modelos/arfagem';
import * as M3 from '../src/modelos/moto3d';
import * as EL from '../src/modelos/eletrica';
import * as EM from '../src/modelos/embreagem';
import * as CI from '../src/modelos/ciclo';
import * as CO from '../src/modelos/corrente';
import * as AR from '../src/modelos/arrefecimento';
import * as LU from '../src/modelos/lubrificacao';
import * as CS from '../src/modelos/consumo';
import { cadeiaFreio as cadeiaF, pedalParaTravar } from '../src/modelos/freio';
import { curva as curvaMono } from '../src/modelos/monoshock';
import * as P from '../src/parametros';
import { PY_TS_ABS, PY_TS_REL, perto } from '../src/margens';

type Caso = { tipo?: string; nome: string; entrada: any; saida: any };
const lista = (j: unknown) => (j as { casos: Caso[] }).casos;
const num = (x: unknown) => (x === 'inf' ? Infinity : x === '-inf' ? -Infinity : x);

/** Compara recursivamente números, listas e objetos; textos e booleanos têm de ser iguais. */
function confere(ts: unknown, py: unknown, caminho: string, rel = PY_TS_REL) {
  py = num(py);
  if (typeof py === 'number') {
    expect(typeof ts, caminho).toBe('number');
    if (!Number.isFinite(py)) { expect(ts, caminho).toBe(py); return; }
    expect(perto(ts as number, py, rel, PY_TS_ABS), `${caminho}: TS ${ts} × Py ${py}`).toBe(true);
  } else if (Array.isArray(py)) {
    expect(Array.isArray(ts), caminho).toBe(true);
    expect((ts as unknown[]).length, caminho).toBe(py.length);
    py.forEach((v, i) => confere((ts as unknown[])[i], v, `${caminho}[${i}]`, rel));
  } else if (py && typeof py === 'object') {
    for (const [k, v] of Object.entries(py)) confere((ts as Record<string, unknown>)[k], v, `${caminho}.${k}`, rel);
  } else {
    expect(ts, caminho).toBe(py);
  }
}

const porTipo: Record<string, (c: Caso) => unknown> = {
  limites: (c) => limitesFrenagem(c.entrada),
  distancia: (c) => distanciaParada(c.entrada.v0, c.entrada.d, c.entrada.tSubida),
  equivalente: (c) => ({ d: desaceleracaoEquivalente(c.entrada.v0, c.entrada.distancia, c.entrada.tSubida) }),
  biela: (c) => bielaManivela({ curso: c.entrada.curso, biela: c.entrada.biela }, c.entrada.theta, c.entrada.forcaPistao),
  cadeia: (c) => cadeiaTorque(c.entrada.trem, c.entrada.marcha, c.entrada.torqueMotor, c.entrada.omegaMotor),
  interpolar: (c) => ({ y: interpolar(c.entrada.pontos, c.entrada.x) }),
  inercia: (c) => inerciaPistao(c.entrada.e),
  acelPistao: (c) => ({ a: aceleracaoPistao(c.entrada.curso, c.entrada.biela, c.entrada.theta, c.entrada.omega) }),
  calibrar: (c) => ({ cda: calibrarCda(c.entrada.e, c.entrada.vAlvo) }),
  vmax: (c) => velocidadeMaxima(c.entrada.e),
  arrancada: (c) => { const r = arrancada(c.entrada.e); return { ...r, nTrocas: r.trocas.length }; },
  mu: (c) => ({ mu: mu(c.entrada.mf, c.entrada.kappa) }),
  eDaRazao: (c) => ({ E: eDaRazao(c.entrada.B, c.entrada.C, c.entrada.razao) }),
  frenagem: (c) => frenagemRoda(c.entrada.e),
  matrizes: (c) => matrizes(c.entrada.p),
  autovalores: (c) => { const a = autovalores(c.entrada.p, c.entrada.v); return { re: a.map((r) => r[0]), im: a.map((r) => r[1]) }; },
  faixa: (c) => faixaEstavel(c.entrada.p, c.entrada.vMax) ?? { nula: true },
  offset: (c) => ({ d: offset(c.entrada.g) }),
  esterco: (c) => esterco(c.entrada.g, c.entrada.delta),
  estercoMax: (c) => ({ delta: estercoMaximo(c.entrada.L, c.entrada.caster, c.entrada.raioGiro) }),
  raioGiro: (c) => ({ R: raioDeGiro(c.entrada.L, c.entrada.caster, c.entrada.delta) }),
  mergulho: (c) => mergulho(c.entrada.g, c.entrada.L, c.entrada.c),
  compressao: (c) => ({ c: P.entradaMergulho(c.entrada.a).c }),
  arfagem: (c) => {
    const r = simularArfagem(c.entrada.e), s = r.serie, cada4 = (v: number[]) => v.filter((_, i) => i % 4 === 0);
    return { resumo: r.resumo, theta: cada4(s.theta), compT: cada4(s.compT), compD: cada4(s.compD), FzT: cada4(s.FzT), FzD: cada4(s.FzD) };
  },
  antiAgachamento: (c) => antiAgachamento(c.entrada.e),
  estado3d: (c) => M3.estadoInicial(c.entrada.e, c.entrada.v),
  eletrica: (c) => ({ resumo: EL.resumo(c.entrada.e), curva: EL.curva(c.entrada.e, 20), parada: EL.bateriaParada(c.entrada.e) }),
  embreagem: (c) => EM.resumo(c.entrada.e),
  ciclo: (c) => ({ resumo: CI.resumo(c.entrada.e), curva: CI.curva(c.entrada.e, 2000, 12000, 50) }),
  corrente: (c) => ({ resumo: CO.resumo(c.entrada.e), curva: CO.aoLongo(c.entrada.e, 20), esticador: CO.recuoEsticador(c.entrada.e) }),
  pedal: (c) => { const e = c.entrada.e; return pedalParaTravar(cadeiaF(e.cadeia), e.g, e.L, e.x, e.h, e.mu); },
  arrefecimento: (c) => AR.simular(c.entrada.e, 2400, 1, 60),
  vento: (c) => AR.vento(c.entrada.e, 12),
  oleo: (c) => ({ resumo: LU.resumo(c.entrada.e), curva: LU.curva(c.entrada.e, 10) }),
  consumo: (c) => ({ resumo: CS.resumo(c.entrada.e), curva: CS.curva(c.entrada.e, 10) }),
  derivadas3d: (c) => M3.derivadas(c.entrada.e, c.entrada.t, c.entrada.y),
  simular3d: (c) => { const r = M3.simular(c.entrada.e); return { serie: r.serie, resumo: r.resumo }; },
  modos3d: (c) => M3.modos(c.entrada.e, c.entrada.v),
  laterais3d: (c) => M3.autovaloresLaterais(c.entrada.e, c.entrada.v),
  monoshock: (c) => curvaMono(c.entrada.m, c.entrada.Lb, c.entrada.al0, c.entrada.alMin, c.entrada.alMax, 10),
  simular: (c) => {
    const e = c.entrada;
    const a = simular(e.p, e.v, e.T, e.t0, e.t1, e.tFim, e.dt).filter((_, i) => i % 20 === 0);
    return { phi: a.map((s) => s.phi), delta: a.map((s) => s.delta) };
  },
};

function bateria(titulo: string, json: unknown, f: (c: Caso) => unknown, rel = PY_TS_REL) {
  describe(titulo, () => {
    for (const c of lista(json)) it(c.nome, () => confere(f(c), c.saida, c.nome, rel));
  });
}

bateria('E002 freio', e002, (c) => cadeiaFreio(c.entrada));
bateria('E003 frenagem', e003, (c) => porTipo[c.tipo!](c));
bateria('E004 trem', e004, (c) => porTipo[c.tipo!](c));
bateria('E005 aceleração', e005, (c) => porTipo[c.tipo!](c));
bateria('E006 roda', e006, (c) => porTipo[c.tipo!](c));
bateria('E007 ABS', e007, (c) => porTipo[c.tipo!](c));
bateria('E008 Whipple', e008, (c) => porTipo[c.tipo!](c));
bateria('E009 direção', e009, (c) => porTipo[c.tipo!](c));
bateria('E010 arfagem', e010, (c) => porTipo[c.tipo!](c));
bateria('E011 moto 3D', e011, (c) => porTipo[c.tipo!](c));
bateria('E012 elétrica', e012, (c) => porTipo[c.tipo!](c));
bateria('E013 embreagem', e013, (c) => porTipo[c.tipo!](c));
bateria('E014 motor', e014, (c) => porTipo[c.tipo!](c));
bateria('E015 corrente', e015, (c) => porTipo[c.tipo!](c));
bateria('E016 freio traseiro', e016, (c) => porTipo[c.tipo!](c));
bateria('E017 arrefecimento', e017, (c) => porTipo[c.tipo!](c));
bateria('E018 lubrificação', e018, (c) => porTipo[c.tipo!](c));
bateria('E019 consumo', e019, (c) => porTipo[c.tipo!](c));

describe('parâmetros montados dos fatos', () => {
  const montar: Record<string, () => unknown> = {
    cadeia: () => P.entradaCadeia(100),
    aceleracao: () => P.entradaAceleracao(),
    roda: () => P.entradaRoda(250, 80 / 3.6),
    whipple: () => P.whippleNs200(),
    direcao: () => P.geoDirecao(),
    mergulho: () => P.entradaMergulho(9.81),
    arfagem: () => P.entradaArfagem('freada'),
    moto3d: () => P.entradaMoto3d(),
    eletrica: () => P.entradaEletrica(),
    eletricaLed: () => P.entradaEletrica({}, 'eletrica.farol_led'),
    embreagem: () => P.entradaEmbreagem(),
    ciclo: () => P.entradaCiclo(),
    corrente: () => P.entradaCorrente(),
    pedal: () => P.entradaPedal(),
    arrefecimento: () => P.entradaArrefecimento(),
    vento: () => P.entradaVento(),
    oleo: () => P.entradaOleo(),
    consumo: () => P.entradaConsumo(),
    inercia: () => P.entradaInercia(),
  };
  for (const c of lista(parametrosCasos)) it(c.nome, () => confere(montar[c.tipo!](), c.saida, c.nome));
});
