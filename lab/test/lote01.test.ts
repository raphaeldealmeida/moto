// Lote 1 da F8: as peças A da geometria têm ficha com nível A, cotas com fonte, e explosão ao longo do eixo da peça.
import { describe, it, expect } from 'vitest';
import { geometriaLote01, COTAS_LOTE01 } from '../src/pecas/lote01';
import { medidas } from '../src/pecas/medidas';
import { catalogo, ficha } from '../src/catalogo';

describe('lote 1 (trem de força)', () => {
  const g = geometriaLote01();
  it('cada peça A tem ficha nível A e cotas', () => {
    for (const x of g) {
      expect(ficha(x.id)?.modelo3d.nivel, x.id).toBe('A');
      expect(COTAS_LOTE01[x.id], x.id).toBeTruthy();
    }
    const fichasA = catalogo.filter((f) => f.modelo3d.origem?.includes('lote01')).map((f) => f.id).sort();
    expect(fichasA).toEqual(g.map((x) => x.id).sort());
  });
  it('explosão da embreagem na ordem da prancha 18 (cubo, discos de aço, platô, molas, rolamento)', () => {
    const d = (id: string) => Math.abs(g.find((x) => x.id === id)!.explosao[1]);
    const ordem = ['p18.9', 'p18.7', 'p18.5', 'p18.10', 'p18.14'].map(d);
    for (let i = 1; i < ordem.length; i++) expect(ordem[i]).toBeGreaterThan(ordem[i - 1]);
  });
  it('toda peça principal do lote tem 3D ou pendência de 3D, e loja ou pendência de loja', () => {
    const lote = catalogo.filter((f) => f.catalogo && [8, 16, 18, 36].includes(f.catalogo.prancha ?? 0) && f.principal);
    expect(lote.length).toBeGreaterThan(30);
    for (const f of lote) {
      expect(f.modelo3d.nivel !== null || f.pendencias.some((p) => p.startsWith('3D:')), `3D ${f.id}`).toBe(true);
      expect(f.compra.length > 0 || f.pendencias.some((p) => p.startsWith('loja:')), `loja ${f.id}`).toBe(true);
    }
  });
  it('borracha da coroa (p36.6): o modelo simples tem as medidas da v8 (Ø ≈ 138 mm, altura 32 mm, 37 com a lingueta)', () => {
    const geo = g.find((x) => x.id === 'p36.6')!;
    const grupos = medidas(geo);
    const env = grupos[0].cotas.map((c) => c.rotulo);
    const num = (s: string) => parseFloat(s.replace(/[^\d,]/g, '').replace(',', '.'));
    const diam = num(env.find((r) => r.startsWith('Ø total'))!), alt = num(env.find((r) => r.startsWith('altura total'))!);
    expect(diam).toBeGreaterThan(134); expect(diam).toBeLessThan(142);
    expect(alt).toBeGreaterThan(35.5); expect(alt).toBeLessThan(38);
    expect(geo.formas.filter((f) => f.tipo === 'prisma')).toHaveLength(6);   // 6 segmentos soltos
  });
});
