// Lote 7 da F8 (alimentação e cabos): pranchas 19 (carburador), 20 (caixa do filtro de ar) e 48 (cabos de comando).
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 7 (alimentação e cabos)', () => {
  const lote = catalogo.filter((f) => f.catalogo && [19, 20, 48].includes(f.catalogo.prancha ?? 0) && f.catalogo.item);
  it('as pranchas têm fichas com prancha, item, quantidade e código com fonte', () => {
    expect(lote.length).toBeGreaterThanOrEqual(45);
    for (const f of lote) {
      expect(f.codigos.length, f.id).toBeGreaterThan(0);
      expect(f.codigos.every((c) => c.fonte.documento && c.fonte.local), f.id).toBe(true);
    }
  });
  it('códigos conferidos por transcrição dupla (amostra)', () => {
    const cod = (id: string) => catalogo.find((f) => f.id === id)!.codigos.map((c) => c.codigo);
    expect(cod('injecao.caixa_filtro_ar')).toContain('JL581000');
    expect(cod('p20.8')).toContain('JL581009');
    expect(cod('p48.2')).toContain('JL161200');
    expect(cod('injecao.cabo_acelerador')).toContain('JL161201');
  });
  it('as fichas do carburador avisam que a Dominar BR é injetada', () => {
    for (const f of lote.filter((x) => x.catalogo!.prancha === 19 && !['injecao.coletor', 'injecao.tps'].includes(x.id)))
      expect(f.pendencias.some((p) => p.startsWith('variante:')), f.id).toBe(true);
  });
  it('peça principal tem 3D ou pendência de 3D, e loja ou pendência de loja', () => {
    const principais = lote.filter((f) => f.principal);
    expect(principais.length).toBeGreaterThan(4);
    for (const f of principais) {
      expect(f.modelo3d.nivel !== null || f.pendencias.some((p) => p.startsWith('3D:')), `3D ${f.id}`).toBe(true);
      expect(f.compra.length > 0 || f.pendencias.some((p) => p.startsWith('loja:')), `loja ${f.id}`).toBe(true);
    }
  });
});
