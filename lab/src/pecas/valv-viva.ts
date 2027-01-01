// P49: o comando de válvulas que trabalha. Quem é cada peça dos GLB (ref/blender/valv_ug2.py), com quem ela anda, e a conta do
// movimento: do ângulo do virabrequim ao ressalto, ao balancim, à válvula e à corrente. Puro (sem Three.js).
// Os ângulos são os do manual da versão a carburador (p. 1-9), os mesmos da página da injeção (inj-viva.ts, VALVULAS).
// Referencial (mm): origem no eixo do comando; X para a frente, Y para cima ao longo do cilindro, Z para o lado direito (corrente).
// Ângulo (graus do virabrequim): 0 é o pistão no alto, no começo da admissão; um ciclo tem 720.
import { valor } from '../parametros';
import { VALVULAS } from './inj-viva';
import { CURSO_T, EIXO_T, FITA, PASSO_T, poseT } from './tensor-vivo';

export type P3 = [number, number, number];
export type P2 = [number, number];
export type ArquivoValv = 'comando' | 'valvulas' | 'motor';
export type LadoId = 'adm' | 'esc';
export type AndaValv = 'parada' | 'comando' | 'virabrequim' | 'balancim' | 'parafuso' | 'rolete' | 'valvula' | 'mola' | 'pistao' | 'biela' | 'elo' | 'tensor';
export interface ParteValv { arquivo: ArquivoValv; anda: AndaValv; cor: string; ex: P3; lado?: LadoId; grupo: 'comando' | 'corrente' | 'trem' | 'casca' | 'motor' }

// ---------- Medidas (as mesmas do script Blender) ----------
const RAD = Math.PI / 180, ALFA = 17 * RAD, XS = 17, YS = -68.15, LV = 88, RR = 8, LR = 17, AX = 17.5, AY = 21.5, RS = 3, RAMPA = 24, PATAMAR = 0.35;
/** Quanto a válvula abre (mm): SUPOSTO, o manual não publica. */
export const LEVANTAMENTO = VALVULAS.curso;
export const ALTURA = { adm: valor('motor.comando_ressalto_admissao') * 1000, esc: valor('motor.comando_ressalto_escape') * 1000 } as const;
/** Folga entre o parafuso e a haste (mm), no meio da faixa do manual. */
export const FOLGA = { adm: valor('motor.folga_valvula_admissao') * 1000, esc: valor('motor.folga_valvula_escape') * 1000 } as const;
export const RAIO_ROLETE = RR, PASSO_VALVULAS = 13.5, Z_RESSALTO = { adm: -8, esc: 8 } as const;
export const DENTES_COMANDO = 34, DENTES_VIRABREQUIM = 17, ELOS = 96, PASSO = 6.35, D = 223, Z_CORRENTE = 54;
const RG = 300, GY = -105, R1 = PASSO / (2 * Math.sin(Math.PI / DENTES_COMANDO)), R2 = PASSO / (2 * Math.sin(Math.PI / DENTES_VIRABREQUIM));
export const Y_GAXETA = YS - (36.5 - XS) * Math.tan(ALFA);
const MANIVELA = (valor('motor.curso') * 1000) / 2, BIELA = valor('motor.biela') * 1000; export const COROA = Y_GAXETA - 0.7; const PINO = COROA - 28.69;

const volta = (x: number, m = 720) => ((x % m) + m) % m;
/** De 0 (|u| = 1) a 1 (u = 0): a válvula acelera, depois freia, sem tranco de velocidade. */
export function subida(u: number): number { const v = Math.abs(u), a = 2 / (1 - PATAMAR), b = 2 / PATAMAR; return v >= 1 ? 0 : v > PATAMAR ? 0.5 * a * (1 - v) ** 2 : 1 - 0.5 * b * v * v; }

