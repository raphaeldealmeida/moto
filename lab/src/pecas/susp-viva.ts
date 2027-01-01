// P40: a suspensão traseira que se mexe. Quem é cada peça dos GLB (ref/blender/susp_t_ug2.py e roda_t_ug2.py), com quem ela anda e quanto anda.
// Puro (sem Three.js). A geometria do movimento é a do modelo do monoshock (E010); nada aqui mexe em fato.
import { fato } from '../fatos';
import { comprimento, pontos, torque, type Monoshock } from '../modelos/monoshock';
import { entradaArfagem } from '../parametros';

export type P3 = [number, number, number];
export type Arquivo = 'amortecedor' | 'balanca' | 'quadro' | 'roda';
/** Com quem a peça anda: parada no quadro; gira com a balança; vai no olhal de baixo ou no de cima; mola; pistão do gás; roda. */
export type Anda = 'quadro' | 'balanca' | 'baixo' | 'cima' | 'mola' | 'gas' | 'roda';
export interface Parte { arquivo: Arquivo; anda: Anda; cor: string; ex: P3; borracha?: boolean }

const AZUL = '#4f86c6', AZUL2 = '#9fc3ee', ACO = '#c9ced6', DOURADO = '#c09a4a', PRETO = '#4a4e56', BORRACHA = '#33373e', AMARRA = '#8f86a8', QUADRO = '#7b828d';
const p = (arquivo: Arquivo, anda: Anda, cor: string, ex: P3, borracha = false): Parte => ({ arquivo, anda, cor, ex, borracha });
/** Vista explodida: o amortecedor sobe da balança e abre em três colunas (corpo; mola; haste com o pistão); a roda vai para trás; o quadro sobe. */
const SOBE = 120, COL2 = 120, COL3 = 240;
export const PARTES: Record<string, Parte> = {
  corpo: p('amortecedor', 'baixo', DOURADO, [0, 0, SOBE]), tampa_reservatorio: p('amortecedor', 'baixo', PRETO, [-75, 0, SOBE + 35]), pistao_flutuante: p('amortecedor', 'gas', '#8a9a5b', [-75, 0, SOBE + 10]),
  bucha_borracha_baixo: p('amortecedor', 'baixo', BORRACHA, [0, 0, SOBE], true), bucha_aco_baixo: p('amortecedor', 'baixo', ACO, [0, 0, SOBE]),
  tubo: p('amortecedor', 'baixo', ACO, [0, 0, SOBE + 55]), anel_mola: p('amortecedor', 'baixo', PRETO, [0, 0, SOBE + 22]), guia_haste: p('amortecedor', 'baixo', '#a9b4c4', [0, 0, SOBE + 85]),
  mola: p('amortecedor', 'mola', '#c8202c', [COL2, 0, SOBE + 20]),
  haste: p('amortecedor', 'cima', ACO, [COL3, 0, SOBE]), pistao: p('amortecedor', 'cima', '#d07a35', [COL3, 0, SOBE]), vedacao_pistao: p('amortecedor', 'cima', BORRACHA, [COL3, 0, SOBE], true),
  batente: p('amortecedor', 'cima', BORRACHA, [COL3, 0, SOBE], true), prato: p('amortecedor', 'cima', PRETO, [COL3, 0, SOBE]), olhal_cima: p('amortecedor', 'cima', PRETO, [COL3, 0, SOBE]),
  bucha_borracha_cima: p('amortecedor', 'cima', BORRACHA, [COL3, 0, SOBE], true), bucha_aco_cima: p('amortecedor', 'cima', ACO, [COL3, 0, SOBE]),
  balanca: p('balanca', 'balanca', AZUL, [0, 0, 0]), suporte_amortecedor: p('balanca', 'balanca', AZUL2, [0, 0, 0]), parafuso_baixo: p('balanca', 'balanca', AMARRA, [0, 0, 48]),
  eixo_pivo: p('balanca', 'quadro', AMARRA, [150, 0, 0]), porca_pivo: p('balanca', 'quadro', AMARRA, [150, -40, 0]), espacador_central: p('balanca', 'quadro', ACO, [150, 0, 0]),
  luva_e: p('balanca', 'quadro', ACO, [150, 0, 0]), luva_d: p('balanca', 'quadro', ACO, [150, 0, 0]), rolamento_e: p('balanca', 'balanca', '#58b58f', [0, 0, 0]), rolamento_d: p('balanca', 'balanca', '#58b58f', [0, 0, 0]),
  tampa_pivo_e: p('balanca', 'quadro', PRETO, [150, 60, 0]), tampa_pivo_d: p('balanca', 'quadro', PRETO, [150, -80, 0]),
  chapa_ponta_e: p('balanca', 'balanca', AZUL2, [0, 0, 0]), chapa_ponta_d: p('balanca', 'balanca', AZUL2, [0, 0, 0]), calco_esticador_e: p('balanca', 'balanca', '#d9b43c', [0, 110, 0]), calco_esticador_d: p('balanca', 'balanca', '#d9b43c', [0, -110, 0]),
  esticador_e: p('balanca', 'balanca', '#58b58f', [0, 70, 0]), esticador_d: p('balanca', 'balanca', '#58b58f', [0, -70, 0]), espacador_roda_e: p('balanca', 'balanca', ACO, [0, 0, -78]), espacador_roda_d: p('balanca', 'balanca', ACO, [0, 0, -78]), espacador_roda_d2: p('balanca', 'balanca', '#a9b4c4', [0, 0, -78]),
  tampa_ponta_e: p('balanca', 'balanca', PRETO, [-30, 0, 0]), tampa_ponta_d: p('balanca', 'balanca', PRETO, [-30, 0, 0]), eixo_roda: p('balanca', 'balanca', AMARRA, [0, 0, -78]), protetor_corrente: p('balanca', 'balanca', PRETO, [265, 60, 0]),
  quadro: p('quadro', 'quadro', QUADRO, [150, 0, 330]), parafuso_cima: p('quadro', 'quadro', AMARRA, [150, 0, 330]),
  pneu: p('roda', 'roda', '#3b3f47', [-330, 0, 0], true), aro: p('roda', 'roda', '#a7afba', [-330, 0, 0]), aro_usinado: p('roda', 'roda', '#f2f4f7', [-330, 0, 0]),
  rolamento_t_dir: p('roda', 'roda', '#a9b4c4', [-330, 0, 0]), rolamento_t_esq: p('roda', 'roda', '#a9b4c4', [-330, 0, 0]), luva_t: p('roda', 'roda', ACO, [-330, 0, 0], true),
};
export const NOMES = Object.keys(PARTES);

