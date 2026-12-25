// P58: o balanço da corrente em qualquer rotação, também com o motor parado e a chave ligada, e o "Agora" da ficha de cada peça.
// Saiu da página da elétrica no lugar (f5elet.ts), que continua usando. Puro; a conta é a da E012.
import * as EL from '../modelos/eletrica';
import { num } from '../ui/comum';

const RPM = Math.PI / 30, A = (i: number) => `${num(i, 1)} A`;
export interface Balanco {
  parado: boolean; w: number; /** corrente do alternador a 14,4 V. */ alt: number; consumo: number; saldo: number; /** tensão entre fases, sem nada ligado. */ vazio: number;
  /** rotação em que passa a sobrar corrente. */ inicio: number; /** horas da carga cheia até a metade, que ainda dá partida. */ horas: number; farolAceso: boolean;
}
export function balancoElet(e: EL.EntradaEletrica, rpm: number, farol: boolean, ventoinha: boolean): Balanco {
  const parado = rpm < 1, w = rpm * RPM, alt = parado ? 0 : EL.corrente(e, w, e.Vreg);
  // Com o motor parado o farol não acende (relé de controle do farol): só a ECU, o ABS e o painel (consumo com a chave).
  const consumo = parado ? e.consumoChave : EL.consumo(e, farol, ventoinha), saldo = alt - consumo;
  return { parado, w, alt, consumo, saldo, vazio: e.k * w * Math.sqrt(3), inicio: parado ? NaN : EL.rotInicio(e, consumo) / RPM,
    horas: saldo < 0 ? (e.fracUtil * e.cargaBateria) / -saldo / 3600 : Infinity, farolAceso: !parado && farol };
}

/** O que cada peça faz agora; `led`: a conta usa o farol de LED suposto. */
export function valorDaPeca(id: string, e: EL.EntradaEletrica, a: Balanco, rpm: number, led: boolean): string | null {
  switch (id) {
    case 'eletrica.rotor': return a.parado ? 'parado: sem giro, sem tensão' : `gira com o virabrequim a ${num(rpm, 0)} rpm; os ímãs induzem ${num(a.vazio, 0)} V entre fases em vazio`;
    case 'eletrica.estator': return a.parado ? 'sem tensão (rotor parado)' : `${num(a.vazio, 0)} V entre fases em vazio; entrega ${A(a.alt)} a 14,4 V. A reatância das bobinas cresce com a rotação e segura a corrente (satura)`;
    case 'eletrica.fios_estator': return a.parado ? 'sem corrente' : `3 fases alternadas, ${A(a.alt)} depois de retificadas`;
    case 'eletrica.regulador': return a.parado ? 'desligado' : `retifica e segura ${num(e.Vreg, 1)} V; manda ${A(a.alt)} (o máximo que o alternador dá a 14,4 V nesta rotação). A E012 não modela o que ele dissipa com a bateria cheia`;
    case 'eletrica.cabo_carga': return a.parado ? `sem corrente do alternador; a bateria manda ${A(a.consumo)} pelo fusível de 30 A até a emenda` : `${A(a.alt)} do regulador até a emenda; dela, ${A(a.consumo)} vão para as cargas, e pelo fusível de 30 A ${a.saldo >= 0 ? `entram ${A(a.saldo)} na bateria` : `saem ${A(-a.saldo)} da bateria`}`;
    case 'eletrica.rele_partida': return `${A(Math.abs(a.saldo))} pelo fusível principal de 30 A, ${a.saldo >= 0 ? 'entrando na bateria' : 'saindo da bateria'}: as cargas saem do fio antes dele`;
    case 'eletrica.bateria': return a.saldo >= 0 ? `carrega com ${A(a.saldo)}` : `descarrega ${A(-a.saldo)}: de cheia, chega à metade (já não dá partida) em ~${num(a.horas, 1)} h`;
    case 'eletrica.chicote': return `consumo total: ${A(a.consumo)}`;
    case 'eletrica.farol': return a.farolAceso ? `aceso: ${num(e.farol + e.posicao, 0)} W com as luzes de posição, ${A((e.farol + e.posicao) / e.Vreg)} (${led ? 'LED, potência suposta' : 'conta da lâmpada H4 da FI anterior; o da UG2 é de LED'})` : a.parado ? 'apagado (só acende com o motor ligado)' : 'desligado (só para comparar)';
    case 'eletrica.cabo_partida': case 'eletrica.motor_partida': return 'só na partida: 40 a 45 A por ~3 s (teste do Anexo F); fora do modelo da E012';
    default: return null;
  }
}
/** As seis leituras da página E, na ordem dela. `ok` e `erro`: para a cor do saldo. */
export function leiturasDoBalanco(a: Balanco, rpm: number): [string, string][] {
  return [
    ['Rotação', a.parado ? 'motor parado, chave ligada' : `${num(rpm, 0)} rpm`],
    ['Tensão em vazio do alternador (entre fases)', a.parado ? '0 V' : `${num(a.vazio, 0)} V`],
    ['Corrente do alternador a 14,4 V (E012)', A(a.alt)],
    ['Consumo', `${A(a.consumo)}` + (a.parado ? ' (ECU, ABS e painel; luzes apagadas)' : '')],
    ['Bateria', a.saldo >= 0 ? `<span style="color:var(--ok)">carrega ${A(a.saldo)}</span>` : `<span style="color:var(--erro)">descarrega ${A(-a.saldo)}</span>`],
    ['Começa a carregar com este consumo em', a.parado ? '—' : Number.isFinite(a.inicio) ? `${num(a.inicio, 0)} rpm` : 'nunca'],
  ];
}
export function fraseDoBalanco(a: Balanco, rpm: number): string {
  return a.parado
    ? `Motor parado: o rotor não gira, o estator não gera nada e a bateria sustenta sozinha a ECU, o ABS e o painel (${A(a.consumo)}). Da carga cheia até a metade, que ainda dá partida: ~${num(a.horas, 1)} h.`
    : a.saldo >= 0
      ? `O rotor gira com o virabrequim; o estator entrega ${A(a.alt)}, o consumo leva ${A(a.consumo)} e sobram ${A(a.saldo)} para a bateria.`
      : `Em ${num(rpm, 0)} rpm o alternador entrega só ${A(a.alt)} e o consumo pede ${A(a.consumo)}: a bateria completa a diferença (${A(-a.saldo)}). Acima de ${num(a.inicio, 0)} rpm ela volta a carregar.`;
}
