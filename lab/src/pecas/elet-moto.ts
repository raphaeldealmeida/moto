// P56, segunda versão: o alternador, o regulador, a bateria e as cargas no lugar delas na moto, e os fios entre elas.
// Puro (sem Three.js). As posições são as do modelo L1 da elétrica (eletrica.ts), que é aproximado; o caminho dos fios é do desenho.
// Referencial (mm): o de elet-viva.ts. Origem no eixo do virabrequim, no meio do estator; X para trás, Y para cima, Z para a esquerda da moto.
import { refEletrica, Y_ESTATOR } from './eletrica';
import { geometriaArref } from './arrefecimento';
import { PARTES_ELET, percurso, type Fio, type P3, type Percurso } from './elet-viva';

const r = refEletrica(), [KX, , KZ] = r.virabrequim, MEIO = (Y_ESTATOR[0] + Y_ESTATOR[1]) / 2;
/** Do referencial da moto (m; x para a frente, y para a esquerda, z para cima) para o do desenho (mm). */
export const naCena = (p: readonly number[]): P3 => [(KX - p[0]) * 1000, (p[2] - KZ) * 1000, (p[1] - MEIO) * 1000];
/** Origem da moto (chão, no contato do pneu traseiro) no referencial do desenho. */
export const MOTO: P3 = naCena([0, 0, 0]);

export type Conjunto = 'regulador' | 'bateria' | 'farol' | 'ventoinha';
const CONJUNTO: [Conjunto, RegExp][] = [['regulador', /regulador/], ['bateria', /^(caixa_bateria|tampa_bateria|borne_m)/], ['farol', /^farol/], ['ventoinha', /^ventoinha/]];
/** Conjunto a que a peça pertence; `null` para as do alternador e para as que ficam fora desta cena. */
export const conjuntoDe = (nome: string): Conjunto | null => CONJUNTO.find(([, re]) => re.test(nome))?.[0] ?? null;
export const NESTA_CENA = (nome: string) => PARTES_ELET[nome].arquivo === 'alternador' || conjuntoDe(nome) !== null;

const fan = geometriaArref().find((g) => g.id === 'arref.ventoinha')!.formas.map((f) => (f as { centro: P3 }).centro).filter(Boolean);
const meioFan = [0, 1, 2].map((i) => (Math.min(...fan.map((c) => c[i])) + Math.max(...fan.map((c) => c[i]))) / 2);
/** Onde fica cada conjunto e o giro dele em volta do eixo vertical (graus). O regulador tem as aletas para trás; o farol olha para a frente. */
export const NA_MOTO: Record<Conjunto, { o: P3; giro: number }> = {
  regulador: { o: naCena(r.regulador), giro: 90 }, bateria: { o: naCena(r.bateria), giro: 180 },
  farol: { o: naCena(r.farol), giro: -90 }, ventoinha: { o: naCena(meioFan), giro: -90 },
};
/** Leva um ponto do conjunto (mm, no referencial do arquivo) para a moto. */
export function levar(c: Conjunto, p: P3): P3 {
  const { o, giro } = NA_MOTO[c], a = (giro * Math.PI) / 180, s = Math.round(Math.sin(a)), k = Math.round(Math.cos(a));
  return [o[0] + k * p[0] + s * p[2], o[1] + p[1], o[2] - s * p[0] + k * p[2]];
}