/** Um lado do comando: admissão atrás (s = −1), escape na frente (s = 1). */
export class Lado {
  readonly A: P2; readonly u: P2; readonly v: P2; readonly P: P2; readonly S0: P2; C0: P2 = [0, 0]; base = 0;
  constructor(readonly id: LadoId, readonly s: 1 | -1, readonly abre: number, readonly fecha: number, altura: number, readonly folga: number) {
    this.A = [s * AX, AY]; this.u = [s * Math.sin(ALFA), Math.cos(ALFA)]; this.v = [this.u[1], -this.u[0]]; this.P = [s * XS, YS]; this.S0 = this.no(LV + RS + folga);
    let lo = 11, hi = 15; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; this.comBase(m); if (this.altura() < altura) lo = m; else hi = m; }   // círculo base que dá a altura do manual
  }
  /** Ponto a `k` mm da sede, subindo pela haste, e `w` mm de lado. */
  no(k: number, w = 0): P2 { return [this.P[0] + this.u[0] * k + this.v[0] * w, this.P[1] + this.u[1] * k + this.v[1] * w]; }
  private comBase(rb: number) {
    this.base = rb; const d = Math.hypot(...this.A), r = rb + RR, x = (r * r - LR * LR + d * d) / (2 * d), y = Math.sqrt(r * r - x * x), e: P2 = [this.A[0] / d, this.A[1] / d];
    this.C0 = ([1, -1].map((k) => [e[0] * x - e[1] * y * k, e[1] * x + e[0] * y * k]) as P2[]).sort((a, b) => a[0] * this.s - b[0] * this.s)[0];
  }
  /** Quanto a ponta do parafuso desceu (mm): primeiro gasta a folga, depois abre a válvula. */
  ponta(f: number): number {
    const m = (this.fecha - this.abre) / 2, q = Math.abs(volta(f - (this.abre + this.fecha) / 2 + 360) - 360);
    if (q <= m) return this.folga + LEVANTAMENTO * subida(q / m);
    const t = (m + RAMPA - q) / RAMPA; return t > 0 ? this.folga * t * t * (3 - 2 * t) : 0;
  }
  /** Abertura da válvula (mm) com a folga dada (mm); folga negativa segura a válvula aberta o tempo todo. */
  abertura(f: number, folga = this.folga): number { return Math.max(0, this.ponta(f) - folga); }
  /** Giro do balancim (rad) para a ponta descer `h`. */
  giro(h: number): number {
    const w: P2 = [this.S0[0] - this.A[0], this.S0[1] - this.A[1]], wu = w[0] * this.u[0] + w[1] * this.u[1], cr = w[0] * this.u[1] - w[1] * this.u[0], fi = Math.atan2(cr, wu), q = Math.acos((wu - h) / Math.hypot(wu, cr)), n = (t: number) => volta(t + Math.PI, 2 * Math.PI) - Math.PI;
    return [n(fi + q), n(fi - q)].sort((a, b) => Math.abs(a) - Math.abs(b))[0];
  }
  /** Centro do rolete no ângulo f. */
  rolete(f: number): P2 { const a = this.giro(this.ponta(f)), x = this.C0[0] - this.A[0], y = this.C0[1] - this.A[1]; return [this.A[0] + x * Math.cos(a) - y * Math.sin(a), this.A[1] + x * Math.sin(a) + y * Math.cos(a)]; }
  private noComando(f: number): P2 { const [x, y] = this.rolete(f), a = (f / 2) * RAD; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }
  /** Contorno do ressalto, preso ao comando em f = 0: o que o rolete deixa ao rolar em volta dele. */
  perfil(n = 240): P2[] {
    return Array.from({ length: n }, (_, i) => { const f = (720 * i) / n, a = this.noComando(f - 0.5), b = this.noComando(f), c = this.noComando(f + 0.5), tx = c[0] - a[0], ty = c[1] - a[1], k = Math.hypot(tx, ty); return ([1, -1].map((e) => [b[0] + (e * ty * RR) / k, b[1] - (e * tx * RR) / k]) as P2[]).sort((p, q) => Math.hypot(...p) - Math.hypot(...q))[0]; });
  }
  altura(): number { const P = this.perfil(); let m = 0; for (let k = 0; k < 90; k++) { const t = (Math.PI * k) / 90, d = P.map(([x, y]) => x * Math.cos(t) + y * Math.sin(t)); m = Math.max(m, Math.max(...d) - Math.min(...d)); } return m; }
}
export const LADOS: Record<LadoId, Lado> = { adm: new Lado('adm', -1, VALVULAS.adm[0], VALVULAS.adm[1], ALTURA.adm, FOLGA.adm), esc: new Lado('esc', 1, VALVULAS.esc[0], VALVULAS.esc[1], ALTURA.esc, FOLGA.esc) };

