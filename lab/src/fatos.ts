// O formato do JSON não é garantido pelo compilador; quem garante é o teste de contratos (test/contratos.test.ts).
// Contrato dos fatos e dos experimentos (docs/contratos.md).
// Regra: só o que um experimento ativo usa precisa estar completo; unidade SI vale para tudo, sempre.
import fatosJson from '../../dados/fatos.json';
import experimentosJson from '../../dados/experimentos.json';

export type Status = 'oficial' | 'calculado' | 'estimado';
export type Confianca = 'alta' | 'media' | 'baixa';
export type Metodo = 'documento' | 'norma' | 'calculo' | 'foto-calibrada' | 'literatura' | 'suposicao';
export type Uso = 'calibracao' | 'validacao';
export type Distribuicao = 'triangular' | 'normal' | 'uniforme';

export interface Fato {
  id: string;
  nome: string;
  valor: number;
  unidade: string;
  faixa: [number, number];
  status: Status;
  confianca: Confianca;
  metodo: Metodo;
  fonte: { documento: string | null; local: string };
  variante: string;
  uso?: Uso;
  nota?: string;
  /** Curvas: pontos [x, y], com y na unidade do fato e x em unidadeX (SI). */
  pontos?: [number, number][];
  unidadeX?: string;
  /** Forma da distribuição no Monte Carlo, quando não segue a regra pelo método (docs/margens.md). */
  distribuicao?: Distribuicao;
}

export interface Experimento {
  id: string;
  titulo: string;
  estado: 'ativo' | 'planejado' | 'concluido';
  caderno: string;
  modelos: string[];
  fatos: string[];
  calibra: string[];
  valida: string[];
}

/** Unidades SI aceitas na base ("1" = adimensional). Nada de mm, km/h, kgf ou CV. */
export const UNIDADES_SI = new Set([
  '1', 'kg', 'm', 's', 'rad', 'N', 'N·m', 'Pa', 'W', 'J',
  'm/s', 'm/s²', 'rad/s', 'rad/s²', 'kg·m²', 'N/m', 'N·s/m', 'm²', 'm³', 'kg/m³', '1/rad', 'N·m·s/rad', 'V', 'A', 'Ω', 'J/kg', 's²/m²', 'W/K', 'K', 'm²/s', 'm/m³', 'kg/J', 'C',
]);

const STATUS: Status[] = ['oficial', 'calculado', 'estimado'];
const CONFIANCAS: Confianca[] = ['alta', 'media', 'baixa'];
const METODOS: Metodo[] = ['documento', 'norma', 'calculo', 'foto-calibrada', 'literatura', 'suposicao'];

export const fatos: Fato[] = (fatosJson as unknown as { fatos: Fato[] }).fatos;
export const experimentos: Experimento[] = (experimentosJson as unknown as { experimentos: Experimento[] }).experimentos;

const porId = new Map(fatos.map((f) => [f.id, f]));

export function fato(id: string): Fato {
  const f = porId.get(id);
  if (!f) throw new Error(`fato desconhecido: ${id}`);
  return f;
}

/** Problemas que valem para todo fato, usado ou não. */
export function problemasGerais(lista: Fato[] = fatos): string[] {
  const p: string[] = [];
  const vistos = new Set<string>();
  for (const f of lista) {
    if (!f.id) { p.push('fato sem id'); continue; }
    if (vistos.has(f.id)) p.push(`${f.id}: id repetido`);
    vistos.add(f.id);
    if (!UNIDADES_SI.has(f.unidade)) p.push(`${f.id}: unidade "${f.unidade}" não é SI`);
    if (f.pontos && !UNIDADES_SI.has(f.unidadeX ?? '')) p.push(`${f.id}: curva sem unidadeX SI`);
  }
  return p;
}

/** Contrato do papel "parâmetro": unidade, fonte, faixa e incerteza. */
export function problemasDoParametro(f: Fato): string[] {
  const p: string[] = [];
  const e = (m: string) => p.push(`${f.id}: ${m}`);
  if (!f.nome) e('sem nome');
  if (typeof f.valor !== 'number' || !Number.isFinite(f.valor)) e('valor não numérico');
  if (!Array.isArray(f.faixa) || f.faixa.length !== 2) e('faixa ausente');
  else if (!(f.faixa[0] <= f.valor && f.valor <= f.faixa[1])) e(`faixa [${f.faixa}] não contém o valor ${f.valor}`);
  if (!STATUS.includes(f.status)) e(`status inválido: ${f.status}`);
  if (!CONFIANCAS.includes(f.confianca)) e(`confiança inválida: ${f.confianca}`);
  if (!METODOS.includes(f.metodo)) e(`método inválido: ${f.metodo}`);
  if (!f.fonte || !f.fonte.local) e('sem fonte (local ou justificativa)');
  else if (f.status !== 'estimado' && !f.fonte.documento) e('fato oficial ou calculado sem documento de origem');
  if (!f.variante) e('sem variante');
  if (f.distribuicao && !['triangular', 'normal', 'uniforme'].includes(f.distribuicao)) e(`distribuição inválida: ${f.distribuicao}`);
  if (f.pontos) {
    if (f.pontos.length < 2) e('curva com menos de 2 pontos');
    for (let i = 1; i < f.pontos.length; i++) if (!(f.pontos[i][0] > f.pontos[i - 1][0])) e('curva com x fora de ordem');
  }
  return p;
}

/** Contrato de um experimento ativo: tudo o que ele usa existe e está completo. */
export function problemasDoExperimento(x: Experimento, modelosConhecidos: Set<string>): string[] {
  const p: string[] = [];
  for (const id of x.fatos) {
    const f = porId.get(id);
    if (!f) { p.push(`${x.id}: usa fato inexistente ${id}`); continue; }
    p.push(...problemasDoParametro(f));
  }
  for (const m of x.modelos) if (!modelosConhecidos.has(m)) p.push(`${x.id}: modelo sem implementação: ${m}`);
  const comum = x.calibra.filter((id) => x.valida.includes(id));
  if (comum.length) p.push(`${x.id}: dado usado para calibrar e validar: ${comum.join(', ')}`);
  for (const id of [...x.calibra, ...x.valida]) {
    const f = porId.get(id);
    if (!f) p.push(`${x.id}: calibra/valida fato inexistente ${id}`);
    else if (!f.uso) p.push(`${id}: dado de desempenho sem marca de uso (calibração ou validação)`);
    else if (x.calibra.includes(id) && f.uso !== 'calibracao') p.push(`${id}: marcado como ${f.uso}, mas usado para calibrar`);
    else if (x.valida.includes(id) && f.uso !== 'validacao') p.push(`${id}: marcado como ${f.uso}, mas usado para validar`);
  }
  return p;
}
