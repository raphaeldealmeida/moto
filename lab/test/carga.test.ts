import { describe, expect, it } from 'vitest';
import casos from '../../dados/casos/e001-carga.json';
import { carga, type EntradaCarga, type SaidaCarga } from '../src/modelos/carga';
import { perto } from '../src/margens';

type Caso = { nome: string; entrada: EntradaCarga; saida: SaidaCarga };

describe('carga: Python × TypeScript (margem de docs/margens.md)', () => {
  const lista = (casos as { casos: Caso[] }).casos;
  it('há casos gerados pela referência', () => expect(lista.length).toBeGreaterThan(10));
  for (const c of lista) {
    it(c.nome, () => {
      const ts = carga(c.entrada) as unknown as Record<string, number>;
      for (const [k, py] of Object.entries(c.saida)) {
        expect(perto(ts[k], py), `${k}: TS ${ts[k]} × Py ${py}`).toBe(true);
      }
    });
  }
});

describe('carga: propriedades físicas', () => {
  const base: EntradaCarga = { g: 9.80665, L: 1.363, ax: 0, corpos: [{ massa: 158, x: 0.68, h: 0.53 }] };

  it('a soma das cargas é o peso, com qualquer aceleração', () => {
    for (const ax of [-9, -3, 0, 2, 5]) {
      const s = carga({ ...base, ax });
      expect(s.FzDiant + s.FzTras).toBeCloseTo(158 * 9.80665, 9);
    }
  });
  it('freando, a carga vai para a frente; acelerando, para trás', () => {
    expect(carga({ ...base, ax: -5 }).FzDiant).toBeGreaterThan(carga(base).FzDiant);
    expect(carga({ ...base, ax: 3 }).FzTras).toBeGreaterThan(carga(base).FzTras);
  });
  it('no limite de empinar, a dianteira fica sem carga; no de stoppie, a traseira', () => {
    const s = carga(base);
    expect(carga({ ...base, ax: s.axEmpina }).FzDiant).toBeCloseTo(0, 9);
    expect(carga({ ...base, ax: s.axStoppie }).FzTras).toBeCloseTo(0, 9);
  });
  it('CG mais alto transfere mais carga', () => {
    const baixo = carga({ ...base, ax: -5 });
    const alto = carga({ ...base, ax: -5, corpos: [{ massa: 158, x: 0.68, h: 0.63 }] });
    expect(Math.abs(alto.deltaFz)).toBeGreaterThan(Math.abs(baixo.deltaFz));
  });
});
