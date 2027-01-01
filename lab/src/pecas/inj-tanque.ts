// P98: a injeção dentro do tanque detalhado (tanque-interno.glb, ficha u41.1). Onde o tanque e o módulo da bomba ficam no referencial dos GLB da injeção,
// a altura da gasolina para cada quantidade de litros, o sensor de nível e a mangueira. Os números vêm de ref/blender/inj_tanque.py, que mostra as contas;
// test/inj-tanque.test.ts confere. Puro (sem Three.js). Milímetros; X para a frente, Y para cima, Z para a direita.
import { valor } from '../parametros';
import { eixoDaBorboleta } from './lugar-motor';
export type P3 = [number, number, number];

/** A admissão (caixa de ar, corpo de borboleta e injetor) pende a frente para baixo na moto (P101). Os GLB da injeção foram feitos com ela na horizontal: o referencial deles inteiro
 *  fica assim inclinado na moto. O que não gira com ela (tanque, bomba, sensor de nível, nível da gasolina) é dado aqui nos eixos da moto e convertido. */
export const ADMISSAO = valor('injecao.admissao_inclinacao');
const CA = Math.cos(ADMISSAO), SA = Math.sin(ADMISSAO);
/** Dos eixos da moto (X para a frente, Y para cima, Z para a direita, a partir do eixo da borboleta) para os dos GLB, e a volta. Mm ou metros. */
export const aoGlb = ([x, y, z]: P3): P3 => [CA * x - SA * y, SA * x + CA * y, z];
export const daGlb = ([x, y, z]: P3): P3 => [CA * x + SA * y, -SA * x + CA * y, z];

/** Inclinação do tanque na moto (P92): a frente 6,15° para baixo. */
export const INCLINA = (6.15 * Math.PI) / 180;
/** A mesma, vista do referencial dos GLB da injeção: a admissão pende mais do que o tanque. */
export const INCLINA_GLB = INCLINA - ADMISSAO;
const C = Math.cos(INCLINA_GLB), S = Math.sin(INCLINA_GLB);
/** Eixo da borboleta na moto (mm, frente e altura), tirado do lugar do motor (P116). O tanque, a bomba, o filtro e o nível não andam com o motor: são dados em mm da moto e convertidos aqui. */
export const CORPO_MOTO = ((c) => [c[0] * 1000, c[2] * 1000] as const)(eixoDaBorboleta());
/** De mm da moto (frente, altura a partir do chão, direita) para os eixos da moto a partir da borboleta. */
const naMoto = (x: number, y: number, z: number): P3 => [x - CORPO_MOTO[0], y - CORPO_MOTO[1], z];
/** Do arquivo do tanque (X para a frente, Y para a esquerda, Z para cima, origem na boca) para os GLB da injeção. */
export const ORIGEM_TANQUE: P3 = aoGlb([821.8 - CORPO_MOTO[0], 965 - CORPO_MOTO[1], 0]);
export const noTanque = ([x, y, z]: P3): P3 => [C * x + S * z + ORIGEM_TANQUE[0], -S * x + C * z + ORIGEM_TANQUE[1], -y];

/** O módulo da bomba (inj-bomba.glb, feito com a flange de 90 mm) encaixado na sede: encolhe para o gargalo passar na boca de Ø55 do tanque e deita com ele. */
export const ESCALA_MODULO = 0.8;
const K = ESCALA_MODULO, MO: P3 = noTanque([17.24, -1.4625, -353.32]);
export const dirModulo = ([x, y, z]: P3): P3 => [K * (C * x + S * y), K * (-S * x + C * y), K * z];
export const noModulo = (p: P3): P3 => { const d = dirModulo(p); return [d[0] + MO[0], d[1] + MO[1], d[2] + MO[2]]; };
/** As peças que vão com o módulo. O resto de inj-bomba.glb (tanque em caixa, boia, placa, parafusos e mangueira) só serve à versão anterior da página. */
export const NO_MODULO = new Set(['bomba_flange', 'bomba_carcaca', 'bomba_motor', 'bomba_roda', 'bomba_cotovelo', 'bomba_tela', 'regulador', 'regulador_esfera', 'regulador_mola', 'bomba_conector', 'bomba_chicote', 'fio_vermelho', 'fio_preto', 'fio_branco', 'engate', 'gas_bomba', 'gas_coluna', 'gas_succao']);
/** As de inj-tanque.glb, no lugar delas. */
export const DO_TANQUE = ['gasolina', 'placa_bomba', 'parafusos_bomba', 'sensor_base', 'sensor_braco', 'mangueira', 'gas_mangueira', 'mangueira_filtro', 'filtro_corpo', 'filtro_papel', 'engates_filtro', 'gas_filtro'] as const;
/** As do filtro de gasolina em linha e dos tubos dele (P103). */
export const DO_FILTRO = /^(filtro_|engates_filtro|gas_filtro)/;
/** Centro da sede da bomba, no fundo do tanque. */
export const SEDE: P3 = noTanque([49.24, -1.46, -213.72]);

