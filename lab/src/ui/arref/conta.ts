// O arrefecimento na página do molde: a temperatura e o caminho do líquido em cada instante de cada passo, e o que a tela diz. Tudo sai das contas de
// ../../pecas/arref-viva.ts e de ../../modelos/arrefecimento.ts, as mesmas da versão anterior da página. Milímetros, segundos e graus Celsius. Puro.
import { fato } from '../../fatos';
import * as AR from '../../modelos/arrefecimento';
import { entradaArrefecimento, valor } from '../../parametros';
import { AR_AMENO, AR_QUENTE, ALERTA, CURSO, curso, DESLIGA, DIAS, ENTRADA, ESPIRAIS, K0, LIGA, NA_CAMARA, parteRadiador, PLENO, TRECHOS, type P3 } from '../../pecas/arref-viva';
import { num } from '../comum';
import { suave } from '../deslize';

const ROT_LENTA = fato('motor.rot_marcha_lenta').valor;
/** Giro da bomba e do virabrequim na tela (rad/s), quantas vezes mais devagar que na marcha lenta, e a marcha lenta (voltas por minuto): os de sempre. */
export const GIRO_TELA = 1.3, LENTA = Math.round(ROT_LENTA / GIRO_TELA / 10) * 10, RPM = Math.round((ROT_LENTA * 60) / (2 * Math.PI) / 10) * 10, KPA = valor('arrefecimento.tampa_pressao') / 1000;
export const T_MIN = 30, T_MAX = 115, T_FRIO = 40;
/** Motor quente, com o termostato já todo aberto e a ventoinha ainda desligada. */
export const QUENTE = PLENO + 1;
const u01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- O caminho do líquido, trecho por trecho ----------
export type Trecho = 'rotor' | 'motor' | 'camara' | 'quente' | 'radiador' | 'fria' | 'volta' | 'derivacao';
const compr = (p: P3[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1], q[2] - p[i][2]), 0);
/** Largura do núcleo do radiador que o líquido atravessa (mm), de um tanque ao outro. */
export const NUCLEO = 328;
export const COMPRIMENTO: Record<Trecho, number> = { rotor: compr(ESPIRAIS[0]), motor: compr(TRECHOS.motor.pts), camara: compr(NA_CAMARA[0].pts.slice(1)), quente: compr(TRECHOS.quente.pts), radiador: NUCLEO, fria: compr(TRECHOS.fria.pts), volta: compr(TRECHOS.volta.pts), derivacao: compr(TRECHOS.derivacao.pts) };
/** As voltas que o líquido dá, na ordem; `bomba` é só o pedaço em volta dela. */
export const VOLTAS: Record<'quente' | 'fria' | 'bomba', Trecho[]> = { quente: ['rotor', 'motor', 'camara', 'quente', 'radiador', 'fria', 'volta'], fria: ['rotor', 'motor', 'derivacao', 'volta'], bomba: ['volta', 'rotor', 'motor'] };
export const comprimentoDa = (v: keyof typeof VOLTAS) => (v === 'bomba' ? COMPRIMENTO.volta + COMPRIMENTO.rotor + 110 : VOLTAS[v].reduce((s, t) => s + COMPRIMENTO[t], 0));
/** Até onde (mm, a partir do começo do trecho) o clarão já chegou, com a volta em `frente` (0 a 1); negativo: ainda não entrou; `null`: o trecho não faz parte dela. */
export function chegouEm(v: keyof typeof VOLTAS, trecho: Trecho, frente: number): number | null { let s = frente * comprimentoDa(v); for (const t of VOLTAS[v]) { if (t === trecho) return s; s -= COMPRIMENTO[t]; } return null; }

