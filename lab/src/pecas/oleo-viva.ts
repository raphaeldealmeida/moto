// P41: a bomba de óleo que gira. Quem é cada peça dos GLB (ref/blender/oleo_ug2.py), com quem ela anda, e a conta dos rotores,
// dos vãos cheios de óleo e da válvula de alívio. Puro (sem Three.js); a pressão vem da E018, e nada aqui mexe em fato.
// Referencial (mm): origem no eixo da bomba, na face que encosta no motor; X para a frente, Y para cima, Z para o lado direito (fora).
import { fato } from '../fatos';
import { pressao, type EntradaOleo } from '../modelos/lubrificacao';
import { entradaOleo, valor } from '../parametros';
import { refTrem } from './trem-forca';

export type P2 = [number, number];
export type P3 = [number, number, number];
export type ArquivoOleo = 'bomba' | 'motor' | 'filtro' | 'tela';
/** Com quem a peça anda: parada; eixo da bomba; rotor de fora; engrenagem do motor; da embreagem; pistão da válvula; mola. */
export type AndaOleo = 'parada' | 'eixo' | 'rotor_fora' | 'motor' | 'embreagem' | 'pistao' | 'mola';
/** Óleo: puxado (antes da bomba), empurrado (depois dela) ou já filtrado. */
export type CorOleo = 'puxado' | 'empurrado' | 'limpo';
export interface ParteOleo { arquivo: ArquivoOleo; anda: AndaOleo; cor: string; ex: P3; oleo?: CorOleo; borracha?: boolean }

// ---------- Medidas do desenho (as mesmas do script do Blender) ----------
/** Rotores: pontas do de dentro, raio do de fora, distância entre os dois centros, centro e raio dos arcos, folga do desenho. */
export const ROTOR = { N: 4, R: 16, e: 2.1, Rc: 17.5, rho: 8.7, folga: 0.04, h: 12.9, z0: 0.1 };
export const DENTES = { motor: valor('trans.z_primaria_motora'), embreagem: valor('trans.z_primaria_movida'), bomba: 35 };
const MOD = (2 * 85) / (DENTES.motor + DENTES.embreagem);
/** Da embreagem para a bomba (rad): 70° abaixo da horizontal, para a frente; ±6°. Foto da p. 6-10 do manual de serviço da carburada, com o eixo de entrada, o virabrequim e a bomba juntos (P135). */
export const ANG_BOMBA = -1.22;
/** Voltas da bomba para cada volta do motor. A engrenagem da embreagem fica no meio e não muda a conta. */
export const RAZAO_BOMBA = DENTES.motor / DENTES.bomba;
export const EIXO_EMBREAGEM: P2 = (() => { const d = (MOD * (DENTES.embreagem + DENTES.bomba)) / 2, a = Math.PI + ANG_BOMBA; return [d * Math.cos(a), d * Math.sin(a)]; })();
/** Do eixo de entrada ao virabrequim, no lugar dos dois na moto (P116). */
const ATE_O_VIRA: P2 = (({ virabrequim: k, eixoEntrada: i }) => [1000 * (k[0] - i[0]), 1000 * (k[2] - i[2])] as P2)(refTrem());
export const EIXO_MOTOR: P2 = [EIXO_EMBREAGEM[0] + ATE_O_VIRA[0], EIXO_EMBREAGEM[1] + ATE_O_VIRA[1]];
export const CENTRO_FORA: P2 = [0, ROTOR.e];
/** Válvula de alívio: altura e profundidade do eixo, frente do pistão fechado, curso até a parada, arruela, fundo da mola no pistão. */
export const VALVULA = { y: 27.4, z: 8.2, frente: 7.5, curso: 10, arruela: -25.9, fundo: 2.5 };

