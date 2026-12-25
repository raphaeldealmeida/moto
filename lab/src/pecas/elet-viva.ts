// P46: a carga elétrica viva. Quem é cada peça dos GLB (ref/blender/elet_ug2.py), com quem ela anda, o cálculo de um fio, e as três
// ondas do alternador. Puro (sem Three.js); corrente, consumo e saldo vêm da E012, e nada aqui mexe em fato.
// Referencial (mm): a moto vista do lado esquerdo. Origem no eixo do virabrequim, no meio do estator; X para trás, Y para cima, Z para quem olha.
import { fato } from '../fatos';
import * as EL from '../modelos/eletrica';
import { entradaEletrica, valor } from '../parametros';

export type P3 = [number, number, number];
export type ArquivoElet = 'alternador' | 'caixas' | 'cargas';
export interface ParteElet { arquivo: ArquivoElet; cor: string; ex: P3; gira?: true; vezes?: number; em?: P3; plastico?: true; vidro?: number }

// ---------- Contagens ----------
/** 18 dentes contados na foto da FI; 23 ressaltos no texto do manual; 12 ímãs supostos (a combinação comum para 18 dentes e três fases). */
export const ALT = { dentes: 18, imas: 12, pares: 6, ressaltos: 23, fases: 3 };
const TAU = 2 * Math.PI, G = Math.PI / 180;

// ---------- Onde cada conjunto fica no desenho (aproximados para caberem juntos) ----------
export const LUGAR = { regulador: [195, 5, -10], rele: [88, 172, -2], bateria: [206, 222, 0], farol: [-56, 232, 0], ventoinha: [34, 225, 0], central: [-78, 168, 0], quadro: [302, 110, 0], quadroCargas: [17, 166, 0] } satisfies Record<string, P3>;