// ---------- O tempo de cada passo ----------
export type Historia = 'volta' | 'bomba' | 'frio' | 'fechada' | 'cera' | 'vento' | 'ventoinha' | 'tampa';
export interface Instante { T: number; /** nulo: quem manda é a temperatura, com a memória da ventoinha. */ ligada: boolean | null; /** qual volta o clarão percorre e quanto dela já andou (0 a 1); nulo: tudo aceso. */ volta: keyof typeof VOLTAS | null; frente: number; /** quanto do que já foi percorrido segue aceso. */ aceso: number; /** segundo da conta da E017, quando o passo segue o dia. */ tempo: number | null; /** a moto: 1, andando; 0, parada. */ vel: number }
/** O clarão dá a volta, tudo fica aceso e correndo, e recomeça: [espera antes, tempo da volta, tempo aceso]. */
export const CLARAO: Partial<Record<Historia, [number, number, number]>> = { volta: [5.4, 12, 12.6], bomba: [0.6, 5, 8], frio: [0.4, 8, 11] };
/** Temperatura ao longo do passo: [segundo, °C]. O último ponto é igual ao primeiro. */
export const ROTEIRO: Partial<Record<Historia, [number, number][]>> = {
  cera: [[0, 70], [0.8, 70], [3, 87.6], [4.4, 88], [7.6, QUENTE], [18.4, QUENTE], [20.6, 70]],
  tampa: [[0, 60], [0.8, 60], [10, QUENTE], [11.6, QUENTE], [21, 60], [22.4, 60]],
};
export const DURA = (h: Historia) => { const r = ROTEIRO[h], c = CLARAO[h]; return r ? r[r.length - 1][0] : c ? c[1] + c[2] : h === 'ventoinha' ? CHEGA_S + SOBE_S + LIGADA_S : 12; };
function noRoteiro(r: [number, number][], t: number): number { const D = r[r.length - 1][0], x = ((t % D) + D) % D; let i = 1; while (i < r.length - 1 && x > r[i][0]) i++; const [t0, a] = r[i - 1], [t1, b] = r[i]; return a + (b - a) * suave((x - t0) / (t1 - t0)); }

// A moto parada no dia muito quente, pela conta da E017: do instante em que a ventoinha desliga até ela ligar e desligar de novo.
const Q = DIAS.quente.serie, trocas = Q.ventoinha.flatMap((v, i) => (i && v !== Q.ventoinha[i - 1] ? [i] : [])), liga = trocas.filter((i) => Q.ventoinha[i] === 1).reduce((a, b) => (Math.abs(Q.T[b] - K0 - LIGA) < Math.abs(Q.T[a] - K0 - LIGA) ? b : a)), k = trocas.indexOf(liga);
/** Segundos da conta: desligou, ligou, desligou. */
export const CICLO: [number, number, number] = [Q.t[trocas[k - 1]], Q.t[liga], Q.t[trocas[k + 1]]];
/** Segundos do passo com a ventoinha parada, e com ela ligada (mais devagar, para se ver). */
export const SOBE_S = 7, LIGADA_S = 13;
/** Antes disso, a moto vem andando, o sinal fecha (FECHA_S) e ela para: só então o líquido volta a esquentar. Em segundos do passo; a chegada é do desenho, não da conta. */
export const CHEGA_S = 4.6, FECHA_S = 1.9;
/** A velocidade da moto no passo da ventoinha (0 a 1): sai, anda, freia e para. */
export const velocidade = (t: number) => { const x = t % (CHEGA_S + SOBE_S + LIGADA_S); return x >= CHEGA_S ? 0 : Math.min(suave(u01(x / 0.7)), 1 - suave(u01((x - FECHA_S) / (CHEGA_S - FECHA_S)))); };
const andou = (x: number) => { let s = 0; for (let t = 0.01; t < Math.min(x, CHEGA_S); t += 0.02) s += velocidade(t) * 0.02; return s; }, ATE_PARAR = andou(CHEGA_S);
/** O sinal de trânsito: a cor (vazio: o que ficou para trás some) e quanto falta até a faixa de parada, em segundos de estrada na velocidade cheia (negativo: a moto já passou). Abre de novo pouco antes de ela sair. */
export function sinal(t: number, eSe = false): { cor: '' | 'verde' | 'vermelho'; falta: number } {
  const D = CHEGA_S + SOBE_S + LIGADA_S, x = eSe ? CHEGA_S : t % D; if (x < 0.9) return { cor: '', falta: -andou(x) };
  return { cor: x < FECHA_S || x > D - 0.8 ? 'verde' : 'vermelho', falta: ATE_PARAR - andou(x) };
}
/** Temperatura do líquido (°C) num segundo da série. */
export const naSerie = (s: { t: number[]; T: number[] }, tempo: number) => { const x = Math.max(0, Math.min(s.t.length - 1.001, tempo / 5)), i = Math.floor(x); return s.T[i] + (s.T[i + 1] - s.T[i]) * (x - i) - K0; };
export const SEM_VENTOINHA = AR.simular({ ...ENTRADA, tAr: AR_QUENTE + K0, tLiga: 1e9 }, 3600, 1, 5);
export function instante(h: Historia, t: number, eSe = false): Instante {
  const r = ROTEIRO[h], c = CLARAO[h], base = { ligada: false, volta: null, frente: 1, aceso: 1, tempo: null, vel: h === 'vento' ? 1 : 0 };
  if (h === 'ventoinha') {
    if (eSe) { const tempo = 700 + 2900 * u01(t / 12); return { ...base, T: naSerie(SEM_VENTOINHA.serie, tempo), tempo }; }
    const y = t % (CHEGA_S + SOBE_S + LIGADA_S); if (y < CHEGA_S) return { ...base, T: naSerie(Q, CICLO[0]), vel: velocidade(t) };
    const x = y - CHEGA_S, on = x >= SOBE_S, tempo = on ? CICLO[1] + ((CICLO[2] - CICLO[1]) * (x - SOBE_S)) / LIGADA_S : CICLO[0] + ((CICLO[1] - CICLO[0]) * x) / SOBE_S; return { ...base, T: naSerie(Q, tempo), ligada: on, tempo };
  }
  if (r) return { ...base, T: noRoteiro(r, t) };
  const T = h === 'volta' || h === 'vento' ? QUENTE : T_FRIO; if (!c) return { ...base, T };
  const [espera, corre, fica] = c, x = t < espera ? 0 : (t - espera) % (corre + fica); return { ...base, T, volta: h === 'volta' ? 'quente' : h === 'frio' ? 'fria' : 'bomba', frente: u01(x / corre), aceso: 1 - u01((x - corre - fica + 0.7) / 0.7) };
}
/** O segundo do passo em que a temperatura é a mais próxima de `T`. */
export function tempoDe(h: Historia, T: number): number { let m = 0, d0 = 1e9; for (let t = 0; t < DURA(h); t += 0.05) { const d = Math.abs(instante(h, t).T - T); if (d < d0 - 1e-9) { d0 = d; m = t; } } return m; }

