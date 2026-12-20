// E011 · D3 em 3D: moto inteira, não linear, com direção revoluta, balança, garfo e pneus.
// Espelho de ref/modelos/moto3d.py (lá estão as convenções e a derivação): mesma conta, na mesma ordem.
import { energiaTraseira, molaTraseira as molaT, resolver, type EntradaArfagem } from './arfagem';
import { autovalores } from './autoval';
import type { Monoshock } from './monoshock';
import type { ParametrosWhipple } from './whipple';

export type V3 = [number, number, number];
type M3 = [V3, V3, V3];
export const NQ = 9, NU = 11, NY = NQ + NU + 2;

export interface CenarioMoto3d { torque: number; t0: number; duracao: number }
export interface EntradaMoto3d {
  g: number; rR: number; rF: number; rcR: number; rcF: number;
  mB: number; bG: V3; IB: number[][]; mH: number; bGH_S: V3; IH: number[][];
  mR: number; IRd: number; IRp: number; mF: number; IFd: number; IFp: number;
  bP: V3; Lb: number; al0: number; u0: V3; bS: V3; bF_S: V3; bSp: V3;
  kAl: number; cAl: number; alLivre: number; alMin: number; alMax: number; kBatAl: number;
  traseira?: 'monoshock' | 'linear'; mono?: Monoshock;
  kF: number; cF: number; sLivre: number; sMin: number; sMax: number; kBatF: number;
  kp: number; cp: number; Ca: number; Ck: number; Cg: number; sigma: number; mu: number; vEps: number;
  cDir: number; Kv: number; vRef: number; FzT0: number; FzD0: number; mTot?: number;
  cenario: CenarioMoto3d; phiQueda: number; tFim: number; dt: number; amostra: number;
}

const soma = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const esc = (k: number, a: V3): V3 => [k * a[0], k * a[1], k * a[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norma = (a: V3) => Math.sqrt(dot(a, a));
const mv = (R: number[][], v: V3): V3 => [
  R[0][0] * v[0] + R[0][1] * v[1] + R[0][2] * v[2],
  R[1][0] * v[0] + R[1][1] * v[1] + R[1][2] * v[2],
  R[2][0] * v[0] + R[2][1] * v[1] + R[2][2] * v[2],
];
const mm = (A: number[][], B: number[][]): M3 =>
  [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j])) as M3;
