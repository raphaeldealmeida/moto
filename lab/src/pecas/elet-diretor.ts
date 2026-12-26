// P58: dois relógios, um diretor. A partida (partida-viva2.ts, uma história de 16 s) e o alternador (elet-viva2.ts, um ciclo) não mudam;
// aqui se decide qual manda e, na passagem, o ângulo do rotor vai de um para o outro sem salto. Puro (sem tela).
import { ALT, LENTA_RPM } from './elet-viva';
import { instante as instAlt, type Controles, type Historia } from './elet-viva2';
import { DURA, instante as instPart, type Falha } from './partida-viva2';

const G = Math.PI / 180, PASSO = (2 * Math.PI) / ALT.pares;
export type Relogio = 'partida' | 'alternador';
export interface Diretor {
  manda: Relogio;
  /** instante de cada relógio. */ tP: number; tA: number;
  /** ângulo do rotor (rad) que se soma ao de cada relógio. */ baseP: number; baseA: number;
}
export const novoDiretor = (): Diretor => ({ manda: 'alternador', tP: 0, tA: 0, baseP: 0, baseA: 0 });

/** Ângulo do rotor agora (rad). `c`: controles do alternador; `falha`: a do passo da partida. */
export function tetaDe(d: Diretor, c: Controles, falha: Falha = 'nenhuma'): number {
  return d.manda === 'partida' ? d.baseP + instPart(d.tP, falha).g.rotor * G : instAlt(d.tA, { ...c, teta0: d.baseA }).teta;
}
/** A partida assume, no instante `t`, com o rotor onde ele está. Serve também para a volta do trecho e para quem arrasta de um "e se" a outro. */
export function passaParaPartida(d: Diretor, teta: number, t: number, falha: Falha = 'nenhuma'): Diretor {
  return { ...d, manda: 'partida', tP: t, baseP: teta - instPart(t, falha).g.rotor * G };
}
/** O alternador assume. `fase`: o instante `t` fala do ímã que está na frente (os marcos dependem disso), e o rotor se acerta com ele em
 *  até 30 graus, que a troca de passo percorre à vista; sem `fase`, o ângulo fica exatamente como está. */
export function passaParaAlternador(d: Diretor, teta: number, t: number, c: Controles, fase: boolean): Diretor {
  const falta = teta - instAlt(t, { ...c, teta0: 0 }).teta;
  return { ...d, manda: 'alternador', tA: t, baseA: fase ? Math.round(falta / PASSO) * PASSO : falta };
}
/** A história acabou: o motor está em marcha lenta e o alternador assume. */
export const partidaAcabou = (d: Diretor) => d.manda === 'partida' && d.tP >= DURA;
export const RPM_ENTREGA = LENTA_RPM;

// ---------- Os doze passos ----------
export interface Capitulo { titulo: string; curto: string; passos: number[] }
export const CAPITULOS: Capitulo[] = [
  { titulo: '1 Partida', curto: 'Partida', passos: [0, 1, 2, 3, 4, 5] }, { titulo: '2 Alternador', curto: 'Alternador', passos: [6, 7, 8, 9] }, { titulo: '3 Regulador e bateria', curto: 'Regulador', passos: [10, 11] },
];
export const capituloDe = (passo: number) => CAPITULOS.findIndex((c) => c.passos.includes(passo));
/** De quem é o passo `n` (0 a 11) e qual o número dele na página de onde veio. */
export const origemDoPasso = (n: number): { de: Relogio; i: number } => (n < 6 ? { de: 'partida', i: n } : { de: 'alternador', i: n - 6 });

// ---------- Endereços ----------
export type Modo = 'entender' | 'mexer' | 'desmontar';
/** O que abre em cada endereço: `#F5-ELET/<arg>`. `partida` e `dentro` eram páginas próprias, e `nova/` foi o endereço durante a construção: os três seguem valendo. */
export function abertura(arg: string): { modo: Modo; passo: number } {
  const a = arg.toLowerCase().replace(/^nova\/?/, '');
  return a === 'mexer' || a === 'desmontar' ? { modo: a, passo: 0 } : { modo: 'entender', passo: a === 'dentro' ? 6 : 0 };
}
export type { Historia };
