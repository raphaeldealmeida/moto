// O caminho de cada peça ao separar. O lugar final é o da vista explodida de sempre (`ex` em ../../pecas/inj-viva.ts). Milímetros, no referencial dos GLB.
// Puro: o teste de colisão usa isto.
import { giraMotor, PARTES_INJ, PENDEM, poseInj, type Movimento, type P3 } from '../../pecas/inj-viva';
import { aoGlb, daGlb, dirModulo, giroDoSensor, NO_MODULO, PIVO_SENSOR } from '../../pecas/inj-tanque';
import { PARTES_CAIXA, separarCaixa } from '../../pecas/inj-caixa';
import { LEVA_ROTOR, NO_VIRA } from './pecas';

const entre = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
type Trecho = [number, number, [number | null, number | null, number | null]];
const N = null, RAIZ = Math.SQRT1_2;
/** Os trechos de cada peça que não vai em linha reta: [começo, fim, para onde] (null mantém a coordenada). No injetor, as coordenadas são as dele:
 *  (ao longo, para o lado do conector, para a direita). Achados por busca, para nada atravessar nada; o teste confere. */
const TRECHOS: Record<string, Trecho[]> = {
  inj_tubo: [[0, 0.3, [170, N, N]], [0.33, 0.62, [N, 0, 0]], [0.66, 1, [40, N, N]]],
  inj_agulha: [[0, 0.2, [68, 0, 0]]],
  inj_mola: [[0, 0.3, [170, N, N]], [0.33, 0.62, [N, 0, 0]], [0.66, 1, [71, N, N]]],
  inj_nucleo: [[0, 0.3, [170, N, N]], [0.33, 0.62, [N, 0, 0]], [0.66, 1, [83, N, N]]],
  inj_filtro: [[0, 0.3, [170, N, N]], [0.33, 0.62, [N, 0, 0]], [0.66, 1, [98, N, N]]],
  inj_arruela: [[0.33, 0.67, [36, N, N]], [0.67, 1, [N, 38, N]]],
  inj_anel_baixo: [[0.66, 1, [45, 38, 0]]],
  presilha: [[0, 0.33, [96, N, N]], [0.33, 0.66, [N, 38, N]]],
  adaptador: [[0, 0.2, [104, 38, 64]], [0.86, 1, [N, N, 0]]],
  disco: [[0, 0.5, [-75, 0, 0]]],
  eixo: [[0, 0.2, [-150, N, N]], [0.25, 1, [0, 0, -100]]],
  motor_passo: [[0, 0.2, [N, N, 320]], [0.7, 1, [-42.43, 42.43, 0]]],
  parafuso_injetor: [[0, 0.2, [-61.52, 115.26, 0]]],
  tmap: [[0, 0.2, [0, 31.2, 25.04]]],
  luva: [[0, 0.2, [N, N, 150]], [0.25, 1, [50, 0, 0]]],
  abracadeira_1: [[0.5, 1, [22, 0, 0]]],
  abracadeira_2: [[0.2, 0.5, [54, 0, 0]], [0.76, 0.88, [70, 0, 0]]],      // o resto, só depois de o cabeçote, que pende menos (P116), sair da frente
  bomba_flange: [[0, 0.2, [N, N, 320]], [0.25, 1, [0, 140, 0]]],
  bomba_carcaca: [[0, 0.2, [N, N, 150]], [0.7, 1, [-30, 140, 0]]],
  bomba_motor: [[0.33, 0.67, [-88, N, N]], [0.67, 1, [N, 140, N]]],
  regulador: [[0, 0.34, [0, 162, 0]]],
  regulador_esfera: [[0, 0.5, [0, 190, 0]]],
  regulador_mola: [[0, 0.2, [0, 200, 0]]],
  tanque: [[0, 0.3, [0, 250, 0]]],
  sensor_base: [[0, 0.3, [0, 500, 0]], [0.32, 1, [-190, 300, 0]]],
  sensor_braco: [[0, 0.3, [0, 500, 0]], [0.32, 1, [-190, 300, 0]]],
  placa_bomba: [[0.3, 1, daGlb(dirModulo([0, 95, 0]))]],
  parafusos_bomba: [[0.3, 1, daGlb(dirModulo([0, 65, 0]))]],
  engate: [[0, 0.2, [0, 0, -70]]],
  // O filtro em linha e os tubos dele saem juntos para a esquerda e se afastam ao comprido (P103). O corpo do filtro é soldado: o papel fica dentro.
  mangueira: [[0.26, 0.38, [0, 0, -108]], [0.4, 0.7, [-45, N, N]]],
  mangueira_filtro: [[0.26, 0.38, [0, 0, -108]], [0.4, 0.7, [45, N, N]]],
  filtro_corpo: [[0.26, 0.38, [0, 0, -108]]],
  filtro_papel: [[0.26, 0.38, [0, 0, -108]]],
  engates_filtro: [[0.26, 0.38, [0, 0, -108]]],
  sensor_temperatura: [[0, 0.5, [20, 0, 0]], [0.5, 1, [85, -24, 0]]],      // primeiro fica para trás, até sair do cabeçote que avança
  pistao: [[0, 0.2, [130, -150, 0]]],
  rotor: [[0, 0.4, [-60, N, N]], [0.45, 1, [0, -60, 0]]],
};
/** Onde a peça para. É o lugar da vista explodida de sempre; as braçadeiras, que são anéis apertados na luva, vão com ela. */
export const lugarFinal = (nome: string): P3 => (nome.startsWith('abracadeira') ? PARTES_INJ.luva.ex : PARTES_INJ[nome]?.ex ?? [0, 0, 0]);
/** Quem espera o quê: o módulo da bomba, o tanque sair de cima; as peças do corpo de borboleta e do injetor, a caixa do filtro sair de trás. */
export const COMECO = { bomba: 0.3, injetor: 0.5 } as const;
/** As do tanque não pendem com a admissão: sobem na vertical da moto. */
const CEDO = new Set(['tanque', 'sensor_base', 'sensor_braco', 'placa_bomba', 'parafusos_bomba', 'mangueira', 'mangueira_filtro', 'filtro_corpo', 'filtro_papel', 'engates_filtro']);
/** Quanto a peça já andou ao separar. As do módulo da bomba (NO_MODULO) andam no referencial dele, menor e deitado com o tanque. */
export function separar(nome: string, u: number): P3 {
  if (PARTES_CAIXA[nome]) return separarCaixa(nome, u);
  if (NO_MODULO.has(nome)) u = (u - COMECO.bomba) / (1 - COMECO.bomba); else if (!CEDO.has(nome)) u = (u - COMECO.injetor) / (1 - COMECO.injetor);
  if (u <= 0) return [0, 0, 0];
  const injetor = PARTES_INJ[nome]?.arquivo === 'injetor', f = lugarFinal(nome), ate: P3 = injetor ? [RAIZ * (f[1] - f[0]), RAIZ * (f[0] + f[1]), f[2]] : f;
  let d: P3 = [0, 0, 0]; for (const [a, b, para] of TRECHOS[nome] ?? [[0, 1, ate] as Trecho]) { const k = entre(u, a, b); d = d.map((x, i) => x + ((para[i] ?? x) - x) * k) as P3; }
  return injetor ? [RAIZ * (d[1] - d[0]), RAIZ * (d[0] + d[1]), d[2]] : CEDO.has(nome) ? aoGlb(d) : PENDEM.has(nome) ? giraMotor(d) : d;
}

