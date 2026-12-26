// O caminho de cada peça ao separar o câmbio: primeiro saem as peças da troca, depois os dois conjuntos se afastam, cada eixo sai de dentro das engrenagens e elas se
// abrem em fila. O lugar final é o da vista explodida de sempre (`ex`, em ../../pecas/cambio-viva.ts). Milímetros. Puro: o teste de colisão usa isto.
import { naVista, PARTES, type P3 } from '../../pecas/cambio-viva';

const C = Math.cos(0.75), S = Math.sin(0.75), entre = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** [ao longo do eixo, para cima na vista por trás, para o fundo]: onde é fácil pensar os caminhos. */
type Xpq = [number, number, number];
const deMm = ([x, y, z]: P3): Xpq => [x, y * S + z * C, -y * C + z * S];
/** Cada trecho: [quando, até quando, até onde]. `null` deixa aquela medida como está. */
type Trecho = [number, number, [number | null, number | null, number | null]];
/** Primeiro as peças da troca saem inteiras para a frente; o pedal desencaixa do eixo dele, o eixo da troca sai pela direita, depois o trinco, depois o tambor com os garfos.
 *  Só então os dois conjuntos se afastam, as engrenagens saem do eixo de entrada pela esquerda e do de saída pela direita, o eixo muda de altura e elas voltam, em fila. */
const FRENTE = 130, PEDAL = /^(braco_externo|tirante|pedal|borracha_pedal|pino_pedal)$/, TRINCO = /trinco|rolete/, PONTA = /^(colar|anel_o|.*pinhao)$/;
function trechos(nome: string, f: Xpq): Trecho[] {
  const { arquivo } = PARTES[nome], eixo = nome === 'eixo_entrada' || nome === 'eixo_saida', sai: Trecho = [0, 0.14, [null, null, FRENTE]];
  if (PEDAL.test(nome)) return [sai, [0.1, 0.18, [60, null, null]], [0.16, 0.25, [null, -170, null]], [0.22, 0.4, [f[0], null, null]], [0.38, 0.5, [null, f[1], null]], [0.88, 1, f]];
  if (TRINCO.test(nome)) return [sai, [0.3, 0.41, [f[0], null, null]], [0.4, 0.47, [null, f[1], null]], [0.88, 1, f]];
  if (arquivo === 'troca') return [sai, [0.16, 0.32, [f[0], null, null]], [0.3, 0.38, [null, f[1], null]], [0.88, 1, f]];
  if (arquivo === 'seletor') return [sai, [0.42, 0.5, [f[0] + 245, f[1], null]], [0.48, 0.6, [f[0], null, null]], [0.88, 1, f]];
  const sobe = arquivo === 'entrada' ? 76 : 12, junto: Trecho = [0.52, 0.62, [0, sobe, 0]]; if (eixo) return [junto, [0.72, 0.8, f]];
  return [junto, [0.6, 0.73, [arquivo === 'entrada' ? 140 : PONTA.test(nome) ? 60 : -150, null, null]], ...(PONTA.test(nome) ? [[0.72, 0.8, [null, f[1], null]] as Trecho] : []), [0.78, 0.92, f]];
}
export function separar(nome: string, u: number): P3 {
  const f = deMm(PARTES[nome].ex); let d: Xpq = [0, 0, 0];
  for (const [a, b, ate] of trechos(nome, f)) { const k = entre(u, a, b); d = d.map((x, i) => x + ((ate[i] ?? x) - x) * k) as Xpq; } return naVista(...d);
}
