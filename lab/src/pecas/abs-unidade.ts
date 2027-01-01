// A unidade do ABS da UG2 (JR131984) e o que a prende: onde ficam as quatro ligações, por onde passa cada mangueira e a ordem em que as peças saem.
// Milímetros no referencial do arquivo (ref/blender/abs_unidade_ug2.py): eixos da moto (X frente, Y esquerda, Z cima), origem no centro da unidade (`abs` das referências). Puro.
// Qual ligação é de quem: nota de treinamento da FI USD, p. 126 e 127 (versão anterior, com o painel de antes do TFT); a prancha 37 da UG2 mostra as mesmas saídas.
// O caminho entre as pontas é suposto: passa pelos lados que essas figuras mostram e desvia das peças vizinhas.
import type { Forma, V3 } from './freio-d';

type P3 = [number, number, number];
/** Meio dos olhais: altura, raio de fora, raio do furo e espessura. */
export const OLHAL = { z: 24.35, fora: 8.5, furo: 5.25, alto: 7.9 };
export const LIGACOES = {
  /** por fora, junto do conector: vem do cilindro da manete. */ mestreD: [-22.6, 21.8, OLHAL.z], /** por dentro: desce à pinça dianteira. */ pincaD: [-8.1, 3.7, OLHAL.z],
  /** por dentro: vai à pinça traseira. */ pincaT: [-8.1, -26.7, OLHAL.z], /** por fora, à direita: vem do cilindro do pedal. */ mestreT: [-22.6, -43.3, OLHAL.z],
} satisfies Record<string, P3>;
export type Ligacao = keyof typeof LIGACOES;
/** Da ligação para fora; o resto de cada caminho está em freio-d.ts e freio-t.ts. */
const SAIDA: Record<Ligacao, P3[]> = {
  mestreD: [[-34, 10, OLHAL.z], [-56.5, -17, 21.5], [-58.5, -33, 22], [-51.5, -49.5, 25.5], [-39.5, -56.5, 30.5], [-17.5, -57.5, 39.5], [1.5, -49.5, 69.5], [7, -54, 86.5], [21, -61, 100], [55, -94.5, 126]],
  pincaD: [[-26, -12, OLHAL.z], [-40, -22.5, 24], [-53, -37, 11.5], [-56, -47, -5.5], [-49.5, -56.5, -24.5], [-41, -60.5, -32], [-14.5, -75.5, -38], [38.5, -111, -24]],
  pincaT: [[-5, -46, OLHAL.z], [-7.5, -58, 23.5], [-19, -69, 15.5], [-65.5, -64, -25.5], [-112.5, -74.5, -57.5]],
  mestreT: [[-28.7, -60, OLHAL.z - 0.5], [-38.5, -69.4, 20.5], [-62, -71, 7]],
};
const naMoto = (abs: V3, p: readonly number[]): V3 => [abs[0] + p[0] / 1000, abs[1] + p[1] / 1000, abs[2] + p[2] / 1000];
/** A ponta da mangueira, da borda do olhal para fora (o meio dele é do parafuso), e o olhal. */
export function ponta(abs: V3, l: Ligacao): { caminho: V3[]; olhal: Forma } {
  const c = LIGACOES[l], a = SAIDA[l][0], n = Math.hypot(a[0] - c[0], a[1] - c[1]), k = (OLHAL.fora - 0.4) / n, borda = [c[0] + (a[0] - c[0]) * k, c[1] + (a[1] - c[1]) * k, c[2]];
  return { caminho: [borda, ...SAIDA[l]].map((p) => naMoto(abs, p)), olhal: { tipo: 'anel', centro: naMoto(abs, c), eixo: [0, 0, 1], raioExt: OLHAL.fora / 1000, raioInt: OLHAL.furo / 1000, espessura: OLHAL.alto / 1000 } };
}
/** Boca do conector do chicote, virada para trás: aqui chegam os cabos dos dois sensores (o conector do chicote não é desenhado). */
export const BOCA: P3 = [-7, 43.8, -7.9];
export const naBoca = (abs: V3, dz: number): V3[] => [[-30, 60, dz - 9], [-19, 46.5, dz - 8], BOCA.map((x, i) => (i === 2 ? x + dz : x))].map((p) => naMoto(abs, p));

