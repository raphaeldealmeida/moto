// F7, leva 3: página da E019 (consumo na estrada).
import * as CS from '../modelos/consumo';
import { entradaConsumo, valor } from '../parametros';
import { cabecalho, caixa, doFato, h, layout, leituras, num, painel, tabelaFatos } from './comum';
import { grafico } from './grafico';

export function montarE019(alvo: HTMLElement) {
  cabecalho(alvo, 'E019', 'Consumo na estrada: quantos km/l e qual a autonomia', [
    'A 80 km/h constantes, quantos km por litro a moto faz?',
    'Com os 12 L do tanque, quantos km dá para rodar nessa velocidade?',
    'Quanto o consumo piora de 80 para 120 km/h, e por quê?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  visual.prepend(h('p', { class: 'selo-validacao peq' }, 'Validação fraca (regra escrita antes): os 41,1 km/l da Autocar India (2012, carburada) caem na faixa do modelo, mas na ponta; no Monte Carlo, ficam acima do percentil 95. O teste não diz a velocidade, e o consumo específico do motor é de livro.'));
  const p = painel(lado, [
    doFato('estrada.velocidade_cruzeiro', 'Velocidade de cruzeiro', 0.278, (v) => `${num(v * 3.6, 0)} km/h`, [13.9, 36.1]),
    doFato('motor.bsfc_cruzeiro', 'Consumo específico do motor', 2.78e-9, (v) => `${num(v * 3.6e9, 0)} g/kWh`),
    doFato('piloto.massa', 'Massa do piloto', 1, (v) => `${num(v, 0)} kg`),
    doFato('pneu.resistencia_rolamento', 'Resistência ao rolamento', 0.001, (v) => num(v, 3)),
  ], desenhar);
  const g = caixa(graficos);
  tabelaFatos(alvo, 'E019');
  visual.append(h('p', { class: 'peq' }, 'Abaixo de ~50 km/h o modelo exagera o km/l: o consumo específico real piora muito em carga leve, e aqui ele é constante.'));

  function desenhar() {
    const e = entradaConsumo(p.subst());
    const r = CS.resumo(e);
    const c = CS.curva(e, 40, 50 / 3.6, 130 / 3.6);
    grafico(g, {
      titulo: 'Consumo em velocidade constante, na moto testada', eixoX: { rotulo: 'km/h', min: 50, max: 130 }, eixoY: { rotulo: 'km/l', min: 0 },
      series: [{ nome: 'modelo', cor: 'var(--tinta)', pontos: c.v.map((v, i) => [v * 3.6, c.economia[i] / 1e6]) }],
      pontos: [{ x: e.v * 3.6, y: valor('teste.consumo_estrada') / 1e6, cor: 'var(--ok)', rotulo: 'Autocar: 41,1 km/l (velocidade não dita)' }],
    });
    const r120 = CS.ponto(e, 120 / 3.6);
    leituras(dl, [
      [`A ${num(e.v * 3.6, 0)} km/h`, `${num(r.economia / 1e6, 1)} km/l (${num(r.litrosPor100km, 2)} L/100 km)`],
      ['Autonomia com 12 L', `${num(r.autonomia / 1000, 0)} km`],
      ['Potência pedida ao motor', `${num(r.potencia / 1000, 1)} kW`],
      ['A 120 km/h', `${num(r120.economia / 1e6, 1)} km/l (${num(r120.potencia / 1000, 1)} kW)`],
    ]);
  }
  desenhar();
}
