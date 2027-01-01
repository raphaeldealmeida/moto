// O quadro em 3D (P128): que parte é cada malha de quadro.glb, onde as outras peças prendem nele e por onde a força passa. Puro (sem Three.js).
// Referencial: o da moto (ISO 8855), em mm: x para a frente a partir do contato do pneu de trás, y para a esquerda, z para cima. As malhas saem de ref/blender/quadro_ug2.py.
// Os caminhos da força são os da Aula 17, com as mesmas palavras. Eles dizem por onde ela passa, e não quanto ela vale: nada de tensão nem de rigidez é calculado.
import { naMotoDir } from './direcao-viva';
import { referencias } from './freio-d';
import { CURSO_PARADA, estadoSusp, type P3 } from './susp-viva';

/** viga: o contorno perimetral, da caixa de direção ao pivô; tras: os tubos que seguram o banco. */
export interface ParteQ { grupo: 'viga' | 'tras'; nome: string; cor: string; acab: 'aco' | 'fundido' }
/** O laranja é do desenho, como na página da direção: marca as vigas. */
const V = (nome: string): ParteQ => ({ grupo: 'viga', nome, cor: '#c06a32', acab: 'fundido' }), T = (nome: string): ParteQ => ({ grupo: 'tras', nome, cor: '#77808c', acab: 'fundido' }), lados = (n: string, p: (x: string) => ParteQ, nome: string): [string, ParteQ][] => [[`${n}_e`, p(`${nome}, lado esquerdo`)], [`${n}_d`, p(`${nome}, lado direito`)]];
export const PARTES_Q: Record<string, ParteQ> = {
  caixa: V('Caixa de direção'), ...Object.fromEntries([...lados('viga', V, 'Viga'), ...lados('chapa_motor', V, 'Chapa que prende o motor na frente')]),
  travessa_frente: V('Travessa da frente'), reforco_cima: V('Reforço atrás da caixa de direção'), reforco_baixo: V('Reforço atrás da caixa de direção'), travessa_alta: V('Travessa com as orelhas de cima do motor'), travessa_baixo: V('Travessa com as orelhas de baixo do motor'),
  ...Object.fromEntries([...lados('trilho', T, 'Trilho do banco'), ...lados('escora', T, 'Escora do trilho'), ...lados('ampulheta', T, 'Chapa entre o trilho e a escora'), ...lados('raiz_escora', T, 'Chapa que prende a escora à viga'), ...lados('ponta', T, 'Ponta do trilho'), ...lados('orelha_tanque', T, 'Orelha do tanque'), ...lados('chapa_pedaleira', T, 'Chapas da pedaleira de trás'), ...lados('presilhas', T, 'Presilhas')]),
  travessa_amortecedor: T('Travessa que prende o amortecedor'), ponte_banco: T('Ponte do banco'), travessa_rabeta: T('Travessa da rabeta'), argola: T('Argola'),
};
export const NOMES_Q = Object.keys(PARTES_Q);