// ---------- Corrente: reta da frente (puxada), roda pequena, reta, guia do tensor, reta e roda grande ----------
interface Laco { L: number[]; a: number; b: number; ga: number; gx: number; F1: P2; F2: P2; T1: P2; T2: P2; G1: P2; G2: P2 }
const DOIS = 2 * Math.PI, mede = (p: P2, q: P2) => Math.hypot(p[0] - q[0], p[1] - q[1]);
function laco(gx: number): Laco {
  const e1 = (PASSO * DENTES_COMANDO) / DOIS, e2 = (PASSO * DENTES_VIRABREQUIM) / DOIS, ga = Math.asin((R1 - R2) / D), n: P2 = [Math.cos(ga), -Math.sin(ga)];
  const tang = (cy: number, r: number) => { const dx = gx, dy = GY - cy, b = Math.atan2(dy, dx), q = Math.acos((r + RG) / Math.hypot(dx, dy)); return [b + q, b - q]; };
  for (const a of tang(0, R1)) for (const b of tang(-D, R2)) {
    const T1: P2 = [R1 * Math.cos(a), R1 * Math.sin(a)], T2: P2 = [R2 * Math.cos(b), -D + R2 * Math.sin(b)], G1: P2 = [gx - RG * Math.cos(a), GY - RG * Math.sin(a)], G2: P2 = [gx - RG * Math.cos(b), GY - RG * Math.sin(b)];
    if (!(G1[1] > G2[1] && T1[1] > G1[1] && T2[1] < G2[1])) continue;
    const F1: P2 = [R1 * n[0], R1 * n[1]], F2: P2 = [R2 * n[0], -D + R2 * n[1]];
    return { L: [mede(F1, F2), e2 * volta(-ga - b, DOIS), mede(T2, G2), 2 * RG * Math.asin(mede(G1, G2) / 2 / RG), mede(G1, T1), e1 * volta(a + ga, DOIS)], a, b, ga, gx, F1, F2, T1, T2, G1, G2 };
  }
  throw new Error('corrente sem laço');
}
const LACO: Laco = (() => { let lo = -324, hi = -316.5; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (laco(m).L.reduce((x, y) => x + y, 0) < ELOS * PASSO) lo = m; else hi = m; } return laco((lo + hi) / 2); })();
const entre = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** Ponto da linha dos pinos, `s` mm depois de sair da frente da roda do comando, descendo. */
export function naCorrente(s: number): P2 {
  const { L, a, b, ga, gx, F1, F2, T1, T2, G1, G2 } = LACO; let r = volta(s, ELOS * PASSO), k = 0; while (k < 5 && r > L[k]) r -= L[k++]; const t = r / L[k];
  switch (k) {
    case 0: return entre(F1, F2, t);
    case 1: { const w = -ga - t * volta(-ga - b, DOIS); return [R2 * Math.cos(w), -D + R2 * Math.sin(w)]; }
    case 2: return entre(T2, G2, t);
    case 3: { const p = Math.atan2(G2[1] - GY, G2[0] - gx), q = Math.atan2(G1[1] - GY, G1[0] - gx), w = p + (q - p) * t; return [gx + RG * Math.cos(w), GY + RG * Math.sin(w)]; }
    case 4: return entre(G1, T1, t);
    default: { const w = a - t * volta(a + ga, DOIS); return [R1 * Math.cos(w), R1 * Math.sin(w)]; }
  }
}
/** Elo `i` no ângulo f: meio entre os dois pinos e giro. Uma volta do virabrequim passa 17 elos. */
export function elo(i: number, f: number): { em: P2; a: number } { const s = (f / 360) * DENTES_VIRABREQUIM * PASSO + i * PASSO, p = naCorrente(s), q = naCorrente(s + PASSO); return { em: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], a: Math.atan2(q[1] - p[1], q[0] - p[0]) }; }

