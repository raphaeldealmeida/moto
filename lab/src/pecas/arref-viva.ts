// P42: o arrefecimento que se mexe. Quem é cada peça dos GLB (ref/blender/arref_ug2.py), como ela anda e por onde o líquido passa.
// Puro (sem Three.js). A abertura do termostato e a temperatura no tempo são as do modelo da E017; nada aqui mexe em fato.
import { fato } from '../fatos';
import { abertura, simular, type EntradaArrefecimento } from '../modelos/arrefecimento';
import { entradaArrefecimento } from '../parametros';
import { DA_BOMBA, refArref } from './arrefecimento';

export type P3 = [number, number, number];
export type Arquivo = 'radiador' | 'termostato' | 'bomba' | 'mangueiras';
/** Como a peça anda: parada; com a válvula do termostato; mola; com o rotor da bomba; com as pás da ventoinha. */
export type Anda = 'fixa' | 'valvula' | 'mola' | 'rotor' | 'pas';
export interface Parte { arquivo: Arquivo; anda: Anda; cor: string; ex: P3; borracha?: boolean; ficha: string }

const ACO = '#c9ced6', PRETO = '#4a4e56', BORRACHA = '#33373e', AZUL = '#4f86c6', AMARRA = '#8f86a8', VERDE = '#58b58f';
const p = (arquivo: Arquivo, anda: Anda, cor: string, ex: P3, ficha: string, borracha = false): Parte => ({ arquivo, anda, cor, ex, ficha: `arref.${ficha}`, borracha });
/** Vista explodida: o radiador vai para a frente e solta a ventoinha em camadas; o termostato sobe pelo eixo dele; a bomba abre para a direita. */
const RX: P3 = [160, 0, 246], TS = 60, soRad = (x: number, y = 0, z = 0): P3 => [RX[0] + x, RX[1] + y, RX[2] + z];   // no referencial do radiador, que pende para a frente: na moto, para a frente e um pouco para cima
const rad = (nome: string) => [nome, p('radiador', 'fixa', nome.startsWith('bico') ? ACO : '#7f8895', RX, 'radiador')] as const;
export const PARTES: Record<string, Parte> = {
  ...Object.fromEntries(['tanque_e', 'tanque_d', 'chapa_e', 'chapa_d', 'travessa_cima', 'travessa_baixo', 'cinta_e', 'bico_entrada', 'bico_saida'].map(rad)),
  tubos: p('radiador', 'fixa', '#d5dae1', RX, 'radiador'), aletas: p('radiador', 'fixa', '#59606b', RX, 'radiador'),
  tampa_pressao: p('radiador', 'fixa', '#d9b43c', soRad(0, -12, 60), 'tampa'),
  moldura: p('radiador', 'fixa', '#565c66', soRad(-115), 'ventoinha'), pas: p('radiador', 'pas', '#5f8fd0', soRad(-62), 'ventoinha'), motor_ventoinha: p('radiador', 'fixa', VERDE, soRad(-185), 'ventoinha'),
  reservatorio: p('radiador', 'fixa', '#a9c9a0', [40, -210, 40], 'reservatorio'), tampa_reservatorio: p('radiador', 'fixa', PRETO, [40, -210, 80], 'reservatorio'), mangueira_ladrao: p('radiador', 'fixa', BORRACHA, [40, -210, 40], 'mangueira_reservatorio', true),
  mangueira_respiro: p('radiador', 'fixa', BORRACHA, [40, -210, 65], 'reservatorio', true), ...Object.fromEntries([1, 2].map((i) => [`parafuso_reservatorio_${i}`, p('radiador', 'fixa', AMARRA, [10, -210, 40], 'reservatorio')])),
  trecho_cabecote: p('termostato', 'fixa', '#9aa3ae', [0, 0, 0], 'termostato'), bico_derivacao: p('termostato', 'fixa', ACO, [0, 0, 0], 'mangueira_derivacao'),
  corpo_termostato: p('termostato', 'fixa', '#c98d4e', [0, 0, TS], 'termostato'), vedacao_termostato: p('termostato', 'fixa', BORRACHA, [0, 0, TS], 'termostato', true),
  valvula: p('termostato', 'valvula', '#e0b04a', [0, 0, TS], 'termostato'), mola_ponta: p('termostato', 'valvula', ACO, [0, 0, TS], 'termostato'), mola: p('termostato', 'mola', '#c8202c', [0, 0, TS], 'termostato'),
  tampa_termostato: p('termostato', 'fixa', '#7f8895', [0, 0, TS + 40], 'tampa_termostato'), parafuso_tampa_e: p('termostato', 'fixa', AMARRA, [0, 0, TS + 75], 'tampa_termostato'), parafuso_tampa_d: p('termostato', 'fixa', AMARRA, [0, 0, TS + 75], 'tampa_termostato'),
  carcaca_bomba: p('bomba', 'fixa', '#9aa3ae', [-45, -30, 0], 'bomba'), eixo_bomba: p('bomba', 'rotor', ACO, [10, -30, 60], 'bomba'), rotor: p('bomba', 'rotor', '#c98d4e', [10, -30, 60], 'bomba'), pas_rotor: p('bomba', 'rotor', '#f0c070', [10, -30, 60], 'bomba'),
  porca: p('bomba', 'rotor', ACO, [10, -30, 88], 'bomba'), parafuso_dreno: p('bomba', 'fixa', AMARRA, [78, -60, 100], 'bomba'), tampa_bomba: p('bomba', 'fixa', AZUL, [78, -30, 100], 'bomba'),
  ...Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`parafuso_bomba_${i}`, p('bomba', 'fixa', AMARRA, [78, -30, 135], 'bomba')])),
  ...Object.fromEntries((['mangueira_quente', 'mangueira_fria', 'mangueira_derivacao'] as const).flatMap((m) => {
    const ex: P3 = m === 'mangueira_quente' ? [70, 0, 165] : m === 'mangueira_fria' ? [150, -40, -60] : [70, 0, -45], f = m === 'mangueira_quente' ? 'mangueira_termostato_radiador' : m === 'mangueira_fria' ? 'mangueira_radiador_t' : 'mangueira_derivacao';
    return [[m, p('mangueiras', 'fixa', PRETO, ex, f, true)], ...[1, 2].map((i) => [`abracadeira_${m}_${i}`, p('mangueiras', 'fixa', ACO, ex, f)])];
  })),
  tubo_t: p('mangueiras', 'fixa', '#b58fc9', [115, -70, -110], 'tubo_t'), parafuso_t_1: p('mangueiras', 'fixa', AMARRA, [172, -70, -110], 'tubo_t'), parafuso_t_2: p('mangueiras', 'fixa', AMARRA, [172, -70, -110], 'tubo_t'),
};
export const NOMES = Object.keys(PARTES);
/** Líquido parado dentro do radiador (sólidos do GLB). */
export const AGUAS = ['agua_tubos', 'agua_tanque_e', 'agua_tanque_d'];