/** Quanto da sobra já foi para o reservatório (0 a 1). Ilustração: a conta não tem pressão nem volume. */
export const naReserva = (T: number) => u01((T - 60) / (QUENTE - 60));

// ---------- A cera ----------
/** Quanto a cera já esquentou e está acesa no desenho (0 a 1): acende antes de a válvula andar. É ilustração; o quanto ela cresce é o curso da válvula. */
export const cera = (T: number) => u01((T - 78) / 9);
/** Forma suposta da câmara de cera, no eixo do termostato (mm): o furo do pino é o da peça; a câmara em volta dele é do desenho. */
export const CERA = { furo: 1.7, pino: -14, fundo: -21, raio: 6.1, baixo: -25, alto: -16.4 };
/** Altura da coluna de cera entre o fundo do furo, que desce com a válvula, e a ponta do pino, que não sai do lugar (mm). */
export const colunaDeCera = (T: number) => CERA.pino - (CERA.fundo - curso(T));

// ---------- O calor, em marcha lenta (E017) ----------
export type Dia = 'ameno' | 'quente';
const feitas = new Map<string, ReturnType<typeof AR.simular>>();
/** A conta da E017 num dia, com o calor de marcha lenta multiplicado por `calor`. */
export function simulacao(dia: Dia, calor: number) { if (calor === 1) return DIAS[dia]; const c = `${dia}|${calor}`; if (!feitas.has(c)) feitas.set(c, AR.simular(entradaDe(dia, calor), 3600, 1, 5)); return feitas.get(c)!; }
export function entradaDe(dia: Dia, calor: number): AR.EntradaArrefecimento { return { ...entradaArrefecimento({ 'motor.potencia_combustivel_lenta': valor('motor.potencia_combustivel_lenta') * calor }), ...(dia === 'quente' ? { tAr: AR_QUENTE + K0 } : {}) }; }
/** Para onde vai o calor (W) com o líquido a `T`. `ligada`: a ventoinha da conta, não a ligada à mão. */
export function calores(T: number, ligada: boolean, dia: Dia, calor: number) { const e = entradaDe(dia, calor), dT = T + K0 - e.tAr; return { entra: e.fracao * e.potencia, radiador: AR.abertura(e, T + K0) * (e.uaRadiador + (ligada ? e.uaVentoinha : 0)) * dT, motor: e.uaMotor * dT }; }

