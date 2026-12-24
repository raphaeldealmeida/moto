// F7, leva 2 (E016 a E018, só verificação): conferências físicas.
import { describe, expect, it } from 'vitest';
import * as AR from '../src/modelos/arrefecimento';
import * as LU from '../src/modelos/lubrificacao';
import { cadeiaFreio, limitesFrenagem, pedalParaTravar } from '../src/modelos/freio';
import { entradaArrefecimento, entradaOleo, entradaPedal, entradaVento } from '../src/parametros';

describe('E016 freio traseiro', () => {
  it('a desaceleração de travamento é a da E003 (só traseiro) e a força no pé é linear no ganho da cadeia', () => {
    const e = entradaPedal();
    const r = pedalParaTravar(cadeiaFreio(e.cadeia), e.g, e.L, e.x, e.h, e.mu);
    expect(r.dTraseiro).toBeCloseTo(limitesFrenagem({ g: e.g, L: e.L, x: e.x, h: e.h, mu: e.mu }).dTraseiro, 12);
    const r2 = pedalParaTravar(cadeiaFreio({ ...e.cadeia, razaoManete: 2 * e.cadeia.razaoManete }), e.g, e.L, e.x, e.h, e.mu);
    expect(r2.forcaPe / r.forcaPe).toBeCloseTo(0.5, 12);
  });

  it('na base, a força no pedal fica na faixa que um pé aplica (100 a 400 N)', () => {
    const e = entradaPedal();
    const r = pedalParaTravar(cadeiaFreio(e.cadeia), e.g, e.L, e.x, e.h, e.mu);
    expect(r.forcaPe).toBeGreaterThan(100);
    expect(r.forcaPe).toBeLessThan(400);
  });
});

describe('E017 arrefecimento', () => {
  it('a simulação chega ao equilíbrio calculado sem a ventoinha (quando ela não liga)', () => {
    const e = entradaArrefecimento();
    const r = AR.simular(e, 20000, 1, 600);
    expect(r.tLiga).toBeNull();
    expect(r.serie.T[r.serie.T.length - 1]).toBeCloseTo(r.tEquilibrioSem, 1);
  });

  it('o termostato abre entre as duas temperaturas do manual: 0 a 88 °C, metade a 92 °C, todo a 96 °C (P43)', () => {
    const e = entradaArrefecimento();
    [[80, 0], [88, 0], [92, 0.5], [96, 1], [98, 1]].forEach(([T, a]) => expect(AR.abertura(e, T + 273.15)).toBeCloseTo(a, 9));
  });

  it('com mais calor, a ventoinha liga, o termostato segura a histerese e o alerta não acende', () => {
    const e = { ...entradaArrefecimento(), potencia: 6000 };
    const r = AR.simular(e, 7200, 1, 10);
    expect(r.tLiga).not.toBeNull();
    expect(r.alerta).toBe(false);
    expect(r.tMax).toBeLessThan(e.tLiga + 1);
    expect(r.fracaoLigada).toBeGreaterThan(0);
  });
});

describe('E017 · P11.2: o vento contra a plena carga, sem a ventoinha', () => {
  const e = entradaVento();

  it('parada, a moto volta ao radiador sem vento da E017; com o ar da ventoinha no núcleo, à troca da ventoinha', () => {
    expect(AR.radiadorVento(e, 0)).toBe(e.uaRadiador);
    expect(AR.radiadorVento(e, e.vVentoinha / e.fracaoVento)).toBeCloseTo(e.uaVentoinha, 9);
  });

  it('a troca cresce com a velocidade, mas mais devagar que a vazão de ar (efetividade cai)', () => {
    const a = AR.radiadorVento(e, 20), b = AR.radiadorVento(e, 40);
    expect(b).toBeGreaterThan(a);
    expect(b / a).toBeLessThan(2);
  });

  it('as faixas que seguram batem com o equilíbrio: dentro, abaixo de 98 °C; fora, acima', () => {
    const r = AR.vento(e, 12);
    for (const k of AR.CASOS_VENTO) {
      for (const [a, b] of r.faixas[k]) expect(AR.equilibrioVento(e, 0.5 * (a + b), k)).toBeLessThan(e.tLiga);
    }
    // Base (P27): em 6ª o vento segura em qualquer velocidade; na potência máxima, devagar demais não segura, e o calor é constante.
    expect(r.aPartirDe.sexta).toBe(0);
    expect(r.aPartirDe.maxima! * 3.6).toBeGreaterThan(10);
    expect(AR.equilibrioVento(e, 10 / 3.6, 'maxima')).toBeGreaterThan(e.tLiga);
    expect(new Set(r.curva.calor_maxima).size).toBe(1);
  });

  it('a velocidade máxima em plano fica perto dos 125 km/h do teste (o CdA foi calibrado nele)', () => {
    expect(AR.vMaxPlana(e) * 3.6).toBeGreaterThan(115);
    expect(AR.vMaxPlana(e) * 3.6).toBeLessThan(135);
  });
});

describe('E018 lubrificação', () => {
  it('a viscosidade de Walther passa pelos dois pontos de catálogo e a calibração devolve a pressão do manual', () => {
    const e = entradaOleo();
    expect(LU.viscosidadeCinematica(e, 313.15) / e.nu40).toBeCloseTo(1, 10);
    expect(LU.viscosidadeCinematica(e, 373.15) / e.nu100).toBeCloseTo(1, 10);
    expect(LU.pressao(e, e.tCal, e.wCal)).toBeCloseTo(e.pCal, 6);
  });

  it('a 110 °C a pressão cai para menos de um terço da fria (expectativa escrita antes)', () => {
    expect(LU.resumo(entradaOleo()).razao).toBeLessThan(1 / 3);
  });

  it('P07: no quente em marcha lenta o interruptor indica pressão baixa, mas o painel não pisca (fora da janela)', () => {
    const e = entradaOleo();
    const r = LU.resumo(e);
    expect(r.interruptorBaixo).toBe(true);
    expect(r.alerta).toBe(false);
    expect(LU.naJanela(e, e.tQuente, e.wLenta)).toBe(false);
    // Dentro da janela o alerta depende só da pressão: com um óleo que dá pouca pressão, pisca.
    const fraco = { ...e, pCal: 25000 };
    expect(LU.alerta(fraco, e.tAlertaMax, e.wAlerta * 1.01)).toBe(true);
    expect(LU.alerta(e, e.tAlertaMax, e.wAlerta * 1.01)).toBe(false);
  });

  it('P07: a regra escrita antes passa por pouco (faixa RSS toda acima de 0,9 bar a 60 °C e 3500 rpm)', async () => {
    const { tornadoExtra } = await import('../src/sensibilidade');
    const t = tornadoExtra('E018')!;
    expect(t.validacao).toMatchObject({ acima: true, dentro: true, valor: 90 });
    expect(t.faixaRss[0]).toBeGreaterThan(90);
    expect(t.faixaRss[0]).toBeLessThan(92);
  });
});
