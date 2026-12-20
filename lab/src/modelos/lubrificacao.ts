// E018 · Pressão do óleo quente em marcha lenta (p ∝ μ·rpm; viscosidade de Walther). Espelho de ref/modelos/lubrificacao.py.
// Alerta do painel (P07): o interruptor indica pressão baixa abaixo de ~1 bar, mas o ícone só pisca acima de 3500 rpm e
// com o líquido entre 50 e 60 °C (temperatura do líquido tomada igual à do óleo).
export interface EntradaOleo {
  pCal: number; tCal: number; wCal: number; nu40: number; nu100: number; tQuente: number; wLenta: number; pAlerta: number;
  tAlertaMin: number; tAlertaMax: number; wAlerta: number;
}

export function walther(nu40: number, nu100: number): [number, number] {
  const y1 = Math.log10(Math.log10(nu40 * 1e6 + 0.7));
  const y2 = Math.log10(Math.log10(nu100 * 1e6 + 0.7));
  const x1 = Math.log10(313.15), x2 = Math.log10(373.15);
  const B = (y1 - y2) / (x2 - x1);
  return [y1 + B * x1, B];
}

export function viscosidadeCinematica(e: EntradaOleo, T: number): number {
  const [A, B] = walther(e.nu40, e.nu100);
  return (10 ** (10 ** (A - B * Math.log10(T))) - 0.7) * 1e-6;
}

export const viscosidadeDinamica = (e: EntradaOleo, T: number) => viscosidadeCinematica(e, T) * 870.0 * (1 - 0.00064 * (T - 288.15));

export const pressao = (e: EntradaOleo, T: number, w: number) =>
  ((e.pCal * viscosidadeDinamica(e, T)) / viscosidadeDinamica(e, e.tCal)) * (w / e.wCal);

/** O painel só confere a pressão nesta janela de temperatura e rotação. */
export const naJanela = (e: EntradaOleo, T: number, w: number) => e.tAlertaMin <= T && T <= e.tAlertaMax && w > e.wAlerta;
export const alerta = (e: EntradaOleo, T: number, w: number) => pressao(e, T, w) < e.pAlerta && naJanela(e, T, w);

export function resumo(e: EntradaOleo) {
  const pQuente = pressao(e, e.tQuente, e.wLenta);
  const pJanela = pressao(e, e.tAlertaMax, e.wAlerta);
  return {
    pressaoQuente: pQuente, pressaoFria: pressao(e, e.tCal, e.wLenta), razao: pQuente / e.pCal, interruptorBaixo: pQuente < e.pAlerta,
    alerta: alerta(e, e.tQuente, e.wLenta), pressaoJanela: pJanela, margemJanela: pJanela / e.pAlerta,
    nu50: viscosidadeCinematica(e, e.tCal), nuQuente: viscosidadeCinematica(e, e.tQuente),
  };
}

export function curva(e: EntradaOleo, n = 30) {
  const out = { T: [] as number[], pressao: [] as number[] };
  for (let i = 0; i <= n; i++) { const T = 293.15 + (110.0 * i) / n; out.T.push(T); out.pressao.push(pressao(e, T, e.wLenta)); }
  return out;
}
