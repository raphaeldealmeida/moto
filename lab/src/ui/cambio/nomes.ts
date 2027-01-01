// Os nomes das peças do câmbio: que peça, onde o traço toca nela e em que vistas cabe. Só dados. Milímetros, no referencial do câmbio.
import type { Desliza } from '../../pecas/cambio-viva';
import { CANAL, EIXO_E, EIXO_T, ESCALA, naVista, PEDAL, PINO_T, ROLETE, TAMBOR, VARAO, type P3 } from '../../pecas/cambio-viva';

export interface NomeC { t: string; parte: string; em: P3; l: string[]; /** só enquanto a força passa. */ comForca?: true; /** só com espaço de sobra. */ largo?: true; /** são cinco em volta: o traço vai à que está mais perto deste lado. */ volta5?: true; /** o ponto gira com a peça. */ gira?: true; /** só enquanto é esta a peça que desliza. */ so?: Desliza }
/** Em volta do eixo de entrada, do de saída e do pinhão: [ao longo do eixo, para cima na tela, para o fundo], nas medidas do desenho de 62 mm (o pinhão não encolheu). */
const nS = (x: number, p = 0, q = 0): P3 => naVista(x, p * ESCALA, q * ESCALA), nE = (x: number, p = 0, q = 0): P3 => { const [, y, z] = nS(x, p, q); return [x, y + EIXO_E[0], z + EIXO_E[1]]; }, nP = (p = 0, q = 0): P3 => naVista(142, p, q), s_ = (x: number, y: number, z: number): P3 => [x, y * ESCALA, z * ESCALA];
/** No plano do tambor com o eixo do garfo da 5ª: [ao longo do eixo, do eixo do garfo para o tambor (0 a 1), para quem olha por baixo e por trás]. */
const noGarfo = (x: number, t: number, s: number): P3 => { const a = VARAO.s5, dy = TAMBOR[0] - a[0], dz = TAMBOR[1] - a[1], l = Math.hypot(dy, dz); return [x, a[0] + dy * t - (s * dz) / l, a[1] + dz * t + (s * dy) / l]; };
const n = (t: string, parte: string, em: P3, l: string[], x: Partial<NomeC> = {}): NomeC => ({ t, parte, em, l, ...x });
export const NOMES: NomeC[] = [
  n('Eixo de entrada', 'eixo_entrada', nE(-60, 9, -4), ['cima', 'soltas', 'passo1', 'moto']), n('Eixo de saída', 'eixo_saida', nS(157, 9, -7), ['cima', 'soltas', 'passo1', 'moto']), n('Pinhão', 'pinhao', nP(-24, -8), ['cima', 'soltas', 'passo1']),
  ...([[1, 6.5, 48], [2, 111, 44], [3, 67, 40], [4, 48, 37], [5, 93, 34], [6, 25, 32]] as const).map(([k, x, r]) => n(`${k}ª da saída`, `s${k}`, nS(x, -r + 3, -4), ['cima'], { largo: true })),
  n('2ª da saída', 's2', nS(111, -40, -10), ['passo1']), n('3ª da saída', 's3', nS(67, -37, -10), ['passo1']), n('Vem da embreagem', 'eixo_entrada', nE(-112, 12, -5), ['cima', 'passo1r'], { comForca: true }), n('Vai para a corrente', 'pinhao', nS(173, 12, -5), ['cima', 'passo1r'], { comForca: true }),
  // Corte no par da 4ª.
  n('4ª da entrada', 'e34', nE(50, 19, 0), ['par4']), n('Eixo de entrada', 'eixo_entrada', nE(50, -7, -4), ['par4']), n('4ª da saída', 's4', nS(50, -28, 6), ['par4']), n('Eixo de saída', 'eixo_saida', nS(50, -4, -3), ['par4']),
  // As garras da 2ª.
  n('2ª da saída', 's2', s_(112, -30, -26), ['garras']), n('5ª da saída', 's5', s_(92, 24, -20), ['garras']), n('Garras', 'garras_s5e', s_(103, 16.9, -14.1), ['garras'], { volta5: true }), n('Janela', 's2', s_(111, -18.5, -13.5), ['garras'], { volta5: true }), n('Eixo de saída', 'eixo_saida', s_(133, 6, -10), ['garras']),
  // Os dentes, de cima.
  n('2ª da entrada', 'e2', nE(106, 16, -8), ['dentes']), n('3ª da entrada', 'e34', nE(67, 14, -8), ['dentes'], { largo: true }), n('2ª da saída', 's2', nS(111, -30, -14), ['dentes']), n('5ª da saída', 's5', nS(92, -20, -14), ['dentes']), n('3ª da saída', 's3', nS(66, -26, -14), ['dentes']),
  // A troca.
  n('Pedal', 'borracha_pedal', [224, PEDAL[0] + 14, PEDAL[1] + 128], ['seletor', 'aberta'], { gira: true }), n('Haste', 'tirante', [187.5, EIXO_T[0] - 34, EIXO_T[1] - 50], ['seletor']), n('Haste', 'tirante', [187.5, EIXO_T[0] - 34, EIXO_T[1] - 50], ['aberta'], { largo: true }), n('Eixo da troca', 'eixo_troca', [110, EIXO_T[0] - 5, EIXO_T[1] + 2], ['seletor', 'aberta']),
  n('Unha', 'garra', [-31, EIXO_T[0] * 0.68 + TAMBOR[0] * 0.32, EIXO_T[1] * 0.68 + TAMBOR[1] * 0.32], ['seletor', 'trinco'], { gira: true }), n('Unha', 'garra', [-31, EIXO_T[0] * 0.68 + TAMBOR[0] * 0.32, EIXO_T[1] * 0.68 + TAMBOR[1] * 0.32], ['aberta'], { largo: true, gira: true }), n('Estrela', 'estrela', [-28, TAMBOR[0] + 0.5, TAMBOR[1] + 10.5], ['trinco']), n('Estrela', 'estrela', [-20, TAMBOR[0] - 13, TAMBOR[1] + 6], ['aberta'], { largo: true }), n('Estrela', 'estrela', [-20, TAMBOR[0] - 13, TAMBOR[1] + 6], ['seletor'], { largo: true }), n('Tambor', 'tambor', [100, TAMBOR[0] - 8, TAMBOR[1] + 20], ['seletor', 'aberta']), n('Tambor', 'tambor', noGarfo(62, 1.1, 20), ['sulco']), n('Pino do garfo', 'garfo_5', noGarfo(CANAL.s5, 0.55, 3), ['sulco']),
  n('Trinco', 'braco_trinco', [-27, (PINO_T[0] * 2 + ROLETE[0]) / 3, (PINO_T[1] * 2 + ROLETE[1]) / 3], ['trinco']), n('Trinco', 'braco_trinco', [-27, (PINO_T[0] * 2 + ROLETE[0]) / 3, (PINO_T[1] * 2 + ROLETE[1]) / 3], ['aberta'], { largo: true }), n('Rolete', 'rolete', [-28, ROLETE[0], ROLETE[1]], ['trinco'], { gira: true }),
  ...(['s5', 's6', 'e34'] as const).map((d) => n('Garfo', d === 'e34' ? 'garfo_34' : `garfo_${d[1]}`, [CANAL[d] + 4, VARAO[d][0] - 6, VARAO[d][1] + 4], ['sulco', 'seletor'], { so: d })), n('Garfos', 'garfo_6', [CANAL.s6, VARAO.s6[0] - 6, VARAO.s6[1] + 2], ['aberta']), n('5ª da saída', 's5', nS(93, -30, 6), ['sulco'], { so: 's5' }), n('Eixo do garfo', 'varao_saida', [112, VARAO.s5[0] - 4, VARAO.s5[1]], ['sulco'], { largo: true }),
  n('Tambor', 'tambor', noGarfo(62, 1.1, 20), ['sulcoCorte']), n('Pino do garfo', 'garfo_5', noGarfo(CANAL.s5, 0.55, 0), ['sulcoCorte']), n('Garfo', 'garfo_5', noGarfo(CANAL.s5 + 11, -0.21, 0), ['sulcoCorte']), n('Eixo do garfo', 'varao_saida', [108, VARAO.s5[0], VARAO.s5[1]], ['sulcoCorte']),
  // Separado.
  n('Eixo de entrada', 'eixo_entrada', nE(40, 12, 0), ['aberta']), n('3ª e 4ª da entrada', 'e34', nE(62, 24, 0), ['aberta']), n('Eixo de saída', 'eixo_saida', nS(60, -11, 0), ['aberta']), n('Pinhão', 'pinhao', nP(26, 0), ['aberta'], { largo: true }),
  // Uma volta do eixo de entrada.
  n('Eixo de entrada', 'eixo_entrada', nE(-60, 0, 0), ['voltas']), n('Eixo de saída', 'eixo_saida', nS(-13, 0, 0), ['voltas']),
];