const ACO = '#aeb4bd', COBRE = '#a8653a', ESCURO = '#33373e';
const a = (cor: string, ex: number, extra: Partial<ParteElet> = {}): ParteElet => ({ arquivo: 'alternador', cor, ex: [0, 0, ex], ...extra });
const c = (em: P3, cor: string, extra: Partial<ParteElet> = {}): ParteElet => ({ arquivo: 'caixas', cor, ex: [0, 0, 0], em, ...extra });
const g = (em: P3, cor: string, extra: Partial<ParteElet> = {}): ParteElet => ({ ...c(em, cor, extra), arquivo: 'cargas' });
export const PARTES_ELET: Record<string, ParteElet> = {
  carcaca: a('#878f9b', -150, { vidro: 0.3 }), ponta_virabrequim: a('#8d949f', -92, { gira: true }), chaveta: a('#d8a13a', -92, { gira: true, ex: [0, 13, -92] }),
  copo_rotor: a('#8f96a1', 0, { gira: true }), ima: a('#7a4fb5', 0, { gira: true, vezes: ALT.imas }), arruela_rotor: a(ACO, 52, { gira: true }), parafuso_rotor: a('#6b727d', 66, { gira: true }),
  parafuso_estator: a('#6b727d', 104, { vezes: 3 }), nucleo_estator: a('#c3c8d0', 142), bobina: a(COBRE, 142, { vezes: ALT.dentes, plastico: true }),
  capa_estator: a(ESCURO, 142, { plastico: true }), pontas_estator: a('#e2b714', 142, { plastico: true }), terminais_estator: a('#dfe3e8', 142), amarra_estator: a('#ece6d6', 142, { vezes: 4, plastico: true }), cabo_sensor: a('#1f2227', 158, { plastico: true }),
  parafuso_sensor_1: a(ACO, 128), parafuso_sensor_2: a(ACO, 128), sensor: a(ESCURO, 158, { plastico: true }), tampa_magneto: a('#8a919b', 232, { vidro: 0.26 }),
  regulador: c(LUGAR.regulador, '#a7a39b'), chicote_regulador: c(LUGAR.regulador, ESCURO, { plastico: true }),
  corpo_rele: c(LUGAR.rele, ESCURO, { plastico: true }), lata_rele: c(LUGAR.rele, '#9aa7b8'), borne_rele_1: c(LUGAR.rele, '#c98258'), borne_rele_2: c(LUGAR.rele, '#c98258'), porca_rele_1: c(LUGAR.rele, ACO), porca_rele_2: c(LUGAR.rele, ACO),
  porta_fusivel: c(LUGAR.rele, '#eef1f3', { vidro: 0.35, plastico: true }), fusivel: c(LUGAR.rele, '#37a35a', { plastico: true }), filamento_fusivel: c(LUGAR.rele, '#e8ebef'), lamina_fusivel_1: c(LUGAR.rele, ACO), lamina_fusivel_2: c(LUGAR.rele, ACO),
  chicote_rele: c(LUGAR.rele, ESCURO, { plastico: true }), conector_rele: c(LUGAR.rele, '#eef1f3', { plastico: true }),
  caixa_bateria_12v: c(LUGAR.bateria, '#454a52', { plastico: true }), tampa_bateria: c(LUGAR.bateria, '#a83238', { plastico: true }), borne_mais: c(LUGAR.bateria, '#c9ced6'), borne_menos: c(LUGAR.bateria, '#c9ced6'),
  farol_corpo: g(LUGAR.farol, '#8f96a1'), farol_lente: g(LUGAR.farol, '#f4f7fa', { vidro: 0.3, plastico: true }), farol_lampada: g(LUGAR.farol, '#fff3c4', { plastico: true }),
  ventoinha_aro: g(LUGAR.ventoinha, ESCURO, { plastico: true }), ventoinha_helice: g(LUGAR.ventoinha, '#6a717c', { plastico: true }), central: g(LUGAR.central, '#4a5160', { plastico: true }),
  quadro: g(LUGAR.quadro, '#6d4a43'), parafuso_terra_1: g(LUGAR.quadro, ACO), parafuso_terra_2: g(LUGAR.quadro, ACO), quadro_cargas: g(LUGAR.quadroCargas, '#6d4a43'), parafuso_terra_3: g(LUGAR.quadroCargas, ACO), parafuso_terra_4: g(LUGAR.quadroCargas, ACO), parafuso_terra_5: g(LUGAR.quadroCargas, ACO),
};
export const NOMES_ELET = Object.keys(PARTES_ELET);
/** Cada exemplar desenhado: as peças repetidas (bobina, ímã, parafuso do estator) aparecem com o número. */
export const EXEMPLARES = NOMES_ELET.flatMap((nome) => Array.from({ length: PARTES_ELET[nome].vezes ?? 1 }, (_, k) => ({ id: PARTES_ELET[nome].vezes ? `${nome}#${k}` : nome, nome, k })));

/** Ângulo do sensor em volta do rotor (graus). */
export const SENSOR = 172;
/** Bobinas com amarra clara, lidas na foto da p. 60 do manual da FI (lugar aproximado). */
export const AMARRAS = [1, 4, 10, 17];
/** Giro em volta de Z e posição da origem (mm) de um exemplar. `teta`: giro do rotor, contra o relógio visto da esquerda (a moto anda para a frente). */
export function poseElet(nome: string, k: number, teta: number, ex: number): { a: number; o: P3 } {
  const p = PARTES_ELET[nome], e = p.em ?? [0, 0, 0], o: P3 = [e[0] + p.ex[0] * ex, e[1] + p.ex[1] * ex, e[2] + p.ex[2] * ex];
  if (nome === 'chaveta') { const y = p.ex[1] * ex; o[0] = -y * Math.sin(teta); o[1] = y * Math.cos(teta); }   // sai do rasgo para fora do eixo, em qualquer giro
  if (nome === 'bobina') return { a: (TAU * k) / ALT.dentes, o };
  if (nome === 'amarra_estator') return { a: (TAU * AMARRAS[k]) / ALT.dentes, o };
  if (nome === 'ima') return { a: teta + (TAU * k) / ALT.imas, o };
  if (nome === 'parafuso_estator') { const b = (90 + 120 * k) * G; return { a: 0, o: [o[0] + 25.3 * Math.cos(b), o[1] + 25.3 * Math.sin(b), o[2]] }; }
  if (nome.includes('sensor')) return { a: SENSOR * G, o };
  return { a: p.gira ? teta : 0, o };
}

