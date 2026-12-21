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

// ---------- P11.1: pistão e biela em alta rotação (inércia alternada). Espelha inercia_pistao em ref/modelos/trem.py. ----------

/** dx/dθ da posição do pino do pistão (medida do centro do virabrequim). */
function dx(r: number, l: number, th: number): number {
  const R = Math.sqrt(l * l - r * r * Math.sin(th) ** 2);
  return -r * Math.sin(th) - (r * r * Math.sin(th) * Math.cos(th)) / R;
}

/** d²x/dθ²: com ω constante, a aceleração do pistão é ω² vezes isto. */
function d2x(r: number, l: number, th: number): number {
  const R = Math.sqrt(l * l - r * r * Math.sin(th) ** 2);
  return -r * Math.cos(th) - (r * r * Math.cos(2 * th)) / R - (r ** 4 * Math.sin(th) ** 2 * Math.cos(th) ** 2) / R ** 3;
}

/** Aceleração do pistão (m/s², positiva para fora do virabrequim) com ω constante. */
export const aceleracaoPistao = (curso: number, biela: number, theta: number, omega: number) => omega * omega * d2x(curso / 2, biela, theta);

export interface EntradaInercia { curso: number; biela: number; omega: number; massaAlternada: number; area: number; pressaoPico: number }

/**
 * Velocidades, acelerações e força de inércia alternada a ω constante (cinemática exata).
 * A velocidade máxima fica onde a aceleração zera, entre 0 e 90°: achada por bissecção (200 passos).
 * Força de inércia no PMS = massa alternada × aceleração; parcelas de 1ª (m·r·ω²) e 2ª ordem (m·r·ω²·λ).
 */
export function inerciaPistao(e: EntradaInercia) {
  const r = e.curso / 2, l = e.biela, w = e.omega, m = e.massaAlternada;
  const lambda = r / l;
  let a = 0, b = Math.PI / 2;
  for (let i = 0; i < 200; i++) {
    const c = 0.5 * (a + b);
    if (d2x(r, l, c) < 0) a = c; else b = c;
  }
  const thetaVMax = 0.5 * (a + b);
  const aPms = -aceleracaoPistao(e.curso, l, 0, w);       // módulo, para dentro
  const aPmi = aceleracaoPistao(e.curso, l, Math.PI, w);  // módulo, para fora
  const forca1 = m * r * w * w;
  const forcaGas = e.pressaoPico * e.area;
  return {
    lambda,
    vMedia: (e.curso * w) / Math.PI,        // m/s
    vMax: Math.abs(dx(r, l, thetaVMax)) * w, // m/s
    thetaVMax,                              // rad
    aPms, aPmi,                             // m/s²
    forcaPms: m * aPms, forcaPmi: m * aPmi, // N (no PMS, a biela é puxada)
    forca1, forca2: forca1 * lambda,        // N
    forcaGas,                               // N
    razaoGas: (m * aPms) / forcaGas,
  };
}
