// O que uma página de sistema declara para o molde (./pagina.ts). Guia: docs/molde-pecas.md. Puro (sem tela): o teste do molde lê isto.
import type { Passo as PassoDoManual } from '../../pecas/grafo';

export type P3 = [number, number, number];
export type Modo = 'entender' | 'mexer' | 'desmontar';
/** Para onde olha (mm, na cena), de que direção, largura e altura que precisam caber, quanto a moto aparece (0 a 1) e para onde fica o alto da tela. */
export interface Vista { a: P3; d: P3; w: number; h: number; moto: number; up?: [number, number, number?] }
/** Uma pergunta do passeio. `mais`: o texto longo, recolhido em "Saiba mais". `ver`: o que fica escolhido em "O que ver" ao sair do roteiro. */
export interface Pergunta<V extends string = string> { pergunta: string; opcoes: string[]; certa: number; resposta: string; /** caminho da câmera: de que fração do passo em diante olha de cada vista. */ cam: [number, string][]; mais?: string; ver?: V; /** botão do "e se falhar?", quando há. */ eSe?: string }
/** `perto`: vista de um pedaço só; escolher "De onde olhar" volta para a primeira opção, que mostra tudo. */
export interface OQueVer<V extends string = string> { v: V; t: string; vista: string; perto?: true }
/** `em`: ponto na cena (mm). `g`: aparece também de longe; `m`: também em tela estreita. */
export interface NomeDePeca { id: string; t: string; em: P3; g?: true; m?: true }

export interface Definicao<V extends string = string, F extends string = string> {
  titulo: string;
  /** Uma frase por modo. */ paraQue: Record<Modo, string>;
  perguntas: Pergunta<V>[];
  vistas: (nome: string, estreita: boolean) => Vista;
  /** "De onde olhar". */ deOnde: [vista: string, texto: string][];
  /** "O que ver". A primeira mostra tudo. */ oQueVer: OQueVer<V>[];
  /** "Separar": o quê, o texto e de onde se olha. */ separar: { v: F; t: string; vista: string }[];
  /** Caixas de corte, no modo Desmontar. */ cortes: { v: string; t: string; vista: string }[];
  /** Nomes que aparecem fora do passeio. */ nomes: NomeDePeca[];
  /** Peças da página (ids do grafo): decide os procedimentos e o que a ficha abre aqui mesmo. */ pecas: Set<string>;
  /** Peças da página que não estão no grafo, pelo código do catálogo: a ficha mostra isto e leva a ele. */ soNoCatalogo?: Record<string, { nome: string; funcao: string }>;
  /** Quanto cada peça anda (mm, na cena) num passo de procedimento. */ mover: (passo: PassoDoManual) => Record<string, P3>;
  /** De onde olhar num procedimento, com os passos já feitos. */ vistaDoProc: (proc: string, feitos: string[]) => string;
  /** O nome do controle deslizante sob a cena. */ linha: string;
  /** Onde fica a origem da moto translúcida na cena (mm), e o giro dela (rad). */ moto: { origem: P3; giro: number };
  /** O que tem de ficar coberto pela carenagem, dos dois lados: pontos na cena (mm). Só o teste usa. */ sobACarenagem: { id: string; pontos: P3[] }[];
}