// ---------- Ondas ----------
/** Fio (0, 1 ou 2) a que pertence a bobina do dente `k`. */
export const faseDoDente = (k: number) => k % ALT.fases;
/** Corrente do fio `f` neste instante, de −1 a 1 (positiva: sai do alternador). O ímã norte 0 está no ângulo `teta`.
 *  Nasce da passagem dos polos: é zero com um ímã bem na frente do dente e máxima quando a divisa entre dois ímãs passa por ele. */
export const onda = (f: number, teta: number) => Math.sin(ALT.pares * teta - (f * TAU) / ALT.fases);
/** Fluxo no dente `k` (1: norte bem na frente; −1: sul). A onda é o ritmo com que ele muda. */
export const fluxo = (k: number, teta: number) => Math.cos(ALT.pares * (teta - (TAU * k) / ALT.dentes));
/** Depois do retificador: a soma do que sai dos fios, sempre para o mesmo lado. */
export const retificada = (teta: number) => [0, 1, 2].reduce((s, f) => s + Math.max(0, onda(f, teta)), 0);
/** Vezes por segundo que a corrente vai e volta. */
export const frequencia = (rpm: number) => (rpm / 60) * ALT.pares;

// ---------- Conta da E012 ----------
export const ENTRADA_ELET = entradaEletrica();
export const GIRO_MIN = 1000, GIRO_MAX = 9500, LENTA_RPM = Math.round((ENTRADA_ELET.w_lenta * 30) / Math.PI);
export interface EstadoElet { rpm: number; alternador: number; farol: number; ventoinha: number; central: number; consumo: number; saldo: number; vazio: number; inicio: number; freq: number; diodos: number }
export function estadoElet(rpm: number, farol: boolean, ventoinha: boolean): EstadoElet {
  const e = ENTRADA_ELET, w = (rpm * Math.PI) / 30, alternador = EL.corrente(e, w, e.Vreg), consumo = EL.consumo(e, farol, ventoinha);
  return { rpm, alternador, consumo, saldo: alternador - consumo, central: e.base, farol: farol ? (e.farol + e.posicao) / e.Vreg : 0, ventoinha: ventoinha ? e.ventoinha : 0,
    vazio: e.k * w * Math.sqrt(3), inicio: (EL.rotInicio(e, consumo) * 30) / Math.PI, freq: frequencia(rpm), diodos: 2 * e.Vd * alternador };
}

