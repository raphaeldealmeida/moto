// Catálogo de peças (F8): uma ficha por peça, em dados/catalogo/<sistema>.json (um arquivo por sistema, para que lotes
// em paralelo mexam em arquivos diferentes). Contrato em docs/contratos.md; teste em test/catalogo.test.ts.
import { grafo } from './pecas/grafo';

export type StatusCodigo = 'confirmado' | 'a confirmar';
export type Nivel3d = 'L0' | 'L1' | 'A' | 'M';
export type TipoFoto = 'catalogo' | 'anuncio' | 'manual';

export interface Fonte { documento: string; local: string }
export interface Codigo { codigo: string; variante: string; status: StatusCodigo; fonte: Fonte }
export interface Foto {
  arquivo: string; tipo: TipoFoto; url: string | null; documento: string | null; local: string | null;
  loja: string | null; vendedor: string | null; data: string; sha256: string;
}
export interface Compra { url: string; loja: string; pais: string; titulo: string; data: string; verificado: boolean }
/** Modelo detalhado (artístico, feito a partir das fotos): GLB em lab/public, referencial ISO, centrado na peça; a página o põe no centro do modelo simples. */
/** Conferência por silhueta (ref/blender/comparar_foto.py): IoU contra uma foto; `independente` = a foto não foi usada para fazer o modelo. */
export interface Conferencia3d { foto: string; vista: string; iou: number; independente: boolean; imagem: string; nota: string }
/** Notas gerais (1 a 5) dadas por juízes (modelo de visão sem o histórico da modelagem); laudo no repositório. */
export interface Juiz3d { rodada: number; cego?: boolean; versoes: Record<string, number>; laudo: string }
export interface Detalhado3d {
  arquivo: string; nota: string; fotos: string[]; origem: string;
  /** Quando a peça é parte de um arquivo da página das válvulas: que malhas mostrar. Elas já vêm no lugar delas no motor, com as cores daquela página. */ partes?: string[];
  /** Na moto, o modelo simples do comando fica um pouco mais alto que na página das válvulas: põe as malhas no centro dele. */ centrar?: boolean;
  /** Rotas onde a peça aparece aberta ou funcionando, com o texto do link. */ porDentro?: { rota: string; texto: string }[];
  conferencia?: Conferencia3d[]; juizes?: Juiz3d[];
}
export interface Modelo3d { nivel: Nivel3d | null; detalhe: string | null; origem: string | null; nota?: string; detalhado?: Detalhado3d; /** A mesma peça com outra ficha (carburada e UG2): usa o modelo simples daquela. */ mesmaDe?: string; /** Só esta forma (pela ordem) do modelo simples: uma guia do kit de duas. */ soForma?: number; /** Vista em que a ficha abre, quando a de sempre (3/4) esconde o que importa. */ vista?: '34' | '34t' | 'lado' }
export interface Ficha {
  id: string; nome: string; sistema: string; funcao: string; noGrafo: boolean;
  codigos: Codigo[]; catalogo: { prancha: number | null; item: number | string | null; quantidade: number | null } | null;
  /** Prancha e item no catálogo da UG2 (numeração própria; não misturar com `catalogo`, que é a da carburada). */
  catalogoUg2?: { prancha: string; item: string; quantidade: number };
  principal?: boolean;
  modelo3d: Modelo3d; fotos: Foto[]; compra: Compra[]; trocaObrigatoria: boolean | null; pendencias: string[];
}
interface ArquivoCatalogo { sistema: string; pecas: Ficha[] }

const arquivos = import.meta.glob<ArquivoCatalogo>('../../dados/catalogo/*.json', { eager: true, import: 'default' });
export const catalogo: Ficha[] = Object.values(arquivos).flatMap((a) => a.pecas).sort((a, b) => a.sistema.localeCompare(b.sistema) || a.nome.localeCompare(b.nome));
export const arquivosCatalogo: Record<string, ArquivoCatalogo> = arquivos;

export const NIVEIS: Record<Nivel3d, string> = {
  L0: 'casca (modelo de terceiros)', L1: 'paramétrico (a partir dos fatos)', A: 'aproximado (artístico)', M: 'medido',
};

export function ficha(id: string): Ficha | undefined {
  return catalogo.find((f) => f.id === id);
}

/** Contrato do catálogo: ids únicos, sistema conhecido, códigos e fotos com fonte, links válidos, peças do grafo presentes. */
export function problemasDoCatalogo(lista: Ficha[] = catalogo, porArquivo: Record<string, ArquivoCatalogo> = arquivos): string[] {
  const erros: string[] = [];
  const sistemas = new Set(grafo.sistemas.map((s) => s.id));
  const vistos = new Set<string>();
  for (const [nome, a] of Object.entries(porArquivo)) {
    for (const f of a.pecas) if (f.sistema !== a.sistema) erros.push(`${nome}: ${f.id} é de ${f.sistema}, não de ${a.sistema}`);
  }
  const data = /^\d{4}-\d{2}-\d{2}$/;
  for (const f of lista) {
    if (vistos.has(f.id)) erros.push(`peça repetida: ${f.id}`);
    vistos.add(f.id);
    if (!sistemas.has(f.sistema)) erros.push(`${f.id}: sistema desconhecido ${f.sistema}`);
    if (!f.nome || !f.funcao) erros.push(`${f.id}: sem nome ou função`);
    for (const c of f.codigos) {
      if (!/^([A-Z0-9]{8}|[A-Z0-9]{3,5}-[A-Z0-9]{3,6})$/.test(c.codigo)) erros.push(`${f.id}: código fora do padrão Bajaj (8 letras ou dígitos, sem espaço; só um hífen, em código de terceiros como a bateria BAT-MTX9A): ${c.codigo}`);
      if (!['confirmado', 'a confirmar'].includes(c.status)) erros.push(`${f.id}: status de código inválido ${c.status}`);
      if (!c.fonte?.documento || !c.fonte?.local) erros.push(`${f.id}: código ${c.codigo} sem fonte`);
      if (!c.variante) erros.push(`${f.id}: código ${c.codigo} sem variante`);
    }
    if (f.modelo3d.nivel !== null && !(f.modelo3d.nivel in NIVEIS)) erros.push(`${f.id}: nível 3D inválido ${f.modelo3d.nivel}`);
    for (const ft of f.fotos) {
      if (!ft.arquivo.startsWith('catalogo/fotos/')) erros.push(`${f.id}: foto fora de catalogo/fotos/: ${ft.arquivo}`);
      if (!data.test(ft.data)) erros.push(`${f.id}: foto sem data`);
      if (!/^[0-9a-f]{64}$/.test(ft.sha256)) erros.push(`${f.id}: foto sem hash`);
      if (ft.tipo === 'anuncio' && (!ft.url || !ft.loja)) erros.push(`${f.id}: foto de anúncio sem URL ou loja`);
      if (ft.tipo !== 'anuncio' && (!ft.documento || !ft.local)) erros.push(`${f.id}: foto de documento sem documento ou local`);
    }
    for (const c of f.compra) {
      if (!/^https:\/\//.test(c.url)) erros.push(`${f.id}: link de compra sem https`);
      if (!c.loja || !c.pais || !data.test(c.data)) erros.push(`${f.id}: link de compra sem loja, país ou data`);
    }
  }
  for (const p of grafo.pecas) if (!vistos.has(p.id)) erros.push(`peça do grafo fora do catálogo: ${p.id}`);
  return erros;
}
