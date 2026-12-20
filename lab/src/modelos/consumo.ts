// E019 · Consumo em velocidade constante (força de estrada × consumo específico). Espelho de ref/modelos/consumo.py.
export interface EntradaConsumo { massa: number; g: number; crr: number; rho: number; cda: number; eta: number; bsfc: number; rhoComb: number; v: number; tanque: number }

export function ponto(e: EntradaConsumo, v: number) {
  const F = e.massa * e.g * e.crr + 0.5 * e.rho * e.cda * v * v;
  const P = (F * v) / e.eta;
  const vazao = (e.bsfc * P) / e.rhoComb;
  return { forca: F, potencia: P, economia: v / vazao, litrosPor100km: (vazao / v) * 1e3 * 1e5 };
}

export function resumo(e: EntradaConsumo) {
  const p = ponto(e, e.v);
  return { ...p, autonomia: p.economia * e.tanque, v: e.v };
}

export function curva(e: EntradaConsumo, n = 24, v0 = 8, v1 = 38) {
  const out = { v: [] as number[], economia: [] as number[] };
  for (let i = 0; i <= n; i++) { const v = v0 + ((v1 - v0) * i) / n; out.v.push(v); out.economia.push(ponto(e, v).economia); }
  return out;
}
