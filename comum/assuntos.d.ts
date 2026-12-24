// Tipos de assuntos.js para o programa do lab.
export type Aula = number | 'motor';
export type Onde = string | { aula: Aula };
export interface Assunto { id: string; aulas: Aula[]; pecas: string[]; guias: string[]; testes: string[]; fichas: string[] }
export const AULAS: Record<string, [string, string]>;
export const TITULOS: Record<string, string>;
export const ASSUNTOS: Assunto[];
export const PONTOS: Record<string, { passos: Record<string, [string, string][]>; pecas: Record<string, [string, string][]> }>;
export const TRECHOS: Record<string, string>;
export function lembrarPasso(num: number): void;
export function nomeAula(n: Aula): string;
export function enderecoRota(rota: string, raiz: string): string;
export function enderecoAula(n: Aula, raiz: string): string;
export function assuntosDe(onde: Onde): Assunto[];
export function ligacoesDe(onde: Onde): { aulas: Aula[]; pecas: string[]; guias: string[]; testes: string[] };
export function estiloAssuntos(): void;
export function faixaAssuntos(onde: Onde, raiz: string): HTMLElement | null;
export function ligarPontos(num: number, raiz: string): void;