// ---------- Onde cada arquivo fica na moto (colunas x, y, z e origem, mm) ----------
export interface Quadro { x: P3; y: P3; z: P3; o: P3 }
const R0 = refArref(), mil = (v: readonly number[]): P3 => [v[0] * 1000, v[1] * 1000, v[2] * 1000];
/** P116: o termostato anda com o cabeçote (205,5 mm do virabrequim ao longo do cilindro, 79,8 para a frente, e mais 15° tombado que ele); a bomba, o tubo em T e a ponta de baixo das mangueiras, com o
 *  virabrequim. Os pontos desses três foram escritos com a bomba em (830; 370), o lugar que as fotos do giro dão (P112), e `T` os leva ao lugar dela. A mesma conta está em ref/blender/arref_ug2.py. */
const VIRA = mil(R0.bomba).map((x, k) => x - [DA_BOMBA.frente * 1000, 0, DA_BOMBA.acima * 1000][k]) as P3, GT = Math.atan2(R0.e[0], R0.e[2]) + (14.98 * Math.PI) / 180;
const noCilindro = (e: number, f: number, y: number): P3 => [VIRA[0] + e * R0.e[0] + f * R0.f[0], y, VIRA[2] + e * R0.e[2] + f * R0.f[2]];
const T = (x: number, y: number, z: number, k = 1): P3 => [x + k * (VIRA[0] - 762.6), y, z + k * (VIRA[2] - 377)];
export const QUADROS: Record<Arquivo, Quadro> = {
  radiador: { x: [...R0.n] as P3, y: [0, 1, 0], z: [...R0.w] as P3, o: mil(R0.radiador) },
  termostato: { x: [Math.cos(GT), 0, -Math.sin(GT)], y: [0, 1, 0], z: [Math.sin(GT), 0, Math.cos(GT)], o: noCilindro(205.5, 79.8, mil(R0.termostato)[1]) },
  bomba: { x: [1, 0, 0], y: [0, 0, 1], z: [0, -1, 0], o: mil(R0.bomba) },
  mangueiras: { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], o: [0, 0, 0] },
};
export const naMoto = (a: Arquivo, v: P3): P3 => { const q = QUADROS[a]; return [0, 1, 2].map((k) => q.o[k] + v[0] * q.x[k] + v[1] * q.y[k] + v[2] * q.z[k]) as P3; };

