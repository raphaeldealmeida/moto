// Lote 20 da F8 (grupo C da P12, injeção e freios): dois interruptores em L1 e cinco peças já cobertas por outra geometria.
import { describe, it, expect } from 'vitest';
import { geometriaLote20, COTAS_LOTE20 } from '../src/pecas/lote20';
import { catalogo, ficha } from '../src/catalogo';

describe('lote 20 (injeção e freios)', () => {
  const g = geometriaLote20();
  it('os 2 interruptores têm ficha L1 do lote, cotas com suposição e nenhuma pendência de 3D', () => {
    expect(g.map((x) => x.id).sort()).toEqual(['p34.9', 'p38.5']);
    for (const x of g) {
      const f = ficha(x.id)!;
      expect(f.modelo3d.nivel, x.id).toBe('L1');
      expect(COTAS_LOTE20[x.id], x.id).toMatch(/suposição/);
      expect(f.pendencias.some((p) => p.startsWith('3D:')), x.id).toBe(false);
    }
    expect(catalogo.filter((f) => f.modelo3d.origem?.includes('lote20')).map((f) => f.id).sort()).toEqual(['p34.9', 'p38.5']);
  });
  it('as peças cobertas dizem por qual geometria, e o interruptor dianteiro fica no lado direito (y negativo)', () => {
    for (const id of ['p34.12', 'p37.3', 'p38.3', 'p20.5', 'p20.8']) expect(ficha(id)!.pendencias.some((p) => p.startsWith('3D: coberta por ')), id).toBe(true);
    const f = g.find((x) => x.id === 'p34.9')!.formas[0];
    expect(f.tipo === 'caixa' && f.centro[1] < 0).toBe(true);
  });
});
