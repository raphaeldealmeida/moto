// P55: a partida numa linha do tempo só. A pose de tudo é função de um instante `t` (segundos na tela, em câmera lenta):
// o mesmo instante dá sempre a mesma cena. Puro (sem Three.js); giros, dentes e peças vêm de partida-viva.ts.
import { DENTES, PARTES, PRESA, RPM_PARTIDA, RPM_PEGOU, SOLTA, rpmLenta, type Giros } from './partida-viva';

/** Quantas vezes mais devagar que a moto (voltas/min → graus/s na tela). */
export const LENTA = 80;
export const DURA = 16, TRANCO_RPM = 220;
/** Momentos da história (s). */
export const EVENTOS = { botao: 0.8, gira: 1.0, prende: 1.45, tranco: 8.0, fimTranco: 8.75, pegou: 11, solta: 11.6, largou: 14 };
/** "E se falhar?" (ilustração): a embreagem não solta, ou o limitador não escorrega. */
export type Falha = 'nenhuma' | 'naoSolta' | 'naoEscorrega';

export type Chaves = [number, number][];
const lim01 = (x: number) => Math.max(0, Math.min(1, x));
export const suave = (x: number) => { const u = lim01(x); return u * u * (3 - 2 * u); };
/** Valor de uma curva por trechos retos. */
export function em(k: Chaves, t: number) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (t - k[i - 1][0])) / (k[i][0] - k[i - 1][0]);
  return k[k.length - 1][1];
}
/** Integral exata de uma curva por trechos retos, de 0 a t. */
export function area(k: Chaves, t: number) {
  const nos = [0, ...k.map((p) => p[0]).filter((x) => x > 0 && x < t), t];
  let s = 0;
  for (let i = 1; i < nos.length; i++) s += ((em(k, nos[i - 1]) + em(k, nos[i])) / 2) * (nos[i] - nos[i - 1]);
  return s;
}
const E = EVENTOS, P = RPM_PARTIDA, K = -TRANCO_RPM;
const ida: Chaves = [[E.tranco, P], [E.tranco + 0.15, K], [E.fimTranco - 0.15, K], [E.fimTranco, P]];
/** Voltas/min da engrenagem da embreagem (o lado do motor de partida) e do virabrequim. */
function curvas(falha: Falha): { eng: Chaves; rotor: Chaves } {
  const lenta = rpmLenta();
  const rotor: Chaves = [[E.prende, 0], [E.prende + 0.45, P], ...ida, [E.pegou, P], [E.pegou + 1, RPM_PEGOU], [E.largou, RPM_PEGOU], [E.largou + 1.6, lenta]];
  const comeco: Chaves = [[E.gira, 0], [E.gira + 0.45, P], ...ida];
  const eng: Chaves = falha === 'naoSolta' ? [...comeco, ...rotor.filter((c) => c[0] >= E.pegou)] : [...comeco, [E.largou, P], [E.largou + 0.9, 0]];
  return { eng, rotor };
}
/** Inclinação das travas (graus a partir do raio): deitadas em repouso, em pé quando prendem. */
const inclinacao = (falha: Falha): Chaves => [[E.gira, 34], [E.prende, PRESA], ...(falha === 'naoSolta' ? [] : [[E.pegou + 0.1, PRESA], [E.solta, SOLTA]] as Chaves)];
const ESCALA = 6 / LENTA, ATE_CUBO = (DENTES.embreagem / DENTES.interPinhao) * (DENTES.interGrande / DENTES.limPinhao);

export interface Instante {
  g: Giros; rpmEng: number; rpmRotor: number;
  /** voltas/min do motor de partida (antes do limitador). */ rpmMotor: number;
  presa: boolean; tranco: boolean; escorregando: boolean; botao: boolean; pegou: boolean;
}
export function instante(t: number, falha: Falha = 'nenhuma'): Instante {
  t = Math.max(0, Math.min(DURA, t));
  const c = curvas(falha), rpmEng = em(c.eng, t), rpmRotor = em(c.rotor, t);
  const tranco = t > E.tranco && t < E.fimTranco;
  // Escorregão: no tranco o motor de partida segue a P voltas/min, e o cubo vai com a engrenagem.
  const dif: Chaves = [[E.tranco, 0], [E.tranco + 0.15, P - K], [E.fimTranco - 0.15, P - K], [E.fimTranco, 0]];
  const escorrega = falha === 'naoEscorrega' ? 0 : area(dif, t) * ESCALA * ATE_CUBO;
  const g: Giros = { eng: area(c.eng, t) * ESCALA, rotor: area(c.rotor, t) * ESCALA, escorrega, inclina: em(inclinacao(falha), t) };
  const presa = g.inclina <= PRESA + 0.5 && rpmEng !== 0 && Math.abs(rpmEng - rpmRotor) < 1;
  const rpmMotor = (rpmEng * ATE_CUBO + (falha === 'naoEscorrega' ? 0 : em(dif, t) * ATE_CUBO)) * (DENTES.limRoda / DENTES.motor);
  return { g, rpmEng, rpmRotor, rpmMotor, presa, tranco, escorregando: tranco && falha !== 'naoEscorrega', botao: t >= E.botao && t < E.largou, pegou: t >= E.pegou };
}

// ---------- Desmontar em ordem de montagem ----------
const NIVEIS = [...new Set(Object.values(PARTES).map((q) => q.ex).filter((x) => x > 0))].sort((a, b) => b - a);
/** Fração (0 a 1) da explosão de cada peça quando a desmontagem está em `u`: a de fora sai primeiro. */
export function saida(nome: string, u: number): number {
  const ex = PARTES[nome].ex;
  if (ex === 0) return 0;
  const k = ex < 0 ? NIVEIS.length - 1 : NIVEIS.indexOf(ex), atraso = (0.6 * k) / Math.max(1, NIVEIS.length - 1);
  return suave((u - atraso) / 0.4);
}
