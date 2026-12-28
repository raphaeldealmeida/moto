// Lote 22 da F8 (grupo C da P12, resto do motor e pivô da balança): 10 peças em L1 com suposição declarada.
import { describe, it, expect } from 'vitest';
import { geometriaLote22, COTAS_LOTE22 } from '../src/pecas/lote22';
import { catalogo, ficha } from '../src/catalogo';
import { refTrem } from '../src/pecas/trem-forca';

describe('lote 22 (escape, SAI, balanceador, neutro, trinco, pivô)', () => {
  const g = geometriaLote22();
  const geo = (id: string) => g.find((x) => x.id === id)!;
  it('cada peça tem ficha L1 do lote, cotas com suposição e nenhuma pendência de 3D', () => {
    expect(g).toHaveLength(10);
    for (const x of g) {
      const f = ficha(x.id)!;
      expect(f.modelo3d.nivel, x.id).toBe('L1');
      expect(COTAS_LOTE22[x.id], x.id).toMatch(/suposição|suposto/);
      expect(f.pendencias.some((p) => p.startsWith('3D:')), x.id).toBe(false);
    }
    expect(catalogo.filter((f) => f.modelo3d.origem?.includes('lote22')).map((f) => f.id).sort()).toEqual(g.map((x) => x.id).sort());
  });
  it('quantidades: 2 rolamentos de agulhas; silencioso baixo, sob o motor, com a ponteira à direita, e acima do solo', () => {
    expect(geo('p28.5').formas).toHaveLength(2);
    const t = geo('p22.2').formas[0];
    if (t.tipo === 'tubo') for (const p of t.pontos) expect(p[2]).toBeGreaterThan(0.1);
    const [caixa, , ponteira] = geo('p22.1').formas;   // prancha 20 da UG2: caixa sob o motor, à frente da roda traseira (P69)
    expect(caixa.tipo === 'prisma' && Math.min(...caixa.contorno.map((c) => c[0])) + caixa.centro[0] > 0.31 && Math.min(...caixa.contorno.map((c) => c[1])) + caixa.centro[2] > 0.19).toBe(true);
    expect(ponteira.tipo === 'tubo' && ponteira.pontos.every((p) => p[1] < 0)).toBe(true);
  });
  it('o eixo do pivô fica no pivô da balança do modelo', () => {
    const e = geo('p28.17').formas[0];
    const P = refTrem().pivo;
    expect(e.tipo === 'cilindro' && Math.hypot(e.centro[0] - P[0], e.centro[2] - P[2])).toBeLessThan(1e-9);
  });
});
