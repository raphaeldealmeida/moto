// P48: o câmbio que trabalha. Quem é cada peça dos GLB (ref/blender/cambio_ug2.py), com quem ela anda, e a conta do movimento:
// tambor, sulcos, garfos, garras e os dois eixos. Puro (sem Three.js). Dentes e relações vêm dos fatos; nenhum fato nem modelo muda aqui.
// Referencial (mm): X ao longo dos eixos, crescendo para o lado esquerdo da moto (o do pinhão); Y para cima; Z para a frente.
// Origem no eixo de saída. Giro positivo em X: o alto vai para a frente, como a roda andando. O eixo de entrada gira ao contrário.
import { fato } from '../fatos';
import { valor } from '../parametros';
import { ANG_CAMBIO } from './trem-forca';

export type P3 = [number, number, number];
type P2 = [number, number];
export type Marcha = 0 | 1 | 2 | 3 | 4 | 5 | 6;           // 0 = neutro
export type Par = 1 | 2 | 3 | 4 | 5 | 6;
export type ArquivoCambio = 'entrada' | 'saida' | 'seletor' | 'troca';
export type Desliza = 's6' | 'e34' | 's5';
/** Com quem a peça anda. Números: engrenagem solta daquele par, no eixo em que ela gira solta. */
export type AndaCambio = 'parada' | 'entrada' | 'saida' | Desliza | 'solta1' | 'solta2' | 'solta3' | 'solta4' | 'solta5' | 'solta6' | 'garfo_s6' | 'garfo_e34' | 'garfo_s5' | 'tambor' | 'troca' | 'garra' | 'perna1' | 'perna2' | 'trinco' | 'pedal' | 'tirante';
export interface ParteCambio { arquivo: ArquivoCambio; anda: AndaCambio; cor: string; ex: P3; fixa?: true }

const RAD = Math.PI / 180;
/** Distância entre os eixos (mm), lida no câmbio aberto do manual da FI ABS (P121). */
export const DIST = valor('trans.distancia_eixos_cambio') * 1000;
/** As rodas e os eixos foram desenhados com 62 mm entre os eixos: quanto encolheram para a distância lida (igual ao script Blender). */
export const ESCALA = DIST / 62;
const plano = (a: number) => { const U: P2 = [Math.sin(a), Math.cos(a)], N: P2 = [-U[1], U[0]]; return { de: (p: number, q: number): P2 => [p * U[0] + q * N[0], p * U[1] + q * N[1]], para: ([y, z]: P2): P2 => [y * U[0] + z * U[1], y * N[0] + z * N[1]] }; };
const EIXOS = plano(ANG_CAMBIO), TELA = plano(0.5);
const d2 = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]), ang = (de: P2, a: P2) => Math.atan2(a[1] - de[1], a[0] - de[0]);
export const EIXO_S: P2 = [0, 0], EIXO_E: P2 = EIXOS.de(DIST, 0), TAMBOR: P2 = EIXOS.de(35, 47);
/** Eixo da troca: lido na carcaça da p. 89 impressa do manual da FI ABS. */
export const EIXO_T: P2 = [-115, -29.8], PEDAL: P2 = [EIXO_T[0], EIXO_T[1] - 92];
/** A chapa e a unha foram desenhadas com 44 mm do eixo da troca ao tambor: esticam, e os dentes guardam a largura. */
const L_T = d2(TAMBOR, EIXO_T), ALONGA = L_T - 44, APERTA = 33.5 / (33.5 + ALONGA), DO_TAMBOR = ang(TAMBOR, EIXO_T);
/** Pino do braço do trinco: foto da p. 9-24 do manual de serviço, com a distância do tambor ao eixo de troca como régua (P135). */
export const PINO_T: P2 = [TAMBOR[0] + 40 * Math.cos(DO_TAMBOR - 70 * RAD), TAMBOR[1] + 40 * Math.sin(DO_TAMBOR - 70 * RAD)];
/** Quanto a estrela, a unha, a chapa e o trinco entraram no motor quando a luva suposta do tambor saiu (P135): igual a DENTRO no script Blender. */
export const DENTRO_TROCA = 21;
/** Ponta da unha, contada do eixo da troca: raio (mm) e ângulo (rad) para cada lado da linha até o tambor. */
export const UNHA = { raio: 36.25 + ALONGA, meia: 12.1 * RAD * APERTA, meio: ang(EIXO_T, TAMBOR) };
/** Ponto no plano dos dois eixos: [x, do eixo de saída para o de entrada, para baixo e para trás]. */
export const noEixos = (x: number, p: number, q: number): P3 => [x, ...EIXOS.de(p, q)];
/** Direção [x, para cima na tela, para o fundo] da vista de cima, com a frente da moto no alto: os dois eixos aparecem um acima do outro. */
export const naVista = (x: number, p: number, q: number): P3 => [x, ...TELA.de(p, q)];
export const daVista = ([x, y, z]: P3): P3 => [x, ...TELA.para([y, z])];

export const DENTES: Record<Par, [number, number]> = Object.fromEntries(([1, 2, 3, 4, 5, 6] as Par[]).map((k) => [k, [valor(`trans.marcha${k}_z_entrada`), valor(`trans.marcha${k}_z_saida`)]])) as Record<Par, [number, number]>;
/** Voltas do eixo de entrada para uma volta do eixo de saída. */
export const relacao = (k: Par) => DENTES[k][1] / DENTES[k][0];
export const PRIMARIA = valor('trans.z_primaria_movida') / valor('trans.z_primaria_motora'), FINAL = valor('trans.z_coroa') / valor('trans.z_pinhao');
/** Voltas do motor para uma volta da roda. */
export const total = (k: Par) => PRIMARIA * relacao(k) * FINAL;