const tr = (A: number[][]): M3 => [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[j][i])) as M3;
const rz = (a: number): M3 => { const c = Math.cos(a), s = Math.sin(a); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
const rx = (a: number): M3 => { const c = Math.cos(a), s = Math.sin(a); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
const ry = (a: number): M3 => { const c = Math.cos(a), s = Math.sin(a); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
export function rotEixo(u: V3, a: number): M3 {
  const c = Math.cos(a), s = Math.sin(a), C = 1 - c, [x, y, z] = u;
  return [
    [c + x * x * C, x * y * C - z * s, x * z * C + y * s],
    [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
    [z * x * C - y * s, z * y * C + x * s, c + z * z * C],
  ];
}
const EX: V3 = [1, 0, 0], EY: V3 = [0, 1, 0], EZ: V3 = [0, 0, 1];
export { soma, sub, esc, cruz, norma, mv, mm };

export function comando(e: EntradaMoto3d, t: number): number {
  const c = e.cenario;
  if (t < c.t0) return 0;
  if (c.duracao > 0 && t >= c.t0 + c.duracao) return 0;
  return c.torque;
}

type Cols = V3[];
const zeros = (): Cols => Array.from({ length: NU }, () => [0, 0, 0] as V3);
const copia = (c: Cols): Cols => c.map((v) => [v[0], v[1], v[2]] as V3);

export interface Cinematica {
  R: M3; Rd: M3; u: V3; S: V3; P: V3; O: V3;
  G: V3; JvG: Cols; JwB: Cols; GH: V3; JvGH: Cols; JwH: Cols;
  A: V3; JvA: Cols; JwR: Cols; eixoR: V3; F: V3; JvF: Cols; JwF: Cols; eixoF: V3; Sp: V3; JvSp: Cols;
}

export function cinematica(e: EntradaMoto3d, q: number[]): Cinematica {
  const [x, y, z, psi, phi, th, al, de, s] = q;
  const O: V3 = [x, y, z];
  const Rz = rz(psi);
  const Rzx = mm(Rz, rx(phi));
  const R = mm(Rzx, ry(-th));
  const aPsi = EZ, aPhi = mv(Rz, EX), aTh = esc(-1, mv(Rzx, EY));
  const w = (pb: V3) => soma(O, mv(R, pb));
  const jvQuadro = (p: V3): Cols => {
    const cols = zeros();
    cols[0] = [...EX]; cols[1] = [...EY]; cols[2] = [...EZ];
    const r = sub(p, O);
    cols[3] = cruz(aPsi, r); cols[4] = cruz(aPhi, r); cols[5] = cruz(aTh, r);
    return cols;
  };
  const jwQuadro = zeros();
  jwQuadro[3] = [...aPsi]; jwQuadro[4] = [...aPhi]; jwQuadro[5] = [...aTh];

  const P = w(e.bP);
  const aAl = esc(-1, mv(R, EY));
  const bA: V3 = [e.bP[0] - e.Lb * Math.cos(al), 0, e.bP[2] - e.Lb * Math.sin(al)];
  const A = w(bA);
  const JvA = jvQuadro(A);
  JvA[6] = cruz(aAl, sub(A, P));
  const eixoR = mv(R, EY);
  const JwR = copia(jwQuadro);
  JwR[6] = [...aAl]; JwR[9] = [...eixoR];

  const Rd = rotEixo(e.u0, de);
  const u = mv(R, e.u0);
  const S = w(e.bS);
  const JwH = copia(jwQuadro);
  JwH[7] = [...u];
  const jvDirecao = (pbRel: V3): [V3, Cols] => {
    const p = soma(S, mv(R, mv(Rd, pbRel)));
    const cols = jvQuadro(p);
    cols[7] = cruz(u, sub(p, S));
    return [p, cols];
  };
  const [GH, JvGH] = jvDirecao(e.bGH_S);
  const [F, JvF] = jvDirecao(soma(e.bF_S, esc(s, e.u0)));
  JvF[8] = [...u];
  const eixoF = mv(R, mv(Rd, EY));
  const JwF = copia(JwH);
  JwF[10] = [...eixoF];
  const G = w(e.bG);
  const Sp = w(e.bSp);
  return { R, Rd, u, S, P, O, G, JvG: jvQuadro(G), JwB: jwQuadro, GH, JvGH, JwH, A, JvA, JwR, eixoR, F, JvF, JwF, eixoF, Sp, JvSp: jvQuadro(Sp) };
}

function prodCols(cols: Cols, u: number[]): V3 {
  const r: V3 = [0, 0, 0];
  for (let j = 0; j < NU; j++) {
    if (u[j] !== 0) {
      const c = cols[j];
      r[0] += c[0] * u[j]; r[1] += c[1] * u[j]; r[2] += c[2] * u[j];
    }
  }
  return r;
}

export function contato(C: V3, eixo: V3, r: number, rc: number): V3 {
  const k = dot(EZ, eixo);
  let d = sub(esc(k, eixo), EZ);
  d = esc(1 / norma(d), d);
  return soma(soma(C, esc(r - rc, d)), esc(-rc, EZ));
}

export interface Pneu { P: V3; J: Cols; F: V3; N: number; Fx: number; Fy: number; dFy: number; gama: number; V: number; deriva: number }

function pneu(e: EntradaMoto3d, lado: 'T' | 'D', C: V3, JvC: Cols, Jw: Cols, eixo: V3, u: number[], Fy: number): Pneu {
  const [r, rc] = lado === 'T' ? [e.rR, e.rcR] : [e.rF, e.rcF];
  let Pc = contato(C, eixo, r, rc);
  const pen = -Pc[2];
  Pc = [Pc[0], Pc[1], 0];
  const rel = sub(Pc, C);
  const Jc = JvC.map((c, j) => soma(c, cruz(Jw[j], rel)));
  const vP = prodCols(Jc, u), vC = prodCols(JvC, u);
  let t = cruz(eixo, EZ);
  t = esc(1 / norma(t), t);
  const l = cruz(EZ, t);
  let N = 0;
  if (pen > 0) N = Math.max(0, e.kp * pen - e.cp * vP[2]);
  const V = Math.abs(dot(vC, t));
  const Vd = Math.max(V, e.vEps);
  const vx = dot(vP, t), vy = dot(vP, l);
  const gama = Math.asin(Math.max(-1, Math.min(1, dot(eixo, EZ))));
  let Fx = (-e.Ck * N * vx) / Vd;
  let FySs = -N * ((e.Ca * vy) / Vd + e.Cg * gama);
  const lim = e.mu * N;
  FySs = Math.max(-lim, Math.min(lim, FySs));
  const dFy = (Vd / e.sigma) * (FySs - Fy);
  let Fyu = Fy;
  const tot = Math.hypot(Fx, Fyu);
  if (tot > lim && tot > 0) { const f = lim / tot; Fx *= f; Fyu *= f; }
  const Fv = soma(soma(esc(N, EZ), esc(Fx, t)), esc(Fyu, l));
  return { P: Pc, J: Jc, F: Fv, N, Fx, Fy: Fyu, dFy, gama, V, deriva: vy / Vd };
}

function tensor(Id: number, Ip: number, eixo: V3): M3 {
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => Id * (i === j ? 1 : 0) + (Ip - Id) * eixo[i] * eixo[j])) as M3;
}

type Corpo = [number, Cols, Cols, M3];
function corpos(e: EntradaMoto3d, k: Cinematica): Corpo[] {
  const IB = mm(mm(k.R, e.IB), tr(k.R));
  const RH = mm(k.R, k.Rd);
  const IH = mm(mm(RH, e.IH), tr(RH));
  return [
    [e.mB, k.JvG, k.JwB, IB],
    [e.mH, k.JvGH, k.JwH, IH],
    [e.mR, k.JvA, k.JwR, tensor(e.IRd, e.IRp, k.eixoR)],
    [e.mF, k.JvF, k.JwF, tensor(e.IFd, e.IFp, k.eixoF)],
  ];
}

function vies(e: EntradaMoto3d, q: number[], u: number[], h = 1e-6): [V3, V3][] {
  const qd = u.slice(0, NQ);
  const kp = cinematica(e, q.map((v, i) => v + h * qd[i]));
  const km = cinematica(e, q.map((v, i) => v - h * qd[i]));
  const cp = corpos(e, kp), cm = corpos(e, km);
  const out: [V3, V3][] = [];
  for (let b = 0; b < 4; b++) {
    const av = esc(0.5 / h, sub(prodCols(cp[b][1], u), prodCols(cm[b][1], u)));
    const aw = esc(0.5 / h, sub(prodCols(cp[b][2], u), prodCols(cm[b][2], u)));
    out.push([av, aw]);
  }
  return out;
}

export function molaTraseira(e: EntradaMoto3d, al: number, wal: number): number {
  let Q = molaT(e as unknown as EntradaArfagem, al, wal);
  if (al < e.alMin) Q += e.kBatAl * (e.alMin - al);
  if (al > e.alMax) Q -= e.kBatAl * (al - e.alMax);
  return Q;
}

export function molaDianteira(e: EntradaMoto3d, s: number, vs: number): number {
  let Q = -e.kF * (s - e.sLivre) - e.cF * vs;
  if (s < e.sMin) Q += e.kBatF * (e.sMin - s);
  if (s > e.sMax) Q -= e.kBatF * (s - e.sMax);
  return Q;
}

export function forcas(e: EntradaMoto3d, t: number, y: number[]): [Cinematica, Pneu, Pneu] {
  const q = y.slice(0, NQ), u = y.slice(NQ, NQ + NU), Fy = y.slice(NQ + NU);
  const k = cinematica(e, q);
  return [k, pneu(e, 'T', k.A, k.JvA, k.JwR, k.eixoR, u, Fy[0]), pneu(e, 'D', k.F, k.JvF, k.JwF, k.eixoF, u, Fy[1])];
}

export function sistema(e: EntradaMoto3d, t: number, y: number[]): [number[][], number[], Pneu, Pneu] {
  const q = y.slice(0, NQ), u = y.slice(NQ, NQ + NU);
  const [k, pT, pD] = forcas(e, t, y);
  const cs = corpos(e, k);
  const vs = vies(e, q, u);
  const g = e.g;
  const Mm = Array.from({ length: NU }, () => new Array(NU).fill(0));
  const Q = new Array(NU).fill(0);
  cs.forEach(([m, Jv, Jw, I], b) => {
    const [av, aw] = vs[b];
    const w = prodCols(Jw, u);
    const Iw = mv(I, w);
    const IJw = Jw.map((c) => mv(I, c));
    for (let i = 0; i < NU; i++) {
      for (let j = i; j < NU; j++) {
        const v = m * dot(Jv[i], Jv[j]) + dot(Jw[i], IJw[j]);
        Mm[i][j] += v;
        if (j !== i) Mm[j][i] += v;
      }
    }
    const Fb = soma(esc(-m * g, EZ), esc(-m, av));
    const Tb = esc(-1, soma(mv(I, aw), cruz(w, Iw)));
    for (let i = 0; i < NU; i++) Q[i] += dot(Jv[i], Fb) + dot(Jw[i], Tb);
  });
  for (const p of [pT, pD]) for (let i = 0; i < NU; i++) Q[i] += dot(p.J[i], p.F);
  Q[6] += molaTraseira(e, q[6], u[6]);
  Q[8] += molaDianteira(e, q[8], u[8]);
  Q[7] += comando(e, t) - e.cDir * u[7];
  if (e.Kv > 0) {
    const tf = cruz(k.eixoR, EZ);
    const vfrente = dot(prodCols(k.JvA, u), tf) / Math.max(1e-9, norma(tf));
    const tau = e.Kv * (e.vRef - vfrente);
    Q[9] += tau;
    Q[6] += tau;
  }
  return [Mm, Q, pT, pD];
}

export function derivadas(e: EntradaMoto3d, t: number, y: number[]): number[] {
  const [Mm, Q, pT, pD] = sistema(e, t, y);
  const acc = resolver(Mm, Q);
  return [...y.slice(NQ, NQ + NQ), ...acc, pT.dFy, pD.dFy];
}

const zerosU = () => new Array(NU + 2).fill(0);

const cacheEstatico = new WeakMap<EntradaMoto3d, number[]>();

export function estadoInicial(e0: EntradaMoto3d, v = 0): number[] {
  // O equilíbrio parado não depende de v: guarda por entrada (a varredura de velocidades reusa).
  let q = cacheEstatico.get(e0);
  if (!q) { q = estatico(e0); cacheEstatico.set(e0, q); }
  q = [...q];
  const u = new Array(NU).fill(0);
  if (v !== 0) {
    const k = cinematica(e0, q);
    u[0] = v; u[9] = v / k.A[2]; u[10] = v / k.F[2];
  }
  return [...q, ...u, 0, 0];
}

function estatico(e0: EntradaMoto3d): number[] {
  const q = [0, 0, e0.rR - e0.FzT0 / e0.kp, 0, 0, 0, e0.al0, 0, 0];
  const e = { ...e0, Kv: 0 };
  const idx = [2, 5, 6, 8];
  for (let it = 0; it < 40; it++) {
    const Q0 = sistema(e, 0, [...q, ...zerosU()])[1];
    const r0 = idx.map((i) => Q0[i]);
    const J = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    for (let j = 0; j < 4; j++) {
      const qh = [...q];
      qh[idx[j]] += 1e-8;
      const Qh = sistema(e, 0, [...qh, ...zerosU()])[1];
      for (let i = 0; i < 4; i++) J[i][j] = (Qh[idx[i]] - r0[i]) / 1e-8;
    }
    const d = resolver(J, r0.map((x) => -x));
    for (let i = 0; i < 4; i++) q[idx[i]] += d[i];
    if (Math.max(...d.map(Math.abs)) < 1e-14) break;
  }
  return q;
}

export function energia(e: EntradaMoto3d, y: number[]): number {
  const q = y.slice(0, NQ), u = y.slice(NQ, NQ + NU);
  const k = cinematica(e, q);
  let E = 0;
  for (const [m, Jv, Jw, I] of corpos(e, k)) {
    const v = prodCols(Jv, u), w = prodCols(Jw, u);
    E += 0.5 * m * dot(v, v) + 0.5 * dot(w, mv(I, w));
  }
  E += e.g * (e.mB * k.G[2] + e.mH * k.GH[2] + e.mR * k.A[2] + e.mF * k.F[2]);
  E += energiaTraseira(e as unknown as EntradaArfagem, q[6]) + 0.5 * e.kF * (q[8] - e.sLivre) ** 2;
  for (const [C, eixo, r, rc] of [[k.A, k.eixoR, e.rR, e.rcR], [k.F, k.eixoF, e.rF, e.rcF]] as [V3, V3, number, number][]) {
    const pen = -contato(C, eixo, r, rc)[2];
    if (pen > 0) E += 0.5 * e.kp * pen * pen;
  }
  return E;
}

export function passoRk4(e: EntradaMoto3d, t: number, y: number[], dt: number): number[] {
  const k1 = derivadas(e, t, y);
  const k2 = derivadas(e, t + dt / 2, y.map((v, i) => v + (dt / 2) * k1[i]));
  const k3 = derivadas(e, t + dt / 2, y.map((v, i) => v + (dt / 2) * k2[i]));
  const k4 = derivadas(e, t + dt, y.map((v, i) => v + dt * k3[i]));
  return y.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

export const NOMES_SERIE = ['t', 'x', 'y', 'psi', 'phi', 'delta', 'theta', 'v', 'FzT', 'FzD', 'FyT', 'FyD', 'torque'] as const;
export type SerieMoto3d = Record<(typeof NOMES_SERIE)[number], number[]>;
export interface ResumoMoto3d {
  phiMax: number; deltaMax: number; FzMin: number; caiu: boolean; tCaiu: number | null;
  phiFim: number; deltaFim: number; psiFim: number; vFim: number; yFim: number; xFim: number;
}
export interface SaidaMoto3d { serie: SerieMoto3d; resumo: ResumoMoto3d; final: number[]; estados: number[][] }

export function simular(e: EntradaMoto3d, y0?: number[]): SaidaMoto3d {
  let y = y0 ? [...y0] : estadoInicial(e, e.vRef);
  const dt = e.dt, n = Math.round(e.tFim / e.dt);
  const out = Object.fromEntries(NOMES_SERIE.map((k) => [k, [] as number[]])) as SerieMoto3d;
  const estados: number[][] = [];
  let t = 0;
  const r = { phiMax: 0, deltaMax: 0, FzMin: Infinity, caiu: false, tCaiu: null as number | null };
  for (let i = 0; i <= n; i++) {
    if (i % e.amostra === 0 || i === n) {
      const [, pT, pD] = forcas(e, t, y);
      const v = Math.hypot(y[NQ], y[NQ + 1]);
      const vals = [t, y[0], y[1], y[3], y[4], y[7], y[5], v, pT.N, pD.N, pT.Fy, pD.Fy, comando(e, t)];
      NOMES_SERIE.forEach((k, j) => out[k].push(vals[j]));
      estados.push([...y]);
      r.phiMax = Math.max(r.phiMax, Math.abs(y[4]));
      r.deltaMax = Math.max(r.deltaMax, Math.abs(y[7]));
      r.FzMin = Math.min(r.FzMin, pT.N, pD.N);
    }
    if (Math.abs(y[4]) > e.phiQueda) { r.caiu = true; r.tCaiu = t; break; }
    if (i === n) break;
    y = passoRk4(e, t, y, dt);
    t = (i + 1) * dt;
  }
  return {
    serie: out, final: y, estados,
    resumo: { ...r, phiFim: y[4], deltaFim: y[7], psiFim: y[3], vFim: Math.hypot(y[NQ], y[NQ + 1]), yFim: y[1], xFim: y[0] },
  };
}

export const IDX_LIN = [2, 3, 4, 5, 6, 7, 8, ...Array.from({ length: NY - NQ }, (_, i) => NQ + i)];
export const IDX_LATERAL = [3, 4, 7, NQ + 1, NQ + 3, NQ + 4, NQ + 7, NQ + NU, NQ + NU + 1];

export function jacobiana(e: EntradaMoto3d, y: number[], h = 1e-6): number[][] {
  const n = IDX_LIN.length;
  const A = Array.from({ length: n }, () => new Array(n).fill(0));
  IDX_LIN.forEach((sj, j) => {
    const passo = h * Math.max(1, Math.abs(y[sj]));
    const yp = [...y], ym = [...y];
    yp[sj] += passo; ym[sj] -= passo;
    const fp = derivadas(e, 0, yp), fm = derivadas(e, 0, ym);
    IDX_LIN.forEach((si, i) => { A[i][j] = (fp[si] - fm[si]) / (2 * passo); });
  });
  return A;
}

export function autovaloresReta(e: EntradaMoto3d, v: number): [number, number][] {
  const y = estadoInicial(e, v);
  return autovalores(jacobiana({ ...e, Kv: 0 }, y));
}

export function autovaloresLaterais(e: EntradaMoto3d, v: number): [number, number][] {
  const y = estadoInicial(e, v);
  const A = jacobiana({ ...e, Kv: 0 }, y);
  const pos = IDX_LATERAL.map((i) => IDX_LIN.indexOf(i));
  return autovalores(pos.map((i) => pos.map((j) => A[i][j])));
}

export interface Modo { re: number; f: number }
export interface Modos { v: number; autovalores: [number, number][]; capsize: Modo | null; weave: Modo | null; wobble: Modo | null }

export function modos(e: EntradaMoto3d, v: number): Modos {
  const ev = autovaloresLaterais(e, v);
  const cplx = ev.filter((p) => p[1] > 1e-6 && p[1] < 2 * Math.PI * 20).sort((a, b) => a[1] - b[1]);
  const reais = ev.filter((p) => Math.abs(p[1]) <= 1e-6 && Math.abs(p[0]) > 1e-7).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]));
  return {
    v, autovalores: ev,
    capsize: reais.length ? { re: reais[0][0], f: 0 } : null,
    weave: cplx.length ? { re: cplx[0][0], f: cplx[0][1] / (2 * Math.PI) } : null,
    wobble: cplx.length > 1 ? { re: cplx[cplx.length - 1][0], f: cplx[cplx.length - 1][1] / (2 * Math.PI) } : null,
  };
}

