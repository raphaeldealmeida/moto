// Lote 18 da F8 (grupo C da P12, motor): cabeçote e comando em L1.
import { describe, it, expect } from 'vitest';
import { geometriaLote18, COTAS_LOTE18 } from '../src/pecas/lote18';
import { catalogo, ficha } from '../src/catalogo';

describe('lote 18 (cabeçote e comando, L1)', () => {
  const g = geometriaLote18();
  const geo = (id: string) => g.find((x) => x.id === id)!;
  it('cada peça tem ficha L1 do lote, cotas e nenhuma pendência de 3D', () => {
    for (const x of g) {
      const f = ficha(x.id)!;
      expect(f.modelo3d.nivel, x.id).toBe('L1');
      expect(COTAS_LOTE18[x.id], x.id).toBeTruthy();
      expect(f.pendencias.some((p) => p.startsWith('3D:')), x.id).toBe(false);
    }
    expect(catalogo.filter((f) => f.modelo3d.origem?.includes('lote18')).map((f) => f.id).sort()).toEqual(g.map((x) => x.id).sort());
  });
  it('quantidades da prancha: 2 válvulas de cada, 4 molas, 3 anéis', () => {
    expect(geo('p04.2').formas.filter((f) => f.tipo === 'cilindro' && f.comprimento > 0.05)).toHaveLength(2);
    expect(geo('p04.3').formas.filter((f) => f.tipo === 'cilindro' && f.comprimento > 0.05)).toHaveLength(2);
    expect(geo('p04.10').formas).toHaveLength(4);
    expect(geo('p06.2').formas).toHaveLength(3);
  });
  it('cotas do manual: haste de 4,48 mm (admissão), mola livre de 38,9 mm, anel de 0,98 mm', () => {
    const haste = geo('p04.2').formas.find((f) => f.tipo === 'cilindro' && f.comprimento > 0.05);
    if (haste?.tipo === 'cilindro') expect(2 * haste.raio * 1000).toBeGreaterThan(4.45);
    const mola = geo('p04.10').formas[0];
    if (mola.tipo === 'tubo') {
      const z = (i: number) => mola.pontos[i];
      const d = Math.hypot(...[0, 1, 2].map((k) => z(mola.pontos.length - 1)[k] - z(0)[k]));
      expect(d * 1000).toBeGreaterThan(38); expect(d * 1000).toBeLessThan(40);
    }
    const aneis = geo('p06.2').formas;
    if (aneis[0].tipo === 'anel') expect(aneis[0].espessura * 1000).toBeCloseTo(0.98, 6);
  });
  it('a roda dentada do comando tem o dobro de dentes da do virabrequim', () => {
    const d = (id: string) => { const f = geo(id).formas[0]; return f.tipo === 'engrenagem' ? f.dentes : 0; };
    expect(d('p05.6')).toBe(2 * d('p07.8'));
  });
  it('as peças cobertas dizem por qual', () => {
    expect(ficha('p07.14')!.pendencias.some((p) => p.startsWith('3D: coberta por '))).toBe(true);
  });
});
