import { describe, expect, it } from 'vitest';
import { experimentos, fatos, problemasDoExperimento, problemasGerais, problemasDoParametro, type Fato } from '../src/fatos';
import { MODELOS } from '../src/modelos/carga';

describe('contrato da base de fatos', () => {
  it('todo fato tem id único e unidade SI', () => {
    expect(problemasGerais()).toEqual([]);
  });

  it('todo experimento ativo tem fatos completos e modelos implementados', () => {
    const ativos = experimentos.filter((x) => x.estado === 'ativo');
    expect(ativos.length).toBeGreaterThan(0);
    expect(ativos.flatMap((x) => problemasDoExperimento(x, MODELOS))).toEqual([]);
  });

  it('todo experimento aponta para um caderno', () => {
    for (const x of experimentos) expect(x.caderno).toMatch(/^experimentos\/E\d{3}-.+\.md$/);
  });
});

// Os validadores também precisam pegar erro; senão o teste acima passa por vacuidade.
describe('o validador recusa fatos ruins', () => {
  const bom: Fato = fatos.find((f) => f.id === 'moto.entre_eixos')!;
  const com = (m: Partial<Fato>): Fato => ({ ...bom, ...m });

  it('unidade fora do SI', () => {
    expect(problemasGerais([com({ unidade: 'mm' })])).toHaveLength(1);
  });
  it('faixa que não contém o valor', () => {
    expect(problemasDoParametro(com({ faixa: [2, 3] })).join()).toMatch(/faixa/);
  });
  it('fato oficial sem documento', () => {
    expect(problemasDoParametro(com({ fonte: { documento: null, local: 'x' } })).join()).toMatch(/documento/);
  });
  it('dado usado para calibrar e validar', () => {
    const x = { ...experimentos[0], calibra: ['moto.entre_eixos'], valida: ['moto.entre_eixos'] };
    expect(problemasDoExperimento(x, MODELOS).join()).toMatch(/calibrar e validar/);
  });
});