// ---------- Tambor: em que ângulo cada marcha para, e o que cada sulco manda (mesmas funções do script Blender) ----------
export const CURSO = 5, POSICAO: Record<Marcha, number> = { 1: 0, 0: 30, 2: 60, 3: 120, 4: 180, 5: 240, 6: 300 };
export const SEQUENCIA: Marcha[] = [1, 0, 2, 3, 4, 5, 6];
export const ALVO: Record<Desliza, Partial<Record<Marcha, number>>> = { s6: { 1: -1, 4: 1 }, e34: { 5: 1, 6: -1 }, s5: { 2: 1, 3: -1 } };
/** Qual peça prende cada marcha. */
export const PRENDE: Record<Par, Desliza> = { 1: 's6', 4: 's6', 2: 's5', 3: 's5', 5: 'e34', 6: 'e34' };
const suave = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
/** Deslocamento (mm) que o sulco impõe ao garfo com o tambor em `fi` graus. */
export function curso(p: Desliza, fi: number): number {
  const f = ((fi % 360) + 360) % 360, v = (m: Marcha) => ALVO[p][m] ?? 0;
  const nos: [number, number][] = [...SEQUENCIA.map((m) => [POSICAO[m], v(m)] as [number, number]), [330, 0], [360, v(1)]];
  for (let i = 1; i < nos.length; i++) {
    const [a, va] = nos[i - 1], [b, vb] = nos[i]; if (f > b) continue; const d = f - a;
    return CURSO * (b - a > 45 ? va * (1 - suave((d - 8) / 21)) + vb * suave((d - 31) / 21) : va + (vb - va) * suave((d - 6) / 18));
  }
  return 0;
}
/** Vão entre a ponta da garra e a face da vizinha no neutro (mm): só depois dele a garra começa a entrar. */
export const VAO = 1;
/** Quanto a garra entrou (mm) em cada marcha presa. */
export const ENCAIXE = CURSO - VAO;
/** Pares presos com o tambor em `fi`: tem de ser um só, ou nenhum. */
export const presos = (fi: number): Par[] => ([1, 2, 3, 4, 5, 6] as Par[]).filter((k) => curso(PRENDE[k], fi) * ALVO[PRENDE[k]][k]! > VAO);

// ---------- Garras e janelas ----------
const PASSO = 72 * RAD;
/** Folga de giro da garra dentro da janela, para cada lado (rad), menos um fio para não encostar no desenho. */
export const FOLGA_GARRA = 9.4 * RAD;
/** Ângulo de entrada com que a marcha `k` fica alinhada quando a saída está em `B`. `carga`: 0 = garra no meio da janela, 1 = encostada na parede que empurra. */
const daSaida = (k: Par, B: number, carga: number, n: number): number => {
  const r = relacao(k), centro = n * PASSO;
  return k <= 4 ? -(B + carga * FOLGA_GARRA - centro) * r : -B * r - carga * FOLGA_GARRA + centro;
};
const daEntrada = (k: Par, A: number, carga: number, n: number): number => {
  const r = relacao(k), centro = n * PASSO;
  return k <= 4 ? -A / r - carga * FOLGA_GARRA + centro : -(A + carga * FOLGA_GARRA - centro) / r;
};

// ---------- Eixo da troca, garra que empurra a estrela, trinco ----------
const R_PINO = 10.5, r_PINO = 2.1;
const pinoVisto = (fl: number) => { const a = (fl - 30) * RAD, y = L_T - R_PINO * Math.cos(a), x = R_PINO * Math.sin(a), d = Math.hypot(x, y); return Math.atan2(x, y) - Math.asin(r_PINO / d); };
/** Giro do eixo da troca (rad) que leva o pino da estrela até `fl` graus de uma troca de 60. */
const giroTroca = (fl: number) => pinoVisto(fl) + 12.15 * RAD * APERTA;
export const DESCE_GARRA = 4;
const R_ROL = 5.6, R_PONTA = 2.2, C_PONTA = 17.1, R_VALE = 12.9, VA = R_VALE * Math.cos(30 * RAD) - C_PONTA, VB = R_VALE * Math.sin(30 * RAD);
/** Lado reto da ponta da estrela: ângulo da normal e distância ao centro. */
const T_LADO = Math.atan2(VB, VA) - Math.acos(R_PONTA / Math.hypot(VA, VB)), C_LADO = R_VALE * Math.cos(30 * RAD - T_LADO);
const REP = DO_TAMBOR + 13.8 * RAD, RO0 = (C_LADO + R_ROL) / Math.cos(T_LADO - 30 * RAD), Q0: P2 = [TAMBOR[0] + RO0 * Math.cos(REP), TAMBOR[1] + RO0 * Math.sin(REP)];
/** O rolete rola por cima de seis pontas iguais, quase triangulares; o neutro fica numa covinha rasa no alto da primeira. Igual ao script Blender. */
const roRolete = (g: number) => {
  const b = ((g % 360) + 360) % 360, t = (b % 60) - 30, q = Math.abs(t) * RAD; let ro = C_PONTA * Math.cos(q) + Math.sqrt(Math.max(0, (R_ROL + R_PONTA) ** 2 - (C_PONTA * Math.sin(q)) ** 2));
  if (Math.atan2(ro * Math.sin(q), ro * Math.cos(q) - C_PONTA) > T_LADO) ro = (C_LADO + R_ROL) / Math.cos(T_LADO - q);
  return ro - (b < 60 && Math.abs(t) < 9 ? 0.5 * Math.cos(t * 10 * RAD) ** 2 : 0);
};
const gira = ([y, z]: P2, c: P2, a: number): P2 => { const u = y - c[0], v = z - c[1]; return [c[0] + u * Math.cos(a) - v * Math.sin(a), c[1] + u * Math.sin(a) + v * Math.cos(a)]; };
/** Centro do rolete do trinco (Y, Z) com uma marcha engatada. */
export const ROLETE = Q0;
const FORA = d2(gira(Q0, PINO_T, 0.05), TAMBOR) > RO0 ? 1 : -1;
/** Giro do braço do trinco (rad): o rolete encostado na estrela. */
export function trinco(fi: number): number {
  let a = -0.02, b = 0.3;
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2, q = gira(Q0, PINO_T, FORA * m), falta = d2(q, TAMBOR) - roRolete((REP - ang(TAMBOR, q)) / RAD + fi); if (falta < 0) a = m; else b = m; }
  return (FORA * (a + b)) / 2;
}

