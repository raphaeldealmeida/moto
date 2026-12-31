// P39: o freio traseiro que se mexe. Quem é cada peça dos GLB (ref/blender/freio_t_ug2.py), com quem ela anda e quanto anda.
// Puro (sem Three.js). Milímetros; pinça e disco em [tangente para a frente, radial para fora, para fora da roda]; pedal e mestre em [frente, esquerda, cima],
// com origem no pino do garfo da haste (o fim do braço curto do pedal).
import { fato } from '../fatos';
import type { Cota, P3 } from './freio-vivo';

export type ArquivoT = 'pinca' | 'disco' | 'mestre' | 'reserva';
/** Com quem a peça anda: presa à balança (suporte), desliza com a pinça, pistão, uma pastilha, gira com a roda, presa ao quadro, pistão do mestre, mola dele, haste ou pedal. */
export type AndaT = 'suporte' | 'pinca' | 'pistao' | 'pastilhaPistao' | 'pastilhaFixa' | 'roda' | 'quadro' | 'pistaoMestre' | 'molaMestre' | 'haste' | 'pedal';
/** Um trecho da vista explodida: entre `de` e `ate` do controle (0 a 1), a peça anda `d` (mm). */
export interface Etapa { de: number; ate: number; d: P3 }
export interface ParteT { arquivo: ArquivoT; peca: string; anda: AndaT; cor: string; ex: Etapa[] }

