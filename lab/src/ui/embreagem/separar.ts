// O caminho de cada peça ao separar: a embreagem, de fora para dentro ao longo do eixo; o trem inteiro, por grupos. Milímetros, na cena. Puro: o teste de colisão usa isto.
// Na embreagem o lugar final é o da vista explodida de sempre (`deslocar`, em ../../pecas/embreagem.ts), menos o da porca do cubo: lá ela ia parar depois da placa, que teria de atravessar.
import { COM_O_PLATO, deslocar, giroDoPlato, RAMPA } from '../../pecas/embreagem';
import { r, re } from './pecas';
import type { P3 } from '../sistema/definicao';

export type FocoE = 'embreagem' | 'trem';
const entre = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** Quanto a porca do cubo anda (mm): para entre o cubo e as molas. */
const PORCA = 243;
/** De fora para dentro: [quando começa, quando acaba]. Quem está mais para fora sai antes e vai mais longe. */
const VEZ: Record<string, [number, number]> = {
  'p16.6': [0, 0.5], 'p18.14': [0.03, 0.53], 'u17.11': [0.06, 0.58], 'u17.8': [0.1, 0.62], 'u17.10': [0.14, 0.66], 'p18.13': [0.2, 0.72], 'u17.9': [0.28, 0.8], 'u17.16': [0.32, 0.84],
};
/** Quanto a forma `k` da peça se afasta (mm, para fora), com a embreagem aberta em `u`. */
export function naEmbreagem(id: string, k: number, u: number): number {
  const fim = id === 'p18.13' ? PORCA : deslocar(id, k, 0, 1, re.nF) * 1000, i = id === 'embreagem.discos' ? 2 * Math.floor(k / 3) : id === 'u17.7' ? 2 * k + 1 : 0;
  const [a, b] = VEZ[id] ?? (id === 'u17.5' ? [0.5, 1] : [0.36 + (10 - i) * 0.012, 0.88 + (10 - i) * 0.012]); return fim * entre(u, a, b);
}
/** Quanto a peça gira contra o cubo (rad, no sentido do giro): o platô encosta numa das rampas (`lado`) ou recua por elas (`afast`, m, desenhado); ao separar, ele se desenrosca do cubo enquanto as rampas se cobrem. */
export function giroNaEmbreagem(id: string, u: number, afast: number, lado: number): number {
  if (!COM_O_PLATO.has(id)) return 0; const g = giroDoPlato(afast, lado * Math.max(0, 1 - 10 * u)); if (id !== 'u17.5' || !u) return g;
  return g - Math.max(0, Math.min(RAMPA.topo - RAMPA.pe, (naEmbreagem('u17.9', 0, u) - naEmbreagem('u17.5', 0, u)) / 1000)) / RAMPA.avanco;
}

const e = r.cilindro, aoLongo = (d: number): P3 => [0, d * e[2], -d * e[0]];
/** O trem inteiro: primeiro saem de lado a embreagem e a corrente; depois o motor sobe, e o câmbio se abre. [caminho de cada grupo: quando, até quando, até onde] */
const TREM: Record<string, [number, number, P3][]> = {
  embreagem: [[0, 0.35, [230, 0, 0]]], primaria: [[0.05, 0.4, [120, 0, 0]]], corrente: [[0, 0.35, [-230, 0, 0]]], pinhao: [[0.08, 0.42, [-120, 0, 0]]], coroa: [[0.08, 0.42, [-130, 0, 0]]],
  cilindro: [[0.1, 0.5, aoLongo(300)]], pistao: [[0.16, 0.56, aoLongo(170)]], biela: [[0.22, 0.6, aoLongo(80)]], vira: [[0.3, 0.65, [0, -10, -90]]],
  entrada: [[0.5, 0.95, [0, -120, 0]]], saida: [[0.5, 0.95, [0, 110, 30]]], eixo_roda: [[0.1, 0.4, [320, 0, 0]]], roda: [[0.42, 0.9, [0, 0, 330]]], carcaca: [[0.1, 0.5, [0, 0, -330]]], balanca: [],
};
export const grupoDe = (nome: string, id: string): string => (/^(pinhao|placa_pinhao|parafusos_pinhao|marca_pinhao)$/.test(nome) ? 'pinhao' : nome === 'primaria' ? 'primaria' : id === 'trans.corrente' ? 'corrente' : id === 'trans.coroa' ? 'coroa' : id === 'motor.pistao' ? 'pistao' : id === 'motor.biela' ? 'biela' : id === 'motor.virabrequim' ? 'vira' : id === 'motor.cilindro' ? 'cilindro' : id === 'motor.carcaca' ? 'carcaca'
  : id === 'cambio.eixo_saida' ? 'saida' : id === 'cambio.eixo_entrada' && nome !== 'ponta_entrada' ? 'entrada' : id === 'roda.t' ? 'roda' : id === 'roda.t.eixo' ? 'eixo_roda' : id === 'quadro.balanca' ? 'balanca' : 'embreagem');
export function noTrem(grupo: string, u: number): P3 { let d: P3 = [0, 0, 0]; for (const [a, b, ate] of TREM[grupo] ?? []) { const k = entre(u, a, b); d = [0, 1, 2].map((i) => d[i] + (ate[i] - d[i]) * k) as P3; } return d; }
