// A partida por dentro: vistas, passos, textos, nomes e caminho da força. Dados da página da elétrica (f5unica.ts).
import { DENTES, EIXOS, noTrem, REDUCAO, type P3 } from '../../pecas/partida-viva';
import { EVENTOS, suave, type Falha } from '../../pecas/partida-viva2';
import { num } from '../comum';
import type { Acabamento } from '../estudio';

export const LARANJA = '#ff7a00', AZUL = '#2f7de0', VERMELHO = '#e0261e', CINZA = '#8a909a';
const E = EVENTOS;

// ---------- Vistas: para onde olha, de onde, e a largura e a altura (mm) que precisam caber ----------
export type VistaPart = [P3, P3, number, number, [number, number]?];
/** Em tela larga, o trem deitado: o motor de partida à esquerda e o virabrequim à direita. */
export const DEITADO: [number, number] = noTrem(0.91, -0.41);
const L = EIXOS.lim;
export const VISTAS = {
  geral: [[...noTrem(10, 42), -38], [0.46, 0.2, 1], 215, 245], caminho: [[...noTrem(20, 44), -40], [0.24, 0.5, 1], 232, 150, DEITADO],
  trem: [[...noTrem(21, 40), -42], [0.1, 0.22, 1], 222, 172, DEITADO], corte: [[0, 0, -34], [0, 0, 1], 132, 132], travas: [[0, 27, -31], [0, 0, 1], 46, 36],
  limLargo: [[L[0] - 16, L[1] - 14, -40], [0.24, 0.14, 1], 135, 135], limitador: [[L[0], L[1] + 4, -42], [0.3, 0.18, 1], 84, 92],
  aberta: [[...noTrem(18, 40), 50], [1, 0.3, 0.45], 560, 275],
} satisfies Record<string, VistaPart>;
export type NomeVista = keyof typeof VISTAS;

// ---------- Os seis passos ----------
export interface Passo {
  pergunta: string; opcoes: string[]; certa: number; resposta: string;
  /** trecho da linha do tempo, e quanto ele dura na tela (s). */ de: number; ate: number; volta: number;
  /** câmera: [fração do trecho, vista]. */ cam: [number, NomeVista][];
  falha?: { qual: Falha; botao: string; aviso: string };
}
const VOLTA = 5.6;
export const PASSOS: Passo[] = [
  { pergunta: 'Você aperta o botão. Por onde a força chega ao motor da moto?', opcoes: ['Por uma corrente', 'De engrenagem em engrenagem', 'Direto no eixo'], certa: 1,
    resposta: 'Pinhão, limitador, intermediária, engrenagem grande, travas, rotor e virabrequim.', de: 0.8, ate: 6.3, volta: VOLTA, cam: [[0, 'caminho']] },
  { pergunta: 'Três engrenagens no caminho. Para quê?', opcoes: ['Girar mais depressa', 'Trocar giro por força', 'Só alcançar o eixo'], certa: 1,
    resposta: `Cada par perde giro e ganha força: ${num(REDUCAO, 0)} voltas do motorzinho viram 1, com muito mais força.`, de: 2, ate: 7.6, volta: VOLTA, cam: [[0, 'trem']] },
  { pergunta: 'A engrenagem grande gira solta no eixo. Como ela agarra o rotor?', opcoes: ['Um pino entra num furo', 'Peças inclinadas se põem em pé', 'Um ímã puxa'], certa: 1,
    resposta: 'As travas ficam mais em pé e apertam as duas pistas: a engrenagem leva o rotor.', de: 0.6, ate: 3.4, volta: VOLTA, cam: [[0, 'corte'], [0.12, 'travas'], [0.62, 'travas'], [0.85, 'corte']] },
  { pergunta: 'O motor da moto pega e dispara. O motorzinho é arrastado?', opcoes: ['Sim, dispara junto', 'Não, algo solta', 'Ele desliga antes'], certa: 1,
    resposta: 'O rotor passa à frente, as travas deitam e sobra folga: a engrenagem não é arrastada.', de: 10.2, ate: 15.6, volta: VOLTA, cam: [[0, 'corte'], [0.14, 'travas'], [0.5, 'travas'], [0.66, 'corte']],
    falha: { qual: 'naoSolta', botao: 'E se a embreagem não soltar?', aviso: 'Ilustração: o motor da moto arrastaria o motorzinho a dezenas de milhares de voltas, e ele se estragaria.' } },
  { pergunta: 'O motor dá um tranco para trás. O que salva os dentes?', opcoes: ['Os dentes aguentam', 'Uma engrenagem que escorrega', 'Uma mola no rotor'], certa: 1,
    resposta: 'A roda do limitador escorrega sobre o centro: veja os riscos cor-de-rosa se separarem.', de: 7.6, ate: 9.6, volta: VOLTA, cam: [[0, 'limLargo'], [0.3, 'limitador']],
    falha: { qual: 'naoEscorrega', botao: 'E se ela não escorregar?', aviso: 'Ilustração: o tranco iria inteiro para os dentes, que podem quebrar.' } },
  { pergunta: 'Do que isso é feito?', opcoes: ['De poucas peças grandes', 'De muitas peças em fila', 'De um bloco só'], certa: 1,
    resposta: 'Elas saem em ordem de montagem, de fora para dentro. O motor de partida vem fechado.', de: 0, ate: 0, volta: 9, cam: [[0, 'geral'], [0.4, 'aberta'], [0.86, 'aberta'], [1, 'geral']] },
];
/** No passo 6, quanto está desmontado em cada fração da volta. */
export const desmonte = (f: number) => (f < 0.82 ? suave((f - 0.04) / 0.5) : 1 - suave((f - 0.84) / 0.15));

