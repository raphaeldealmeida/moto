// O que o freio traseiro faz com cada força do pé: a cadeia da E016, linear até a roda travar (limite de aderência e de carga da E001/E003). Puro.
import { cadeiaFreio, pedalParaTravar } from '../../modelos/freio';
import { entradaPedal, valor } from '../../parametros';
import { estadoFreioT, FOLGA_REAL_T, FOLGA_T, pedalParaForca } from '../../pecas/freio-t-vivo';
import { G, num } from '../comum';

const e = entradaPedal(), um = cadeiaFreio(e.cadeia);   // por 1 N no pé
export const TRAVA = pedalParaTravar(um, e.g, e.L, e.x, e.h, e.mu), RAZAO = num(valor('freio.t.razao_pedal'), 0), PNEU = valor('pneu.t.raio');
export const MASSA = um.forcaPneu / um.desaceleracao, V0 = 40 / 3.6, PRESSAO_MAX = 40e5;
/** Pedal no fim das folgas, com 100 N do pé, e com 200 N, que passa do limite da roda. */
export const PE_100 = pedalParaForca(100), PE_200 = pedalParaForca(200), VEZES = num(FOLGA_T / FOLGA_REAL_T, 0);

export interface Valores { pe: number; pAntes: number; pDepois: number; /** passou do ponto em que a roda travaria. */ passou: boolean; haste: number; aperto: number; atrito: number; torque: number; pneu: number; travada: boolean }
export function valores(pe: number, abs: boolean): Valores {
  const pAntes = um.pressao * pe, passou = pe > TRAVA.forcaPe, pDepois = abs && passou ? TRAVA.pressao : pAntes, k = pDepois / um.pressao;   // k: a força do pé que daria a pressão depois do ABS
  return { pe, pAntes, pDepois, passou, haste: um.forcaMestre * pe, aperto: um.forcaAperto * k, atrito: um.forcaAtrito * k, torque: um.torqueDisco * k, pneu: Math.min(um.forcaPneu * k, TRAVA.forcaPneu), travada: passou && !abs };
}
export const bar = (p: number) => `${num(p / 1e5, 1)} bar`, N = (f: number) => `${num(f, 0)} N`;
export const noPe = (m: number) => { const s = estadoFreioT(m); return m < 0.001 ? 'solto' : s.pressiona ? `${N(s.forca)} do pé` : 'só fechando folgas'; };
/** O que acontece em cada fase do curso do pedal. */
export const FASE = [
  'Solto: há folga entre as pastilhas e o disco, que gira livre',
  'O pedal empurra a haste, e o pistão do mestre tampa o furinho do reservatório: o fluido fica preso',
  'O fluido empurra o único pistão da pinça: a pastilha do lado dele anda até o disco',
  'Aquela pastilha já encostou: agora é a pinça que desliza e traz a outra',
  'As duas pastilhas encostaram: pisar mais só aumenta a pressão e o aperto',
];
export function leituras(v: Valores, abs: boolean): [string, string][] {
  return [
    ['Força na haste do mestre', N(v.haste)], ['Pressão antes do ABS', bar(v.pAntes)], ['Pressão na pinça', bar(v.pDepois) + (abs && v.passou ? ' (ABS aliviando)' : '')], ['Aperto do pistão', N(v.aperto)], ['Torque no disco', `${num(v.torque, 0)} N·m`],
    ['Força no solo', v.travada ? 'roda travada' : `${N(v.pneu)} (${num(v.pneu / MASSA / G, 2)} g)`], ['A roda trava a partir de', `${N(TRAVA.forcaPe)} no pé (${num(TRAVA.dTraseiro / G, 2)} g)`],
  ];
}
export function valorDaPeca(id: string, v: Valores, abs: boolean): string | null {
  switch (id) {
    case 'freio.t.pedal': return `${N(v.pe)} no pé → ${N(v.haste)} na haste`;
    case 'freio.t.cilindro_mestre': case 'freio.t.mangueira_mestre_abs': return `pressão ${bar(v.pAntes)}`;
    case 'abs.unidade': return abs && v.passou ? `entrada ${bar(v.pAntes)} · saída ${bar(v.pDepois)} (aliviando o canal traseiro)` : `canal traseiro passa direto: ${bar(v.pAntes)}`;
    case 'freio.t.mangueira_abs_pinca': case 'freio.t.banjo': case 'freio.t.pinca': return `pressão ${bar(v.pDepois)}`;
    case 'freio.t.pistao': return `aperto ${N(v.aperto)}`;
    case 'freio.t.pastilha_pistao': case 'freio.t.pastilha_fixa': return `atrito ${N(v.atrito / 2)} nesta face`;
    case 'freio.t.disco': return `torque ${num(v.torque, 0)} N·m`;
    case 'roda.t': return v.travada ? 'travada: o pneu escorrega' : `força no solo ${N(v.pneu)}`;
    default: return null;
  }
}
/** O que dizer do conjunto agora, perto do limite da roda. */
export const limite = (v: Valores, abs: boolean) => !v.passou ? '' : abs ? 'Passou do limite: o ABS fecha a entrada e abre a saída do canal traseiro; a pressão na pinça fica no valor de travar, e o pedal pulsa.' : 'Sem ABS, passou do limite: a roda traseira trava e o pneu escorrega.';
