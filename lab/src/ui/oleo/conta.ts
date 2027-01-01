// O que a página da lubrificação mostra em cada instante, e os números dela. Puro (sem tela): o teste usa isto.
// Os números saem das mesmas funções que movem as peças (../../pecas/oleo-viva.ts) e da conta da E018.
import { entradaOleo } from '../../parametros';
import { alerta, naJanela, viscosidadeCinematica } from '../../modelos/lubrificacao';
import { CAMINHOS, DENTES, estadoOleo, GIRO_MAX, GIRO_MIN, P_ABRE, RAZAO_BOMBA, ROTOR, vaos, type EstadoOleo, type P3 } from '../../pecas/oleo-viva';
import { num } from '../comum';

export type Historia = 'engrenagens' | 'vaos' | 'ordem' | 'filtro' | 'valvula' | 'caminho' | 'calor';
/** Câmera lenta fixa, a mesma em todos os giros (100 vezes, como na versão anterior). */
export const LENTA = 100;
export const E = entradaOleo();
export const DENTES_TXT = DENTES;
/** Temperaturas das histórias (°C) e rotações (voltas por minuto). */
export const T_FRIO = 20, T_USO = 80, T_QUENTE = 110, LENTA_RPM = Math.round((E.wLenta * 30) / Math.PI), ALTO = 5000, ACELERA = 7000;
/** Voltas do motor em que o vão acompanhado volta a ser o mesmo: uma volta inteira do rotor de fora. */
export const CICLO_VAO = 1 / (RAZAO_BOMBA * (ROTOR.N / (ROTOR.N + 1)));
export const bar = (p: number) => `${num(p / 1e5, p < 1e6 ? 2 : 1)} bar`;
/** Estado da bomba a `rpm` e `T` °C. */
export const estado = (rpm: number, T: number): EstadoOleo => estadoOleo(rpm, T + 273.15);

const entre = (t: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const misto = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------- O caminho do óleo como uma régua (mm): quem o clarão alcança primeiro ----------
const comp = (p: P3[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1], q[2] - p[i][2]), 0);
export const PUXA = [...CAMINHOS.tela.p.slice(-3), ...CAMINHOS.puxa.p.slice(1)] as P3[];
export const EMPURRA = [...CAMINHOS.empurra.p, ...CAMINHOS.filtro.p.slice(1)] as P3[];
/** Onde começa cada trecho na régua. */
export const S = (() => {
  const tela = 0, puxa = 135, bomba = puxa + comp(PUXA), empurra = bomba + 25, fora = empurra + comp(EMPURRA), pregas = fora + 45, dentro = pregas + 45, sai = dentro + 35, resto = sai + comp(CAMINHOS.sai.p);
  return { tela, puxa, bomba, empurra, fora, pregas, dentro, sai, resto, fim: resto + 420 };
})();

// ---------- Cada passo ----------
/** Segundos de cada passo até a história assentar. */
export const DURA: Record<Historia, number> = { engrenagens: 9, vaos: 9, ordem: 9, filtro: 10, valvula: 12, caminho: 8, calor: 10 };
/** Quando, no passo da válvula, a rotação começa e acaba de subir. */
export const SOBE = { de: 1.2, ate: 3.6 };
export interface Instante { rpm: number; T: number; /** até onde o óleo já chegou, na régua (mm). */ ate: number; /** o motor gira. */ gira: boolean }
/** O estado no passo `h`, `t` segundos depois da chegada. `eSe`: o motor acelera (só no passo do calor). */
export function instante(h: Historia, t: number, eSe = false): Instante {
  const x = (rpm: number, T: number, ate = 1e6): Instante => ({ rpm, T, ate, gira: true });
  switch (h) {
    case 'engrenagens': return { ...x(LENTA_RPM, T_USO), gira: t > 4.2 };
    case 'ordem': return x(LENTA_RPM, T_USO, misto(-10, S.resto + 10, Math.min(1, Math.max(0, (t - 0.8) / 7))));
    case 'caminho': return x(LENTA_RPM, T_USO, misto(S.sai, S.fim, Math.min(1, Math.max(0, (t - 0.6) / 6))));
    case 'valvula': return x(misto(LENTA_RPM, ALTO, entre(t, SOBE.de, SOBE.ate)), T_FRIO);
    case 'calor': return eSe ? x(misto(LENTA_RPM, ACELERA, entre(t, 1, 5)), T_QUENTE) : x(LENTA_RPM, misto(T_FRIO, T_QUENTE, entre(t, 1, 6.5)));
    default: return x(LENTA_RPM, T_USO);
  }
}
/** O pistão anda atrás da pressão, com um atraso que deixa ver a causa primeiro. */
export const seguePistao = (antes: number, alvo: number, dt: number) => antes + (alvo - antes) * Math.min(1, dt * 2.2);
/** O vão acompanhado: quanto cabe nele agora (ml) e se está crescendo. */
export function vaoMarcado(voltas: number) { const v = vaos(voltas)[0]; return { ml: (v.area * ROTOR.h) / 1000, cresce: v.oleo === 'puxado' }; }
export const VAO_MAX = (() => { let m = 0; for (let k = 0; k < 200; k++) m = Math.max(m, vaoMarcado((k / 200) * CICLO_VAO).ml); return m; })();