// ---------- O estado do câmbio e a troca de marcha ----------
/** Tudo o que põe as peças no lugar. Ângulos em rad, `fi` em graus, `garra` em mm. */
export interface Estado { A: number; B: number; fi: number; troca: number; garra: number }
interface Troca { de: Marcha; para: Marcha; t: number; f0: number; meio: number; f1: number; sobe: 1 | -1; nDe: number; carga0: number; wB: number; A0?: number; A1?: number; wA0?: number; wA1?: number; n?: number; wAdentro: number }
/** Partes da troca (fração do tempo): solta a força, sai da marcha, casa os giros, entra na outra, pedal volta. */
export const ETAPAS = [0.12, 0.34, 0.56, 0.74, 1] as const;
export const DURACAO = 6;
const entre = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));

/** Câmbio em movimento. `wE`: giro do eixo de entrada (rad/s, positivo) já na câmera lenta. Um passo de cada vez, sem Three.js: o teste roda igual. */
export class Caixa {
  A = 0; B = 0; marcha: Marcha = 0; troca: Troca | null = null; fila: Marcha[] = [];
  private n = 0; private carga = 0; private wA = 0; private wB = 0; private pedal = 0; private desce = 0;
  constructor(marcha: Marcha = 0) { this.poe(marcha); }
  /** Põe na marcha sem animar. */
  poe(m: Marcha) { this.marcha = m; this.troca = null; this.fila = []; this.n = 0; this.carga = m ? 1 : 0; this.pedal = this.desce = 0; if (m) this.A = daSaida(m, this.B, 1, 0); this.wB = 0; }
  /** Pede uma marcha: passa por todas as que ficam no meio, como na moto. */
  pede(m: Marcha) { const i = SEQUENCIA.indexOf(this.troca?.para ?? this.marcha), j = SEQUENCIA.indexOf(m); this.fila = []; for (let k = i; k !== j;) { k += Math.sign(j - i); this.fila.push(SEQUENCIA[k]); } }
  get fi() { const t = this.troca; if (!t) return POSICAO[this.marcha]; return t.t < ETAPAS[1] ? t.f0 + (t.meio - t.f0) * suave(entre(t.t, ETAPAS[0], ETAPAS[1])) : t.meio + (t.f1 - t.meio) * suave(entre(t.t, ETAPAS[2], ETAPAS[3])); }
  /** Marcha que leva força agora (0 se nenhuma, ou com a embreagem apertada). */
  get levando(): Marcha { return this.troca ? (this.troca.t > ETAPAS[3] + 0.6 * (1 - ETAPAS[3]) ? this.troca.para : 0) : this.marcha; }
  get estado(): Estado { return { A: this.A, B: this.B, fi: this.fi, troca: this.pedal, garra: this.desce }; }
  /** Giros de agora (rad/s) e quanto a embreagem está solta. */
  get giro() { return { entrada: Math.abs(this.wA), saida: Math.abs(this.wB) }; }
  private comeca(para: Marcha) {
    const de = this.marcha, f0 = POSICAO[de], f1 = POSICAO[para], inteira = Math.abs(f1 - f0) > 45, meio = inteira ? (f0 + f1) / 2 : para === 0 ? f1 : f0;
    this.troca = { de, para, t: 0, f0, f1, meio, sobe: f1 > f0 ? 1 : -1, nDe: this.n, carga0: this.carga, wB: this.wB, wAdentro: this.wA };
  }
  passo(dt: number, wE: number) {
    if (!this.troca && this.fila.length) this.comeca(this.fila.shift()!);
    const T = this.troca;
    if (!T) {
      this.wA = -wE; this.A += this.wA * dt;
      if (this.marcha) { this.wB = wE / relacao(this.marcha); this.B = daEntrada(this.marcha, this.A, this.carga, this.n); } else { this.wB *= Math.exp(-3 * dt); if (this.wB < 1e-4) this.wB = 0; this.B += this.wB * dt; }
      return;
    }
    const t0 = T.t, t1 = Math.min(1, t0 + dt / DURACAO), [e0, e1, e2, e3] = ETAPAS; T.t = t1; const s = dt;
    if (t1 <= e1) {                                                      // solta a força e sai da marcha: a saída segue no embalo
      this.B += T.wB * s;
      if (T.de) { this.carga = T.carga0 * (1 - suave(entre(t1, 0, e0))); this.A = daSaida(T.de, this.B, this.carga, T.nDe); this.wA = -T.wB * relacao(T.de); } else { this.wA = -wE * (1 - suave(entre(t1, 0, e1))) + T.wB * 0; this.A += this.wA * s; }
    } else if (t1 <= e2) {                                               // nenhuma presa: o giro da entrada muda até casar com a próxima marcha
      if (T.A0 === undefined) this.casar(T, wE);
      this.B += T.wB * s; const x = entre(t1, e1, e2), D = (e2 - e1) * DURACAO, x2 = x * x, x3 = x2 * x;
      this.A = (2 * x3 - 3 * x2 + 1) * T.A0! + (x3 - 2 * x2 + x) * D * T.wA0! + (3 * x2 - 2 * x3) * T.A1! + (x3 - x2) * D * T.wA1!;
      this.wA = T.wA0! + (T.wA1! - T.wA0!) * x;
    } else if (t1 <= e3) {
      if (T.A0 === undefined) this.casar(T, wE);
      this.B += T.wB * s; if (T.para) { this.n = T.n!; this.A = daSaida(T.para, this.B, 0, this.n); this.wA = T.wA1!; } else { this.wA = T.wA1!; this.A += this.wA * s; }
    } else {                                                             // o pedal volta e a embreagem religa
      const c = suave(entre(t1, e3, e3 + 0.6 * (1 - e3)));
      if (T.para) { this.n = T.n!; this.wA = T.wA1! + (-wE - T.wA1!) * c; this.A += this.wA * s; this.carga = c; this.B = daEntrada(T.para, this.A, c, this.n); this.wB = -this.wA / relacao(T.para); }
      else { this.wA = T.wA1! + (-wE - T.wA1!) * c; this.A += this.wA * s; this.wB = T.wB * (1 - c); this.B += this.wB * s; this.carga = 0; }
    }
    // Pedal: encosta no pino, empurra a estrela, volta com a garra abaixada para passar por baixo do próximo pino.
    const g0 = T.sobe > 0 ? Math.floor(T.f0 / 60) * 60 : Math.ceil(T.f0 / 60) * 60, local = (f: number) => Math.abs(f - g0), fim = giroTroca(local(T.f1));
    if (t1 <= e3) { const enc = suave(entre(t1, 0, e0)), alvo = giroTroca(local(this.fi)); this.pedal = T.sobe * alvo * (local(T.f0) > 1 ? (t1 < e0 ? enc : 1) : 1); this.desce = 0; }
    else { const w = 1 - e3; this.desce = DESCE_GARRA * suave(entre(t1, e3, e3 + 0.15 * w)) * (1 - suave(entre(t1, e3 + 0.86 * w, 1))); this.pedal = T.sobe * fim * (1 - suave(entre(t1, e3 + 0.16 * w, e3 + 0.85 * w))); }
    if (t1 >= 1) { this.marcha = T.para; this.carga = T.para ? 1 : 0; this.troca = null; this.pedal = this.desce = 0; }
  }
  /** Escolhe a volta em que a garra cai no meio da janela e chega lá com os dois giros iguais. */
  private casar(T: Troca, wE: number) {
    const D = (ETAPAS[2] - ETAPAS[1]) * DURACAO; T.A0 = this.A; T.wA0 = this.wA;
    if (!T.para) { T.n = 0; T.wA1 = T.wA0; T.A1 = T.A0 + T.wA0 * D; if (!T.wA0) { T.wA1 = 0; } return; }
    T.wA1 = -T.wB * relacao(T.para); const Bf = this.B + T.wB * D, livre = T.A0 + ((T.wA0 + T.wA1) / 2) * D, a0 = daSaida(T.para, Bf, 0, 0), dA = daSaida(T.para, Bf, 0, 1) - a0;
    T.n = Math.round((livre - a0) / dA); T.A1 = a0 + T.n * dA; void wE;
  }
}

