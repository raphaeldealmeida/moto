// O caminho de cada peça ao separar, uma vez para cada uma, para nada atravessar nada. O lugar final é o da vista explodida de sempre (`ex` em ../../pecas/oleo-viva.ts).
// Milímetros, no referencial dos GLB. Puro: o teste de colisão usa isto.
import { PARTES_OLEO, type P3 } from '../../pecas/oleo-viva';

const entre = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
type Trecho = [number, number, [number | null, number | null, number | null]];
function trechos(nome: string): Trecho[] {
  const { ex: f, arquivo } = PARTES_OLEO[nome];
  // A tela: o conjunto desce, a tampa sai, depois a gaiola com a malha.
  if (arquivo === 'tela') return nome === 'alojamento_tela' ? [[0, 0.12, f]] : [[0, 0.12, [null, f[1], null]], nome === 'tampa_tela' ? [0.14, 0.34, f] : [0.3, 0.46, f]];
  // O filtro: de fora para dentro, um de cada vez.
  const filtro: Record<string, number> = { parafuso_filtro_1: 0, parafuso_filtro_2: 0, tampa_filtro: 1, anel_filtro: 2, tampa_cega_filtro: 3, papel: 4, tampa_boca_filtro: 5, boca_filtro: 6 };
  if (nome in filtro) return [[0.04 * filtro[nome], 0.04 * filtro[nome] + 0.26, f]];
  if (nome.startsWith('parafuso')) return [[0.56, 0.66, f]];
  switch (nome) {
    case 'face_motor': return [[0.44, 0.6, f]];
    case 'guia_1': case 'guia_3': return [[0.6, 0.66, f]];
    case 'trava': return [[0.4, 0.54, f]];                   // a engrenagem sai antes dos parafusos que ela cobre
    case 'engrenagem_bomba': return [[0.42, 0.58, f]];
    case 'arruela_alivio': return [[0.58, 0.74, f]];
    case 'mola_alivio': return [[0.64, 0.8, f]];
    case 'pistao_alivio': return [[0.72, 0.86, f]];
    case 'rotor_dentro': return [[0.7, 0.86, f]];
    case 'rotor_fora': return [[0.84, 1, f]];
    default: return [[0, 1, f]];
  }
}
export function separar(nome: string, u: number): P3 { let d: P3 = [0, 0, 0]; for (const [a, b, ate] of trechos(nome)) { const k = entre(u, a, b); d = d.map((x, i) => x + ((ate[i] ?? x) - x) * k) as P3; } return d; }