export function varredura(e: EntradaMoto3d, vs: number[]): Modos[] {
  return vs.map((v) => modos(e, v));
}

export function limiar(e: EntradaMoto3d, modo: 'capsize' | 'weave' | 'wobble', v0: number, v1: number, n = 40): number | null {
  const f = (v: number) => modos(e, v)[modo]!.re;
  const a = f(v0), b = f(v1);
  if (a * b > 0) return null;
  let lo = v0, hi = v1;
  for (let i = 0; i < n; i++) {
    const m = 0.5 * (lo + hi);
    if (f(m) * a > 0) lo = m; else hi = m;
  }
  return 0.5 * (lo + hi);
}

/** A moto do benchmark de Meijaard et al. (2007) no modelo 3D (suspensão travada, pneus quase rígidos). */
export function entradaBenchmark(p: ParametrosWhipple): EntradaMoto3d {
  const { rR, rF, w, c, lambda: lam } = p;
  const u0: V3 = [-Math.sin(lam), 0, Math.cos(lam)];
  const n: V3 = [Math.cos(lam), 0, Math.sin(lam)];
  const d = rF * Math.sin(lam) - c * Math.cos(lam);
  const F0: V3 = [w, 0, rF - rR];
  const S = sub(F0, esc(d, n));
  const GH: V3 = [p.xH, 0, -p.zH - rR];
  const bP: V3 = [0.4, 0, 0.1];
  const mT = p.mR + p.mB + p.mH + p.mF;
  const xT = (p.xB * p.mB + p.xH * p.mH + w * p.mF) / mT;
  const FzD0 = (mT * p.g * xT) / w;
  const al0 = Math.atan2(bP[2], bP[0]);
  return {
    g: p.g, rR, rF, rcR: 0, rcF: 0,
    mB: p.mB, bG: [p.xB, 0, -p.zB - rR],
    IB: [[p.IBxx, 0, -p.IBxz], [0, p.IByy, 0], [-p.IBxz, 0, p.IBzz]],
    mH: p.mH, bGH_S: sub(GH, S),
    IH: [[p.IHxx, 0, -p.IHxz], [0, p.IHyy, 0], [-p.IHxz, 0, p.IHzz]],
    mR: p.mR, IRd: p.IRxx, IRp: p.IRyy, mF: p.mF, IFd: p.IFxx, IFp: p.IFyy,
    bP, Lb: norma(bP), al0, u0, bS: S, bF_S: esc(d, n), bSp: [0.3, 0, 0.05],
    kAl: 1e7, cAl: 0, alLivre: al0, alMin: -9, alMax: 9, kBatAl: 0,
    kF: 1e8, cF: 0, sLivre: 0, sMin: -9, sMax: 9, kBatF: 0,
    kp: 1e8, cp: 0, Ca: 1e4, Ck: 1e4, Cg: 0, sigma: 1e-4, mu: 1e3, vEps: 0.1,
    cDir: 0, Kv: 0, vRef: 5, FzT0: mT * p.g - FzD0, FzD0,
    cenario: { torque: 0, t0: 0, duracao: 0 }, phiQueda: 1.2, tFim: 1, dt: 0.001, amostra: 10,
  };
}
