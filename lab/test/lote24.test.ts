// Lote 24 da F8 (grupo D da P12): roda livre da partida e tampa do tanque em L1; o sensor de nível é coberto pela boia.
import { describe, it, expect } from 'vitest';
import { geometriaLote24, COTAS_LOTE24 } from '../src/pecas/lote24';
import { geometriaInjecao } from '../src/pecas/injecao';
import { catalogo, ficha } from '../src/catalogo';

describe('lote 24 (roda livre da partida, tampa do tanque)', () => {
  const g = geometriaLote24();
  it('cada peça tem ficha L1 do lote, cotas com suposição e nenhuma pendência de 3D', () => {
    expect(g).toHaveLength(2);
    for (const x of g) {
      const f = ficha(x.id)!;
      expect(f.modelo3d.nivel, x.id).toBe('L1');
      expect(COTAS_LOTE24[x.id], x.id).toMatch(/suposição/);
      expect(f.pendencias.some((p) => p.startsWith('3D:')), x.id).toBe(false);
    }
    expect(catalogo.filter((f) => f.modelo3d.origem?.includes('lote24')).map((f) => f.id).sort()).toEqual(g.map((x) => x.id).sort());
  });
  it('a roda livre fica no lado esquerdo; a tampa fica acima do tanque', () => {
    const r = g.find((x) => x.id === 'p23.9')!.formas[0];
    expect(r.tipo === 'cilindro' && r.centro[1] > 0).toBe(true);
    const t = g.find((x) => x.id === 'p42.2')!.formas[0];
    const tq = geometriaInjecao().length > 0;
    expect(tq && t.tipo === 'cilindro' && t.centro[2] > 0.5).toBe(true);
  });
  it('o sensor de nível aponta para a boia existente', () => {
    expect(ficha('p42.6')!.pendencias.some((p) => p.startsWith('3D: coberta por injecao.boia'))).toBe(true);
    expect(geometriaInjecao().some((x) => x.id === 'injecao.boia')).toBe(true);
  });
});
