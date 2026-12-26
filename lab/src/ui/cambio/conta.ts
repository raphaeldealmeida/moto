// O câmbio que trabalha na página do molde: quando cada marcha entra, por onde a força passa e o que a tela diz. Tudo sai das contas de
// ../../pecas/cambio-viva.ts, as mesmas da versão anterior da página. Puro, sem tela: o teste roda igual.
import { ALVO, Caixa, CAMINHO, curso, CURSO, DENTES, DURACAO, ETAPAS, FINAL, kmh, PAR_X, POSICAO, PRENDE, PRIMARIA, relacao, SEQUENCIA, total, VAO, type Desliza, type Marcha, type Par } from '../../pecas/cambio-viva';
import { num } from '../comum';

export const GRAUS = Math.PI / 180, VOLTA = 2 * Math.PI, RPM0 = 4000, PARES: Par[] = [1, 2, 3, 4, 5, 6];
export const resto = (x: number, m = VOLTA) => ((x % m) + m) % m;
export const nomeMarcha = (m: Marcha) => (m ? `${m}ª` : 'neutro');
/** Uma cópia que anda sozinha, para saber o que vai acontecer. */
const copia = (c: Caixa): Caixa => Object.assign(Object.create(Caixa.prototype) as Caixa, c, { troca: c.troca && { ...c.troca }, fila: [...c.fila] });

export class Movimento {
  rpm = RPM0; /** quantas vezes mais devagar. */ lenta = 250; caixa: Caixa;
  /** Trocas aceleradas, no caminho entre dois passos: quantas vezes mais depressa. */ private pressa = 0;
  constructor(m: Marcha = 0) { this.caixa = new Caixa(m); }
  /** Giro do eixo de entrada na tela (rad/s). */
  get wE() { return ((this.rpm / PRIMARIA) * Math.PI) / 30 / this.lenta; }
  get trocando() { return !!this.caixa.troca || this.caixa.fila.length > 0; }
  /** Para onde a marcha vai, com tudo o que foi pedido. */
  get destino(): Marcha { return this.caixa.fila.at(-1) ?? this.caixa.troca?.para ?? this.caixa.marcha; }
  /** Vai até a marcha em `s` segundos, pelas mesmas trocas, sem salto. */
  corre(m: Marcha, s: number) {
    const c = this.caixa; if (m === c.marcha && !c.troca) { c.fila = []; this.pressa = 0; return; }
    if (!c.troca) c.passo(0, 1e-4); c.pede(m); this.pressa = Math.max(1, ((c.fila.length + (c.troca ? 1 - c.troca.t : 0)) * DURACAO) / s);
  }
  /** Anda `dt` segundos. `ritmo`: a troca, mais depressa ou mais devagar; `giro`: fração do giro do motor. */
  passo(dt: number, ritmo = 1, giro = 1) {
    if (!this.trocando) this.pressa = 0;
    if (this.pressa) { this.caixa.passo(dt * this.pressa, (this.wE * giro) / this.pressa); if (!this.trocando) { this.pressa = 0; this.caixa.passo(0, this.wE * giro); } return; }
    const q = this.caixa.troca || this.caixa.fila.length ? ritmo : 1; this.caixa.passo(dt * q, this.wE * giro);
  }
  /** Quanto a engrenagem solta do par `m` vai ficar girada em relação ao eixo dela, se a troca começar daqui a `t` segundos. */
  previsto(m: Par, t = 0): number {
    const c = copia(this.caixa); for (let i = 0; i < t * 60; i++) c.passo(1 / 60, this.wE); c.pede(m); for (let i = 0; i < 3000 && (c.troca || c.fila.length); i++) c.passo(1 / 60, this.wE); return entreEles(m, c.A, c.B);
  }
}
/** Giro da engrenagem solta do par `m` menos o do eixo em que ela roda (rad). */
export const entreEles = (m: Par, A: number, B: number) => (m <= 4 ? -A / relacao(m) - B : -B * relacao(m) - A);

/** A peça que desliza agora (ou a que prende a marcha de agora), e a marcha que ela solta ou prende. */
export function quemAnda(c: Caixa): { peca: Desliza; k: Par; sai: boolean } | null {
  const T = c.troca; if (!T) return c.marcha ? { peca: PRENDE[c.marcha], k: c.marcha, sai: false } : null;
  const sai = !!T.de && (T.t < (ETAPAS[1] + ETAPAS[2]) / 2 || !T.para), k = (sai ? T.de : T.para) as Par; return k ? { peca: PRENDE[k], k, sai } : null;
}
export const garfoDe = (d: Desliza) => ({ s6: 'garfo_6', s5: 'garfo_5', e34: 'garfo_34' })[d];

