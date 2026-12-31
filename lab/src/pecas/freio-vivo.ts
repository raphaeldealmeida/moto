// P38: o freio dianteiro que se mexe. Quem é cada peça dos GLB (ref/blender/freio_d_ug2.py), com quem ela anda e quanto anda.
// Puro (sem Three.js). Milímetros; pinça e disco em [tangente para cima, radial para fora, para fora da roda]; mestre em [frente, esquerda, cima].
import { fato } from '../fatos';

export type P3 = [number, number, number];
export type Arquivo = 'pinca' | 'disco' | 'mestre';
/** Com quem a peça anda: presa ao garfo, desliza com a pinça, pistões, uma pastilha, gira com a roda, ou as do mestre. */
export type Anda = 'garfo' | 'pinca' | 'pistao' | 'pastilhaPistao' | 'pastilhaFixa' | 'roda' | 'mestre' | 'pistaoMestre' | 'molaMestre' | 'manete';
export interface Parte { arquivo: Arquivo; peca: string; anda: Anda; cor: string; ex: P3 }

const LARANJA = '#cf7a30', AZUL = '#4f86c6', ACO = '#c9ced6', BORRACHA = '#22262c', ATRITO = '#6b5136', PLACA = '#8b8f97', AMARRA = '#8f86a8';
const p = (arquivo: Arquivo, peca: string, anda: Anda, cor: string, ex: P3): Parte => ({ arquivo, peca, anda, cor, ex });
/** Vista explodida: a pinça abre num eixo só, da roda para fora, na ordem em que as peças se encostam. */
export const PARTES: Record<string, Parte> = {
  metade_roda: p('pinca', 'freio.d.pinca', 'pinca', LARANJA, [0, 0, -62]),
  parafuso_metades_0: p('pinca', 'freio.d.pinca', 'pinca', ACO, [0, 0, -112]), parafuso_metades_1: p('pinca', 'freio.d.pinca', 'pinca', ACO, [0, 0, -112]),
  pastilha_fixa_placa: p('pinca', 'freio.d.pastilha_fixa', 'pastilhaFixa', PLACA, [0, 0, -26]), pastilha_fixa_atrito: p('pinca', 'freio.d.pastilha_fixa', 'pastilhaFixa', ATRITO, [0, 0, -26]),
  pastilha_pistao_placa: p('pinca', 'freio.d.pastilha_pistao', 'pastilhaPistao', PLACA, [0, 0, 26]), pastilha_pistao_atrito: p('pinca', 'freio.d.pastilha_pistao', 'pastilhaPistao', ATRITO, [0, 0, 26]),
  pistao_0: p('pinca', 'freio.d.pistoes', 'pistao', ACO, [0, 0, 52]), pistao_1: p('pinca', 'freio.d.pistoes', 'pistao', ACO, [0, 0, 52]),
  guarda_po_0: p('pinca', 'freio.d.pistoes', 'pinca', BORRACHA, [0, 0, 82]), guarda_po_1: p('pinca', 'freio.d.pistoes', 'pinca', BORRACHA, [0, 0, 82]),
  vedador_0: p('pinca', 'freio.d.pistoes', 'pinca', BORRACHA, [0, 0, 90]), vedador_1: p('pinca', 'freio.d.pistoes', 'pinca', BORRACHA, [0, 0, 90]),
  metade_pistoes: p('pinca', 'freio.d.pinca', 'pinca', LARANJA, [0, 0, 145]),
  capa_0: p('pinca', 'freio.d.pinca', 'pinca', '#3a3d43', [0, 0, 185]), capa_1: p('pinca', 'freio.d.pinca', 'pinca', '#3a3d43', [0, 0, 185]),
  sangrador: p('pinca', 'freio.d.sangrador', 'pinca', AMARRA, [45, 22, 145]), banjo: p('pinca', 'freio.d.banjo', 'pinca', AMARRA, [-40, 0, 145]),
  pino: p('pinca', 'freio.d.pino', 'pinca', AMARRA, [-45, 30, 0]), trava: p('pinca', 'freio.d.travas', 'pinca', AMARRA, [-45, 30, 40]),
  mola: p('pinca', 'freio.d.mola', 'pinca', '#58b58f', [10, 95, -60]),
  suporte: p('pinca', 'freio.d.suporte', 'garfo', AZUL, [0, -85, 0]), arruela_0: p('pinca', 'freio.d.suporte', 'garfo', ACO, [0, -85, 14]), arruela_1: p('pinca', 'freio.d.suporte', 'garfo', ACO, [0, -85, 14]),
  guia_0: p('pinca', 'freio.d.suporte', 'garfo', '#9fc3ee', [0, -85, 40]), guia_1: p('pinca', 'freio.d.suporte', 'garfo', '#9fc3ee', [0, -85, 40]),
  pista: p('disco', 'freio.d.disco', 'roda', '#aeb5bf', [0, 0, 0]), aranha: p('disco', 'freio.d.disco', 'roda', '#4a4f58', [0, 0, 0]),
  // A fônica e os parafusos dela saem pouco: o suporte da pinça passa logo por fora. O sensor sai para cima, junto com o cabo.
  fonica_d: p('disco', 'abs.fonica_d', 'roda', '#9a8f5c', [0, 0, 9]), ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`parafuso_disco_d_${i}`, p('disco', 'freio.d.disco', 'roda', ACO, [0, 0, 16.5])])),
  sensor_d: p('disco', 'abs.sensor_d', 'garfo', '#3a3d43', [60, 0, 12]), parafuso_sensor_d: p('disco', 'abs.sensor_d', 'garfo', ACO, [60, 0, 30]),
  corpo_mestre: p('mestre', 'freio.d.cilindro_mestre', 'mestre', '#7d8794', [0, 0, 0]), tampa: p('mestre', 'freio.d.cilindro_mestre', 'mestre', '#565d68', [0, 0, 35]),
  mola_mestre: p('mestre', 'freio.d.cilindro_mestre', 'molaMestre', '#58b58f', [0, -66, 0]),
  pistao_mestre: p('mestre', 'freio.d.cilindro_mestre', 'pistaoMestre', ACO, [0, -72, 0]), labio_0: p('mestre', 'freio.d.cilindro_mestre', 'pistaoMestre', BORRACHA, [0, -72, 0]), labio_1: p('mestre', 'freio.d.cilindro_mestre', 'pistaoMestre', BORRACHA, [0, -72, 0]),
  bracadeira: p('mestre', 'freio.d.cilindro_mestre', 'mestre', '#7d8794', [-40, 0, 0]), parafuso_bracadeira_0: p('mestre', 'freio.d.cilindro_mestre', 'mestre', ACO, [-62, 0, 0]), parafuso_bracadeira_1: p('mestre', 'freio.d.cilindro_mestre', 'mestre', ACO, [-62, 0, 0]),
  saida_mangueira: p('mestre', 'freio.d.cilindro_mestre', 'mestre', AMARRA, [0, 35, 0]),
  manete: p('mestre', 'freio.d.manete', 'manete', '#d0d4da', [65, 0, 0]), pivo: p('mestre', 'freio.d.manete', 'mestre', AMARRA, [0, 0, 45]),
};
export const NOMES = Object.keys(PARTES);

