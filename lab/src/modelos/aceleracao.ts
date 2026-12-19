// Modelo "aceleracao" (E005): arrancada em linha reta com trocas de marcha. Espelha ref/modelos/aceleracao.py.
// Uma massa só, carga quase estática (E001), três limites: motor, tração do pneu traseiro e empinar.
import { interpolar, type Trem } from './trem';

export interface EntradaAceleracao {
  g: number; massa: number; L: number; x: number; h: number;
  mu: number;                    // atrito de pico do pneu traseiro
  curva: [number, number][];     // torque do motor (N·m) por rotação (rad/s)
  omegaLimite: number;           // rad/s, corte de ignição
  omegaLargada: number;          // rad/s, rotação segurada na embreagem durante a largada
  trem: Trem;                    // raioRoda = raio de rolamento traseiro
  raioDianteiro: number;
  inerciaMotor: number; inerciaRodaD: number; inerciaRodaT: number;
  rho: number; cda: number; crr: number;
  tempoTroca: number;
  trocaEm: 'limite' | 'otima';
  dt: number; tMax: number;
}

export type Limitante = 'motor' | 'tracao' | 'empinar' | 'troca' | 'corte';

export interface Amostra { t: number; v: number; s: number; marcha: number; a: number; omegaMotor: number; limitante: Limitante }

export interface SaidaAceleracao {
  t60: number; t100: number; t400m: number; vFinal: number;
  amostras: Amostra[];
  trocas: { t: number; v: number; de: number }[];
}

function reducao(e: EntradaAceleracao, marcha: number) {
  return e.trem.primaria * e.trem.marchas[marcha - 1] * e.trem.final;
}

export function resistencia(e: EntradaAceleracao, v: number) {
  return 0.5 * e.rho * e.cda * v * v + e.crr * e.massa * e.g;
}

/** Força de tração que o motor entrega no solo numa marcha, sem limite de pneu. */
export function forcaMotor(e: EntradaAceleracao, marcha: number, v: number): { forca: number; omega: number; acoplado: boolean; corte: boolean } {
  const G = reducao(e, marcha);
  const omega = (v / e.trem.raioRoda) * G;
  if (marcha === 1 && omega < e.omegaLargada) {
    // Embreagem patinando: o motor fica na rotação de largada e não soma inércia.
    return { forca: (interpolar(e.curva, e.omegaLargada) * G * e.trem.eficiencia) / e.trem.raioRoda, omega: e.omegaLargada, acoplado: false, corte: false };
  }
  if (omega >= e.omegaLimite) return { forca: 0, omega, acoplado: true, corte: true };
  return { forca: (interpolar(e.curva, omega) * G * e.trem.eficiencia) / e.trem.raioRoda, omega, acoplado: true, corte: false };
}

function aceleracao(e: EntradaAceleracao, marcha: number, v: number, emTroca: boolean): { a: number; limitante: Limitante; omega: number } {
  const Fres = resistencia(e, v);
  const mRodas = e.inerciaRodaD / e.raioDianteiro ** 2 + e.inerciaRodaT / e.trem.raioRoda ** 2;
  if (emTroca) {
    const G = reducao(e, marcha);
    return { a: -Fres / (e.massa + mRodas), limitante: 'troca', omega: (v / e.trem.raioRoda) * G };
  }
  const fm = forcaMotor(e, marcha, v);
  const G = reducao(e, marcha);
  const mEq = e.massa + mRodas + (fm.acoplado ? (e.inerciaMotor * G * G) / e.trem.raioRoda ** 2 : 0);
  const aMotor = (fm.forca - Fres) / mEq;
  if (fm.corte) return { a: aMotor, limitante: 'corte', omega: fm.omega };
  // Tração: F ≤ μ·Fz_t, com Fz_t = m(g(L − x) + a·h)/L.
  const denom = mEq - (e.mu * e.massa * e.h) / e.L;
  const aTracao = denom > 0 ? ((e.mu * e.massa * e.g * (e.L - e.x)) / e.L - Fres) / denom : Infinity;
  const aEmpinar = (e.g * e.x) / e.h;
  let a = aMotor, limitante: Limitante = 'motor';
  if (aTracao < a) { a = aTracao; limitante = 'tracao'; }
  if (aEmpinar < a) { a = aEmpinar; limitante = 'empinar'; }
  return { a, limitante, omega: fm.omega };
}

