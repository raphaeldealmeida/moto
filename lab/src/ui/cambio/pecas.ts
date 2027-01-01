// As peças do câmbio na página do molde: que material, que ficha, e onde ficam as marcas de tinta. As formas são os GLB de sempre; nada muda aqui.
import { COR as COR0, DENTES, DIST, ESCALA, noEixos, PARTES, type P3, type Par } from '../../pecas/cambio-viva';
import { DESVIO_CAMBIO } from '../cambio-no-lugar';
import type { Acabamento } from '../estudio';
import { refTrem } from '../../pecas/trem-forca';

const r = refTrem();
/** Do referencial do câmbio (mm: X para a esquerda da moto, Y para cima, Z para a frente) para o da cena (mm: X para a direita, Z para trás). */
export const naCena = (p: P3): P3 => [DESVIO_CAMBIO - p[0], r.pinhao[2] * 1000 + p[1], -r.pinhao[0] * 1000 - p[2]];
export const direcao = (p: P3): P3 => [-p[0], p[1], -p[2]];

/** Azul gira com o eixo de entrada; verde, com o de saída; cinza pode girar solta. O amarelo é só da força do motor; o ciano, só do empurrão do pé; o rosa, só da tinta. */
export const COR = { entrada: '#4f86c9', saida: '#3f9e6b', solta: '#a7acb4', garra: '#cf3a2c', garfo: '#7d58c2', tambor: '#a8674a', estrela: '#8f4f35', troca: '#66748c', unha: '#46536b', trinco: '#7f8c2f', miudo: '#6b7480', bucha: '#a07a4c', aco: '#b4bac3', caixa: '#8f98a6', borracha: '#2a2d32', forca: 0xffd000, empurrao: 0x00c2f0, marca: 0xe0218a } as const;
const MIUDO = /^(arr|trava|parafuso|mola|perna|pino)/;
export function aparencia(nome: string): { cor: string; acab: Acabamento; risco: 1 | -1 } {
  const p = PARTES[nome], risco = ['s4', 's6', 'bucha_e6', 'tambor', 'bucha_s2'].includes(nome) ? -1 : 1, x = (cor: string, acab: Acabamento = 'aco') => ({ cor, acab, risco }) as const;
  if (/^garras_/.test(nome)) return x(COR.garra, 'escuro'); if (/^bucha/.test(nome)) return x(COR.bucha, 'latao'); if (nome === 'tambor') return x(COR.tambor, 'cobre'); if (nome === 'estrela') return x(COR.estrela, 'cobre');
  if (nome === 'borracha_pedal' || nome === 'anel_o') return x(COR.borracha, 'plastico'); if (nome === 'garra') return x(COR.unha); if (/^parede/.test(nome)) return x(COR.caixa, 'fundido'); if (MIUDO.test(nome)) return x(COR.miudo);
  if (nome === 'braco_trinco') return x(COR.trinco); if (/^garfo/.test(nome)) return x(COR.garfo, 'escuro'); if (/^(luva|colar|placa|rolete|varao|rolamentos)/.test(nome)) return x(COR.aco);
  if (p.arquivo === 'troca') return x(COR.troca, nome === 'eixo_troca' ? 'aco' : 'escuro'); return x(p.cor === COR0.entrada ? COR.entrada : p.cor === COR0.saida ? COR.saida : COR.solta);
}
/** A ficha de cada peça: três estão no grafo; as outras, só no catálogo. */
const FICHA: [RegExp, string][] = [
  [/^eixo_entrada$/, 'cambio.eixo_entrada'], [/^(eixo_saida)$/, 'cambio.eixo_saida'], [/^pinhao$/, 'trans.pinhao'], [/^(e6|garras_e6)$/, 'p08.5'], [/^(e34|garras_e[34])$/, 'p08.8'], [/^e5$/, 'p08.9'], [/^e2$/, 'p08.10'], [/^bucha_(e6|s2)$/, 'p08.4'], [/^arruela_e1$/, 'p08.3'], [/^arr_/, 'p08.6'], [/^trava_(e|s[234]$)/, 'p08.7'], [/^arruela_e2$/, 'p08.11'],
  [/^s1$/, 'p08.25'], [/^bucha_s1$/, 'p08.24'], [/^arruela_s1$/, 'p08.26'], [/^(s6|garras_s6.)$/, 'p08.23'], [/^s4$/, 'p08.22'], [/^s3$/, 'p08.20'], [/^(s5|garras_s5.)$/, 'p08.18'], [/^s2$/, 'p08.16'], [/^arruela_s2$/, 'p08.21'], [/^trava_s2b$/, 'p08.14'], [/^colar$/, 'p08.28'], [/^anel_o$/, 'p08.27'], [/^placa_pinhao$/, 'p08.30'], [/^parafusos_pinhao$/, 'p08.31'],
  [/^(tambor|luva_tambor)$/, 'p09.1'], [/^garfo_34$/, 'p09.7'], [/^garfo_/, 'p09.8'], [/^varao_entrada$/, 'p09.9'], [/^varao_saida$/, 'p09.10'], [/^mola_varao/, 'p09.11'], [/^estrela$/, 'p09.5'], [/^parafuso_estrela$/, 'p09.6'],
  [/^(braco_trinco|rolete)$/, 'p11.17'], [/^pino_trinco$/, 'p11.15'], [/^mola_trinco$/, 'p11.19'], [/^(mola_retorno|perna_.)$/, 'p10.12'], [/^mola_garra$/, 'p10.11'], [/^braco_externo$/, 'p10.2'], [/^tirante$/, 'p10.4'], [/^pedal$/, 'p10.1'], [/^borracha_pedal$/, 'p10.3'], [/^pino_pedal$/, 'p10.14'], [/^(eixo_troca|chapa_troca|garra|pino_retorno)$/, 'p10.10'],
];
export const idDe = (nome: string): string => FICHA.find(([e]) => e.test(nome))?.[1] ?? 'p11.2';
export const IDS = [...new Set(Object.keys(PARTES).map(idDe))];

