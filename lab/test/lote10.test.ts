// Lote 10 da F8 (câmbio, escapamento, suportes do motor e protetor da corrente): pranchas 9, 10, 22, 26 e 49.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 10 (câmbio, escapamento, suportes e protetor da corrente)', () => {
  const lote = catalogo.filter((f) => f.catalogo && ['p09.', 'p10.', 'p22.', 'p26.', 'p49.'].some((p) => f.id.startsWith(p)));
  it('as pranchas têm fichas com prancha, item, quantidade e código com fonte', () => {
    expect(lote.length).toBeGreaterThanOrEqual(64);
    for (const f of lote) {
      expect(f.catalogo!.item, f.id).toBeTruthy();
      expect(f.codigos.length, f.id).toBeGreaterThan(0);
      expect(f.codigos.every((c) => c.fonte.documento && c.fonte.local), f.id).toBe(true);
    }
  });
  it('códigos conferidos por transcrição dupla (amostra)', () => {
    const cod = (id: string) => catalogo.find((f) => f.id === id)!.codigos.map((c) => c.codigo);
    expect(cod('p09.1')).toContain('JG561011');
    expect(cod('p10.10')).toContain('JG561200');
    expect(cod('p22.1')).toContain('JL591052');
    expect(cod('p26.1')).toContain('56JL0601');
    expect(cod('p49.1')).toContain('JL181205');
  });
  it('peça principal tem 3D ou pendência de 3D, e loja ou pendência de loja', () => {
    const principais = lote.filter((f) => f.principal);
    expect(principais.length).toBeGreaterThan(8);
    for (const f of principais) {
      expect(f.modelo3d.nivel !== null || f.pendencias.some((p) => p.startsWith('3D:')), `3D ${f.id}`).toBe(true);
      expect(f.compra.length > 0 || f.pendencias.some((p) => p.startsWith('loja:')), `loja ${f.id}`).toBe(true);
    }
  });
});
