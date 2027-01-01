// O que a página da injeção mostra em cada instante, e os números dela. Puro (sem tela): o teste usa isto.
// Gasolina, ar e tempos saem das mesmas funções que movem as peças (../../pecas/inj-viva.ts); a conta de consumo por marcha e por litros no tanque é a da
// versão anterior desta página (../f5inj.ts), sobre a E019.
import * as CS from '../../modelos/consumo';
import { reducaoTotal } from '../../modelos/trem';
import { configTeste, entradaAceleracao, entradaConsumo, valor } from '../../parametros';
import { inicioJato, KMH_MAX, KMH_MIN, regime, subida, VALVULAS, type Regime } from '../../pecas/inj-viva';
import { num } from '../comum';

export type Historia = 'encontro' | 'sobra' | 'agulha' | 'punho' | 'central' | 'ciclo';
/** Câmera lenta do motor (a mesma da versão anterior por dentro) e as opções do controle. */
export const LENTA = 100, LENTAS = [100, 10, 40, 200] as const;
/** Fim de baixo do controle: moto parada, motor em marcha lenta. */
export const PARADA = KMH_MIN - 1;
export const kmhDe = (x: number) => (x < KMH_MIN ? 0 : Math.round(x));
export const regimeDe = (x: number): Regime => regime(kmhDe(x));
/** Abertura da borboleta (graus) fechada e no alto da faixa da página. */
export const B0 = regime(0).borboleta, B1 = regime(KMH_MAX).borboleta;
/** Velocidade das histórias que andam (km/h, em 6ª). */
export const KMH_HISTORIA = 80;