// ---------- Fios ----------
export type FioMoto = 'fase_0' | 'fase_1' | 'fase_2' | 'saida' | 'cargas' | 'bateria' | 'farol' | 'ventoinha';
const G = Math.PI / 180, pol = (raio: number, g: number, z: number): P3 => [raio * Math.cos(g * G), raio * Math.sin(g * G), z];
const REG = NA_MOTO.regulador.o, BORNE = levar('bateria', [-62.5, 45.5, 30]), FAROL = levar('farol', [0, 0, -46]), FAN = levar('ventoinha', [0, 0, -26]);
/** Terminal do regulador: `x` é a posição dele na fila, no referencial do arquivo. */
const terminal = (x: number, y = 62.4) => levar('regulador', [x, y, 4]);
const EMENDA: P3 = [400, 322, -172], RAMO: P3 = [22, 404, -60];
const fase = (f: number): Fio => { const s = 1 - f, t = terminal(-7 + 7 * s); return { cor: '#e2b714', r: 1.9, p: [
  pol(80.8, 140 + 2.6 * s, 21.5), pol(88, 139 + 3.6 * s, 21), [-68 - 6 * s, 92 + 4 * s, 14], [-42 - 6 * s, 170 + 3 * s, -10], [10 - 6 * s, 262 + 6 * s, -40],
  [110, 338 + 7 * s, -58 + 2 * s], [230, 345 + 7 * s, -85], [400, 345 + 7 * s, -118 + s], [505, 336 + 5 * s, t[2]], [t[0] - 1, 314 + 2 * s, t[2]], [t[0], 303, t[2]], t] }; };
const VERM = '#c0342b', T = terminal(9);
/** Do primeiro ponto ao último é o sentido da corrente positiva (na bateria: entrando nela). */
export const FIOS_MOTO: Record<FioMoto, Fio> = {
  fase_0: fase(0), fase_1: fase(1), fase_2: fase(2),
  saida: { cor: VERM, r: 2, p: [T, [T[0], 303, T[2]], [T[0] - 4, 318, T[2] - 3], [500, 326, -166], [450, 325, -171], EMENDA] },
  cargas: { cor: VERM, r: 2, p: [EMENDA, [330, 326, -152], [262, 324, -104], [150, 372, -72], RAMO] },
  bateria: { cor: VERM, r: 2, p: [EMENDA, [418, 317, -178], [446, 316, -176], [470, 306, -160], [BORNE[0], 288, BORNE[2]], BORNE] },
  farol: { cor: VERM, r: 1.8, p: [RAMO, [-110, 424, -90], [-200, 440, -118], [-300, 478, -118], [FAROL[0] + 30, FAROL[1] - 2, -118], FAROL] },
  ventoinha: { cor: VERM, r: 1.8, p: [RAMO, [-50, 398, -72], [-112, 356, -96], [-150, 290, -112], [FAN[0] + 24, FAN[1] + 14, FAN[2]], FAN] },
};
export const NOMES_FIO = Object.keys(FIOS_MOTO) as FioMoto[];
export const PERCURSOS = Object.fromEntries(NOMES_FIO.map((n) => [n, percurso(FIOS_MOTO[n].p)])) as Record<FioMoto, Percurso>;

/** No primeiro passo a corrente percorre o caminho: quando entra em cada fio e quando chega ao fim dele (em ondas). */
const CHEGA: Record<FioMoto, [number, number]> = { fase_0: [0.2, 1.7], fase_1: [0.2, 1.7], fase_2: [0.2, 1.7], saida: [1.7, 2], cargas: [2, 2.8], bateria: [2, 2.4], farol: [2.8, 3.6], ventoinha: [2.8, 3.4] };
export const chegadaMoto = (f: FioMoto, t: number) => Math.max(0, Math.min(1, (t - CHEGA[f][0]) / (CHEGA[f][1] - CHEGA[f][0])));
/** Quando o farol já acendeu e a câmera pode descer até o alternador. */
export const FAROL_ACESO = CHEGA.farol[1];

/** Distância (mm) entre um clarão e o seguinte no mesmo fio: longe o bastante para não virar listra. */
export const ENTRE_CLAROES = 260;
/** Deslocamento do clarão (mm). Nos três fios ele vai e volta com a corrente; nos outros, corre no sentido dela. */
export const balanco = (w: { teta: number; pares: number }, f: number) => -42 * Math.cos(w.pares * w.teta - (f * 2 * Math.PI) / 3);
