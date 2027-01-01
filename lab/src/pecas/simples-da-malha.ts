// Modelo simples (L1) das peças que só existiam como malha da página de um sistema: cilindros, anéis e caixas do tamanho da malha,
// gerados por test/fichas-malhas.test.ts (GERAR=1) em dados/simples-da-malha.json. Servem à ficha do catálogo e a nenhuma conta. Não entram em #MOTO,
// porque lá a peça já faz parte do desenho do conjunto dela; as de NA_MOTO, que não fazem parte de conjunto nenhum, entram, com a malha detalhada.
import dados from '../../../dados/simples-da-malha.json';
import { deslocar, FORMAS_POR_DISCO, PECAS_EMBREAGEM, refEmbreagem } from './embreagem';
import type { Forma, Geometria, V3 } from './freio-d';

interface Simples { cor: string; soltas?: true; resumo?: Forma[]; formas: Forma[] }
export const SIMPLES = dados as unknown as Record<string, Simples>;

/** Até onde vai, ao separar, a peça da embreagem que mais se afasta (m). A tampa fecha por cima de todas: é a primeira a sair e a que para mais longe. */
export function pontaDaEmbreagem(): number {
  const { nF } = refEmbreagem();
  return Math.max(...PECAS_EMBREAGEM.flatMap((id) => Array.from({ length: nF * FORMAS_POR_DISCO }, (_, k) => deslocar(id, k, 0, 1, nF))));
}
/** Distância a mais da tampa (m): a haste do acionador entra 35 mm nela, e com isto já está toda fora a 25 % da separação. */
const FOLGA_TAMPA = 0.08;
/** Peças que aparecem em #MOTO com a malha da ficha, e para onde vão ao separar (m). */
export const NA_MOTO: Record<string, V3> = { 'u15.1': [0, -(pontaDaEmbreagem() + FOLGA_TAMPA), 0], 'u41.1': [0, 0, 0.12] };

export function geometriaDaMalha(): Geometria[] {
  return Object.entries(SIMPLES).map(([id, { cor, soltas, resumo, formas }]) => {
    const f = formas[0], rotulo: V3 = 'centro' in f ? f.centro : [0, 0, 0];
    return { id, cor, formas, explosao: NA_MOTO[id] ?? [0, 0, 0], rotulo, semEnvelope: soltas, resumo };
  });
}