// ---------- Pistão ----------
/** Descida do pistão (mm), com a biela de 95 mm do projeto (suposta) e o curso do manual. */
export const descida = (f: number) => { const x = MANIVELA * Math.sin(f * RAD); return MANIVELA * (1 - Math.cos(f * RAD)) + BIELA - Math.sqrt(BIELA ** 2 - x * x); };
export const TEMPOS = ['Admissão', 'Compressão', 'Queima', 'Escape'] as const;
export const tempoDoCiclo = (f: number) => TEMPOS[Math.floor(volta(f) / 180)];
/** Graus do virabrequim que cada dente pulado desloca o comando: sai só da contagem de dentes. */
export const GRAUS_POR_DENTE = 720 / DENTES_COMANDO;
/** Distância (mm) entre a borda da válvula e o pistão DESTE desenho; negativa = bateria. `salto`: dentes que o comando ficou para trás. */
export function ateOPistao(id: LadoId, f: number, salto = 0): number {
  const l = LADOS[id], ab = l.abertura(f - salto * GRAUS_POR_DENTE), topo = COROA - descida(f);
  return Math.min(...[-12.5, 12.5, -10, 10].map((w) => l.no((Math.abs(w) > 11 ? -1 : -1.55) - ab, w)[1])) - topo;
}
/** Primeiro ângulo do ciclo em que uma válvula encosta no pistão com a corrente `salto` dentes fora; null se nenhuma encosta. */
export function batida(salto: number): { f: number; lado: LadoId } | null {
  for (let f = -200; f < 520; f += 0.5) for (const lado of ['esc', 'adm'] as const) if (ateOPistao(lado, f, salto) < 0.05) return { f: volta(f), lado };
  return null;
}