const LARANJA = '#cf7a30', AZUL = '#4f86c6', ACO = '#c9ced6', BORRACHA = '#22262c', ATRITO = '#6b5136', PLACA = '#8b8f97', AMARRA = '#8f86a8', MOLA = '#58b58f', CORPO = '#7d8794', TAMPA = '#3a3d43';
const p = (arquivo: ArquivoT, peca: string, anda: AndaT, cor: string, ...ex: (P3 | Etapa)[]): ParteT => ({ arquivo, peca, anda, cor, ex: ex.map((x) => (Array.isArray(x) ? { de: 0, ate: 1, d: x } : x)) });
// A pinça desmonta em ordem: saem os pinos (A); o corpo sobe com o pistão dentro (B); o suporte sai (C); o pistão sai pelo vão do disco (D) e desce (E); tudo se espalha (F).
const et = (de: number, ate: number) => (x: number, y: number, z: number): Etapa => ({ de, ate, d: [x, y, z] });
const A = et(0, 0.2), B = et(0.2, 0.5), C = et(0.5, 0.65), D = et(0.5, 0.62), E = et(0.62, 0.78), F = et(0.78, 1), SOBE = B(0, 100, 0);
// O mestre: sai o pino do garfo (L), o conjunto do pedal desce (N), e só então o resto se espalha (M).
const L = et(0, 0.25), N = et(0.25, 0.55)(0, 0, -100), M = et(0.55, 1);
/** Vista explodida: em etapas, para nenhuma peça passar por dentro de outra. */
export const PARTES_T: Record<string, ParteT> = {
  corpo_pinca: p('pinca', 'freio.t.pinca', 'pinca', LARANJA, SOBE),
  sangrador: p('pinca', 'freio.t.sangrador', 'pinca', AMARRA, SOBE, F(12, 21, 0)), capa_sangrador: p('pinca', 'freio.t.sangrador', 'pinca', TAMPA, SOBE, F(20, 35, 0)), banjo: p('pinca', 'freio.t.banjo', 'pinca', AMARRA, SOBE, F(16, 13, 0)),
  pastilha_fixa_placa: p('pinca', 'freio.t.pastilha_fixa', 'pastilhaFixa', PLACA, F(0, 0, -70)), pastilha_fixa_atrito: p('pinca', 'freio.t.pastilha_fixa', 'pastilhaFixa', ATRITO, F(0, 0, -70)),
  pastilha_pistao_placa: p('pinca', 'freio.t.pastilha_pistao', 'pastilhaPistao', PLACA, F(0, 0, 38)), pastilha_pistao_atrito: p('pinca', 'freio.t.pastilha_pistao', 'pastilhaPistao', ATRITO, F(0, 0, 38)),
  pistao: p('pinca', 'freio.t.pistao', 'pistao', ACO, SOBE, D(0, 0, -21.5), E(0, -60, 0), F(0, 0, 75)), guarda_po: p('pinca', 'freio.t.pistao', 'pinca', BORRACHA, SOBE, D(0, 0, -21.5), E(0, -60, 0), F(0, 0, 115)), vedador: p('pinca', 'freio.t.pistao', 'pinca', BORRACHA, SOBE, D(0, 0, -21.5), E(0, -60, 0), F(0, 0, 135)),
  pino: p('pinca', 'freio.t.pino', 'pinca', AMARRA, A(0, 0, 66), F(0, 45, 60)), trava_0: p('pinca', 'freio.t.pino', 'pinca', AMARRA, A(0, 0, 66), F(0, 45, 60)), trava_1: p('pinca', 'freio.t.pino', 'pinca', AMARRA, A(0, 0, -30)),
  mola: p('pinca', 'freio.t.pinca', 'pinca', MOLA, F(0, 25, -100)), chapinha: p('pinca', 'freio.t.pinca', 'suporte', MOLA, F(22, 4, 0)),
  suporte: p('pinca', 'freio.t.pinca', 'suporte', AZUL, C(0, -20, 80)), arruela_eixo: p('pinca', 'freio.t.pinca', 'suporte', ACO, C(0, -20, 115)),
  guia_0: p('pinca', 'freio.t.pinca', 'suporte', '#9fc3ee', A(0, 0, 66), C(0, -20, 60)), coifa_guia: p('pinca', 'freio.t.pinca', 'pinca', TAMPA, SOBE),
  inserto_suporte: p('pinca', 'freio.t.pinca', 'suporte', ACO, C(0, -20, 105)), guia_1: p('pinca', 'freio.t.pinca', 'suporte', '#9fc3ee', A(0, 0, 62), C(0, -20, 60)), sanfona: p('pinca', 'freio.t.pinca', 'pinca', TAMPA, C(0, -20, 165)), capa_guia: p('pinca', 'freio.t.pinca', 'pinca', TAMPA, A(0, 0, 100), C(0, -20, 75)),
  // O sensor sai do furo do suporte antes de ele andar, e depois vai junto.
  sensor_t: p('pinca', 'abs.sensor_t', 'suporte', '#3a3d43', A(0, 0, 24), C(0, -20, 115)), parafuso_sensor_t: p('pinca', 'abs.sensor_t', 'suporte', ACO, A(0, 0, 40), C(0, -20, 115)),
  disco: p('disco', 'freio.t.disco', 'roda', '#aeb5bf', [0, 0, 0]), miolo_disco: p('disco', 'freio.t.disco', 'roda', '#4a4f58', [0, 0, 0]),
  fonica_t: p('disco', 'abs.fonica_t', 'roda', '#9a8f5c', C(0, 0, 36)), ...Object.fromEntries([0, 1, 2].map((i) => [`parafuso_fonica_${i}`, p('disco', 'abs.fonica_t', 'roda', ACO, C(0, 0, 60))])),
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`parafuso_disco_${i}`, p('disco', 'freio.t.disco', 'roda', ACO, C(0, 0, 24))])),
  corpo_mestre: p('mestre', 'freio.t.cilindro_mestre', 'quadro', CORPO, [0, 0, 22]), cotovelo: p('mestre', 'freio.t.cilindro_mestre', 'quadro', '#565d68', [-22, 0, 22]), bracadeira_mestre: p('mestre', 'freio.t.cilindro_mestre', 'quadro', ACO, [-22, 0, 34]),
  banjo_mestre: p('mestre', 'freio.t.cilindro_mestre', 'quadro', AMARRA, [0, 0, 44]),
  mola_mestre: p('mestre', 'freio.t.cilindro_mestre', 'molaMestre', MOLA, M(0, 0, -56)), pistao_mestre: p('mestre', 'freio.t.cilindro_mestre', 'pistaoMestre', ACO, M(0, 0, -60)), labio_0: p('mestre', 'freio.t.cilindro_mestre', 'pistaoMestre', BORRACHA, M(0, 0, -60)), labio_1: p('mestre', 'freio.t.cilindro_mestre', 'pistaoMestre', BORRACHA, M(0, 0, -60)),
  haste: p('mestre', 'freio.t.cilindro_mestre', 'haste', ACO, M(0, 0, -70)), coifa_haste: p('mestre', 'freio.t.cilindro_mestre', 'haste', TAMPA, M(0, 0, -70)), pino_garfo: p('mestre', 'freio.t.cilindro_mestre', 'haste', AMARRA, L(0, 28, 0), M(0, 0, -70)), contrapino: p('mestre', 'freio.t.cilindro_mestre', 'haste', TAMPA, et(0, 0.08)(0, -16, 0), M(0, 0, -70)),
  pedal: p('mestre', 'freio.t.pedal', 'pedal', '#d0d4da', N, M(0, -45, 0)), parafuso_pedal: p('mestre', 'freio.t.pedal', 'pedal', AMARRA, N, M(0, -45, 24)), eixo_pedal: p('mestre', 'freio.t.pedal', 'pedal', AZUL, N, M(0, 42, 0)), mola_pedal: p('mestre', 'freio.t.pedal', 'quadro', MOLA, N, M(0, 62, 0)),
  tampa_reserva: p('reserva', 'freio.t.reservatorio', 'quadro', TAMPA, [0, 0, 28]), copo_reserva: p('reserva', 'freio.t.reservatorio', 'quadro', '#e6e7e2', [0, 0, 0]), fluido_reserva: p('reserva', 'freio.t.reservatorio', 'quadro', '#f2b632', [0, 0, 0]), bracadeira_reserva: p('reserva', 'freio.t.reservatorio', 'quadro', ACO, [9, 0, -9]),
};
export const NOMES_T = Object.keys(PARTES_T);

