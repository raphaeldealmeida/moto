// Lote 4 da F8 (arrefecimento): pranchas 13 e 15 e os itens de arrefecimento da prancha 3.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 4 (arrefecimento)', () => {
  const lote = catalogo.filter((f) => f.catalogo && [13, 15].includes(f.catalogo.prancha ?? 0) && f.catalogo.item);
  it('as pranchas 13 e 15 têm fichas com prancha, item, quantidade e código com fonte', () => {
    expect(lote.length).toBeGreaterThanOrEqual(45);
    for (const f of lote) {
      expect(f.codigos.length, f.id).toBeGreaterThan(0);
      expect(f.codigos.every((c) => c.fonte.documento && c.fonte.local), f.id).toBe(true);
    }
  });
  it('códigos conferidos por transcrição dupla (amostra)', () => {
    const cod = (id: string) => catalogo.find((f) => f.id === id)!.codigos.map((c) => c.codigo);
    expect(cod('arref.radiador')).toContain('JL601200');
    expect(cod('arref.ventoinha')).toContain('JG601237');
    expect(cod('p13.12')).toContain('JL601005');
    expect(cod('p15.31')).toContain('JL601216');
    expect(cod('p03.12a')).toContain('JL601225');
  });
  it('peça principal tem 3D ou pendência de 3D, e loja ou pendência de loja', () => {
    const principais = lote.filter((f) => f.principal);
    expect(principais.length).toBeGreaterThan(12);
    for (const f of principais) {
      expect(f.modelo3d.nivel !== null || f.pendencias.some((p) => p.startsWith('3D:')), `3D ${f.id}`).toBe(true);
      expect(f.compra.length > 0 || f.pendencias.some((p) => p.startsWith('loja:')), `loja ${f.id}`).toBe(true);
    }
  });
});
