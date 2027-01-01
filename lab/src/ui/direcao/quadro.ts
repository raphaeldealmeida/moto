// O que a cena mostra em cada ponto do passeio, e o que se escreve embaixo dela. Puro: a página usa na tela, e a conferência, fora dela.
import type { ListaDir, QuadroDir } from './cena';
import { D_MAX, graus, mm, ONDE, TRAIL_RETO, type EstadoDir, type Folga, type Teste } from './conta';
import { num } from '../comum';
import type { NomeVistaDir, PassoDir } from './definicao';

export const PERTO: Partial<Record<string, QuadroDir['perto']>> = { pecas: 'pecas', corte: 'pecas', cima: 'sem', baixo: 'sem', batente: 'batente', separada: 'sem' };
export const LISTA: Partial<Record<string, ListaDir>> = { lado: 'longe', frente: 'frente', garfo: 'garfo', pecas: 'pecas', corte: 'corte', cima: 'cima', baixo: 'baixo', batente: 'batente', chao: 'chao' };
type DoPasso = Pick<QuadroDir, 'folga' | 'ergue' | 'perto' | 'corte' | 'abre' | 'gira' | 'trail' | 'batente' | 'semBaixo' | 'lista'>;
/** No passo `p`, com a fração `f` do caminho andada: `b` é a vista para onde a câmera vai, e `vista`, a mais próxima. */
export function doPasso(p: PassoDir, f: number, indo: boolean, b: NomeVistaDir, vista: NomeVistaDir): DoPasso {
  const corte = p.corte !== undefined && (p.corte < 0 || (!indo && f > p.corte)), perto = PERTO[b] ?? '', m = p.mostra ?? [], semBaixo = p.sem !== undefined && !indo && f > p.sem;
  return { folga: p.folga ?? 'certa', ergue: !!p.teste, perto: corte && !perto ? 'pecas' : perto, corte, abre: p.abre && !indo && f > 0.12 ? 1 : 0, gira: m.includes('gira'), trail: m.includes('trail'), batente: m.includes('batente'), semBaixo, lista: semBaixo && vista === 'corte' ? 'sem' : LISTA[vista] ?? '' };
}
const cor = (c: string, t: string) => `<span class="sis-cor" style="background:${c}"></span>${t} `;
export function textoDoPe(x: { m: number; e: EstadoDir; teste: Teste; folga: Folga; trail: boolean; gira: boolean; /** o que a cena mostra agora. */ semBaixo: boolean; corte: boolean; lista: ListaDir }): [texto: string, regua: string, legenda: string] {
  const onde = ONDE(x.m), prende = x.folga === 'apertada', toque = prende && x.m > 0.57 ? `parou em ${onde}; o batente fica a ${num(graus(D_MAX), 0)}°` : onde, virado = Math.abs(x.m - 0.5) > 0.02;
  const quem = x.semBaixo ? 'Experiência: o rolamento de baixo foi tirado. <b>Só o de cima segura a coluna.</b>' : x.teste === 'toque' ? `Um toque no guidão, com a roda no ar: <b>${toque}</b>` : x.teste === 'puxa' ? `Empurrando e puxando o garfo, com a roda no ar: <b>${x.folga === 'frouxa' ? 'ele balança e bate' : 'nada se mexe'}</b>` : `${x.lista === 'batente' ? 'Visto por baixo, com a frente da moto para cima. ' : ''}Guidão: <b>${onde}</b>`;
  return [x.trail ? `Trail: <b>${mm(x.e.trail)}</b> (reto: ${mm(TRAIL_RETO)}) · guidão: <b>${onde}</b>` : quem, `${(100 * (x.trail ? x.e.trail / TRAIL_RETO : Math.abs(2 * x.m - 1))).toFixed(1)}%`,
    `${x.trail ? cor('#e07b22', 'trail: do eixo de direção ao pneu, no chão') + (virado ? cor('#8a93a0', 'o mesmo, com a roda reta') : '') : cor('#c06a32', 'quadro, parado')}${x.gira ? cor('#4f8fd0', 'gira com o guidão') : ''}${prende && x.corte ? cor('#e0301e', 'esferas espremidas') : ''}${x.folga === 'frouxa' && x.corte ? cor('#ff8a2a', 'onde bate') : ''}${x.semBaixo ? cor('#ff8a2a', 'onde raspa') : x.lista === 'batente' && Math.abs(2 * x.m - 1) > 0.99 ? cor('#ff8a2a', 'onde encosta') : ''}${x.folga === 'frouxa' ? '<br>Porca frouxa. A folga está exagerada no desenho.' : ''}${prende ? '<br>Porca apertada demais. Quanto o guidão anda antes de parar é ilustração.' : ''}`];
}
