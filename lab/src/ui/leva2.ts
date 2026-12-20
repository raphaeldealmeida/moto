// F7, leva 2 (só verificação): páginas da E016 (freio traseiro), E017 (arrefecimento) e E018 (pressão do óleo).
import * as AR from '../modelos/arrefecimento';
import { cadeiaFreio, pedalParaTravar } from '../modelos/freio';
import * as LU from '../modelos/lubrificacao';
import { entradaArrefecimento, entradaOleo, entradaPedal } from '../parametros';
import { cabecalho, caixa, doFato, G, h, layout, leituras, num, painel, tabelaFatos } from './comum';
import { grafico } from './grafico';

const C = (k: number) => k - 273.15;
const selo = (alvo: HTMLElement, texto: string) => alvo.prepend(h('p', { class: 'selo-validacao peq' }, texto));

export function montarE016(alvo: HTMLElement) {
  cabecalho(alvo, 'E016', 'Freio traseiro: até onde o pedal leva antes de a roda travar', [
    'Só com o freio traseiro, qual a desaceleração máxima antes de a roda travar, em g?',
    'Quanta força no pé isso pede: pouca, média ou muita?',
    'Por que o freio traseiro trava a roda com tão pouca força, comparado com o dianteiro?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  selo(visual, 'Só verificação: o cilindro mestre, a pinça e a alavanca do pedal não estão nos manuais (suposições). O limite de travamento vem da física da E001 e da E003.');
  const p = painel(lado, [
    doFato('freio.t.razao_pedal', 'Alavanca do pedal', 0.1, (v) => `${num(v, 1)}:1`),
    doFato('freio.t.cilindro_mestre_diametro', 'Cilindro mestre', 0.0005, (v) => `${num(v * 1000, 1)} mm`),
    doFato('freio.t.pistao_pinca_diametro', 'Pistão da pinça', 0.0005, (v) => `${num(v * 1000, 1)} mm`),
    doFato('pneu.mu_pico_seco', 'Atrito do pneu', 0.01, (v) => num(v), [0.3, 1.3]),
    doFato('piloto.massa', 'Massa do piloto', 1, (v) => `${num(v, 0)} kg`),
  ], desenhar);
  const g = caixa(graficos);
  tabelaFatos(alvo, 'E016');

  function desenhar() {
    const e = entradaPedal(p.subst());
    const c = cadeiaFreio(e.cadeia);
    const r = pedalParaTravar(c, e.g, e.L, e.x, e.h, e.mu);
    const pts: [number, number][] = [];
    for (let f = 0; f <= 400; f += 10) pts.push([f, Math.min(r.dTraseiro, c.desaceleracao * f) / G]);
    grafico(g, {
      titulo: 'Desaceleração só com o pedal, até a roda traseira travar', eixoX: { rotulo: 'força no pedal (N)', min: 0, max: 400 }, eixoY: { rotulo: 'g', min: 0 },
      series: [{ nome: 'desaceleração', cor: 'var(--tras)', pontos: pts }],
      faixas: [{ x0: 100, x1: 400, rotulo: 'força de um pé' }],
      marcadores: [{ x: r.forcaPe, rotulo: 'trava' }],
    });
    leituras(dl, [
      ['Trava a roda a', `${num(r.dTraseiro / G)} g`],
      ['Força no pé para chegar lá', `${num(r.forcaPe, 0)} N (~${num(r.forcaPe / G, 0)} kgf)`],
      ['Pressão no circuito', `${num(r.pressao / 1e5, 1)} bar`],
      ['Força no pneu', `${num(r.forcaPneu, 0)} N`],
    ]);
  }
  desenhar();
}

export function montarE017(alvo: HTMLElement) {
  cabecalho(alvo, 'E017', 'Arrefecimento parado em marcha lenta: a ventoinha liga e dá conta?', [
    'Parado em marcha lenta num dia de 30 °C, a ventoinha chega a ligar (98 °C)?',
    'Se ligar, ela dá conta, ou a temperatura chega ao alerta de 115 °C?',
    'O que decide mais: o calor do motor ou o radiador sem vento?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  selo(visual, 'Só verificação: os limiares são publicados (termostato 86–90 °C, ventoinha 98/92 °C, alerta 115 °C, 1 L de líquido); o calor e as trocas com o ar são estimados.');
  const p = painel(lado, [
    doFato('ar.temperatura_quente', 'Temperatura do ar', 1, (v) => `${num(C(v), 0)} °C`),
    doFato('motor.potencia_combustivel_lenta', 'Potência do combustível em marcha lenta', 100, (v) => `${num(v / 1000, 1)} kW`),
    doFato('arrefecimento.fracao_calor', 'Fração que vai para o líquido', 0.01, (v) => `${num(v * 100, 0)} %`),
    doFato('arrefecimento.ua_radiador_parado', 'Radiador sem vento', 0.5, (v) => `${num(v, 1)} W/K`),
    doFato('arrefecimento.ua_ventoinha', 'Radiador com a ventoinha', 1, (v) => `${num(v, 0)} W/K`),
  ], desenhar);
  const g = caixa(graficos);
  tabelaFatos(alvo, 'E017');

  function desenhar() {
    const e = entradaArrefecimento(p.subst());
    const r = AR.simular(e, 3600, 1, 15);
    grafico(g, {
      titulo: 'Temperatura do líquido, parado em marcha lenta desde o motor frio', eixoX: { rotulo: 'tempo (min)', min: 0, max: 60 }, eixoY: { rotulo: '°C', min: 20, max: 120 },
      series: [
        { nome: 'líquido', cor: 'var(--tinta)', pontos: r.serie.t.map((t, i) => [t / 60, C(r.serie.T[i])]) },
        { nome: 'ventoinha ligada (×10 °C)', cor: 'var(--diant)', passos: true, pontos: r.serie.t.map((t, i) => [t / 60, r.serie.ventoinha[i] * 10]) },
      ],
      marcadores: [{ y: C(e.tLiga), rotulo: 'ventoinha liga (98 °C)' }, { y: C(e.tAbre), rotulo: 'termostato abre' }, { y: C(e.tAlerta), rotulo: 'alerta (115 °C)' }],
    });
    leituras(dl, [
      ['Calor que vai para o líquido', `${num(r.calor, 0)} W`],
      ['Sem a ventoinha, equilibra em', `${num(C(r.tEquilibrioSem), 1)} °C`],
      ['A ventoinha liga?', r.tLiga === null ? 'não, nos 60 minutos' : `sim, em ${num(r.tLiga / 60, 1)} min`],
      ['Temperatura máxima', `${num(C(r.tMax), 1)} °C${r.alerta ? ' — passou do alerta' : ''}`],
      ['Nos últimos 10 min, ventoinha ligada', `${num(r.fracaoLigada * 100, 0)} % do tempo`],
    ]);
  }
  desenhar();
}

export function montarE018(alvo: HTMLElement) {
  cabecalho(alvo, 'E018', 'Lubrificação: a pressão do óleo quente em marcha lenta e a luz do painel', [
    'Partindo dos 60 a 100 kPa do manual com o óleo a 50 °C, quanto sobra com ele a 110 °C, em marcha lenta?',
    'O alerta de pressão baixa acenderia?',
    'Por que a pressão cai tanto com a temperatura?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  selo(visual, 'Validação fraca (P07, regra escrita antes): a pressão do manual a 50 °C calibra o modelo, e ele prevê que, no topo da janela em que o painel confere a pressão (60 °C, 3500 rpm), um motor saudável fica acima dos 0,9 bar do ícone. Passa por pouco (faixa de 91 a 164 kPa). O alerta no quente em marcha lenta não acende porque o painel não confere a pressão ali, não porque ela seja alta.');
  const p = painel(lado, [
    doFato('oleo.temperatura_quente', 'Temperatura do óleo', 1, (v) => `${num(C(v), 0)} °C`),
    doFato('oleo.pressao_50c', 'Pressão do manual a 50 °C', 1000, (v) => `${num(v / 1000, 0)} kPa`),
    doFato('oleo.viscosidade_100c', 'Viscosidade a 100 °C', 1e-7, (v) => `${num(v * 1e6, 1)} cSt`),
    doFato('oleo.pressao_alerta', 'Limite do painel (manual da FI)', 1000, (v) => `${num(v / 1000, 0)} kPa`),
  ], desenhar);
  const g = caixa(graficos);
  tabelaFatos(alvo, 'E018');

  function desenhar() {
    const e = entradaOleo(p.subst());
    const c = LU.curva(e, 60), r = LU.resumo(e);
    grafico(g, {
      titulo: 'Pressão do óleo conforme a temperatura: em marcha lenta e a 3500 rpm', eixoX: { rotulo: '°C', min: 20, max: 130 }, eixoY: { rotulo: 'kPa', min: 0 },
      series: [
        { nome: 'em marcha lenta', cor: 'var(--tinta)', pontos: c.T.map((T, i) => [C(T), c.pressao[i] / 1000]) },
        { nome: 'a 3500 rpm (onde o painel confere)', cor: 'var(--ok)', pontos: c.T.map((T, i) => [C(T), (c.pressao[i] * e.wAlerta) / e.wLenta / 1000] as [number, number]).filter(([t]) => t >= 45) },
        { nome: 'limite do painel (0,9 bar)', cor: 'var(--erro)', tracejado: true, pontos: [[20, e.pAlerta / 1000], [130, e.pAlerta / 1000]] },
        { nome: 'janela do ícone (50 a 60 °C)', cor: 'var(--erro)', pontos: [[C(e.tAlertaMin), e.pAlerta / 1000], [C(e.tAlertaMax), e.pAlerta / 1000]] },
      ],
      pontos: [{ x: 50, y: e.pCal / 1000, cor: 'var(--ok)', rotulo: 'manual: 60–100 kPa a 50 °C' }, { x: C(e.tAlertaMax), y: r.pressaoJanela / 1000, cor: 'var(--tinta)', rotulo: `${num(r.pressaoJanela / 1000, 0)} kPa a 60 °C e 3500 rpm` }],
    });
    leituras(dl, [
      ['A 50 °C (manual)', `${num(e.pCal / 1000, 0)} kPa; viscosidade ${num(r.nu50 * 1e6, 0)} cSt`],
      [`A ${num(C(e.tQuente), 0)} °C`, `${num(r.pressaoQuente / 1000, 1)} kPa (${num(r.razao * 100, 0)} % da fria); viscosidade ${num(r.nuQuente * 1e6, 1)} cSt`],
      ['O interruptor indicaria pressão baixa?', r.interruptorBaixo ? `sim: ${num(r.pressaoQuente / 1000, 0)} kPa, abaixo dos ${num(e.pAlerta / 1000, 0)} kPa` : 'não'],
      ['O alerta acenderia?', r.alerta ? 'sim' : `não: o painel só confere a pressão acima de ${num((e.wAlerta * 30) / Math.PI, 0)} rpm com o líquido entre ${num(C(e.tAlertaMin), 0)} e ${num(C(e.tAlertaMax), 0)} °C`],
      ['Na janela do ícone (60 °C, 3500 rpm)', `${num(r.pressaoJanela / 1000, 0)} kPa, ${num(r.margemJanela, 2)} vezes o limite: um motor saudável não pisca`],
      ['Óleo do manual', '1,2 L de SAE 20W-50, JASO MA2 (1,4 L com o motor seco)'],
    ]);
  }
  desenhar();
}