/** Quanto cada garfo fica longe do centro da engrenagem dele, e do tambor (mm): o lugar dos dois eixos dos garfos, igual ao script Blender. */
const encontro = (c0: P2, r0: number, longe: P2): P2 => { const c1 = TAMBOR, r1 = 34.5, L = d2(c0, c1), x = (r0 * r0 - r1 * r1 + L * L) / (2 * L), h = Math.sqrt(r0 * r0 - x * x), e: P2 = [(c1[0] - c0[0]) / L, (c1[1] - c0[1]) / L], q = [1, -1].map((s): P2 => [c0[0] + x * e[0] - s * h * e[1], c0[1] + x * e[1] + s * h * e[0]]); return d2(q[0], longe) > d2(q[1], longe) ? q[0] : q[1]; };
/** Eixo (Y, Z) do garfo que move cada peça, e o meio do canal dela (X). */
export const VARAO: Record<Desliza, P2> = { s6: encontro(EIXO_S, 43.5, EIXO_E), s5: encontro(EIXO_S, 43.5, EIXO_E), e34: encontro(EIXO_E, 36.5, EIXO_S) };
export const CANAL: Record<Desliza, number> = { s6: 33.565, e34: 56.565, s5: 84.565 };

// ---------- Peças ----------
/** Entrada azul, saída verde, soltas cinza: a cor diz em que eixo a peça está presa. A página pinta de laranja o caminho da força. */
export const COR = { entrada: '#6f9fd6', saida: '#6fb488', solta: '#a9aeb6', garra: '#d9382c', bucha: '#6b4a3a', trava: '#5b6472', garfo: '#8b6fc4', tambor: '#cfa63f', troca: '#4f9aa8', aco: '#b9c0ca', unha: '#d64f9a', trinco: '#7d8a2e', caixa: '#8f98a6', forca: '#ff8a1f' } as const;
const p = (arquivo: ArquivoCambio, anda: AndaCambio, cor: string, ex: P3 = [0, 0, 0]): ParteCambio => ({ arquivo, anda, cor, ex });
const fixa = (arquivo: ArquivoCambio, cor: string): ParteCambio => ({ arquivo, anda: 'parada', cor, ex: [0, 0, 0], fixa: true });
export const PARTES: Record<string, ParteCambio> = {
  eixo_entrada: p('entrada', 'entrada', COR.entrada), arruela_e1: p('entrada', 'entrada', COR.trava), bucha_e6: p('entrada', 'entrada', COR.bucha), e6: p('entrada', 'solta6', COR.solta), garras_e6: p('entrada', 'solta6', COR.garra), arr_e6: p('entrada', 'entrada', COR.trava), trava_e6: p('entrada', 'entrada', COR.trava),
  e34: p('entrada', 'e34', COR.entrada), garras_e4: p('entrada', 'e34', COR.garra), garras_e3: p('entrada', 'e34', COR.garra), trava_e5: p('entrada', 'entrada', COR.trava), arr_e5: p('entrada', 'entrada', COR.trava), e5: p('entrada', 'solta5', COR.solta), e2: p('entrada', 'entrada', COR.entrada), arruela_e2: p('entrada', 'entrada', COR.trava),
  eixo_saida: p('saida', 'saida', COR.saida), arruela_s1: p('saida', 'saida', COR.trava), bucha_s1: p('saida', 'saida', COR.bucha), s1: p('saida', 'solta1', COR.solta), s6: p('saida', 's6', COR.saida), garras_s6d: p('saida', 's6', COR.garra), garras_s6e: p('saida', 's6', COR.garra), trava_s4: p('saida', 'saida', COR.trava), arr_s4: p('saida', 'saida', COR.trava), s4: p('saida', 'solta4', COR.solta),
  arr_s3: p('saida', 'saida', COR.trava), s3: p('saida', 'solta3', COR.solta), arr_s3b: p('saida', 'saida', COR.trava), trava_s3: p('saida', 'saida', COR.trava), s5: p('saida', 's5', COR.saida), garras_s5d: p('saida', 's5', COR.garra), garras_s5e: p('saida', 's5', COR.garra), trava_s2: p('saida', 'saida', COR.trava), bucha_s2: p('saida', 'saida', COR.bucha), s2: p('saida', 'solta2', COR.solta), arruela_s2: p('saida', 'saida', COR.trava), trava_s2b: p('saida', 'saida', COR.trava),
  colar: p('saida', 'saida', COR.aco), anel_o: p('saida', 'saida', '#2b2e33'), pinhao: p('saida', 'saida', COR.saida), placa_pinhao: p('saida', 'saida', COR.aco), parafusos_pinhao: p('saida', 'saida', COR.trava),
  tambor: p('seletor', 'tambor', COR.tambor), luva_tambor: p('seletor', 'tambor', COR.aco), garfo_6: p('seletor', 'garfo_s6', COR.garfo), garfo_5: p('seletor', 'garfo_s5', COR.garfo), garfo_34: p('seletor', 'garfo_e34', COR.garfo), varao_saida: p('seletor', 'parada', COR.aco), varao_entrada: p('seletor', 'parada', COR.aco), mola_varao_1: p('seletor', 'parada', COR.trava), mola_varao_2: p('seletor', 'parada', COR.trava), estrela: p('seletor', 'tambor', '#e0b84e'), parafuso_estrela: p('seletor', 'tambor', COR.trava),
  braco_trinco: p('troca', 'trinco', COR.trinco), rolete: p('troca', 'trinco', COR.aco), pino_trinco: p('troca', 'parada', COR.trava), mola_trinco: p('troca', 'parada', COR.trava), eixo_troca: p('troca', 'troca', COR.troca), chapa_troca: p('troca', 'troca', COR.troca), garra: p('troca', 'garra', COR.unha), mola_garra: p('troca', 'garra', COR.trava), mola_retorno: p('troca', 'parada', COR.trava), perna_1: p('troca', 'perna1', COR.trava), perna_2: p('troca', 'perna2', COR.trava), pino_retorno: p('troca', 'parada', COR.aco),
  braco_externo: p('troca', 'troca', COR.troca), tirante: p('troca', 'tirante', COR.troca), pedal: p('troca', 'pedal', COR.troca), borracha_pedal: p('troca', 'pedal', '#2b2e33'), pino_pedal: p('troca', 'parada', COR.trava),
  parede_direita: fixa('troca', COR.caixa), parede_esquerda: fixa('troca', COR.caixa), rolamentos: fixa('troca', COR.aco),
};
export const NOMES = Object.keys(PARTES);
// Vista explodida: cada fila mantém a ordem de montagem; os eixos saem de dentro das engrenagens. [peças, começo, fim] em X (mm).
type Fila = [string[], number, number][];
/** Aonde cada conjunto vai na vista explodida (mm): [para cima na tela, para o fundo]. O deslocamento sai do lugar em que ele está montado. */
const ate = (lugar: P2, [p, q]: P2): P2 => { const l = TELA.para(lugar); return [p - l[0], q - l[1]]; };
export const SOBE = { entrada: ate(EIXO_E, [138, 0]), saida: ate(EIXO_S, [12, 0]) };
const abrir = (fila: Fila, sobe: P2, vao: number, meio: number) => {
  const larg = fila.reduce((s, [, a, b]) => s + b - a, 0) + vao * (fila.length - 1); let x = meio - larg / 2;
  for (const [nomes, a, b] of fila) { for (const n of nomes) PARTES[n].ex = naVista(x - a, ...sobe); x += b - a + vao; }
};
abrir([[['arruela_e1'], 14.1, 15.1], [['e6', 'garras_e6'], 15.2, 36], [['bucha_e6'], 15.2, 30.95], [['arr_e6'], 31.1, 32.15], [['trava_e6'], 32.3, 33.5], [['e34', 'garras_e4', 'garras_e3'], 37, 77], [['trava_e5'], 80.2, 81.3], [['arr_e5'], 81.4, 82.4], [['e5'], 78, 98], [['e2'], 98.4, 114], [['arruela_e2'], 114.2, 115.2]], SOBE.entrada, 9, 55);
abrir([[['arruela_s1'], -1.3, -0.1], [['s1'], 0, 13], [['bucha_s1'], 0, 13], [['s6', 'garras_s6d', 'garras_s6e'], 14, 46], [['trava_s4'], 46.7, 47.7], [['arr_s4'], 47.8, 48.9], [['s4'], 42.5, 57.6], [['arr_s3'], 57.7, 58.9], [['s3'], 59.1, 75], [['arr_s3b'], 69.1, 70.2], [['trava_s3'], 70.3, 71.3], [['s5', 'garras_s5d', 'garras_s5e'], 72, 104], [['trava_s2'], 104.4, 105.2], [['bucha_s2'], 105.3, 117], [['s2'], 105.3, 117], [['arruela_s2'], 117.1, 118.1], [['trava_s2b'], 118.3, 119.2]], SOBE.saida, 7, 55);
const poe = (nomes: string[], x: number, lugar: P2, p: number, q = 0) => { for (const n of nomes) PARTES[n].ex = naVista(x, ...ate(lugar, [p, q])); };
poe(['eixo_entrada'], 25, EIXO_E, 82); for (const [n, x] of [['eixo_saida', -20], ['colar', 32], ['anel_o', 40], ['pinhao', 46], ['placa_pinhao', 54], ['parafusos_pinhao', 72]] as const) poe([n], x, EIXO_S, -58);
const LADO = -245;
poe(['varao_entrada', 'garfo_34'], LADO, VARAO.e34, 134); poe(['tambor', 'luva_tambor'], LADO, TAMBOR, 86, 10); poe(['estrela'], LADO - 22, TAMBOR, 86, 10); poe(['parafuso_estrela'], LADO - 46, TAMBOR, 86, 10); poe(['varao_saida', 'garfo_6', 'garfo_5'], LADO, VARAO.s6, 28); poe(['mola_varao_1'], LADO - 16, VARAO.s6, 28); poe(['mola_varao_2'], LADO + 16, VARAO.s6, 28);
poe(['eixo_troca', 'chapa_troca', 'garra', 'mola_garra', 'mola_retorno', 'perna_1', 'perna_2', 'pino_retorno'], LADO, EIXO_T, -57, 10); poe(['braco_trinco', 'rolete', 'pino_trinco', 'mola_trinco'], LADO + 60, PINO_T, -21, 26); poe(['braco_externo', 'tirante', 'pedal', 'borracha_pedal', 'pino_pedal'], LADO - 14, EIXO_T, -122, 10);

