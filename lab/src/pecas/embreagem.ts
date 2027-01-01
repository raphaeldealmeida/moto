// Embreagem da NS200 UG2 (a da moto do dono) em 3D, com cada peça separada e movida pela manete (P36).
// Arranjo tirado das fotos do manual de serviço (cap. 6, p. 6-9 a 6-13, versão carburada) e da prancha 17 do catálogo UG2:
//   o platô fica do lado do MOTOR e tem 3 torres que passam pelas 3 janelas do cubo (leitura às cegas da prancha 17, dois agentes); as molas se apoiam no cubo e empurram a placa
//   levantadora para FORA; a placa puxa o platô pelas colunas e esmaga os discos contra a aba do cubo.
//   A manete empurra a placa para dentro: o platô se afasta e os discos soltam.
// O cubo da foto da UG2 mostra o lado dos dentes, com os três braços lisos (P114, cinco leitores às cegas): é a construção do cubo da Pulsar N250, em que os braços avançam para o motor e
//   levam os copos das molas. Por isso a coroa de dentes, os discos e as duas abas ficam 8 mm para fora do fundo dos copos.
// Coordenada s: distância ao plano da engrenagem primária, para fora do motor (y = yPrimaria − lc·s). Metros.
import { valor, type Subst } from '../parametros';
import { comY, type Forma, type Geometria, type V3 } from './freio-d';
import type { RefTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];
type P2 = [number, number];