/** Folga desenhada de cada lado do disco (mm). Na moto é de décimos: suposta em 0,15 mm. */
export const FOLGA = 3, FOLGA_REAL = 0.15;
/** Encostadas, sobram 0,04 mm no desenho: duas faces no mesmo plano piscariam na tela. */
const ENCOSTO = 0.04;
export const FORCA_MAX = 250;                           // N nos dedos com a manete toda puxada
/** Pino da manete e geometria do mestre (mm), iguais aos do gerador. */
export const PIVO: P3 = [20, -20, 0], ANGULO = 0.3;
export const MOLA_M = { ini: 8.25, fim: 39.75 }, PONTA_MESTRE = 8, FUNDO_MESTRE = 40, FUNDO_PINCA = 37, CAUDA = 34.9, XP = 18.6;
/** Fases do curso da manete: fecha o furo do reservatório; os pistões andam; a pinça desliza; aperta. */
export const FASES = [0.2, 0.5, 0.8] as const;

export interface Estado { fase: 0 | 1 | 2 | 3 | 4; pistao: number; pinca: number; angulo: number; curso: number; forca: number; pressiona: boolean }
const rampa = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
/** O que acontece com a manete puxada `m` (0 a 1). A ordem (pistão primeiro, pinça depois) é didática: na moto as duas folgas fecham quase juntas. */
export function estadoFreio(m: number): Estado {
  const angulo = ANGULO * (0.88 * rampa(m, 0, FASES[2]) + 0.12 * rampa(m, FASES[2], 1));
  return {
    fase: m <= 0 ? 0 : m <= FASES[0] ? 1 : m <= FASES[1] ? 2 : m <= FASES[2] ? 3 : 4,
    pistao: (FOLGA - ENCOSTO) * rampa(m, FASES[0], FASES[1]), pinca: (FOLGA - ENCOSTO) * rampa(m, FASES[1], FASES[2]), angulo,
    curso: 20 * Math.sin(angulo) + 7.65 * (1 - Math.cos(angulo)),
    forca: FORCA_MAX * rampa(m, FASES[2], 1), pressiona: m > FASES[2],
  };
}
export const maneteParaForca = (f: number) => FASES[2] + (1 - FASES[2]) * f / FORCA_MAX;
/** Quanto a peça sai do lugar (mm). A manete, além disso, gira `angulo` em volta de PIVO; a mola do mestre encolhe. */
export function deslocarFreio(nome: string, e: Estado, ex: number): P3 {
  const { anda, ex: d } = PARTES[nome];
  const z = anda === 'pinca' || anda === 'pastilhaFixa' ? e.pinca : anda === 'pistao' || anda === 'pastilhaPistao' ? -e.pistao : 0;
  const y = anda === 'pistaoMestre' ? e.curso : 0;
  return [d[0] * ex, d[1] * ex + y, d[2] * ex + z];
}