/** Giro (rad) em volta da linha paralela a X que passa por `c` (Y, Z), e deslocamento (mm). */
export interface Pose { a: number; c: P2; o: P3 }
export function pose(nome: string, e: Estado, ex = 0): Pose {
  const { anda, ex: v } = PARTES[nome], o = (x = 0, y = 0, z = 0): P3 => [v[0] * ex + x, v[1] * ex + y, v[2] * ex + z];
  switch (anda) {
    case 'entrada': return { a: e.A, c: EIXO_E, o: o() };
    case 'saida': return { a: e.B, c: EIXO_S, o: o() };
    case 'e34': return { a: e.A, c: EIXO_E, o: o(curso('e34', e.fi)) };
    case 's6': case 's5': return { a: e.B, c: EIXO_S, o: o(curso(anda, e.fi)) };
    case 'solta1': case 'solta2': case 'solta3': case 'solta4': return { a: -e.A / relacao(Number(anda[5]) as Par), c: EIXO_S, o: o() };
    case 'solta5': case 'solta6': return { a: -e.B * relacao(Number(anda[5]) as Par), c: EIXO_E, o: o() };
    case 'garfo_s6': case 'garfo_s5': case 'garfo_e34': return { a: 0, c: EIXO_S, o: o(curso(anda.slice(6) as Desliza, e.fi)) };
    case 'tambor': return { a: e.fi * RAD, c: TAMBOR, o: o() };
    case 'troca': return { a: -e.troca, c: EIXO_T, o: o() };
    case 'garra': { if (nome === 'mola_garra') return { a: -e.troca, c: EIXO_T, o: o() }; const w = ang(EIXO_T, TAMBOR) - e.troca; return { a: -e.troca, c: EIXO_T, o: o(0, -e.garra * Math.cos(w), -e.garra * Math.sin(w)) }; }
    case 'perna1': return { a: -Math.max(0, e.troca), c: EIXO_T, o: o() };
    case 'perna2': return { a: -Math.min(0, e.troca), c: EIXO_T, o: o() };
    case 'trinco': return { a: trinco(e.fi), c: PINO_T, o: o() };
    case 'pedal': return { a: -e.troca, c: PEDAL, o: o() };
    case 'tirante': { const q = gira([EIXO_T[0] - 34, EIXO_T[1]], EIXO_T, -e.troca); return { a: 0, c: EIXO_T, o: o(0, q[0] - EIXO_T[0] + 34, q[1] - EIXO_T[1]) }; }
    default: return { a: 0, c: EIXO_S, o: o() };
  }
}