/** Folga desenhada de cada lado do disco (mm). Na moto é de décimos: suposta em 0,15 mm. */
export const FOLGA_T = 3, FOLGA_REAL_T = 0.15;
const ENCOSTO = 0.04;                                    // encostadas, sobram 0,04 mm: duas faces no mesmo plano piscariam na tela
export const FORCA_MAX_T = 400;                          // N do pé com o pedal no fim do curso
/** Centro do cubo do pedal (mm), igual ao do gerador: braço curto de 37,5 mm, 25 mm para fora do cilindro. */
export const PIVO_T: P3 = [37.5, -25, 0], ANGULO_T = 0.25;
export const MOLA_T = { ini: 61.15, fim: 98.85 }, PONTA_T = 61, FUNDO_MESTRE_T = 99, FUNDO_PINCA_T = 37, CAUDA_T = 34.5, PONTA_HASTE = 34.4;
/** Fases do curso do pedal: fecha o furo do reservatório; o pistão anda; a pinça desliza; aperta. */
export const FASES_T = [0.2, 0.5, 0.8] as const;

export interface EstadoT { fase: 0 | 1 | 2 | 3 | 4; pistao: number; pinca: number; angulo: number; curso: number; pino: P3; haste: number; forca: number; pressiona: boolean }
const rampa = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
/** O que acontece com o pedal pisado `m` (0 a 1). A ordem (pistão primeiro, pinça depois) é didática: na moto as duas folgas fecham quase juntas. */
export function estadoFreioT(m: number): EstadoT {
  const angulo = ANGULO_T * (0.9 * rampa(m, 0, FASES_T[2]) + 0.1 * rampa(m, FASES_T[2], 1)), b = PIVO_T[0];
  // O pino do garfo sobe em arco; a haste se inclina um pouco para a ponta continuar no eixo do pistão.
  const pino: P3 = [b * (1 - Math.cos(angulo)), 0, b * Math.sin(angulo)], haste = -Math.asin(pino[0] / PONTA_HASTE);
  return {
    fase: m <= 0 ? 0 : m <= FASES_T[0] ? 1 : m <= FASES_T[1] ? 2 : m <= FASES_T[2] ? 3 : 4,
    pistao: (FOLGA_T - ENCOSTO) * rampa(m, FASES_T[0], FASES_T[1]), pinca: (FOLGA_T - ENCOSTO) * rampa(m, FASES_T[1], FASES_T[2]), angulo, pino, haste,
    curso: pino[2] - PONTA_HASTE * (1 - Math.cos(haste)),
    forca: FORCA_MAX_T * rampa(m, FASES_T[2], 1), pressiona: m > FASES_T[2],
  };
}
export const pedalParaForca = (f: number) => FASES_T[2] + (1 - FASES_T[2]) * f / FORCA_MAX_T;
/** Quanto a peça sai do lugar (mm). O pedal, além disso, gira em volta de PIVO_T; a haste, do pino do garfo; a mola do mestre encolhe. */
export function deslocarFreioT(nome: string, e: EstadoT, ex: number): P3 {
  const { anda, ex: etapas } = PARTES_T[nome], d: P3 = [0, 0, 0];
  for (const s of etapas) { const k = rampa(ex, s.de, s.ate); for (let i = 0; i < 3; i++) d[i] += s.d[i] * k; }
  const z = anda === 'pinca' || anda === 'pastilhaFixa' ? e.pinca : anda === 'pistao' || anda === 'pastilhaPistao' ? -e.pistao : anda === 'pistaoMestre' ? e.curso : anda === 'haste' ? e.pino[2] : 0;
  return [d[0] + (anda === 'haste' ? e.pino[0] : 0), d[1], d[2] + z];
}
/** Giro da peça em torno do eixo Y (rad, regra da mão direita: positivo leva a frente para baixo) e o ponto fixo (x, z). */
export const giroFreioT = (nome: string, e: EstadoT): { a: number; em: [number, number] } | null =>
  PARTES_T[nome].anda === 'pedal' ? { a: e.angulo, em: [PIVO_T[0], 0] } : PARTES_T[nome].anda === 'haste' ? { a: e.haste, em: [0, 0] } : null;

