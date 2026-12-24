// E017 · Arrefecimento parado em marcha lenta (balanço de calor de um corpo só). Espelho de ref/modelos/arrefecimento.py.
import { interpolar } from './trem';
export interface EntradaArrefecimento {
  potencia: number; fracao: number; volume: number; massaMetal: number; uaMotor: number; uaRadiador: number; uaVentoinha: number;
  tAbre: number; tPleno: number; tLiga: number; tDesliga: number; tAlerta: number; tAr: number;
}
const C_LIQUIDO = 1070.0 * 3400.0;
const C_ALUMINIO = 900.0;

export const capacidade = (e: EntradaArrefecimento) => e.volume * C_LIQUIDO + e.massaMetal * C_ALUMINIO;
/** Termostato: em linha reta (suposta) de `tAbre`, onde começa a abrir, até `tPleno`, toda aberta; as duas pontas são do manual (P43). */
export const abertura = (e: EntradaArrefecimento, T: number) => Math.min(1, Math.max(0, (T - e.tAbre) / (e.tPleno - e.tAbre)));
export const ua = (e: EntradaArrefecimento, T: number, ventoinha: boolean) =>
  e.uaMotor + abertura(e, T) * (e.uaRadiador + (ventoinha ? e.uaVentoinha : 0));

export function equilibrioSemVentoinha(e: EntradaArrefecimento): number {
  const q = e.fracao * e.potencia;
  let lo = e.tAr, hi = e.tAr + 500.0;
  for (let i = 0; i < 100; i++) {
    const m = 0.5 * (lo + hi);
    if (ua(e, m, false) * (m - e.tAr) < q) lo = m; else hi = m;
  }
  return 0.5 * (lo + hi);
}

export function simular(e: EntradaArrefecimento, tFim = 3600, dt = 1, amostra = 30) {
  const C = capacidade(e), q = e.fracao * e.potencia;
  let T = e.tAr, vent = false, tLiga: number | null = null, tMax = T, ligado = 0;
  const serie = { t: [] as number[], T: [] as number[], ventoinha: [] as number[] };
  const n = Math.round(tFim / dt);
  for (let i = 0; i <= n; i++) {
    const t = i * dt;
    if (!vent && T >= e.tLiga) { vent = true; if (tLiga === null) tLiga = t; }
    else if (vent && T <= e.tDesliga) vent = false;
    if (i % amostra === 0) { serie.t.push(t); serie.T.push(T); serie.ventoinha.push(vent ? 1 : 0); }
    tMax = Math.max(tMax, T);
    if (t >= tFim - 600 && vent) ligado += dt;
    if (i === n) break;
    T += (dt * (q - ua(e, T, vent) * (T - e.tAr))) / C;
  }
  return { serie, tLiga, tMax, fracaoLigada: ligado / 600, tEquilibrioSem: equilibrioSemVentoinha(e), calor: q, capacidade: C, alerta: tMax >= e.tAlerta };
}

// ---------- P11.2 · Outras perguntas: o vento sozinho segura o motor em plena carga, sem a ventoinha? ----------
// Espelho de ref/modelos/arrefecimento.py: radiador com o vento de marcha (UA do lado do ar ∝ v_núcleo^n, ancorado no
// fato da ventoinha; troca efetiva ε·ṁ·cp com ε = 1 − exp(−NTU)) e calor ao líquido = k × potência no eixo.
export interface EntradaVento extends EntradaArrefecimento {
  k: number; fracaoVento: number; vVentoinha: number; expoente: number; area: number; rhoAr: number;
  curva: [number, number][]; omegaLimite: number; raio: number; reducao6: number; eta: number;
  massa: number; g: number; crr: number; cda: number;
}
export type CasoVento = 'sexta' | 'maxima' | 'plana';
export const CASOS_VENTO: CasoVento[] = ['sexta', 'maxima', 'plana'];
const CP_AR = 1005.0;
const EPS_MAX = 0.95;

export const arNucleo = (e: EntradaVento, vn: number) => e.rhoAr * e.area * vn * CP_AR;

export function uaArAncora(e: EntradaVento): number {
  const c = arNucleo(e, e.vVentoinha);
  const eps = Math.min(EPS_MAX, e.uaVentoinha / c);
  return -Math.log(1 - eps) * c;
}

export function radiadorVento(e: EntradaVento, v: number): number {
  const vn = e.fracaoVento * v;
  if (vn <= 0) return e.uaRadiador;
  const c = arNucleo(e, vn);
  const uaAr = uaArAncora(e) * (vn / e.vVentoinha) ** e.expoente;
  return Math.max(e.uaRadiador, c * (1 - Math.exp(-uaAr / c)));
}

