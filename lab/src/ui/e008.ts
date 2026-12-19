import { BENCHMARK, autovalores, faixaEstavel, simular, type ParametrosWhipple } from '../modelos/whipple';
import { whippleNs200 } from '../parametros';
import { adiado, cabecalho, caixa, doFato, h, layout, leituras, num, painel, tabelaFatos } from './comum';
import { grafico } from './grafico';

export function montarE008(alvo: HTMLElement) {
  cabecalho(alvo, 'E008', 'Por que a moto se equilibra sozinha', [
    'A partir de que velocidade a NS200, sem ninguém mexendo no guidão, para de cair sozinha?',
    'Para virar para a direita, para que lado o piloto empurra o guidão primeiro?',
    'Aumentar o trail deixa a faixa de velocidades estável mais larga ou mais estreita?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  const gEig = caixa(visual);
  const p = painel(lado, [
    { id: 'modelo', rotulo: 'Modelo: 0 = NS200 + piloto, 1 = bicicleta do benchmark', min: 0, max: 1, passo: 1, valor: 0, fmt: (v) => (v ? 'benchmark (Meijaard 2007)' : 'NS200 + piloto') },
    { id: 'v', rotulo: 'Velocidade para a simulação', min: 1, max: 40, passo: 0.5, valor: 10, fmt: (v) => `${num(v, 1)} m/s (${num(v * 3.6, 0)} km/h)` },
    { id: 'T', rotulo: 'Torque no guidão (+ = para a direita), por 0,3 s', min: -20, max: 20, passo: 0.5, valor: 5, fmt: (v) => `${num(v, 1)} N·m` },
    doFato('dir.trail', 'Trail', 0.001, (v) => `${num(v * 1000, 0)} mm`, [0.02, 0.15]),
    doFato('dir.caster', 'Cáster', 0.0017, (v) => `${num((v * 180) / Math.PI, 1)}°`, [0.35, 0.55]),
    doFato('corpo.raio_giro_x', 'Raio de giração em rolagem', 0.01, (v) => `${num(v)} m`),
  ], adiado(desenhar));
  const gSim = caixa(graficos);
  const nota = h('div', { class: 'validacao' });
  graficos.append(nota);
  tabelaFatos(alvo, 'E008');

  function desenhar() {
    const bench = p.v('modelo') === 1;
    const par: ParametrosWhipple = bench ? BENCHMARK : whippleNs200(p.subst());
    const vMax = bench ? 10 : 40;
    const vs: number[] = [];
    for (let v = 0; v <= vMax + 1e-9; v += vMax / 200) vs.push(v);
    const av = vs.map((v) => autovalores(par, v));
    const re = (i: number) => vs.map((v, k) => [v, av[k][i][0]] as [number, number]);
    const imMax = vs.map((v, k) => [v, Math.max(...av[k].map((r) => Math.abs(r[1])))] as [number, number]);
    const fe = faixaEstavel(par, vMax);
    grafico(gEig, {
      titulo: 'Autovalores: parte real (< 0 = modo estável) e frequência do weave',
      eixoX: { rotulo: 'velocidade (m/s)', min: 0, max: vMax },
      eixoY: { rotulo: 'autovalor (1/s)', min: -12, max: 12 },
      series: [
        { nome: 'parte real dos 4 modos', cor: 'var(--diant)', pontos: re(0) },
        { nome: '', cor: 'var(--diant)', pontos: re(1) },
        { nome: '', cor: 'var(--diant)', pontos: re(2) },
        { nome: '', cor: 'var(--diant)', pontos: re(3) },
        { nome: 'parte imaginária (oscilação)', cor: 'var(--tras)', tracejado: true, pontos: imMax },
      ],
      faixas: fe ? [{ x0: fe.vWeave, x1: Math.min(fe.vCapsize, vMax), rotulo: 'estável sem piloto', cor: 'var(--faixa-ok)' }] : [],
      marcadores: [{ x: p.v('v'), rotulo: 'simulação' }],
    });
    const v = p.v('v');
    const sim = simular(par, v, p.v('T'), 0, 0.3, 5, 0.001);
    const grau = 180 / Math.PI;
    grafico(gSim, {
      titulo: `Resposta a um toque no guidão a ${num(v * 3.6, 0)} km/h`,
      eixoX: { rotulo: 'tempo (s)', min: 0, max: 5 },
      eixoY: { rotulo: 'ângulo (°)', min: -30, max: 30 },
      series: [
        { nome: 'inclinação (rolagem, + = direita)', cor: 'var(--diant)', pontos: sim.map((a) => [a.t, a.phi * grau]) },
        { nome: 'esterço (+ = direita)', cor: 'var(--tras)', pontos: sim.map((a) => [a.t, a.delta * grau]) },
      ],
      faixas: [{ x0: 0, x1: 0.3, rotulo: 'torque', cor: 'var(--faixa)' }],
    });
    const autov = autovalores(par, v);
    leituras(dl, [
      ['Faixa estável sem piloto', fe ? `${num(fe.vWeave, 2)} a ${Number.isFinite(fe.vCapsize) ? num(fe.vCapsize, 2) : '∞'} m/s (${num(fe.vWeave * 3.6, 0)} a ${Number.isFinite(fe.vCapsize) ? num(fe.vCapsize * 3.6, 0) : '∞'} km/h)` : 'nenhuma até ' + vMax + ' m/s'],
      ['Abaixo dela', 'o weave cresce: a moto oscila e cai se ninguém corrigir'],
      ['Acima dela', 'o capsize cresce devagar: a moto tomba lentamente para um lado'],
      ['Autovalores na velocidade escolhida', autov.map(([a, b]) => (b ? `${num(a)} ± ${num(Math.abs(b))}i` : num(a))).filter((_, i, l) => l.indexOf(_) === i).join(' · ')],
      ['Depois do toque', sim[sim.length - 1].phi * grau > 0 ? 'inclinada para a direita' : 'inclinada para a esquerda'],
    ]);
    nota.innerHTML = `<h3>O que este modelo é (e não é)</h3>
      <p>Whipple linear: rodas finas e rígidas, sem pneu, sem suspensão e piloto rígido. A bicicleta do benchmark reproduz os valores publicados por Meijaard et al. (2007) até 10⁻¹⁴ (teste automático). Isso <strong>verifica</strong> o código, mas não <strong>valida</strong> a NS200: a uma moto real, o pneu (com seu comprimento de relaxação) acrescenta o wobble e muda o weave em alta velocidade.</p>
      <p>Os parâmetros da NS200 são estimados (massas, inércias e produto de inércia IBxz = 0 por falta de dado). Mexa no trail e no cáster e veja quanto a faixa estável depende deles.</p>`;
  }
  desenhar();
}
