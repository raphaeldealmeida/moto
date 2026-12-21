// Lote 11 da F8 (rodas e pneus, guidão, garfo B e painel): pranchas 32, 39, 40 A e 47.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 11 (rodas e pneus, guidão, garfo B e painel)', () => {
  const lote = catalogo.filter((f) => f.catalogo?.item && (['p32.', 'p39.', 'p40a.', 'p47.'].some((p) => f.id.startsWith(p)) || ['roda.t', 'direcao.guidao', 'direcao.mesa_inferior', 'eletrica.painel'].includes(f.id)));
  it('as pranchas têm fichas com prancha, item, quantidade e código com fonte', () => {
    expect(lote.length).toBeGreaterThanOrEqual(43);
    for (const f of lote) {
      expect(f.codigos.length, f.id).toBeGreaterThan(0);
      expect(f.codigos.every((c) => c.fonte.documento && c.fonte.local), f.id).toBe(true);
    }
  });
  it('códigos conferidos por transcrição dupla (amostra)', () => {
    const cod = (id: string) => catalogo.find((f) => f.id === id)!.codigos.map((c) => c.codigo);
    expect(cod('p32.1')).toContain('DT131018');
    expect(cod('p32.5')).toContain('DT131222');
    expect(cod('p39.17')).toContain('JL151023');
    expect(cod('p40a.28')).toContain('JL121006');
    expect(cod('eletrica.painel')).toContain('JL402400');
  });
  it('a ficha da prancha 40 A e a do painel avisam a variante', () => {
    for (const id of ['p40a.27', 'p40a.28', 'eletrica.painel', 'p32.1']) expect(catalogo.find((f) => f.id === id)!.pendencias.some((p) => p.startsWith('variante:')), id).toBe(true);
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