export function potenciaEixo(e: EntradaVento, v: number, caso: CasoVento): number {
  if (caso === 'plana') {
    const F = e.massa * e.g * e.crr + 0.5 * e.rhoAr * e.cda * v * v;
    return (F * v) / e.eta;
  }
  if (caso === 'maxima') return Math.max(...e.curva.map(([w, t]) => w * t));
  const w = (v / e.raio) * e.reducao6;
  return interpolar(e.curva, w) * w;
}

export const calorVento = (e: EntradaVento, v: number, caso: CasoVento) => e.k * potenciaEixo(e, v, caso);
export const uaVento = (e: EntradaVento, T: number, v: number) => e.uaMotor + abertura(e, T) * radiadorVento(e, v);
/** Calor que o ar tira com o líquido a 98 °C menos o que entra (W). Positivo: equilibra abaixo de 98 °C. */
export const margemVento = (e: EntradaVento, v: number, caso: CasoVento) => uaVento(e, e.tLiga, v) * (e.tLiga - e.tAr) - calorVento(e, v, caso);

export function equilibrioVento(e: EntradaVento, v: number, caso: CasoVento): number {
  const q = calorVento(e, v, caso);
  let lo = e.tAr, hi = e.tAr + 1000.0;
  for (let i = 0; i < 100; i++) {
    const m = 0.5 * (lo + hi);
    if (uaVento(e, m, v) * (m - e.tAr) < q) lo = m; else hi = m;
  }
  return 0.5 * (lo + hi);
}

export const vMaxSexta = (e: EntradaVento) => (e.omegaLimite * e.raio) / e.reducao6;

export function vMaxPlana(e: EntradaVento): number {
  let lo = 0.3 * vMaxSexta(e), hi = vMaxSexta(e);
  if (potenciaEixo(e, hi, 'plana') <= potenciaEixo(e, hi, 'sexta')) return hi;
  for (let i = 0; i < 100; i++) {
    const m = 0.5 * (lo + hi);
    if (potenciaEixo(e, m, 'plana') < potenciaEixo(e, m, 'sexta')) lo = m; else hi = m;
  }
  return 0.5 * (lo + hi);
}

/** Faixas [a, b] (m/s), de 0 ao corte em 6ª, em que o equilíbrio sem ventoinha fica abaixo de 98 °C. */
export function faixasVento(e: EntradaVento, caso: CasoVento, dv = 0.25): [number, number][] {
  const vmax = vMaxSexta(e);
  const n = Math.ceil(vmax / dv);
  const xs = Array.from({ length: n + 1 }, (_, i) => (vmax * i) / n);
  const ms = xs.map((x) => margemVento(e, x, caso));
  const cruza = (a: number, b: number) => {
    const sa = margemVento(e, a, caso) > 0;
    for (let i = 0; i < 60; i++) {
      const m = 0.5 * (a + b);
      if ((margemVento(e, m, caso) > 0) === sa) a = m; else b = m;
    }
    return 0.5 * (a + b);
  };
  const faixas: [number, number][] = [];
  let inicio: number | null = ms[0] > 0 ? xs[0] : null;
  for (let i = 1; i < xs.length; i++) {
    if ((ms[i] > 0) !== (ms[i - 1] > 0)) {
      const x = cruza(xs[i - 1], xs[i]);
      if (ms[i] > 0) inicio = x;
      else { faixas.push([inicio!, x]); inicio = null; }
    }
  }
  if (inicio !== null) faixas.push([inicio, xs[xs.length - 1]]);
  return faixas;
}

/** A menor velocidade a partir da qual segura até o fim do eixo; null se não segura no fim. */
export function aPartirDe(faixas: [number, number][], vmax: number): number | null {
  const u = faixas[faixas.length - 1];
  return u && Math.abs(u[1] - vmax) < 1e-9 ? u[0] : null;
}

export function vento(e: EntradaVento, n = 40) {
  const vmax = vMaxSexta(e);
  const curva: Record<string, number[]> = { v: [], radiador: [] };
  for (const c of CASOS_VENTO) { curva['calor_' + c] = []; curva['T_' + c] = []; }
  for (let i = 0; i <= n; i++) {
    const v = (vmax * i) / n;
    curva.v.push(v);
    curva.radiador.push(radiadorVento(e, v));
    for (const c of CASOS_VENTO) { curva['calor_' + c].push(calorVento(e, v, c)); curva['T_' + c].push(equilibrioVento(e, v, c)); }
  }
  const faixas = Object.fromEntries(CASOS_VENTO.map((c) => [c, faixasVento(e, c)])) as Record<CasoVento, [number, number][]>;
  const aPartir = Object.fromEntries(CASOS_VENTO.map((c) => [c, aPartirDe(faixas[c], vmax)])) as Record<CasoVento, number | null>;
  return { curva, vMax: vmax, faixas, aPartirDe: aPartir, vMaxPlana: vMaxPlana(e), uaArAncora: uaArAncora(e), T100sexta: equilibrioVento(e, 100 / 3.6, 'sexta') };
}