// ---------- Movimento, do modelo ----------
export const ENTRADA = entradaArfagem('arrancada'), MONO: Monoshock = ENTRADA.mono!;
const mil = 1000, { Lb, alMax, alMin, al0 } = ENTRADA;
/** Comprimento com que as peças do amortecedor foram desenhadas (mm). */
export const DESENHO = 308;
/** Altura do eixo da roda (m, a partir do chão da moto parada) para um ângulo da balança. */
const alturaDe = (al: number) => MONO.P[1] - Lb * Math.sin(al);
/** O curso publicado. O modelo o converte em ângulo pela média da alavanca, e a diferença (meio milímetro) fica de folga no fim. */
export const CURSO_MAX = Math.min(fato('balanca.curso').valor, alturaDe(alMin) - alturaDe(alMax)) * mil;
/** Onde a roda fica com a moto em pé, parada, sem piloto (mm de curso já usado). */
export const CURSO_PARADA = (alturaDe(al0) - alturaDe(alMax)) * mil;
export const anguloDe = (curso: number) => Math.asin((MONO.P[1] - alturaDe(alMax) - curso / mil) / Lb);
export interface EstadoSusp { curso: number; al: number; L: number; encurtou: number; forca: number; D: P3; U: P3; P: P3; eixo: P3 }
const [L_EXT] = comprimento(MONO, alMax);
/** Tudo o que muda com o curso da roda (mm, 0 = toda esticada). Pontos em mm, no referencial da moto [frente, esquerda, cima]. */
export function estadoSusp(curso: number): EstadoSusp {
  const al = anguloDe(curso), [L] = comprimento(MONO, al), { D } = pontos(MONO, al), q = (v: readonly [number, number]): P3 => [v[0] * mil, 0, v[1] * mil];
  return {
    curso, al, L: L * mil, encurtou: (L_EXT - L) * mil, forca: Math.max(0, MONO.ks * (MONO.Llivre - L)), D: q(D), U: q(MONO.U), P: q(MONO.P),
    eixo: q([MONO.P[0] - Lb * Math.cos(al), MONO.P[1] - Lb * Math.sin(al)]),
  };
}
/** Quanto a roda anda para cada milímetro do amortecedor, na média do curso. */
export const RAZAO = CURSO_MAX / estadoSusp(CURSO_MAX).encurtou;
/** Referencial (colunas x, y, z e origem, mm) em que cada arquivo foi desenhado, no estado. */
export interface Quadro { x: P3; y: P3; z: P3; o: P3 }
export function quadroDe(arquivo: Arquivo, e: EstadoSusp, anda: Anda = 'balanca'): Quadro {
  const y: P3 = [0, 1, 0], c = Math.cos(e.al), s = Math.sin(e.al);
  if (arquivo === 'amortecedor') { const z: P3 = [(e.U[0] - e.D[0]) / e.L, 0, (e.U[2] - e.D[2]) / e.L]; return { x: [z[2], 0, -z[0]], y, z, o: e.D }; }
  if (arquivo === 'balanca' && anda !== 'quadro') return { x: [c, 0, s], y, z: [-s, 0, c], o: e.P };
  return { x: [1, 0, 0], y, z: [0, 0, 1], o: arquivo === 'roda' ? e.eixo : e.P };
}
/** Reservatório: o óleo que a haste expulsa empurra o pistão flutuante (áreas supostas: haste de 12 mm, reservatório de 36 mm). */
export const recuoGas = (e: EstadoSusp) => (e.encurtou * 6 ** 2) / 18 ** 2;
/** Quanto a peça sai do lugar no referencial do arquivo dela (mm). */
export function deslocarSusp(nome: string, e: EstadoSusp, ex: number): P3 {
  const { anda, ex: d } = PARTES[nome], z = anda === 'cima' ? e.L - DESENHO : anda === 'gas' ? recuoGas(e) : 0;
  return [d[0] * ex, d[1] * ex, d[2] * ex + z];
}

