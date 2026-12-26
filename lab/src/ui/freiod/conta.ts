// O que o freio dianteiro faz com cada força dos dedos: a cadeia da E002, com o limite de frenagem da E003. São as contas da versão anterior da página. Puro.
import { cadeiaFreio, limitesFrenagem } from '../../modelos/freio';
import { cgTotal, entradaCadeia, valor } from '../../parametros';
import { estadoFreio, FOLGA, FOLGA_REAL, maneteParaForca } from '../../pecas/freio-vivo';
import { G, num } from '../comum';

const um = cadeiaFreio(entradaCadeia(1)), cg = cgTotal();   // a cadeia é linear: a conta por 1 N nos dedos
export const MASSA = um.forcaPneu / um.desaceleracao, V0 = 40 / 3.6, PNEU = valor('pneu.d.raio'), PRESSAO_MAX = 100e5;
/** Mais que isto a moto não freia só com a roda da frente (m/s²). */
export const LIMITE = limitesFrenagem({ g: G, L: valor('moto.entre_eixos'), x: cg.x, h: cg.h, mu: valor('pneu.mu_pico_seco') }).dDianteiro;
/** Quanto sobra da pressão na pinça com o ABS aliviando: só ilustra, quanto ele alivia de verdade depende do controlador (E007). */
export const ALIVIO = 0.25;
/** Manete com 100 N e com 200 N nos dedos. */
export const MAN_100 = maneteParaForca(100), MAN_200 = maneteParaForca(200), VEZES = num(FOLGA / FOLGA_REAL, 0);

export interface Valores { mao: number; mestre: number; pAntes: number; pDepois: number; aperto: number; atrito: number; torque: number; pneu: number }
export function valores(mao: number, aliviando: boolean): Valores {
  const pAntes = um.pressao * mao, k = mao * (aliviando ? ALIVIO : 1);   // k: a força dos dedos que daria a pressão que chega à pinça
  return { mao, mestre: um.forcaMestre * mao, pAntes, pDepois: um.pressao * k, aperto: um.forcaAperto * k, atrito: um.forcaAtrito * k, torque: um.torqueDisco * k, pneu: um.forcaPneu * k };
}
export const bar = (p: number) => `${num(p / 1e5, 1)} bar`, N = (f: number) => `${num(f, 0)} N`;
export const naMao = (m: number) => { const s = estadoFreio(m); return m < 0.001 ? 'solta' : `${num(m * 100, 0)} % puxada, ${s.pressiona ? `${N(s.forca)} nos dedos` : 'fechando folgas'}`; };
/** Quanto falta fechar das duas folgas (1: solta; 0: as duas pastilhas encostadas). */
export const folga = (m: number) => { const s = estadoFreio(m), fim = estadoFreio(1); return 1 - (s.pistao + s.pinca) / (fim.pistao + fim.pinca); };
/** O que acontece em cada fase do curso da manete. */
export const FASE = [
  'Solta: há folga entre as pastilhas e o disco, que gira livre',
  'O pistão da manete anda e tampa o furinho do reservatório: o fluido fica preso',
  'O fluido empurra os pistões: a pastilha do lado deles anda até o disco',
  'Aquela pastilha já encostou: agora é a pinça que desliza e traz a outra',
  'As duas pastilhas encostaram: puxar mais só aumenta a pressão e o aperto',
];
export function leituras(v: Valores, aliviando: boolean): [string, string][] {
  return [
    ['Pistão do mestre', N(v.mestre)], ['Pressão antes do ABS', bar(v.pAntes)], ['Pressão na pinça', bar(v.pDepois) + (aliviando ? ' (ABS aliviando)' : '')],
    ['Aperto em cada pastilha', N(v.aperto)], ['Torque no disco', `${num(v.torque, 0)} N·m`], ['Força no solo', `${N(v.pneu)} (${num(v.pneu / MASSA / G, 2)} g)`],
  ];
}
export function valorDaPeca(id: string, v: Valores, aliviando: boolean): string | null {
  switch (id) {
    case 'freio.d.manete': return `${N(v.mao)} nos dedos → ${N(v.mestre)} no pistão do mestre`;
    case 'freio.d.cilindro_mestre': case 'freio.d.mangueira_mestre_abs': return `pressão ${bar(v.pAntes)}`;
    case 'abs.unidade': return aliviando ? `entrada ${bar(v.pAntes)} · saída ${bar(v.pDepois)} (aliviando)` : `passa direto: ${bar(v.pAntes)}`;
    case 'freio.d.mangueira_abs_pinca': case 'freio.d.banjo': case 'freio.d.pinca': return `pressão ${bar(v.pDepois)}`;
    case 'freio.d.pistoes': return `aperto ${N(v.aperto)} em cada pastilha`;
    case 'freio.d.pastilha_pistao': case 'freio.d.pastilha_fixa': return `atrito ${N(v.atrito / 2)} nesta face`;
    case 'freio.d.disco': return `torque ${num(v.torque, 0)} N·m`;
    case 'roda.d': return `força no solo ${N(v.pneu)} (se o pneu aguentar)`;
    case 'freio.d.suporte': case 'freio.d.parafusos_pinca': return `seguram ${N(v.atrito)} de atrito`;
    default: return null;
  }
}
