// P97: a caixa do filtro de ar DT581064 (ref/blender/caixa_ar_ug2.py, inj-caixa.glb): de que ficha é cada malha, a ordem da prancha 19 ao separar e por onde o
// ar passa. Puro (sem Three.js). Milímetros, no referencial dos GLB da injeção (X para a frente, Y para cima, Z para a direita; origem no eixo da borboleta).
import { aoGlb } from './inj-tanque';
import type { P3 } from './inj-viva';

export interface ParteCaixa { ficha: string; cor: string; acab: 'plastico' | 'aco'; /** parede que se vê através. */ vidro?: true }
const PRETO = '#4d535e', BORRACHA = '#2b2f36', ACO = '#b4bbc5';
export const PARTES_CAIXA: Record<string, ParteCaixa> = {
  caixa_baixo: { ficha: 'injecao.caixa_filtro_ar', cor: PRETO, acab: 'plastico', vidro: true }, caixa_buchas: { ficha: 'injecao.caixa_filtro_ar', cor: '#b0764a', acab: 'aco' },
  tampa: { ficha: 'injecao.caixa_filtro_ar', cor: PRETO, acab: 'plastico', vidro: true }, duto: { ficha: 'injecao.caixa_filtro_ar', cor: PRETO, acab: 'plastico', vidro: true },
  parafusos_caixa: { ficha: 'u19.2', cor: ACO, acab: 'aco' }, elemento_quadro: { ficha: 'u19.3', cor: '#5a6470', acab: 'plastico' }, elemento_papel: { ficha: 'u19.3', cor: '#e6d9b8', acab: 'plastico' },
  junta_cima: { ficha: 'u19.4', cor: BORRACHA, acab: 'plastico' }, junta_baixo: { ficha: 'u19.4', cor: BORRACHA, acab: 'plastico' },
  respiro_tubo: { ficha: 'u19.6', cor: BORRACHA, acab: 'plastico' }, respiro_presilhas: { ficha: 'u19.7', cor: ACO, acab: 'aco' },
  abracadeira_tubo_1: { ficha: 'u19.8', cor: ACO, acab: 'aco' }, abracadeira_tubo_2: { ficha: 'u19.8', cor: ACO, acab: 'aco' },
  dreno_tubo: { ficha: 'u19.9', cor: BORRACHA, acab: 'plastico' }, dreno_presilha: { ficha: 'u19.10', cor: ACO, acab: 'aco' }, tubo_ligacao: { ficha: 'u19.11', cor: BORRACHA, acab: 'plastico', vidro: true },
};
export const NOMES_CAIXA = Object.keys(PARTES_CAIXA);
/** As fichas que só existem dentro da caixa. */
export const FICHAS_CAIXA = new Set(Object.values(PARTES_CAIXA).map((p) => p.ficha));

/** O meio do duto, da boca até a tampa. Curva e comprimento pelos anéis das fotos, apertados para caber. Corre num plano só, subindo 25,5 graus em relação à tampa (nas fotos, uns 27), o que na moto é quase a horizontal (P116). */
export const DUTO_AR: P3[] = [[151.0, 200.9, -65.0], [149.2, 200.0, -48.6], [147.3, 199.1, -32.1], [145.5, 198.2, -15.7], [143.5, 197.3, 0.7], [140.5, 195.9, 16.9], [135.3, 193.4, 32.5], [128.0, 189.9, 46.9], [117.1, 184.7, 58.0], [103.1, 178.0, 63.9], [88.3, 171.0, 66.2], [73.4, 163.9, 66.6], [58.5, 156.8, 66.1], [43.6, 149.6, 64.3], [29.0, 142.7, 60.7], [15.3, 136.1, 54.2], [2.7, 130.1, 45.3], [-10.2, 124.0, 36.8], [-23.4, 117.7, 29.1], [-36.7, 111.3, 21.5], [-50.0, 105.0, 14.0], [-53.2, 103.5, 12.2]];
/** Do duto à boca do corpo de borboleta: pela tampa, através do elemento (de cima para baixo) e pela boca de dentro do tubo de ligação. */
export const dentroDaCaixa = (lado: number): P3[] => [[-92, 92, 20 + 16 * lado], [-132, 95, 6 + 38 * lado], [-148, 64, 2 + 44 * lado], [-150, 38, 42 * lado], [-144, 8, 34 * lado], [-130, -28, 22 * lado], [-116, -44, 9 * lado], [-112, -28, 5 * lado], [-104, -10, 5 * lado], [-88, -1, 6 * lado], [-60, 0, 7 * lado]];
/** Entre que alturas fica o papel do elemento. */
export const PAPEL: [number, number] = [40, 64];

// ---------- Separar: a tampa sai pelo lado direito, por baixo do tanque que sobe, e a pilha se arruma atrás da moto, na ordem da prancha ----------
const entre = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const ATRAS = -380, LADO = 270;
/** Para trás é na horizontal da moto, para a caixa não subir até o tanque; a pilha segue o eixo da peça, que pende com a admissão. */
const paraTras = (k: number): P3 => aoGlb([ATRAS * k, 0, 0]);
/** Quanto cada parte sobe em relação à caixa, e quanto vai para a frente dela. */
const SOBE: Record<string, [number, number]> = {
  parafusos_caixa: [235, 0], tampa: [165, 0], duto: [165, 0], junta_cima: [112, 0], elemento_quadro: [78, 0], elemento_papel: [78, 0], junta_baixo: [44, 0], caixa_baixo: [0, 0], caixa_buchas: [0, 0],
  tubo_ligacao: [0, 0], abracadeira_tubo_1: [0, 64], abracadeira_tubo_2: [0, 47], respiro_tubo: [0, 42], respiro_presilhas: [0, 42], dreno_tubo: [-48, 0], dreno_presilha: [-20, 0],
};
// O tubo de ligação fica na parede, como na prancha: a boca de dentro é maior que o furo, e só sai dobrando a borracha.
const DE_CIMA = new Set(['parafusos_caixa', 'tampa', 'duto']);
export function separarCaixa(nome: string, u: number): P3 {
  const [y, x] = SOBE[nome];
  if (DE_CIMA.has(nome)) { const sai = nome === 'parafusos_caixa' ? 46 * entre(u, 0, 0.08) : 0; const t = paraTras(entre(u, 0.27, 0.5)); return [t[0], t[1] + sai + (y - sai) * entre(u, 0.28, 0.5), LADO * (entre(u, 0.08, 0.26) - entre(u, 0.52, 0.78))]; }
  const t = paraTras(entre(u, 0.27, 0.5)); return [t[0] + x * entre(u, 0.4, 0.7), t[1] + y * entre(u, 0.3, 0.5), 0];
}
