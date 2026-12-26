// Página única da elétrica (P58): de onde olhar, o que ver e os nomes das peças do sistema. As vistas do alternador e da partida são as
// das páginas de origem: `a:` e `p:` dizem de qual.
import { levar } from '../../pecas/elet-moto';
import type { P3 } from '../../pecas/elet-viva';
import { FIOS_U, LUGAR_U } from '../../pecas/elet-unica';
import { EIXOS } from '../../pecas/partida-viva';
import { ALTO_REG, VISTAS as VISTAS_A, type NomeVista, type Painel } from './alt-passos';
import type { VerU } from './cena-unica';
import { VISTAS as VISTAS_P, type VistaPart } from './part-passos';

/** Para onde olha (mm), de que direção, largura e altura que precisam caber, quanto a moto aparece, e para onde fica o alto da tela. */
export interface VistaU { a: P3; d: P3; w: number; h: number; moto: number; up?: [number, number] }
const u = (a: P3, d: P3, w: number, h: number, moto: number): VistaU => ({ a, d, w, h, moto });
const PAINEL = FIOS_U.painel.p[FIOS_U.painel.p.length - 1], BAT = LUGAR_U.bateria.o, FAR = LUGAR_U.farol.o;
const VISTAS_U: Record<string, VistaU> = {
  esquerda: u([95, 150, -100], [-0.28, 0.1, 1], 2150, 1230, 1), esquerdaEmPe: u([40, 180, -100], [-0.2, 0.1, 1], 1230, 1000, 1),
  direita: u([95, 150, -100], [-0.28, 0.1, -1], 2150, 1230, 1), direitaEmPe: u([40, 180, -100], [-0.2, 0.1, -1], 1230, 1000, 1),
  magneto: u([0, 16, 0], [-0.45, 0.26, 1], 330, 260, 0.7), magnetoFora: u([0, 40, 170], [-0.85, 0.3, 0.75], 640, 420, 0.7),
  banco: u([BAT[0] - 65, BAT[1] - 5, BAT[2] + 10], [0.3, 0.75, 1], 520, 360, 0.45), bancoFora: u([BAT[0] - 40, BAT[1] + 70, BAT[2]], [0.3, 0.5, 1], 620, 520, 0.45),
  separado: u([80, 200, 40], [-0.75, 0.3, 1], 1500, 960, 0.8), separadoEmPe: u([120, 220, 40], [-0.75, 0.3, 1], 900, 900, 0.8),
  frente: u([FAR[0] + 60, FAR[1] + 30, FAR[2]], [-0.75, 0.3, 1], 560, 420, 0.8),
  cabo: u([210, 215, -140], [0.35, 0.3, -1], 640, 420, 0.55), caboEmPe: u([210, 215, -140], [0.35, 0.3, -1], 480, 400, 0.55),
};
export type NomeU = `a:${NomeVista}` | `p:${string}` | `u:${string}`;
export function vistaU(nome: string, estreita: boolean): VistaU {
  const [de, x] = [nome[0], nome.slice(2)];
  if (de === 'a') { const [a, d, w, h, moto] = (estreita && VISTAS_A[`${x}EmPe` as keyof typeof VISTAS_A]) || VISTAS_A[x as keyof typeof VISTAS_A]; return { a, d, w, h, moto, ...(x === 'diodos' ? { up: ALTO_REG } : {}) }; }
  if (de === 'p') { const [a, d, lg, al, up] = VISTAS_P[x as keyof typeof VISTAS_P] as VistaPart, v = { a, d, moto: 0 }; return up ? (estreita ? { ...v, w: al * 1.1, h: lg } : { ...v, w: lg, h: al, up }) : { ...v, w: lg, h: al }; }
  return (estreita && VISTAS_U[`${x}EmPe`]) || VISTAS_U[x];
}
export const DE_ONDE: [NomeU, string][] = [['u:esquerda', 'Lado esquerdo'], ['u:direita', 'Lado direito'], ['u:magneto', 'Magneto, de perto'], ['u:banco', 'Sob o banco: bateria, regulador e relé'], ['u:frente', 'Farol e painel']];
/** O que cada escolha mostra, de onde se olha e que gráfico acompanha. */
export const O_QUE_VER: { v: VerU; t: string; vista: NomeU; painel?: Painel }[] = [
  { v: 'tudo', t: 'Tudo, no lugar', vista: 'a:baixo', painel: 'giro' }, { v: 'carga', t: 'O caminho da carga', vista: 'a:regulador', painel: 'giro' }, { v: 'partida', t: 'A partida', vista: 'u:cabo' },
  { v: 'consumo', t: 'Bateria e consumidores', vista: 'u:esquerda', painel: 'giro' }, { v: 'alternador', t: 'O alternador, de perto', vista: 'a:frente', painel: 'tres' }, { v: 'regulador', t: 'O regulador e a bateria', vista: 'a:regulador', painel: 'reg' }, { v: 'diodos', t: 'Dentro do regulador', vista: 'a:diodos', painel: 'reg' },
];
/** Nomes das peças do sistema. `em`: ponto na cena (mm). `g`: aparece também de longe; `m`: também em tela estreita. */
export const NOMES_U: { id: string; t: string; em: P3; g?: true; m?: true }[] = [
  { id: 'eletrica.rotor', t: 'Rotor', em: [46, 36.5, 15], g: true, m: true }, { id: 'eletrica.estator', t: 'Estator', em: [-27, 27, 15] }, { id: 'eletrica.tampa_magneto', t: 'Tampa do magneto', em: [0, 70, 30], g: true }, { id: 'eletrica.fios_estator', t: 'Fios do estator', em: [-46, 173, -10] },
  { id: 'eletrica.regulador', t: 'Regulador', em: levar('regulador', [0, -20, 12]), g: true, m: true }, { id: 'eletrica.bateria', t: 'Bateria', em: levar('bateria', [30, -10, -44]), g: true, m: true }, { id: 'eletrica.caixa_bateria', t: 'Caixa da bateria', em: [BAT[0] - 80, BAT[1] - 40, BAT[2]] },
  { id: 'eletrica.rele_partida', t: 'Relé de partida, com o fusível', em: LUGAR_U.rele.o, g: true }, { id: 'eletrica.cabo_carga', t: 'Cabo de carga', em: FIOS_U.rele.p[2] }, { id: 'eletrica.cabo_partida', t: 'Cabo de partida', em: FIOS_U.partida.p[4] }, { id: 'eletrica.cabo_terra', t: 'Cabo de terra', em: FIOS_U.terra.p[7] },
  { id: 'eletrica.motor_partida', t: 'Motor de partida', em: [EIXOS.motor[0], EIXOS.motor[1] + 18, -95], g: true, m: true }, { id: 'eletrica.chicote', t: 'Chicote', em: FIOS_U.cargas.p[2], g: true }, { id: 'eletrica.farol', t: 'Farol', em: levar('farol', [0, 10, 0]), g: true, m: true },
  { id: 'eletrica.painel', t: 'Painel', em: PAINEL, g: true }, { id: 'arref.ventoinha', t: 'Ventoinha', em: levar('ventoinha', [0, -30, 0]), g: true },
];
