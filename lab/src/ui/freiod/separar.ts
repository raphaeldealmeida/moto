// A ordem em que cada peça sai ao separar a pinça e o cilindro da manete: primeiro o que prende, depois o que estava preso. Puro.
// O lugar final é o de ../../pecas/freio-vivo.ts; aqui só muda quando cada uma sai, para nenhuma atravessar a outra no caminho.
import { deslocarFreio, type Estado } from '../../pecas/freio-vivo';
import type { P3 } from '../sistema/definicao';

const entre = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** De quando a quando, no curso do separar (0 a 1). As travas saem primeiro, as metades esperam o pino, e o suporte espera a pinça sair das guias. */
const QUANDO: [RegExp, number, number][] = [
  [/^trava$/, 0, 0.1], [/^parafuso_metades/, 0, 0.6], [/^(suporte|arruela_|guia_)/, 0.68, 1], [/^(metade|capa|pastilha|pistao_[01]|vedador|guarda_po|sangrador|banjo)/, 0.42, 0.95],
  [/^pivo$/, 0, 0.3], [/^manete$/, 0.22, 0.6], [/^(pistao_mestre|labio|mola_mestre)/, 0.4, 1],
];
export function separar(nome: string, s: Estado, ex: number): P3 {
  if (nome === 'pino' || nome === 'mola') {      // duas que não saem em linha reta: o pino corre pelo furo, para o lado da roda; a mola está sob a borda das metades e só sai quando elas abrem
    const f = deslocarFreio(nome, s, 1), z = deslocarFreio(nome, s, 0), d = f.map((x, i) => x - z[i]);
    const o: P3 = nome === 'pino' ? [d[0] * entre(ex, 0.26, 0.34), d[1] * entre(ex, 0.26, 0.34), -58 * (entre(ex, 0.08, 0.26) - entre(ex, 0.34, 0.44))] : [d[0] * entre(ex, 0.8, 1), d[1] * entre(ex, 0.62, 0.86), d[2] * entre(ex, 0.8, 1)];
    return [o[0] + z[0], o[1] + z[1], o[2] + z[2]];
  }
  const q = QUANDO.find(([r]) => r.test(nome)); return deslocarFreio(nome, s, q ? entre(ex, q[1], q[2]) : ex);
}
