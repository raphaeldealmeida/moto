import { bielaManivela, cadeiaTorque, interpolar } from '../modelos/trem';
import { curvaTorque, trem, valor } from '../parametros';
import { cabecalho, caixa, doFato, h, layout, leituras, num, painel, rpm, tabelaFatos } from './comum';
import { grafico } from './grafico';

const NS = 'http://www.w3.org/2000/svg';

export function montarE004(alvo: HTMLElement) {
  cabecalho(alvo, 'E004', 'Do pistão ao pneu', [
    'Em que ângulo do virabrequim a mesma força no pistão gera mais torque: 30°, 75° ou 120° depois do ponto morto superior?',
    'Em 1ª marcha a 8.000 rpm, qual a força de tração no pneu traseiro, em newtons?',
    'Quanto torque chega à roda em 1ª comparado com a 6ª (razão)?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  const cena = h('div', { class: 'biela' });
  const tabela = h('div', { class: 'rolagem' });
  visual.append(cena, tabela);
  const p = painel(lado, [
    { id: 'theta', rotulo: 'Ângulo do virabrequim (0 = PMS)', min: 0, max: 360, passo: 1, valor: 75, fmt: (v) => `${num(v, 0)}°` },
    { id: 'pressao', rotulo: 'Pressão dos gases sobre o pistão', min: 0, max: 60, passo: 0.5, valor: 30, fmt: (v) => `${num(v, 1)} bar` },
    { id: 'rpm', rotulo: 'Rotação do motor', min: 1500, max: 10500, passo: 50, valor: 8000, fmt: (v) => `${num(v, 0)} rpm` },
    doFato('motor.biela', 'Comprimento da biela', 0.001, (v) => `${num(v * 1000, 0)} mm`),
    doFato('trans.final', 'Redução final', 0.01, (v) => `${num(v, 3)} (${num(v * 14, 0)}/14)`),
    doFato('trans.eficiencia', 'Eficiência da transmissão', 0.01, (v) => `${num(v * 100, 0)} %`),
  ], desenhar);
  const gTheta = caixa(graficos);
  const gCurva = caixa(graficos);
  tabelaFatos(alvo, 'E004');

  function desenhar() {
    const s = p.subst();
    const bm = { curso: valor('motor.curso', s), biela: valor('motor.biela', s) };
    const area = (Math.PI * valor('motor.diametro', s) ** 2) / 4;
    const F = p.v('pressao') * 1e5 * area;
    const th = (p.v('theta') * Math.PI) / 180;
    const r = bielaManivela(bm, th, F);
    desenharBiela(cena, bm, th, r.torque);
    const w = (p.v('rpm') * Math.PI) / 30;
    const curva = curvaTorque(s);
    const T = interpolar(curva, w);
    const tr = trem(s);
    const linhas = [1, 2, 3, 4, 5, 6].map((m) => ({ m, ...cadeiaTorque(tr, m, T, w) }));
    tabela.innerHTML = `<table><thead><tr><th>Marcha</th><th>Redução total</th><th>Torque na roda</th><th>Força no pneu</th><th>Velocidade a ${num(p.v('rpm'), 0)} rpm</th></tr></thead><tbody>${
      linhas.map((l) => `<tr><td>${l.m}ª</td><td>${num(l.reducao)} : 1</td><td>${num(l.torqueRoda, 0)} N·m</td><td>${num(l.forcaPneu, 0)} N</td><td>${num(l.velocidade * 3.6, 0)} km/h</td></tr>`).join('')}</tbody></table>`;
    leituras(dl, [
      ['Força dos gases no pistão', `${num(F, 0)} N (${num(F / 9.80665, 0)} kgf)`],
      ['Braço efetivo da manivela', `${num(r.braco * 1000, 1)} mm (a manivela tem ${num(bm.curso * 500, 1)} mm)`],
      ['Torque instantâneo', `${num(r.torque)} N·m`],
      ['Força lateral do pistão na parede', `${num(r.forcaLateral, 0)} N`],
      ['Torque médio do motor a essa rotação', `${num(T)} N·m (curva estimada)`],
      ['Razão de torque 1ª / 6ª', num(linhas[0].torqueRoda / linhas[5].torqueRoda)],
    ]);
    const angs: number[] = [];
    for (let a = 0; a <= 360; a += 2) angs.push(a);
    grafico(gTheta, {
      titulo: 'Torque no virabrequim por uma força constante no pistão',
      eixoX: { rotulo: 'ângulo do virabrequim (°)', min: 0, max: 360 },
      eixoY: { rotulo: 'torque (N·m)' },
      series: [{ nome: `força de ${num(F, 0)} N`, cor: 'var(--diant)', pontos: angs.map((a) => [a, bielaManivela(bm, (a * Math.PI) / 180, F).torque]) }],
      pontos: [{ x: p.v('theta'), y: r.torque, cor: 'var(--erro)' }],
      marcadores: [{ x: 180, rotulo: 'PMI' }],
    });
    const rpms: number[] = [];
    for (let x = 1500; x <= 11000; x += 100) rpms.push(x);
    const pot = (x: number) => (interpolar(curva, (x * Math.PI) / 30) * x * Math.PI) / 30 / 1000;
    grafico(gCurva, {
      titulo: 'Curva do motor (estimada, ancorada em dois pontos oficiais)',
      eixoX: { rotulo: 'rotação (rpm)', min: 1500, max: 11000 },
      eixoY: { rotulo: 'torque (N·m) e potência (kW)', min: 0 },
      series: [
        { nome: 'torque (N·m)', cor: 'var(--diant)', pontos: rpms.map((x) => [x, interpolar(curva, (x * Math.PI) / 30)]) },
        { nome: 'potência (kW)', cor: 'var(--tras)', pontos: rpms.map((x) => [x, pot(x)]) },
      ],
      pontos: [
        { x: 8000, y: valor('motor.torque_max'), cor: 'var(--ok)', rotulo: 'oficial' },
        { x: 9750, y: valor('motor.potencia_max') / 1000, cor: 'var(--ok)', rotulo: 'oficial' },
        { x: p.v('rpm'), y: T, cor: 'var(--erro)' },
      ],
      marcadores: [{ x: (valor('motor.rot_limite') * 30) / Math.PI, rotulo: `corte ${rpm(valor('motor.rot_limite'))}` }],
    });
  }
  desenhar();
}

function desenharBiela(alvo: HTMLElement, bm: { curso: number; biela: number }, th: number, torque: number) {
  const r = bm.curso / 2, l = bm.biela;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-0.09 -0.16 0.18 0.2');
  svg.setAttribute('class', 'cena');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Biela e manivela no ângulo escolhido');
  const add = (tag: string, a: Record<string, string | number>) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
    svg.append(e);
    return e;
  };
  // y para cima é negativo no SVG; θ medido a partir do topo, girando no sentido horário na figura.
  const mx = r * Math.sin(th), my = -r * Math.cos(th);
  const py = -(r * Math.cos(th) + Math.sqrt(l * l - r * r * Math.sin(th) ** 2));
  const D = 0.072;
  add('rect', { x: -D / 2 - 0.004, y: -(r + l) - 0.05, width: D + 0.008, height: 2 * r + 0.06, class: 'cilindro' });
  add('circle', { cx: 0, cy: 0, r: r + 0.008, class: 'virabrequim' });
  add('rect', { x: -D / 2, y: py - 0.02, width: D, height: 0.035, rx: 0.003, class: 'pistao' });
  add('line', { x1: 0, y1: py, x2: mx, y2: my, class: 'biela-linha' });
  add('line', { x1: 0, y1: 0, x2: mx, y2: my, class: 'manivela' });
  add('circle', { cx: mx, cy: my, r: 0.005, class: 'pino' });
  add('circle', { cx: 0, cy: py, r: 0.004, class: 'pino' });
  const t = add('text', { x: 0, y: 0.035, class: 'rotulo-biela' });
  t.textContent = `${num(torque, 1)} N·m`;
  alvo.replaceChildren(svg);
}