const AZUL = '#3a86d8', LARANJA = '#e0701a', OURO = '#e8b923', ACO = '#c3c9d2', ALUM = '#aab1bb', MOTOR = '#878f9b', PRETO = '#3b3f47';
export const COR_OLEO: Record<CorOleo, string> = { puxado: AZUL, empurrado: LARANJA, limpo: OURO };
const p = (arquivo: ArquivoOleo, anda: AndaOleo, cor: string, ex: P3 = [0, 0, 0], borracha = false): ParteOleo => ({ arquivo, anda, cor, ex, borracha });
const o = (arquivo: ArquivoOleo, oleo: CorOleo): ParteOleo => ({ arquivo, anda: 'parada', cor: COR_OLEO[oleo], ex: [0, 0, 0], oleo });
export const PARTES_OLEO: Record<string, ParteOleo> = {
  corpo_bomba: p('bomba', 'parada', ALUM), rotor_fora: p('bomba', 'rotor_fora', '#d58ea6', [0, 0, -40]), rotor_dentro: p('bomba', 'eixo', '#58b58f', [0, 0, -80]),
  engrenagem_bomba: p('bomba', 'eixo', '#efeadb', [0, 0, 70]), trava: p('bomba', 'eixo', PRETO, [0, 0, 140]),
  pistao_alivio: p('bomba', 'pistao', '#a487d6', [-46, 0, 0]), mola_alivio: p('bomba', 'mola', '#c8202c', [-70, 0, 0]), arruela_alivio: p('bomba', 'parada', ACO, [-82, 0, 0]),
  parafuso_1: p('bomba', 'parada', ACO, [0, 0, 36]), parafuso_2: p('bomba', 'parada', ACO, [0, 0, 36]), parafuso_3: p('bomba', 'parada', ACO, [0, 0, 36]),
  guia_1: p('bomba', 'parada', ACO, [0, 0, -20]), guia_3: p('bomba', 'parada', ACO, [0, 0, -20]), face_motor: p('bomba', 'parada', MOTOR, [0, 0, -122]),
  engrenagem_motor: p('motor', 'motor', '#b98a4a'), engrenagem_embreagem: p('motor', 'embreagem', '#8f97a5'),
  alojamento_filtro: p('filtro', 'parada', MOTOR), boca_filtro: p('filtro', 'parada', PRETO, [0, 0, 85], true), tampa_boca_filtro: p('filtro', 'parada', ACO, [0, 0, 95]), papel: p('filtro', 'parada', '#e3b678', [0, 0, 108]),
  tampa_cega_filtro: p('filtro', 'parada', ACO, [0, 0, 120]), anel_filtro: p('filtro', 'parada', PRETO, [0, 0, 135], true), tampa_filtro: p('filtro', 'parada', '#99a1ac', [0, 0, 150]),
  parafuso_filtro_1: p('filtro', 'parada', ACO, [0, 0, 178]), parafuso_filtro_2: p('filtro', 'parada', ACO, [0, 0, 178]),
  alojamento_tela: p('tela', 'parada', MOTOR, [0, -70, 0]), gaiola_tela: p('tela', 'parada', '#8a5a33', [0, -70, -125]), malha_tela: p('tela', 'parada', '#b9bfc8', [0, -70, -125]), tampa_tela: p('tela', 'parada', '#b46aa8', [0, -70, -235]),
  oleo_rasgo_succao: o('bomba', 'puxado'), oleo_rasgo_recalque: o('bomba', 'empurrado'), oleo_alivio: o('bomba', 'empurrado'), oleo_retorno: o('bomba', 'puxado'), oleo_succao: o('bomba', 'puxado'), oleo_recalque: o('bomba', 'empurrado'),
  oleo_filtro_fora: o('filtro', 'empurrado'), oleo_pregas: o('filtro', 'empurrado'), oleo_filtro_dentro: o('filtro', 'limpo'), oleo_boca: o('filtro', 'limpo'), oleo_saida: o('filtro', 'limpo'),
  oleo_entrada: o('tela', 'puxado'), oleo_tela: o('tela', 'puxado'), oleo_tela_saida: o('tela', 'puxado'),
};
export const NOMES_OLEO = Object.keys(PARTES_OLEO);