// ---------- Textos ----------
export interface Agora { rpm: number; T: number }
export const janela = (x: Agora) => ({ na: naJanela(E, x.T + 273.15, (x.rpm * Math.PI) / 30), luz: alerta(E, x.T + 273.15, (x.rpm * Math.PI) / 30) });
export const viscosidade = (T: number) => viscosidadeCinematica(E, T + 273.15) * 1e6;
export function leituras(x: Agora): [string, string][] {
  const e = estado(x.rpm, x.T), b = x.rpm * RAZAO_BOMBA, j = janela(x);
  return [
    ['Rotação do motor', `${num(x.rpm, 0)} voltas/min${x.rpm < 1300 || x.rpm > 1500 ? ' (fora dos 1.300 a 1.500 do teste)' : ''}`],
    ['Rotação da bomba', `${num(b, 0)} voltas/min`], ['Voltas da bomba por volta do motor', num(RAZAO_BOMBA, 2)],
    ['Temperatura do óleo', `${num(x.T, 0)} °C`], ['Viscosidade (SAE 20W-50)', `${num(viscosidade(x.T), 1)} cSt`],
    ['Pressão mostrada', bar(e.p)], ['Pressão se não houvesse válvula', bar(e.modelo)],
    ['Válvula de alívio (suposta)', e.abertura > 0.02 ? `aberta ${num(e.abertura * 100, 0)} %` : 'fechada'],
    ['Teste do manual (50 °C, 1.400 voltas)', `${num(E.pCal / 1e5, 1)} bar (0,6 a 1)`],
    ['Luz de óleo no painel', j.luz ? 'piscando' : j.na ? 'apagada' : 'apagada (o painel não confere aqui)'],
  ];
}
export function frase(x: Agora): string {
  const e = estado(x.rpm, x.T);
  if (e.abertura > 0.02) return 'A pressão venceu a mola: a válvula abriu, e parte do óleo volta para a entrada da bomba.';
  if (x.T < 45) return 'Óleo frio é grosso: passa devagar pelas folgas, e a pressão sobe.';
  if (e.p < 0.3e5) return 'Óleo quente e giro baixo: ele escorre fácil, e a pressão fica pequena.';
  return 'A válvula está fechada: todo o óleo da bomba vai para o filtro.';
}
/** O "Agora" da ficha de cada peça. */
export function valorDaPeca(id: string, x: Agora): string | null {
  const e = estado(x.rpm, x.T), b = x.rpm * RAZAO_BOMBA, j = janela(x), emb = (x.rpm * DENTES.motor) / DENTES.embreagem;
  switch (id) {
    case 'oleo.bomba': return `rotor de dentro a ${num(b, 0)} voltas/min, o de fora a ${num((b * ROTOR.N) / (ROTOR.N + 1), 0)}, no mesmo sentido`;
    case 'oleo.engrenagem_bomba': return `${num(b, 0)} voltas/min, no sentido do motor e ao contrário da embreagem (${num(emb, 0)}): ${num(RAZAO_BOMBA, 2)} volta por volta do motor`;
    case 'oleo.valvula_alivio': return e.abertura > 0.02 ? `aberta ${num(e.abertura * 100, 0)} %: sem ela a pressão iria a ${bar(e.modelo)} (abertura em ${num(P_ABRE / 1e5, 0)} bar, suposta)` : `fechada: a pressão, ${bar(e.p)}, não vence a mola (abre em ${num(P_ABRE / 1e5, 0)} bar, suposto)`;
    case 'oleo.interruptor': return `${bar(e.p)} no cabeçote: ${e.p < E.pAlerta ? `abaixo de ${bar(E.pAlerta)}, o interruptor indica pressão baixa` : `acima de ${bar(E.pAlerta)}, pressão boa`}; ${j.na ? (j.luz ? 'a luz pisca' : 'luz apagada') : 'fora da janela do painel (acima de 3.500 voltas, 50 a 60 °C), a luz não pisca'}`;
    case 'oleo.tela': case 'oleo.galeria_succao': return 'sucção: abaixo da pressão do cárter';
    case 'oleo.filtro': return `óleo a ${num(x.T, 0)} °C, viscosidade ${num(viscosidade(x.T), 1)} cSt`;
    case 'oleo.galeria_recalque': case 'oleo.galeria_virabrequim': case 'oleo.galeria_cabecote': case 'oleo.galeria_cambio': case 'oleo.bico_pistao': return `óleo a ${bar(e.p)} (a conta trata a pressão como uma só em todo o circuito)`;
    default: return null;
  }
}
export { GIRO_MAX, GIRO_MIN };
