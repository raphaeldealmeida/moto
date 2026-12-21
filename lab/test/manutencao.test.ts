import { describe, it, expect } from 'vitest';
import { problemasDaManutencao, manutencoes, type Manutencao } from '../src/manutencao';

describe('manutenção (N1)', () => {
  it('cumpre o contrato', () => {
    expect(Object.keys(manutencoes)).toContain('trem_forca');
    expect(Object.keys(manutencoes)).toContain('suspensao');
    expect(Object.keys(manutencoes)).toContain('eletrica');
    expect(Object.keys(manutencoes)).toContain('arrefecimento');
    expect(Object.keys(manutencoes)).toContain('motor');
    expect(Object.keys(manutencoes)).toContain('lubrificacao');
    expect(Object.keys(manutencoes)).toContain('injecao');
    expect(Object.keys(manutencoes)).toContain('freio_traseiro');
    expect(Object.keys(manutencoes)).toContain('freio_dianteiro');
    expect(Object.keys(manutencoes)).toContain('cambio_escape');
    expect(Object.keys(manutencoes)).toContain('rodas_guidao');
    expect(Object.keys(manutencoes)).toContain('tanque_luzes');
    expect(Object.keys(manutencoes)).toContain('cavaletes_banco');
    expect(problemasDaManutencao()).toEqual([]);
  });
  it('acusa número sem fonte e unidade fora do SI', () => {
    const ruim: Manutencao = { sistema: 'sis.transmissao', nome: 'x', pecas: [], quando: [], como: [], sintomas: [], fisica: [],
      valores: [{ nome: 'folga', texto: '2 mm', valor: 2, unidade: 'mm' }] };
    const p = problemasDaManutencao({ ruim });
    expect(p.some((x) => x.includes('SI'))).toBe(true);
    expect(p.some((x) => x.includes('fonte'))).toBe(true);
  });
});