// ---------- Giro ----------
const TAU = 2 * Math.PI, rot = ([x, y]: P2, a: number): P2 => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const direcao = (a: P2, b: P2) => Math.atan2(b[1] - a[1], b[0] - a[0]);
/** Ângulo com que a roda B encaixa os dentes nos vãos da roda A, parada em zero. */
const encaixe = (a: P2, b: P2, zA: number, zB: number) => { const d = direcao(a, b); return d + Math.PI + (Math.PI + zA * d) / zB; };
/** Doze dentes para trás: o vão acompanhado começa a volta vazio, como antes de a bomba mudar de lado (P135). */
const F_BOMBA = encaixe(EIXO_EMBREAGEM, [0, 0], DENTES.embreagem, DENTES.bomba) - (12 * TAU) / DENTES.bomba, F_MOTOR = encaixe(EIXO_EMBREAGEM, EIXO_MOTOR, DENTES.embreagem, DENTES.motor);
export interface Giro { motor: number; embreagem: number; eixo: number; fora: number }
/** Ângulos (rad, vistos do lado direito, positivo contra o relógio) para `voltas` do motor. Ele gira como a roda da moto: a favor do relógio visto da direita. */
export function giroOleo(voltas: number): Giro {
  const w = TAU * voltas, eixo = F_BOMBA - w * RAZAO_BOMBA;
  // O rotor de fora tem um vão a mais e gira 4/5 do de dentro. O de dentro fica abaixo do centro do de fora (α = −90°).
  return { motor: F_MOTOR - w, embreagem: (w * DENTES.motor) / DENTES.embreagem, eixo, fora: (ROTOR.N * eixo - Math.PI / 2) / (ROTOR.N + 1) };
}

// ---------- Rotores: perfil trocoidal ----------
/** Ponto do rotor de dentro (no referencial dele): o envelope dos arcos do rotor de fora. */
export function perfilDentro(t: number, folga = 0): P2 {
  const { N, e, Rc, rho } = ROTOR, r = rho + folga, f = -Math.atan2(Math.sin(N * t), Rc / (e * (N + 1)) - Math.cos(N * t));
  return [Rc * Math.cos(t) - r * Math.cos(t + f) - e * Math.cos((N + 1) * t), Rc * Math.sin(t) - r * Math.sin(t + f) - e * Math.sin((N + 1) * t)];
}
/** Raio do fundo dos vãos do rotor de fora: a ponta do de dentro passa a 0,1 mm dele. */
export const RAIZ = Math.max(...Array.from({ length: 240 }, (_, i) => Math.hypot(...perfilDentro((TAU * i) / 240)))) + ROTOR.e + 0.1;
const BETA = Math.acos((RAIZ ** 2 - ROTOR.Rc ** 2 - ROTOR.rho ** 2) / (2 * ROTOR.Rc * ROTOR.rho));

