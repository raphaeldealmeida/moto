// Grafo de interfaces (plano v8): peças, composição, conexões e procedimentos com precedência.
// Fonte: dados/grafo.json. Puro (sem DOM), para os testes de contrato.
import grafoJson from '../../../dados/grafo.json';
import { fatos } from '../fatos';

export type TipoConexao = 'forca' | 'fluido' | 'sinal' | 'torque' | 'fixacao';
export interface Sistema { id: string; nome: string; experimentos: string[]; pagina: string }   // pagina '' = ainda sem 3D
export interface Peca {
  id: string; nome: string; sistema: string; nivel: 'L0' | 'L1' | 'L2';
  fatos: string[]; funcao: string; codigo?: string;
}
export interface Conexao { id: string; de: string; para: string; tipo: TipoConexao; descricao: string }
export interface Passo {
  id: string; texto: string; pecas: string[];
  movimento: { direcao: 'radial' | 'lateral' | 'tras' | 'cima' | 'esterco'; distancia: number };
}
export interface Procedimento {
  id: string; nome: string; fonte: string; passos: Passo[];
  precedencia: [string, string][]; montagem: string[];
}
export interface Grafo { sistemas: Sistema[]; pecas: Peca[]; conexoes: Conexao[]; procedimentos: Procedimento[] }

export const grafo = grafoJson as unknown as Grafo;
export const TIPOS: TipoConexao[] = ['forca', 'fluido', 'sinal', 'torque', 'fixacao'];

export function peca(id: string, g: Grafo = grafo): Peca {
  const p = g.pecas.find((x) => x.id === id);
  if (!p) throw new Error(`peça desconhecida: ${id}`);
  return p;
}

/** Nós externos aceitos nas conexões (o piloto e o solo não são peças). */
export const EXTERNOS: Record<string, string> = { 'externo.piloto': 'piloto', 'externo.solo': 'solo', 'externo.combustao': 'combustão' };

/** Contrato do grafo: referências válidas, ids únicos, procedimentos sem ciclo. */
export function problemasDoGrafo(g: Grafo = grafo, idsFatos: Set<string> = new Set(fatos.map((f) => f.id))): string[] {
  const erros: string[] = [];
  const unicos = (lista: { id: string }[], nome: string) => {
    const vistos = new Set<string>();
    for (const x of lista) { if (vistos.has(x.id)) erros.push(`${nome} repetido: ${x.id}`); vistos.add(x.id); }
    return vistos;
  };
  const sistemas = unicos(g.sistemas, 'sistema');
  for (const s of g.sistemas) if (!/^(F5(-[A-Z]+)?|E\d{3})?$/.test(s.pagina ?? '')) erros.push(`${s.id}: página 3D inválida ${s.pagina}`);
  const pecas = unicos(g.pecas, 'peça');
  unicos(g.conexoes, 'conexão');
  unicos(g.procedimentos, 'procedimento');
  for (const p of g.pecas) {
    if (!sistemas.has(p.sistema)) erros.push(`${p.id}: sistema desconhecido ${p.sistema}`);
    for (const f of p.fatos) if (!idsFatos.has(f)) erros.push(`${p.id}: fato desconhecido ${f}`);
    if (!p.funcao) erros.push(`${p.id}: sem função`);
  }
  const no = (id: string) => pecas.has(id) || id in EXTERNOS;
  for (const c of g.conexoes) {
    if (!no(c.de)) erros.push(`${c.id}: origem desconhecida ${c.de}`);
    if (!no(c.para)) erros.push(`${c.id}: destino desconhecido ${c.para}`);
    if (!TIPOS.includes(c.tipo)) erros.push(`${c.id}: tipo inválido ${c.tipo}`);
  }
  const ligadas = new Set(g.conexoes.flatMap((c) => [c.de, c.para]));
  for (const p of g.pecas) if (!ligadas.has(p.id)) erros.push(`${p.id}: peça solta (sem conexão)`);
  for (const pr of g.procedimentos) {
    const passos = new Set(pr.passos.map((p) => p.id));
    for (const p of pr.passos) for (const x of p.pecas) if (!pecas.has(x)) erros.push(`${pr.id}/${p.id}: peça desconhecida ${x}`);
    for (const [a, b] of pr.precedencia) if (!passos.has(a) || !passos.has(b)) erros.push(`${pr.id}: precedência com passo desconhecido ${a} → ${b}`);
    if (ordemTopologica(pr) === null) erros.push(`${pr.id}: precedência com ciclo`);
    // A ordem escrita dos passos precisa respeitar a precedência.
    const pos = new Map(pr.passos.map((p, i) => [p.id, i]));
    for (const [a, b] of pr.precedencia) if ((pos.get(a) ?? 0) >= (pos.get(b) ?? 0)) erros.push(`${pr.id}: ${a} vem depois de ${b} na lista`);
  }
  return erros;
}

/** Ordem topológica dos passos (Kahn); null se houver ciclo. */
export function ordemTopologica(pr: Procedimento): string[] | null {
  const ent = new Map(pr.passos.map((p) => [p.id, 0]));
  for (const [, b] of pr.precedencia) ent.set(b, (ent.get(b) ?? 0) + 1);
  const fila = pr.passos.map((p) => p.id).filter((id) => ent.get(id) === 0);
  const ordem: string[] = [];
  while (fila.length) {
    const a = fila.shift()!;
    ordem.push(a);
    for (const [x, b] of pr.precedencia) if (x === a) { ent.set(b, ent.get(b)! - 1); if (ent.get(b) === 0) fila.push(b); }
  }
  return ordem.length === pr.passos.length ? ordem : null;
}

/** Passos que já podem ser feitos, dados os feitos. */
export function liberados(pr: Procedimento, feitos: Set<string>): string[] {
  return pr.passos
    .filter((p) => !feitos.has(p.id) && pr.precedencia.every(([a, b]) => b !== p.id || feitos.has(a)))
    .map((p) => p.id);
}

/** Caminho de uma grandeza: segue conexões de um tipo a partir de uma peça (para a animação do fluxo). */
export function vizinhos(id: string, tipos: TipoConexao[], g: Grafo = grafo): Conexao[] {
  return g.conexoes.filter((c) => (c.de === id || c.para === id) && tipos.includes(c.tipo));
}
