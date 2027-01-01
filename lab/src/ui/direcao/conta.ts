// O que a direção faz com cada posição do guidão: a conta é a do E009 (modelos/direcao.ts), sem nenhuma conta nova. A folga e o aperto são só ilustração. Puro.
import { anguloNoSolo, esterco, raioDeGiro } from '../../modelos/direcao';
import { geoDirecao, valor } from '../../parametros';
import { BALANCA, TOMBA } from '../../pecas/direcao-viva';
import { num } from '../comum';

const geo = geoDirecao(), ENTRE = valor('moto.entre_eixos');
/** Esterço no batente (rad): calculado pelo raio mínimo de giro do manual (E009), e não medido. */
export const D_MAX = valor('dir.esterco_max');
export const graus = (r: number) => (r * 180) / Math.PI, mm = (x: number, casas = 0) => `${num(x * 1000, casas)} mm`;
/** O controle vai de 0 (batente da esquerda) a 1 (batente da direita); no meio, reto. Positivo na conta é para a esquerda. */
export const RETO = 0.5, deltaDe = (m: number) => (1 - 2 * m) * D_MAX;
export interface EstadoDir { delta: number; /** no chão, em metros. */ trail: number; queda: number; /** contato do pneu e ponto em que o eixo de direção fura o chão (m, a partir do contato com a roda reta: frente, esquerda). */ contato: [number, number]; eixo: [number, number] }
export function estadoDir(m: number): EstadoDir { const delta = deltaDe(m), e = esterco(geo, delta); return { delta, trail: e.trailSolo, queda: e.queda, contato: [e.contato[0], e.contato[1]], eixo: [e.eixoNoSolo[0], e.eixoNoSolo[1]] }; }
export const TRAIL_RETO = estadoDir(RETO).trail, TRAIL_FIM = estadoDir(1).trail;

// ---------- Folga da porca ----------
export type Folga = 'certa' | 'frouxa' | 'apertada';
/** Os dois testes do manual: um toque no guidão, com a roda no ar, e empurrar e puxar o garfo. */
export type Teste = '' | 'toque' | 'puxa';
export const FOLGAS: [Folga, string][] = [['certa', 'Folga certa'], ['frouxa', 'Porca frouxa'], ['apertada', 'Porca apertada demais']];
/** Segundos de cada teste, com a espera no fim; depois ele recomeça. */
export const DURA: Record<Exclude<Teste, ''>, number> = { toque: 4.6, puxa: 1.7 };
const liso = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
/** Até onde o guidão vai sozinho, do meio (0) ao batente (1). Ilustração. */
export const ATE: Record<Folga, number> = { certa: 1, frouxa: 1, apertada: 0.16 };
/** O toque: o guidão sai do meio. Livre, ganha velocidade e chega ao batente; preso, para no caminho. */
export const noToque = (t: number, f: Folga) => { const x = t % DURA.toque; return RETO + 0.5 * ATE[f] * (f === 'apertada' ? liso((x - 0.5) / 0.9) : Math.pow(Math.max(0, Math.min(1, (x - 0.5) / 1.9)), 2)); };
/** Empurrar e puxar: a inclinação da coluna (rad). Só balança com a porca frouxa: vai de um lado ao outro depressa e bate. */
export const noPuxa = (t: number, f: Folga) => (f === 'frouxa' ? BALANCA * Math.max(-1, Math.min(1, 2.6 * Math.sin((2 * Math.PI * t) / DURA.puxa))) : 0);

/** Só com o rolamento de cima, a coluna tomba até o tubo e volta (rad). `t`: segundos desde que o de baixo saiu. */
export const noTomba = (t: number) => -TOMBA * Math.max(0, Math.min(1, 1.7 * Math.sin((2 * Math.PI * Math.max(0, t - 0.8)) / 3.4)));

export const ONDE = (m: number) => { const g = graus(Math.abs(deltaDe(m))); return g < 0.3 ? 'reto' : `${num(g, 0)}° para a ${m > RETO ? 'direita' : 'esquerda'}${g > graus(D_MAX) - 0.3 ? ', no batente' : ''}`; };
export const SENTE: Record<Folga, string> = {
  certa: '<strong>Folga certa.</strong> Com a roda no ar, um toque leve no guidão o leva sozinho até o batente, dos dois lados. Ao empurrar e puxar o garfo, nada bate.',
  frouxa: '<strong>Porca frouxa.</strong> As pistas se afastam, e a coluna balança dentro do tubo. Você sente um toque seco nas mãos ao frear, em buracos e ao empurrar e puxar o garfo.',
  apertada: '<strong>Porca apertada demais.</strong> As pistas espremem as esferas. O guidão prende, não vai sozinho até o batente, e a moto fica difícil de manter reta. Com o tempo, as esferas marcam as pistas.',
};
export function leituras(m: number): [string, string][] {
  const e = estadoDir(m), d = Math.abs(e.delta);
  return [['Guidão', ONDE(m)], ['Roda no chão', `${num(graus(Math.abs(anguloNoSolo(geo.caster, e.delta))), 1)}°`], ['Raio de giro', d > 0.01 ? `${num(Math.abs(raioDeGiro(ENTRE, geo.caster, e.delta)), 2)} m` : 'reto'], ['Trail no chão', mm(e.trail, 1)], ['A frente desce', mm(e.queda, 1)]];
}
export function valorDaPeca(id: string, m: number, f: Folga): string | null {
  const e = estadoDir(m);
  switch (id) {
    case 'direcao.guidao': case 'direcao.coluna': return `virado ${ONDE(m)}`.replace('virado reto', 'reto');
    case 'direcao.mesa_inferior': return Math.abs(e.delta) > D_MAX - 0.006 ? 'o ressalto encosta no quadro: fim do giro' : 'o ressalto está longe do quadro';
    case 'direcao.rolamentos': return f === 'certa' ? 'pistas encostadas nas esferas, sem apertar' : f === 'frouxa' ? 'as pistas de cima se afastaram (exagerado no desenho)' : 'esferas espremidas entre as pistas';
    case 'p27.11': return f === 'certa' ? 'no ponto' : f === 'frouxa' ? 'frouxa' : 'apertada demais';
    case 'roda.d': return `trail no chão: ${mm(e.trail)}`;
    default: return null;
  }
}