// ---------- Peças ----------
const ACO = '#c3c9d2', ESCURO = '#4a4f59', ALUM = '#aab1bb', PLASTICO = '#8f8570';
export const COR = { adm: '#2f7fd6', esc: '#c4622d', mola: '#2fa06a', corrente: '#8d95a1', marca: '#e8730c', elo: '#d6249f' } as const;
const clarear = (h: string, t: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - t) + 255 * t).toString(16).padStart(2, '0')).join('')}`;
const p = (arquivo: ArquivoValv, grupo: ParteValv['grupo'], anda: AndaValv, cor: string, ex: P3, lado?: LadoId): ParteValv => ({ arquivo, grupo, anda, cor, ex, lado });
function doLado(id: LadoId): Record<string, ParteValv> {
  const s = id === 'adm' ? -1 : 1, l0 = LADOS[id], u = l0.u, c = COR[id], pela = (k: number): P3 => [u[0] * k, u[1] * k, 0], alto: P3 = [s * 42, 66, 0], mais = (x: P3, y: P3): P3 => [x[0] + y[0], x[1] + y[1], x[2] + y[2]], q = (n: string, x: ParteValv) => [`${n}_${id}`, x] as const;
  const V = (n: string, a: AndaValv, cor: string, ex: P3) => q(n, p('valvulas', 'trem', a, cor, ex, id));
  return Object.fromEntries([
    q('ressalto', p('comando', 'comando', 'comando', c, [0, 0, 130], id)), V('balancim', 'balancim', clarear(c, 0.38), alto), V('rolete', 'rolete', ACO, alto), V('pino_rolete', 'balancim', ESCURO, alto), V('parafusos', 'parafuso', '#8d96a8', mais(alto, pela(30))), V('porcas', 'balancim', ESCURO, mais(alto, pela(12))),
    V('eixo_balancim', 'parada', '#9aa2ad', mais(alto, [0, 0, 72])), V('arruelas', 'parada', ACO, mais(alto, [0, 0, 10])),
    V('valvulas', 'valvula', c, [s * 22, -96, 0]), V('molas', 'mola', COR.mola, pela(4)), V('pratos', 'valvula', '#8f97a5', pela(20)), V('travas', 'valvula', '#00b0bc', mais(pela(33), [l0.v[0] * 5, l0.v[1] * 5, 0])), V('travasb', 'valvula', '#00b0bc', mais(pela(33), [-l0.v[0] * 5, -l0.v[1] * 5, 0])),
    V('sedes', 'parada', '#d9a93a', [0, 0, 0]), V('guias', 'parada', '#b98a4a', [0, 0, 0]), V('retentores', 'parada', '#7a4630', [0, 0, 0]), V('assentos', 'parada', '#8f97a5', [0, 0, 0]),
  ]);
}
const CORR: P3 = [0, 0, 168], FORA_T: P3 = [-98, 0, 168];
export const PARTES_VALV: Record<string, ParteValv> = {
  ...doLado('adm'), ...doLado('esc'),
  eixo_comando: p('comando', 'comando', 'comando', ACO, [0, 0, 130]), rolamento_menor: p('comando', 'comando', 'parada', '#9aa2ad', [0, 0, 113]), rolamento_maior: p('comando', 'comando', 'parada', '#9aa2ad', [0, 0, 130]),
  anel_trava: p('comando', 'comando', 'parada', ESCURO, [0, 0, 156]), espacador: p('comando', 'comando', 'comando', '#8f97a5', [0, 0, 165]),
  roda_comando: p('comando', 'corrente', 'comando', '#a9b2c4', CORR), marcas_roda: p('comando', 'corrente', 'comando', COR.marca, CORR), parafuso_comando: p('comando', 'corrente', 'comando', ESCURO, [0, 0, 205]),
  roda_virabrequim: p('comando', 'corrente', 'virabrequim', '#a9b2c4', CORR), elo_par: p('comando', 'corrente', 'elo', COR.corrente, CORR), elo_impar: p('comando', 'corrente', 'elo', '#747c88', CORR),
  guia_movel: p('comando', 'corrente', 'parada', PLASTICO, [-38, 0, 168]), parafuso_pivo: p('comando', 'corrente', 'parada', ESCURO, [-38, 0, 205]), guia_fixa: p('comando', 'corrente', 'parada', PLASTICO, [34, 0, 168]),
  // O tensor por dentro (P77) se move em ./tensor-vivo.ts; a fita da mola é gerada lá.
  tensor: p('comando', 'corrente', 'tensor', '#5d6673', FORA_T), placa_tensor: p('comando', 'corrente', 'tensor', '#a07f55', FORA_T), anel_tensor: p('comando', 'corrente', 'tensor', ESCURO, FORA_T), parafuso_tensor: p('comando', 'corrente', 'tensor', '#c9ced6', FORA_T), haste_tensor: p('comando', 'corrente', 'tensor', '#4b525d', FORA_T), ponta_tensor: p('comando', 'corrente', 'tensor', '#4b525d', FORA_T),
  mola_tensor: p('comando', 'corrente', 'tensor', COR.mola, FORA_T), junta_tensor: p('comando', 'corrente', 'tensor', '#7a4630', FORA_T), chave_tensor: p('comando', 'corrente', 'tensor', '#d9a93a', [-150, 0, 168]), anelo_tensor: p('comando', 'corrente', 'tensor', '#2b2f36', [-124, 0, 168]), tampa_tensor: p('comando', 'corrente', 'tensor', ACO, [-124, 0, 168]), parafusos_tensor: p('comando', 'corrente', 'tensor', ACO, [-116, 0, 168]),
  placa_trava: p('valvulas', 'trem', 'parada', '#8f97a5', [0, 72, 90]), parafusos_placa: p('valvulas', 'trem', 'parada', ESCURO, [0, 92, 90]),
  cabecote: p('motor', 'casca', 'parada', ALUM, [0, 0, 0]), torre_esquerda: p('motor', 'casca', 'parada', '#7d8591', [0, 0, 0]), torre_direita: p('motor', 'casca', 'parada', '#7d8591', [0, 0, 0]), tampa: p('motor', 'casca', 'parada', ALUM, [0, 175, 0]), cilindro: p('motor', 'casca', 'parada', ALUM, [0, -110, 0]),
  pistao: p('motor', 'motor', 'pistao', '#c9ced6', [0, -175, 0]), aneis: p('motor', 'motor', 'pistao', ESCURO, [0, -175, 0]), pino_pistao: p('motor', 'motor', 'pistao', '#9aa2ad', [0, -175, 0]), biela: p('motor', 'motor', 'biela', '#8f97a5', [0, -175, 0]), virabrequim: p('motor', 'motor', 'virabrequim', '#7f8792', [0, -175, 0]),
};
export const NOMES_VALV = Object.keys(PARTES_VALV);

// ---------- Onde cada peça está ----------
/** `ex`: explosão; `salto`: dentes que o comando ficou para trás; `sobe` e `abre`: afastamento desenhado do parafuso e da válvula (mm), só no detalhe da folga. */
export interface EstadoValv { f: number; ex?: number; salto?: number; detalhe?: Partial<Record<LadoId, { sobe: number; abre: number }>> }
/** `a`: giro em volta do Z; `x`: em volta do X (só no tensor). */
export interface Pose { a: number; centro: P3; o: P3; x?: number }
export function poseValv(nome: string, e: EstadoValv): Pose {
  const { anda, ex: d, lado } = PARTES_VALV[nome], ex = e.ex ?? 0, o = (x = 0, y = 0): P3 => [d[0] * ex + x, d[1] * ex + y, d[2] * ex], fc = e.f - (e.salto ?? 0) * GRAUS_POR_DENTE;
  if (anda === 'comando') return { a: -(fc / 2) * RAD, centro: [0, 0, 0], o: o() };
  if (anda === 'virabrequim') return { a: -e.f * RAD, centro: [0, -D, 0], o: o() };
  if (anda === 'pistao') return { a: 0, centro: [0, 0, 0], o: o(0, -descida(e.f)) };
  if (anda === 'biela') return { a: Math.asin((MANIVELA * Math.sin(e.f * RAD)) / BIELA), centro: [0, PINO, 0], o: o(0, -descida(e.f)) };
  if (anda === 'tensor') { const t = poseT(nome); return { a: 0, x: t.giro, centro: EIXO_T, o: o(t.x) }; }
  if (!lado || anda === 'parada' || anda === 'mola') return { a: 0, centro: [0, 0, 0], o: o() };
  const l = LADOS[lado], u = l.u, det = e.detalhe?.[lado];
  if (anda === 'valvula') { const k = l.abertura(fc) + (det?.abre ?? 0); return { a: 0, centro: [0, 0, 0], o: o(-u[0] * k, -u[1] * k) }; }
  const a = l.giro(l.ponta(fc)), sobe = anda === 'parafuso' ? det?.sobe ?? 0 : 0;
  if (anda === 'rolete') { const [x, y] = l.rolete(fc); return { a: giroRolete(l, fc), centro: [...l.C0, 0], o: o(x - l.C0[0], y - l.C0[1]) }; }
  return { a, centro: [...l.A, 0], o: o(u[0] * sobe, u[1] * sobe) };
}
/** O rolete rola no ressalto, em sentido contrário ao do comando. */
const giroRolete = (l: Lado, f: number) => (f / 2) * RAD * (l.base / RR);

// ---------- Molas: encurtam quando a válvula abre ----------
export const MOLA = { fio: 1.3, raio: 8.8, voltas: 8.8, de: 40.15, ate: 78, livre: valor('motor.valvula_mola_comprimento_livre') * 1000 } as const;
const NV = 22, NS = 8, NT = Math.round(MOLA.voltas * NV);
/** Altura ao longo da mola: espiras mais juntas embaixo, como na foto da p. 5-24. */
const passoDaMola = (t: number) => { const n = MOLA.voltas, w = (x: number) => 0.8 * (Math.min(Math.max(x, 0.8), 3.2) - 0.8) + 1.1 * (Math.min(Math.max(x, 3.2), n - 0.8) - 3.2); return w(t * n) / w(n); };
/** As duas molas de um lado, com a válvula aberta `ab` mm. */
export function posMolas(id: LadoId, ab: number, out = new Float32Array(2 * (NT + 1) * NS * 3)): Float32Array {
  const l = LADOS[id], s0 = MOLA.de + MOLA.fio, s1 = MOLA.ate - ab - MOLA.fio - 0.05, chato = MOLA.fio * 2 + 0.06; let k = 0;
  for (const z of [PASSO_VALVULAS, -PASSO_VALVULAS]) for (let i = 0; i <= NT; i++) {
    const t = i / NT, a = t * MOLA.voltas * DOIS, v = t * MOLA.voltas;
    // As pontas são espiras deitadas: a de baixo e a de cima dão quase uma volta encostadas na vizinha.
    const h = s0 + chato * Math.min(1, v / 1) * 0.5 + (s1 - s0 - chato) * passoDaMola(t) + chato * 0.5 * Math.max(0, v - MOLA.voltas + 1);
    for (let j = 0; j < NS; j++, k += 3) { const b = (DOIS * j) / NS, r = MOLA.raio + MOLA.fio * Math.cos(b), q = l.no(h + MOLA.fio * Math.sin(b), r * Math.cos(a)); out[k] = q[0]; out[k + 1] = q[1]; out[k + 2] = z + r * Math.sin(a); }
  }
  return out;
}
export const INDICE_MOLAS: number[] = (() => {
  const f: number[] = [], m = (NT + 1) * NS;
  for (const b0 of [0, m]) {
    for (let i = 0; i < NT; i++) for (let j = 0; j < NS; j++) { const k = (j + 1) % NS, a = b0 + i * NS + j, b = b0 + i * NS + k, c = a + NS, d = b + NS; f.push(a, c, d, a, d, b); }
    for (let j = 1; j < NS - 1; j++) { f.push(b0, b0 + j, b0 + j + 1); const u = b0 + NT * NS; f.push(u, u + j + 1, u + j); }
  }
  return f;
})();

// ---------- Setas do ar e dos gases (mm), no plano das duas válvulas da frente ----------
export const CAMINHOS: Record<LadoId, { duto: P2[]; cilindro: P2[] }> = (() => {
  const c = (id: LadoId) => { const l = LADOS[id], s = l.s; return { duto: [[s * 98, -43], [s * 76, -43], [s * 56, -43.2], [s * 42, -45.2], l.no(20, s * 8), l.no(9, s * 9)] as P2[], cilindro: [l.no(-6, -s * 13), l.no(-16, -s * 13), [s * 3, -108], [s * 8, -118]] as P2[] }; };
  return { adm: c('adm'), esc: c('esc') };
})();

const br = (v: number, casas = 1) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
export interface CotaValv { o: string; valor: string; origem: 'manual' | 'pela foto' | 'suposto'; fonte: string }
const CARB = 'manual de serviço da versão a carburador';
export const COTAS_VALV: CotaValv[] = [
  { o: 'Quando a admissão abre e fecha', valor: 'de 0° a 30° depois do ponto baixo (210°)', origem: 'manual', fonte: `${CARB}, p. 1-9; o da versão com injeção não traz esses ângulos` },
  { o: 'Quando o escape abre e fecha', valor: 'de 35° antes do ponto baixo a 0° (215°)', origem: 'manual', fonte: `${CARB}, p. 1-9` },
  { o: 'Altura dos ressaltos', valor: `${br(ALTURA.adm, 2)} mm (admissão) e ${br(ALTURA.esc, 2)} mm (escape)`, origem: 'manual', fonte: `${CARB}, p. 5-6; é a altura total, medida como na p. 5-15` },
  { o: 'Folga das válvulas, motor frio', valor: '0,04 a 0,06 mm (admissão) e 0,07 a 0,09 mm (escape)', origem: 'manual', fonte: `${CARB}, p. 2-22; o desenho usa o meio de cada faixa` },
  { o: 'Hastes das válvulas', valor: '4,475 a 4,490 mm (admissão) e 4,455 a 4,470 mm (escape)', origem: 'manual', fonte: `${CARB}, p. 5-6` },
  { o: 'Sede das válvulas', valor: '23,4 a 23,6 mm por fora, 0,9 a 1,1 mm de largura', origem: 'manual', fonte: `${CARB}, p. 5-6, igual para admissão e escape` },
  { o: 'Mola solta', valor: '38,9 mm', origem: 'manual', fonte: `${CARB}, p. 5-6; montada, no desenho, ela já fica apertada com ${br(MOLA.ate - MOLA.de)} mm (suposto)` },
  { o: 'Espiras da mola', valor: 'perto de 9, fio de 2,6 mm', origem: 'pela foto', fonte: 'fotos das p. 5-19 e 5-24, sem escala; as de baixo são mais juntas' },
  { o: 'Furo do balancim', valor: '10,000 a 10,012 mm', origem: 'manual', fonte: `${CARB}, p. 5-6` },
  { o: 'Pistão e curso', valor: '72 mm e 49 mm', origem: 'manual', fonte: 'ficha técnica' },
  { o: 'Rolamentos do comando', valor: '15 × 35 × 11 mm e 12 × 28 × 8 mm', origem: 'manual', fonte: 'catálogo de peças da UG2, prancha 4' },
  { o: 'Corrente silenciosa', valor: 'chapas com dentes', origem: 'manual', fonte: 'nome no catálogo da UG2 (JL511230); as chapas aparecem na foto da p. 5-17. O desenho da prancha parece uma corrente comum' },
  { o: 'Dentes da roda do comando', valor: `${DENTES_COMANDO}`, origem: 'pela foto', fonte: 'contados um a um na prancha 4 da UG2; a foto da p. 5-17 confere (33 a 34)' },
  { o: 'Dentes da roda do virabrequim', valor: `${DENTES_VIRABREQUIM}`, origem: 'pela foto', fonte: 'a metade, porque o comando gira na metade da rotação; a foto da p. 5-18 não deixa contar todos' },
  { o: 'Parafusos da placa dos balancins', valor: 'um', origem: 'pela foto', fonte: 'foto da p. 5-19, da versão a carburador; a prancha 3 da UG2 lista dois' },
  { o: 'Balancins', valor: '2, cada um com 1 rolete e 2 parafusos', origem: 'pela foto', fonte: 'p. 5-19 e prancha 3 da UG2' },
  { o: 'Qual ressalto fica de cada lado', valor: 'admissão do lado do rolamento pequeno', origem: 'pela foto', fonte: 'pela posição dos roletes na p. 5-19' },
  { o: 'Quanto a válvula abre', valor: `${br(LEVANTAMENTO)} mm`, origem: 'suposto', fonte: 'não é publicado. O ressalto tem de passar pelo furo de 35 mm do rolamento, e isso não deixa supor muito mais. A página da injeção desenha 7 mm' },
  { o: 'Círculo base do ressalto', valor: `raio de ${br(LADOS.adm.base, 2)} mm`, origem: 'suposto', fonte: 'sai da conta: é o que dá a altura do manual com o levantamento suposto' },
  { o: 'Forma do ressalto', valor: 'calculada', origem: 'suposto', fonte: 'é a curva que o rolete deixa para a válvula abrir e fechar nos ângulos do manual; o jeito de acelerar é suposto' },
  { o: 'Balancim', valor: `braços de ${LR} e 26 mm, rolete de ${2 * RR} mm`, origem: 'suposto', fonte: 'a proporção entre os braços vem da prancha 3 da UG2 (1,3 a 1,5); a escala, do furo de 10 mm' },
  { o: 'Válvula', valor: `${LV} mm de comprimento, inclinada 17°`, origem: 'suposto', fonte: 'proporção da foto da p. 5-24 e das molas da p. 5-15' },
  { o: 'Passo e número de elos da corrente', valor: `${br(PASSO, 2)} mm e ${ELOS} elos`, origem: 'suposto', fonte: 'não são publicados; o passo dá à roda o tamanho da foto em relação ao eixo de 15 mm' },
  { o: 'Biela', valor: `${br(BIELA, 0)} mm`, origem: 'suposto', fonte: 'valor suposto do projeto' },
  { o: 'Tampa, cabeçote, cilindro, pistão e virabrequim', valor: 'forma simples', origem: 'suposto', fonte: 'servem de lugar para as outras peças. O cilindro está em pé no desenho; na moto ele é inclinado' },
  { o: 'Guias, pratos, travas e retentores', valor: 'proporções', origem: 'pela foto', fonte: 'p. 5-18 e 5-24 e pranchas 3 e 4 da UG2; sem escala' },
  { o: 'Tensor, por fora', valor: 'flange de 53 × 36 mm, furos a 40 mm, luva de 25 mm', origem: 'pela foto', fonte: 'seis fotos do JC101034 novo; a escala é a do furo do parafuso M6 (6,6 mm), e o lugar do anel O de 10,15 × 1,5 mm do catálogo confere com ela' },
  { o: 'Boca e fundo do tensor', valor: 'garras de 2,5 mm de espessura, sulco de 0,75 mm entre elas e a placa, furo do fundo de 9,2 mm, anel plano de 13,2 a 19,7 mm de diâmetro', origem: 'pela foto', fonte: 'fotos 1, 2 e 3 do JC101034 novo, com a escala dos furos a 40,2 mm e a câmera de cada foto; a fundura do sulco, do rebaixo e da canaleta do anel de trava é suposta, e a ponta do tampão (8,9 mm) também' },
  { o: 'Chave do tensor', valor: '3,5 × 11 mm na ponta, 8,5 mm na cabeça, 18 mm no total', origem: 'manual', fonte: `${CARB}, p. 5-13; a espessura é suposta` },
  { o: 'Para que lado o tensor recolhe', valor: 'horário, visto de fora', origem: 'manual', fonte: `nota de treinamento e manual de serviço da versão com injeção de antes do painel TFT; ${CARB}, p. 5-13` },
  { o: 'Tensor por dentro', valor: `rosca de ${br(PASSO_T)} mm por volta, fita com ${br(FITA.voltas)} voltas`, origem: 'suposto', fonte: 'as fotos mostram a ponta da fita, a placa e o fundo do parafuso, mas ninguém publica a peça aberta. O arranjo é o da patente US4959041A, Fig. 19, de outro fabricante' },
  { o: 'Quanto a haste avança', valor: `${br(CURSO_T, 0)} mm no desenho`, origem: 'suposto', fonte: 'o curso não é publicado' },
];
