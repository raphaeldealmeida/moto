// O que a cena mostra em cada ponto do passeio, e o que se escreve embaixo dela. Puro: a página usa na tela, e a conferência, fora dela.
import { ALCANCE, type Sit } from '../../pecas/quadro-vivo';
import type { ListaQ, NomeVistaQ, PassoQ, VerQ } from './definicao';

/** Cor da força: a da Aula 17. */
export const COR_FORCA = '#c2154b', COR_FIXA = '#2f7fd0', COR_VIGA = '#c06a32', COR_TRAS = '#77808c';
/** Título e caminho de cada situação, com as palavras da Aula 17. */
export const SITUACOES: Record<Sit, { botao: string; titulo: string; caminho: string; fim: string }> = {
  contorno: { botao: 'O contorno', titulo: 'Quadro perimetral, em inglês <i>Perimeter Frame</i>', caminho: 'Caixa de direção → uma viga de cada lado do motor → pivô da balança', fim: 'pivô da balança' },
  frear: { botao: 'Frear', titulo: 'Frear: da frente para trás', caminho: 'Chão → roda → garfo → caixa de direção → vigas → massa', fim: 'massa' },
  acelerar: { botao: 'Acelerar', titulo: 'Acelerar: de trás para a frente', caminho: 'Chão → roda → balança → pivô → vigas → massa', fim: 'massa' },
  buraco_d: { botao: 'Lombada, na frente', titulo: 'Lombada na roda da frente', caminho: 'Chão → roda → garfo → caixa de direção → vigas', fim: 'vigas' },
  buraco_t: { botao: 'Lombada, atrás', titulo: 'Lombada na roda de trás', caminho: 'Chão → roda → balança → pivô e amortecedor → quadro', fim: 'quadro' },
};
export const ORDEM: Sit[] = ['contorno', 'frear', 'acelerar', 'buraco_d', 'buraco_t'];
/** Segundos para a força ir de uma ponta à outra. */
export const DURA_LUZ = 3.4;
/** Quanto a força andou (mm), com o controle em `m` (0 a 1). */
export const ateDe = (sit: Sit, m: number) => m * (ALCANCE[sit] + 40);

export interface DoPassoQ { sit: Sit | ''; fixa: boolean; /** só o quadro e o motor. */ so: boolean; lista: ListaQ }
export const LISTA_DE: Partial<Record<NomeVistaQ, ListaQ>> = { corte: 'corte', separada: 'separada' };
/** No passo `p`, com a fração `f` do tempo dele andada. De longe, a moto inteira: ali o nome é só dela. */
export function doPasso(p: PassoQ, f: number, indo: boolean, vista: NomeVistaQ): DoPassoQ { const longe = vista === 'lado' || vista === 'direita'; return { sit: p.sit && !indo && f >= p.acende ? p.sit : '', fixa: !!p.fixa, so: !!p.so && !longe, lista: longe ? 'geral' : p.lista }; }
/** Fora do passeio: o que a pessoa escolheu. */
export function livre(x: { sit: Sit | ''; ver: VerQ; corte: boolean; separa: boolean; vista: NomeVistaQ }): DoPassoQ {
  if (x.corte) return { sit: '', fixa: false, so: true, lista: 'corte' }; if (x.separa) return { sit: '', fixa: true, so: false, lista: 'separada' };
  const so = x.ver !== 'tudo' && (!x.sit || x.sit === 'contorno'); return { sit: x.sit, fixa: x.ver === 'fixa', so, lista: x.ver === 'fixa' && !x.sit ? 'fixa' : x.sit && x.vista !== 'lado' && x.vista !== 'direita' ? x.sit : 'geral' };
}
const cor = (c: string, t: string) => `<span class="sis-cor" style="background:${c}"></span>${t} `;
export function textoDoPe(x: DoPassoQ & { m: number; corte: boolean }): [texto: string, regua: string, legenda: string] {
  const base = cor(COR_VIGA, 'vigas e caixa de direção') + cor(COR_TRAS, 'tubos do banco e motor'), s = x.sit && SITUACOES[x.sit];
  if (x.lista === 'ganha') return ['<b>O que se ganha:</b> caminho direto · resiste à torção · espaço para o motor', '0%', `${base}${cor(COR_FORCA, 'o contorno')}<br>Caminho direto e torção: Bajaj, página da Pulsar NS125. Espaço: explicação geral.`];
  if (x.lista === 'custa') return ['<b>O preço:</b> largura nos joelhos · menos acesso ao motor', '0%', `${base}<br>Explicação geral, sem número da NS200.`];
  if (x.corte) return ['As duas vigas cortadas, de frente: <b>altas, ocas e afastadas</b>, com o motor no meio', '0%', `${base}<br>O oco e a espessura da chapa (2,5 mm) são supostos: nenhuma fonte mostra a viga por dentro.`];
  if (s) return [`<b>${s.titulo}</b><br>${s.caminho}`, `${(100 * x.m).toFixed(1)}%`, `${base}${x.sit === 'contorno' ? cor(COR_FORCA, 'o contorno em volta do motor') : `${cor(COR_FORCA, 'por onde a força passa')}<br>As pontas claras andam para onde a força segue. A luz não mostra quanto ela vale.${/massa/.test(s.caminho) ? ' Massa: o motor, a moto e quem pilota.' : ''}`}`];
  if (x.fixa) return ['<b>Onde cada coisa prende no quadro</b>', '0%', `${base}${cor(COR_FIXA, 'parafuso ou eixo')}`];
  return ['O quadro, no lugar dele na moto', '0%', base];
}
