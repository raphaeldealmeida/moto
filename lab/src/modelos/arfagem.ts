// Modelo "arfagem" (E010, D3 plano): arfagem, agachamento e mergulho. Espelha ref/modelos/arfagem.py,
// na mesma ordem de contas (a comparação Python × TypeScript é de 1e-6).
// Corpos: suspenso (x, z, θ), balança com a roda traseira (α, revoluta no pivô) e garfo (s, prismático).
// Pneus só empurram (a roda pode sair do chão). A corrente puxa a roda na linha do trecho de cima e o quadro
// no pinhão; o freio dianteiro reage no garfo.

import { energia as energiaMono, torque as torqueMono, type Monoshock } from './monoshock';
export type V2 = [number, number];
export interface CenarioArfagem { tipo: 'arrancada' | 'freada'; forca: number; tSubida: number; t0: number }
export interface EntradaArfagem {
  g: number; L: number; Rt: number; Rd: number; M: number; I: number; mT: number; mD: number;
  G0: V2; bP: V2; bH: V2; bO: V2; Lb: number; al0: number; u0: V2; L0: number; rP: number; rC: number;
  kp: number; cp: number; kAl: number; cAl: number; alLivre: number; alMin: number; alMax: number; kBatAl: number;
  kF: number; cF: number; sLivre: number; sMin: number; sMax: number; kBatF: number;
  FzT0: number; FzD0: number; hTot: number; xTot: number; mTot: number; mu: number;
  cenario: CenarioArfagem; tFim: number; dt: number; amostra: number;
  traseira?: 'monoshock' | 'linear'; mono?: Monoshock;
}

const rot = (th: number, v: V2): V2 => { const c = Math.cos(th), s = Math.sin(th); return [c * v[0] - s * v[1], s * v[0] + c * v[1]]; };
const perp = (v: V2): V2 => [-v[1], v[0]];