// ---------- Mola: passo variável, como na foto; encurta fechando os vãos, sem mudar o arame ----------
const PASSOS = [11.9, 20, 29, 28, 24, 15.5, 14, 12.6, 11.9], FIO = 10.4, RAIO_MOLA = 29.4, NV = 40, NS = 14, Z0 = 76.15;
export const MOLA_VERT = (PASSOS.length * NV + 1) * NS;
/** Vão entre os pratos para um comprimento do amortecedor. */
const vaoMola = (L: number) => L - DESENHO + 249.95 - Z0;
/** Passo de cada volta com a mola encurtada: cada vão fecha na mesma proporção, menos a volta de assento, que já nasce quase fechada. */
export function passosMola(L: number): number[] {
  const util = vaoMola(L) - FIO, soma = PASSOS.reduce((a, b) => a + b, 0), k0 = (vaoMola(DESENHO) - FIO) / soma, livres = PASSOS.map((q) => q * k0);
  const folga = livres.map((q) => Math.max(0, q - FIO - 0.15)), total = folga.reduce((a, b) => a + b, 0), k = (total - (vaoMola(DESENHO) - FIO - util)) / total;
  return livres.map((q, i) => q - folga[i] * (1 - k));
}
/** Vértices (mm, no referencial do amortecedor) e triângulos da mola. */
export function posMola(L: number, out = new Float32Array(MOLA_VERT * 3)): Float32Array {
  const ps = passosMola(L), acum = [0]; for (const q of ps) acum.push(acum[acum.length - 1] + q);
  const r = FIO / 2, n = ps.length * NV;
  for (let i = 0, o = 0; i <= n; i++) {
    const t = i / NV, v = Math.min(Math.floor(t), ps.length - 1), a = 2 * Math.PI * t + 0.6, c = Math.cos(a), s = Math.sin(a), z = Z0 + r + acum[v] + (t - v) * ps[v];
    for (let j = 0; j < NS; j++, o += 3) { const b = (2 * Math.PI * j) / NS, R = RAIO_MOLA + r * Math.cos(b); out[o] = R * c; out[o + 1] = R * s; out[o + 2] = z + r * Math.sin(b); }
  }
  return out;
}
export const INDICE_MOLA: number[] = (() => {
  const f: number[] = [], n = PASSOS.length * NV;
  for (let i = 0; i < n; i++) for (let j = 0; j < NS; j++) { const k = (j + 1) % NS, a = i * NS + j, b = i * NS + k, c = a + NS, d = b + NS; f.push(a, c, d, a, d, b); }
  for (let j = 1; j < NS - 1; j++) { f.push(0, j, j + 1); const u = n * NS; f.push(u, u + j + 1, u + j); }
  return f;
})();
export const FIO_MOLA = FIO;
/** Óleo e gás por dentro (mm, no referencial do amortecedor): trechos cheios [de, até] para cada câmara. */
export function camaras(e: EstadoSusp) {
  const d = e.L - DESENHO;
  return { baixo: [46.2, 148.9 + d] as const, alto: [161.1 + d, 175.9] as const, reserva: [26.2, 65.9 + recuoGas(e)] as const, gas: [74.1 + recuoGas(e), 92.9] as const };
}