// ---------- Movimento, do modelo ----------
export const ENTRADA = entradaArrefecimento(), K0 = 273.15;
export const CURSO = R0.cursoTermostato * 1000;
/** Levantamento da válvula (mm) para uma temperatura do líquido em °C: a abertura do modelo vezes o curso do manual. */
export const curso = (Tc: number) => abertura(ENTRADA, Tc + K0) * CURSO;
export const ABRE = ENTRADA.tAbre - K0, PLENO = ENTRADA.tPleno - K0;
export const LIGA = ENTRADA.tLiga - K0, DESLIGA = ENTRADA.tDesliga - K0, ALERTA = ENTRADA.tAlerta - K0;
/** A ventoinha tem memória: liga em cima, só desliga embaixo. */
export const ventoinha = (Tc: number, ligada: boolean) => (Tc >= LIGA ? true : Tc <= DESLIGA ? false : ligada);
/** Parte do líquido que vai ao radiador; o resto volta pela derivação (suposto: o prato da ponta fecha a derivação na mesma medida). */
export const parteRadiador = (Tc: number) => curso(Tc) / CURSO;
export interface EstadoArref { T: number; giro: number; giroPas: number }
/** Quanto a peça sai do lugar no referencial do arquivo dela (mm). */
export function deslocar(nome: string, T: number, ex: number): P3 {
  const { anda, ex: d } = PARTES[nome]; return [d[0] * ex, d[1] * ex, d[2] * ex - (anda === 'valvula' ? curso(T) : 0)];
}
/** Centro (no referencial do radiador) em volta do qual as pás giram; o rotor gira em volta da origem da bomba. */
export const CENTRO_PAS: P3 = [0, -28, 0];

// ---------- Mola do termostato: encolhe entre o prato da válvula e o fundo da gaiola ----------
const PASSOS = [4.7, 4.7, 4.3, 2.2, 1.9], FIO = 1.5, RAIO = 11.5, NV = 32, NS = 10, FUNDO = -23.3;
export const MOLA_VERT = (PASSOS.length * NV + 1) * NS;
export function posMola(T: number, out = new Float32Array(MOLA_VERT * 3)): Float32Array {
  const topo = -3.1 - curso(T), soma = PASSOS.reduce((a, b) => a + b, 0), livre = PASSOS.map((q) => (q * (-3.1 - FUNDO - FIO)) / soma);
  const folga = livre.map((q) => Math.max(0, q - FIO - 0.05)), tot = folga.reduce((a, b) => a + b, 0), k = curso(T) / tot, ps = livre.map((q, i) => q - folga[i] * k), ac = [0]; for (const q of ps) ac.push(ac[ac.length - 1] + q);
  const r = FIO / 2, n = ps.length * NV;
  for (let i = 0, o = 0; i <= n; i++) {
    const t = i / NV, v = Math.min(Math.floor(t), ps.length - 1), a = 2 * Math.PI * t, z = topo - r - ac[v] - (t - v) * ps[v];
    for (let j = 0; j < NS; j++, o += 3) { const b = (2 * Math.PI * j) / NS, R = RAIO + r * Math.cos(b); out[o] = R * Math.cos(a); out[o + 1] = R * Math.sin(a); out[o + 2] = z + r * Math.sin(b); }
  }
  return out;
}
export const INDICE_MOLA: number[] = (() => {
  const f: number[] = [], n = PASSOS.length * NV;
  for (let i = 0; i < n; i++) for (let j = 0; j < NS; j++) { const k = (j + 1) % NS, a = i * NS + j, b = i * NS + k, c = a + NS, d = b + NS; f.push(a, d, c, a, b, d); }
  for (let j = 1; j < NS - 1; j++) { f.push(0, j + 1, j); const u = n * NS; f.push(u, u + j, u + j + 1); }
  return f;
})();