/** De onde vem cada medida, para a página. "suposta" = sem fonte: só posiciona ou dá forma, não entra em conta. */
export const COTAS_EMBREAGEM: { o: string; valor: string; origem: 'manual' | 'anúncio' | 'foto' | 'suposta'; fonte: string }[] = [
  { o: 'Dentes da primária', valor: '22 e 72', origem: 'manual', fonte: 'manual de serviço' },
  { o: 'Discos', valor: '6 de atrito (3,0 mm) e 5 de aço (1,6 mm)', origem: 'manual', fonte: 'Training Notes (espessuras) e prancha 17 da UG2 (5 de aço); 6 de atrito é o que fecha a altura publicada do pacote, 25,4 a 26,4 mm' },
  { o: 'Molas e parafusos', valor: '3 de cada', origem: 'manual', fonte: 'prancha 17 da UG2, itens 10 e 11 (a versão anterior tem 4)' },
  { o: 'Raio externo dos discos', valor: '55 mm', origem: 'anúncio', fonte: 'disco paralelo Newfren da KTM 200 Duke (110 mm de diâmetro); as fotos do manual, p. 6-13, dão o mesmo' },
  { o: 'Raio interno da faixa de atrito', valor: '45,5 mm', origem: 'anúncio', fonte: 'mesmo anúncio (91 mm de diâmetro); a foto da prancha 17 da UG2 dá 45,4' },
  { o: 'Sexto disco de fricção, o de fora', valor: '54,75 mm de raio por fora e 50 por dentro', origem: 'anúncio', fonte: 'mesmo anúncio (109,5 × 100 mm). Ele diz 3,7 mm de espessura; o desenho usa os 3,0 do manual, que fecham a altura do pacote' },
  { o: 'Anéis dentro do sexto disco', valor: '45,3 a 49,5 mm de raio', origem: 'foto', fonte: 'largura de 4,2 mm (±1) pela foto da prancha 17 da UG2, comparada com anéis sintéticos borrados do mesmo jeito; por fora, o que cabe no furo de 50 mm (suposto)' },
  { o: 'Dentes dos discos de aço e do cubo', valor: '30', origem: 'foto', fonte: 'prancha 17 da UG2: a contagem dá 30 em cada um dos cinco discos de aço; no cubo a foto não deixa contar' },
  { o: 'Dentes dos discos de aço: raio da raiz e da ponta', valor: '43,7 e 40,9 mm', origem: 'foto', fonte: 'mesma foto, comparada com discos sintéticos borrados do mesmo jeito (±0,6 mm), em duas medições. O disco da KTM 200 Duke teria 45,25 e 42,75, que não batem com a foto da UG2' },
  { o: 'Raio externo dos dentes do cubo', valor: '43,4 mm', origem: 'suposta', fonte: 'o que entra nos dentes dos discos de aço com 0,3 mm de folga' },
  { o: 'Abas dos discos de fricção', valor: '8, com um terço do passo', origem: 'foto', fonte: 'prancha 17 da UG2, três discos' },
  { o: 'Pastilhas dos discos de fricção', valor: 'umas 48', origem: 'foto', fonte: 'prancha 17 da UG2: leitura fraca, em dois discos; a foto do kit da versão anterior também mostra umas 48' },
  { o: 'Grossura da mola', valor: '18,6 mm', origem: 'foto', fonte: 'prancha 17 da UG2, item 10, com a escala do cubo (±2 mm); arame e voltas são supostos' },
  { o: 'Parafusos da placa', valor: 'M6 × 22 mm', origem: 'manual', fonte: 'prancha 17 da UG2, item 11' },
  { o: 'Janelas do cubo e furos', valor: 'forma aproximada', origem: 'foto', fonte: 'fotos do manual e da prancha 17' },
  { o: 'Janelas e braços do cubo', valor: '3 janelas de 50°, de 0,36 a 0,68 do raio', origem: 'foto', fonte: 'prancha 17 da UG2, item 9, lido por dois agentes sem contexto (±8°, ±5 % do raio)' },
  { o: 'Face do platô do lado do motor', valor: 'furo de 0,36 e centro saliente até 0,83 do raio; 3 pares de cavidades', origem: 'foto', fonte: 'prancha 17 da UG2, item 5: a sombra mostra a peça de pé sobre as torres, com a face do motor para cima (±5 % do raio, ±8°). O relevo, de 9,5 mm, e a profundidade dos bolsos são supostos; o lugar deles, atrás das torres, vem do platô da Pulsar N250, que não é desta moto' },
  { o: 'Parede dos copos, do lado da aba', valor: 'até 14 mm acima da tela', origem: 'suposta', fonte: 'a foto 4 do YJP88009 mostra a parede, que sobe para fora e se junta à coroa de dentes; a altura não sai dela (P134)' },
  { o: 'Molas em copos fundos, nos braços do cubo', valor: 'braços lisos do lado do motor', origem: 'foto', fonte: 'prancha 17 da UG2, item 9: quatro de cinco leitores sem contexto veem o lado dos dentes, com os braços lisos, como no cubo da Pulsar N250. As fotos do YJP88009 (P130) confirmam os braços e mostram os copos por trás. Não é cota: elas não dão a profundidade' },
  { o: 'Quanto os braços do cubo avançam para o motor, além dos dentes', valor: '8 mm', origem: 'suposta', fonte: 'sem medida; com isso a aba do platô fica a 32 mm da ponta das torres, dentro dos 25 a 45 que a sombra da foto pede' },
  { o: 'Rampas entre as torres do platô e os braços do cubo', valor: 'o sentido, sem número', origem: 'suposta', fonte: 'no cubo, o sentido vem das fotos do YJP88009, o desta moto: os dois lados de cada braço inclinam para o mesmo lado. No platô, só o princípio, pela Dominar 400, que não é desta moto. O ângulo é suposto: não há ângulo, força nem torque de escape publicado. O manual do proprietário diz só que ela é Assist & Slipper' },
  { o: 'Parafusos nas torres, altura e largura das torres', valor: '—', origem: 'suposta', fonte: 'dedução: as torres só cabem nas janelas. Na foto do platô só aparece a ponta de uma, atrás da aba' },
  { o: 'Mola: comprimento livre', valor: '44,6 mm', origem: 'manual', fonte: 'Training Notes, item 17; pode ser a mola da versão de 4 molas' },
  { o: 'Mola: quanto fica comprimida', valor: '8 mm', origem: 'suposta', fonte: 'fato da E013, sem fonte' },
  { o: 'Quanto o platô se afasta', valor: '1,5 mm (1 a 2)', origem: 'suposta', fonte: 'ordem de grandeza; o desenho amplia' },
  { o: 'Em que ponto da manete começa a soltar', valor: '10 % e 55 % do curso', origem: 'suposta', fonte: 'só a folga de 2 a 3 mm na manete é do manual' },
  { o: 'Posição ao longo do eixo, espessura do platô, do cubo e da cesta', valor: '—', origem: 'suposta', fonte: 'arranjo do desenho' },
];

// ---------- A manete ----------
/** Fração do curso da manete em que as molas começam a ser vencidas e em que os discos ficam livres (supostas). */
export const MANETE_FOLGA = 0.1, MANETE_LIVRE = 0.55;
/** Quanto do aperto das molas ainda chega aos discos (1 = manete solta, 0 = discos livres). */
export const aperto = (manete: number) => Math.min(1, Math.max(0, 1 - (manete - MANETE_FOLGA) / (MANETE_LIVRE - MANETE_FOLGA)));
/** Afastamento real do platô (m): só começa depois que os discos ficam livres. */
export const afastamento = (manete: number, curso: number) => Math.max(0, (manete - MANETE_LIVRE) / (1 - MANETE_LIVRE)) * curso;
/** Quantas vezes o desenho amplia o afastamento, para dar para ver a folga entre os discos. */
export const AMPLIA = 6;

/** Um passo da rotação do cubo (rad/s): patinando, acelera com o torque que os discos passam; aberta, o freio o segura. */
export function passoCubo(w: number, wCesta: number, e: { capacidade: number; pedido: number; inercia: number; aberta: boolean; freio: number; neutro: boolean }, dt: number): number {
  if (e.aberta) return Math.max(0, w - e.freio * dt);                        // moto parada no freio
  if (e.neutro) return Math.min(wCesta, w + (wCesta / 0.2) * dt);           // sem a moto para empurrar, acompanha logo
  const passa = Math.min(e.capacidade, e.pedido);                          // o motor não dá mais do que o torque dele
  const novo = w + (passa / e.inercia) * dt;
  return novo >= wCesta ? wCesta : novo;
}