// ---------- Lomba: traseira da moto em cima da roda, com a força da mola e do óleo do modelo ----------
export const LOMBA = { altura: 40, comprimento: 0.6, velocidade: 5 };                 // mm, m, m/s: cenário escolhido
/** `folga`: vão entre o pneu e o chão (mm); acima de zero a roda está no ar. */
export interface Passagem { t: number[]; carroceria: number[]; roda: number[]; curso: number[]; folga: number[] }
/** Alturas (mm) em torno da posição parada. `oleo` falso zera só o amortecimento do amortecedor; o pneu continua o mesmo nos dois casos. */
export function passarLomba(oleo: boolean, tFim = 4): Passagem {
  const g = ENTRADA.g, mT = ENTRADA.mT, Ms = ENTRADA.FzT0 / g - mT, m = oleo ? MONO : { ...MONO, cs: 0 }, dur = LOMBA.comprimento / LOMBA.velocidade;
  const chao = (t: number) => (t > 0 && t < dur ? (LOMBA.altura / mil) * Math.sin((Math.PI * t) / dur) ** 2 : 0);
  const afunda = ENTRADA.FzT0 / ENTRADA.kp, zP = MONO.P[1] - alturaDe(al0);
  const der = (t: number, y: number[]) => {                                           // y = [zc, vc, zr, vr], desvios da posição parada (m)
    const al = Math.asin(Math.max(-0.5, Math.min(0.5, (zP + y[0] - y[2]) / Lb))), lev = Lb * Math.cos(al), wal = (y[1] - y[3]) / lev;
    let T = torque(m, al, wal);
    if (al > alMax) T -= ENTRADA.kBatAl * (al - alMax); if (al < alMin) T += ENTRADA.kBatAl * (alMin - al);
    const F = T / lev, pn = Math.max(0, ENTRADA.kp * (afunda + chao(t) - y[2]) - ENTRADA.cp * y[3]);
    return [y[1], F / Ms - g, y[3], (pn - F) / mT - g];
  };
  const out: Passagem = { t: [], carroceria: [], roda: [], curso: [], folga: [] }, dt = 0.0005; let y = [0, 0, 0, 0];
  for (let i = 0; i * dt <= tFim; i++) {
    const t = i * dt - 0.2;
    if (i % 20 === 0) { out.t.push(t); out.carroceria.push(y[0] * mil); out.roda.push(y[2] * mil); out.folga.push(Math.max(0, y[2] - chao(t) - afunda) * mil); out.curso.push(CURSO_PARADA + (y[2] - y[0]) * mil); }
    const s = (k: number[], h: number) => y.map((v, j) => v + h * k[j]), a = der(t, y), b = der(t + dt / 2, s(a, dt / 2)), c = der(t + dt / 2, s(b, dt / 2)), d = der(t + dt, s(c, dt));
    y = y.map((v, j) => v + (dt / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j]));
  }
  return out;
}

