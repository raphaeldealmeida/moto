// E010 · D3 plano: verificações físicas do modelo de arfagem (além da comparação Python × TypeScript).
import { describe, expect, it } from 'vitest';
import { carga } from '../src/modelos/carga';
import { antiAgachamento, energia, estadoInicial, forcas, simular } from '../src/modelos/arfagem';
import { corpos, entradaArfagem, valor } from '../src/parametros';

describe('E010 arfagem', () => {
  it('parada, a moto fica em equilíbrio com as cargas da E001 (a = 0)', () => {
    const e = entradaArfagem('arrancada');
    const c = carga({ g: valor('const.g'), L: valor('moto.entre_eixos'), corpos: corpos(), ax: 0 });
    expect(e.FzD0).toBeCloseTo(c.FzDiantEstatica, 6);
    expect(e.FzT0).toBeCloseTo(c.FzTrasEstatica, 6);
    const r = simular({ ...e, tFim: 0.29 });
    // Equilíbrio exato (Newton): a soma das cargas é o peso; a divisão difere da E001 só porque os pneus
    // afundam e a moto gira um pouco, o que muda o CG de lugar em relação aos contatos (< 0,1 %).
    const FzT = r.serie.FzT[r.serie.FzT.length - 1], FzD = r.serie.FzD[r.serie.FzD.length - 1];
    expect((FzT + FzD) / (e.mTot * e.g)).toBeCloseTo(1, 9);
    expect(FzT / e.FzT0).toBeCloseTo(1, 2);
    expect(Math.abs(r.final[7])).toBeLessThan(1e-9);
    expect(Math.abs(r.final[6])).toBeLessThan(1e-9);
  });

  it('sem amortecimento e sem entrada, a energia se conserva (integração RK4)', () => {
    const e = { ...entradaArfagem('arrancada'), cAl: 0, cF: 0, cp: 0, tFim: 1.0 };
    e.cenario = { ...e.cenario, forca: 0 };
    e.mono = { ...e.mono!, cs: 0 };
    const y0 = estadoInicial(e);
    y0[6] = 0.2; y0[7] = 0.3; // sobe e gira um pouco: as molas trabalham, os batentes não
    const E0 = energia(e, y0);
    const r = simular(e, y0);
    expect(Math.abs(energia(e, r.final) - E0) / Math.abs(E0)).toBeLessThan(1e-7);
    expect(r.resumo.FzTMin).toBeGreaterThan(0);
  });

  it('acelerando constante, a transferência de carga é a da E001 (independe da suspensão)', () => {
    const e = entradaArfagem('arrancada', {}, 150, { tFim: 4.0 });
    const r = simular(e);
    const f = forcas(e, 4.0, r.final);
    const a = f.FxT / e.mTot;
    const previsto = (e.mTot * a * e.hTot) / e.L;
    expect((f.FzT - e.FzT0) / previsto).toBeGreaterThan(0.97);
    expect((f.FzT - e.FzT0) / previsto).toBeLessThan(1.06);
  }, 30000);

  it('a corrente puxa com o torque da roda: T · r_coroa = Fx · altura do eixo', () => {
    const e = entradaArfagem('arrancada');
    const r = simular({ ...e, tFim: 1.0 });
    const f = forcas(e, 1.0, r.final);
    expect(f.T).toBeGreaterThan(0);
    expect(f.T).toBeGreaterThan(f.FxT * f.A[1] / e.rC * 0.99);
    expect(f.T).toBeLessThan(f.FxT * f.A[1] / e.rC * 1.02);
  });

  it('anti-agachamento acima de 100 %: a traseira estende ao acelerar; abaixo de 100 %, comprime', () => {
    for (const [s, acima] of [[{ 'trans.angulo_balanca': 0.06 }, true], [{ 'balanca.angulo_pivo': 0.0 }, false], [{ 'trans.angulo_balanca': 0.19 }, false], [{ 'balanca.angulo_pivo': 0.25 }, true]] as const) {
      const e = entradaArfagem('arrancada', s, 150, { tFim: 3.0 });
      const as = antiAgachamento(e).porcento;
      const r = simular(e).resumo;
      expect(as > 100).toBe(acima);
      expect(r.compTFim < 0).toBe(acima);
    }
  }, 60000);

  it('base: ~100 % de anti-agachamento (a traseira quase não se mexe ao acelerar; ~130 % antes da P121) e a frente mergulha ao frear', () => {
    const e = entradaArfagem('arrancada');
    expect(antiAgachamento(e).porcento).toBeGreaterThan(95);
    expect(antiAgachamento(e).porcento).toBeLessThan(104);
    expect(Math.abs(simular(e).resumo.compTFim)).toBeLessThan(0.002);
    const fr = simular(entradaArfagem('freada')).resumo;
    expect(fr.compDFim).toBeGreaterThan(0.02);
    expect(fr.thetaFim).toBeLessThan(0);
  });
});
