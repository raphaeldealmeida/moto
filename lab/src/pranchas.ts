// Catálogo por prancha (como o catálogo de peças da Bajaj e o da BikeAparts): lista de pranchas à esquerda, a figura e a tabela de itens ao lado.
// Dados em dados/pranchas.json (títulos e imagem de cada prancha); os itens vêm das fichas (catalogo.prancha e catalogo.item).
import dadosJson from '../../dados/pranchas.json';
import { catalogo, type Ficha } from './catalogo';

export interface Prancha { chave: string; titulo: string; titulo_pt: string; imagem: string }
export const pranchas: Prancha[] = (dadosJson as unknown as { pranchas: Prancha[] }).pranchas;
export const catalogoDaPrancha = dadosJson as unknown as { catalogo: string; documento: string; nota: string };

const num = (chave: string) => parseInt(chave, 10);

/** Chave da prancha de uma ficha: "40A" e "56A" ficam marcados no item ("N (prancha 40 A)"); sem prancha, null. */
export function chaveDaFicha(f: Ficha): string | null {
  const c = f.catalogo;
  if (!c || !c.prancha) return null;
  const item = String(c.item ?? '');
  if (c.prancha === 40 && /prancha 40 ?A/i.test(item)) return '40A';
  if (c.prancha === 56 && /prancha 56 ?A/i.test(item)) return '56A';
  return String(c.prancha);
}

/** Item como aparece no catálogo da Bajaj (sem o sufixo "(prancha 40 A)"). */
export const itemLimpo = (f: Ficha) => String(f.catalogo?.item ?? '').replace(/\s*\(prancha [^)]*\)/i, '');

const ordemItem = (a: string, b: string) => {
  const na = parseInt(a, 10), nb = parseInt(b, 10);
  if (na !== nb) return (Number.isNaN(na) ? 1e9 : na) - (Number.isNaN(nb) ? 1e9 : nb);
  return a.localeCompare(b);
};

/** Fichas de uma prancha, na ordem dos itens; as sem item (peças de contexto) vão para o fim. */
export function fichasDaPrancha(chave: string): Ficha[] {
  return catalogo.filter((f) => chaveDaFicha(f) === chave)
    .sort((a, b) => {
      const ia = itemLimpo(a), ib = itemLimpo(b);
      if (!ia && ib) return 1;
      if (ia && !ib) return -1;
      return ordemItem(ia, ib) || a.id.localeCompare(b.id);
    });
}

export const rotuloPrancha = (p: Prancha) => `${p.chave.padStart(p.chave.length === 1 ? 2 : 1, '0')} - ${p.titulo_pt}`;
export const chaveOrdenada = (a: Prancha, b: Prancha) => num(a.chave) - num(b.chave) || a.chave.localeCompare(b.chave);