// ---------- Mola que levanta a garra: encurta quando ela desce para passar pelo próximo pino ----------
const VOLTAS = 7, FIO = 0.45, NV = 12, NS = 6;
/** Pontos (mm) da mola com a garra `desce` mm abaixada, antes do giro do eixo da troca. */
export function posMola(desce: number, out = new Float32Array((VOLTAS * NV + 1) * NS * 3)): Float32Array {
  const w = ang(EIXO_T, TAMBOR), c = Math.cos(w), s = Math.sin(w), p0 = 11.8 + FIO, p1 = 27.4 - desce - FIO, n = VOLTAS * NV;
  for (let i = 0, k = 0; i <= n; i++) { const a = (2 * Math.PI * i) / NV, t = p0 + ((p1 - p0) * i) / n; for (let j = 0; j < NS; j++, k += 3) { const b = (2 * Math.PI * j) / NS, r = 3.3 + FIO * Math.cos(b), u = t + FIO * Math.sin(b), v = r * Math.cos(a); out[k] = DENTRO_TROCA - 35.7 + r * Math.sin(a); out[k + 1] = EIXO_T[0] + u * c - v * s; out[k + 2] = EIXO_T[1] + u * s + v * c; } }
  return out;
}
export const INDICE_MOLA: number[] = (() => { const f: number[] = [], n = VOLTAS * NV; for (let i = 0; i < n; i++) for (let j = 0; j < NS; j++) { const k = (j + 1) % NS, a = i * NS + j, b = i * NS + k, c = a + NS, d = b + NS; f.push(a, c, d, a, d, b); } for (let j = 1; j < NS - 1; j++) { f.push(0, j, j + 1); const u = n * NS; f.push(u, u + j + 1, u + j); } return f; })();

