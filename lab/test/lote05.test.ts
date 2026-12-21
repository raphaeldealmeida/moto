// Lote 5 da F8 (motor): pranchas 3 (sem os itens de arrefecimento), 4, 5, 6 e 7.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 5 (motor)', () => {
  const lote = catalogo.filter((f) => f.sistema === 'sis.motor' && f.catalogo && [3, 4, 5, 6, 7].includes(f.catalogo.prancha ?? 0) && f.catalogo.item);
  it('as pranchas têm fichas com prancha, item, quantidade e código com fonte', () => {
    expect(lote.length).toBeGreaterThanOrEqual(55);
    for (const f of lote) {
      expect(f.codigos.length, f.id).toBeGreaterThan(0);
      expect(f.codigos.every((c) => c.fonte.documento && c.fonte.local), f.id).toBe(true);
    }
  });
  it('códigos conferidos por transcrição dupla (amostra)', () => {
    const cod = (id: string) => catalogo.find((f) => f.id === id)!.codigos.map((c) => c.codigo);
    expect(cod('motor.biela')).toContain('JF531007');
    expect(cod('motor.virabrequim')).toContain('36JU0036');
    expect(cod('motor.pistao')).toContain('36JL0007');
    expect(cod('p04.2')).toContain('JL511010');
    expect(cod('p05.8')).toContain('JL511222');
  });
  it('peça principal tem 3D ou pendência de 3D, e loja ou pendência de loja', () => {
    const principais = lote.filter((f) => f.principal);
    expect(principais.length).toBeGreaterThan(14);
    for (const f of principais) {
      expect(f.modelo3d.nivel !== null || f.pendencias.some((p) => p.startsWith('3D:')), `3D ${f.id}`).toBe(true);
      expect(f.compra.length > 0 || f.pendencias.some((p) => p.startsWith('loja:')), `loja ${f.id}`).toBe(true);
    }
  });
});