/** Altura da gasolina acima do eixo da borboleta (escrita em mm do chão), na vertical da moto, a cada meio litro, de 0 a 12, com a moto em pé: volume do oco do tanque desenhado, que dá 13,2 litros até o teto (o manual diz 12). */
export const NIVEIS = [741.4, 764.9, 775.3, 784.8, 793.8, 802.3, 810.5, 818.3, 825.9, 833.2, 840.4, 847.3, 854.1, 860.9, 867.6, 874.4, 881.2, 888.1, 895.2, 902.4, 909.8, 917.4, 925.2, 933.6, 942.5].map((h) => h - CORPO_MOTO[1]);
export function nivelDe(litros: number): number { const x = Math.min(NIVEIS.length - 1, Math.max(0, litros * 2)), i = Math.min(NIVEIS.length - 2, Math.floor(x)); return NIVEIS[i] + (NIVEIS[i + 1] - NIVEIS[i]) * (x - i); }

/** Pino do braço do sensor de nível (nos eixos da moto e no referencial dos GLB) e o comprimento do braço até a boia (supostos). O braço do arquivo está na horizontal da moto, para a frente. */
export const PIVO_NA_MOTO: P3 = naMoto(651.55, 902.29, 11.7), PIVO_SENSOR: P3 = aoGlb(PIVO_NA_MOTO), BRACO = 112, FUNDO_BRACO = -Math.asin(0.94);
/** Giro do braço (rad, positivo para cima): a boia acompanha a gasolina até o fim do curso. */
export const giroDoSensor = (litros: number) => Math.max(FUNDO_BRACO, Math.asin(Math.min(1, Math.max(-1, (nivelDe(litros) - PIVO_NA_MOTO[1]) / BRACO))));

const no = (x: number, y: number, z: number) => noModulo([x, y, z]), mt = (x: number, y: number, z: number): P3 => aoGlb(naMoto(x, y, z)), inj = (s: number): P3 => [21.5 - Math.SQRT1_2 * s, 16.5 + Math.SQRT1_2 * s, 0];
/** Filtro em linha, debaixo do tanque (P103): a ponta do bico da frente (mm da moto), o comprimento e o raio. Fica ao comprido da moto, à esquerda da flange da bomba, como na prancha 41 da UG2;
 *  tamanho, lugar exato e lado de entrada são supostos. */
export const FILTRO = { ponta: [834, 708, -50] as P3, comprimento: 96, raio: 15 } as const;
/** Ponto do filtro: `s` mm para trás da ponta da frente, e um desvio para cima e para a direita. */
export const noFiltro = (s: number, sobe = 0, lado = 0): P3 => mt(FILTRO.ponta[0] - s, FILTRO.ponta[1] + sobe, FILTRO.ponta[2] + lado);
/** Caminho das mangueiras (suposto): da saída da bomba, em laço, à frente do filtro; e de trás do filtro ao injetor. Os mesmos pontos do script. */
export const MANGUEIRA_FILTRO: P3[] = [no(26, 155.4, -43), no(26, 155.4, -50), mt(827.6, 730.5, -44.2), mt(826.3, 731.1, -51.9), mt(830.4, 729.8, -58.9), mt(837, 727.3, -63), mt(843.7, 724.1, -65), mt(850.8, 720.7, -64.9), mt(855.8, 716.1, -61.9), mt(856.3, 711.5, -56.3), mt(851.6, 708.6, -51.3), mt(844, 708, -50), noFiltro(-6.2)];
export const MANGUEIRA: P3[] = [noFiltro(102.2), noFiltro(105), mt(721.5, 707.7, -49.6), mt(711, 707.8, -45.2), mt(703.3, 709, -37.7), mt(698.6, 709.6, -30.3), mt(694.6, 708.8, -22.4), mt(690.6, 705.1, -15.1), mt(686.1, 698.3, -9.3), mt(680.9, 689.6, -4.2), mt(675, 680, -0.5), inj(82), inj(75), inj(68)];
/** Por dentro do filtro: a gasolina entra em volta do papel, atravessa-o e sai pelo meio. */
export const PELO_FILTRO: P3[] = [noFiltro(2), noFiltro(12), noFiltro(18), noFiltro(21.6, 0.4), noFiltro(23, 4.5), noFiltro(24, 8.6), noFiltro(25.6, 11.2), noFiltro(29, 11.8), noFiltro(34, 11.7), noFiltro(44, 11.5), noFiltro(50, 6), noFiltro(56, 1), noFiltro(70), noFiltro(84), noFiltro(98)];
/** A mesma curva lisa do script (Catmull-Rom), para o que corre por dentro não sair da mangueira. */
export function lisa(p: P3[], n = 6): P3[] {
  const q = (a: P3, b: P3): P3 => [2 * a[0] - b[0], 2 * a[1] - b[1], 2 * a[2] - b[2]], P = [q(p[0], p[1]), ...p, q(p[p.length - 1], p[p.length - 2])], out: P3[] = [];
  for (let i = 1; i < P.length - 2; i++) for (let j = 0; j < n; j++) { const t = j / n; out.push([0, 1, 2].map((k) => { const [a, b, c, d] = [P[i - 1][k], P[i][k], P[i + 1][k], P[i + 2][k]]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); }) as P3); }
  return [...out, p[p.length - 1]];
}
