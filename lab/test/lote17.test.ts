// Lote 17 da F8 (grupo B da P12): rolamentos e velas em L1, e peças já cobertas por outra geometria.
import { describe, it, expect } from 'vitest';
import { geometriaLote17, COTAS_LOTE17, ROLAMENTOS } from '../src/pecas/lote17';
import { catalogo, ficha } from '../src/catalogo';

describe('lote 17 (rolamentos e velas, L1)', () => {
  const g = geometriaLote17();
  it('cada peça tem ficha L1 com origem no lote, cotas e sem pendência de 3D', () => {
    for (const x of g) {
      const f = ficha(x.id)!;
      expect(f.modelo3d.nivel, x.id).toBe('L1');
      expect(f.modelo3d.origem, x.id).toContain('lote17');
      expect(COTAS_LOTE17[x.id], x.id).toBeTruthy();
      expect(f.pendencias.some((p) => p.startsWith('3D:')), x.id).toBe(false);
    }
    expect(catalogo.filter((f) => f.modelo3d.origem?.includes('lote17')).map((f) => f.id).sort()).toEqual(g.map((x) => x.id).sort());
  });
  it('os rolamentos têm as medidas ISO da designação (6202: 15 × 35 × 11)', () => {
    expect(ROLAMENTOS['6202']).toEqual([15, 35, 11]);
    const aneis = g.find((x) => x.id === 'p33.3')!.formas;
    expect(aneis).toHaveLength(2);                       // quantidade 2 na prancha
    for (const f of aneis) if (f.tipo === 'anel') { expect(f.raioExt).toBeCloseTo(0.0175, 9); expect(f.raioInt).toBeCloseTo(0.0075, 9); expect(f.espessura).toBeCloseTo(0.011, 9); }
  });
  it('as velas laterais são 2 (quantidade da prancha 24) e a central 1; sextavado igual à chave de vela do manual (16 e 14 mm)', () => {
    const v = g.find((x) => x.id === 'p24.1')!;
    expect(v.formas.length).toBe(6);                     // 2 velas × (rosca, sextavado, isolador)
    const sext = v.formas[1];
    if (sext.tipo === 'cilindro') expect(2 * sext.raio).toBeCloseTo(0.016, 9);
    const cen = g.find((x) => x.id === 'p24.2')!.formas[1];
    if (cen.tipo === 'cilindro') expect(2 * cen.raio).toBeCloseTo(0.014, 9);
    expect(g.find((x) => x.id === 'p24.2')!.formas.length).toBe(3);
  });
  it('as peças cobertas por outra geometria dizem por qual', () => {
    for (const id of ['p32.1', 'p32.3']) expect(ficha(id)!.modelo3d.detalhado?.arquivo, id).toContain('roda-d.glb');   // desde a P86 têm malha própria
    for (const id of ['p18.8'])
      expect(ficha(id)!.pendencias.some((p) => p.startsWith('3D: coberta por ')), id).toBe(true);
  });
});
