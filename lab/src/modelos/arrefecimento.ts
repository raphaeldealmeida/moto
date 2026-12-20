// E017 · Arrefecimento parado em marcha lenta (balanço de calor de um corpo só). Espelho de ref/modelos/arrefecimento.py.
export interface EntradaArrefecimento {
  potencia: number; fracao: number; volume: number; massaMetal: number; uaMotor: number; uaRadiador: number; uaVentoinha: number;
  tAbre: number; tLiga: number; tDesliga: number; tAlerta: number; tAr: number;
}
const C_LIQUIDO = 1070.0 * 3400.0;
const C_ALUMINIO = 900.0;

export const capacidade = (e: EntradaArrefecimento) => e.volume * C_LIQUIDO + e.massaMetal * C_ALUMINIO;
export const abertura = (e: EntradaArrefecimento, T: number) => Math.min(1, Math.max(0, (T - (e.tAbre - 2.0)) / 4.0));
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