export function resolver(A: number[][], b: number[]): number[] {
  const n = b.length, M = A.map((l, i) => [...l, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((l, i) => l[n] / l[i]);
}

/** Trecho de cima da corrente: ponto na coroa, ponto no pinhão, direção (coroa → pinhão) e normal. */
export function tangenteCorrente(A: V2, O: V2, rC: number, rP: number) {
  const dx = O[0] - A[0], dz = O[1] - A[1];
  const D = Math.hypot(dx, dz), ang = Math.atan2(dz, dx), psi = Math.asin((rC - rP) / D);
  const a = ang + Math.PI / 2 - psi;
  const n: V2 = [Math.cos(a), Math.sin(a)];
  const St: V2 = [A[0] + rC * n[0], A[1] + rC * n[1]], Sp: V2 = [O[0] + rP * n[0], O[1] + rP * n[1]];
  const ex = Sp[0] - St[0], ez = Sp[1] - St[1], k = Math.hypot(ex, ez);
  return { St, Sp, ec: [ex / k, ez / k] as V2, n };
}

export function comando(e: EntradaArfagem, t: number): number {
  const c = e.cenario;
  if (t <= c.t0) return 0;
  if (c.tSubida <= 0 || t >= c.t0 + c.tSubida) return c.forca;
  return (c.forca * (t - c.t0)) / c.tSubida;
}

function pontos(e: EntradaArfagem, q: number[]) {
  const [x, z, th, al, s] = q;
  const bA: V2 = [e.bP[0] - e.Lb * Math.cos(al), e.bP[1] - e.Lb * Math.sin(al)];
  const bF: V2 = [e.bH[0] - (e.L0 - s) * e.u0[0], e.bH[1] - (e.L0 - s) * e.u0[1]];
  const rA = rot(th, bA), rF = rot(th, bF), rO = rot(th, e.bO);
  return { bA, bF, A: [x + rA[0], z + rA[1]] as V2, F: [x + rF[0], z + rF[1]] as V2, O: [x + rO[0], z + rO[1]] as V2 };
}

export function forcas(e: EntradaArfagem, t: number, y: number[]) {
  const [, , th, al, , vx, vz, w, wal, vs] = y;
  const { bA, bF, A, F, O } = pontos(e, y.slice(0, 5));
  const rA = rot(th, bA), rF = rot(th, bF);
  const bAal: V2 = [e.Lb * Math.sin(al), -e.Lb * Math.cos(al)];
  const vA: V2 = [vx - w * rA[1] + rot(th, bAal)[0] * wal, vz + w * rA[0] + rot(th, bAal)[1] * wal];
  const ru = rot(th, e.u0);
  const vF: V2 = [vx - w * rF[1] + ru[0] * vs, vz + w * rF[0] + ru[1] * vs];
  const penT = e.Rt - A[1], penD = e.Rd - F[1];
  const FzT = penT > 0 ? Math.max(0, e.kp * penT - e.cp * vA[1]) : 0;
  const FzD = penD > 0 ? Math.max(0, e.kp * penD - e.cp * vF[1]) : 0;
  const cmd = comando(e, t);
  let FxT = 0, FxD = 0;
  if (e.cenario.tipo === 'arrancada') FxT = Math.min(cmd, e.mu * FzT);
  else FxD = -Math.min(cmd, e.mu * FzD);
  const { St, Sp, ec, n } = tangenteCorrente(A, O, e.rC, e.rP);
  const braco = n[0] * ec[1] - n[1] * ec[0];
  const T = FxT !== 0 ? (-A[1] * FxT) / (e.rC * braco) : 0;
  return { A, F, O, St, Sp, ec, FzT, FzD, FxT, FxD, T, penT, penD };
}

/** Torque da suspensão traseira na balança (sem os batentes): monoshock pela geometria, ou mola linear em α. */
export function molaTraseira(e: EntradaArfagem, al: number, wal: number): number {
  if (e.traseira === 'monoshock') return torqueMono(e.mono!, al, wal);
  return -e.kAl * (al - e.alLivre) - e.cAl * wal;
}

export function energiaTraseira(e: EntradaArfagem, al: number): number {
  if (e.traseira === 'monoshock') return energiaMono(e.mono!, al);
  return 0.5 * e.kAl * (al - e.alLivre) ** 2;
}

export function derivadas(e: EntradaArfagem, t: number, y: number[]): number[] {
  const [x, z, th, al, s, vx, vz, w, wal, vs] = y;
  const g = e.g;
  const { bA, bF, F } = pontos(e, y.slice(0, 5));
  const f = forcas(e, t, y);
  const rA = rot(th, bA), rF = rot(th, bF);
  const bAal: V2 = [e.Lb * Math.sin(al), -e.Lb * Math.cos(al)];
  const bAalal: V2 = [e.Lb * Math.cos(al), e.Lb * Math.sin(al)];
  const rAal = rot(th, bAal), rAalal = rot(th, bAalal);
  const ru = rot(th, e.u0);
  const pA = perp(rA), pF = perp(rF);
  const JA = [[1, 0, pA[0], rAal[0], 0], [0, 1, pA[1], rAal[1], 0]];
  const JF = [[1, 0, pF[0], 0, ru[0]], [0, 1, pF[1], 0, ru[1]]];
  const pAal = perp(rAal), pu = perp(ru);
  const aA = [0, 1].map((i) => -w * w * rA[i] + 2 * w * wal * pAal[i] + rAalal[i] * wal * wal);
  const aF = [0, 1].map((i) => -w * w * rF[i] + 2 * w * vs * pu[i]);
  const Mm = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0]);
  Mm[0][0] += e.M; Mm[1][1] += e.M; Mm[2][2] += e.I;
  for (const [J, m] of [[JA, e.mT], [JF, e.mD]] as [number[][], number][])
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) Mm[i][j] += m * (J[0][i] * J[0][j] + J[1][i] * J[1][j]);
  const Q = [0, 0, 0, 0, 0];
  Q[1] += -e.M * g;
  const aplicar = (J: number[][], Fv: V2) => { for (let i = 0; i < 5; i++) Q[i] += J[0][i] * Fv[0] + J[1][i] * Fv[1]; };
  aplicar(JA, [f.FxT - e.mT * aA[0], f.FzT - e.mT * g - e.mT * aA[1]]);
  aplicar(JA, [f.T * f.ec[0], f.T * f.ec[1]]);
  const rSp: V2 = [f.Sp[0] - x, f.Sp[1] - z];
  aplicar([[1, 0, -rSp[1], 0, 0], [0, 1, rSp[0], 0, 0]], [-f.T * f.ec[0], -f.T * f.ec[1]]);
  aplicar(JF, [-e.mD * aF[0], -e.mD * g - e.mD * aF[1]]);
  const rC: V2 = [F[0] - x, -z];
  aplicar([[1, 0, -rC[1], 0, ru[0]], [0, 1, rC[0], 0, ru[1]]], [f.FxD, f.FzD]);
  Q[3] += molaTraseira(e, al, wal);
  if (al < e.alMin) Q[3] += e.kBatAl * (e.alMin - al);
  if (al > e.alMax) Q[3] -= e.kBatAl * (al - e.alMax);
  Q[4] += -e.kF * (s - e.sLivre) - e.cF * vs;
  if (s < e.sMin) Q[4] += e.kBatF * (e.sMin - s);
  if (s > e.sMax) Q[4] -= e.kBatF * (s - e.sMax);
  return [vx, vz, w, wal, vs, ...resolver(Mm, Q)];
}