const br = (v: number, casas = 1) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
const mm = (id: string) => `${br(fato(id).valor * mil, 1)} mm`;
export interface Cota { o: string; valor: string; origem: 'manual' | 'pela foto' | 'suposto'; fonte: string }
export const COTAS_SUSP: Cota[] = [
  { o: 'Curso da roda traseira', valor: mm('balanca.curso'), origem: 'manual', fonte: 'manual de serviço da versão carburada: "Wheel Travel 120 mm"' },
  { o: 'Pneu 130/70-17: raio sem carga', valor: mm('pneu.t.raio'), origem: 'manual', fonte: 'conta pela medida do pneu na ficha técnica' },
  { o: 'Reservatório do lado direito da moto', valor: 'fotos e pranchas', origem: 'pela foto', fonte: 'na foto do JL122006 o reservatório sai na direção do furo do olhal, que é a do parafuso, de lado a lado da moto; nas pranchas 26 e 28 ele aparece do lado oposto ao da corrente' },
  { o: 'Ponta dourada embaixo, haste em cima', valor: 'pranchas', origem: 'manual', fonte: 'catálogo UG2, prancha 26, e catálogo BS IV, prancha 28: as duas mostram a ponta do reservatório presa à balança' },
  { o: 'Balança: do pivô ao eixo da roda', valor: mm('balanca.comprimento'), origem: 'pela foto', fonte: 'oito fotos do giro da UG2, com as câmeras calibradas; pode ir de 563 a 579 mm' },
  { o: 'Largura da balança e abertura dos braços', valor: 'pela proporção', origem: 'pela foto', fonte: 'foto de cima da peça JL122013, na escala do vão da roda; o braço direito é o espelho do esquerdo (suposto)' },
  { o: 'Proporções do amortecedor e voltas da mola', valor: '9 voltas', origem: 'pela foto', fonte: 'fotos das peças JL122006 e JF122134; as fotos não trazem escala' },
  { o: 'Comprimento do amortecedor, de olhal a olhal', valor: mm('monoshock.comprimento'), origem: 'suposto', fonte: 'anúncios de reposição dão de 290 a 338 mm' },
  { o: 'Onde o amortecedor prende na balança', valor: `${mm('monoshock.dist_pivo')} do pivô, ${mm('monoshock.altura_balanca')} acima da linha até a roda`, origem: 'pela foto', fonte: 'medido na proporção do desenho da balança no catálogo da UG2 (prancha 26); pode ir de 200 a 250 mm. Um modelo 3D de artista dá 190 mm' },
  { o: 'Força da mola', valor: `${br(MONO.ks / mil, 0)} N por mm`, origem: 'suposto', fonte: 'calculada para a moto afundar como o esperado; pelo arame e pelas voltas da mola nas fotos do JL122006, daria de 65 a 155 N por mm' },
  { o: 'Freio do óleo', valor: `${br(fato('suspensao.amortecimento').valor * 100, 0)} % do amortecimento crítico`, origem: 'suposto', fonte: 'típico de moto de rua' },
  { o: 'Haste, pistão, furos, óleo, gás e canal do reservatório', valor: 'aproximados', origem: 'suposto', fonte: 'nenhuma foto encontrada mostra o interior; é o arranjo comum deste tipo de amortecedor' },
  { o: 'Espessuras da balança, quadro e roda', valor: 'aproximados', origem: 'suposto', fonte: 'formas simples; o quadro é só um trecho, para mostrar onde as peças prendem' },
];