// ---------- A força, do eixo de entrada ao pinhão ----------
/** Onde (X, mm) ela larga o eixo de entrada e onde pega o de saída, em cada marcha. */
export const LARGA: Record<Par, number> = { 1: 13.5, 2: PAR_X[2] + 3, 3: PAR_X[3], 4: PAR_X[4], 5: 57, 6: 57 }, ONDE: Record<Desliza, number> = { s6: 30, e34: 57, s5: 88 };
export const COMECO = -90, FIM = 170;
export const PEGA = (k: Par) => ONDE[k <= 4 ? PRENDE[k] : k === 5 ? 's5' : 's6'];
/** `entra`: até que X o eixo de entrada está aceso; `sai`: de `pega` até que X está o de saída; `pecas`: quanto cada uma já acendeu (0 a 1). */
export interface Forca { entra: number; pega: number; sai: number; pecas: Record<string, number> }
const VEL = 95, POR_PECA = 0.45;
export function forcaEm(k: Par, t: number): Forca {
  const meio = CAMINHO[k].slice(1, -2), t1 = (LARGA[k] - COMECO) / VEL, pega = PEGA(k), t2 = t1 + meio.length * POR_PECA, u = (x: number) => Math.max(0, Math.min(1, x));
  const pecas: Record<string, number> = {}; meio.forEach((n, i) => { pecas[n] = u((t - t1 - i * POR_PECA) / POR_PECA); }); const sai = pega + Math.max(0, t - t2) * VEL; pecas.pinhao = u((sai - 146) / 20);
  return { entra: Math.min(LARGA[k], COMECO + Math.max(0, t) * VEL), pega, sai: Math.min(FIM, sai), pecas };
}
/** Segundos até a força sair pelo pinhão. */
export const CHEGA = (k: Par) => (LARGA[k] - COMECO) / VEL + (CAMINHO[k].length - 3) * POR_PECA + (FIM - PEGA(k)) / VEL;

// ---------- A troca, do pedal à engrenagem ----------
/** Na ordem em que o empurrão chega. */
export const ELOS = ['pedal', 'haste', 'eixo', 'unha', 'tambor', 'garfo', 'engrenagem'] as const;
export type Elo = (typeof ELOS)[number];
const some = (t: number) => 1 - Math.max(0, Math.min(1, (t - ETAPAS[3]) / 0.05));
/** Quanto cada elo está empurrando (0 a 1). Os quatro primeiros, enquanto o pé move o pedal; o tambor, quando a unha o alcança; o garfo e a engrenagem, enquanto o sulco os leva. */
export function empurrao(c: Caixa): Record<Elo, number> {
  const T = c.troca, out = Object.fromEntries(ELOS.map((e) => [e, 0])) as Record<Elo, number>; if (!T) return out; const f = some(T.t);
  (['pedal', 'haste', 'eixo', 'unha'] as const).forEach((e, i) => { out[e] = f * Math.max(0, Math.min(1, (T.t - 0.006 - i * 0.026) / 0.02)); });
  out.tambor = f * Math.max(0, Math.min(1, (T.t - ETAPAS[0]) / 0.02));
  const q = quemAnda(c); if (q) { const anda = Math.abs(curso(q.peca, c.fi) - curso(q.peca, T.t < ETAPAS[2] ? T.f0 : T.meio)); out.garfo = f * Math.min(1, anda / 0.25); out.engrenagem = f * Math.max(0, Math.min(1, (anda - 0.3) / 0.4)); }
  return out;
}

