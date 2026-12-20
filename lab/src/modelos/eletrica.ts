// E012 · Carga elétrica: alternador trifásico de ímã permanente, retificador e regulador, contra o consumo.
// Espelho de ref/modelos/eletrica.py: mesma conta, na mesma ordem.
export interface EntradaEletrica { Rph: number; Vd: number; Vreg: number; base: number; farol: number; posicao: number; ventoinha: number; w_lenta: number; consumoChave: number; cargaBateria: number; fracUtil: number; k: number; Lam: number }
const K_PONTE = 2.34;

export function corrente(e: EntradaEletrica, w: number, vdc: number): number {
  const E = e.k * w;
  const V = (vdc + 2 * e.Vd) / K_PONTE;
  if (E <= V) return 0;
  const R = e.Rph, X = e.Lam * w;
  const a = R * R + X * X;
  const disc = V * V * R * R - a * (V * V - E * E);
  const I = (-V * R + Math.sqrt(disc)) / a;
  return I * Math.sqrt(1.5);
}

export function calibrar(e: Omit<EntradaEletrica, 'k' | 'Lam'>, wCal: number, vazio: number, iCal: number, vCal: number): EntradaEletrica {
  const k = vazio / Math.sqrt(3) / wCal;
  const V = (vCal + 2 * e.Vd) / K_PONTE;
  const I = iCal / Math.sqrt(1.5);
  const E = k * wCal;
  const X2 = (E * E - (V + I * e.Rph) ** 2) / (I * I);
  if (X2 <= 0) throw new Error('a tensão em vazio não basta para a corrente publicada');
  return { ...e, k, Lam: Math.sqrt(X2) / wCal };
}

export function consumo(e: EntradaEletrica, farol = true, ventoinha = false): number {
  let c = e.base;
  if (farol) c += (e.farol + e.posicao) / e.Vreg;
  if (ventoinha) c += e.ventoinha;
  return c;
}

export function rotInicio(e: EntradaEletrica, carga: number): number {
  let lo = 1, hi = 2000;
  if (corrente(e, hi, e.Vreg) < carga) return Infinity;
  for (let i = 0; i < 80; i++) {
    const m = 0.5 * (lo + hi);
    if (corrente(e, m, e.Vreg) >= carga) hi = m; else lo = m;
  }
  return 0.5 * (lo + hi);
}

export function resumo(e: EntradaEletrica) {
  const soFarol = consumo(e, true, false), tudo = consumo(e, true, true);
  return {
    consumoFarol: soFarol, consumoTudo: tudo,
    rotInicioFarol: rotInicio(e, soFarol), rotInicioTudo: rotInicio(e, tudo),
    sobraLentaTudo: corrente(e, e.w_lenta, e.Vreg) - tudo,
    corrente4000: corrente(e, (4000 * Math.PI) / 30, 14.0),
    k: e.k, Lam: e.Lam,
  };
}

export function curva(e: EntradaEletrica, n = 60, rpmMax = 10000) {
  const out = { rpm: [] as number[], corrente: [] as number[] };
  for (let i = 0; i <= n; i++) {
    const r = (rpmMax * i) / n;
    out.rpm.push(r);
    out.corrente.push(corrente(e, (r * Math.PI) / 30, e.Vreg));
  }
  return out;
}

/** Com a chave ligada e o motor parado: horas até a bateria cair à fração que ainda dá partida. */
export function bateriaParada(e: EntradaEletrica) {
  const cargaUtil = e.fracUtil * e.cargaBateria;
  return { consumoChave: e.consumoChave, segundos: cargaUtil / e.consumoChave, horas: cargaUtil / e.consumoChave / 3600 };
}