export function estadoInicial(e: EntradaArfagem): number[] {
  const dT = e.FzT0 / e.kp, dD = e.FzD0 / e.kp;
  const th = -(dD - dT) / e.L;
  const xg = e.G0[0];
  const zg = e.G0[1] - dT - ((dD - dT) * xg) / e.L;
  const q = [xg, zg, th, e.al0, 0];
  // Newton em z, θ, α e s (x não tem força que o segure): acelerações nulas, velocidades nulas, sem entrada.
  for (let it = 0; it < 30; it++) {
    const f0 = derivadas(e, 0, [...q, 0, 0, 0, 0, 0]).slice(6);
    const J = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    for (let j = 0; j < 4; j++) {
      const h = 1e-7, qh = [...q];
      qh[j + 1] += h;
      const fh = derivadas(e, 0, [...qh, 0, 0, 0, 0, 0]).slice(6);
      for (let i = 0; i < 4; i++) J[i][j] = (fh[i] - f0[i]) / h;
    }
    const d = resolver(J, f0.map((v) => -v));
    for (let i = 0; i < 4; i++) q[i + 1] += d[i];
    if (Math.max(...d.map(Math.abs)) < 1e-14) break;
  }
  return [...q, 0, 0, 0, 0, 0];
}

export function energia(e: EntradaArfagem, y: number[]): number {
  const [, z, th, al, s, vx, vz, w, wal, vs] = y;
  const { bA, bF, A, F } = pontos(e, y.slice(0, 5));
  const rA = rot(th, bA), rF = rot(th, bF);
  const rAal = rot(th, [e.Lb * Math.sin(al), -e.Lb * Math.cos(al)]);
  const ru = rot(th, e.u0);
  const vA = [vx - w * rA[1] + rAal[0] * wal, vz + w * rA[0] + rAal[1] * wal];
  const vF = [vx - w * rF[1] + ru[0] * vs, vz + w * rF[0] + ru[1] * vs];
  let K = 0.5 * e.M * (vx * vx + vz * vz) + 0.5 * e.I * w * w;
  K += 0.5 * e.mT * (vA[0] ** 2 + vA[1] ** 2) + 0.5 * e.mD * (vF[0] ** 2 + vF[1] ** 2);
  let U = e.g * (e.M * z + e.mT * A[1] + e.mD * F[1]);
  U += energiaTraseira(e, al) + 0.5 * e.kF * (s - e.sLivre) ** 2;
  for (const pen of [e.Rt - A[1], e.Rd - F[1]]) if (pen > 0) U += 0.5 * e.kp * pen * pen;
  return K + U;
}

export interface SerieArfagem { t: number[]; theta: number[]; compT: number[]; compD: number[]; FzT: number[]; FzD: number[]; T: number[]; ax: number[] }
export interface ResumoArfagem {
  thetaMax: number; thetaMin: number; compTMax: number; compTMin: number; compDMax: number; compDMin: number;
  FzTMin: number; FzDMin: number; thetaFim: number; compTFim: number; compDFim: number; FzTFim: number; FzDFim: number; TFim: number;
}
export interface SaidaArfagem { serie: SerieArfagem; resumo: ResumoArfagem; final: number[]; estados: number[][] }

