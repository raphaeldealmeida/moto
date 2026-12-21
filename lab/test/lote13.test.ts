// Lote 13 da F8 (SAI, banco, pedaleiras, para-lamas, cavaletes, tampas do radiador e protetor inferior): pranchas 2, 25, 29, 30, 31, 41 e 50.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 13 (SAI, banco, pedaleiras, para-lamas, cavaletes, tampas do radiador e protetor inferior)', () => {
  const lote = catalogo.filter((f) => ['p02.', 'p25.', 'p29.', 'p30.', 'p31.', 'p41.', 'p50.'].some((p) => f.id.startsWith(p)));
  it('as pranchas têm fichas com prancha, item, quantidade e código com fonte', () => {
    expect(lote.length).toBeGreaterThanOrEqual(100);
    for (const f of lote) {
      expect(f.catalogo!.item, f.id).toBeTruthy();
      expect(f.codigos.length, f.id).toBeGreaterThan(0);
      expect(f.codigos.every((c) => c.fonte.documento && c.fonte.local), f.id).toBe(true);
    }
  });
  it('códigos conferidos por transcrição dupla (amostra)', () => {
    const cod = (id: string) => catalogo.find((f) => f.id === id)!.codigos.map((c) => c.codigo);
    expect(cod('p02.5')).toContain('PA581038');
    expect(cod('p25.9')).toContain('JG232601');
    expect(cod('p29.14')).toContain('52JL0158');
    expect(cod('p31.9')).toContain('JL113201');
    expect(cod('p50.1')).toContain('JL181307');
  });
  it('as fichas do SAI avisam a variante', () => {
    for (const f of lote.filter((x) => x.id.startsWith('p02.'))) expect(f.pendencias.some((p) => (p.startsWith('variante:') || p.startsWith('vale para a UG2'))), f.id).toBe(true);
  });
  it('peça principal tem 3D ou pendência de 3D, e loja ou pendência de loja', () => {
    const principais = lote.filter((f) => f.principal);
    expect(principais.length).toBeGreaterThan(10);
    for (const f of principais) {
      expect(f.modelo3d.nivel !== null || f.pendencias.some((p) => p.startsWith('3D:')), `3D ${f.id}`).toBe(true);
      expect(f.compra.length > 0 || f.pendencias.some((p) => p.startsWith('loja:')), `loja ${f.id}`).toBe(true);
    }
  });
});