/** Borracha do pistão (vedador): presa por fora no canal, arrastada por dentro pelo pistão. Quanto a borda de dentro se desloca (mm); passa disso, o pistão escorrega. */
export const BORRACHA_FORA = 15.95, BORRACHA_DENTRO = 13.5;
export const torcao = (e: Estado) => 1.9 * Math.min(1, (e.pistao + e.pinca) / (2 * FOLGA));
/** Deslocamento de um ponto do vedador, a `raio` mm do eixo do pistão. */
export const torce = (raio: number, e: Estado) => -torcao(e) * Math.max(0, Math.min(1, (BORRACHA_FORA - raio) / (BORRACHA_FORA - BORRACHA_DENTRO)));

const mm = (id: string) => (fato(id).valor * 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mm';
export interface Cota { o: string; valor: string; origem: 'manual' | 'pela foto' | 'suposto'; fonte: string }
export const COTAS_FREIO: Cota[] = [
  { o: 'Diâmetro do disco', valor: mm('freio.d.disco_diametro'), origem: 'manual', fonte: 'etiqueta da peça JR131026: "disc brake dia 300"' },
  { o: 'Espessura do disco e da pastilha nova', valor: `${mm('freio.d.disco_espessura')} e ${mm('freio.d.pastilha_espessura')}`, origem: 'manual', fonte: 'base de fatos do projeto (manuais)' },
  { o: 'Diâmetro do cilindro mestre', valor: mm('freio.d.cilindro_mestre_diametro'), origem: 'manual', fonte: 'catálogo UG2, prancha 32, item 14' },
  { o: 'Dois pistões, do mesmo lado', valor: '2', origem: 'manual', fonte: 'catálogo de peças, prancha 35; desenho repetido na prancha 33 da UG2' },
  { o: 'Contorno da pinça, do suporte e das pastilhas', valor: 'proporções', origem: 'pela foto', fonte: 'fotos das peças JL132013 e JR131827; a foto não traz escala' },
  { o: 'Braços e furos do disco', valor: '11 braços', origem: 'pela foto', fonte: 'foto da peça JR131026; o lugar de cada furo é aproximado' },
  { o: 'Roda fônica', valor: `raio ${mm('roda.d.fonica_raio')}, ${fato('roda.d.fonica_dentes').valor} janelas`, origem: 'pela foto', fonte: 'fotos da peça usada (ChapaMotoParts 00531575); escala pelos furos dos parafusos do disco' },
  { o: 'Lugar do sensor da roda', valor: 'bojo do pé do garfo, à frente do eixo', origem: 'pela foto', fonte: 'fotos dos garfos 00531738 e 00515500: o bojo cai a 73 a 75 mm do eixo; o meio das janelas, a 71 mm' },
  { o: 'Diâmetro de cada pistão', valor: mm('freio.d.pistao_pinca_diametro'), origem: 'suposto', fonte: 'típico de 25 a 32 mm; dá a escala da pinça inteira' },
  { o: 'Folga entre pastilha e disco', valor: '0,15 mm', origem: 'suposto', fonte: `desenhada ${FOLGA / FOLGA_REAL} vezes maior, para dar para ver` },
  { o: 'Alojamentos, borrachas, canais e largura da pinça', valor: 'aproximados', origem: 'suposto', fonte: 'nenhuma foto encontrada mostra o interior' },
  { o: 'Curso da manete e do pistão do mestre', valor: `${(estadoFreio(1).curso).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mm no pistão`, origem: 'suposto', fonte: 'razão de alavanca 5, também suposta' },
];
