// N1 · Manutenção por sistema (F8, lote 1 em diante): dados/manutencao/<arquivo>.json. Cada número tem fonte e variante,
// ou aponta para um fato de dados/fatos.json (que já tem fonte). Contrato testado em test/manutencao.test.ts.
import { fatos, UNIDADES_SI } from './fatos';
import { grafo } from './pecas/grafo';
import { ficha } from './catalogo';

export interface FonteM { documento: string; local: string }
export interface ValorM {
  nome: string; texto: string; fato?: string; limiteFato?: string;
  valor?: number; faixa?: [number, number]; unidade?: string; fonte?: FonteM; variante?: string;
}
export interface Manutencao {
  sistema: string; nome: string; paraQue: string; pecas: string[]; valores: ValorM[];
  quando: { operacao: string; intervalo: number; texto: string; fonte: FonteM; variante: string }[];
  como: { titulo: string; passos: string[]; fonte: FonteM; variante: string }[];
  sintomas: { sintoma: string; causas: string[]; fonte: FonteM }[];
  fisica: { experimento: string; texto: string }[];
}

const arquivos = import.meta.glob<Manutencao>('../../dados/manutencao/*.json', { eager: true, import: 'default' });
export const manutencoes: Record<string, Manutencao> = Object.fromEntries(
  Object.entries(arquivos).map(([p, m]) => [p.split('/').pop()!.replace('.json', ''), m]));

const temFonte = (f?: FonteM) => !!f && !!f.documento && !!f.local;

export function problemasDaManutencao(lista: Record<string, Manutencao> = manutencoes): string[] {
  const e: string[] = [];
  const ids = new Set(fatos.map((f) => f.id));
  const sistemas = new Set(grafo.sistemas.map((s) => s.id));
  for (const [arq, m] of Object.entries(lista)) {
    if (!sistemas.has(m.sistema)) e.push(`${arq}: sistema desconhecido ${m.sistema}`);
    if (!m.paraQue) e.push(`${arq}: sem "para que serve"`);
    for (const p of m.pecas) if (!ficha(p)) e.push(`${arq}: peça ${p} sem ficha no catálogo`);
    for (const v of m.valores) {
      if (v.fato || v.limiteFato) {
        for (const f of [v.fato, v.limiteFato]) if (f && !ids.has(f)) e.push(`${arq}: ${v.nome}: fato ${f} não existe`);
      } else {
        if (v.valor === undefined || !v.unidade || !UNIDADES_SI.has(v.unidade)) e.push(`${arq}: ${v.nome}: valor sem unidade SI`);
        if (!temFonte(v.fonte) || !v.variante) e.push(`${arq}: ${v.nome}: sem fonte ou variante`);
        if (v.faixa && v.valor !== undefined && (v.valor < v.faixa[0] || v.valor > v.faixa[1])) e.push(`${arq}: ${v.nome}: valor fora da faixa`);
      }
    }
    for (const q of m.quando) {
      if (!(q.intervalo >= 0)) e.push(`${arq}: ${q.operacao}: intervalo inválido (em metros; 0 = diário)`);
      if (!temFonte(q.fonte) || !q.variante) e.push(`${arq}: ${q.operacao}: sem fonte ou variante`);
    }
    for (const c of m.como) if (!temFonte(c.fonte) || !c.variante || !c.passos.length) e.push(`${arq}: ${c.titulo}: sem passos, fonte ou variante`);
    for (const s of m.sintomas) if (!temFonte(s.fonte) || !s.causas.length) e.push(`${arq}: ${s.sintoma}: sem causas ou fonte`);
    for (const f of m.fisica) if (!/^E\d{3}$/.test(f.experimento)) e.push(`${arq}: física aponta para ${f.experimento}`);
  }
  return e;
}
