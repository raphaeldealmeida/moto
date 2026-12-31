// Modelo simples (L1) das peças que só existiam como malha da página de um sistema: cilindros, anéis e caixas do tamanho da malha,
// gerados por test/fichas-malhas.test.ts (GERAR=1) em dados/simples-da-malha.json. Servem à ficha do catálogo; não entram em #MOTO,
// porque lá a peça já faz parte do desenho do conjunto dela, nem em conta nenhuma.
import dados from '../../../dados/simples-da-malha.json';
import type { Forma, Geometria, V3 } from './freio-d';

interface Simples { cor: string; soltas?: true; resumo?: Forma[]; formas: Forma[] }
export const SIMPLES = dados as unknown as Record<string, Simples>;

export function geometriaDaMalha(): Geometria[] {
  return Object.entries(SIMPLES).map(([id, { cor, soltas, resumo, formas }]) => {
    const f = formas[0], rotulo: V3 = 'centro' in f ? f.centro : [0, 0, 0];
    return { id, cor, formas, explosao: [0, 0, 0], rotulo, semEnvelope: soltas, resumo };
  });
}