// ---------- Medidas do desenho (m) ----------
const R_COL = 0.028, N_COL = 3, S_TORRE = 0.0566, S_FURO = 0.0435, S_ALTO = 0.046;
export const M = {
  // Publicados (anúncio Newfren, P37 e P53): fricção 110 × 91 mm, o último 109,5 × 100, e aço de 110. `prato` é a borda do platô e do cubo, pela foto.
  ferodo: [0.0455, 0.0550], alma: [0.0455, 0.0550], aba: 0.0604, estreito: [0.0500, 0.05475], anel: [0.0453, 0.0495], prato: 0.0553,
  aco: [0.0437, 0.0550], acoDente: 0.0409, cuboDente: 0.0434, cuboVale: 0.0407, cuboFuro: 0.0389, centro: 0.0460, platoFuro: 0.0201,
  cestaInt: 0.0572, cestaExt: 0.0606,
  sFundo: [0.006, 0.008], sCentro: 0.0192, sCorpo: 0.0235, sPlato: [0.0287, 0.0315], sBolso: 0.028, sAlma: 0.024, sAlmaFim: 0.027, sTela: [0.032, 0.035], espAba: 0.004, sDedo: 0.059,
  bracos: 0.0386, caneca: 0.0393, torre: [0.0206, 0.0366], placa: 0.0384,
} as const;
/** Até onde sobe a parede de cada copo de mola, do lado da aba (m). Suposta: a foto 4 do YJP88009 mostra a parede, não a altura (P134). */
export const S_PAREDE_COPO = 0.049;
export const N_DENTES_CUBO = 30, N_PASTILHAS = 48, N_ABAS = 8;

const pol = (r: number, a: number): P2 => [r * Math.cos(a), r * Math.sin(a)];
const circ = (r: number, n = 96, cx = 0, cz = 0): P2[] => Array.from({ length: n }, (_, i) => { const p = pol(r, (i * 2 * Math.PI) / n); return [p[0] + cx, p[1] + cz]; });
/** Contorno com n dentes: raio `alto` numa fração `frac` do passo (centrada em i·passo + fase) e `baixo` no resto. */
function dentado(baixo: number, alto: number, n: number, frac: number, fase = 0, seg = 3): P2[] {
  const passo = (2 * Math.PI) / n, pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const c = i * passo + fase, h = (frac * passo) / 2;
    for (let k = 0; k <= seg; k++) pts.push(pol(alto, c - h + (2 * h * k) / seg));
    for (let k = 0; k <= seg; k++) pts.push(pol(baixo, c + h + ((passo - 2 * h) * k) / seg));
  }
  return pts;
}
/** Setor de coroa circular (janela do cubo, dedo da cesta). */
function setor(r0: number, r1: number, a0: number, a1: number, n = 14): P2[] {
  const f = (r: number, de: number, ate: number) => Array.from({ length: n + 1 }, (_, k) => pol(r, de + ((ate - de) * k) / n));
  return [...f(r1, a0, a1), ...f(r0, a1, a0)];
}
/** Setor de coroa com os quatro cantos arredondados (raio `canto`), em volta do ângulo `meio`. */
function setorRedondo(r0: number, r1: number, meio: number, meia: number, canto: number, n = 14, nc = 6): P2[] {
  const pts: P2[] = [];
  for (const [r, s] of [[r1, 1], [r0, -1]] as const) {
    const cc = r - s * canto, da = meia - canto / cc, base = s > 0 ? 0 : Math.PI;    // centro do canto e ângulo livre do arco
    const quina = (a: number, de: number, ate: number) => { const c = pol(cc, a); for (let i = 0; i <= nc; i++) { const p = pol(canto, a + base + de + ((ate - de) * i) / nc); pts.push([c[0] + p[0], c[1] + p[1]]); } };
    quina(meio - s * da, -Math.PI / 2, 0);
    for (let i = 1; i < n; i++) pts.push(pol(r, meio - s * da + (2 * s * da * i) / n));
    quina(meio + s * da, 0, Math.PI / 2);
  }
  return pts;
}
/** A parede do copo `k` na altura `s`: começa rente ao ressalto do meio e sobe para fora, até a coroa de dentes. Contorno em volta do meio furo do copo. */
function paredeDoCopo(ang: number, s: number): { contorno: P2[]; furo: boolean } {
  const c0 = 0.028, rf = 0.0099, u0 = 0.0155 + ((s - 0.035) / (S_PAREDE_COPO - 0.035)) * 0.0232, A = 24.6 * (Math.PI / 180), roda = ([u, v]: P2): P2 => [u * Math.cos(ang) - v * Math.sin(ang), u * Math.sin(ang) + v * Math.cos(ang)];
  const volta: P2[] = [...Array.from({ length: 25 }, (_, i): P2 => pol(0.03888, -A + (2 * A * i) / 24)), ...Array.from({ length: 41 }, (_, i): P2 => { const q = pol(0.0126, (Math.PI * (20 + i)) / 40); return [c0 + q[0], q[1]]; })];
  const corta = volta.flatMap((p, i): P2[] => { const q = volta[(i + 1) % volta.length], dentro = p[0] >= u0, r: P2[] = dentro ? [p] : []; if (dentro !== q[0] >= u0) { const t = (u0 - p[0]) / (q[0] - p[0]); r.push([u0, p[1] + t * (q[1] - p[1])]); } return r; });
  if (u0 <= c0 - rf || u0 >= c0 + rf) return { contorno: corta.map(roda), furo: u0 < c0 };
  const h = Math.sqrt(rf * rf - (u0 - c0) ** 2), a = Math.atan2(h, u0 - c0), arco = Array.from({ length: 25 }, (_, i): P2 => { const q = pol(rf, a - (2 * a * i) / 24); return [c0 + q[0], q[1]]; });      // do lado de cima para o de baixo, por fora
  const i = corta.findIndex((p, n) => p[0] === u0 && corta[(n + 1) % corta.length][0] === u0);
  return { contorno: [...corta.slice(0, i + 1), ...arco, ...corta.slice(i + 1)].map(roda), furo: false };
}
/** Torres do platô (e parafusos): no meio das janelas do cubo. Molas: nos braços, entre as janelas. */
const angCol = (k: number) => Math.PI / 2 + (k * 2 * Math.PI) / N_COL;
const angMola = (k: number) => angCol(k) + Math.PI / 3;
const GR = Math.PI / 180;
/** Meia abertura da janela do cubo e meia largura da torre do platô (rad). O que sobra dos dois lados é a folga de giro entre os dois. */
export const MEIA_JANELA = 25 * GR, MEIA_TORRE = 23 * GR;
/** As rampas da embreagem assistida e deslizante (P118): os dois lados de cada torre do platô e de cada braço do cubo inclinam para o mesmo lado, como uma rosca curta. No cubo, o sentido aparece nas fotos do YJP88009 (P130);
 *  no platô, só o princípio, pela Dominar 400, que não é desta moto. `avanco` (m por radiano) e as folgas são supostos, só dão forma ao desenho e não entram em conta nenhuma.
 *  O sentido: com a moto andando para a frente o cubo gira com o alto para trás, que aqui é o ângulo crescendo (de x, a frente, para z, o alto). Adiantar o platô tem de levá-lo para fora (s crescendo), que é apertar. */
