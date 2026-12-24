// Busca de peças em linguagem comum: cada palavra precisa aparecer em algum lugar, sem ligar para acento, plural simples ou "do/da".
const VAZIAS = new Set(['de', 'do', 'da', 'dos', 'das', 'o', 'a', 'os', 'as', 'e', 'para', 'com', 'no', 'na']);
export const simples = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const palavras = (q: string) => simples(q).split(/\s+/).filter((p) => p && !VAZIAS.has(p)).map((p) => (p.length > 4 ? p.replace(/s$/, '') : p));
export const combina = (texto: string, q: string) => { const t = simples(texto); return palavras(q).every((p) => t.includes(p)); };
/** Ordem do resultado: nome igual, nome que começa com a busca ou com a primeira palavra dela, todas as palavras no nome, o resto. */
export function relevancia(nome: string, q: string): number {
  const n = simples(nome), b = simples(q.trim());
  return n === b ? 0 : n.startsWith(b) ? 1 : n.startsWith(palavras(q)[0] ?? b) ? 2 : combina(nome, q) ? 3 : 4;
}
