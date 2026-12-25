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
/** A lâmpada do GLB é da H4 da FI anterior: o farol da UG2 é de LED, então ela não aparece na moto (P59). */
export const NESTA_CENA = (nome: string) => nome !== 'farol_lampada' && (PARTES_ELET[nome].arquivo === 'alternador' || conjuntoDe(nome) !== null);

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
const BORNE = levar('bateria', [-62.5, 45.5, 30]), FAROL = levar('farol', [0, 0, -46]), FAN = levar('ventoinha', [0, 0, -26]);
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

// ---------- Dentro do regulador (cena 5) ----------
// Seis diodos: cada fio tem um para a saída e um para a volta. O circuito é o comum para três fios; o arranjo na caixa é do desenho
// (nenhum manual mostra o regulador por dentro). Pontos no referencial do arquivo do regulador (mm); fora dele, já na moto.
export type FioDentro = `entra_${0 | 1 | 2}` | `sobe_${0 | 1 | 2}` | `desce_${0 | 1 | 2}` | 'barra_saida' | 'barra_volta';
export const DENTRO = { linha: [24, 0, -24], fundo: 8, saida: 34, volta: -38, diodoSaida: 17, diodoVolta: -26, comprimento: 12, raio: 3.6 };
const D = DENTRO, dentro = (cor: string, p: P3[]): Fio => ({ cor, r: 1.3, p: p.map((q) => levar('regulador', q)) });
const xFase = (f: number) => -7 * f, F3 = [0, 1, 2] as const, AMAR = '#e2b714', PRETO = '#5a6170';
/** Do primeiro ponto ao último é o sentido da corrente positiva; em `sobe`, `desce` e nas barras ela só anda nesse sentido. */
export const FIOS_DENTRO = Object.fromEntries([
  ...F3.flatMap((f): [FioDentro, Fio][] => { const x = xFase(f), y = D.linha[f], z = D.fundo; return [
    [`entra_${f}`, dentro(AMAR, [[x, 62.4, 4], [x, 52, 4], [x, 44, 2.6], [x, (44 + y) / 2, 2.6], [x, y + 6, 2.6], [x, y, z]])],
    [`sobe_${f}`, dentro(VERM, [[x, y, z], [x + 5, y, z], [D.saida - 6, y, z], [D.saida, y, z]])],
    [`desce_${f}`, dentro(PRETO, [[D.volta, y, z], [D.volta + 6, y, z], [x - 5, y, z], [x, y, z]])]]; }),
  ['barra_saida', dentro(VERM, [[D.saida, -24, D.fundo], [D.saida, 0, D.fundo], [D.saida, 24, D.fundo], [30, 34, 7], [17, 42, 4], [9, 50, 4], [9, 62.4, 4]])],
  ['barra_volta', dentro(PRETO, [[16, 62.4, 4], [16, 55, 5], [14, 47, 13], [2, 41, 14], [-20, 38, 14], [-34, 33, 11], [D.volta, 24, D.fundo], [D.volta, 0, D.fundo], [D.volta, -24, D.fundo]])],
]) as Record<FioDentro, Fio>;
export const NOMES_DENTRO = Object.keys(FIOS_DENTRO) as FioDentro[];
/** Centro de cada diodo, no referencial do regulador. A corrente passa por ele sempre para x maior. */
export const DIODOS = F3.flatMap((f) => [{ f, saida: true, o: [D.diodoSaida, D.linha[f], D.fundo] as P3 }, { f, saida: false, o: [D.diodoVolta, D.linha[f], D.fundo] as P3 }]);
/** Quanto passa no diodo, com `w` no fio dele (−1 a 1): o da saída só conduz quando a corrente chega; o da volta, quando ela retorna. */
export const conduz = (saida: boolean, w: number) => Math.max(0, saida ? w : -w);
/** Onde está o clarão que atravessa um diodo, de 0 a 1: entra quando ele começa a conduzir e sai quando para. */
export function travessia(saida: boolean, f: number, w: { teta: number; pares: number }): number { const v = (w.pares * w.teta - (f * 2 * Math.PI) / 3) / Math.PI + (saida ? 0 : 1), u = v - 2 * Math.floor(v / 2); return Math.min(1, u); }