// ---------- Onde as outras peças prendem ----------
/** `malha`: a peça do quadro com o furo; `eixo` y; `meia`: metade do comprimento do parafuso desenhado, em volta de cada `y`. `de`: de onde vem o lugar. */
export interface Fixa { id: string; t: string; em: [number, number]; y: number[]; r: number; meia: number; malha: string; de: 'já no 3D' | 'fotos da UG2' | 'figura do fabricante' | 'manual da FI ABS'; faixa: string }
const S = estadoSusp(CURSO_PARADA), PIVO: [number, number] = [S.P[0], S.P[2]], OLHAL: [number, number] = [S.U[0], S.U[2]];
export const FIXA: Fixa[] = [
  { id: 'motor_1', t: 'Motor, na frente', em: [844.6, 596], y: [90], r: 5, meia: 9, malha: 'chapa_motor_e', de: 'fotos da UG2', faixa: '± 6 mm' }, { id: 'motor_2', t: 'Motor, na frente', em: [873.4, 624.2], y: [90], r: 5, meia: 9, malha: 'chapa_motor_e', de: 'fotos da UG2', faixa: '± 6 mm' }, { id: 'motor_3', t: 'Motor, na frente', em: [909, 632.5], y: [90], r: 5, meia: 9, malha: 'chapa_motor_e', de: 'já no 3D', faixa: '± 15 mm' },
  { id: 'motor_4', t: 'Motor, atrás', em: [619, 458], y: [47], r: 5, meia: 42, malha: 'travessa_alta', de: 'manual da FI ABS', faixa: '± 10 mm' }, { id: 'motor_5', t: 'Motor, atrás', em: [588, 342], y: [31.5], r: 5, meia: 57, malha: 'travessa_baixo', de: 'manual da FI ABS', faixa: '± 10 mm' },
  { id: 'pivo', t: 'Balança, no pivô', em: PIVO, y: [140], r: 15, meia: 30, malha: 'viga_e', de: 'já no 3D', faixa: 'âncora' }, { id: 'amortecedor', t: 'Amortecedor', em: OLHAL, y: [0], r: 5, meia: 26, malha: 'travessa_amortecedor', de: 'já no 3D', faixa: '± 15 mm' },
  { id: 'tanque', t: 'Tanque', em: [763, 104], y: [], r: 7.6, meia: 0, malha: 'orelha_tanque_e', de: 'figura do fabricante', faixa: '± 15 mm' }, { id: 'banco', t: 'Banco', em: [186, 87], y: [], r: 5, meia: 0, malha: 'ponte_banco', de: 'figura do fabricante', faixa: '± 15 mm' },
  { id: 'pedaleira', t: 'Pedaleira de trás', em: [448, 575], y: [112], r: 5, meia: 9, malha: 'chapa_pedaleira_e', de: 'fotos da UG2', faixa: '± 8 mm' }, { id: 'pedaleira_2', t: 'Pedaleira de trás', em: [355.8, 625], y: [112], r: 5, meia: 9, malha: 'chapa_pedaleira_e', de: 'fotos da UG2', faixa: '± 8 mm' },
];

// ---------- Por onde a força passa ----------
export type Sit = 'contorno' | 'frear' | 'acelerar' | 'buraco_d' | 'buraco_t';
/** Um trecho: pontos (mm) no sentido em que a força anda, e a que distância do começo ele sai de outro. */
export interface Trecho { p: P3[]; s0: number }
const mm = (p: readonly number[]): P3 => [p[0] * 1000, p[1] * 1000, p[2] * 1000], noEixo = (x: number, y: number, z: number): P3 => mm(naMotoDir([x, y, z]));
const Ed = mm(referencias().eixoRoda), Et = S.eixo;
/** Um raio de cada roda, por dentro do metal: [distância do eixo, ângulo a partir do pneu (graus), lado], lido das malhas roda-d.glb e susp-t-roda.glb. `RAIO0`: o ângulo dele no arquivo. */
const RAIO_D: P3[] = [[290, 0, 0], [254, 0, 32], [218, 0, 24], [182, 0, 8], [146, 2.5, 8], [110, 7.5, 0], [74, 10, 8], [38, 10, 32]], RAIO_T: P3[] = [[300, 0, 0], [254, 0, 16], [236, 0, 32], [200, 0, 16], [164, -2.5, 8], [128, -7.5, 0], [74, -12.5, 0], [38, -12.5, 0]];
export const RAIO0 = { d: 62.5, t: 45 };
/** Onde a lombada encosta no pneu: a tantos graus à frente do ponto mais baixo. */
export const LOMBADA = { graus: 25, raio: 90 };
/** Quanto a roda está girada (graus, no plano frente-cima) para o raio do caminho sair de onde o chão a toca. */
export const giroDaRoda = (qual: 'd' | 't', lombada: boolean) => 270 + (lombada ? LOMBADA.graus : 0) - RAIO0[qual];
const roda = (l: P3[], c: P3, R: number, lombada: boolean): P3[] => [[R, 0, 0] as P3, ...l].map(([r, a, y]) => { const t = ((270 + (lombada ? LOMBADA.graus : 0) + a) * Math.PI) / 180; return [c[0] + r * Math.cos(t), y, c[2] + r * Math.sin(t)]; });

