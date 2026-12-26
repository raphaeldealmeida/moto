// O caminho de cada peça ao separar o comando de válvulas, na ordem da oficina: a roda, a placa, os eixos dos balancins, os balancins, o comando, as travas, os pratos e as molas.
// As válvulas saem por baixo, uma de cada lado por vez. O lugar final é o da vista explodida de sempre (`ex`, em ../../pecas/valv-viva.ts). Milímetros. Puro: o teste de colisão usa isto.
import { LADOS, PARTES_VALV, type P3 } from '../../pecas/valv-viva';

const entre = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** Cada trecho: [quando, até quando, até onde]. `null` deixa aquela medida como está. */
type Trecho = [number, number, [number | null, number | null, number | null]];
/** O que não aparece separado: a corrente, as guias e o tensor, a tampa, as torres, o cilindro e o que se move dentro dele. */
export const FORA = (nome: string) => { const p = PARTES_VALV[nome]; return p.grupo === 'motor' || (p.grupo === 'corrente' && !/comando/.test(nome) && nome !== 'marcas_roda') || nome === 'cilindro' || nome === 'tampa' || nome.startsWith('torre'); };
/** Para soltar as travas, a oficina aperta a mola com uma ferramenta: o prato desce este tanto (mm), as travas saem de lado, e a mola se solta. */
const APERTA = 9, SOLTA: [number, number, number, number] = [0.68, 0.73, 0.8, 0.84];
export const aperto = (u: number) => APERTA * (entre(u, SOLTA[0], SOLTA[1]) - entre(u, SOLTA[2], SOLTA[3]));
function trechos(nome: string): Trecho[] {
  const { ex: f, grupo, lado } = PARTES_VALV[nome], base = nome.replace(/_(adm|esc)$/, '');
  if (nome === 'parafuso_comando') return [[0, 0.1, f]];
  if (nome === 'roda_comando' || nome === 'marcas_roda') return [[0.07, 0.1, [null, null, 6]], [0.1, 0.18, [null, 42, null]], [0.17, 0.28, [null, null, f[2]]], [0.27, 0.34, f]];   // sai do eixo, sobe por cima da parede do cabeçote e vai para fora
  if (nome === 'parafusos_placa') return [[0.3, 0.38, [null, null, f[2]]], [0.37, 0.43, f]];
  if (nome === 'placa_trava') return [[0.34, 0.42, [null, null, f[2]]], [0.4, 0.46, f]];
  if (base === 'eixo_balancim') return [[0.42, 0.54, [null, null, f[2]]], [0.53, 0.62, f]];
  if (grupo === 'comando') return [[0.6, 0.72, f]];
  if (!lado) return [];
  const l = LADOS[lado], ao = (k: number): Trecho[2] => [l.u[0] * k, l.u[1] * k, 0];
  if (base === 'parafusos') return [[0.53, 0.62, [f[0] - l.u[0] * 30, f[1] - l.u[1] * 30, 0]], [0.85, 0.97, f]];
  if (base === 'porcas') return [[0.53, 0.62, [f[0] - l.u[0] * 12, f[1] - l.u[1] * 12, 0]], [0.85, 0.97, f]];
  if (['balancim', 'rolete', 'pino_rolete', 'arruelas'].includes(base)) return [[0.53, 0.62, f]];
  if (base === 'travas' || base === 'travasb') { const k = base === 'travas' ? -5 : 5, x = l.v[0] * k, y = l.v[1] * k; return [[0.73, 0.76, [x, y, 0]], [0.75, 0.81, [l.u[0] * 33 + x, l.u[1] * 33 + y, 0]]]; }   // cada metade sai para o lado dela; no `ex` de sempre as duas trocam de lado
  if (base === 'pratos') return [[0.84, 0.9, f]]; if (base === 'molas') return [[0.84, 0.88, f]];
  if (base === 'valvulas') { const t = lado === 'esc' ? 0.76 : 0.87; return [[t, t + 0.09, ao(-102)], [t + 0.085, t + 0.13, f]]; }   // uma de cada vez: descem para dentro e se cruzariam
  return [];
}
export function separar(nome: string, u: number): P3 {
  let d: P3 = [0, 0, 0]; for (const [a, b, ate] of trechos(nome)) { const k = entre(u, a, b); d = d.map((x, i) => x + ((ate[i] ?? x) - x) * k) as P3; }
  if (nome.startsWith('pratos_')) { const l = LADOS[PARTES_VALV[nome].lado!], k = aperto(u); d = [d[0] - l.u[0] * k, d[1] - l.u[1] * k, d[2]]; } return d;
}
