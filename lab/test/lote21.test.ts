// Lote 21 da F8 (grupo C da P12, direção e câmbio): 8 peças em L1 com suposição declarada e o semiguidão coberto.
import { describe, it, expect } from 'vitest';
import { geometriaLote21, COTAS_LOTE21 } from '../src/pecas/lote21';
import { catalogo, ficha } from '../src/catalogo';
import { refTrem } from '../src/pecas/trem-forca';

describe('lote 21 (direção e câmbio)', () => {
  const g = geometriaLote21();
  it('cada peça tem ficha L1 do lote, cotas com suposição e nenhuma pendência de 3D', () => {
    expect(g).toHaveLength(8);
    for (const x of g) {
      const f = ficha(x.id)!;
      expect(f.modelo3d.nivel, x.id).toBe('L1');
      expect(COTAS_LOTE21[x.id], x.id).toMatch(/suposição/);
      expect(f.pendencias.some((p) => p.startsWith('3D:')), x.id).toBe(false);
    }
    expect(catalogo.filter((f) => f.modelo3d.origem?.includes('lote21')).map((f) => f.id).sort()).toEqual(g.map((x) => x.id).sort());
    expect(ficha('p39.7')!.pendencias.some((p) => p.startsWith('3D: coberta por direcao.guidao'))).toBe(true);
  });
  it('o pedal e o eixo do câmbio e o protetor ficam no lado da corrente; o cabo termina do lado oposto', () => {
    const lc = refTrem().ladoCorrente;
    const f = (id: string, i = 0) => g.find((x) => x.id === id)!.formas[i];
    const eixo = f('p10.10'); const guarda = f('p49.1'); const cabo = f('p48.2');
    expect(eixo.tipo === 'cilindro' && Math.sign(eixo.centro[1])).toBe(lc);
    expect(guarda.tipo === 'caixa' && Math.sign(guarda.centro[1])).toBe(lc);
    expect(cabo.tipo === 'tubo' && Math.sign(cabo.pontos[cabo.pontos.length - 1][1])).toBe(-lc);
  });
  it('o garfo da saída tem 2 placas (quantidade da prancha) e as peças não vão abaixo do solo', () => {
    expect(g.find((x) => x.id === 'p09.8')!.formas).toHaveLength(2);
    for (const x of g) for (const f of x.formas) {
      const zs = f.tipo === 'tubo' ? f.pontos.map((p) => p[2]) : f.tipo === 'caixa' || f.tipo === 'cilindro' ? [f.centro[2]] : [];
      for (const z of zs) expect(z, x.id).toBeGreaterThan(0);
    }
  });
});