/** Borracha do pistão (vedador): presa por fora no canal, arrastada por dentro. Quanto a borda de dentro se desloca (mm); passa disso, o pistão escorrega. */
export const BORRACHA_FORA_T = 17.45, BORRACHA_DENTRO_T = 15.1;
export const torcaoT = (e: EstadoT) => 1.9 * Math.min(1, (e.pistao + e.pinca) / (2 * FOLGA_T));
export const torceT = (raio: number, e: EstadoT) => -torcaoT(e) * Math.max(0, Math.min(1, (BORRACHA_FORA_T - raio) / (BORRACHA_FORA_T - BORRACHA_DENTRO_T)));

const mm = (id: string) => (fato(id).valor * 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mm';
export const COTAS_FREIO_T: Cota[] = [
  { o: 'Diâmetro e espessura do disco', valor: `${mm('freio.t.disco_diametro')} e ${mm('freio.t.disco_espessura')}`, origem: 'manual', fonte: 'base de fatos do projeto (manuais)' },
  { o: 'Espessura da pastilha nova', valor: mm('freio.t.pastilha_espessura'), origem: 'manual', fonte: 'base de fatos do projeto (manuais)' },
  { o: 'Diâmetro do cilindro mestre', valor: mm('freio.t.cilindro_mestre_diametro'), origem: 'manual', fonte: 'catálogo UG2, prancha 35, itens 17 e 18 (kits de Ø14)' },
  { o: 'Comprimento ajustado da haste', valor: mm('freio.t.haste_comprimento'), origem: 'manual', fonte: 'manual de serviço; no desenho a haste tem 34,4 mm até a ponta, que entra no pistão' },
  { o: 'Contorno da pinça, do suporte e das pastilhas', valor: 'proporções', origem: 'pela foto', fonte: 'fotos das peças JR131883 e 36DH4174; as fotos não trazem escala' },
  { o: 'Contorno do cilindro mestre, do reservatório e do pedal', valor: 'proporções', origem: 'pela foto', fonte: 'fotos JL131990 e JG131821 e prancha 36 da UG2; escala suposta' },
  { o: 'Furos e miolo do disco', valor: '36 furos, 6 parafusos', origem: 'pela foto', fonte: 'foto da peça usada (ChapaMotoParts 00515315), com a perspectiva desfeita; escala pela borda de 230 mm' },
  { o: 'Roda fônica', valor: `raio ${mm('roda.t.fonica_raio')}, ${fato('roda.t.fonica_dentes').valor} janelas`, origem: 'pela foto', fonte: 'fotos da peça usada (00531576 e 00515442); escala pelas três orelhas do cubo' },
  { o: 'Lugar do sensor da roda', valor: 'furo do suporte da pinça', origem: 'pela foto', fonte: 'foto da JR131883; no desenho, o furo cai a 51 mm do eixo, dentro da faixa das janelas (42 a 54 mm)' },
  { o: 'Distância do disco ao meio da roda', valor: mm('freio.t.disco_y'), origem: 'pela foto', fonte: 'apoios do cubo nas fotos da roda JR131246' },
  { o: 'Diâmetro do pistão da pinça', valor: mm('freio.t.pistao_pinca_diametro'), origem: 'suposto', fonte: 'nenhum manual publica' },
  { o: 'Um pistão só', valor: '1', origem: 'pela foto', fonte: 'a foto da JR131883 mostra um bojo só' },
  { o: 'Razão do pedal', valor: `${fato('freio.t.razao_pedal').valor} para 1`, origem: 'suposto', fonte: `pedal de ${mm('freio.t.pedal_comprimento')} (suposto) e braço curto de 37,5 mm` },
  { o: 'Folga entre pastilha e disco', valor: '0,15 mm', origem: 'suposto', fonte: `desenhada ${FOLGA_T / FOLGA_REAL_T} vezes maior, para dar para ver` },
  { o: 'Interior da pinça e do cilindro mestre', valor: 'aproximado', origem: 'suposto', fonte: 'nenhuma foto encontrada mostra o interior: alojamento, borrachas, canais, molas e furo do reservatório' },
  { o: 'Comprimento do atrito das pastilhas', valor: '54 mm', origem: 'suposto', fonte: 'a foto dá a forma, não a escala' },
  { o: 'Espessura do suporte e costas da pinça', valor: 'aproximado', origem: 'suposto', fonte: 'as fotos não mostram o lado da roda, nem o trecho do suporte que passa atrás da pinça' },
  { o: 'Curso do pistão do mestre', valor: `${estadoFreioT(1).curso.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mm`, origem: 'suposto', fonte: 'o bastante para tampar o furo e fechar as folgas desenhadas' },
];