const NC = 40, NF = 13, NR = NC - 2 * NF;
/** Pontos por lado de cada vão. */
export const PONTOS_VAO = NC + 1;
export interface Vao { dentro: P2[]; fora: P2[]; area: number; centro: P2; oleo: CorOleo }
function contorno(g: Giro, k: number): { dentro: P2[]; fora: P2[]; area: number; centro: P2 } {
  const { N, Rc, rho } = ROTOR, passo = TAU / (N + 1), t0 = g.fora - g.eixo + k * passo, b0 = g.fora + k * passo, dentro: P2[] = [], fora: P2[] = [];
  for (let i = 0; i <= NC; i++) dentro.push(rot(perfilDentro(t0 + (passo * i) / NC, ROTOR.folga), g.eixo));
  // Do contato com um arco do rotor de fora, pelo fundo do vão, até o contato com o arco seguinte.
  const contato = (b: number, t: number) => { const f = -Math.atan2(Math.sin(N * t), Rc / (ROTOR.e * (N + 1)) - Math.cos(N * t)); return (((t + f + Math.PI + g.eixo - b) % TAU) + TAU) % TAU; };
  const noArco = (b: number, a: number): P2 => [CENTRO_FORA[0] + Rc * Math.cos(b) + rho * Math.cos(b + a), CENTRO_FORA[1] + Rc * Math.sin(b) + rho * Math.sin(b + a)];
  const a0 = contato(b0, t0), a1 = contato(b0 + passo, t0 + passo);
  for (let i = 0; i <= NF; i++) fora.push(noArco(b0, a0 + ((BETA - a0) * i) / NF));
  const raiz = (q: P2) => direcao(CENTRO_FORA, q), r0 = raiz(fora[NF]), dr = (((raiz(noArco(b0 + passo, TAU - BETA)) - r0) % TAU) + TAU) % TAU;
  for (let i = 1; i < NR; i++) fora.push([CENTRO_FORA[0] + RAIZ * Math.cos(r0 + (dr * i) / NR), CENTRO_FORA[1] + RAIZ * Math.sin(r0 + (dr * i) / NR)]);
  for (let i = 0; i <= NF; i++) fora.push(noArco(b0 + passo, TAU - BETA + ((a1 - (TAU - BETA)) * i) / NF));
  const v = [...fora, ...dentro.slice().reverse()]; let A = 0, cx = 0, cy = 0;
  v.forEach(([x, y], i) => { const [u, w] = v[(i + 1) % v.length], c = x * w - u * y; A += c / 2; cx += ((x + u) * c) / 6; cy += ((y + w) * c) / 6; });
  return { dentro, fora, area: Math.abs(A), centro: Math.abs(A) > 1e-6 ? [cx / A, cy / A] : fora[NF] };
}
/** Os cinco vãos entre os dois rotores: contorno, área (mm²) e se estão crescendo (puxam óleo) ou encolhendo (empurram). */
export function vaos(voltas: number): Vao[] {
  const g = giroOleo(voltas), d = giroOleo(voltas + 1e-4);
  return Array.from({ length: ROTOR.N + 1 }, (_, k) => { const a = contorno(g, k); return { ...a, oleo: contorno(d, k).area >= a.area ? 'puxado' : 'empurrado' }; });
}

// ---------- Pressão e válvula de alívio ----------
export const ENTRADA_OLEO: EntradaOleo = entradaOleo();
/** Pressão em que a válvula começa a abrir no desenho (Pa). Suposta: o manual não publica. */
export const P_ABRE = 5e5;
/** Parte do curso em que a frente do pistão chega à borda do furo de retorno. */
export const DESCOBRE = (VALVULA.frente - 3.75) / VALVULA.curso;
export interface EstadoOleo { rpm: number; T: number; modelo: number; p: number; abertura: number; recuo: number }
/** `modelo` é a pressão da E018, que não conhece a válvula; `p` é a mostrada: acima de P_ABRE a válvula abre e a segura (suposto). */
export function estadoOleo(rpm: number, T: number): EstadoOleo {
  const modelo = pressao(ENTRADA_OLEO, T, (rpm * Math.PI) / 30), abertura = Math.min(1, Math.max(0, (modelo - P_ABRE) / (2 * P_ABRE)));
  // O pistão começa a recuar um pouco antes; em P_ABRE a borda dele chega ao furo de retorno (DESCOBRE do curso).
  const recuo = modelo <= P_ABRE ? DESCOBRE * Math.max(0, (modelo / P_ABRE - 0.8) / 0.2) : DESCOBRE + (1 - DESCOBRE) * abertura;
  return { rpm, T, modelo, recuo, p: modelo <= P_ABRE ? modelo : P_ABRE * (1 + 0.1 * abertura), abertura };
}
export const GIRO_MIN = 1000, GIRO_MAX = 9500;

