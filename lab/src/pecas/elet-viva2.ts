// P56: o alternador numa linha do tempo só. Giro, ondas, corrente, tensão e abertura são função de `t` e dos controles:
// o mesmo `t` dá sempre a mesma cena. Puro (sem Three.js); peças, ondas e a conta da E012 vêm de elet-viva.ts.
import { ALT, ENTRADA_ELET, estadoElet, LENTA_RPM, onda, PARTES_ELET, poseElet, type EstadoElet, type NomeFio, type P3 } from './elet-viva';
import { area, em, suave, type Chaves } from './partida-viva2';

const TAU = 2 * Math.PI;
/** O que `t` conta. `onda`: ondas da corrente (6 por volta do rotor), com a rotação que a pessoa escolher. `monta`: o alternador aberto fecha,
 *  mostra a folga e abre de novo, com o rotor sempre girando. `regula` e `estrada`: a rotação sobe e desce. Nas três últimas, 1 é a história inteira. */
export type Historia = 'onda' | 'monta' | 'regula' | 'estrada';
/** "E se falhar?" (ilustração): a saída não para no limite, ou o alternador não manda corrente. */
export type FalhaElet = 'nenhuma' | 'naoLimita' | 'semCorrente';
/** Câmera ainda mais lenta em `n` instantes de cada onda, a partir de `em`. `quanto`: 0 (nada) a perto de 1 (quase para). */
export interface Demora { n: number; em: number; quanto: number }
export interface Controles { historia: Historia; rpm: number; farol: boolean; ventoinha: boolean; falha?: FalhaElet; demora?: Demora; /** ângulo do rotor em t = 0 (rad). */ teta0?: number }

export const ALTA_RPM = 5000, REGULA_RPM: [number, number] = [1000, 6000];
/** Rotação ao longo das histórias em que ela sobe e desce. */
export const CURVAS: Record<'regula' | 'estrada', Chaves> = {
  regula: [[0, REGULA_RPM[0]], [0.1, REGULA_RPM[0]], [0.6, REGULA_RPM[1]], [0.9, REGULA_RPM[1]], [1, REGULA_RPM[0]]],
  estrada: [[0, LENTA_RPM], [0.42, LENTA_RPM], [0.5, ALTA_RPM], [0.9, ALTA_RPM], [1, LENTA_RPM]],
};
/** Ondas numa história inteira: sempre voltas completas do rotor, para a emenda não dar salto. */
export const ONDAS: Record<Exclude<Historia, 'onda'>, number> = { monta: ALT.pares, regula: ALT.pares, estrada: 2 * ALT.pares };
/** Quanto `t` anda por segundo de tela, com a imagem `lenta` vezes mais devagar que a moto. */
export function ritmo(historia: Historia, rpm: number, lenta: number): number {
  const porSegundo = (n: number) => ((n / 60) * ALT.pares) / lenta;
  if (historia === 'onda') return porSegundo(rpm);
  return porSegundo(historia === 'monta' ? rpm : area(CURVAS[historia], 1)) / ONDAS[historia];
}
/** Abertura (0 a 1) na história `monta`: aberto, fecha, folga de perto, abre. */
export function abertura(t: number): number { const f = t - Math.floor(t); return f < 0.6 ? 1 - suave((f - 0.36) / 0.2) : suave((f - 0.86) / 0.14); }

/** Lugar de uma peça com o alternador aberto em `u`, na ordem de desmontar: a tampa sai na frente das bobinas, e a chaveta só sobe
 *  do rasgo depois de sair de dentro do rotor. Fechado (0) e todo aberto (1) são os de poseElet. */
export function poseAberta(nome: string, k: number, teta: number, u: number): { a: number; o: P3 } {
  if (nome === 'tampa_magneto') return poseElet(nome, k, teta, Math.min(1, 1.6 * u));
  const q = poseElet(nome, k, teta, u);
  if (nome === 'chaveta') { const y = PARTES_ELET.chaveta.ex[1] * suave((u - 0.35) / 0.6); q.o[0] = -y * Math.sin(teta); q.o[1] = y * Math.cos(teta); }
  return q;
}

/** Abaixo desta abertura a tampa já sumiu da cena: fechado, o alternador é visto sem ela. */
export const TAMPA_SOME = 0.6;

export interface InstanteElet {
  teta: number; /** corrente de cada fio, de −1 a 1. */ w: [number, number, number]; e: EstadoElet;
  /** tensão (V) na saída do regulador. */ saida: number; abre: number;
  /** quantos vãos as setas já andaram: no fio que sai do alternador e nos das cargas e da bateria. */ setas: { alternador: number; cargas: number };
}
export function instante(t: number, c: Controles): InstanteElet {
  const volta = Math.floor(t), f = t - volta, h = c.historia, d = c.demora;
  let ondas = t, rpm = c.rpm, cargas = t;
  if (h === 'onda') { if (d) ondas -= (d.quanto * Math.sin(TAU * d.n * (t - d.em))) / (TAU * d.n); }
  else if (h === 'monta') ondas = ONDAS.monta * t;
  else { const k = CURVAS[h]; ondas = ONDAS[h] * (volta + area(k, f) / area(k, 1)); rpm = em(k, f); cargas = 14 * t; }
  const teta = (c.teta0 ?? 0) + (ondas * TAU) / ALT.pares, mudo = c.falha === 'semCorrente';
  let e = estadoElet(rpm, c.farol, c.ventoinha);
  if (mudo) e = { ...e, alternador: 0, saldo: -e.consumo, diodos: 0 };
  return {
    teta, e, w: [0, 1, 2].map((i) => (mudo ? 0 : onda(i, teta))) as [number, number, number],
    saida: c.falha === 'naoLimita' ? e.vazio : Math.min(e.vazio, ENTRADA_ELET.Vreg),
    abre: h === 'monta' ? abertura(t) : 0, setas: { alternador: h === 'onda' ? t : ondas, cargas },
  };
}

/** No começo do primeiro passo a corrente percorre o caminho: quando ela entra em cada fio e quando chega ao fim dele (em ondas). */
const CHEGA: Partial<Record<NomeFio, [number, number]>> = {
  fase_0: [0, 0.8], fase_1: [0, 0.8], fase_2: [0, 0.8], saida: [1, 1.7], farol: [1.7, 2.6], ventoinha: [1.7, 2.5], central: [1.7, 2.6], fusivel_a: [1.7, 2], fusivel_b: [2, 2.6],
  terra_farol: [2.6, 2.9], terra_ventoinha: [2.6, 2.9], terra_central: [2.6, 2.9], menos: [2.6, 3.2], terra_regulador: [3.2, 3.6],
};
export const chegada = (fio: NomeFio, t: number) => { const c = CHEGA[fio]; return c ? Math.max(0, Math.min(1, (t - c[0]) / (c[1] - c[0]))) : 1; };

/** Onde a seta de um fio trifásico está em relação ao lugar de repouso (mm): vai e volta com a corrente. */
export const vaivem = (f: number, teta: number) => -9 * Math.cos(ALT.pares * teta - (f * TAU) / ALT.fases);
/** A bobina seguida de perto (dente 0) e o vão entre ela e os ímãs (mm). */
export const BOBINA: P3 = [39.5, 0, 17], VAO: P3 = [50.4, 0, 14];