export const RAMPA = { avanco: 0.07, pe: 0.024, meio: 0.0295, topo: 0.035, desvio: -3.5 * GR, encosta: MEIA_JANELA - MEIA_TORRE - 0.3 * GR } as const;
const inclina = (s: number) => (s - RAMPA.meio) / RAMPA.avanco;
/** De que ângulo a que ângulo vai a torre `k` do platô na altura `s` (m), e o vão entre os braços do cubo. Acima da janela a torre só continua a rampa de trás, a que passa por ela quando o platô recua. */
export const torreEm = (k: number, s: number): P2 => { const c = angCol(k) + RAMPA.desvio; return [c - MEIA_TORRE + inclina(Math.min(s, S_ALTO)), c + MEIA_TORRE + inclina(Math.min(s, RAMPA.topo))]; };
export const vaoEm = (k: number, s: number): P2 => { const c = angCol(k) + RAMPA.desvio + inclina(Math.min(RAMPA.topo, Math.max(RAMPA.pe, s))); return [c - MEIA_JANELA, c + MEIA_JANELA]; };
/** Gira com o platô: ele, a placa e os parafusos. O resto do lado do câmbio gira com o cubo. */
export const COM_O_PLATO = new Set(['u17.5', 'u17.8', 'u17.11']);
/** Quanto o platô está girado contra o cubo (rad, no sentido do giro), com o afastamento desenhado `afast` (m) e encostado na rampa de um lado (1: o motor o empurra; -1: o cubo o empurra; 0: no meio da folga). */
export const giroDoPlato = (afast: number, lado: number) => -afast / RAMPA.avanco + lado * RAMPA.encosta;

/** O que as rampas fazem. `torque`: de -1 (a roda empurra com força) a 1 (o motor empurra com força), sem unidade, porque não há dado publicado de quanto é. `ap`: o aperto das molas que chega aos discos (0 a 1).
 *  `lado`: em que rampa encosta; `ajuda`: quanto ela soma ao aperto (0 a 1); `alivio`: quanto a outra tira, depois de vencer as molas (0 a 1); `afast`: o afastamento que isso dá, em fração do da manete. */
