// Os números da suspensão traseira na tela: os da versão anterior da página, tirados da mesma conta que move as peças (../../pecas/susp-viva.ts). Puro.
import { CURSO_MAX, CURSO_PARADA, ENTRADA, estadoSusp, LOMBA, passarLomba, RAZAO, type EstadoSusp } from '../../pecas/susp-viva';
import { G, num } from '../comum';

/** O controle vai de 0 (roda solta no ar) a 1 (fim do curso); aqui, onde ele fica com a moto parada. */
export const PARADA = CURSO_PARADA / CURSO_MAX, F_MAX = estadoSusp(CURSO_MAX).forca, E0 = estadoSusp(0);
/** Distância (mm) do eixo da balança até o eixo da roda e até o parafuso de baixo do amortecedor. */
export const ATE_A_RODA = ENTRADA.Lb * 1000, ATE_O_AMORTECEDOR = Math.hypot(E0.D[0] - E0.P[0], E0.D[2] - E0.P[2]);
/** Quilos da moto em cima da roda de trás, sem a própria roda. */
export const PESO = ENTRADA.FzT0 / G - ENTRADA.mT;
export const kgN = (N: number) => `${num(Math.round(N / G / 10) * 10, 0)} kg de força (${num(Math.round(N / 100) * 100, 0)} N)`;
const grausDe = (e: EstadoSusp) => ((ENTRADA.alMax - e.al) * 180) / Math.PI;
export const leituras = (e: EstadoSusp): [string, string][] => [
  ['Roda subiu', `${num(e.curso, 0)} mm`], ['Amortecedor encurtou', `${num(e.encurtou, 1)} mm`], ['Comprimento do amortecedor', `${num(e.L, 0)} mm`], ['Balança girou', `${num(grausDe(e), 1)}°`],
  ['Força da mola (suposta)', kgN(e.forca)], ['Roda ÷ amortecedor', `${num(RAZAO, 1)} para 1`],
];
export const fase = (e: EstadoSusp) => (e.curso < 3 ? 'Roda toda para baixo: a mola está no maior comprimento que a moto permite.' : e.curso > CURSO_MAX - 3 ? 'Fim do curso: a mola está no menor comprimento.'
  : Math.abs(e.curso - CURSO_PARADA) < 1.5 ? 'Altura da moto parada, sem piloto.' : 'A balança girou em volta do eixo dela, e o amortecedor encurtou.');
export function valorDaPeca(id: string, e: EstadoSusp): string | null {
  switch (id) {
    case 'p28.1': return `encurtou ${num(e.encurtou, 0)} mm; a mola empurra com ${kgN(e.forca)}, valor suposto`;
    case 'quadro.balanca': return `girou ${num(grausDe(e), 1)}° em volta do eixo dela`;
    case 'roda.t': case 'roda.t.eixo': return `subiu ${num(e.curso, 0)} mm de ${num(CURSO_MAX, 0)} mm possíveis`;
    case 'p27.1': case 'p28.17': return 'parado: é a referência do desenho';
    default: return null;
  }
}

// ---------- A lomba, no tempo ----------
/** Do começo ao fim da história (s; zero é quando o pneu toca na lomba). */
export const T0 = -0.2, T1 = 3.6, PASSAGENS = { com: passarLomba(true), sem: passarLomba(false) };
export type Caso = keyof typeof PASSAGENS;
/** Quantas vezes mais devagar: mais lenta enquanto a roda está em cima da lomba. */
export const lenta = (t: number) => (t > -0.06 && t < 0.3 ? 10 : 2.5);
export interface Instante { /** alturas a partir da moto parada, da traseira e do eixo da roda (mm). */ zc: number; zr: number; curso: number; /** vão entre o pneu e o chão (mm). */ folga: number }
export function instante(caso: Caso, t: number): Instante {
  const P = PASSAGENS[caso], x = Math.min(P.t.length - 1, Math.max(0, (t - P.t[0]) / (P.t[1] - P.t[0]))), i = Math.min(P.t.length - 2, Math.floor(x)), u = x - i, em = (l: number[]) => l[i] + (l[i + 1] - l[i]) * u;
  return { zc: em(P.carroceria), zr: em(P.roda), curso: Math.min(CURSO_MAX, Math.max(0, em(P.curso))), folga: em(P.folga) };
}
/** Onde a história está. `volta`: de 0 a 1, enquanto a moto volta ao começo para passar de novo. */
export interface Historia { caso: Caso; t: number; volta: number }
/** Anda `dt` (s da tela). Devolve se chegou ao fim agora. Com `repete`, volta ao começo sem salto. */
export function andarHistoria(h: Historia, dt: number, repete: boolean): boolean {
  if (h.volta > 0) { h.volta += dt / 1.2; if (h.volta >= 1) { h.volta = 0; h.t = T0; } return false; }
  h.t += dt / lenta(h.t); if (h.t < T1) return false; h.t = T1; if (repete) h.volta = 1e-6; return true;
}
export function noInstante(h: Historia): Instante {
  const a = instante(h.caso, h.t); if (!h.volta) return a; const b = instante(h.caso, T0), k = h.volta * h.volta * (3 - 2 * h.volta), m = (x: number, y: number) => x + (y - x) * k;
  return { zc: m(a.zc, b.zc), zr: m(a.zr, b.zr), curso: m(a.curso, b.curso), folga: m(a.folga, b.folga) };
}
export const naLinha = (t: number) => (t - T0) / (T1 - T0), daLinha = (x: number) => T0 + x * (T1 - T0);
export const sinal = (v: number) => `${Math.round(v) > 0 ? '+' : ''}${num(Math.round(v) || 0, 0)}`;
export { LOMBA };