export function arrancada(e: EntradaAceleracao): SaidaAceleracao {
  let t = 0, s = 0, v = 0, marcha = 1, fimTroca = -1;
  const amostras: Amostra[] = [];
  const trocas: { t: number; v: number; de: number }[] = [];
  let t60 = NaN, t100 = NaN, t400m = NaN;
  const passoAmostra = Math.max(1, Math.round(0.05 / e.dt));
  let k = 0;
  while (t < e.tMax - 1e-12) {
    const emTroca = fimTroca > 0 && t < fimTroca;
    const r0 = aceleracao(e, marcha, v, emTroca);
    if (k % passoAmostra === 0) amostras.push({ t, v, s, marcha, a: r0.a, omegaMotor: r0.omega, limitante: r0.limitante });
    // RK4 com a marcha e o estado de troca congelados no passo.
    const h = e.dt;
    const a1 = r0.a, v1 = v;
    const a2 = aceleracao(e, marcha, v + 0.5 * h * a1, emTroca).a, v2 = v + 0.5 * h * a1;
    const a3 = aceleracao(e, marcha, v + 0.5 * h * a2, emTroca).a, v3 = v + 0.5 * h * a2;
    const a4 = aceleracao(e, marcha, v + h * a3, emTroca).a, v4 = v + h * a3;
    const vNovo = Math.max(0, v + (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4));
    const sNovo = s + (h / 6) * (v1 + 2 * v2 + 2 * v3 + v4);
    const tNovo = t + h;
    if (Number.isNaN(t60) && vNovo >= 60 / 3.6) t60 = t + (h * (60 / 3.6 - v)) / (vNovo - v);
    if (Number.isNaN(t100) && vNovo >= 100 / 3.6) t100 = t + (h * (100 / 3.6 - v)) / (vNovo - v);
    if (Number.isNaN(t400m) && sNovo >= 402.336) t400m = t + (h * (402.336 - s)) / (sNovo - s);
    t = tNovo; s = sNovo; v = vNovo; k++;
    if (fimTroca > 0 && t >= fimTroca) { marcha++; fimTroca = -1; }
    // Decisão de troca (só fora de uma troca em andamento).
    if (fimTroca < 0 && marcha < 6) {
      const G = reducao(e, marcha);
      const omega = (v / e.trem.raioRoda) * G;
      let trocar = false;
      if (e.trocaEm === 'limite') trocar = omega >= 0.995 * e.omegaLimite;
      else if (omega > e.omegaLargada) trocar = forcaMotor(e, marcha + 1, v).forca >= forcaMotor(e, marcha, v).forca || omega >= 0.995 * e.omegaLimite;
      if (trocar) { trocas.push({ t, v, de: marcha }); fimTroca = t + e.tempoTroca; }
    }
  }
  return { t60, t100, t400m, vFinal: v, amostras, trocas };
}

/** Maior velocidade em que a força do motor ainda vence a resistência, olhando todas as marchas. */
export function velocidadeMaxima(e: EntradaAceleracao): { v: number; marcha: number; limitadaPeloCorte: boolean } {
  let melhor = { v: 0, marcha: 1, limitadaPeloCorte: false };
  for (let m = 1; m <= 6; m++) {
    const G = reducao(e, m);
    const vCorte = (e.omegaLimite / G) * e.trem.raioRoda * 0.999999;
    const saldo = (v: number) => forcaMotor(e, m, v).forca - resistencia(e, v);
    let v: number, corte = false;
    if (saldo(vCorte) >= 0) { v = vCorte; corte = true; }
    else {
      let hi = vCorte, lo = hi;
      while (lo > 0.5 && saldo(lo) < 0) lo -= 0.25;
      if (lo <= 0.5) continue;
      for (let i = 0; i < 80; i++) { const meio = 0.5 * (lo + hi); if (saldo(meio) >= 0) lo = meio; else hi = meio; }
      v = lo;
    }
    if (v > melhor.v) melhor = { v, marcha: m, limitadaPeloCorte: corte };
  }
  return melhor;
}

/** CdA que faz a velocidade máxima de equilíbrio bater com um valor medido (calibração). */
export function calibrarCda(e: EntradaAceleracao, vAlvo: number): number {
  let lo = 0.05, hi = 3;
  for (let i = 0; i < 100; i++) {
    const meio = 0.5 * (lo + hi);
    if (velocidadeMaxima({ ...e, cda: meio }).v > vAlvo) lo = meio; else hi = meio;
  }
  return 0.5 * (lo + hi);
}