// ---------- Por onde o líquido anda (mm, na moto) ----------
const Rd = (x: number, y: number, z: number) => naMoto('radiador', [x, y, z]), Te = (x: number, y: number, z: number) => naMoto('termostato', [x, y, z]), Bo = (x: number, y: number, z: number) => naMoto('bomba', [x, y, z]);
const g = Math.PI / 180, RA = T(911.3, -86.3, 383.2), RB = T(943, -75.7, 371.3), T_ALTO = [T(929.4, -82.3, 428.4), T(924.8, -81.2, 415.2), T(911, -86.5, 382.5)], T_BAIXO = [T(911, -86.5, 382.5), T(900.5, -87.5, 373), T(887, -89, 370), T(868.4, -89, 370)];
/** A derivação entre o bico do cabeçote, em cima, que recuou, e o tubo em T, que desceu (caminho suposto). */
const DERIVACAO: P3[] = [[929, -49, 471], [938, -52, 449], [951, -56, 424], [963, -61, 401], [968, -67, 383], T(959, -71, 374.5)];
/** Trechos com o raio do líquido (mm) e quem leva o líquido: `motor` sempre; `radiador` só com a válvula aberta; `derivacao` só com ela fechada. */
export interface Trecho { pts: P3[]; raio: number; quem: 'motor' | 'radiador' | 'derivacao' | 'sobra'; cor: 'motor' | 'radiador' | 'mistura' }
export const TRECHOS: Record<string, Trecho> = {
  quente: { quem: 'radiador', cor: 'motor', raio: 7.6, pts: [Te(0, 0, 14), Te(0, 0, 42), Te(-2, 3, 52), Te(-7, 13, 58), Te(-12, 27, 59.5), Te(-15, 50, 60), Te(-15, 95, 62), Te(-6, 128, 68), Rd(-60.5, 108, 33.1), Rd(-56, 116, 42), Rd(-46, 134, 62), Rd(-39, 145, 71), Rd(-28, 150, 74), Rd(-14, 150, 74)] },
  fria: { quem: 'radiador', cor: 'radiador', raio: 7.6, pts: [Rd(-3, -149, -80), Rd(-3, -149, -97), Rd(-4, -146.5, -104), Rd(-6, -129.5, -126), ...T_ALTO] },
  derivacao: { quem: 'derivacao', cor: 'motor', raio: 6.2, pts: [Te(0, 0, -52), Te(20, 0, -52), Te(40, 0, -52), Te(66, 0, -52), ...DERIVACAO, RB, RA] },
  /** O que passa pela tampa de pressão e vai, pela mangueira fina, ao reservatório. */
  sobra: { quem: 'sobra', cor: 'motor', raio: 2.8, pts: [Rd(0, -159.4, 102.7), Rd(-29, -159.4, 102.7), Rd(-44, -159.4, 102.7), Rd(-55, -166, 102), Rd(-59, -184, 98), Rd(-59, -200, 88), Rd(-59, -206, 70), Rd(-59, -206, -78), Rd(-62, -206, -92), Rd(-75, -205, -104), Rd(-88, -204, -103), Rd(-92, -204, -96), Rd(-92, -204, -68)] },
  volta: { quem: 'motor', cor: 'mistura', raio: 7.6, pts: [...T_BAIXO, Bo(20, 0, 36)] },
  /** Do canal da bomba, por dentro do motor (forma suposta): uma volta na camisa do cilindro, o cabeçote e a câmara do termostato. */
  motor: { quem: 'motor', cor: 'motor', raio: 6.5, pts: [Bo(20, 40, -5), Bo(19, 57, -4), noCilindro(52.2, 50.6, -56), ...[0, 1, 2, 3, 4, 5, 6].map((i): P3 => { const a = (-100 + 60 * i) * g, s = 98 + 6 * i, c = 50 * Math.cos(a), y = 50 * Math.sin(a); return noCilindro(s, c, y); }), Te(-46, -14, -20), Te(-30, 0, -18), Te(-15, 0, -18)] },
};
/** No rotor: do centro para a borda, no sentido em que ele gira, e pela borda até o canal que sobe. Um caminho para cada saída. */
export const ESPIRAIS: P3[][] = [165, 245, 325].map((fim, k) => {
  const v: P3[] = [[14, 0, 36], [4, 0, 34], [1, 0, 22], [2 * Math.cos((fim - 95) * g), 2 * Math.sin((fim - 95) * g), 8]];
  for (let i = 0; i <= 6; i++) { const r = 8 + (14.5 * i) / 6, a = (fim - 75 + (75 * i) / 6) * g; v.push([r * Math.cos(a), r * Math.sin(a), 1.2]); }
  if (k) return v.slice(4).map((q) => Bo(...q));                       // pela borda até o canal, um caminho basta: os outros se juntam a ele
  for (let a = fim + 15; a <= 372; a += 15) { const r = 22.5 + (5.5 * (a - 130)) / 230; v.push([r * Math.cos(a * g), r * Math.sin(a * g), 1.2]); }
  v.push([24, 20, 1.2], [20.5, 38, 1.2], [19, 57, 1.2]); return v.map((q) => Bo(...q));
});
/** Dentro da câmara do termostato, no plano do corte: para cima (radiador) dos dois lados do prato, ou para baixo (derivação). */
export const NA_CAMARA: { quem: 'radiador' | 'derivacao'; pts: P3[] }[] = [
  { quem: 'radiador', pts: [Te(-32, 0, -18), Te(-20, 0, -18), Te(-15.4, 0, -12), Te(-15, 0, -5.2), Te(-10.5, 0, -2), Te(-9.5, 0, 6), Te(-4.5, 0, 20), Te(-2.5, 0, 34), Te(-2, 0, 50)] },
  { quem: 'radiador', pts: [Te(12, 0, -27), Te(15.2, 0, -18), Te(15.4, 0, -11), Te(15, 0, -5.2), Te(10.5, 0, -2), Te(9.5, 0, 6), Te(4.5, 0, 20), Te(2.5, 0, 34), Te(2, 0, 50)] },
  { quem: 'derivacao', pts: [Te(-32, 0, -18), Te(-20, 0, -18), Te(-15.5, 0, -27), Te(-15.2, 0, -36), Te(-12.6, 0, -40.8), Te(-5, 0, -42.6), Te(-1, 0, -50), Te(8, 0, -52), Te(26, 0, -52), Te(46, 0, -52)] },
];

