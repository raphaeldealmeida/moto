// E011 · D3 em 3D: verificações físicas do modelo (além da comparação Python × TypeScript).
import { describe, expect, it } from 'vitest';
import { estadoInicial as ei2, forcas as f2 } from '../src/modelos/arfagem';
import * as M from '../src/modelos/moto3d';
import { autovalores as autovaloresWhipple, BENCHMARK, faixaEstavel } from '../src/modelos/whipple';
import { entradaArfagem, entradaMoto3d } from '../src/parametros';

describe('E011 moto 3D', () => {
  it('parada e em pé, a moto fica no mesmo equilíbrio da E010 (cargas, arfagem, balança, garfo)', () => {
    const e = entradaMoto3d();
    const y = M.estadoInicial(e, 0);
    const [, pT, pD] = M.forcas(e, 0, y);
    const a = entradaArfagem();
    const y2 = ei2(a), f = f2(a, 0, y2);
    expect(pT.N / f.FzT).toBeCloseTo(1, 9);
    expect(pD.N / f.FzD).toBeCloseTo(1, 9);
    expect(y[5]).toBeCloseTo(y2[2], 9);
    expect(y[6]).toBeCloseTo(y2[3], 9);
    expect(y[8]).toBeCloseTo(y2[4], 9);
  });

  it('sem atrito nos pneus e sem amortecimento, a energia se conserva (RK4)', () => {
    const e = entradaMoto3d(undefined, 4, 0, 0, 0, { Ca: 0, Ck: 0, Cg: 0, cp: 0, cF: 0, cAl: 0, cDir: 0, Kv: 0, dt: 2e-4, tFim: 0.3, amostra: 100, phiQueda: 9 });
    e.mono = { ...e.mono!, cs: 0 };
    const y = M.estadoInicial(e, 4);
    y[M.NQ + 4] = 0.3; y[M.NQ + 7] = 0.5; y[M.NQ + 3] = 0.2;
    const E0 = M.energia(e, y);
    const r = M.simular(e, y);
    expect(Math.abs(M.energia(e, r.final) - E0) / E0).toBeLessThan(1e-8);
  }, 120000);

  it('limite de pneu rígido: os modos laterais do benchmark são os de Whipple (Meijaard et al., 2007)', () => {
    const e = M.entradaBenchmark(BENCHMARK);
    for (const v of [2, 4, 6, 8]) {
      const ordem = (a: [number, number], b: [number, number]) => (b[0] - a[0]) || (b[1] - a[1]);
      const nosso = M.autovaloresLaterais(e, v).filter((p) => Math.hypot(p[0], p[1]) < 60 && Math.hypot(p[0], p[1]) > 1e-6).sort(ordem);
      const ref = autovaloresWhipple(BENCHMARK, v).map((r) => [r[0], r[1]] as [number, number]).sort(ordem);
      expect(nosso.length).toBe(ref.length);
      ref.forEach((r, i) => {
        // erro relativo, com piso de 1/s: o capsize perto de 6 m/s passa perto de zero
        const d = Math.hypot(nosso[i][0] - r[0], nosso[i][1] - r[1]) / Math.max(1, Math.hypot(r[0], r[1]));
        expect(d).toBeLessThan(1e-3);
      });
    }
    const f = faixaEstavel(BENCHMARK);
    expect(M.limiar(e, 'weave', 3, 5)! / f!.vWeave).toBeCloseTo(1, 3);
  }, 120000);

  it('contraesterço: empurrar o guidão para a esquerda inclina e vira a moto para a direita', () => {
    const e = entradaMoto3d(undefined, 20, 10, 0.2, 0.3, { tFim: 1.2, amostra: 50 });
    const r = M.simular(e);
    const i = r.serie.t.findIndex((t) => t >= 0.3);
    expect(r.serie.delta[i]).toBeGreaterThan(0);       // o guidão vai para onde foi empurrado
    expect(r.resumo.phiFim).toBeGreaterThan(0.1);      // e a moto inclina para o outro lado (direita)
    expect(r.resumo.psiFim).toBeLessThan(0);           // e vira para a direita
    expect(r.resumo.yFim).toBeLessThan(0);
  }, 120000);

  it('NS200: weave de 1,5 a 3,5 Hz e wobble de 6 a 10 Hz entre 20 e 40 m/s; o wobble amortece menos com a velocidade', () => {
    const e = entradaMoto3d();
    const ms = M.varredura(e, [20, 30, 40]);
    for (const m of ms) {
      expect(m.weave!.f).toBeGreaterThan(1.5);
      expect(m.weave!.f).toBeLessThan(3.5);
      expect(m.wobble!.f).toBeGreaterThan(6);
      expect(m.wobble!.f).toBeLessThan(10);
    }
    expect(ms[0].wobble!.re).toBeLessThan(ms[1].wobble!.re);
    expect(ms[1].wobble!.re).toBeLessThan(ms[2].wobble!.re);
  }, 120000);
});
