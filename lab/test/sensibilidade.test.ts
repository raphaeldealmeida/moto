// Sensibilidade um fator por vez e a regra de validação (docs/margens.md).
import { describe, expect, it } from 'vitest';
import { experimentos, fato } from '../src/fatos';
import { SAIDAS, fatosVariaveis, tornado } from '../src/sensibilidade';

describe('sensibilidade', () => {
  it('todo experimento ativo tem uma saída principal', () => {
    for (const x of experimentos) if (x.estado === 'ativo') expect(SAIDAS[x.id], x.id).toBeDefined();
  });

  it('não varia constantes, dados de teste nem o que é recalibrado', () => {
    for (const id of Object.keys(SAIDAS)) {
      const fs = fatosVariaveis(id);
      for (const f of fs) {
        expect(f.startsWith('const.') || f.startsWith('teste.')).toBe(false);
        expect(fato(f).faixa[1]).toBeGreaterThan(fato(f).faixa[0]);
      }
    }
    expect(fatosVariaveis('E005')).not.toContain('aero.cda');
    expect(fatosVariaveis('E009')).not.toContain('dir.esterco_max');
  });

  for (const id of ['E001', 'E002', 'E003', 'E004', 'E008', 'E009']) {
    it(`${id}: a base é o modelo com os fatos da base, e a faixa RSS fica dentro do pior caso`, () => {
      const t = tornado(id);
      expect(t.base).toBeCloseTo(SAIDAS[id].f({}), 12);
      expect(t.barras).toHaveLength(fatosVariaveis(id).length);
      expect(t.faixaRss[0]).toBeLessThanOrEqual(t.base);
      expect(t.faixaRss[1]).toBeGreaterThanOrEqual(t.base);
      expect(t.faixaSoma[0]).toBeLessThanOrEqual(t.faixaRss[0] + 1e-12);
      expect(t.faixaSoma[1]).toBeGreaterThanOrEqual(t.faixaRss[1] - 1e-12);
      // ordenadas pelo efeito
      const ef = t.barras.map((b) => Math.max(Math.abs(b.vBaixo - t.base), Math.abs(b.vAlto - t.base)));
      for (let i = 1; i < ef.length; i++) expect(ef[i]).toBeLessThanOrEqual(ef[i - 1] + 1e-12);
    });
  }

  it('E001: piloto mais pesado põe mais carga na frente freando', () => {
    const b = tornado('E001').barras.find((x) => x.id === 'piloto.massa')!;
    expect(b.vAlto).toBeGreaterThan(b.vBaixo);
  });

  it('E003: o teste de 80 a 0 publicado cai dentro da faixa do modelo (validação passa)', () => {
    expect(tornado('E003').validacao!.dentro).toBe(true);
  });

  it('E005: o 0 a 100 publicado fica fora da faixa do modelo, mas por pouco (registro da validação)', () => {
    const t = tornado('E005');
    const v = t.validacao!;
    expect(v.dentro).toBe(false);
    expect(v.sobrepoe).toBe(true);
    expect(t.faixaRss[0] - v.valor).toBeLessThan(0.3);
  }, 60000);
});