// ---------- Malhas do arquivo ----------
export type QuemAbs = 'abs.unidade' | 'u37.4' | 'u37.5' | 'u37.6' | 'u37.11' | 'u37.12' | 'u37.13' | 'p15.3' | 'p15.4' | 'u3.8' | 'freio.d.mangueira_mestre_abs' | 'freio.d.mangueira_abs_pinca' | 'freio.t.mangueira_mestre_abs' | 'freio.t.mangueira_abs_pinca';
interface ParteAbs { peca: QuemAbs; cor: string; acab: 'fundido' | 'plastico' | 'escuro' | 'aco' | 'latao'; /** para onde vai ao separar (mm). */ sai: P3; /** sai antes de o suporte descer. */ antes?: P3 }
const P = (peca: QuemAbs, cor: string, acab: ParteAbs['acab'], sai: P3 = [0, 0, 0], antes?: P3): ParteAbs => ({ peca, cor, acab, sai, antes }), DESCE: P3 = [0, 0, -60];
/** Quanto as mangueiras sobem ao separar o sistema (mm); é a `explosao` delas. */
export const SOBE_MANGUEIRA = 52;
const DONAS: QuemAbs[] = ['freio.d.mangueira_mestre_abs', 'freio.d.mangueira_abs_pinca', 'freio.t.mangueira_abs_pinca', 'freio.t.mangueira_mestre_abs'], inc = (36 * Math.PI) / 180, foraDaAba = (d: number): P3 => [d * Math.sin(inc), 0, -d * Math.cos(inc)];
export const PARTES_ABS: Record<string, ParteAbs> = {
  bloco: P('abs.unidade', '#b9bdc2', 'fundido'), tampoes: P('abs.unidade', '#8f959c', 'aco'), caixa: P('abs.unidade', '#25282d', 'plastico'), tampa: P('abs.unidade', '#30343a', 'plastico'), pinos: P('abs.unidade', '#c9ccd0', 'aco'),
  guia: P('u37.6', '#4a4f57', 'plastico', [0, 0, 18]),
  ...Object.fromEntries(DONAS.flatMap((d, i): [string, ParteAbs][] => [[`arruela_${i + 1}a`, P('u37.5', '#b8693a', 'latao', [0, 0, 32])], [`olhal_${i + 1}`, P(d, '#2b2e33', 'plastico')], [`arruela_${i + 1}b`, P('u37.5', '#b8693a', 'latao', [0, 0, 64])], [`banjo_${i + 1}`, P('u37.4', '#6b7078', 'aco', [0, 0, 92])]])),
  suporte: P('u37.13', '#3b4047', 'fundido', DESCE), almofada: P('u37.13', '#1f2226', 'plastico', DESCE), coxins: P('p15.3', '#22252a', 'plastico', DESCE),
  luva_1: P('p15.4', '#b9bec6', 'aco', [0, 0, -80]), luva_2: P('p15.4', '#b9bec6', 'aco', DESCE, [0, -20, 0]),
  parafuso_unidade_1: P('u3.8', '#aab0b8', 'aco', [0, 0, -110]), parafuso_unidade_2: P('u3.8', '#aab0b8', 'aco', DESCE, [0, -50, 0]),
  arruela_lisa: P('u37.11', '#b9bec6', 'aco', DESCE, foraDaAba(12)), parafusos_suporte: P('u37.12', '#aab0b8', 'aco', DESCE, foraDaAba(32)),
};
/** O que aparece junto da unidade: a guia, os parafusos, as arruelas, o suporte e o que o prende. */
export const JUNTO_DO_ABS: QuemAbs[] = ['u37.6', 'u37.4', 'u37.5', 'u37.13', 'p15.3', 'p15.4', 'u3.8', 'u37.11', 'u37.12'];
const rampa = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** Onde a malha está ao separar (mm), de 0 a 1: primeiro saem os parafusos do lado; depois o suporte desce. Os olhais vão com a mangueira deles. */
export function separarAbs(nome: string, ex: number): P3 {
  const p = PARTES_ABS[nome], a = rampa(ex, 0, 0.45), b = p.sai[2] < 0 ? rampa(ex, 0.45, 1) : ex; return [0, 1, 2].map((k) => (p.antes?.[k] ?? 0) * a + p.sai[k] * b) as P3;
}