// ---------- O que a tela diz ----------
/** `naConta`: a ventoinha que a conta liga; `ligada`: a que se vê, talvez à mão. */
export interface Agora { T: number; ligada: boolean; naConta: boolean; dia: Dia; calor: number; tempo: number | null }
const W = (x: number) => `${num(x, 0)} W`;
export const doTermostato = (T: number) => { const a = parteRadiador(T); return a === 0 ? 'fechado' : a === 1 ? 'todo aberto' : 'abrindo'; };
export function leituras(x: Agora): [string, string][] {
  const a = parteRadiador(x.T), c = calores(x.T, x.naConta, x.dia, x.calor);
  return [
    ['Líquido', `${num(x.T, 1)} °C${x.T >= ALERTA ? ' (alerta!)' : ''}`], ['Tempo parado', x.tempo === null ? 'não está contando' : `${num(x.tempo / 60, 1)} min`], ['Termostato', `${doTermostato(x.T)}, ${num(a * 100, 0)} %, ${num(curso(x.T), 1)} de ${num(CURSO, 0)} mm`],
    ['Ventoinha', x.naConta ? 'ligada pela central' : x.ligada ? 'ligada à mão (a conta segue desligada)' : 'desligada'], ['Vai ao radiador (divisão suposta)', `${num(a * 100, 0)} %`], ['Volta pela derivação (divisão suposta)', `${num((1 - a) * 100, 0)} %`],
    ['Calor que entra no líquido', W(c.entra)], ['Sai pelo radiador', W(c.radiador)], ['Sai pelo motor, direto', W(c.motor)], ['Sem ventoinha, equilibra em', `${num(simulacao(x.dia, x.calor).tEquilibrioSem - K0, 1)} °C`], ['Tampa de pressão abre em', `${num(KPA, 0)} kPa`], ["Bomba d'água", `${num(RPM, 0)} voltas/min`],
  ];
}
export function frase(x: Agora): string {
  const a = parteRadiador(x.T); if (x.ligada && !x.naConta) return 'Ventoinha ligada à mão, só para ver: na conta ela ainda está desligada, e os números seguem a conta.';
  return a === 0 ? 'Motor frio: o termostato fecha o caminho do radiador, e o líquido volta para a bomba pela derivação. O radiador fica parado.' : x.ligada ? `Ventoinha ligada: ela puxa ar pelo núcleo e multiplica a troca do radiador. A central a desliga em ${num(DESLIGA, 0)} °C.` : a < 1 ? 'O termostato está abrindo: os dois caminhos funcionam ao mesmo tempo.' : 'Termostato aberto: o líquido quente vai ao radiador e volta mais frio pela mangueira de baixo, pelo T e pela bomba.';
}
const cartao = (t: string, v: string, s: string): [string, string] => [t, `${v}<br><small>${s}</small>`];
export function cartoes(x: Agora): [string, string][] {
  const a = parteRadiador(x.T);
  return [
    cartao('Termostato', doTermostato(x.T), a === 0 ? 'o líquido volta pela derivação' : a === 1 ? 'o líquido vai ao radiador' : 'uma parte vai ao radiador, outra volta pela derivação'), cartao('Ventoinha', x.ligada ? 'ligada' : 'desligada', `liga em ${num(LIGA, 0)} °C e desliga em ${num(DESLIGA, 0)} °C`),
    cartao('Bomba', 'gira com o motor', `${num(RPM, 0)} voltas por minuto na marcha lenta; na tela, ${num(LENTA, 0)} vezes mais devagar`), cartao('Tampa de pressão', `${num(KPA, 0)} kPa`, `só abre acima dessa pressão, cerca de ${num(KPA / 101.3, 1)} vez a pressão do ar, somada a ela`),
  ];
}
/** O valor de cada peça agora, para a ficha. */
export function valorDaPeca(id: string, x: Agora): string | null {
  const a = parteRadiador(x.T), c = calores(x.T, x.naConta, x.dia, x.calor);
  switch (id) {
    case 'arref.termostato': return `${doTermostato(x.T)}: ${num(a * 100, 0)} % (a válvula andou ${num(curso(x.T), 1)} mm)`;
    case 'arref.sensor_temperatura': return `lê ${num(x.T, 1)} °C`;
    case 'arref.ventoinha': return x.ligada ? 'ligada' : `desligada (liga a ${num(LIGA, 1)} °C)`;
    case 'arref.radiador': return `troca ${W(c.radiador)} com o ar`;
    case 'arref.mangueira_termostato_radiador': case 'arref.mangueira_radiador_t': return a > 0 ? `líquido passando (${num(a * 100, 0)} % aberto)` : 'parado: termostato fechado';
    case 'arref.mangueira_derivacao': return a === 1 ? 'parado: a passagem fechou' : a > 0 ? 'pouco fluxo: o caminho pelo radiador está abrindo' : 'líquido circulando pelo motor';
    case 'arref.bomba': return `gira com o motor: ${num(RPM, 0)} voltas por minuto na marcha lenta`;
    case 'arref.tampa': return `segura até ${num(KPA, 0)} kPa`;
    case 'motor.cilindro': return `${W(c.entra)} de calor para o líquido; ${W(c.motor)} saem direto do motor para o ar`;
    default: return null;
  }
}
export { AR_AMENO, AR_QUENTE };
