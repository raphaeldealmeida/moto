// Lote 2 da F8 (suspensão e quadro): pranchas 27, 28 e 40 transcritas; cada peça principal tem 3D ou pendência de 3D, e loja ou pendência de loja.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 2 (suspensão e quadro)', () => {
  const lote = catalogo.filter((f) => f.catalogo && [27, 28, 40].includes(f.catalogo.prancha ?? 0) && f.catalogo.item);
  it('as três pranchas têm fichas com prancha, item, quantidade e código com fonte', () => {
    expect(lote.length).toBeGreaterThanOrEqual(50);
    for (const f of lote) {
      expect(f.catalogo!.item, f.id).toBeTruthy();
      expect(f.codigos.length, f.id).toBeGreaterThan(0);
      expect(f.codigos.every((c) => c.fonte.documento && c.fonte.local), f.id).toBe(true);
    }
  });
  it('códigos conferidos por transcrição dupla (amostra)', () => {
    const cod = (id: string) => catalogo.find((f) => f.id === id)!.codigos.map((c) => c.codigo);
    expect(cod('p28.1')).toContain('JL122006');
    expect(cod('quadro.balanca')).toContain('JL122013');
    expect(cod('p40.15')).toContain('JL121001');
    expect(cod('p27.1')).toContain('JL111106');
  });
  it('peça principal tem 3D ou pendência de 3D, e loja ou pendência de loja', () => {
    const principais = lote.filter((f) => f.principal);
    expect(principais.length).toBeGreaterThan(8);
    for (const f of principais) {
      expect(f.modelo3d.nivel !== null || f.pendencias.some((p) => p.startsWith('3D:')), `3D ${f.id}`).toBe(true);
      expect(f.compra.length > 0 || f.pendencias.some((p) => p.startsWith('loja:')), `loja ${f.id}`).toBe(true);
    }
  });
  it('as fichas da prancha 40 avisam que o garfo é o convencional', () => {
    for (const f of lote.filter((x) => x.catalogo!.prancha === 40 && /^p40\./.test(x.id))) expect(f.pendencias.some((p) => p.includes('garfo convencional')), f.id).toBe(true);
  });
});
