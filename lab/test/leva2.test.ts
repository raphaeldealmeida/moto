// F7, leva 2 (E016 a E018, só verificação): conferências físicas.
import { describe, expect, it } from 'vitest';
import * as AR from '../src/modelos/arrefecimento';
import * as LU from '../src/modelos/lubrificacao';
import { cadeiaFreio, limitesFrenagem, pedalParaTravar } from '../src/modelos/freio';
import { entradaArrefecimento, entradaOleo, entradaPedal } from '../src/parametros';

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

  it('com mais calor, a ventoinha liga, o termostato segura a histerese e o alerta não acende', () => {
    const e = { ...entradaArrefecimento(), potencia: 6000 };
    const r = AR.simular(e, 7200, 1, 10);
    expect(r.tLiga).not.toBeNull();
    expect(r.alerta).toBe(false);
    expect(r.tMax).toBeLessThan(e.tLiga + 1);
    expect(r.fracaoLigada).toBeGreaterThan(0);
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
