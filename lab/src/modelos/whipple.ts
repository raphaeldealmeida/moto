// Modelo "whipple" (E008): bicicleta/moto de Whipple linearizada, de Meijaard, Papadopoulos,
// Ruina e Schwab (2007), "Linearized dynamics equations for the balance and steer of a bicycle:
// a benchmark and review", Proc. R. Soc. A 463, Apêndice A. Espelha ref/modelos/whipple.py.
//
// Referencial de Meijaard: x para a frente, y para a direita, z para baixo, origem no contato
// traseiro (docs/referenciais.md). q = [φ rolagem, δ esterço]; equação:
//   M q̈ + v C1 q̇ + (g K0 + v² K2) q = f
// Rolagem positiva inclina para a direita; esterço positivo vira para a direita.

export interface ParametrosWhipple {
  w: number; c: number; lambda: number; g: number;            // entre-eixos, trail, inclinação do eixo de direção (= cáster)
  rR: number; mR: number; IRxx: number; IRyy: number;         // roda traseira
  xB: number; zB: number; mB: number; IBxx: number; IByy: number; IBzz: number; IBxz: number; // quadro + piloto
  xH: number; zH: number; mH: number; IHxx: number; IHyy: number; IHzz: number; IHxz: number; // garfo e guidão
  rF: number; mF: number; IFxx: number; IFyy: number;         // roda dianteira
}

export type Mat2 = [[number, number], [number, number]];

/** Parâmetros do benchmark da Tabela 1 de Meijaard et al. (2007). */
export const BENCHMARK: ParametrosWhipple = {
  w: 1.02, c: 0.08, lambda: Math.PI / 10, g: 9.81,
  rR: 0.3, mR: 2, IRxx: 0.0603, IRyy: 0.12,
  xB: 0.3, zB: -0.9, mB: 85, IBxx: 9.2, IByy: 11, IBzz: 2.8, IBxz: 2.4,
  xH: 0.9, zH: -0.7, mH: 4, IHxx: 0.05892, IHyy: 0.06, IHzz: 0.00708, IHxz: -0.00756,
  rF: 0.35, mF: 3, IFxx: 0.1405, IFyy: 0.28,
};

export function matrizes(p: ParametrosWhipple): { M: Mat2; C1: Mat2; K0: Mat2; K2: Mat2 } {
  const { w, c, lambda: lam } = p;
  const sl = Math.sin(lam), cl = Math.cos(lam);
  const IRzz = p.IRxx, IFzz = p.IFxx;
  const mT = p.mR + p.mB + p.mH + p.mF;
  const xT = (p.xB * p.mB + p.xH * p.mH + w * p.mF) / mT;
  const zT = (-p.rR * p.mR + p.zB * p.mB + p.zH * p.mH - p.rF * p.mF) / mT;
  const ITxx = p.IRxx + p.IBxx + p.IHxx + p.IFxx + p.mR * p.rR ** 2 + p.mB * p.zB ** 2 + p.mH * p.zH ** 2 + p.mF * p.rF ** 2;
  const ITxz = p.IBxz + p.IHxz - p.mB * p.xB * p.zB - p.mH * p.xH * p.zH + p.mF * w * p.rF;
  const ITzz = IRzz + p.IBzz + p.IHzz + IFzz + p.mB * p.xB ** 2 + p.mH * p.xH ** 2 + p.mF * w ** 2;
  const mA = p.mH + p.mF;
  const xA = (p.xH * p.mH + w * p.mF) / mA;
  const zA = (p.zH * p.mH - p.rF * p.mF) / mA;
  const IAxx = p.IHxx + p.IFxx + p.mH * (p.zH - zA) ** 2 + p.mF * (p.rF + zA) ** 2;
  const IAxz = p.IHxz - p.mH * (p.xH - xA) * (p.zH - zA) + p.mF * (w - xA) * (p.rF + zA);
  const IAzz = p.IHzz + IFzz + p.mH * (p.xH - xA) ** 2 + p.mF * (w - xA) ** 2;
  const uA = (xA - w - c) * cl - zA * sl;
  const IAll = mA * uA ** 2 + IAxx * sl ** 2 + 2 * IAxz * sl * cl + IAzz * cl ** 2;
  const IAlx = -mA * uA * zA + IAxx * sl + IAxz * cl;
  const IAlz = mA * uA * xA + IAxz * sl + IAzz * cl;
  const mu = (c / w) * cl;
  const SR = p.IRyy / p.rR, SF = p.IFyy / p.rF, ST = SR + SF;
  const SA = mA * uA + mu * mT * xT;
  const M: Mat2 = [[ITxx, IAlx + mu * ITxz], [IAlx + mu * ITxz, IAll + 2 * mu * IAlz + mu ** 2 * ITzz]];
  const K0: Mat2 = [[mT * zT, -SA], [-SA, -SA * sl]];
  const K2: Mat2 = [[0, ((ST - mT * zT) / w) * cl], [0, ((SA + SF * sl) / w) * cl]];
  const C1: Mat2 = [
    [0, mu * ST + SF * cl + (ITxz / w) * cl - mu * mT * zT],
    [-(mu * ST + SF * cl), (IAlz / w) * cl + mu * (SA + (ITzz / w) * cl)],
  ];
  return { M, C1, K0, K2 };
}

