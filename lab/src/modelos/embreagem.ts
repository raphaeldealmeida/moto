// E013 · Embreagem multidisco em banho de óleo: capacidade de torque nova e no limite de desgaste.
// Espelho de ref/modelos/embreagem.py.
export interface EntradaEmbreagem {
  molas: number; discos: number; k: number; x0: number; mu: number; ri: number; ro: number;
  tf: number; tf_lim: number; ta: number; ta_lim: number; Lmola: number; Lmola_lim: number; T_motor: number; primaria: number;
}

export const raioMedio = (ri: number, ro: number) => (2 / 3) * (ro ** 3 - ri ** 3) / (ro ** 2 - ri ** 2);

export function capacidade(e: EntradaEmbreagem, x: number): number {
  const F = e.molas * e.k * Math.max(0, x);
  return 2 * e.discos * e.mu * F * raioMedio(e.ri, e.ro);
}

export function resumo(e: EntradaEmbreagem) {
  const aco = e.discos - 1;
  const perdaPilha = e.discos * (e.tf - e.tf_lim) + aco * (e.ta - e.ta_lim);
  const perdaMola = e.Lmola - e.Lmola_lim;
  const xLim = e.x0 - perdaPilha - perdaMola;
  const Tnovo = capacidade(e, e.x0), Tlim = capacidade(e, xLim);
  const Tpede = e.T_motor * e.primaria;
  return {
    // força de aperto que segura o torque, venha ela de molas ou de rampas (P52)
    torqueNecessario: Tpede, forcaMinima: Tpede / (2 * e.discos * e.mu * raioMedio(e.ri, e.ro)),
    capacidadeNova: Tnovo, capacidadeLimite: Tlim,
    margemNova: Tnovo / Tpede, margemLimite: Tlim / Tpede,
    fracaoNoLimite: Tlim / Tnovo, perdaPilha, perdaMola, xLimite: xLim,
    margemNovaNecessaria: Tlim > 0 ? Tnovo / Tlim : Infinity,
  };
}