// ---------- Marcha lenta no tempo (E017) ----------
/** Dia muito quente: cenário escolhido para a ventoinha entrar. Só muda a temperatura do ar; o resto é o da E017. */
export const AR_QUENTE = 42;
const comAr = (Tc: number): EntradaArrefecimento => ({ ...ENTRADA, tAr: Tc + K0 });
export const DIAS = { ameno: simular(ENTRADA, 3600, 1, 5), quente: simular(comAr(AR_QUENTE), 3600, 1, 5) };
export const AR_AMENO = ENTRADA.tAr - K0;

const br = (v: number, casas = 1) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas }), mm = (id: string) => `${br(fato(id).valor * 1000)} mm`;
export interface Cota { o: string; valor: string; origem: 'manual' | 'pela foto' | 'suposto'; fonte: string }
export const COTAS_ARREF: Cota[] = [
  { o: 'Termostato: começa a abrir', valor: '86 a 90 °C', origem: 'manual', fonte: `manual de serviço, p. 4-16; aqui, ${br(ABRE)} °C` },
  { o: 'Termostato: todo aberto', valor: '94 a 98 °C', origem: 'manual', fonte: `manual de serviço, p. 4-5; aqui, ${br(PLENO)} °C. Entre os dois, a válvula abre em linha reta, o que é suposto` },
  { o: 'Termostato: quanto a válvula anda', valor: `${br(CURSO)} mm`, origem: 'manual', fonte: 'curso mínimo com a válvula toda aberta' },
  { o: 'Ventoinha liga e desliga', valor: `${br(LIGA)} °C e ${br(DESLIGA)} °C`, origem: 'manual', fonte: 'nota de treinamento da Pulsar 200 NS, p. 66' },
  { o: 'Tampa de pressão', valor: '137 kPa (1,4 bar)', origem: 'manual', fonte: 'manual de serviço, cap. 4, e a gravação na própria tampa' },
  { o: 'Volta do reservatório ao radiador', valor: 'quando o motor esfria', origem: 'manual', fonte: 'nota de treinamento da Pulsar 200 NS: a tampa tem uma válvula de vácuo, além da de pressão' },
  { o: 'Caminho do líquido', valor: 'entra no alto da esquerda, sai embaixo na direita', origem: 'manual', fonte: 'nota de treinamento, p. 67, e fluxograma do manual de serviço, p. 4-4' },
  { o: "Lugar da bomba e do tubo em T", valor: '830 mm à frente do eixo de trás, 53 mm à direita do meio', origem: 'pela foto', fonte: 'os cinco parafusos da tampa e o tubo, em quatro fotos do giro da UG2, com as câmeras calibradas; ±3 mm de lado e ±6 mm na largura' },
  { o: 'Rotor da bomba', valor: '6 pás', origem: 'pela foto', fonte: 'contadas na foto do manual de serviço, p. 4-10; o lado para onde o caracol abre, na mesma foto, dá o sentido do giro' },
  { o: 'Núcleo do radiador', valor: '21 fileiras de aletas', origem: 'pela foto', fonte: 'contadas na foto do JL601200; a proporção entre largura e altura (1,31) é a dessa foto' },
  { o: 'Ventoinha', valor: '5 pás', origem: 'pela foto', fonte: 'quatro aparecem no desenho JP601235; a distância entre elas dá cinco' },
  { o: 'Mangueiras: por fora', valor: '24 mm e 20 mm', origem: 'pela foto', fonte: 'pelas abraçadeiras de 23 e 19 mm da prancha 14 da UG2' },
  { o: 'Radiador: largura', valor: mm('arrefecimento.radiador_largura'), origem: 'suposto', fonte: 'nenhum manual dá a medida; daqui sai a escala das outras peças do radiador' },
  { o: 'O segundo prato do termostato fecha a derivação', valor: 'na mesma medida em que o outro abre', origem: 'suposto', fonte: 'a foto do manual mostra o prato na ponta; o manual não diz o que ele faz. É o arranjo comum deste tipo' },
  { o: 'Termostato: lugar na frente do cabeçote', valor: 'à direita, ao lado da saída do escape', origem: 'pela foto', fonte: 'manual de serviço da carburada, p. 4-15 e 7-4, e pranchas 2 e 20 da UG2; a distância do meio da moto (44 mm) é suposta, pela distância entre o termostato e o escape na foto (43 a 58 mm)' },
  { o: 'Canais dentro do motor e câmara do termostato', valor: 'aproximados', origem: 'suposto', fonte: 'o manual mostra só o sentido: bomba, cilindro, cabeçote, termostato' },
  { o: 'Rotor de 42 mm, medidas da bomba e do termostato', valor: 'aproximadas', origem: 'suposto', fonte: 'proporções das fotos, sem escala' },
  { o: 'Percurso das mangueiras e reservatório', valor: 'aproximados', origem: 'suposto', fonte: 'pontas no lugar certo; o caminho entre elas segue as pranchas a olho' },
  { o: 'Velocidade do líquido e da ventoinha na tela', valor: 'ilustrativa', origem: 'suposto', fonte: 'a vazão da bomba e o giro da ventoinha não são publicados' },
  { o: 'Ar no dia muito quente', valor: `${AR_QUENTE} °C`, origem: 'suposto', fonte: `cenário escolhido; a E017 usa ${br(AR_AMENO)} °C` },
];
