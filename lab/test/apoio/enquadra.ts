// A conta da câmera do molde (sistema/pagina.ts, `livre` e `doVista`) em pixels de tela: confere sem navegador se uma peça inteira cabe na área livre e se não fica atrás de um visor.
// As medidas dos palcos são as do estilo (lab/src/estilo.css), aproximadas: `peTopo` desconta a legenda do pé da cena.
import type { Vista } from '../../src/ui/sistema/definicao';
import type { Obstaculo } from '../../src/ui/sistema/nomes';

export interface Palco { nome: string; w: number; h: number; peTopo: number; estreita: boolean }
/** Janela de 1300 × 880, de 1366 × 768 (a mais baixa que ainda tem o painel ao lado) e celular de 390. */
export const PALCOS: Palco[] = [{ nome: '1300 × 880', w: 868, h: 590, peTopo: 520, estreita: false }, { nome: '1366 × 768', w: 934, h: 478, peTopo: 418, estreita: false }, { nome: '390', w: 358, h: 560, peTopo: 448, estreita: true }];
const ao = (a: ArrayLike<number>, b: ArrayLike<number>) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: number[]) => a.map((x) => x / Math.hypot(...a)), vet = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A área livre de um palco, com os nomes ligados. */
export const livreDe = (p: Palco) => ({ x0: 8, x1: p.w - 8, y0: p.estreita ? 62 : 8, y1: p.peTopo - 6 });
/** De um ponto da cena (mm) para o pixel da tela. */
export function projetor(v: Vista, p: Palco): (q: ArrayLike<number>) => [number, number] {
  const l = livreDe(p), pxmm = Math.min((l.x1 - l.x0) / v.w, Math.max(80, l.y1 - l.y0) / v.h), dist = p.h / (2 * Math.tan(Math.PI / 12) * pxmm), d = unit([...v.d]), r = unit(vet(v.up ? [v.up[0], v.up[1], v.up[2] ?? 0] : [0, 1, 0], d)), u = vet(d, r), cx = (l.x0 + l.x1) / 2, cy = (l.y0 + l.y1) / 2;
  return (q) => { const e = [q[0] - v.a[0], q[1] - v.a[1], q[2] - v.a[2]], k = (pxmm * dist) / (dist - ao(e, d)); return [cx + ao(e, r) * k, cy - ao(e, u) * k]; };
}
export interface Caixa { x0: number; x1: number; y0: number; y1: number }
/** A caixa, em pixels, de uma lista de pontos (três números por ponto). */
export function caixaNaTela(pontos: ArrayLike<number>, v: Vista, p: Palco, salto = 1): Caixa {
  const f = projetor(v, p), c = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (let i = 0; i < pontos.length; i += 3 * salto) { const [x, y] = f([pontos[i], pontos[i + 1], pontos[i + 2]]); c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y); }
  return c;
}
/** Quantos pixels a caixa passa da área livre (0: cabe). */
export const sobra = (c: Caixa, p: Palco) => { const l = livreDe(p); return Math.max(0, l.x0 - c.x0, c.x1 - l.x1, l.y0 - c.y0, c.y1 - l.y1); };
/** Que parte dos pontos fica atrás dos visores (0 a 1). */
export function atras(pontos: ArrayLike<number>, v: Vista, p: Palco, quadros: Obstaculo[], salto = 1): number {
  const f = projetor(v, p); let n = 0, t = 0;
  for (let i = 0; i < pontos.length; i += 3 * salto) { const [x, y] = f([pontos[i], pontos[i + 1], pontos[i + 2]]); t++; if (quadros.some((q) => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h)) n++; }
  return n / t;
}
