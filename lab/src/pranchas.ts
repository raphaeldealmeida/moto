// Catálogo por prancha (como o catálogo de peças da Bajaj e o da BikeAparts): lista de pranchas à esquerda, a figura e a tabela de itens ao lado.
// Dois catálogos em dados/pranchas.json: a UG2 FI ABS (padrão; a geração da moto do dono, 27/03/2026) e a carburada BS IV (referência).
// Na carburada os itens vêm das fichas (catalogo.prancha e catalogo.item); na UG2 vêm de dados/catalogo-ug2.json (carregado só na página do catálogo).
import dadosJson from '../../dados/pranchas.json';
import { catalogo, type Ficha } from './catalogo';

export type IdCatalogo = 'ug2' | 'carburada';
export interface Prancha { chave: string; titulo: string; titulo_pt: string; imagem: string }
export interface DadosCatalogo { rotulo: string; catalogo: string; documento: string; nota: string; pranchas: Prancha[] }
const dados = dadosJson as unknown as { padrao: IdCatalogo; catalogos: Record<IdCatalogo, DadosCatalogo> };

export const catalogosDePranchas = dados.catalogos;
export const catalogoPadrao: IdCatalogo = dados.padrao;
/** Pranchas da carburada (o catálogo local), as que `catalogo.prancha` das fichas numera. */
export const pranchas: Prancha[] = dados.catalogos.carburada.pranchas;
export const pranchasUg2: Prancha[] = dados.catalogos.ug2.pranchas;
export const catalogoDaPrancha = dados.catalogos.carburada;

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

/** Fichas de uma prancha da carburada, na ordem dos itens; as sem item (peças de contexto) vão para o fim. */
export function fichasDaPrancha(chave: string): Ficha[] {
  return catalogo.filter((f) => chaveDaFicha(f) === chave)
    .sort((a, b) => {
      const ia = itemLimpo(a), ib = itemLimpo(b);
      if (!ia && ib) return 1;
      if (ia && !ib) return -1;
      return ordemItem(ia, ib) || a.id.localeCompare(b.id);
    });
}

/** Item de uma prancha da UG2 (dados/catalogo-ug2.json). */
export interface ItemUg2 { item: string; codigo: string; descricao: string; qtd: number; obs: string }

let porCodigo: Map<string, Ficha[]> | null = null;
/** Ficha de um item da UG2: a que guarda esta prancha e este item; senão qualquer uma com o código (preferindo as ligadas à UG2). */
export function fichaDoItemUg2(prancha: string, it: ItemUg2): Ficha | undefined {
  if (!porCodigo) {
    porCodigo = new Map();
    for (const f of catalogo) for (const c of new Set(f.codigos.map((x) => x.codigo))) (porCodigo.get(c) ?? porCodigo.set(c, []).get(c)!).push(f);
  }
  const l = porCodigo.get(it.codigo) ?? [];
  return l.find((f) => f.catalogoUg2?.prancha === prancha && f.catalogoUg2.item === it.item) ?? l.find((f) => f.catalogoUg2) ?? l[0];
}

export const rotuloPrancha = (p: Prancha) => `${p.chave.padStart(p.chave.length === 1 ? 2 : 1, '0')} - ${p.titulo_pt}`;
export const chaveOrdenada = (a: Prancha, b: Prancha) => num(a.chave) - num(b.chave) || a.chave.localeCompare(b.chave);
