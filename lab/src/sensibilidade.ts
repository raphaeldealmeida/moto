// Sensibilidade um fator por vez (plano v8: antes de qualquer Monte Carlo) e a regra de validação de docs/margens.md.
// Para cada experimento, uma saída principal. Cada fato usado anda até a ponta de baixo e a de cima da sua faixa,
// um de cada vez, com os outros na base. A faixa do modelo combina os desvios pela raiz da soma dos quadrados
// (erros independentes) e, para comparação, pela soma direta (pior caso).
import { experimentos, fato } from './fatos';
import { carga } from './modelos/carga';
import { cadeiaFreio, distanciaParada, limitesFrenagem } from './modelos/freio';
import { cadeiaTorque, interpolar } from './modelos/trem';
import { arrancada, calibrarCda } from './modelos/aceleracao';
import { frenagemRoda } from './modelos/roda';
import { faixaEstavel } from './modelos/whipple';
import { mergulho } from './modelos/direcao';
import { ABS_DIDATICO, cgTotal, configTeste, corpos, curvaTorque, entradaAceleracao, entradaCadeia, entradaMergulho, entradaRoda, geoDirecao, trem, valor, whippleNs200, type Subst } from './parametros';

export interface Saida {
  rotulo: string;
  unidade: string;
  casas: number;
  f: (s: Subst) => number;
  /** Fato publicado usado para validar esta saída (comparado com a faixa do modelo). */
  valida?: string;
  /** Fatos que não entram: recalibrados dentro da própria saída, ou fora do alcance da saída. */
  excluir?: string[];
  /** Simulação pesada: a página calcula aos poucos. */
  pesada?: boolean;
}

const G = () => valor('const.g');

export const SAIDAS: Record<string, Saida> = {
  E001: {
    rotulo: 'Carga na roda dianteira numa freada de 0,7 g', unidade: 'N', casas: 0,
    f: (s) => carga({ g: G(), L: valor('moto.entre_eixos', s), corpos: corpos(s), ax: -0.7 * G() }).FzDiant,
  },
  E002: {
    rotulo: 'Força de frenagem no pneu com 100 N nos dedos', unidade: 'N', casas: 0,
    f: (s) => cadeiaFreio(entradaCadeia(100, s)).forcaPneu,
  },
  E003: {
    rotulo: 'Distância de 80 a 0 km/h, os dois freios no limite', unidade: 'm', casas: 2, valida: 'teste.frenagem_80_0',
    f: (s) => {
      const cg = cgTotal(s);
      const lim = limitesFrenagem({ g: G(), L: valor('moto.entre_eixos', s), x: cg.x, h: cg.h, mu: valor('pneu.mu_pico_seco', s) });
      return distanciaParada(80 / 3.6, lim.dAmbos, valor('freio.tempo_subida', s)).distancia;
    },
  },
  E004: {
    rotulo: 'Força no pneu traseiro em 1ª a 8.000 rpm', unidade: 'N', casas: 0,
    f: (s) => { const w = (8000 * Math.PI) / 30; return cadeiaTorque(trem(s), 1, interpolar(curvaTorque(s), w), w).forcaPneu; },
  },
  E005: {
    rotulo: '0 a 100 km/h na moto do teste (carburada, 145 kg), com o CdA recalibrado pela velocidade máxima a cada variação', unidade: 's', casas: 2, valida: 'teste.zero_a_cem', pesada: true,
    // A massa e a coroa da BR não entram: a validação roda na moto testada (configTeste).
    excluir: ['aero.cda', 'moto.massa_ordem_de_marcha', 'trans.final'],
    f: (s) => {
      const e = entradaAceleracao(configTeste(s), { trocaEm: 'otima', tMax: 40 });
      return arrancada({ ...e, cda: calibrarCda(e, valor('teste.velocidade_maxima', s)) }).t100;
    },
  },
  E006: {
    rotulo: 'Distância de 80 a 0 km/h só com o dianteiro, 300 N nos dedos, sem ABS', unidade: 'm', casas: 2, pesada: true,
    excluir: ['pneu.mu_pico_molhado'],
    f: (s) => frenagemRoda(entradaRoda(300, 80 / 3.6, s, { abs: null })).distancia,
  },
  E007: {
    rotulo: 'A mesma freada com o ABS didático', unidade: 'm', casas: 2, pesada: true,
    excluir: ['pneu.mu_pico_molhado'],
    f: (s) => frenagemRoda(entradaRoda(300, 80 / 3.6, s, { abs: ABS_DIDATICO })).distancia,
  },
  E008: {
    rotulo: 'Velocidade em que a moto fica estável sem piloto (início da faixa)', unidade: 'm/s', casas: 2,
    f: (s) => faixaEstavel(whippleNs200(s), 30)?.vWeave ?? NaN,
  },
  E009: {
    rotulo: 'Trail numa freada de 1 g (garfo comprimido)', unidade: 'mm', casas: 1,
    excluir: ['dir.esterco_max'],
    f: (s) => mergulho(geoDirecao(s), valor('moto.entre_eixos', s), entradaMergulho(G(), s).c).trail * 1000,
  },
};

export interface Barra { id: string; nome: string; status: string; baixo: number; alto: number; vBaixo: number; vAlto: number }
export interface Tornado {
  exp: string; base: number; barras: Barra[];
  faixaRss: [number, number]; faixaSoma: [number, number];
  validacao?: { id: string; valor: number; faixaPublicada: [number, number]; dentro: boolean; sobrepoe: boolean };
}