// ---------- Caminho da força ----------
/** Onde fica o meio de cada par (X, mm). */
export const PAR_X: Record<Par, number> = { 1: 6.5, 2: 111, 3: 66, 4: 48, 5: 91, 6: 24 };
/** Peças que a força atravessa em cada marcha, na ordem. */
export const CAMINHO: Record<Par, string[]> = {
  1: ['eixo_entrada', 's1', 's6', 'eixo_saida', 'pinhao'], 2: ['eixo_entrada', 'e2', 's2', 's5', 'eixo_saida', 'pinhao'], 3: ['eixo_entrada', 'e34', 's3', 's5', 'eixo_saida', 'pinhao'],
  4: ['eixo_entrada', 'e34', 's4', 's6', 'eixo_saida', 'pinhao'], 5: ['eixo_entrada', 'e34', 'e5', 's5', 'eixo_saida', 'pinhao'], 6: ['eixo_entrada', 'e34', 'e6', 's6', 'eixo_saida', 'pinhao'],
};
/** Linha da força: entra pela direita, desce no par preso, sai pelo pinhão. Quatro cantos; a página arredonda as duas curvas. */
export const linhaForca = (k: Par): P3[] => [[-108, ...EIXO_E], [PAR_X[k], ...EIXO_E], [PAR_X[k], ...EIXO_S], [181, ...EIXO_S]];

// ---------- Números da tela ----------
const RAIO_RODA = valor('pneu.t.raio');
/** Velocidade (km/h) com o motor em `rpm` na marcha `k`. */
export const kmh = (k: Par, rpm: number) => (rpm / total(k) / 60) * 2 * Math.PI * RAIO_RODA * 3.6;

