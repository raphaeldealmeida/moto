// Modelo simples (L1) das peças que só existiam como malha da página de um sistema: cilindros, anéis e caixas do tamanho da malha,
// gerados por test/fichas-malhas.test.ts (GERAR=1) em dados/simples-da-malha.json. Servem à ficha do catálogo e a nenhuma conta. Não entram em #MOTO,
// porque lá a peça já faz parte do desenho do conjunto dela; as de NA_MOTO, que não fazem parte de conjunto nenhum, entram.
import dados from '../../../dados/simples-da-malha.json';
import { deslocar, PECAS_EMBREAGEM, refEmbreagem } from './embreagem';
import type { Forma, Geometria, V3 } from './freio-d';

interface Simples { cor: string; soltas?: true; resumo?: Forma[]; formas: Forma[] }
export const SIMPLES = dados as unknown as Record<string, Simples>;

/** Até onde vai, em #MOTO, a peça da embreagem que mais se afasta (m), com as mesmas formas de `geometriaEmbreagem`. A tampa fecha por cima de todas: é a mais externa. */
export function pontaDaEmbreagem(): number {
  const { nF } = refEmbreagem();
  return Math.max(...PECAS_EMBREAGEM.map((id) => deslocar(id, id === 'embreagem.discos' ? 6 : 2, 0, 1, nF)));
}
/** Distância a mais da tampa (m). Dá, a 100 %, uns 7 cm livres até a haste do acionador, o mesmo espaço que há entre as outras peças da fileira. */
const FOLGA_TAMPA = 0.043;
/** Peças sem outro modelo simples que aparecem em #MOTO (as malhas de todas vêm de ./por-dentro.ts), e para onde vão ao separar (m). */
export const NA_MOTO: Record<string, V3> = { 'u15.1': [0, -(pontaDaEmbreagem() + FOLGA_TAMPA), 0], 'u41.1': [0, 0, 0.12], 'injecao.caixa_filtro_ar': [-0.2, 0, 0.04],
  'abs.unidade': [0, 0, 0], 'u37.6': [0, 0, 0.02], 'u37.4': [0, 0, 0.06], 'u37.5': [0, 0, 0.04], 'u37.13': [0, 0, -0.04], 'p15.3': [0, 0, -0.05], 'p15.4': [0, 0, -0.06], 'u37.11': [0, 0, -0.07], 'u37.12': [0, 0, -0.08] };

export function geometriaDaMalha(): Geometria[] {
  return Object.entries(SIMPLES).map(([id, { cor, soltas, resumo, formas }]) => {
    const f = formas[0], rotulo: V3 = 'centro' in f ? f.centro : [0, 0, 0];
    return { id, cor, formas, explosao: NA_MOTO[id] ?? [0, 0, 0], rotulo, semEnvelope: soltas, resumo };
  });
}
