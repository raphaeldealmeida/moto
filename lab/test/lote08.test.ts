// Lote 8 da F8 (roda dianteira, freio traseiro, farol e carenagem): pranchas 33, 37, 38 e 51.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 8 (roda dianteira, freio traseiro, farol e carenagem)', () => {
  const lote = catalogo.filter((f) => f.catalogo && [33, 37, 38, 51].includes(f.catalogo.prancha ?? 0) && f.catalogo.item);
  it('as pranchas têm fichas com prancha, item, quantidade e código com fonte', () => {
    expect(lote.length).toBeGreaterThanOrEqual(75);
    for (const f of lote) {
      expect(f.codigos.length, f.id).toBeGreaterThan(0);
      expect(f.codigos.every((c) => c.fonte.documento && c.fonte.local), f.id).toBe(true);
    }
  });
  it('códigos conferidos por transcrição dupla (amostra)', () => {
    const cod = (id: string) => catalogo.find((f) => f.id === id)!.codigos.map((c) => c.codigo);
    expect(cod('freio.t.pinca')).toContain('DK151083');
    expect(cod('freio.t.pedal')).toContain('JL161001');
    expect(cod('roda.d.eixo')).toContain('JL131001');
    expect(cod('eletrica.farol')).toEqual(['JL401029', 'JL401012']);   // UG2 (LED) e carburada (H4)
    expect(cod('p51.21')).toContain('EC401030');
  });
  it('as fichas do disco e da carenagem avisam a variante', () => {
    expect(catalogo.find((f) => f.id === 'freio.d.disco')!.pendencias.some((p) => p.startsWith('variante:'))).toBe(true);
    for (const f of lote.filter((x) => x.catalogo!.prancha === 51 && x.id !== 'eletrica.farol')) expect(f.pendencias.some((p) => (p.startsWith('variante:') || p.startsWith('vale para a UG2'))), f.id).toBe(true);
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