// ---------- Marcas de tinta ----------
const G = Math.PI / 180, passoR = (k: Par, q: 0 | 1) => (DIST * DENTES[k][q]) / (DENTES[k][0] + DENTES[k][1]);
/** Raio em que os dentes do par se tocam (mm), na entrada e na saída. */
export const RAIO = (k: Par) => ({ e: passoR(k, 0), s: passoR(k, 1) });
/** Onde os dentes do par `k` se encostam (mm, no câmbio), com X em `x`. */
export const contato = (k: Par, x: number): P3 => noEixos(x, passoR(k, 1), 0);
/** Uma marca: a peça que a leva e o pedaço que a tinta cobre. `raio` e `x`, em mm; `larga`, mm. `secao`: um risco reto posto sobre a face do corte, em vez de tinta na superfície. */
export interface Marca { nome: string; em: string; raio: [number, number]; x: [number, number]; larga: number; secao?: true; /** só pode ficar em lugares que se repetem de tanto em tanto (rad), a partir de `de`. */ de?: number; cada?: number }
export const X_CORTE = 50.5;
const DESENHO: Record<string, Marca[]> = {
  par4: [
    { nome: 'r_eixo_e', em: 'eixo_entrada', raio: [0, 11.5], x: [X_CORTE - 0.5, X_CORTE], larga: 2.6, secao: true }, { nome: 'r_e4', em: 'e34', raio: [14.5, 30], x: [X_CORTE - 0.5, X_CORTE], larga: 2.6, secao: true },
    { nome: 'r_eixo_s', em: 'eixo_saida', raio: [0, 11], x: [X_CORTE - 0.5, X_CORTE], larga: 2.6, secao: true }, { nome: 'r_s4', em: 's4', raio: [13.6, 35], x: [X_CORTE - 0.5, X_CORTE], larga: 2.6, secao: true, de: 36 * G, cada: 72 * G },
  ],
  garras: [{ nome: 'm_s2', em: 's2', raio: [30, 47], x: [104, 118.5], larga: 5 }, { nome: 'm_s5', em: 's5', raio: [20, 38], x: [84, 100], larga: 5 }],
  dentes: [{ nome: 'd_s2', em: 's2', raio: [30, 47], x: [104, 118.5], larga: 5 }, { nome: 'd_s5', em: 's5', raio: [24, 38], x: [84, 100], larga: 5 }, { nome: 'd_s3', em: 's3', raio: [28, 43], x: [58, 76], larga: 5 }],
  troca: [{ nome: 't_tambor', em: 'tambor', raio: [14, 24], x: [9, 112], larga: 3.4 }],
  trinco: [{ nome: 't_estrela', em: 'estrela', raio: [4, 20], x: [-32, -20], larga: 3 }],
  voltas: [{ nome: 'v_ponta', em: 'eixo_entrada', raio: [2, 13], x: [-90, -84], larga: 3.2 }, { nome: 'v_e1', em: 'eixo_entrada', raio: [3, 18], x: [-2, 7], larga: 3.2 }, { nome: 'v_s1', em: 's1', raio: [14, 49], x: [-1, 5], larga: 3.2 }, { nome: 'v_e6', em: 'e6', raio: [14, 37], x: [14, 22], larga: 3.2 }, { nome: 'v_s6', em: 's6', raio: [14, 34], x: [18, 26], larga: 3.2 }, { nome: 'v_eixo_s', em: 'eixo_saida', raio: [2, 13], x: [-15, -10], larga: 3.2 }],
};
/** Os raios acima são os do desenho de 62 mm; os eixos e as rodas encolheram, o tambor e a estrela não. */
export const MARCAS: Record<string, Marca[]> = Object.fromEntries(Object.entries(DESENHO).map(([g, l]) => [g, l.map((m): Marca => (['entrada', 'saida'].includes(PARTES[m.em].arquivo) ? { ...m, raio: [m.raio[0] * ESCALA, m.raio[1] * ESCALA] } : m))]));