// ---------- autovalores: raízes de det(M s² + v C1 s + K) ----------
export type Complexo = [number, number];
const cmul = (a: Complexo, b: Complexo): Complexo => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const csub = (a: Complexo, b: Complexo): Complexo => [a[0] - b[0], a[1] - b[1]];
const cdiv = (a: Complexo, b: Complexo): Complexo => {
  const d = b[0] * b[0] + b[1] * b[1];
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
};

/** Coeficientes [c4, c3, c2, c1, c0] do polinômio característico na velocidade v. */
export function polinomio(m: ReturnType<typeof matrizes>, v: number, g: number): number[] {
  const q = (i: number, j: number) => [m.M[i][j], v * m.C1[i][j], g * m.K0[i][j] + v * v * m.K2[i][j]]; // s², s, 1
  const mult = (a: number[], b: number[]) => [a[0] * b[0], a[0] * b[1] + a[1] * b[0], a[0] * b[2] + a[1] * b[1] + a[2] * b[0], a[1] * b[2] + a[2] * b[1], a[2] * b[2]];
  const p1 = mult(q(0, 0), q(1, 1)), p2 = mult(q(0, 1), q(1, 0));
  return p1.map((x, i) => x - p2[i]);
}

/** Raízes de um polinômio por Durand–Kerner, ordenadas por parte real decrescente (depois imaginária). */
export function raizes(coef: number[]): Complexo[] {
  const n = coef.length - 1;
  const a = coef.map((c) => c / coef[0]);
  const avaliar = (z: Complexo): Complexo => {
    let r: Complexo = [1, 0];
    for (let i = 1; i <= n; i++) { r = cmul(r, z); r = [r[0] + a[i], r[1]]; }
    return r;
  };
  // Raio inicial pela cota de Cauchy, para o método convergir em escalas muito diferentes.
  const R = 1 + Math.max(...a.slice(1).map(Math.abs));
  let z: Complexo[] = Array.from({ length: n }, (_, k) => {
    const ang = (2 * Math.PI * k) / n + 0.4;
    return [R * Math.cos(ang), R * Math.sin(ang)] as Complexo;
  });
  for (let it = 0; it < 2000; it++) {
    let maxPasso = 0;
    z = z.map((zi, i) => {
      let den: Complexo = [1, 0];
      for (let j = 0; j < n; j++) if (j !== i) den = cmul(den, csub(zi, z[j]));
      const passo = cdiv(avaliar(zi), den);
      maxPasso = Math.max(maxPasso, Math.hypot(passo[0], passo[1]));
      return csub(zi, passo);
    });
    if (maxPasso < 1e-15 * R) break;
  }
  const limpo = z.map(([re, im]) => [re, Math.abs(im) < 1e-9 * Math.max(1, Math.abs(re)) ? 0 : im] as Complexo);
  return limpo.sort((p, q) => (Math.abs(q[0] - p[0]) > 1e-9 ? q[0] - p[0] : q[1] - p[1]));
}

