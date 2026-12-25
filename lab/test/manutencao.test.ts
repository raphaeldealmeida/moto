import { describe, it, expect } from 'vitest';
import { problemasDaManutencao, manutencoes, type Manutencao } from '../src/manutencao';

describe('manutenção (N1)', () => {
  // F7 (plano): leva M1 (7 sistemas com física) e leva M2 (6 só de manutenção), mais freio dianteiro e direção.
  const LEVAS = {
    M1: { elétrica: 'eletrica', embreagem: 'trem_forca', 'corrente e transmissão final': 'trem_forca', 'freio traseiro': 'freio_traseiro',
      arrefecimento: 'arrefecimento', lubrificação: 'lubrificacao', 'alimentação/injeção': 'injecao' },
    M2: { ignição: 'ignicao', partida: 'partida', escape: 'escapamento', 'iluminação e painel': 'painel_luzes',
      'quadro e carenagem': 'tanque_luzes', 'pneus e rodas': 'rodas_guidao' },
    'já na F5': { 'freio dianteiro': 'freio_dianteiro', direção: 'suspensao' },
  };
  it('tem uma página para cada sistema das duas levas, com intervalos, procedimentos e sintomas', () => {
    for (const [leva, sistemas] of Object.entries(LEVAS)) for (const [nome, arq] of Object.entries(sistemas)) {
      const m = manutencoes[arq];
      expect(m, `${leva}: ${nome}`).toBeDefined();
      for (const k of ['valores', 'quando', 'como', 'sintomas'] as const) expect(m[k].length, `${arq}: ${k}`).toBeGreaterThan(0);
    }
  });
  it('cumpre o contrato', () => {
    expect(problemasDaManutencao()).toEqual([]);
  });
  it('acusa número sem fonte e unidade fora do SI', () => {
    const ruim: Manutencao = { sistema: 'sis.transmissao', nome: 'x', paraQue: 'x', pecas: [], quando: [], como: [], sintomas: [], fisica: [],
      valores: [{ nome: 'folga', texto: '2 mm', valor: 2, unidade: 'mm' }] };
    const p = problemasDaManutencao({ ruim });
    expect(p.some((x) => x.includes('SI'))).toBe(true);
    expect(p.some((x) => x.includes('fonte'))).toBe(true);
  });
});