export interface Rampas { lado: number; ajuda: number; alivio: number; afast: number }
/** Onde, no controle, a rampa de reduzir vence as molas, e até onde ela afasta o platô, em fração da manete puxada. Ilustração. */
export const CEDE = 0.5, ESCAPA = 0.5;
export function rampas(torque: number, ap: number): Rampas {
  const t = Math.max(-1, Math.min(1, torque)), alivio = ap > 0 ? Math.max(0, (-t - CEDE) / (1 - CEDE)) : 0;
  return { lado: Math.max(-1, Math.min(1, t / 0.12)) * Math.min(1, ap * 5), ajuda: Math.max(0, t) * ap, alivio, afast: ESCAPA * alivio };
}

export interface RefEmbreagem { pilha: number; ef: number; ea: number; nF: number; sPack0: number; sPack1: number; sPlaca: number; molaMontada: number }
/** Faces do pacote ao longo do eixo, com a embreagem fechada. */
export function refEmbreagem(s: Subst = {}): RefEmbreagem {
  const ef = valor('embreagem.disco_friccao', s), ea = valor('embreagem.disco_aco', s), nF = Math.round(valor('embreagem.discos_friccao', s));
  const pilha = nF * ef + (nF - 1) * ea;
  const molaMontada = valor('embreagem.mola_livre', s) - valor('embreagem.compressao_mola', s);
  return { pilha, ef, ea, nF, sPack0: M.sPlato[1], sPack1: M.sPlato[1] + pilha, sPlaca: M.sAlmaFim + molaMontada, molaMontada };
}

/** Deslocamento (para fora, em m) da forma k de cada peça. `afast` = afastamento desenhado do platô; `ex` = explosão de 0 a 1. */
export function deslocar(id: string, k: number, afast: number, ex: number, nF: number): number {
  const n = 2 * nF;                                            // faces em contato: o afastamento se reparte por igual entre elas
  switch (id) {
    case 'u17.5': return -afast + ex * 0.045;
    case 'embreagem.discos': { const i = Math.floor(k / FORMAS_POR_DISCO); return (-afast * (2 * (nF - 1 - i) + 1)) / n + ex * (0.077 + 0.02 * i); }
    case 'u17.7': return (-afast * 2 * (nF - 1 - k)) / n + ex * (0.087 + 0.02 * k);
    case 'u17.16': return ex * 0.189;
    case 'u17.9': return ex * 0.223;
    case 'u17.10': return ex * 0.263;
    case 'u17.8': return -afast + ex * 0.289;
    case 'u17.11': return -afast + ex * 0.324;
    case 'p18.13': return ex * 0.371;
    case 'p18.14': return -afast + ex * 0.361;
    case 'p16.6': return -afast + ex * 0.381;
    default: return 0;
  }
}
export const FORMAS_POR_DISCO = 3;
/** Divide de `a` a `b` em fatias de uns 1 mm, para as formas que mudam ao longo do eixo. */
const fatias = (a: number, b: number): P2[] => { const n = Math.round((b - a) * 1000); return Array.from({ length: n }, (_, i) => [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n]); };
/** Onde fica cada exemplar das malhas de `emb-pecas.glb`: [x, z, s] em metros, com a embreagem fechada. O arquivo tem um de cada (X = x, Y = z, Z = s). */
export function lugaresDetalhe(s: Subst = {}): Record<string, V3[]> {
  const e = refEmbreagem(s), disco = (i: number): V3 => [0, 0, e.sPack0 + i * (e.ef + e.ea)], em = (a: (k: number) => number, h: number) => [0, 1, 2].map((k): V3 => [...pol(R_COL, a(k)), h]);
  const largos = Array.from({ length: e.nF - 1 }, (_, i) => disco(i)), ultimo = [disco(e.nF - 1)];
  return {
    alma: largos, faixa: largos, alma_estreita: ultimo, faixa_estreita: ultimo, aco: largos.map(([x, z, h]): V3 => [x, z, h + e.ef]),
    placa: [[0, 0, e.sPlaca]], parafuso: em(angCol, e.sPlaca + 0.0024), mola: em(angMola, M.sAlmaFim), assento: [[0, 0, e.sPack1 - 0.0028]], anel: [[0, 0, e.sPack1 - 0.001]],
  };
}
/** Quem gira com o motor, quem gira com o câmbio e quem não gira (o acionador). */
export const LADO: Record<string, 'motor' | 'cambio' | 'acionador'> = {
  'embreagem.cesta': 'motor', 'embreagem.discos': 'motor', 'trans.primaria_motora': 'motor',
  'u17.5': 'cambio', 'u17.7': 'cambio', 'u17.8': 'cambio', 'u17.9': 'cambio', 'u17.10': 'cambio', 'u17.11': 'cambio', 'u17.16': 'cambio', 'p18.13': 'cambio', 'cambio.eixo_entrada': 'cambio',
  'p18.14': 'acionador', 'p16.6': 'acionador',
};
export const PECAS_EMBREAGEM = ['embreagem.cesta', 'u17.5', 'embreagem.discos', 'u17.7', 'u17.16', 'u17.9', 'u17.10', 'u17.8', 'u17.11', 'p18.13', 'p18.14', 'p16.6'];

