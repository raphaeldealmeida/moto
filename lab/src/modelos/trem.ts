// Modelo "trem" (E004): biela-manivela e cadeia de torque do pistão ao pneu. Espelha ref/modelos/trem.py.

/** Interpolação linear numa curva [x, y]; fora dela, segura o valor da ponta. */
export function interpolar(pontos: [number, number][], x: number): number {
  if (x <= pontos[0][0]) return pontos[0][1];
  const n = pontos.length;
  if (x >= pontos[n - 1][0]) return pontos[n - 1][1];
  let i = 1;
  while (pontos[i][0] < x) i++;
  const [x0, y0] = pontos[i - 1];
  const [x1, y1] = pontos[i];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
}

export interface BielaManivela { curso: number; biela: number }

/**
 * Biela-manivela centrada. θ = 0 no ponto morto superior.
 * Posição do pistão medida do centro do virabrequim: s = r cos θ + √(l² − r² sin² θ).
 * Torque no virabrequim por uma força F no pistão (sem inércia, sem atrito):
 *   T = F · r · sin θ · (1 + r cos θ / √(l² − r² sin² θ)).
 */
export function bielaManivela(bm: BielaManivela, theta: number, forcaPistao: number) {
  const r = bm.curso / 2;
  const l = bm.biela;
  const raiz = Math.sqrt(l * l - r * r * Math.sin(theta) ** 2);
  const posicao = r * Math.cos(theta) + raiz;
  const braco = r * Math.sin(theta) * (1 + (r * Math.cos(theta)) / raiz); // m, "braço" efetivo
  const anguloBiela = Math.asin((r * Math.sin(theta)) / l);
  return {
    posicao,                                  // m
    deslocamentoDoPMS: r + l - posicao,       // m
    braco,                                    // m
    torque: forcaPistao * braco,              // N·m
    forcaBiela: forcaPistao / Math.cos(anguloBiela), // N, ao longo da biela
    forcaLateral: forcaPistao * Math.tan(anguloBiela), // N, do pistão contra o cilindro
    anguloBiela,                              // rad
  };
}

export interface Trem { primaria: number; marchas: number[]; final: number; eficiencia: number; raioRoda: number }

export const reducaoTotal = (t: Trem, marcha: number) => t.primaria * t.marchas[marcha - 1] * t.final;

/** Do motor ao pneu numa marcha (1 a 6): torque, força no solo e velocidade. */
export function cadeiaTorque(t: Trem, marcha: number, torqueMotor: number, omegaMotor: number) {
  const G = reducaoTotal(t, marcha);
  const torqueRoda = torqueMotor * G * t.eficiencia;
  return {
    reducao: G,
    torqueRoda,                             // N·m
    forcaPneu: torqueRoda / t.raioRoda,     // N
    omegaRoda: omegaMotor / G,              // rad/s
    velocidade: (omegaMotor / G) * t.raioRoda, // m/s
  };
}
