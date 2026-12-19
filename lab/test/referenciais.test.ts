import { describe, expect, it } from 'vitest';
import {
  M_BASE_PARA_MEIJAARD, M_BASE_PARA_THREE, M_SIM_PARA_BASE, baseParaMeijaard, baseParaSim, baseParaThree,
  det, meijaardParaBase, simParaBase, threeParaBase, type Vec3,
} from '../src/referenciais';

const pontos: Vec3[] = [[0, 0, 0], [1.363, 0, 0], [0.6, 0.2, 0.55], [-0.3, -0.4, 1.1]];
const iguais = (a: Vec3, b: Vec3) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 12));

describe('referenciais', () => {
  it('o simulador é canhoto; base, Three.js e Meijaard são destros', () => {
    expect(det(M_SIM_PARA_BASE)).toBe(-1);
    expect(det(M_BASE_PARA_THREE)).toBe(1);
    expect(det(M_BASE_PARA_MEIJAARD)).toBe(1);
  });

  it('ida e volta devolvem o mesmo ponto', () => {
    for (const p of pontos) {
      iguais(simParaBase(baseParaSim(p)), p);
      iguais(threeParaBase(baseParaThree(p)), p);
      iguais(meijaardParaBase(baseParaMeijaard(p)), p);
    }
  });

  it('direções com sentido físico', () => {
    // No simulador, ir para a frente é y negativo; na base, x positivo.
    const frente = simParaBase([0, 0, 0])[0] - simParaBase([0, 10, 0])[0];
    expect(frente).toBeGreaterThan(0);
    // Direita no simulador (x+) é y negativo na base (y aponta para a esquerda).
    expect(simParaBase([10, 83.5, 0])[1]).toBeCloseTo(-0.1, 12);
    // Centro da roda traseira do simulador, no solo, cai na origem da base.
    iguais(simParaBase([0, 83.5, 0]), [0, 0, 0]);
    // Para cima na base é y+ no Three.js e z− no Meijaard; a frente da base é z− no Three.js.
    iguais(baseParaThree([0, 0, 1]), [0, 1, 0]);
    iguais(baseParaThree([1, 0, 0]), [0, 0, -1]);
    iguais(baseParaMeijaard([0, 0, 1]), [0, 0, -1]);
  });
});
