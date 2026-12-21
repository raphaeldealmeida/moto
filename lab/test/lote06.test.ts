// Lote 6 da F8 (motor e lubrificação): pranchas 1, 11, 12 e 14.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 6 (tampa do cabeçote, carcaças, tela e bomba de óleo)', () => {
  const lote = catalogo.filter((f) => ['sis.motor', 'sis.lubrificacao'].includes(f.sistema) && f.catalogo && [1, 11, 12, 14].includes(f.catalogo.prancha ?? 0) && f.catalogo.item);
  it('as pranchas têm fichas com prancha, item, quantidade e código com fonte', () => {
    expect(lote.length).toBeGreaterThanOrEqual(58);
    for (const f of lote) {
      expect(f.codigos.length, f.id).toBeGreaterThan(0);
      expect(f.codigos.every((c) => c.fonte.documento && c.fonte.local), f.id).toBe(true);
    }
  });
  it('códigos conferidos por transcrição dupla (amostra)', () => {
    const cod = (id: string) => catalogo.find((f) => f.id === id)!.codigos.map((c) => c.codigo);
    expect(cod('oleo.bomba')).toContain('JU571000');
    expect(cod('oleo.tela')).toContain('JG571024');
    expect(cod('p01.1')).toContain('JL511002');
    expect(cod('motor.carcaca')).toContain('36JL0003');
    expect(cod('p12.7')).toContain('JL351800');
  });
  it('o código de leitura duvidosa (36JI0039) tem pendência de conferência', () => {
    const f = catalogo.find((x) => x.id === 'p11.6')!;
    expect(f.pendencias.some((p) => p.includes('conferir o código'))).toBe(true);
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