/** Fatos que entram na sensibilidade de um experimento: os do experimento com faixa de verdade, menos constantes e dados de teste. */
export function fatosVariaveis(exp: string): string[] {
  const x = experimentos.find((e) => e.id === exp)!;
  const fora = new Set([...(SAIDAS[exp].excluir ?? []), ...x.calibra, ...x.valida]);
  return x.fatos.filter((id) => {
    const f = fato(id);
    return !fora.has(id) && !id.startsWith('const.') && !f.uso && f.faixa[1] > f.faixa[0];
  });
}

/** Uma barra do tornado (dois cálculos). Separado para a página poder calcular aos poucos. */
export function barra(exp: string, id: string): Barra {
  const f = fato(id), sa = SAIDAS[exp];
  const vBaixo = sa.f({ [id]: f.faixa[0] }), vAlto = sa.f({ [id]: f.faixa[1] });
  return { id, nome: f.nome, status: f.status, baixo: f.faixa[0], alto: f.faixa[1], vBaixo, vAlto };
}

/** Junta as barras: ordena pelo tamanho do efeito, calcula as faixas e o veredito da validação. */
export function montarTornado(exp: string, base: number, barras: Barra[]): Tornado {
  const ord = [...barras].sort((a, b) => Math.max(Math.abs(b.vBaixo - base), Math.abs(b.vAlto - base)) - Math.max(Math.abs(a.vBaixo - base), Math.abs(a.vAlto - base)));
  let somaMais = 0, somaMenos = 0, qMais = 0, qMenos = 0;
  for (const b of ord) {
    const dMais = Math.max(0, b.vBaixo - base, b.vAlto - base);
    const dMenos = Math.max(0, base - b.vBaixo, base - b.vAlto);
    somaMais += dMais; somaMenos += dMenos; qMais += dMais * dMais; qMenos += dMenos * dMenos;
  }
  const t: Tornado = {
    exp, base, barras: ord,
    faixaRss: [base - Math.sqrt(qMenos), base + Math.sqrt(qMais)],
    faixaSoma: [base - somaMenos, base + somaMais],
  };
  const vid = SAIDAS[exp].valida;
  if (vid) {
    const f = fato(vid);
    const dentro = f.valor >= t.faixaRss[0] && f.valor <= t.faixaRss[1];
    const sobrepoe = f.faixa[1] >= t.faixaRss[0] && f.faixa[0] <= t.faixaRss[1];
    t.validacao = { id: vid, valor: f.valor, faixaPublicada: f.faixa, dentro, sobrepoe };
  }
  return t;
}

export function tornado(exp: string): Tornado {
  const base = SAIDAS[exp].f({});
  return montarTornado(exp, base, fatosVariaveis(exp).map((id) => barra(exp, id)));
}

// ---------- Monte Carlo (regras em docs/margens.md, escritas antes de rodar) ----------

/** Gerador mulberry32: pequeno, rápido e igual em qualquer navegador para a mesma semente. */
export function gerador(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sorteio triangular: mínimo e máximo nas pontas da faixa, moda no valor de base. */
export function triangular(u: number, min: number, moda: number, max: number): number {
  if (max <= min) return moda;
  const c = (moda - min) / (max - min);
  return u < c ? min + Math.sqrt(u * (max - min) * (moda - min)) : max - Math.sqrt((1 - u) * (max - min) * (max - moda));
}

const inteiro = (id: string) => {
  const f = fato(id);
  return Number.isInteger(f.valor) && Number.isInteger(f.faixa[0]) && Number.isInteger(f.faixa[1]) && f.unidade === '1';
};

export function sortear(exp: string, rnd: () => number): Subst {
  const s: Subst = {};
  for (const id of fatosVariaveis(exp)) {
    const f = fato(id);
    const v = triangular(rnd(), f.faixa[0], f.valor, f.faixa[1]);
    s[id] = inteiro(id) ? Math.round(v) : v;
  }
  return s;
}

export const SEMENTE = 2026;
export const nAmostras = (exp: string) => (SAIDAS[exp].pesada ? 300 : 2000);

export interface MonteCarlo { exp: string; valores: number[]; p5: number; p50: number; p95: number; media: number; invalidos: number }

export function percentil(ordenados: number[], q: number): number {
  const i = q * (ordenados.length - 1), a = Math.floor(i), b = Math.ceil(i);
  return ordenados[a] + (ordenados[b] - ordenados[a]) * (i - a);
}

export function resumirMc(exp: string, valores: number[]): MonteCarlo {
  const ok = valores.filter(Number.isFinite).sort((x, y) => x - y);
  return {
    exp, valores: ok, invalidos: valores.length - ok.length,
    p5: percentil(ok, 0.05), p50: percentil(ok, 0.5), p95: percentil(ok, 0.95),
    media: ok.reduce((a, b) => a + b, 0) / ok.length,
  };
}

/** Monte Carlo inteiro de uma vez (testes e experimentos rápidos). A página calcula aos poucos com sortear(). */
export function monteCarlo(exp: string, n = nAmostras(exp), semente = SEMENTE): MonteCarlo {
  const rnd = gerador(semente);
  const vals: number[] = [];
  for (let i = 0; i < n; i++) vals.push(SAIDAS[exp].f(sortear(exp, rnd)));
  return resumirMc(exp, vals);
}
