// Lote 19 da F8 (grupo C da P12): elétrica periférica e pedaleiras/cavaletes em L1, tudo com suposição declarada.
import { describe, it, expect } from 'vitest';
import { geometriaLote19, COTAS_LOTE19 } from '../src/pecas/lote19';
import { catalogo, ficha } from '../src/catalogo';

describe('lote 19 (elétrica periférica, pedaleiras e cavaletes, L1)', () => {
  const g = geometriaLote19();
  it('cada peça tem ficha L1 do lote, cotas dizendo que são suposição e nenhuma pendência de 3D', () => {
    expect(g).toHaveLength(19);
    for (const x of g) {
      const f = ficha(x.id)!;
      expect(f.modelo3d.nivel, x.id).toBe('L1');
      expect(COTAS_LOTE19[x.id], x.id).toMatch(/suposição/);
      expect(f.pendencias.some((p) => p.startsWith('3D:')), x.id).toBe(false);
    }
    expect(catalogo.filter((f) => f.modelo3d.origem?.includes('lote19')).map((f) => f.id).sort()).toEqual(g.map((x) => x.id).sort());
  });
  it('lados espelhados: esquerda em y positivo, direita em y negativo', () => {
    const yc = (id: string) => { const f = g.find((x) => x.id === id)!.formas[0]; return f.tipo === 'caixa' || f.tipo === 'cilindro' ? f.centro[1] : 0; };
    for (const [e, d] of [['p53.1', 'p53.2'], ['p53.4', 'p53.3'], ['p39.19', 'p39.20']]) { expect(yc(e)).toBeGreaterThan(0); expect(yc(d)).toBeLessThan(0); expect(yc(e)).toBeCloseTo(-yc(d), 9); }
  });
  it('as peças não ficam abaixo do solo', () => {
    for (const x of g) for (const f of x.formas) {
      const zs = f.tipo === 'tubo' ? f.pontos.map((p) => p[2]) : f.tipo === 'caixa' || f.tipo === 'cilindro' ? [f.centro[2]] : [];
      for (const z of zs) expect(z, x.id).toBeGreaterThanOrEqual(0);
    }
  });
});
