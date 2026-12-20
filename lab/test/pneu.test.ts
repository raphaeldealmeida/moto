// Pneu com o fator E tirado do dado medido, limite de stoppie e ABS no molhado.
import { describe, expect, it } from 'vitest';
import { eDaRazao, frenagemRoda, mu } from '../src/modelos/roda';
import { ABS_DIDATICO, entradaRoda, formulaMagica, valor } from '../src/parametros';

describe('pneu e roda', () => {
  it('o E calculado reproduz a razão travada/pico pedida, com o pico igual a D', () => {
    for (const [B, C, r] of [[10, 1.9, 0.67], [7, 1.7, 0.58], [14, 2, 0.75]]) {
      const mf = { B, C, D: 1, E: eDaRazao(B, C, r) };
      let pico = 0;
      for (let k = 0.001; k < 1; k += 0.001) pico = Math.max(pico, Math.abs(mu(mf, -k)));
      expect(pico).toBeCloseTo(1, 4);
      expect(Math.abs(mu(mf, -1))).toBeCloseTo(r, 10);
    }
    expect(() => eDaRazao(10, 1.5, 0.67)).toThrow();
  });

  it('a base usa a razão medida (Lambourn e Wesley): roda travada com 67 % do pico', () => {
    const mf = formulaMagica();
    expect(Math.abs(mu(mf, -1)) / mf.D).toBeCloseTo(valor('pneu.razao_travada_pico'), 10);
  });

  it('a carga na dianteira nunca passa do peso total, e o stoppie fica marcado', () => {
    const e = entradaRoda(300, 80 / 3.6, { 'pneu.mu_pico_seco': 1.25 }, { abs: null });
    const r = frenagemRoda(e);
    for (const a of r.amostras) expect(a.fz).toBeLessThanOrEqual(e.massa * e.g * (1 + 1e-12));
    expect(r.traseiraLevantou).toBe(true);
    // não para em menos do que o limite de tombar para a frente permite
    const aMax = (e.g * (e.L - e.x)) / e.h;
    expect(r.distancia).toBeGreaterThan((e.v0 * e.v0) / (2 * aMax));
  });

  it('sem ABS a roda travada para bem mais longe; com ABS ela não trava, no seco e no molhado', () => {
    for (const molhado of [false, true]) {
      const sem = frenagemRoda(entradaRoda(300, 80 / 3.6, {}, { abs: null }, molhado));
      const com = frenagemRoda(entradaRoda(300, 80 / 3.6, {}, { abs: ABS_DIDATICO }, molhado));
      expect(sem.tempoTravado).toBeGreaterThan(3);
      expect(com.tempoTravado).toBeLessThan(0.2);
      expect(com.distancia).toBeLessThan(0.85 * sem.distancia);
    }
  });
});
