// Sensibilidade um fator por vez (plano v8: antes de qualquer Monte Carlo) e a regra de validação de docs/margens.md.
// Para cada experimento, uma saída principal. Cada fato usado anda até a ponta de baixo e a de cima da sua faixa,
// um de cada vez, com os outros na base. A faixa do modelo combina os desvios pela raiz da soma dos quadrados
// (erros independentes) e, para comparação, pela soma direta (pior caso).
import { experimentos, fato, type Distribuicao } from './fatos';
import { carga } from './modelos/carga';
import { cadeiaFreio, distanciaParada, limitesFrenagem } from './modelos/freio';
import { cadeiaTorque, interpolar } from './modelos/trem';
import { arrancada, calibrarCda } from './modelos/aceleracao';
import { frenagemRoda } from './modelos/roda';
import { faixaEstavel } from './modelos/whipple';
import { mergulho } from './modelos/direcao';
import { simular as simularArfagem } from './modelos/arfagem';
import { modos as modosMoto3d } from './modelos/moto3d';
import { consumo, rotInicio } from './modelos/eletrica';
import { resumo as resumoEmbreagem } from './modelos/embreagem';
import { resumo as resumoCiclo } from './modelos/ciclo';
import { resumo as resumoCorrente } from './modelos/corrente';
import { equilibrioSemVentoinha } from './modelos/arrefecimento';
import { resumo as resumoOleo } from './modelos/lubrificacao';
import { pedalParaTravar } from './modelos/freio';
import { resumo as resumoConsumo } from './modelos/consumo';
import { ABS_DIDATICO, cgTotal, configTeste, corpos, curvaTorque, entradaAceleracao, entradaCadeia, entradaArfagem, entradaArrefecimento, entradaCiclo, entradaConsumo, entradaOleo, entradaPedal, entradaCorrente, entradaEletrica, entradaEmbreagem, entradaMergulho, entradaMoto3d, entradaRoda, geoDirecao, trem, valor, whippleNs200, type Subst } from './parametros';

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
  /** Segunda saída validada com os mesmos fatos variáveis (ex.: 0 a 60 da E005). Com `acima`, o publicado é um limite
   *  de baixo: passa se toda a faixa RSS ficar acima dele (E018, P07). */
  extra?: { rotulo: string; valida: string; f: (s: Subst) => number; acima?: boolean; escala?: number };
}

const G = () => valor('const.g');