// ---------- Mola da válvula ----------
export const FIO_OLEO = 0.55;
const VOLTAS = 11, FIO = FIO_OLEO, RM = 3.55, NV = 30, NS = 10;
export const MOLA_OLEO_VERT = (VOLTAS * NV + 1) * NS;
export function posMolaOleo(abertura: number, out = new Float32Array(MOLA_OLEO_VERT * 3)): Float32Array {
  const x0 = VALVULA.arruela + FIO + 0.05, x1 = VALVULA.fundo - VALVULA.curso * abertura - FIO - 0.05, n = VOLTAS * NV;
  for (let i = 0, k = 0; i <= n; i++) {
    const a = (TAU * i) / NV, t = i / n, x = x0 + (x1 - x0) * t;
    for (let j = 0; j < NS; j++, k += 3) { const b = (TAU * j) / NS, R = RM + FIO * Math.cos(b); out[k] = x + FIO * Math.sin(b); out[k + 1] = VALVULA.y + R * Math.cos(a); out[k + 2] = VALVULA.z + R * Math.sin(a); }
  }
  return out;
}
export const INDICE_MOLA_OLEO: number[] = (() => {
  const f: number[] = [], n = VOLTAS * NV;
  for (let i = 0; i < n; i++) for (let j = 0; j < NS; j++) { const k = (j + 1) % NS, a = i * NS + j, b = i * NS + k, c = a + NS, d = b + NS; f.push(a, c, d, a, d, b); }
  for (let j = 1; j < NS - 1; j++) { f.push(0, j, j + 1); const u = n * NS; f.push(u, u + j + 1, u + j); }
  return f;
})();

// ---------- Onde cada peça está ----------
export interface Pose { a: number; o: P3 }
/** Giro em volta de Z e posição da origem (mm) de cada peça. */
export function poseOleo(nome: string, g: Giro, abertura: number, ex: number): Pose {
  const { anda, ex: d } = PARTES_OLEO[nome], em = (c: P2): P3 => [c[0] + d[0] * ex, c[1] + d[1] * ex, d[2] * ex];
  switch (anda) {
    case 'eixo': return { a: g.eixo, o: em([0, 0]) };
    case 'rotor_fora': return { a: g.fora, o: em(CENTRO_FORA) };
    case 'motor': return { a: g.motor, o: em(EIXO_MOTOR) };
    case 'embreagem': return { a: g.embreagem, o: em(EIXO_EMBREAGEM) };
    case 'pistao': return { a: 0, o: em([-VALVULA.curso * abertura, 0]) };
    default: return { a: 0, o: em([0, 0]) };
  }
}

/** Eixo da tela (mm, no referencial dos GLB): à frente e abaixo do tambor seletor do câmbio, no fundo do motor (P106). É LUGAR_TELA em ref/blender/oleo_ug2.py. */
export const TELA: P2 = [44, -22];
const naTela = (l: P3[]): P3[] => l.map(([x, y, z]) => [x + TELA[0], y + TELA[1], z]);
/** Caminho do óleo pelos canais (mm). */
export const CAMINHOS: Record<'entra' | 'tela' | 'puxa' | 'empurra' | 'filtro' | 'filtro2' | 'sai', { cor: CorOleo; p: P3[] }> = {
  entra: { cor: 'puxado', p: naTela([[-35, 0, -156.5], [-17, 0, -156.5], [-4, 0, -155], [0, 0, -141], [0, 0, -119]]) },
  tela: { cor: 'puxado', p: naTela([[0, 0, -119], [0, 0, -103], [-7, 0, -95], [-16.1, 0, -89], [-16.1, 0, -63], [-15, 0, -48], [-1, 0, -43]]) },
  puxa: { cor: 'puxado', p: [[44, -22, -41], [43, -22, -34], [37, -20, -28], [27, -15.5, -25], [15, -10.5, -23.5], [3, -6.5, -21.5], [-5, -5, -18], [-10.5, -4.5, -12.5], [-10.3, 0, -3]] },
  empurra: { cor: 'empurrado', p: [[10, 0, -5], [16, -3, -12.6], [35, -5, -13], [50, -5, -13.3], [59, -7, -16.4], [66, -1.4, -15.4], [67.4, 0, -8]] },
  filtro: { cor: 'empurrado', p: [[67.4, 0, -8], [67.3, 0, 10], [67.3, 0, 30], [72, 0, 40], [80, 0, 41]] },
  filtro2: { cor: 'empurrado', p: [[67.4, 0, -8], [90, 0, -4], [112.6, 0, -2], [112.7, 0, 14], [108, 0, 24], [100, 0, 25]] },
  sai: { cor: 'limpo', p: [[90, 0, 44], [90, 0, 25], [90, 0, 6], [90, 0, -12], [90.6, 2, -18.5], [94, 14, -22.5], [102, 40, -22.5], [108, 62, -22.5]] },
};