/** Quanto a esfera do regulador sobe (mm), e o comprimento da mola dele, que encurta junto. */
export const CURSO_REGULADOR = 2.8;
const MOLA_REG = { alto: 249, comprimento: 8 };
/** Onde está cada peça, no referencial dela (o dos GLB ou, para NO_MODULO, o do módulo da bomba): a pose de sempre, mais o que esta página move (o rotor na ponta do virabrequim, o regulador) e o quanto se separou.
 *  Um ponto p vai para: centro + R(a)·(E·(p − centro)) + o, com E a escala em Y (só a mola do regulador). */
export function posta(nome: string, m: Movimento, u: number, giroBomba: number, regulador = 0, litros = 12): { a: number; eixo: 'x' | 'z'; centro: P3; o: P3; escala: number } {
  if (!PARTES_INJ[nome] || nome === 'tanque') return { a: nome === 'sensor_braco' ? giroDoSensor(litros) : 0, eixo: 'z', centro: nome === 'sensor_braco' ? PIVO_SENSOR : [0, 0, 0], o: separar(nome, u), escala: 1 };
  const p = poseInj(nome, m, 0, giroBomba), d = separar(nome, u), leva = NO_VIRA.has(nome) ? LEVA_ROTOR : [0, 0, 0], o: P3 = [p.o[0] + d[0] + leva[0], p.o[1] + d[1] + leva[1], p.o[2] + d[2] + leva[2]];
  let escala = 1; const centro: P3 = [...p.centro] as P3;
  if (nome === 'regulador_esfera') o[1] += CURSO_REGULADOR * regulador;
  if (nome === 'regulador_mola') { escala = 1 - (CURSO_REGULADOR * regulador) / MOLA_REG.comprimento; centro[1] = MOLA_REG.alto; }
  return { a: p.a, eixo: p.eixo, centro, o, escala };
}