export function geometriaEmbreagem(r: RefTrem, s: Subst = {}): Geometria[] {
  const lc = r.ladoCorrente, I = r.eixoEntrada, e = refEmbreagem(s);
  const y = (d: number) => r.yPrimaria - lc * d;
  const zpm = valor('trans.z_primaria_motora', s), zpv = valor('trans.z_primaria_movida', s);
  const rpv = (r.distPrimaria * zpv) / (zpm + zpv);
  const centro = comY(I, r.yPrimaria);
  const placa = (s0: number, s1: number, contorno: P2[], furos: P2[][] = []): Forma => {
    // 0,01 mm a menos de cada lado: faces de peças encostadas não ficam no mesmo plano, e o corte sai limpo.
    const a = -lc * (s0 + 1e-5), b = -lc * (s1 - 1e-5);
    return { tipo: 'prisma', centro, eixo: Y, contorno, furos, y0: Math.min(a, b), y1: Math.max(a, b) };
  };
  const disco = (s0: number, s1: number, rExt: number, rInt = 0, cx = 0, cz = 0): Forma => placa(s0, s1, circ(rExt, rExt > 0.03 ? 144 : 36, cx, cz), rInt ? [circ(rInt, rInt > 0.03 ? 144 : 36, cx, cz)] : []);
  const cols = [0, 1, 2].map((k) => pol(R_COL, angCol(k))), assentos = [0, 1, 2].map((k) => pol(R_COL, angMola(k)));
  const hex = (raio: number, cx = 0, cz = 0) => circ(raio, 6, cx, cz);
  const g: Geometria[] = [];
  const rot = (d: number, alt: number): V3 => [I[0], y(d), I[2] + alt];
  const mais = (id: string, cor: string, d: number, alt: number, formas: Forma[], cores?: string[]) =>
    g.push({ id, cor, cores, explosao: [0, -lc * deslocar(id, id === 'embreagem.discos' ? 6 : 2, 0, 1, e.nF), 0], rotulo: rot(d, alt), formas });

  // Lado do motor (tons quentes): cesta com a engrenagem de 72 dentes e 8 dedos; discos de fricção com 8 abas.
  const pAba = (2 * Math.PI) / N_ABAS, meiaFenda = 0.15;
  mais('embreagem.cesta', '#c9822f', 0, rpv + 0.012, [
    { tipo: 'engrenagem', centro, eixo: Y, raio: rpv, dentes: zpv, largura: 0.012, furo: 0.02 },
    placa(M.sFundo[0], M.sFundo[1], circ(M.cestaExt, 144), [circ(0.02, 48), ...Array.from({ length: 8 }, (_, k) => circ(0.004, 20, ...pol(0.042, (k + 0.5) * pAba)))]),
    disco(M.sFundo[1], 0.0125, M.cestaExt, M.cestaInt),
    ...Array.from({ length: N_ABAS }, (_, k) => placa(0.0125, M.sDedo, setor(M.cestaInt, M.cestaExt, k * pAba + meiaFenda, (k + 1) * pAba - meiaFenda))),
    // Fundo como na foto da prancha 17: 8 rebites e o ressalto do meio, do lado do motor.
    ...Array.from({ length: 8 }, (_, k) => disco(-0.0085, -0.006, 0.0042, 0, ...pol(0.042, (k + 0.5) * pAba))),
    disco(-0.009, -0.006, 0.027, 0.02),
    disco(-0.0095, 0.0085, 0.02 - 2e-5, 0.0145),                     // bucha
  ], ['#c9822f', '#c9822f', '#c9822f', ...Array<string>(N_ABAS).fill('#d08b3a'), ...Array<string>(8).fill('#c9c2b4'), '#b0702a', '#d9bd7a']);
  const discos: Forma[] = [], coresD: string[] = [];
  for (let i = 0; i < e.nF; i++) {
    const a = e.sPack0 + i * (e.ef + e.ea), t = e.ef;
    const ultimo = i === e.nF - 1, [ri, rf] = ultimo ? M.estreito : M.ferodo;  // o de fora é mais estreito: a mola anti-trepidação cabe dentro dele
    discos.push(
      placa(a + 0.27 * t, a + 0.73 * t, dentado(M.alma[1], M.aba, N_ABAS, 0.34, 0, 8), [circ(ultimo ? ri : M.alma[0], 144)]),
      placa(a, a + 0.27 * t, dentado(ri + 0.0006, rf, N_PASTILHAS, 0.84, 0, 2), [circ(ri, 144)]),
      placa(a + 0.73 * t, a + t, dentado(ri + 0.0006, rf, N_PASTILHAS, 0.84, 0, 2), [circ(ri, 144)]),
    );
    coresD.push('#8f6236', '#d9a04c', '#d9a04c');
  }
  mais('embreagem.discos', '#a35d28', e.sPack0 + e.pilha / 2, M.aba + 0.006, discos, coresD);

  // Lado do câmbio (tons frios).
  const janelasP = cols.map((_, k) => setorRedondo(0.0242, 0.0428, angCol(k) + 27.3 * GR, 11.5 * GR, 0.002)), bolsosP = cols.map((_, k) => setorRedondo(0.0244, 0.0426, angCol(k) - 4.5 * GR, 15 * GR, 0.0027));
  const fundoBolso = cols.map((_, k) => setorRedondo(0.0248, 0.0375, angCol(k) - 4.5 * GR, 13.5 * GR, 0.0027));
  mais('u17.5', '#2f6db0', M.sPlato[0], -M.prato - 0.004, [
    // Foto da prancha 17, item 5, que mostra a face do motor (P110): centro saliente, aba mais baixa em volta e, entre as torres, três pares de cavidades
    // (um bolso cego, atrás da torre, e um vão que atravessa, ao lado: a construção do platô da Pulsar N250, P130).
    ...([[M.sCentro, 0.0215, 0], [0.0215, 0.0225, 0.001], [0.0225, M.sCorpo, 0.0018]] as const).map(([a, b, r]) => placa(a, b, circ(M.centro + r, 144), [circ(M.platoFuro, 72), ...bolsosP, ...janelasP])),
    // Em volta dos braços do cubo, a caneca que leva à aba; a face de fora da aba aperta o primeiro disco.
    disco(M.sCorpo, M.sPlato[0], M.centro + 0.004, M.caneca), disco(M.sPlato[0], M.sPlato[1], M.prato, M.caneca),
    // 3 torres que sobem entre os braços do cubo, passam pela janela e chegam à placa levantadora, com o furo do parafuso. Em fatias de 1 mm.
    ...cols.flatMap(([cx, cz], k) => [
      ...[...fatias(M.sCorpo, S_FURO), ...fatias(S_FURO, S_ALTO)].map(([a, b]) => { const [x, z] = torreEm(k, (a + b) / 2), [u, v] = [torreEm(k, a), torreEm(k, b)]; return placa(a, b, setor(M.torre[0], b <= M.sPlato[1] + 1e-6 ? M.caneca + 1e-4 : M.torre[1], Math.min(x, u[0], v[0]), Math.max(z, u[1], v[1])), a > S_FURO - 1e-6 ? [circ(0.003, 36, cx, cz)] : b < M.sBolso + 1e-6 ? [fundoBolso[k]] : []); }),
      placa(S_ALTO, S_TORRE, setor(M.torre[0], M.torre[1], ...torreEm(k, S_ALTO)), [circ(0.003, 36, cx, cz)]), disco(S_TORRE, e.sPlaca, 0.0067, 0.003, cx, cz)]),
  ]);
  const passoD = (2 * Math.PI) / N_DENTES_CUBO;
  mais('u17.7', '#9cc8f2', e.sPack0 + e.pilha / 2, -M.aco[1] - 0.012, Array.from({ length: e.nF - 1 }, (_, i) => {
    const a = e.sPack0 + e.ef + i * (e.ef + e.ea);
    return placa(a, a + e.ea, circ(M.aco[1], 144), [dentado(M.aco[0], M.acoDente, N_DENTES_CUBO, 0.42, passoD / 2)]);
  }));
  mais('u17.16', '#1fa3a3', e.sPack1 - 0.002, M.estreito[0] + 0.018, [disco(e.sPack1 - 0.0028, e.sPack1 - 0.0012, M.anel[1], M.anel[0]), disco(e.sPack1 - 0.001, e.sPack1, M.anel[1], M.anel[0])]);
  const copos = assentos.map(([cx, cz]) => circ(0.0099, 48, cx, cz));
  mais('u17.9', '#69a8e8', e.sPack1 + 0.002, M.prato + 0.006, [
    placa(M.sTela[0], e.sPack1, dentado(M.cuboVale, M.cuboDente, N_DENTES_CUBO, 0.56), [circ(M.cuboFuro, 144)]),
    // Os três braços, do fundo dos copos (lado do motor) até a tela que os liga à coroa de dentes; entre eles, as janelas por onde passam as torres. Em fatias de 1 mm.
    ...assentos.flatMap((_, k) => fatias(M.sAlma, M.sTela[0]).map(([a, b]) => { const v = [a, (a + b) / 2, b].map((s) => [vaoEm(k, s)[1], vaoEm((k + 1) % 3, s)[0] + (k === 2 ? 2 * Math.PI : 0)]); return placa(a, b, setor(0.017, M.bracos, Math.min(...v.map((x) => x[0])), Math.max(...v.map((x) => x[1]))), a >= M.sAlmaFim - 1e-6 ? [copos[k]] : []); })),
    ...fatias(M.sTela[0], M.sTela[1]).map(([a, b]) => placa(a, b, circ(M.cuboFuro - 2e-5, 144), [circ(0.014, 48), ...copos, ...cols.map((_, k) => { const v = [vaoEm(k, a), vaoEm(k, b)], de = Math.max(v[0][0], v[1][0]), ate = Math.min(v[0][1], v[1][1]); return setorRedondo(0.02, 0.0376, (de + ate) / 2, (ate - de) / 2, 0.001); })])),
    ...assentos.flatMap((_, k) => Array.from({ length: 7 }, (_, i) => { const a = M.sTela[1] + i * 0.002, { contorno, furo } = paredeDoCopo(angMola(k), a); return placa(a, a + 0.002, contorno, furo ? [copos[k]] : []); })),   // a parede dos copos, do lado da aba
    placa(0.0195, 0.0365, circ(0.014 - 2e-5, 48), [dentado(0.0092, 0.0104, 14, 0.5)]),   // miolo com furo estriado
    disco(0.0195, M.sAlma, 0.0193, 0.014), disco(M.sAlma, 0.0365, 0.0175, 0.014),
    disco(e.sPack1 - 0.0015, e.sPack1, 0.0422, M.cuboFuro),   // os vales dos dentes fecham rente à aba (foto, P130)
    disco(e.sPack1, e.sPack1 + M.espAba, M.prato, M.cuboFuro),
  ]);
  const fio = 0.0016, rm = 0.0077, voltas = 9;
  mais('u17.10', '#7fe0ea', (M.sAlmaFim + e.sPlaca) / 2 + 0.012, R_COL + 0.016, assentos.map(([cx, cz]) => {
    const n = voltas * 18, L0 = M.sAlmaFim + fio, L1 = e.sPlaca - fio;
    const pontos: V3[] = Array.from({ length: n + 1 }, (_, i) => {
      const v = (i / n) * voltas, a = v * 2 * Math.PI, p = 2 * fio, q = (L1 - L0 - 2 * p) / (voltas - 4);
      const u = Math.min(v, voltas - v), b = u < 1 ? 0 : u < 2 ? (u - 1) * p : p + (u - 2) * q;     // pontas fechadas: uma volta plana, outra encostada nela
      const d = v <= voltas / 2 ? b : L1 - L0 - b;
      return [I[0] + cx + rm * Math.cos(a), y(L0 + d), I[2] + cz + rm * Math.sin(a)];
    });
    return { tipo: 'tubo', pontos, raio: fio } as Forma;
  }));
  mais('u17.8', '#3d74bd', e.sPlaca + 0.002, -0.046, [
    placa(e.sPlaca, e.sPlaca + 0.0024, circ(M.placa, 96), [circ(0.0178, 60), ...cols.map(([cx, cz]) => circ(0.0031, 20, cx, cz))]),
    disco(e.sPlaca, e.sPlaca + 0.0012, 0.0178, 0.0146),
    disco(e.sPlaca + 0.0024, e.sPlaca + 0.003, 0.0372, 0.035), disco(e.sPlaca + 0.0024, e.sPlaca + 0.003, 0.0213, 0.0187),   // relevos da foto
  ]);
  mais('u17.11', '#dfe9f5', e.sPlaca + 0.006, R_COL + 0.004, cols.flatMap(([cx, cz]) => [
    placa(e.sPlaca + 0.0024, e.sPlaca + 0.0036, circ(0.0064, 36, cx, cz)), placa(e.sPlaca + 0.0036, e.sPlaca + 0.008, hex(0.0046, cx, cz)), disco(e.sPlaca + 0.0024 - 0.022, e.sPlaca + 0.0024, 0.0029, 0, cx, cz)]));
  mais('p18.13', '#93a7bd', 0.04, -0.02, [placa(0.0365, 0.043, hex(0.014), [circ(0.0092, 36)])]);

  // Acionador (cinza): não gira com o câmbio; só empurra.
  const b0 = e.sPlaca + 0.0012;
  mais('p18.14', '#b4b8be', b0 + 0.007, -0.022, [
    disco(b0, b0 + 0.007, 0.0175, 0.014), disco(b0, b0 + 0.007, 0.01, 0.003),
    ...Array.from({ length: 9 }, (_, k) => disco(b0 + 0.0016, b0 + 0.0054, 0.0019, 0, ...pol(0.012, (k * 2 * Math.PI) / 9))),
  ]);
  mais('p16.6', '#8b9098', b0 + 0.014, 0.01, [disco(b0 + 0.007, b0 + 0.018, 0.0045)]);
  return g;
}