/** A arrancada da moto do teste, com o CdA recalibrado. Guarda a última: o 0 a 100 e o 0 a 60 saem da mesma simulação. */
let ultimaArrancada: { chave: string; r: ReturnType<typeof arrancada> } | null = null;
function arrancadaTeste(s: Subst) {
  const chave = JSON.stringify(s);
  if (ultimaArrancada?.chave === chave) return ultimaArrancada.r;
  const e = entradaAceleracao(configTeste(s), { trocaEm: 'otima', tMax: 40 });
  const r = arrancada({ ...e, cda: calibrarCda(e, valor('teste.velocidade_maxima', s)) });
  ultimaArrancada = { chave, r };
  return r;
}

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
    // Fatos da seção "Outras perguntas" (P11.1, inércia no corte): não mexem na força no pneu; a página calcula a faixa deles.
    excluir: ['motor.rot_limite', 'motor.massa_pistao', 'motor.massa_biela', 'motor.fracao_biela_alternada', 'motor.pressao_pico', 'motor.vp_media_serie_max'],
    f: (s) => { const w = (8000 * Math.PI) / 30; return cadeiaTorque(trem(s), 1, interpolar(curvaTorque(s), w), w).forcaPneu; },
  },
  E005: {
    rotulo: '0 a 100 km/h na moto do teste (carburada, 145 kg), com o CdA recalibrado pela velocidade máxima a cada variação', unidade: 's', casas: 2, valida: 'teste.zero_a_cem', pesada: true,
    // A massa e a coroa da BR não entram: a validação roda na moto testada (configTeste).
    excluir: ['aero.cda', 'moto.massa_ordem_de_marcha', 'trans.final'],
    f: (s) => arrancadaTeste(s).t100,
    extra: {
      rotulo: '0 a 60 km/h na moto do teste (Autocar India)', valida: 'teste.zero_a_sessenta',
      f: (s) => arrancadaTeste(s).t60,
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
  E010: {
    rotulo: 'Agachamento traseiro 1,2 s depois de soltar a embreagem em 1ª (negativo: a traseira sobe)', unidade: 'mm', casas: 1,
    pesada: true,
    f: (s) => simularArfagem(entradaArfagem('arrancada', s, 150, { tFim: 1.5, amostra: 3000 })).resumo.compTFim * 1000,
  },
  E012: {
    rotulo: 'Rotação em que a bateria começa a carregar, com o farol ligado (o manual espera 14,4 V a 1500 rpm)', unidade: 'rpm', casas: 0,
    excluir: ['eletrica.farol_led'],   // só entra na comparação com a H4 (P59)
    f: (s) => (rotInicio(entradaEletrica(s), consumo(entradaEletrica(s), true, false)) * 30) / Math.PI,
  },
  E013: {
    rotulo: 'Margem da embreagem no limite de desgaste (capacidade ÷ torque do motor na embreagem; abaixo de 1, patina)', unidade: '×', casas: 2,
    excluir: ['motor.torque_max', 'trans.primaria'],
    f: (s) => resumoEmbreagem(entradaEmbreagem(s)).margemLimite,
  },
  E014: {
    rotulo: 'Potência máxima prevista pelo ciclo (sem nenhum dado de potência da moto)', unidade: 'W', casas: 0, valida: 'motor.potencia_max',
    f: (s) => resumoCiclo(entradaCiclo(s)).potenciaMax,
    extra: { rotulo: 'torque máximo previsto pelo ciclo', valida: 'motor.torque_max', f: (s) => resumoCiclo(entradaCiclo(s)).torqueMax },
  },
  E015: {
    rotulo: 'Sobra de corrente no ponto mais apertado do curso (negativo: a corrente teria de esticar)', unidade: 'mm', casas: 1,
    f: (s) => resumoCorrente(entradaCorrente(s)).excessoMin * 1000,
  },
  E016: {
    rotulo: 'Força no pedal para travar a roda traseira (sem ABS; referência: 100 a 400 N num pé)', unidade: 'N', casas: 0,
    excluir: ['freio.forca_pe_confortavel'],
    f: (s) => { const e = entradaPedal(s); return pedalParaTravar(cadeiaFreio(e.cadeia), e.g, e.L, e.x, e.h, e.mu).forcaPe; },
  },
  E017: {
    rotulo: 'Temperatura de equilíbrio parado em marcha lenta, sem a ventoinha (ela liga a 98 °C; alerta a 115 °C)', unidade: '°C', casas: 1,
    f: (s) => equilibrioSemVentoinha(entradaArrefecimento(s)) - 273.15,
  },
  E018: {
    rotulo: 'Pressão do óleo quente (110 °C) em marcha lenta', unidade: 'kPa', casas: 1,
    excluir: ['oleo.pressao_alerta'],
    f: (s) => resumoOleo(entradaOleo(s)).pressaoQuente / 1000,
    // P07: no topo da janela do ícone (60 °C, 3500 rpm), um motor saudável fica acima dos 0,9 bar (regra em docs/margens.md).
    extra: { rotulo: 'pressão a 60 °C e 3500 rpm, contra o limite de 0,9 bar do ícone (motor saudável não pisca)', valida: 'oleo.pressao_alerta', acima: true, escala: 1e-3, f: (s) => resumoOleo(entradaOleo(s)).pressaoJanela / 1000 },
  },
  E019: {
    rotulo: 'Consumo na estrada, na moto testada (m/m³: 41,1 km/l = 41.100.000)', unidade: 'm/m³', casas: 0, valida: 'teste.consumo_estrada', pesada: true,
    excluir: ['aero.cda', 'moto.massa_ordem_de_marcha', 'trans.final', 'moto.tanque'],
    f: (s) => resumoConsumo(entradaConsumo(s)).economia,
  },
  E011: {
    rotulo: 'Crescimento do wobble (guidão) a 130 km/h, de mãos soltas (acima de zero: o guidão balança sozinho)', unidade: '1/s', casas: 2,
    pesada: true,
    f: (s) => modosMoto3d(entradaMoto3d(s), 130 / 3.6).wobble!.re,
  },
};

export interface Barra { id: string; nome: string; status: string; baixo: number; alto: number; vBaixo: number; vAlto: number }
export interface Tornado {
  exp: string; base: number; barras: Barra[];
  faixaRss: [number, number]; faixaSoma: [number, number];
  /** `acima`: o publicado é um limite de baixo; dentro = toda a faixa acima dele, sobrepoe = a faixa cruza o limite. */
  validacao?: { id: string; valor: number; faixaPublicada: [number, number]; dentro: boolean; sobrepoe: boolean; acima?: boolean };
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
export function montarTornado(exp: string, base: number, barras: Barra[], valida = SAIDAS[exp].valida, acima = false, escala = 1): Tornado {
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
  const vid = valida;
  if (vid) {
    const f = fato(vid);
    if (acima) {
      const v = f.valor * escala;     // o fato na unidade da saída
      t.validacao = { id: vid, valor: v, faixaPublicada: [f.faixa[0] * escala, f.faixa[1] * escala], dentro: t.faixaRss[0] > v, sobrepoe: t.faixaRss[0] <= v && t.faixaRss[1] >= v, acima };
      return t;
    }
    const dentro = f.valor >= t.faixaRss[0] && f.valor <= t.faixaRss[1];
    const sobrepoe = f.faixa[1] >= t.faixaRss[0] && f.faixa[0] <= t.faixaRss[1];
    t.validacao = { id: vid, valor: f.valor, faixaPublicada: f.faixa, dentro, sobrepoe };
  }
  return t;
}

/** Tornado da saída extra (mesmos fatos variáveis), com a validação dela. */
export function tornadoExtra(exp: string): Tornado | null {
  const x = SAIDAS[exp].extra;
  if (!x) return null;
  const barras = fatosVariaveis(exp).map((id) => {
    const f = fato(id);
    return { id, nome: f.nome, status: f.status, baixo: f.faixa[0], alto: f.faixa[1], vBaixo: x.f({ [id]: f.faixa[0] }), vAlto: x.f({ [id]: f.faixa[1] }) };
  });
  return montarTornado(exp, x.f({}), barras, x.valida, x.acima, x.escala);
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

/** Função de distribuição da normal padrão (erf de Abramowitz e Stegun 7.1.26, erro < 1,5e-7). */
export function phi(z: number): number {
  const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return z >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf);
}

/** Inversa da normal padrão (Acklam, erro relativo ~1e-9). */
export function phiInv(p: number): number {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - pl) return -phiInv(1 - p);
  const q = p - 0.5, r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

/**
 * Normal em duas metades com moda no valor de base: cada ponta da faixa a 2σ do seu lado, cortada nas pontas.
 * O corte tira a mesma fração das duas metades, então a chance de cair abaixo da moda é σb/(σb + σc).
 */
export function normalDuasMetades(u: number, min: number, moda: number, max: number): number {
  const sb = (moda - min) / 2, sc = (max - moda) / 2;
  if (sb + sc <= 0) return moda;
  const p = sb / (sb + sc), lo = phi(-2), hi = phi(2);
  if (u < p) return moda + sb * phiInv(lo + (u / p) * (0.5 - lo));
  return moda + sc * phiInv(0.5 + ((u - p) / (1 - p)) * (hi - 0.5));
}

export type ModoMc = 'fonte' | 'triangular';

/** Distribuição de um fato pela regra (docs/margens.md): campo explícito, senão o método. */
export function distribuicaoDe(id: string): Distribuicao {
  const f = fato(id);
  if (f.distribuicao) return f.distribuicao;
  if (f.metodo === 'suposicao') return 'uniforme';
  if (f.metodo === 'literatura' || f.metodo === 'foto-calibrada') return 'normal';
  return 'triangular';
}

export function sortear(exp: string, rnd: () => number, modo: ModoMc = 'fonte'): Subst {
  const s: Subst = {};
  for (const id of fatosVariaveis(exp)) {
    const f = fato(id);
    const [min, max] = f.faixa, u = rnd();
    const d = modo === 'triangular' ? 'triangular' : distribuicaoDe(id);
    let v: number;
    if (d === 'uniforme') v = inteiro(id) ? Math.min(max, Math.floor(min + u * (max - min + 1))) : min + u * (max - min);
    else v = d === 'normal' ? normalDuasMetades(u, min, f.valor, max) : triangular(u, min, f.valor, max);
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
export function monteCarlo(exp: string, n = nAmostras(exp), semente = SEMENTE, modo: ModoMc = 'fonte'): MonteCarlo {
  const rnd = gerador(semente);
  const vals: number[] = [];
  for (let i = 0; i < n; i++) vals.push(SAIDAS[exp].f(sortear(exp, rnd, modo)));
  return resumirMc(exp, vals);
}

/** Monte Carlo da saída extra, com os mesmos sorteios (mesma semente) da principal. */
export function monteCarloExtra(exp: string, n = nAmostras(exp), semente = SEMENTE, modo: ModoMc = 'fonte'): MonteCarlo | null {
  const x = SAIDAS[exp].extra;
  if (!x) return null;
  const rnd = gerador(semente);
  const vals: number[] = [];
  for (let i = 0; i < n; i++) vals.push(x.f(sortear(exp, rnd, modo)));
  return resumirMc(exp, vals);
}