export function simular(e: EntradaArfagem, y0?: number[]): SaidaArfagem {
  let y = y0 ? [...y0] : estadoInicial(e);
  const dt = e.dt, n = Math.round(e.tFim / e.dt), t0 = e.cenario.t0;
  let ref: number[] | null = null;
  const out: SerieArfagem = { t: [], theta: [], compT: [], compD: [], FzT: [], FzD: [], T: [], ax: [] };
  const estados: number[][] = [];
  const r: Record<string, number> = {
    thetaMax: -Infinity, thetaMin: Infinity, compTMax: -Infinity, compTMin: Infinity,
    compDMax: -Infinity, compDMin: Infinity, FzTMin: Infinity, FzDMin: Infinity,
  };
  let t = 0, vxAnt = 0;
  for (let k = 0; k <= n; k++) {
    if (ref === null && t >= t0 - 1e-12) ref = [...y];
    if (k % e.amostra === 0 || k === n) {
      const f = forcas(e, t, y);
      const rr = ref ?? y;
      const th = y[2] - rr[2];
      const cT = (rr[3] - y[3]) * e.Lb * Math.cos(e.al0);
      const cD = y[4] - rr[4];
      const ax = k > 0 ? (y[5] - vxAnt) / (dt * e.amostra) : 0;
      vxAnt = y[5];
      out.t.push(t); out.theta.push(th); out.compT.push(cT); out.compD.push(cD);
      out.FzT.push(f.FzT); out.FzD.push(f.FzD); out.T.push(f.T); out.ax.push(ax);
      estados.push([...y]);
      if (t >= t0) {
        r.thetaMax = Math.max(r.thetaMax, th); r.thetaMin = Math.min(r.thetaMin, th);
        r.compTMax = Math.max(r.compTMax, cT); r.compTMin = Math.min(r.compTMin, cT);
        r.compDMax = Math.max(r.compDMax, cD); r.compDMin = Math.min(r.compDMin, cD);
        r.FzTMin = Math.min(r.FzTMin, f.FzT); r.FzDMin = Math.min(r.FzDMin, f.FzD);
      }
    }
    if (k === n) break;
    const k1 = derivadas(e, t, y);
    const k2 = derivadas(e, t + dt / 2, y.map((v, i) => v + (dt / 2) * k1[i]));
    const k3 = derivadas(e, t + dt / 2, y.map((v, i) => v + (dt / 2) * k2[i]));
    const k4 = derivadas(e, t + dt, y.map((v, i) => v + dt * k3[i]));
    y = y.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    t = (k + 1) * dt;
  }
  const f = forcas(e, t, y);
  const resumo = {
    ...r, thetaFim: out.theta[out.theta.length - 1], compTFim: out.compT[out.compT.length - 1], compDFim: out.compD[out.compD.length - 1],
    FzTFim: f.FzT, FzDFim: f.FzD, TFim: f.T,
  } as ResumoArfagem;
  return { serie: out, resumo, final: y, estados };
}

/** Pontos do desenho (quadro, eixos, pivô, pinhão, cabeça do garfo, CG) num estado. */
export function geometriaNoEstado(e: EntradaArfagem, y: number[]) {
  const [x, z, th] = y;
  const { A, F, O } = pontos(e, y.slice(0, 5));
  const P = rot(th, e.bP), H = rot(th, e.bH);
  return { A, F, O, P: [x + P[0], z + P[1]] as V2, H: [x + H[0], z + H[1]] as V2, G: [x, z] as V2 };
}

export function antiAgachamento(e: EntradaArfagem) {
  const { A, O } = pontos(e, [e.G0[0], e.G0[1], 0, e.al0, 0]);
  const P: V2 = [e.G0[0] + e.bP[0], e.G0[1] + e.bP[1]];
  const { St, ec } = tangenteCorrente(A, O, e.rC, e.rP);
  const d1: V2 = [A[0] - P[0], A[1] - P[1]];
  const den = d1[0] * ec[1] - d1[1] * ec[0];
  const a = ((St[0] - P[0]) * ec[1] - (St[1] - P[1]) * ec[0]) / den;
  const X: V2 = [P[0] + a * d1[0], P[1] + a * d1[1]];
  const C: V2 = [A[0], 0];
  const inclinacao = (X[1] - C[1]) / (X[0] - C[0]);
  return { porcento: (100 * inclinacao) / (e.hTot / e.L), cruzamento: X, inclinacao };
}
