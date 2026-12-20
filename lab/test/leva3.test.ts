// F7, leva 3 (E019): consumo na estrada.
import { describe, expect, it } from 'vitest';
import * as CS from '../src/modelos/consumo';
import { entradaConsumo } from '../src/parametros';
import { tornado } from '../src/sensibilidade';

describe('E019 consumo', () => {
  it('a 80 km/h, a potência na roda é a força de estrada × velocidade, e a conta de vazão fecha', () => {
    const e = entradaConsumo();
    const p = CS.ponto(e, e.v);
    expect(p.potencia * e.eta).toBeCloseTo((e.massa * e.g * e.crr + 0.5 * e.rho * e.cda * e.v ** 2) * e.v, 6);
    expect((p.economia / 1e6) * (p.litrosPor100km / 100)).toBeCloseTo(1, 9);   // km/l × l/km = 1
  });

  it('o consumo piora com a velocidade (o arrasto cresce com v²)', () => {
    const c = CS.curva(entradaConsumo(), 10, 14, 36).economia;
    for (let i = 1; i < c.length; i++) expect(c[i]).toBeLessThan(c[i - 1]);
  });

  it('regra escrita antes: o publicado (41,1 km/l) cai na faixa RSS, mas na ponta (validação fraca)', () => {
    const t = tornado('E019');
    expect(t.validacao!.dentro).toBe(true);
    expect(t.base).toBeLessThan(4.11e7 * 0.85);
  }, 300000);
});