const br = (v: number, casas = 1) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
export interface Cota { o: string; valor: string; origem: 'manual' | 'pela foto' | 'suposto'; fonte: string }
export const COTAS: Cota[] = [
  { o: 'Dentes de cada par (entrada e saída)', valor: ([1, 2, 3, 4, 5, 6] as Par[]).map((k) => `${k}ª: ${DENTES[k][0]} e ${DENTES[k][1]}`).join('; '), origem: 'manual', fonte: 'manual de serviço da versão a carburador, especificações; o catálogo da UG2 traz as mesmas famílias de peças' },
  { o: 'Primária e corrente', valor: `${valor('trans.z_primaria_motora')} e ${valor('trans.z_primaria_movida')}; ${valor('trans.z_pinhao')} e ${valor('trans.z_coroa')}`, origem: 'manual', fonte: 'manual de serviço e manual da FI ABS, p. 22; entram na conta total até a roda, mas não estão desenhadas' },
  { o: 'Ordem das engrenagens nos eixos', valor: 'saída: 1ª, 6ª, 4ª, 3ª, 5ª, 2ª', origem: 'manual', fonte: 'fotos numeradas dos dois eixos, p. 9-27 e 9-28' },
  { o: 'Quais deslizam', valor: 'a dupla 3ª/4ª da entrada, a 6ª e a 5ª da saída', origem: 'pela foto', fonte: 'só elas têm o canal onde o garfo entra; são três garfos na prancha 8 da UG2' },
  { o: 'Quais giram soltas', valor: '1ª, 2ª, 3ª e 4ª da saída; 5ª e 6ª da entrada', origem: 'pela foto', fonte: 'têm bucha lisa, ou ficam entre arruela dentada e trava, na foto e na prancha 7' },
  { o: 'Garras e janelas', valor: '5 de cada', origem: 'pela foto', fonte: 'contadas na foto da p. 9-30, no par 6ª com 1ª; nas outras peças, supostas iguais' },
  { o: 'Orelha do garfo', valor: '4,93 a 5,00 mm', origem: 'manual', fonte: 'p. 9-29; no desenho, 4,97 mm' },
  { o: 'Canal da engrenagem', valor: '5,08 a 5,18 mm', origem: 'manual', fonte: 'p. 9-29; no desenho, 5,13 mm' },
  { o: 'Pino do garfo e sulco do tambor', valor: '4,46 a 4,49 mm; 4,60 a 4,70 mm', origem: 'manual', fonte: 'p. 9-30; no desenho, 4,47 e 4,65 mm, com as quinas do sulco quebradas (supostas)' },
  { o: 'Furo do garfo e eixo do garfo', valor: '12,000 a 12,027 mm; 11,966 a 11,984 mm', origem: 'manual', fonte: 'p. 9-30' },
  { o: 'Estrela do tambor', valor: '6 pontas e 6 pinos', origem: 'pela foto', fonte: 'p. 9-25 e 9-28; o vale do neutro, entre a 1ª e a 2ª, é suposto' },
  { o: 'Distância entre os dois eixos', valor: `${br(DIST, 0)} mm`, origem: 'pela foto', fonte: 'câmbio aberto do manual da FI ABS, p. 90, com a distância da primária como escala (45 a 50 mm). As somas de dentes vão de 45 a 47, então cada par tem o raio calculado para caber nessa distância' },
  { o: 'Lugar de um eixo em relação ao outro', valor: 'a entrada à frente e 27° abaixo da saída', origem: 'pela foto', fonte: 'mesma foto, girada pelo fundo do cárter; o lugar na moto vem da corrente, nas fotos do giro' },
  { o: 'Largura das engrenagens, altura das garras e curso', valor: `cada engrenagem anda ${br(CURSO, 0)} mm`, origem: 'suposto', fonte: 'proporções das fotos, sem escala' },
  { o: 'Folga da garra na janela', valor: 'cerca de 10 graus para cada lado', origem: 'suposto', fonte: 'a janela da foto é bem maior que a garra; o ângulo não é publicado' },
  { o: 'Proporções do tambor, da estrela e da engrenagem dupla', valor: 'comprimento do tambor de 2,35 diâmetros', origem: 'pela foto', fonte: 'medidas em pixels nas fotos do manual, sem escala em milímetros; os mancais que o seguram, na parede, são supostos' },
  { o: 'Desenho dos sulcos do tambor', valor: '60 graus por marcha', origem: 'suposto', fonte: 'as fotos mostram três sulcos, mas não o caminho inteiro. O desenho dá a sequência certa: 1, neutro, 2, 3, 4, 5, 6' },
  { o: 'Lugar do tambor e do eixo da troca', valor: 'abaixo dos dois eixos, o da troca mais atrás', origem: 'pela foto', fonte: 'p. 89 e 90 do manual da FI ABS; o tambor ficou a 7 mm do ponto lido, para os garfos caberem' },
  { o: 'Lugar dos eixos dos garfos e do trinco', valor: 'aproximado', origem: 'suposto', fonte: 'arranjo das fotos das p. 9-24 a 9-26, sem medidas' },
  { o: 'Pedal, braço e tirante', valor: 'forma e comprimento', origem: 'suposto', fonte: 'prancha 9 da UG2, sem medidas; a sequência do pedal (1ª para baixo, as outras para cima) é a comum em motos' },
  { o: 'Forma dos eixos, estrias e travas', valor: '6 estrias', origem: 'pela foto', fonte: 'desenho da p. 9-26 e fotos dos eixos' },
  { o: 'Perdas', valor: 'não entram', origem: 'suposto', fonte: 'a força de giro é a do motor vezes a relação; na moto, uma parte se perde no atrito' },
  { o: 'Raio da roda, para a velocidade', valor: `${br(RAIO_RODA * 1000, 0)} mm`, origem: fato('pneu.t.raio').metodo === 'suposicao' ? 'suposto' : 'manual', fonte: 'fato pneu.t.raio do projeto' },
];
