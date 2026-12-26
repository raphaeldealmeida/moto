// P62, piloto: a conta e as declarações do freio traseiro no molde. As regras comuns a todo sistema estão em sistema.test.ts; as peças, em freio-t3d.test.ts.
import { describe, expect, it } from 'vitest';
import { grafo } from '../src/pecas/grafo';
import { estadoFreioT } from '../src/pecas/freio-t-vivo';
import { leituras, PE_100, PE_200, TRAVA, valorDaPeca, valores } from '../src/ui/freiot/conta';
import { DEFINICAO, PASSOS } from '../src/ui/freiot/definicao';

describe('freio traseiro no molde (P62)', () => {
  it('até a roda travar a pressão cresce com o pé; passando disso, o ABS a segura no valor de travar', () => {
    const a = valores(50, true), b = valores(100, true), c = valores(200, true), d = valores(200, false);
    expect(b.pDepois).toBeCloseTo(2 * a.pDepois, 3); expect([b.passou, c.passou, d.travada, c.travada]).toEqual([false, true, true, false]);
    expect(c.pDepois).toBeCloseTo(TRAVA.pressao, 3); expect(d.pDepois).toBeCloseTo(c.pAntes, 3); expect(c.pneu).toBeCloseTo(TRAVA.forcaPneu, 3); expect(TRAVA.forcaPe).toBeGreaterThan(100); expect(TRAVA.forcaPe).toBeLessThan(200);
  });
  it('os passos param onde dizem: solto, uma pastilha, as duas, 100 N do pé; o "e se" passa do limite', () => {
    expect(PASSOS.map((p) => estadoFreioT(p.ate).fase)).toEqual([0, 0, 4, 2, 4, 4]); expect(estadoFreioT(PE_100).forca).toBeCloseTo(100, 6); expect(estadoFreioT(PE_200).forca).toBeGreaterThan(TRAVA.forcaPe);
  });
  it('na alavanca do pedal a força da haste é a do pé vezes a relação do pedal', () => { const v = valores(100, true); expect(v.haste / v.pe).toBeCloseTo(4, 6); });
  it('toda peça do freio traseiro está na página, com o procedimento das pastilhas, e as sete leituras', () => {
    const faltam = grafo.pecas.filter((p) => p.id.startsWith('freio.t.')).map((p) => p.id).filter((id) => !DEFINICAO.pecas.has(id)); expect(faltam).toEqual([]);
    const pr = grafo.procedimentos.find((p) => p.id === 'proc.pastilhas_t')!; for (const p of pr.passos) expect(Object.keys(DEFINICAO.mover(p)).sort()).toEqual([...p.pecas].sort());
    expect(leituras(valores(100, true), true)).toHaveLength(7); expect(valorDaPeca('freio.t.pistao', valores(100, true), true)).toMatch(/^aperto/);
  });
});
