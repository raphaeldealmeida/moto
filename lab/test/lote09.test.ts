// Lote 9 da F8 (freio dianteiro e EVAP): pranchas 34, 35 e 21.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 9 (freio dianteiro e EVAP)', () => {
  const lote = catalogo.filter((f) => f.catalogo && [21, 34, 35].includes(f.catalogo.prancha ?? 0) && f.catalogo.item);
  it('as pranchas têm fichas com prancha, item, quantidade e código com fonte', () => {
    expect(lote.length).toBeGreaterThanOrEqual(43);
    for (const f of lote) {
      expect(f.codigos.length, f.id).toBeGreaterThan(0);
      expect(f.codigos.every((c) => c.fonte.documento && c.fonte.local), f.id).toBe(true);
    }
  });
  it('códigos conferidos por transcrição dupla (amostra)', () => {
    const cod = (id: string) => catalogo.find((f) => f.id === id)!.codigos.map((c) => c.codigo);
    expect(cod('freio.d.pinca')).toContain('JL131804');
    expect(cod('freio.d.cilindro_mestre')).toContain('DJ191056');
    expect(cod('freio.d.pistoes')).toContain('DJ151075');
    expect(cod('injecao.canister')).toContain('JY171077');
    expect(cod('p34.9')).toContain('DJ201109');
  });
  it('as fichas dos freios avisam a variante (sem ABS, disco de 260 mm)', () => {
    for (const f of lote.filter((x) => [34, 35].includes(x.catalogo!.prancha ?? 0))) expect(f.pendencias.some((p) => (p.startsWith('variante:') || p.startsWith('vale para a UG2'))), f.id).toBe(true);
  });
  it('peça principal tem 3D ou pendência de 3D, e loja ou pendência de loja', () => {
    const principais = lote.filter((f) => f.principal);
    expect(principais.length).toBeGreaterThan(5);
    for (const f of principais) {
      expect(f.modelo3d.nivel !== null || f.pendencias.some((p) => p.startsWith('3D:')), `3D ${f.id}`).toBe(true);
      expect(f.compra.length > 0 || f.pendencias.some((p) => p.startsWith('loja:')), `loja ${f.id}`).toBe(true);
    }
  });
});
