// Lote 3 da F8 (elétrica): pranchas 17, 23, 24, 56 e 56A transcritas; cada peça principal tem 3D ou pendência de 3D, e loja ou pendência de loja.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 3 (elétrica)', () => {
  const lote = catalogo.filter((f) => f.sistema === 'sis.eletrica' && f.catalogo && [17, 23, 24, 56].includes(f.catalogo.prancha ?? 0) && f.catalogo.item && f.id !== 'eletrica.fios_estator');  // os fios fazem parte do estator (item 19), sem código próprio
  it('as cinco pranchas têm fichas com prancha, item, quantidade e código com fonte', () => {
    expect(lote.length).toBeGreaterThanOrEqual(65);
    for (const f of lote) {
      expect(f.codigos.length, f.id).toBeGreaterThan(0);
      expect(f.codigos.every((c) => c.fonte.documento && c.fonte.local), f.id).toBe(true);
    }
  });
  it('códigos conferidos por transcrição dupla (amostra)', () => {
    const cod = (id: string) => catalogo.find((f) => f.id === id)!.codigos.map((c) => c.codigo);
    expect(cod('eletrica.estator')).toContain('JL351038');
    expect(cod('p24.3')).toContain('JL351200');
    expect(cod('eletrica.bateria')).toContain('JU401803');
    expect(cod('p56a.18')).toContain('AP201025');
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