const entre = (t: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const misto = (a: number, b: number, u: number) => a + (b - a) * u;
export const volta = (x: number, m = 720) => ((x % m) + m) % m;
/** Caminha por pontos [segundo, grau do ciclo], em linha, e recomeça uma volta de ciclo adiante. */
const pelos = (L: [number, number][], t: number) => { const T = L[L.length - 1][0], n = Math.floor(t / T), r = t - n * T; let i = 1; while (i < L.length - 1 && r > L[i][0]) i++; return n * 720 + misto(L[i - 1][1], L[i][1], (r - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); };
/** Quanto ar já passou pela válvula de admissão, em ciclos: anda só com a válvula aberta (a área embaixo do ressalto) e é sempre crescente. */
export function avancoDoAr(fase: number): number {
  const [a, b] = VALVULAS.adm, n = Math.floor((fase - a) / 720), u = Math.min(1, (fase - a - n * 720) / (b - a));
  return n + u - Math.sin(2 * Math.PI * u) / (2 * Math.PI);
}

/** Um instante de uma história. `fase`: graus do ciclo (cresce sem parar). `agulha`: 0 a 1. */
export interface Instante {
  kmh: number; fase: number; agulha: number; /** a central manda abrir. */ comando: boolean; /** a bobina está ligada. */ bobina: boolean; /** abertura da borboleta (graus). */ borboleta: number;
  /** o punho está sendo girado (1), voltando (−1) ou parado. */ punho: -1 | 0 | 1; /** até onde a gasolina com pressão já chegou ao injetor, 0 a 1. */ enche: number; /** válvula do regulador aberta, 0 a 1. */ regulador: number; /** até onde a sobra já voltou, 0 a 1. */ retorno: number;
  /** até onde os sinais dos sensores chegaram à central, 0 a 1. */ sinais: number; /** a borboleta mexeu e os sensores que mudaram estão avisando, 0 a 1. */ muda: number; /** até onde a ordem chegou ao injetor, 0 a 1. */ ordem: number; /** o motor e a bomba giram. */ gira: boolean;
}
/** Os momentos do passo da agulha (s): a ordem sai, a bobina liga, a agulha sobe, e depois o contrário. */
export const A = { ordem: 1.4, bobina: 2.4, sobe: 3.1, subiu: 3.9, desliga: 7.2, solta: 7.7, desce: 8.1, desceu: 8.9, fim: 11 };
/** Quanto duram (s) as histórias que se repetem. */
export const DURA: Record<Historia, number> = { encontro: 12, sobra: 9, agulha: A.fim, punho: 11, central: 11, ciclo: 16 };

/** Quantos graus antes do primeiro jato começa a história do ciclo. */
export const ANTES_DO_JATO = 40;
export function instante(h: Historia, t: number, eSe = false): Instante {
  const base = (kmh: number, fase: number): Instante => { const r = regimeDe(kmh), a = subida(fase, r); return { kmh, fase, agulha: a, comando: a > 0.02, bobina: a > 0.02, borboleta: r.borboleta, punho: 0, enche: 1, regulador: 1, retorno: 1, sinais: 1, muda: 0, ordem: 1, gira: true }; };
  switch (h) {
    case 'encontro': {
      const ini = inicioJato(regimeDe(KMH_HISTORIA)), F0 = ini - 20;
      // O ar parado no tubo; o jato sai e espera na válvula fechada; a válvula abre e o ar leva os dois.
      return base(KMH_HISTORIA, pelos([[0, F0], [0.8, ini], [5.6, -4], [10.6, VALVULAS.adm[1]], [12, F0 + 720]], t));
    }
    case 'sobra': {
      // O injetor gasta um pouco, de tempos em tempos; a sobra volta o tempo todo.
      const u = volta(t - 3, 2.4), a = t > 3 ? entre(u, 0.2, 0.4) - entre(u, 0.8, 1) : 0;
      return { ...base(PARADA, 200), agulha: a, comando: a > 0.02, bobina: a > 0.02, enche: entre(t, 0.4, 2.6), regulador: entre(t, 2.8, 3.4), retorno: entre(t, 3.2, 4.8) };
    }
    case 'agulha': {
      const r = volta(t, A.fim), a = entre(r, A.sobe, A.subiu) - entre(r, A.desce, A.desceu);
      return { ...base(KMH_HISTORIA, 200), agulha: a, comando: r >= A.ordem && r < A.desliga, bobina: r >= A.bobina && r < A.solta, ordem: entre(r, A.ordem, A.bobina), gira: false };
    }
    case 'punho': {
      const r = volta(t, DURA.punho), k = entre(r, 1.4, 4) - entre(r, 7.6, 9.4), borboleta = misto(B0, B1, k);
      return { ...base(misto(PARADA, KMH_MAX, k), (t * 90) % 720), borboleta, punho: r > 1.4 && r < 4 ? 1 : r > 7.6 && r < 9.4 ? -1 : 0, agulha: 0, comando: false, bobina: false };
    }
    case 'central': {
      // A causa antes do efeito: a borboleta abre, os três sensores que medem isso avisam, e só então o tempo aberto cresce (e a moto acelera).
      const r = volta(t, DURA.central), ida = (a: number, b: number, volta_ = 5.4) => entre(r, a, b) - entre(r, a + volta_, b + volta_);
      const borboleta = misto(regimeDe(KMH_MIN).borboleta, B1, ida(3.6, 4.4)), muda = entre(r, 4.2, 4.7) - entre(r, 8.2, 8.6) + entre(r, 9, 9.4) - entre(r, 10.6, 11), kmh = misto(KMH_MIN, KMH_MAX, ida(5.2, 6, 4.6)), u = volta(r - 2.4, 2.15), a = r > 2.4 ? entre(u, 0.3, 0.5) - entre(u, 0.5 + 1.6 * (regimeDe(kmh).tempo / 10), 0.7 + 1.6 * (regimeDe(kmh).tempo / 10)) : 0;
      return { ...base(kmh, 200), borboleta, muda, agulha: a, comando: a > 0.02, bobina: a > 0.02, sinais: entre(r, 0.3, 1.8), ordem: entre(r, 1.8, 2.4), gira: true };
    }
    case 'ciclo': {
      // Começa um pouco antes do jato: nada de gasolina sobrando do ciclo anterior.
      const kmh = eSe ? KMH_MAX : KMH_HISTORIA;
      return base(kmh, inicioJato(regimeDe(kmh)) - ANTES_DO_JATO + (t / DURA.ciclo) * 720);
    }
  }
}

// ---------- A conta por marcha e por litros no tanque (a da versão anterior da página da moto inteira) ----------
const e = entradaConsumo(), ea = entradaAceleracao(configTeste());
export const E019 = e;
const Vd = (Math.PI / 4) * valor('motor.diametro') ** 2 * valor('motor.curso'), afr = valor('combustivel.estequiometrica');
export const VAZAO_BOMBA = valor('injecao.bomba_volume_10s') / 10, PRESSAO = valor('injecao.bomba_pressao'), TANQUE_L = valor('moto.tanque') * 1000;
export function consumo(kmh: number, marcha: number, litros: number) {
  const v = kmh / 3.6, p = CS.ponto(e, v), vazao = v / p.economia, w = (v / ea.trem.raioRoda) * reducaoTotal(ea.trem, marcha), ciclos = w / (4 * Math.PI), porCiclo = vazao / ciclos, arCiclo = afr * porCiclo * e.rhoComb, enchimento = arCiclo / (e.rho * Vd);
  return { v, p, vazao, w, rpm: (w * 30) / Math.PI, ciclos, porCiclo, arCiclo, enchimento, autonomia: (litros / 1000) * p.economia, corte: w >= ea.omegaLimite };
}
const mm3 = (m3: number) => `${num(m3 * 1e9, 1)} mm³`, mlmin = (m3s: number) => `${num(m3s * 6e7, 1)} ml/min`;
export function leiturasConsumo(kmh: number, marcha: number, litros: number): [string, string][] {
  const a = consumo(kmh, marcha, litros), autonomia = `${num(a.autonomia / 1000, 0)} km`;
  return [
    ['Rotação', `${num(a.rpm, 0)} rpm em ${marcha}ª${a.corte ? ' <span style="color:var(--erro)">(acima do corte: troque de marcha)</span>' : ''}`],
    ['Potência pedida ao motor (E019)', `${num(a.p.potencia / 1000, 1)} kW`],
    ['Consumo (E019)', `${num(a.p.economia / 1e6, 1)} km/l · ${mlmin(a.vazao)}`],
    ['Gasolina por ciclo (injetor)', `${mm3(a.porCiclo)} (${num(a.porCiclo * e.rhoComb * 1e6, 1)} mg)`],
    ['Ar por ciclo, mistura estequiométrica', `${num(a.arCiclo * 1e6, 0)} mg = ${num(a.enchimento * 100, 0)} % do cilindro cheio${a.enchimento > 1 ? ' <span style="color:var(--erro)">(mais do que cabe: acima de uns 105 km/h a conta simples não vale)</span>' : ''}`],
    ['Bomba livre × o que o motor queima', `${mlmin(VAZAO_BOMBA)} × ${mlmin(a.vazao)} (${num(VAZAO_BOMBA / a.vazao, 0)} vezes)`],
    ['Autonomia com o que tem no tanque', litros < 3 ? `<span style="color:var(--erro)">${autonomia} (menos de 3 L: abasteça)</span>` : autonomia],
  ];
}
export function fraseConsumo(kmh: number, marcha: number, litros: number) {
  const a = consumo(kmh, marcha, litros);
  return `A ${num(kmh, 0)} km/h em ${marcha}ª o motor gira a ${num(a.rpm, 0)} rpm e pede ${num(a.p.potencia / 1000, 1)} kW. O injetor solta ${mm3(a.porCiclo)} de gasolina a cada 2 voltas, e o cilindro aspira ${num(a.enchimento * 100, 0)} % do ar que caberia (${a.enchimento < 0.85 ? 'carga parcial: a borboleta estrangula a admissão' : 'perto da carga plena'}).`;
}

// ---------- Os números do instante ----------
export interface Agora { kmh: number; marcha: number; litros: number }
const cheia = (x: number) => (x < 0.42 ? 'menos da metade do ar' : x < 0.55 ? 'cerca da metade do ar' : x < 0.68 ? 'mais da metade do ar' : x < 0.85 ? 'cerca de três quartos do ar' : 'quase todo o ar');
export function leituras(kmh: number): [string, string][] {
  const r = regimeDe(kmh);
  return [
    ['Rotação do motor', `${num(Math.round(r.rpm / 10) * 10, 0)} voltas/min${r.kmh ? '' : ' (marcha lenta)'}`], ['Gasolina por ciclo', `${num(r.gasolina, 1)} mm³`], ['Ar por ciclo', `${num(r.ar, 0)} mg: ${cheia(r.enchimento)} que caberia no cilindro`],
    ['Tempo com o injetor aberto (vazão suposta)', `${num(r.tempo, 1)} milissegundos`], ['Duração de um ciclo (2 voltas)', `${num(r.ciclo, 1)} milissegundos`], ['Jatos por segundo', num(1000 / r.ciclo, 0)], ['Pressão usada no projeto', `${num(PRESSAO / 1e5, 1)} bar`],
  ];
}
export function frase(kmh: number): string {
  const r = regimeDe(kmh);
  return !r.kmh ? 'Marcha lenta: a borboleta está quase fechada, e o ar passa pelo desvio. Pouco ar, pouca gasolina.' : r.enchimento < 0.6 ? 'Velocidade menor pede pouco acelerador: a borboleta deixa passar pouco ar, e a central abre o injetor por pouco tempo.' : 'Velocidade maior pede mais acelerador: entra mais ar, e a central deixa o injetor aberto por mais tempo.';
}
/** O "Agora" da ficha de cada peça (os mesmos textos da versão anterior). */
export function valorDaPeca(id: string, x: Agora): string | null {
  const a = consumo(Math.max(KMH_MIN, x.kmh), x.marcha, x.litros), k = Math.max(KMH_MIN, x.kmh);
  switch (id) {
    case 'injecao.injetor': return `abre ${num(a.ciclos, 1)} vezes por segundo e solta ${mm3(a.porCiclo)} de gasolina por ciclo (${mlmin(a.vazao)}); a ECU faz isso abrindo a agulha de 1,5 a 10 ms por ciclo`;
    case 'injecao.bomba': return `entrega até ${mlmin(VAZAO_BOMBA)} livre (teste de 10 s) a ${num(PRESSAO / 1e5, 1)} bar; o motor queima ${mlmin(a.vazao)}, ${num(VAZAO_BOMBA / a.vazao, 0)} vezes menos. O regulador do módulo devolve o resto ao tanque`;
    case 'injecao.filtro_gasolina': return `${mlmin(a.vazao)} passam pelo papel (com o filtro limpo)`;
    case 'injecao.mangueira_combustivel': return `${mlmin(a.vazao)} a ${num(PRESSAO / 1e5, 1)} bar (linha pressurizada mesmo com o motor desligado)`;
    case 'injecao.tela_bomba': return x.litros < 3 ? 'menos de 3 L no tanque: o manual pede para não rodar assim (a bomba é arrefecida pela gasolina)' : 'submersa: a bomba está arrefecida pela gasolina';
    case 'injecao.boia': return `${num(x.litros, 1)} L de ${num(TANQUE_L, 0)} L: autonomia de ~${num(a.autonomia / 1000, 0)} km a ${num(k, 0)} km/h (E019)`;
    case 'injecao.corpo_borboleta': case 'injecao.tmap': return `ar por ciclo: ${num(a.arCiclo * 1e6, 0)} mg, ${num(a.enchimento * 100, 0)} % do que cabe no cilindro com ar a ${num(e.rho, 2)} kg/m³`;
    case 'injecao.borboleta': return `desenhada a ${num(regimeDe(x.kmh).borboleta, 0)}° (proporcional ao enchimento: desenho, não modelo da borboleta)`;
    case 'injecao.tps': return '0,49 V fechada, 4,48 V toda aberta (nota de treinamento da FI); a E019 não modela o ângulo';
    case 'injecao.ecu': return `${num(a.rpm, 0)} rpm em ${x.marcha}ª: ${num(a.ciclos, 1)} injeções por segundo`;
    case 'injecao.caixa_filtro_ar': return `${num(((a.arCiclo * a.ciclos) / e.rho) * 60000, 0)} L de ar por minuto`;
    default: return null;
  }
}