export function autovalores(p: ParametrosWhipple, v: number): Complexo[] {
  return raizes(polinomio(matrizes(p), v, p.g));
}

const maiorReal = (p: ParametrosWhipple, v: number) => Math.max(...autovalores(p, v).map((r) => r[0]));

/** Faixa de velocidades em que todos os modos são estáveis: [weave, capsize], ou null se não houver. */
export function faixaEstavel(p: ParametrosWhipple, vMax = 15): { vWeave: number; vCapsize: number } | null {
  const passo = 0.05;
  let vA = NaN, vB = NaN;
  let anterior = maiorReal(p, 0);
  for (let v = passo; v <= vMax + 1e-9; v += passo) {
    const atual = maiorReal(p, v);
    if (Number.isNaN(vA) && anterior >= 0 && atual < 0) vA = biseccao(p, v - passo, v);
    else if (!Number.isNaN(vA) && anterior < 0 && atual >= 0) { vB = biseccao(p, v - passo, v); break; }
    anterior = atual;
  }
  if (Number.isNaN(vA)) return null;
  return { vWeave: vA, vCapsize: Number.isNaN(vB) ? Infinity : vB };
}

function biseccao(p: ParametrosWhipple, lo: number, hi: number): number {
  const sLo = Math.sign(maiorReal(p, lo));
  for (let i = 0; i < 100; i++) {
    const meio = 0.5 * (lo + hi);
    if (Math.sign(maiorReal(p, meio)) === sLo) lo = meio; else hi = meio;
  }
  return 0.5 * (lo + hi);
}

// ---------- simulação no tempo ----------
export interface AmostraWhipple { t: number; phi: number; delta: number; dphi: number; ddelta: number; torque: number }

/**
 * Resposta a um torque no guidão: pulso de amplitude T (N·m) entre t0 e t1, a partir da moto em pé.
 * Integração RK4 com passo dt. Devolve amostras a cada 10 ms.
 */
export function simular(p: ParametrosWhipple, v: number, T: number, t0: number, t1: number, tFim: number, dt: number, phi0 = 0): AmostraWhipple[] {
  const m = matrizes(p);
  const detM = m.M[0][0] * m.M[1][1] - m.M[0][1] * m.M[1][0];
  const Minv: Mat2 = [[m.M[1][1] / detM, -m.M[0][1] / detM], [-m.M[1][0] / detM, m.M[0][0] / detM]];
  const K = (i: number, j: number) => p.g * m.K0[i][j] + v * v * m.K2[i][j];
  const torque = (t: number) => (t >= t0 && t < t1 ? T : 0);
  const f = (t: number, y: number[]) => {
    const [phi, delta, dphi, ddelta] = y;
    const r0 = -v * (m.C1[0][0] * dphi + m.C1[0][1] * ddelta) - (K(0, 0) * phi + K(0, 1) * delta);
    const r1 = torque(t) - v * (m.C1[1][0] * dphi + m.C1[1][1] * ddelta) - (K(1, 0) * phi + K(1, 1) * delta);
    return [dphi, ddelta, Minv[0][0] * r0 + Minv[0][1] * r1, Minv[1][0] * r0 + Minv[1][1] * r1];
  };
  let y = [phi0, 0, 0, 0], t = 0, k = 0;
  const passoAmostra = Math.max(1, Math.round(0.01 / dt));
  const out: AmostraWhipple[] = [];
  const n = Math.round(tFim / dt);
  for (k = 0; k <= n; k++) {
    if (k % passoAmostra === 0) out.push({ t, phi: y[0], delta: y[1], dphi: y[2], ddelta: y[3], torque: torque(t) });
    const k1 = f(t, y);
    const k2 = f(t + dt / 2, y.map((yi, i) => yi + (dt / 2) * k1[i]));
    const k3 = f(t + dt / 2, y.map((yi, i) => yi + (dt / 2) * k2[i]));
    const k4 = f(t + dt, y.map((yi, i) => yi + dt * k3[i]));
    y = y.map((yi, i) => yi + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    t = (k + 1) * dt;
  }
  return out;
}
