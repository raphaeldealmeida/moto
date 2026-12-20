// E014 · Motor pelo ciclo: potência e torque a plena carga previstos da geometria e da literatura.
// Espelho de ref/modelos/ciclo.py.
export interface EntradaCiclo { S: number; Vd: number; r: number; gama: number; f: number; evMax: number; vpEv: number; evCurv: number; fAtrito: number; eAr: number; rho: number }

export const vp = (e: EntradaCiclo, w: number) => (e.S * w) / Math.PI;
export const ev = (e: EntradaCiclo, w: number) => Math.max(0, e.evMax * (1 - e.evCurv * (vp(e, w) - e.vpEv) ** 2));

export function torque(e: EntradaCiclo, w: number): number {
  const etaI = e.f * (1 - e.r ** (1 - e.gama));
  const imep = etaI * ev(e, w) * e.rho * e.eAr;
  const v = vp(e, w);
  const fmep = e.fAtrito * (0.97e5 + 0.05e5 * v + (0.05e5 / 9) * v * v);
  return ((imep - fmep) * e.Vd) / (4 * Math.PI);
}

export function curva(e: EntradaCiclo, rpm0 = 2000, rpm1 = 12000, n = 1000) {
  const out = { rpm: [] as number[], torque: [] as number[], potencia: [] as number[] };
  for (let i = 0; i <= n; i++) {
    const r = rpm0 + ((rpm1 - rpm0) * i) / n;
    const w = (r * Math.PI) / 30;
    const T = torque(e, w);
    out.rpm.push(r); out.torque.push(T); out.potencia.push(T * w);
  }
  return out;
}

export function resumo(e: EntradaCiclo) {
  const c = curva(e);
  let iP = 0, iT = 0;
  for (let i = 1; i < c.rpm.length; i++) {
    if (c.potencia[i] > c.potencia[iP]) iP = i;
    if (c.torque[i] > c.torque[iT]) iT = i;
  }
  const etaI = e.f * (1 - e.r ** (1 - e.gama));
  return {
    potenciaMax: c.potencia[iP], rpmPotencia: c.rpm[iP], torqueMax: c.torque[iT], rpmTorque: c.rpm[iT],
    rendimentoIndicado: etaI, bmepTorqueMax: (c.torque[iT] * 4 * Math.PI) / e.Vd,
  };
}