// ---------- Fios ----------
export interface Fio { cor: string; r: number; p: P3[] }
/** Percurso denso e suave de um fio (Catmull-Rom centrípeta), com o comprimento acumulado. */
export interface Percurso { p: P3[]; s: number[]; L: number }
export function percurso(pts: P3[], por = 10): Percurso {
  const d = (u: P3, v: P3) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]), mix = (u: P3, v: P3, t: number): P3 => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t, u[2] + (v[2] - u[2]) * t];
  const n = pts.length, Q = [mix(pts[1], pts[0], 2), ...pts, mix(pts[n - 2], pts[n - 1], 2)], p: P3[] = [];
  for (let i = 1; i < n; i++) {
    const [A, B, C, D] = [Q[i - 1], Q[i], Q[i + 1], Q[i + 2]], t0 = 0, t1 = t0 + Math.sqrt(d(A, B)), t2 = t1 + Math.sqrt(d(B, C)), t3 = t2 + Math.sqrt(d(C, D));
    for (let j = 0; j < por; j++) {
      const t = t1 + ((t2 - t1) * j) / por, a1 = mix(A, B, (t - t0) / (t1 - t0)), a2 = mix(B, C, (t - t1) / (t2 - t1)), a3 = mix(C, D, (t - t2) / (t3 - t2));
      p.push(mix(mix(a1, a2, (t - t0) / (t2 - t0)), mix(a2, a3, (t - t1) / (t3 - t1)), (t - t1) / (t2 - t1)));
    }
  }
  p.push(pts[n - 1]); const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + d(p[i - 1], p[i]));
  return { p, s, L: s[s.length - 1] };
}
/** Ponto e direção a `x` mm do começo. */
export function noFio(q: Percurso, x: number): { o: P3; d: P3 } {
  const v = Math.max(0, Math.min(q.L, x)); let i = 1; while (i < q.s.length - 1 && q.s[i] < v) i++;
  const A = q.p[i - 1], B = q.p[i], L = q.s[i] - q.s[i - 1] || 1, t = (v - q.s[i - 1]) / L;
  return { o: [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t], d: [(B[0] - A[0]) / L, (B[1] - A[1]) / L, (B[2] - A[2]) / L] };
}
/** Fio como sólido fechado: posições e índice. A página e o teste usam o mesmo. */
export function solidoFio(f: Fio, lados = 14): { pos: Float32Array; ix: number[] } {
  const { p } = percurso(f.p), n = p.length, pos = new Float32Array((n * lados + 2) * 3), ix: number[] = []; let u: P3 = [0, 0, 1];
  const cruz = (x: P3, y: P3): P3 => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], un = (x: P3): P3 => { const L = Math.hypot(...x) || 1; return [x[0] / L, x[1] / L, x[2] / L]; };
  for (let i = 0; i < n; i++) {
    const A = p[Math.max(0, i - 1)], B = p[Math.min(n - 1, i + 1)], t = un([B[0] - A[0], B[1] - A[1], B[2] - A[2]]); if (i === 0 && Math.abs(t[2]) > 0.9) u = [1, 0, 0];
    const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = un([u[0] - k * t[0], u[1] - k * t[1], u[2] - k * t[2]]); const v = cruz(t, u);
    for (let j = 0; j < lados; j++) { const b = (TAU * j) / lados, x = f.r * Math.cos(b), y = f.r * Math.sin(b); for (let q = 0; q < 3; q++) pos[(i * lados + j) * 3 + q] = p[i][q] + u[q] * x + v[q] * y; }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < lados; j++) { const w = (j + 1) % lados, q = i * lados; ix.push(q + j, q + w, q + lados + w, q + j, q + lados + w, q + lados + j); }
  const c0 = n * lados; for (let q = 0; q < 3; q++) { pos[c0 * 3 + q] = p[0][q]; pos[c0 * 3 + 3 + q] = p[n - 1][q]; }
  for (let j = 0; j < lados; j++) { const w = (j + 1) % lados, q = (n - 1) * lados; ix.push(c0, w, j, c0 + 1, q + j, q + w); }
  return { pos, ix };
}

