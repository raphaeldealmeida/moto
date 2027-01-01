// O caminho de cada peça ao separar o arrefecimento, na ordem da oficina: o reservatório, as mangueiras, o radiador com a ventoinha, o termostato e a bomba.
// O lugar final é o da vista explodida de sempre (`ex`, em ../../pecas/arref-viva.ts). Milímetros, no referencial do arquivo de cada peça. Puro: o teste de colisão usa isto.
import { refArref } from '../../pecas/arrefecimento';
import { PARTES, type P3 } from '../../pecas/arref-viva';

const entre = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** Cada trecho: [quando, até quando, até onde]. `null` deixa aquela medida como está. */
type Trecho = [number, number, [number | null, number | null, number | null]];
function trechos(nome: string): Trecho[] {
  const { ex: f, arquivo, ficha } = PARTES[nome];
  if (/reservatorio|respiro|ladrao/.test(nome)) return nome.startsWith('parafuso') ? [[0, 0.07, [null, f[1], null]], [0.06, 0.12, f]] : nome === 'tampa_reservatorio' || nome === 'mangueira_respiro' ? [[0.05, 0.16, [40, f[1], 40]], [0.15, 0.2, f]] : [[0.05, 0.16, f]];
  if (nome.startsWith('parafuso_t_')) return [[0.62, 0.64, [30, null, null]], [0.64, 0.68, [30, f[1], f[2]]], [0.68, 0.71, f]];
  if (ficha === 'arref.tubo_t') return [[0.68, 0.7, [30, null, null]], [0.7, 0.75, [30, f[1], f[2]]], [0.75, 0.78, f]];
  if (nome.includes('quente')) return [[0.14, 0.2, [-10, 0, 60]], [0.2, 0.27, [-20, 0, f[2]]], [0.44, 0.48, f]];   // recua e sobe por trás do radiador; só avança depois que ele saiu
  if (nome.includes('derivacao') && arquivo === 'mangueiras') return [[0.56, 0.62, [64, 20, null]], [0.76, 0.8, f]];
  if (arquivo === 'mangueiras') return [[0.2, 0.23, [76, 0, -25]], [0.23, 0.3, f]];   // sai para a frente, entre o bico do radiador e o tubo em T, e só depois desce
  if (nome === 'tampa_pressao') return [[0.24, 0.3, [null, null, 60]], [0.3, 0.44, f]];
  if (arquivo === 'radiador') return [[0.3, 0.44, f]];
  if (arquivo === 'termostato') return nome.startsWith('parafuso_tampa') ? [[0.42, 0.48, f]] : nome === 'tampa_termostato' ? [[0.46, 0.53, f]] : [[0.5, 0.57, f]];
  if (nome === 'parafuso_dreno') return [[0.74, 0.77, [null, f[1], null]], [0.77, 0.8, f]];
  if (nome.startsWith('parafuso')) return [[0.74, 0.78, [null, null, f[2]]], [0.78, 0.8, f]];
  if (nome === 'tampa_bomba') return [[0.79, 0.83, [null, null, f[2]]], [0.83, 0.86, f]];
  return nome === 'porca' ? [[0.84, 0.9, f]] : nome === 'carcaca_bomba' ? [[0.95, 1, f]] : [[0.88, 0.92, [null, null, f[2]]], [0.92, 0.96, f]];
}
/** O sensor de temperatura sai para trás, pelo eixo da rosca (metros, na cena: direita, cima, trás). */
export const sensorSai = (u: number): P3 => { const k = 0.06 * entre(u, 0, 0.2), f = refArref().f; return [0, -f[2] * k, f[0] * k]; };
export function separar(nome: string, u: number): P3 { let d: P3 = [0, 0, 0]; for (const [a, b, ate] of trechos(nome)) { const k = entre(u, a, b); d = d.map((x, i) => x + ((ate[i] ?? x) - x) * k) as P3; } return d; }
