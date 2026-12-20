// Verificações independentes do Python: valores publicados e propriedades físicas.
import { describe, expect, it } from 'vitest';
import { BENCHMARK, autovalores, faixaEstavel, matrizes, simular } from '../src/modelos/whipple';
import { cadeiaFreio, distanciaParada, limitesFrenagem } from '../src/modelos/freio';
import { bielaManivela, cadeiaTorque } from '../src/modelos/trem';
import { arrancada, velocidadeMaxima } from '../src/modelos/aceleracao';
import { frenagemRoda, mu } from '../src/modelos/roda';
import * as P from '../src/parametros';
import { BENCHMARK_WHIPPLE_REL, perto } from '../src/margens';

const igual = (a: number, b: number) => expect(perto(a, b, BENCHMARK_WHIPPLE_REL, 1e-12), `${a} × ${b}`).toBe(true);

describe('E008: benchmark de Meijaard et al. (2007), valores publicados', () => {
  const m = matrizes(BENCHMARK);
  it('M0', () => { igual(m.M[0][0], 80.81722); igual(m.M[0][1], 2.31941332208709); igual(m.M[1][1], 0.29784188199686); });
  it('C1', () => { igual(m.C1[0][1], 33.86641391492494); igual(m.C1[1][0], -0.85035641456978); igual(m.C1[1][1], 1.6854039739756); });
  it('K0', () => { igual(m.K0[0][0], -80.95); igual(m.K0[0][1], -2.59951685249872); igual(m.K0[1][1], -0.80329488458618); });
  it('K2', () => { igual(m.K2[0][1], 76.59734589573222); igual(m.K2[1][1], 2.65431523794604); });
  it('velocidades de weave e capsize', () => {
    const f = faixaEstavel(BENCHMARK)!;
    igual(f.vWeave, 4.29238253634111);
    igual(f.vCapsize, 6.02426201538837);
  });
  it('autovalores a 5 m/s', () => {
    const a = autovalores(BENCHMARK, 5);
    igual(a[0][0], -0.32286642900409);
    igual(a[1][0], -0.77534188219585); igual(Math.abs(a[1][1]), 4.46486771378823);
    igual(a[3][0], -14.07838969279822);
  });
  it('contraesterço: um torque para a direita no guidão faz a moto inclinar para a esquerda', () => {
    const s = simular(BENCHMARK, 5, 1, 0, 0.3, 1.0, 0.001);
    const fim = s[s.length - 1];
    expect(s.find((x) => x.t > 0.05)!.delta).toBeGreaterThan(0);
    expect(fim.phi).toBeLessThan(0);
  });
});

describe('E002 e E003: freio e frenagem', () => {
  it('a força no pneu é proporcional à força na mão', () => {
    const a = cadeiaFreio(P.entradaCadeia(100)), b = cadeiaFreio(P.entradaCadeia(200));
    expect(b.forcaPneu / a.forcaPneu).toBeCloseTo(2, 12);
  });
  it('cilindro mestre maior pede mais força na mão', () => {
    const a = cadeiaFreio(P.entradaCadeia(100, { 'freio.d.cilindro_mestre_diametro': 0.0127 }));
    const b = cadeiaFreio(P.entradaCadeia(100, { 'freio.d.cilindro_mestre_diametro': 0.0159 }));
    expect(b.forcaPneu).toBeLessThan(a.forcaPneu);
  });
  it('com os dois freios, nunca passa de μ·g nem do stoppie; só o traseiro é bem menor', () => {
    for (const mu of [0.3, 0.8, 1.2, 2]) {
      const l = limitesFrenagem({ g: 9.81, L: 1.363, x: 0.64, h: 0.7, mu });
      expect(l.dAmbos).toBeLessThanOrEqual(mu * 9.81 + 1e-12);
      expect(l.dAmbos).toBeLessThanOrEqual(l.dStoppie + 1e-12);
      expect(l.dTraseiro).toBeLessThan(l.dDianteiro);
    }
  });
  it('sem rampa, a distância é v²/2d; com rampa, é maior', () => {
    expect(distanciaParada(20, 8, 0).distancia).toBeCloseTo(25, 12);
    expect(distanciaParada(20, 8, 0.3).distancia).toBeGreaterThan(25);
  });
});

describe('E004 e E005: torque e aceleração', () => {
  it('nos pontos mortos o pistão não gira o virabrequim', () => {
    expect(bielaManivela({ curso: 0.049, biela: 0.095 }, 0, 10000).torque).toBeCloseTo(0, 9);
    expect(bielaManivela({ curso: 0.049, biela: 0.095 }, Math.PI, 10000).torque).toBeCloseTo(0, 9);
  });
  it('a potência se conserva na cadeia, tirando a eficiência', () => {
    const tr = P.trem();
    for (let m = 1; m <= 6; m++) {
      const c = cadeiaTorque(tr, m, 18.6, 837.76);
      expect(c.torqueRoda * c.omegaRoda).toBeCloseTo(18.6 * 837.76 * tr.eficiencia, 6);
    }
  });
  it('com o CdA calibrado, a velocidade máxima bate com o teste usado na calibração (na moto do teste)', () => {
    expect(velocidadeMaxima(P.entradaAceleracao(P.configTeste())).v * 3.6).toBeCloseTo(125, 0);
  });
  it('a arrancada passa pelas marchas em ordem e não passa da velocidade máxima', () => {
    const r = arrancada(P.entradaAceleracao({}, { tMax: 30 }));
    expect(r.trocas.map((t) => t.de)).toEqual([...r.trocas.map((t) => t.de)].sort((a, b) => a - b));
    expect(r.vFinal).toBeLessThan(velocidadeMaxima(P.entradaAceleracao()).v + 0.01);
    expect(r.t60).toBeLessThan(r.t100);
  });
});

describe('E006 e E007: roda e ABS', () => {
  it('a fórmula mágica tem pico perto de D e é ímpar', () => {
    const mf = P.formulaMagica();
    let pico = 0;
    for (let k = 0; k < 1; k += 0.001) pico = Math.max(pico, mu(mf, k));
    expect(pico).toBeCloseTo(mf.D, 3);
    expect(mu(mf, -0.1)).toBeCloseTo(-mu(mf, 0.1), 12);
  });
  it('apertando forte sem ABS a roda trava; com ABS, quase não trava', () => {
    const sem = frenagemRoda(P.entradaRoda(400, 80 / 3.6));
    const com = frenagemRoda(P.entradaRoda(400, 80 / 3.6, {}, { abs: P.ABS_DIDATICO }));
    expect(sem.tempoTravado).toBeGreaterThan(1);
    expect(com.tempoTravado).toBeLessThan(0.2 * sem.tempoTravado);
  });
  it('apertando pouco, a roda não trava e a distância é maior', () => {
    const fraco = frenagemRoda(P.entradaRoda(60, 80 / 3.6));
    expect(fraco.travou).toBe(false);
    expect(fraco.distancia).toBeGreaterThan(frenagemRoda(P.entradaRoda(150, 80 / 3.6)).distancia);
  });
});