// ---------- O que a tela diz (os mesmos textos e números da versão anterior) ----------
export const x1 = (v: number) => num(v, v < 10 ? 2 : 1);
export function frase(c: Caixa): string {
  const m = c.levando, T = c.troca;
  return T ? (T.t < ETAPAS[0] ? 'Com o manete apertado, a força de giro para de passar, e as garras ficam livres para sair.' : T.t < ETAPAS[1] ? `O tambor gira${T.de ? ` e a engrenagem que prendia a ${nomeMarcha(T.de)} sai` : ''}.` : T.t < ETAPAS[2] ? 'Nenhuma marcha está presa. As janelas da próxima engrenagem passam na frente das garras, até uma casar.' : T.t < ETAPAS[3] ? (T.para ? `As garras entram e prendem a ${nomeMarcha(T.para)}.` : 'Neutro: todas as garras estão fora.') : 'O pedal volta sozinho, pela mola, e o manete é solto.')
    : m ? `Em ${m}ª: ${x1(relacao(m))} voltas do eixo de entrada para cada volta do eixo de saída.` : 'Neutro: nenhuma garra encaixada. O eixo de entrada gira e o de saída fica parado.';
}
export function leituras(m: Movimento): [string, string][] {
  const k = m.caixa.levando;
  return [['Motor', `${num(m.rpm, 0)} voltas/min`], ['Motor para o eixo de entrada', `${x1(PRIMARIA)} para 1`], ['Câmbio', k ? `${x1(relacao(k))} para 1, em ${k}ª` : 'nada passa'], ['Eixo de saída para a roda', `${x1(FINAL)} para 1`], ['Total, do motor à roda', k ? `${x1(total(k))} para 1, em ${k}ª` : 'nada passa'], ['Velocidade nesta marcha', k ? `${num(kmh(k, m.rpm), 0)} km/h, em ${k}ª` : 'a roda está solta do motor']];
}
/** Giro de verdade dos dois eixos (voltas por minuto). */
export const rpmDosEixos = (m: Movimento) => { const g = m.caixa.giro; return { entrada: (g.entrada * m.lenta * 30) / Math.PI, saida: (g.saida * m.lenta * 30) / Math.PI }; };
const QUEM: Record<Desliza, string> = { s6: 'a 6ª da saída', s5: 'a 5ª da saída', e34: 'a dupla 3ª e 4ª da entrada' };
export const NOME_CURTO: Record<Desliza, string> = { s6: '6ª da saída', s5: '5ª da saída', e34: '3ª e 4ª da entrada' };
export function cartoes(m: Movimento): [string, string][] {
  const c = m.caixa, k = c.levando, T = c.troca, q = quemAnda(c), g = rpmDosEixos(m);
  return [
    [k ? `${k}ª marcha: par de ${DENTES[k][0]} e ${DENTES[k][1]} dentes` : T ? `Indo para ${T.para ? `a ${T.para}ª` : 'o neutro'}` : 'Neutro', `${k ? `${x1(relacao(k))} voltas viram 1` : 'nenhum par preso'}<br><small>do eixo de entrada para o de saída</small>`],
    ['Eixo de entrada / eixo de saída', `${num(g.entrada, 0)} / ${num(g.saida, 0)}<br><small>voltas por minuto; na tela, ${m.lenta} vezes mais devagar</small>`],
    [T ? `Trocando: ${nomeMarcha(T.de)} para ${nomeMarcha(T.para)}` : 'Agora', `${T ? `tambor em ${num(c.fi, 0)}°` : c.marcha ? `${c.marcha}ª marcha` : 'neutro'}<br><small>${T ? (T.sobe > 0 ? 'pedal puxado para cima' : 'pedal empurrado para baixo') : 'pedal parado'}</small>`],
    [T ? 'Quem desliza agora' : 'Quem deslizou', `${q ? QUEM[q.peca] : 'todas no meio'}<br><small>${q ? `${q.sai ? 'para soltar' : 'para prender'} a ${q.k}ª${T ? '' : '; já chegou ao lugar'}` : 'nenhuma prende'}</small>`],
    [k ? `${k}ª: a força de giro na roda` : 'A força de giro na roda', k ? `${x1(total(k))} vezes a do motor<br><small>só o câmbio: ${x1(relacao(k))}; sem contar o atrito</small>` : 'nenhuma: nada passa'],
  ];
}
/** A garra e a janela do par `k`: quanto falta, ou quanto entrou (mm). */
export function garra(c: Caixa, k: Par): { entrou: number; falta: number } { const d = curso(PRENDE[k], c.fi) * ALVO[PRENDE[k]][k]!; return { entrou: Math.max(0, d - VAO), falta: Math.max(0, VAO - d) }; }
export const ENTRADA_TOTAL = CURSO - VAO;
export function valorDaPeca(id: string, m: Movimento): string | null {
  const c = m.caixa, g = rpmDosEixos(m), k = c.levando, q = quemAnda(c), DESLIZA: Record<string, Desliza> = { 'p08.8': 'e34', 'p08.23': 's6', 'p08.18': 's5' }, SOLTA: Record<string, Par> = { 'p08.25': 1, 'p08.16': 2, 'p08.20': 3, 'p08.22': 4, 'p08.9': 5, 'p08.5': 6 };
  if (id === 'cambio.eixo_entrada' || id === 'p08.10') return `${num(g.entrada, 0)} voltas por minuto`;
  if (id === 'cambio.eixo_saida' || id === 'trans.pinhao') return g.saida < 1 ? 'parado' : `${num(g.saida, 0)} voltas por minuto`;
  if (DESLIZA[id]) { const p = DESLIZA[id], x = curso(p, c.fi); return `${Math.abs(x) < 0.05 ? 'no meio: não prende nenhuma' : `andou ${num(Math.abs(x), 1)} mm de lado (suposto)`}${!c.troca && q?.peca === p ? `; prende a ${q.k}ª` : ''}`; }
  if (SOLTA[id]) return k === SOLTA[id] ? `presa: leva a força da ${k}ª` : 'solta: gira sem levar força';
  if (id === 'p09.1' || id === 'p09.5') return `em ${num(c.fi, 0)}°: ${c.troca ? 'girando' : nomeMarcha(c.marcha)}`;
  if (/^p10\.(1|2|4|10)$/.test(id)) return c.troca && c.troca.t < 1 ? (c.troca.sobe > 0 ? 'pedal puxado para cima' : 'pedal empurrado para baixo') : 'parado, no meio';
  return null;
}

// ---------- O controle sob a cena ----------
/** Lugar de cada marcha no controle (0 a 1): o do tambor. */
export const LUGAR = (m: Marcha) => POSICAO[m] / 300;
export const maisPerto = (x: number): Marcha => SEQUENCIA.reduce((a, b) => (Math.abs(LUGAR(b) - x) < Math.abs(LUGAR(a) - x) ? b : a));
