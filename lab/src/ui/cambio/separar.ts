// O caminho de cada peça ao separar o câmbio: primeiro saem as peças da troca, depois os dois conjuntos se afastam, cada eixo sai de dentro das engrenagens e elas se
// abrem em fila. O lugar final é o da vista explodida de sempre (`ex`, em ../../pecas/cambio-viva.ts). Milímetros. Puro: o teste de colisão usa isto.
import { daVista, EIXO_E, EIXO_S, naVista, PARTES, SOBE, VARAO, type P3 } from '../../pecas/cambio-viva';

const entre = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** [ao longo do eixo, para cima na tela, para o fundo]: onde é fácil pensar os caminhos. */
type Xpq = [number, number, number];
const DESENCAIXA = ((): Xpq => { const [, p, q] = daVista([0, ...EIXO_E]), l = Math.hypot(p, q); return [0, (8 * p) / l, (8 * q) / l]; })();
/** Para que lado cada garfo sai da engrenagem dele: o C só abre na direção do eixo do garfo. O resto da troca sai pelo meio dos dois lados, e os pinos se retiram dos sulcos. */
const lado = (v: readonly number[], c: readonly number[]): [number, number] => { const [, p, q] = daVista([0, v[0] - c[0], v[1] - c[1]]), l = Math.hypot(p, q); return [p / l, q / l]; };
const SAI_S = lado(VARAO.s5, EIXO_S), SAI_E = lado(VARAO.e34, EIXO_E), SAI: [number, number] = [(SAI_S[0] + SAI_E[0]) / 2, (SAI_S[1] + SAI_E[1]) / 2], SOLTA = 34;
/** Cada trecho: [quando, até quando, até onde]. `null` deixa aquela medida como está. */
type Trecho = [number, number, [number | null, number | null, number | null]];
/** Primeiro as peças da troca saem inteiras para baixo; o pedal desencaixa do eixo dele, o eixo da troca sai pela direita, depois o trinco, depois o tambor com os garfos.
 *  Só então os dois conjuntos se afastam, as engrenagens saem do eixo de entrada pela esquerda e do de saída pela direita, o eixo muda de altura e elas voltam, em fila. */
const FRENTE = 130, PEDAL = /^(braco_externo|tirante|pedal|borracha_pedal|pino_pedal)$/, TRINCO = /trinco|rolete/, PONTA = /^(colar|anel_o|.*pinhao)$/;
function trechos(nome: string, f: Xpq): Trecho[] {
  const { arquivo } = PARTES[nome], eixo = nome === 'eixo_entrada' || nome === 'eixo_saida', d = /^garfo_[56]|^varao_saida|^mola_varao/.test(nome) ? SAI_S : /^garfo_34|^varao_entrada/.test(nome) ? SAI_E : SAI, sai: Trecho[] = [[0, 0.05, [null, d[0] * SOLTA, d[1] * SOLTA]], [0.05, 0.14, [null, 0, FRENTE]]];
  if (PEDAL.test(nome)) return [...sai, [0.1, 0.18, [60, null, null]], [0.16, 0.25, [null, -170, null]], [0.22, 0.4, [f[0], null, null]], [0.38, 0.5, [null, f[1], null]], [0.88, 1, f]];
  if (TRINCO.test(nome)) return [...sai, [0.3, 0.41, [f[0], null, null]], [0.4, 0.47, [null, f[1], null]], [0.88, 1, f]];
  if (arquivo === 'troca') return [...sai, [0.16, 0.32, [f[0], null, null]], [0.3, 0.38, [null, f[1], null]], [0.88, 1, f]];
  if (arquivo === 'seletor') return [...sai, [0.42, 0.5, [f[0] + 245, f[1], null]], [0.48, 0.6, [f[0], null, null]], [0.88, 1, f]];
  // Os dentes se soltam antes, na direção de um eixo para o outro; só depois os conjuntos sobem na tela.
  const junto: Trecho[] = arquivo === 'entrada' ? [[0.5, 0.54, DESENCAIXA], [0.54, 0.62, [0, ...SOBE.entrada]]] : [[0.54, 0.62, [0, ...SOBE.saida]]]; if (eixo) return [...junto, [0.72, 0.8, f]];
  return [...junto, [0.6, 0.73, [arquivo === 'entrada' ? 140 : PONTA.test(nome) ? 60 : -150, null, null]], ...(PONTA.test(nome) ? [[0.72, 0.8, [null, f[1], null]] as Trecho] : []), [0.78, 0.92, f]];
}
export function separar(nome: string, u: number): P3 {
  const f = daVista(PARTES[nome].ex); let d: Xpq = [0, 0, 0];
  for (const [a, b, ate] of trechos(nome, f)) { const k = entre(u, a, b); d = d.map((x, i) => x + ((ate[i] ?? x) - x) * k) as Xpq; } return naVista(...d);
}