// ---------- Peças: acabamento e cor de repouso ----------
export const ACABAMENTO: [RegExp, Acabamento, string][] = [
  [/^motor_corpo/, 'escuro', '#2e333c'], [/^motor_anel/, 'plastico', '#17181b'], [/^motor_borne/, 'cobre', '#c47a45'], [/^motor_tampa/, 'fundido', '#c5c8cd'],
  [/^pinhao_motor|^lim_roda|^intermediaria/, 'aco', '#c3cad4'], [/^engrenagem/, 'aco', '#aeb6c2'], [/^lim_cubo/, 'aco', '#7f8896'], [/^lim_tampa/, 'aco', '#626b7a'], [/^lim_mola/, 'cobre', '#b8622f'],
  [/^marca/, 'plastico', '#e8186a'], [/^agulhas/, 'aco', '#8a62b8'], [/^trava/, 'aco', '#e9edf2'], [/^gaiola/, 'plastico', '#2f8a5c'], [/^corpo_embreagem/, 'escuro', '#6d7f9f'],
  [/^rotor$/, 'escuro', '#59616f'], [/^imas/, 'escuro', '#3a3f49'], [/^arruela_dentada/, 'latao', '#cfa843'], [/^parafuso|^arruela|^eixo/, 'aco', '#8d95a3'], [/^virabrequim/, 'aco', '#98a1af'], [/^carcaca/, 'fundido', '#a8b0bd'],
];
export const DO_ROTOR = /^(rotor|imas|corpo_embreagem|gaiola|virabrequim|arruela_rotor|parafuso_rotor|arruela_dentada|parafuso_embreagem)$/;
export const NO_CORTE = /^(virabrequim|engrenagem_embreagem|agulhas|trava|gaiola|corpo_embreagem|parafuso_embreagem)$/;
export const NO_TREM = /^(motor_.*|pinhao_motor|lim_.*|marca_.*|intermediaria|engrenagem_embreagem|virabrequim|carcaca|eixo_.*)$/;

/** Caminho da força, na ordem: peças, instante em que a onda chega e o ponto (mm) por onde ela entra. */
const meio = (a: [number, number], b: [number, number], ra: number, rb: number): P3 => [a[0] + ((b[0] - a[0]) * ra) / (ra + rb), a[1] + ((b[1] - a[1]) * ra) / (ra + rb), -40];
export const C_ML = meio(EIXOS.motor, EIXOS.lim, 5, 22.5), C_LI = meio(EIXOS.lim, EIXOS.inter, 16.25, 25), C_IE = meio(EIXOS.inter, EIXOS.crank, 14, 60);
export interface Elo { re: RegExp; chega: number; dura: number; entra: P3; volta: P3; alcance: number }
export const ELOS: Elo[] = [
  { re: /^pinhao_motor$/, chega: 1.3, dura: 0.35, entra: [EIXOS.motor[0], EIXOS.motor[1], -30], volta: C_ML, alcance: 14 },
  { re: /^lim_roda$/, chega: 1.65, dura: 0.55, entra: C_ML, volta: [EIXOS.lim[0], EIXOS.lim[1], -40], alcance: 48 },
  { re: /^lim_(cubo|tampa|mola)$/, chega: 2.2, dura: 0.45, entra: [EIXOS.lim[0], EIXOS.lim[1] + 16, -40], volta: C_LI, alcance: 34 },
  { re: /^intermediaria$/, chega: 2.65, dura: 0.55, entra: C_LI, volta: C_IE, alcance: 48 },
  { re: /^engrenagem_embreagem$/, chega: 3.2, dura: 0.8, entra: C_IE, volta: [0, 0, -30], alcance: 128 },
  { re: /^trava$/, chega: 4.0, dura: 0.45, entra: [0, 0, -30], volta: [0, 0, -30], alcance: 34 },
  { re: /^(corpo_embreagem|parafuso_embreagem)$/, chega: 4.4, dura: 0.45, entra: [0, 0, -30], volta: [0, 0, -30], alcance: 52 },
  { re: /^(rotor|imas)$/, chega: 4.8, dura: 0.45, entra: [0, 0, 0], volta: [0, 0, 0], alcance: 62 },
  { re: /^(virabrequim|parafuso_rotor|arruela_rotor)$/, chega: 5.2, dura: 0.4, entra: [0, 0, -40], volta: [0, 0, -40], alcance: 30 },
];

