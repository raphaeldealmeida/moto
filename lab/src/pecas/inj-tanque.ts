// P98: a injeção dentro do tanque detalhado (tanque-interno.glb, ficha u41.1). Onde o tanque e o módulo da bomba ficam no referencial dos GLB da injeção,
// a altura da gasolina para cada quantidade de litros, o sensor de nível e a mangueira. Os números vêm de ref/blender/inj_tanque.py, que mostra as contas;
// test/inj-tanque.test.ts confere. Puro (sem Three.js). Milímetros; X para a frente, Y para cima, Z para a direita.
export type P3 = [number, number, number];

/** Inclinação do tanque na moto (P92): a frente 6,15° para baixo. */
export const INCLINA = (6.15 * Math.PI) / 180;
const C = Math.cos(INCLINA), S = Math.sin(INCLINA);
/** Do arquivo do tanque (X para a frente, Y para a esquerda, Z para cima, origem na boca) para os GLB da injeção. */
export const ORIGEM_TANQUE: P3 = [821.8 - 717.1418, 965 - 651.7184, 0];
export const noTanque = ([x, y, z]: P3): P3 => [C * x + S * z + ORIGEM_TANQUE[0], -S * x + C * z + ORIGEM_TANQUE[1], -y];

/** O módulo da bomba (inj-bomba.glb, feito com a flange de 90 mm) encaixado na sede: encolhe para o gargalo passar na boca de Ø55 do tanque e deita com ele. */
export const ESCALA_MODULO = 0.8;
const K = ESCALA_MODULO, MO: P3 = [83.9447, -39.8517, 1.4625];
export const dirModulo = ([x, y, z]: P3): P3 => [K * (C * x + S * y), K * (-S * x + C * y), K * z];
export const noModulo = (p: P3): P3 => { const d = dirModulo(p); return [d[0] + MO[0], d[1] + MO[1], d[2] + MO[2]]; };
/** As peças que vão com o módulo. O resto de inj-bomba.glb (tanque em caixa, boia, placa, parafusos e mangueira) só serve à versão anterior da página. */
export const NO_MODULO = new Set(['bomba_flange', 'bomba_carcaca', 'bomba_motor', 'bomba_roda', 'bomba_cotovelo', 'bomba_tela', 'regulador', 'regulador_esfera', 'regulador_mola', 'bomba_conector', 'bomba_chicote', 'fio_vermelho', 'fio_preto', 'fio_branco', 'engate', 'gas_bomba', 'gas_coluna', 'gas_succao']);
/** As de inj-tanque.glb, no lugar delas. */
export const DO_TANQUE = ['gasolina', 'placa_bomba', 'parafusos_bomba', 'sensor_base', 'sensor_braco', 'mangueira', 'gas_mangueira'] as const;
/** Centro da sede da bomba, no fundo do tanque. */
export const SEDE: P3 = noTanque([49.24, -1.46, -213.72]);

/** Altura (Y) da gasolina a cada meio litro, de 0 a 12, com a moto em pé: volume do oco do tanque desenhado, que dá 13,2 litros até o teto (o manual diz 12). */
export const NIVEIS = [89.6, 113.2, 123.6, 133.1, 142.0, 150.6, 158.7, 166.6, 174.2, 181.5, 188.7, 195.6, 202.4, 209.2, 215.9, 222.7, 229.5, 236.4, 243.4, 250.7, 258.1, 265.7, 273.5, 281.8, 290.7];
export function nivelDe(litros: number): number { const x = Math.min(NIVEIS.length - 1, Math.max(0, litros * 2)), i = Math.min(NIVEIS.length - 2, Math.floor(x)); return NIVEIS[i] + (NIVEIS[i + 1] - NIVEIS[i]) * (x - i); }

/** Pino do braço do sensor de nível e o comprimento do braço até a boia (supostos). O braço do arquivo está na horizontal, para a frente. */
export const PIVO_SENSOR: P3 = [-65.59, 250.57, 11.7], BRACO = 112, FUNDO_BRACO = -Math.asin(0.94);
/** Giro do braço (rad, positivo para cima): a boia acompanha a gasolina até o fim do curso. */
export const giroDoSensor = (litros: number) => Math.max(FUNDO_BRACO, Math.asin(Math.min(1, Math.max(-1, (nivelDe(litros) - PIVO_SENSOR[1]) / BRACO))));

const no = (x: number, y: number, z: number) => noModulo([x, y, z]), inj = (s: number): P3 => [21.5 - Math.SQRT1_2 * s, 16.5 + Math.SQRT1_2 * s, 0];
/** Caminho da mangueira, da saída da bomba ao injetor (suposto: o manual só mostra que ela passa por baixo do tanque). Os mesmos pontos do script. */
export const MANGUEIRA: P3[] = [no(26, 155.4, -43), no(26, 155.4, -50), [117, 74.5, -53], [109, 70, -62], [89, 68, -66], [66, 70.5, -50], [44, 74, -37], [16, 78, -42], [-14, 85, -50], [-36, 95, -42], [-46, 96, -24], [-44.5, 87, -8], inj(80), inj(68)];
/** A mesma curva lisa do script (Catmull-Rom), para o que corre por dentro não sair da mangueira. */
export function lisa(p: P3[], n = 6): P3[] {
  const q = (a: P3, b: P3): P3 => [2 * a[0] - b[0], 2 * a[1] - b[1], 2 * a[2] - b[2]], P = [q(p[0], p[1]), ...p, q(p[p.length - 1], p[p.length - 2])], out: P3[] = [];
  for (let i = 1; i < P.length - 2; i++) for (let j = 0; j < n; j++) { const t = j / n; out.push([0, 1, 2].map((k) => { const [a, b, c, d] = [P[i - 1][k], P[i][k], P[i + 1][k], P[i + 2][k]]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); }) as P3); }
  return [...out, p[p.length - 1]];
}
