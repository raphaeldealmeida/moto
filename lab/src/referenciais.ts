// Transformações entre referenciais (docs/referenciais.md).
//
// BASE (ISO 8855, destro): x para a frente, y para a esquerda, z para cima, em metros.
//   Origem: ponto de contato do pneu traseiro com o solo, moto em pé, guidão reto.
// SIMULADOR de câmeras (simuladores/cameras/index.html, CANHOTO): x lateral (+ direita), y longitudinal (+ para trás),
//   z altura do solo, em centímetros. Origem no centro do tanque/banco.
// THREE.js (destro): x para a direita, y para cima, z para trás (a câmera olha para −z).
// MEIJAARD 2007 (destro): x para a frente, y para a direita, z para baixo; origem no contato traseiro.

export type Vec3 = [number, number, number];
export type Mat3 = [Vec3, Vec3, Vec3];

/** Centro da roda traseira no simulador (y em cm), tirado do desenho do pneu em simuladores/cameras/index.html (y de +64 a +103). */
export const SIM_Y_RODA_TRASEIRA_CM = 83.5;

export const M_SIM_PARA_BASE: Mat3 = [
  [0, -1, 0],
  [-1, 0, 0],
  [0, 0, 1],
];
export const M_BASE_PARA_THREE: Mat3 = [
  [0, -1, 0],
  [0, 0, 1],
  [-1, 0, 0],
];
export const M_BASE_PARA_MEIJAARD: Mat3 = [
  [1, 0, 0],
  [0, -1, 0],
  [0, 0, -1],
];

export function aplicar(M: Mat3, v: Vec3): Vec3 {
  return [
    M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2],
    M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2],
    M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2],
  ];
}

export function transposta(M: Mat3): Mat3 {
  return [
    [M[0][0], M[1][0], M[2][0]],
    [M[0][1], M[1][1], M[2][1]],
    [M[0][2], M[1][2], M[2][2]],
  ];
}

export function det(M: Mat3): number {
  return (
    M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) -
    M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) +
    M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0])
  );
}

/** Ponto do simulador (cm, canhoto) → base (m, destro). Ancorado no centro da roda traseira. */
export function simParaBase([x, y, z]: Vec3): Vec3 {
  const r = aplicar(M_SIM_PARA_BASE, [x, y - SIM_Y_RODA_TRASEIRA_CM, z]);
  return [r[0] / 100, r[1] / 100, r[2] / 100];
}

export function baseParaSim(p: Vec3): Vec3 {
  // A matriz é a própria inversa (permutação com sinais, simétrica).
  const r = aplicar(transposta(M_SIM_PARA_BASE), [p[0] * 100, p[1] * 100, p[2] * 100]);
  return [r[0], r[1] + SIM_Y_RODA_TRASEIRA_CM, r[2]];
}

export const baseParaThree = (p: Vec3): Vec3 => aplicar(M_BASE_PARA_THREE, p);
export const threeParaBase = (p: Vec3): Vec3 => aplicar(transposta(M_BASE_PARA_THREE), p);
export const baseParaMeijaard = (p: Vec3): Vec3 => aplicar(M_BASE_PARA_MEIJAARD, p);
export const meijaardParaBase = (p: Vec3): Vec3 => aplicar(transposta(M_BASE_PARA_MEIJAARD), p);