/** O meio da viga esquerda, da caixa de direção ao pivô, lido da malha. */
export const MEIO_VIGA: P3[] = [[1002, 56, 760], [954, 93, 732], [898, 107, 708], [846, 117, 686], [796, 122, 661], [744, 124, 634], [694, 125, 606], [642, 127, 576], [593, 131, 552], [549, 137, 513], [536, 138, 451], [548, 130, 401]];
const PIVO3: P3 = [PIVO[0], 110, PIVO[1]], BRACO: P3[] = [[0, 135, Et[2]], [80, 135, 309], [150, 130, 333], [220, 118, 345], [290, 108, 356], [400, 92, 373], [460, 95, 384], [520, 98, 393]];
const GARFO: P3[] = [[1363, 85, 292], [1288, 95, 431.6], [1140, 95, 734], noEixo(45, 95, -14)], MESA_BAIXO: P3[] = [noEixo(30, 50, -14), noEixo(0, 12, -12), noEixo(0, 12, 30)], MESA_CIMA: P3[] = [noEixo(45, 95, 186), noEixo(30, 50, 186), noEixo(0, 12, 184), noEixo(0, 12, 120)], NA_CAIXA: P3[] = [noEixo(-20, 18, 74)];
/** Da viga para o motor, pela chapa da frente; e do cotovelo, pela orelha de trás. */
const AO_MOTOR: P3[] = [[873, 112, 697], [873, 92, 645], [873, 88, 624], [850, 40, 590], [800, 12, 545], [780, 0, 480]], DE_TRAS: P3[] = [[596, 118, 535], [596, 80, 522], [619, 78, 458], [660, 40, 430], [700, 0, 410]], TRES: P3[] = MEIO_VIGA.slice(0, 3), RESTO: P3[] = MEIO_VIGA.slice(3);

const anda = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const comprimento = (p: P3[]) => p.reduce((s, x, i) => (i ? s + anda(p[i - 1], x) : 0), 0);
/** Monta um tronco e os ramos dele: `de` é o índice do ponto do tronco de onde o ramo sai. */
function arvore(tronco: P3[], ...ramos: { de: number; p: P3[] }[]): Trecho[] { return [{ p: tronco, s0: 0 }, ...ramos.map(({ de, p }) => ({ p: [tronco[de], ...p], s0: comprimento(tronco.slice(0, de + 1)) }))]; }
function pelaFrente(lombada: boolean): Trecho[] {
  const r = roda(RAIO_D, Ed, Ed[2], lombada), ate = [...r, [1363, 60, 294] as P3, ...GARFO], ids = ate.length - 1, t = [...ate, ...MESA_BAIXO, ...NA_CAIXA, ...TRES, ...RESTO.slice(0, lombada ? 8 : 7)], alto = { de: ids, p: [...MESA_CIMA, ...NA_CAIXA] };
  const iChapa = ids + MESA_BAIXO.length + NA_CAIXA.length + TRES.length, iTras = iChapa + 6; return lombada ? arvore(t, alto) : arvore(t, alto, { de: iChapa, p: AO_MOTOR }, { de: iTras, p: DE_TRAS });
}
function porTras(lombada: boolean): Trecho[] {
  const r = roda(RAIO_T, Et, Et[2], lombada), sobe = [...MEIO_VIGA].reverse(), base = [...r, ...BRACO], t = [...base, PIVO3, ...sobe.slice(0, lombada ? 9 : 10)], iPivo = base.length;
  if (!lombada) return arvore(t, { de: iPivo + 4, p: DE_TRAS }, { de: iPivo + 9, p: AO_MOTOR });
  const D = S.D, U = S.U, iBraco = base.length - 4, desce: P3[] = [[330, 70, 372], [345, 24, 385], [338, 20, 420], D, [D[0] * 0.5 + U[0] * 0.5, 0, D[2] * 0.5 + U[2] * 0.5], U, [462, 20, 716], [462, 92, 716], [560, 105, 704], [690, 108, 690], [780, 112, 668]];
  return arvore(t, { de: iBraco, p: desce });
}
export const CAMINHOS: Record<Sit, Trecho[]> = { contorno: arvore([noEixo(0, 20, 120), noEixo(-20, 24, 80), ...MEIO_VIGA]), frear: pelaFrente(false), acelerar: porTras(false), buraco_d: pelaFrente(true), buraco_t: porTras(true) };
/** Até onde a força anda (mm), no ramo mais comprido. */
export const ALCANCE = Object.fromEntries(Object.entries(CAMINHOS).map(([k, l]) => [k, Math.max(...l.map((t) => t.s0 + comprimento(t.p)))])) as Record<Sit, number>;