/** Rasgos da face do motor (mm), vistos do lado direito: por onde o óleo entra nos vãos e por onde sai. */
export const RASGOS: { puxado: P2[]; empurrado: P2[] } = { puxado: [[0.3, 27.4], [-4.5, 20.5], [-9.2, 12.5], [-10.3, 4], [-8.3, -4.5]], empurrado: [[10.4, 27.4], [13, 20], [11, 11], [10, 2], [6.5, -6]] };

const br = (v: number, casas = 1) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
const mm = (id: string) => `${br(fato(id).valor * 1000, 1)} mm`;
export interface CotaOleo { o: string; valor: string; origem: 'manual' | 'pela foto' | 'suposto'; fonte: string }
export const COTAS_OLEO: CotaOleo[] = [
  { o: 'Pressão do óleo a 50 °C, de 1.300 a 1.500 voltas por minuto', valor: '0,6 a 1 bar', origem: 'manual', fonte: 'manual de serviço, p. 7-13; a página usa 0,8 bar e faz a conta para os outros casos (E018)' },
  { o: 'Filtro de papel', valor: '41 × 69 mm', origem: 'manual', fonte: 'desenho cotado do HF155, de anúncio que o dá para a Dominar 200' },
  { o: 'O óleo atravessa o papel de fora para dentro', valor: 'setas c e d', origem: 'manual', fonte: 'manual de serviço, p. 7-4, foto do filtro' },
  { o: 'Dentes da engrenagem do motor e da embreagem', valor: `${DENTES.motor} e ${DENTES.embreagem}`, origem: 'manual', fonte: 'relação primária do manual' },
  { o: 'Lado da bomba em relação à embreagem', valor: '70° abaixo, para a frente, com erro de 6°', origem: 'pela foto', fonte: 'manual de serviço da versão a carburador, p. 6-10: eixo de entrada, virabrequim e bomba na mesma foto' },
  { o: 'Dentes da engrenagem da bomba', valor: `${DENTES.bomba}, com erro de 1`, origem: 'pela foto', fonte: 'contados no contorno da foto da p. 7-12; os 8 furos também' },
  { o: 'Rotores', valor: '4 pontas e 5 vãos', origem: 'pela foto', fonte: 'fotos das p. 7-11 e 7-12; a curva é calculada para os dois nunca se atravessarem' },
  { o: 'Corpo da bomba, três orelhas, tubo da válvula e rasgos do motor', valor: 'proporções', origem: 'pela foto', fonte: 'fotos das p. 7-10 a 7-12, sem escala' },
  { o: 'Diâmetro do rotor de fora', valor: mm('oleo.bomba_rotor_diametro'), origem: 'suposto', fonte: 'dá a escala da bomba inteira; faixa de 25 a 40 mm' },
  { o: 'Pressão em que a válvula de alívio abre', valor: `${br(P_ABRE / 1e5, 0)} bar`, origem: 'suposto', fonte: 'o manual não publica; número escolhido só para o desenho' },
  { o: 'Mola, curso do pistão e furos por dentro da válvula', valor: 'aproximados', origem: 'suposto', fonte: 'as fotos mostram o pistão, a mola, a arruela e os dois furos na face, mas não o interior montado' },
  { o: 'Tela', valor: `${mm('oleo.tela_diametro')} × ${mm('oleo.tela_comprimento')}`, origem: 'suposto', fonte: 'forma da prancha 12; o tamanho não é publicado' },
  { o: 'Sentido do óleo na malha da tela', valor: 'de dentro para fora', origem: 'suposto', fonte: 'deduzido da gola aberta do lado da tampa e da ponta fechada do outro lado' },
  { o: 'Lugar da tela e do filtro, alojamentos e canais', valor: 'aproximados', origem: 'suposto', fonte: 'arranjo das p. 7-4 e 7-5. A tela fica no fundo do motor, à frente e abaixo do tambor do câmbio: foto de lado do motor no manual de serviço da FI ABS (p. 89) e prancha 11 da UG2; o ponto exato é suposto (±25 mm). O corte desce um degrau para passar por ela' },
];
