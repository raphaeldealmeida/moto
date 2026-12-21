// Lote 12 da F8 (tanque, tampas, banco e lanternas): pranchas 42, 43, 44, 53 e 54.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 12 (tanque, tampas, banco e lanternas)', () => {
  const lote = catalogo.filter((f) => f.catalogo?.item && ([42, 43, 44, 53, 54].includes(f.catalogo.prancha ?? 0)));
  it('as pranchas têm fichas com prancha, item, quantidade e código com fonte', () => {
    expect(lote.length).toBeGreaterThanOrEqual(86);
    for (const f of lote) {
      expect(f.codigos.length, f.id).toBeGreaterThan(0);
      expect(f.codigos.every((c) => c.fonte.documento && c.fonte.local), f.id).toBe(true);
    }
  });
  it('códigos conferidos por transcrição dupla (amostra)', () => {
    const cod = (id: string) => catalogo.find((f) => f.id === id)!.codigos.map((c) => c.codigo);
    expect(cod('quadro.tanque')).toContain('52JL0047');
    expect(cod('p42.6')).toContain('JL402600');
    expect(cod('p43.17')).toContain('JL171048');
    expect(cod('p53.1')).toContain('JL401005');
    expect(cod('p54.1')).toContain('JL401002');
  });
  it('as fichas do tanque avisam que ele é o da carburada', () => {
    for (const f of lote.filter((x) => x.catalogo!.prancha === 42)) expect(f.pendencias.some((p) => (p.startsWith('variante:') || p.startsWith('vale para a UG2'))), f.id).toBe(true);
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