// ---------- De onde vem cada medida ----------
const br = (v: number, casas = 1) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas }), mm = (id: string) => `${br(valor(id) * 1000)} mm`;
export interface CotaElet { o: string; valor: string; origem: 'manual' | 'pela foto' | 'suposto'; fonte: string }
export const COTAS_ELET: CotaElet[] = [
  { o: 'Corrente do alternador a 4.000 voltas por minuto', valor: `${br(valor('eletrica.corrente_4000'))} A`, origem: 'manual', fonte: 'nota de treinamento da FI, tabela de verificação elétrica, com 14 V; a curva inteira é a conta da E012' },
  { o: 'Tensão de carga', valor: `${br(valor('eletrica.tensao_regulada'))} V`, origem: 'manual', fonte: 'manual de serviço, p. 16-25, e nota de treinamento da FI' },
  { o: 'Tensão do alternador solto, a 4.000 voltas', valor: `${br(valor('eletrica.tensao_vazio_4000'))} V ou mais`, origem: 'manual', fonte: 'manual da carburada, p. 16-26; o estator da FI é outro' },
  { o: 'Ressaltos por fora do rotor', valor: `${ALT.ressaltos} iguais e uma falha`, origem: 'manual', fonte: 'manual da FI, p. 60' },
  { o: 'Caminho dos fios: três até o regulador, um até a emenda, e dela para as cargas e para o fusível de 30 A', valor: 'diagrama', origem: 'manual', fonte: 'nota de treinamento da FI, p. 131' },
  { o: 'Dentes do estator', valor: `${ALT.dentes}`, origem: 'pela foto', fonte: 'contados na foto da p. 60 do manual da FI; as fotos da carburada mostram 12' },
  { o: 'Rebites, furos e janelas do fundo do rotor', valor: '6, 4 e 6', origem: 'pela foto', fonte: 'manual da carburada, p. 9-18, e prancha 22 da UG2' },
  { o: 'Amarras claras das bobinas e saída dos fios', valor: '4 amarras', origem: 'pela foto', fonte: 'p. 60 do manual da FI e prancha 22 da UG2; o lugar é aproximado, e as três pontas até as bobinas são do desenho' },
  { o: 'Aletas do regulador', valor: '12 compridas e 3 curtas', origem: 'pela foto', fonte: 'foto do PD402006 em anúncio' },
  { o: 'Forma da bateria', valor: '150 × 87 × 94 mm', origem: 'pela foto', fonte: 'comprimento e largura da ficha da Exide XLTZ9, que dá 105 mm de altura máxima; a altura da caixa vem da proporção da prancha 50 da UG2' },
  { o: 'Ímãs do rotor', valor: `${ALT.imas}: ${ALT.pares} norte e ${ALT.pares} sul`, origem: 'suposto', fonte: 'nenhuma foto deixa contar; é a combinação comum para 18 dentes em três fases' },
  { o: 'Diodos dentro do regulador', valor: '6, dois para cada fio', origem: 'suposto', fonte: 'é o comum para três fios; nenhum manual mostra o regulador por dentro, e o arranjo deles na caixa é do desenho' },
  { o: 'Ligação das bobinas', valor: 'cada fio com 6 bobinas', origem: 'suposto', fonte: 'como na conta da E012 (estrela); o diagrama do circuito desenha um triângulo, em que cada fio pega dois grupos. Nos dois casos as três ondas ficam a 120 graus' },
  { o: 'Instante em que a corrente é máxima', valor: 'na troca de ímã', origem: 'suposto', fonte: 'de verdade ela atrasa um pouco, e o atraso cresce com a rotação; o desenho não mostra isso' },
  { o: 'Como o regulador limita a tensão', valor: 'não publicado', origem: 'suposto', fonte: 'nenhum manual diz se ele desvia a sobra para as bobinas ou se corta a corrente' },
  { o: 'Consumo da central, do painel e do ABS, e da ventoinha', valor: `${br(fato('eletrica.consumo_base').valor)} A e ${br(fato('eletrica.ventoinha').valor)} A`, origem: 'suposto', fonte: 'fatos da E012' },
  { o: 'Consumo do farol', valor: `${br(fato('eletrica.farol').valor)} W`, origem: 'manual', fonte: `é da lâmpada H4 da versão FI anterior, na nota de treinamento, assim como as luzes de posição. O farol da UG2 é de LED, sem potência publicada; supondo ${br(fato('eletrica.farol_led').valor)} W, a conta está na E012` },
  { o: 'Rotor, regulador e estator', valor: `${mm('eletrica.rotor_diametro')}, ${mm('eletrica.regulador_lado')} e ${mm('eletrica.estator_diametro')}`, origem: 'suposto', fonte: 'dão a escala; o do estator vem de anúncio de peça de reposição, os outros dois são supostos' },
  { o: 'Lugar das peças, caminho e cor dos fios, cargas, tampa e carcaça', valor: 'aproximados', origem: 'suposto', fonte: 'o lugar é o do modelo L1 da elétrica na moto, e o caminho dos fios é do desenho; farol e ventoinha têm forma simples' },
];
