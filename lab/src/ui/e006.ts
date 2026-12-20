import { frenagemRoda, mu, type ParametrosAbs, type SaidaRoda } from '../modelos/roda';
import { cadeiaFreio } from '../modelos/freio';
import { ABS_DIDATICO, entradaCadeia, entradaRoda, formulaMagica, valor } from '../parametros';
import { G, adiado, cabecalho, caixa, doFato, h, layout, leituras, num, painel, tabelaFatos } from './comum';
import { grafico } from './grafico';

/** E006 e E007 dividem a mesma simulação; o E007 liga o ABS e compara. */
export function montarRoda(alvo: HTMLElement, comAbs: boolean) {
  const id = comAbs ? 'E007' : 'E006';
  if (comAbs) cabecalho(alvo, id, 'O que o ABS muda', [
    'No seco, o ABS encurta a frenagem em relação à roda travada?',
    'Quantas vezes por segundo o ABS alivia a pressão?',
    'No molhado, o ABS ganha mais ou menos do que no seco?',
  ]);
  else cabecalho(alvo, id, 'Quando a roda trava', [
    'Com a roda travada, a moto para em distância maior ou menor do que no limite sem travar? Quanto, em %?',
    'Se a distância muda pouco, por que travar a roda dianteira é tão perigoso?',
    'No molhado, com a mesma força na manete, a roda trava antes ou depois?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  const gV = caixa(visual);
  const controles = [
    { id: 'F', rotulo: 'Força dos dedos na manete', min: 20, max: 400, passo: 5, valor: comAbs ? 300 : 200, fmt: (v: number) => `${num(v, 0)} N` },
    { id: 'v0', rotulo: 'Velocidade inicial', min: 20, max: 120, passo: 1, valor: 80, fmt: (v: number) => `${num(v, 0)} km/h` },
    { id: 'piso', rotulo: 'Piso: 0 = seco, 1 = molhado', min: 0, max: 1, passo: 1, valor: 0, fmt: (v: number) => (v ? 'molhado' : 'seco') },
    doFato('freio.tempo_subida', 'Tempo para apertar a manete', 0.01, (v) => `${num(v)} s`, [0.02, 0.8]),
    doFato('pneu.comprimento_relaxacao', 'Comprimento de relaxação do pneu', 0.01, (v) => `${num(v * 100, 0)} cm`),
    doFato('roda.d.inercia_giro', 'Inércia da roda dianteira', 0.01, (v) => `${num(v)} kg·m²`),
  ];
  if (comAbs) controles.push(
    { id: 'lim', rotulo: 'ABS: escorregamento que manda aliviar', min: 0.05, max: 0.4, passo: 0.01, valor: ABS_DIDATICO.lambdaLim, fmt: (v: number) => `${num(v * 100, 0)} %` },
    { id: 'taxa', rotulo: 'ABS: velocidade da reaplicação lenta', min: 20, max: 400, passo: 10, valor: ABS_DIDATICO.taxaSubida / 1e5, fmt: (v: number) => `${num(v, 0)} bar/s` },
  );
  const p = painel(lado, controles, adiado(desenhar));
  const gMu = caixa(graficos);
  const gK = caixa(graficos);
  const comp = h('div', { class: 'validacao' });
  graficos.append(comp);
  tabelaFatos(alvo, id);

  function desenhar() {
    const s = p.subst();
    const molhado = p.v('piso') === 1;
    const v0 = p.v('v0') / 3.6;
    const abs: ParametrosAbs | null = comAbs ? { ...ABS_DIDATICO, lambdaLim: p.v('lim'), lambdaRe: p.v('lim') / 2, taxaSubida: p.v('taxa') * 1e5 } : null;
    const r = frenagemRoda(entradaRoda(p.v('F'), v0, s, { abs }, molhado));
    const outro: SaidaRoda | null = comAbs ? frenagemRoda(entradaRoda(p.v('F'), v0, s, { abs: null }, molhado)) : null;
    const mf = formulaMagica(s, molhado);
    const pressao = cadeiaFreio(entradaCadeia(p.v('F'), s)).pressao;
    const sub = r.amostras.filter((_, i) => i % 2 === 0);
    grafico(gV, {
      titulo: comAbs ? 'Velocidade da moto e da roda, com ABS' : 'Velocidade da moto e da roda',
      eixoX: { rotulo: 'tempo (s)', min: 0 },
      eixoY: { rotulo: 'velocidade (km/h)', min: 0 },
      series: [
        { nome: 'moto', cor: 'var(--tinta)', pontos: sub.map((a) => [a.t, a.v * 3.6]) },
        { nome: 'periferia da roda dianteira', cor: 'var(--diant)', pontos: sub.map((a) => [a.t, a.vRoda * 3.6]) },
        ...(outro ? [{ nome: 'moto sem ABS', cor: 'var(--erro)', tracejado: true, pontos: outro.amostras.filter((_, i) => i % 2 === 0).map((a) => [a.t, a.v * 3.6] as [number, number]) }] : []),
      ],
    });
    const ks: number[] = [];
    for (let k = 0; k <= 1.0001; k += 0.005) ks.push(k);
    const pico = ks.reduce((b, k) => (Math.abs(mu(mf, -k)) > Math.abs(mu(mf, -b)) ? k : b), 0);
    grafico(gMu, {
      titulo: 'Atrito do pneu conforme o escorregamento (fórmula mágica)',
      eixoX: { rotulo: 'escorregamento (%); 100 % = roda travada', min: 0, max: 100 },
      eixoY: { rotulo: 'μ (força / carga)', min: 0, max: 1.3 },
      series: [{ nome: molhado ? 'molhado' : 'seco', cor: 'var(--diant)', pontos: ks.map((k) => [k * 100, Math.abs(mu(mf, -k))]) }],
      marcadores: [{ x: pico * 100, rotulo: `pico em ${num(pico * 100, 0)} %` }],
      pontos: [{ x: 100, y: Math.abs(mu(mf, -1)), cor: 'var(--erro)', rotulo: 'travada' }],
    });
    grafico(gK, {
      titulo: comAbs ? 'Escorregamento e pressão no freio' : 'Escorregamento da roda dianteira',
      eixoX: { rotulo: 'tempo (s)', min: 0 },
      eixoY: { rotulo: comAbs ? 'escorregamento (%) e pressão (bar)' : 'escorregamento (%)', min: 0 },
      series: [
        { nome: 'escorregamento (%)', cor: 'var(--diant)', pontos: sub.map((a) => [a.t, -a.kappa * 100]) },
        ...(comAbs ? [{ nome: 'pressão na pinça (bar)', cor: 'var(--tras)', pontos: sub.map((a) => [a.t, a.p / 1e5] as [number, number]) },
          { nome: 'pressão do cilindro mestre (bar)', cor: 'var(--suave)', tracejado: true, pontos: sub.map((a) => [a.t, Math.min(1, a.t / valor('freio.tempo_subida', s)) * pressao / 1e5] as [number, number]) }] : []),
      ],
      marcadores: [{ y: pico * 100, rotulo: 'pico de atrito' }],
    });
    const linhas: [string, string][] = [
      ['Distância de parada', `${num(r.distancia, 1)} m em ${num(r.tempo)} s`],
      ['Desaceleração média', `${num(r.desacMedia / G)} g`],
      ['Roda travada', r.travou ? `sim, por ${num(r.tempoTravado)} s` : 'não'],
      ['Pressão pedida', `${num(pressao / 1e5, 1)} bar`],
    ];
    if (r.traseiraLevantou) linhas.push(['Atenção', 'em algum instante a traseira sairia do chão (stoppie): ali a desaceleração foi limitada a tombar para a frente e o modelo quase estático deixa de valer']);
    if (comAbs) linhas.push(['Alívios do ABS', `${r.ciclosAbs} (${num(r.ciclosAbs / r.tempo, 1)} por segundo)`]);
    leituras(dl, linhas);
    if (comAbs && outro) {
      const ganho = (100 * (outro.distancia - r.distancia)) / outro.distancia;
      comp.innerHTML = `<h3>Com e sem ABS, mesma mão</h3>
        <p>Sem ABS: ${num(outro.distancia, 1)} m${outro.travou ? `, roda travada por ${num(outro.tempoTravado)} s` : ''}. Com ABS: ${num(r.distancia, 1)} m${r.travou ? `, travou por ${num(r.tempoTravado)} s` : ', sem travar'}.
        Diferença: <strong>${num(Math.abs(ganho), 1)} % ${ganho >= 0 ? 'mais curto' : 'mais longo'} com ABS</strong>.</p>
        <p>O modelo só tem a direção longitudinal. O maior ganho do ABS não aparece aqui: com a roda dianteira girando, o pneu ainda segura força lateral, e a moto não cai nem perde a direção.
        O controlador é didático (lógica de limiares clássica), não o da Bosch/Continental, cujos parâmetros não são públicos.</p>`;
    } else comp.innerHTML = `<p>O modelo só tem a direção longitudinal. Uma roda dianteira travada perde quase toda a força lateral e a moto cai: isso não aparece na distância de parada.</p>`;
  }
  desenhar();
}