/** Até onde (mm do caminho) a luz pode acender nas rodas: o resto da roda passa perto do garfo ou da balança, mas não é por ali que a força vai. */
export const NA_RODA = comprimento(roda(RAIO_D, Ed, Ed[2], false)) + 60;
/** A mesma conta do desenho: o ponto mais perto do caminho. `s`: quanto a força já andou ali; `d`: a distância até o meio do caminho (mm). O lado direito espelha o esquerdo. */
export function aceso(p: readonly number[], sit: Sit): { s: number; d: number } {
  const q = [p[0], Math.abs(p[1]), p[2]]; let d = Infinity, s = 0;
  for (const t of CAMINHOS[sit]) { let s0 = t.s0; for (let i = 1; i < t.p.length; i++) { const a = t.p[i - 1], b = t.p[i], L = anda(a, b), u = Math.max(0, Math.min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1]) + (q[2] - a[2]) * (b[2] - a[2])) / (L * L || 1))), e = Math.hypot(q[0] - a[0] - u * (b[0] - a[0]), q[1] - a[1] - u * (b[1] - a[1]), q[2] - a[2] - u * (b[2] - a[2])); if (e < d) { d = e; s = s0 + u * L; } s0 += L; } }
  return { s, d };
}
/** A faixa de luz (mm): cheia até `cheia` do meio do caminho, some em `fim`; uma marca a cada `passo`, que anda a `anda` mm por segundo. As marcas são pontas, com a ponta para onde a força vai. */
export const FAIXA = { cheia: 50, fim: 78, passo: 130, ponta: 1.5, anda: 150 };
/** Quanto a luz e a marca aparecem num ponto: o que o desenho pinta (e o teste confere). `ate`: até onde a força chegou; `t`: segundos. */
export function luzEm({ s, d }: { s: number; d: number }, ate: number, t: number): { luz: number; marca: number } {
  const liso = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, luz = (1 - liso(FAIXA.cheia, FAIXA.fim, d)) * (1 - liso(ate - 30, ate, s)), f = (((s + FAIXA.ponta * d - FAIXA.anda * t) / FAIXA.passo) % 1 + 1) % 1;
  return { luz, marca: luz * liso(0.5, 0.62, f) * (1 - liso(0.9, 1, f)) };
}

// ---------- Separar: o que é aparafusado sai; o que é soldado fica ----------
/** Quanto cada conjunto anda com tudo separado (mm): a frente sai pelo eixo de direção; a balança e o amortecedor, para trás; o motor, para baixo. */
const eixoZ = noEixo(0, 0, 1).map((x, k) => x - noEixo(0, 0, 0)[k]) as P3;
export const SAI_Q: Record<'motor' | 'roda_t' | 'amortecedor', P3> = { motor: [60, 0, -330], roda_t: [-330, 0, 0], amortecedor: [-110, 0, -330] }, SAI_GARFO = -190, DO_EIXO = (k: number): P3 => eixoZ.map((x) => x * k) as P3;