// ---------- Nomes ----------
/** `em`: ponto (mm) a partir do eixo da peça. */
export interface Nome { t: string; curto?: string; peca: string; em: P3 }
const n = (t: string, peca: string, x: number, y: number, z: number, curto?: string): Nome => ({ t, peca, em: [x, y, z], curto });
export const N = {
  motor: n('Motor de partida', 'motor_corpo', 6, 20, -90, 'Motor de partida'), pinhao: n('Pinhão do motor de partida', 'pinhao_motor', 0, 5, -30), lim: n('Limitador de torque', 'lim_roda', 16, 10, -40, 'Limitador'),
  inter: n('Engrenagem intermediária', 'intermediaria', -22, -9, -47, 'Intermediária'), eng: n('Engrenagem da embreagem', 'engrenagem_embreagem', 50, 30, -40), travas: n('Travas', 'gaiola', 0, 26, -30, 'Travas'),
  rotor: n('Rotor (preso ao virabrequim)', 'rotor', -40, 37, 15, 'Rotor'), vira: n('Virabrequim', 'virabrequim', 3, 3, -9, 'Virabrequim'),
  trava: n('Trava (são 14)', 'gaiola', -1, 26, -31, 'Trava'), fora: n('Corpo preso ao rotor (pista de fora)', 'corpo_embreagem', -25.5, 25.5, -31.7, 'Pista de fora'), miolo: n('Miolo da engrenagem (pista de dentro)', 'engrenagem_embreagem', 14, 11.5, -31.7, 'Pista de dentro'),
  roda: n('Roda de fora', 'lim_roda', -18, 8, -40, 'Roda de fora'), centro: n('Centro com pinhão', 'lim_tampa', -10.6, 5.7, -38.6, 'Centro'), anel: n('Anel de atrito (suposto)', 'lim_mola', 0, -12.5, -41, 'Anel de atrito'),
  corpo: n('Corpo da embreagem', 'corpo_embreagem', 0, -50, -27, 'Corpo'), agulhas: n('Agulhas', 'agulhas', 14.5, -3, -36), gaiola: n('Travas e gaiola', 'gaiola', 0, 29, -37, 'Travas'), paraf: n('Parafusos', 'parafuso_embreagem', 34, -15, -20),
};
export const NOMES: Nome[][] = [
  [N.motor, N.pinhao, N.lim, N.inter, N.eng, N.travas, N.rotor, N.vira], [N.motor, N.pinhao, N.lim, N.inter, N.eng, N.vira],
  [N.trava, N.fora, N.miolo, N.vira], [N.trava, N.fora, N.miolo, N.vira], [N.roda, N.centro, N.anel, N.pinhao, N.inter],
  [N.motor, N.lim, N.inter, N.eng, N.agulhas, N.gaiola, N.corpo, N.paraf, N.rotor, N.vira],
];

/** Medidores do passo 2: em cada eixo, quantas voltas (para 1 do virabrequim) e quanta força de giro. */
const R2 = DENTES.embreagem / DENTES.interPinhao, R1 = R2 * (DENTES.interGrande / DENTES.limPinhao);
export const MEDIDORES = [[EIXOS.motor, -30, REDUCAO, 2.2, 34], [EIXOS.lim, -40, R1, 2.8, -36], [EIXOS.inter, -40, R2, 3.4, 38], [EIXOS.crank, -30, 1, 4.2, 34]] as const;
/** Marcos da história: rótulo e instante (s). */
export const MARCOS: [string, number][] = [['dedo no botão', E.botao], ['prende', E.prende + 0.6], ['tranco', E.tranco + 0.4], ['o motor pega', E.pegou + 0.3], ['solta', E.solta + 0.6], ['botão solto', E.largou + 1]];
