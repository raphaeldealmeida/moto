import { experimentos, fato, type Fato } from './fatos';
import { carga, type Corpo } from './modelos/carga';

const G = fato('const.g').valor;
const L = fato('moto.entre_eixos').valor;

// Parâmetros que o E001 deixa mexer: começam no valor nominal da base e andam dentro da faixa.
interface Controle { id: string; rotulo: string; min: number; max: number; passo: number; valor: number; fmt: (v: number) => string; fato?: Fato }
const doFato = (id: string, rotulo: string, passo: number, fmt: (v: number) => string): Controle => {
  const f = fato(id);
  return { id, rotulo, min: f.faixa[0], max: f.faixa[1], passo, valor: f.valor, fmt, fato: f };
};
const CONF: Record<string, string> = { alta: 'alta', media: 'média', baixa: 'baixa' };
const num = (x: number) => x.toLocaleString('pt-BR', { maximumFractionDigits: 6 });
const n = (casas: number, un = '') => (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }) + un;

const controles: Controle[] = [
  { id: 'ax', rotulo: 'Aceleração (− freando)', min: -1.2 * G, max: 0.8 * G, passo: 0.05, valor: 0, fmt: (v) => `${n(2, ' m/s²')(v)} (${n(2, ' g')(v / G)})` },
  doFato('moto.altura_cg', 'Altura do CG da moto', 0.005, n(3, ' m')),
  doFato('moto.fracao_massa_dianteira', 'Peso da moto na dianteira', 0.005, (v) => n(1, ' %')(v * 100)),
  doFato('piloto.massa', 'Massa do piloto', 1, n(0, ' kg')),
  doFato('piloto.altura_cg', 'Altura do CG do piloto', 0.005, n(3, ' m')),
];
const estado = new Map(controles.map((c) => [c.id, c.valor]));
const v = (id: string) => estado.get(id)!;

function corpos(): Corpo[] {
  return [
    { massa: fato('moto.massa_ordem_de_marcha').valor, x: v('moto.fracao_massa_dianteira') * L, h: v('moto.altura_cg') },
    { massa: v('piloto.massa'), x: fato('piloto.x_cg').valor, h: v('piloto.altura_cg') },
  ];
}

// ---------- controles ----------
const form = document.querySelector<HTMLFormElement>('#controles')!;
for (const c of controles) {
  const rotulo = document.createElement('label');
  rotulo.innerHTML = `<span>${c.rotulo}</span><output id="o-${c.id}"></output>`;
  const input = Object.assign(document.createElement('input'), { type: 'range', min: String(c.min), max: String(c.max), step: String(c.passo), value: String(c.valor) });
  input.setAttribute('aria-label', c.rotulo);
  input.id = `i-${c.id}`;
  input.addEventListener('input', () => { estado.set(c.id, Number(input.value)); desenhar(); });
  rotulo.append(input);
  if (c.fato) {
    const s = document.createElement('small');
    s.textContent = `faixa ${c.fmt(c.min)} a ${c.fmt(c.max)} · ${c.fato.status}, confiança ${CONF[c.fato.confianca]}`;
    rotulo.append(s);
  }
  form.append(rotulo);
}
const reset = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Voltar aos valores da base' });
reset.addEventListener('click', () => {
  for (const c of controles) { estado.set(c.id, c.valor); (document.getElementById(`i-${c.id}`) as HTMLInputElement).value = String(c.valor); }
  desenhar();
});
form.append(reset);

// ---------- cena L0 (lado direito da moto, frente para a direita) ----------
const svg = document.querySelector<SVGSVGElement>('#cena')!;
const NS = 'http://www.w3.org/2000/svg';
const RAIO_T = (17 * 0.0254) / 2 + 0.13 * 0.7; // 130/70-17
const RAIO_D = (17 * 0.0254) / 2 + 0.1 * 0.8;  // 100/80-17
const el = (tag: string, a: Record<string, string | number>, pai: Element = svg) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, val] of Object.entries(a)) e.setAttribute(k, String(val));
  pai.append(e);
  return e;
};
// y do SVG cresce para baixo; a cena usa z para cima, então y = −z.
const ESCALA_N = 0.0002; // m de seta por newton

function seta(x: number, Fz: number, cor: string) {
  // Reação do solo no pneu: nasce no contato e aponta para cima.
  const comp = Math.max(0, Fz) * ESCALA_N;
  const g = el('g', { class: 'seta', stroke: cor, fill: cor });
  if (comp < 0.06) { el('circle', { cx: x, cy: 0, r: 0.015, stroke: 'none' }, g); return g; }
  el('line', { x1: x, y1: 0, x2: x, y2: -comp + 0.05, 'stroke-width': 0.018 }, g);
  el('path', { d: `M ${x} ${-comp} l -0.03 0.055 l 0.06 0 z`, stroke: 'none' }, g);
  return g;
}

function desenhar() {
  for (const c of controles) document.getElementById(`o-${c.id}`)!.textContent = c.fmt(v(c.id));
  const cs = corpos();
  const s = carga({ g: G, L, corpos: cs, ax: v('ax') });
  svg.replaceChildren();
  el('line', { x1: -0.45, y1: 0, x2: 1.85, y2: 0, class: 'solo' });
  // Esqueleto L0: rodas, quadro como linha entre eixos e banco, caixas do motor e do piloto.
  el('circle', { cx: 0, cy: -RAIO_T, r: RAIO_T, class: 'roda' });
  el('circle', { cx: L, cy: -RAIO_D, r: RAIO_D, class: 'roda' });
  el('polyline', { points: `0,${-RAIO_T} 0.45,-0.78 1.15,-0.95 ${L},${-RAIO_D}`, class: 'quadro' });
  el('rect', { x: 0.55, y: -0.62, width: 0.42, height: 0.32, class: 'caixa' });
  el('text', { x: 0.76, y: -0.44, class: 'rotulo-peca' }).textContent = 'motor';
  const p = cs[1];
  if (p.massa > 0) el('rect', { x: p.x - 0.14, y: -p.h - 0.28, width: 0.28, height: 0.56, rx: 0.06, class: 'caixa piloto' });
  // CGs: da moto, do piloto e o combinado.
  for (const [c, cls] of [[cs[0], 'cg-parcial'], [cs[1], 'cg-parcial'], [{ x: s.xCg, h: s.hCg }, 'cg']] as const) {
    el('circle', { cx: c.x, cy: -c.h, r: cls === 'cg' ? 0.035 : 0.02, class: cls });
  }
  el('text', { x: s.xCg + 0.05, y: -s.hCg - 0.04, class: 'rotulo' }).textContent = 'CG';
  // Inércia aparente no CG (para trás acelerando, para a frente freando) e cargas nos pneus.
  const ax = v('ax');
  if (Math.abs(ax) > 0.01) {
    const comp = -ax * 0.04;
    const g = el('g', { class: 'inercia' });
    el('line', { x1: s.xCg, y1: -s.hCg, x2: s.xCg + comp, y2: -s.hCg, 'stroke-width': 0.012 }, g);
  }
  seta(0, s.FzTras, s.FzTras < 0 ? 'var(--erro)' : 'var(--tras)');
  seta(L, s.FzDiant, s.FzDiant < 0 ? 'var(--erro)' : 'var(--diant)');
  el('text', { x: 0, y: 0.1, class: 'rotulo centro' }).textContent = n(0, ' N')(s.FzTras);
  el('text', { x: L, y: 0.1, class: 'rotulo centro' }).textContent = n(0, ' N')(s.FzDiant);

  const pct = (f: number) => n(0, ' %')((100 * f) / (s.massa * G));
  const linhas: [string, string][] = [
    ['Massa total', n(0, ' kg')(s.massa)],
    ['CG combinado', `${n(3, ' m')(s.xCg)} à frente do eixo traseiro, ${n(3, ' m')(s.hCg)} de altura`],
    ['Carga parada', `dianteira ${n(0, ' N')(s.FzDiantEstatica)} (${pct(s.FzDiantEstatica)}) · traseira ${n(0, ' N')(s.FzTrasEstatica)} (${pct(s.FzTrasEstatica)})`],
    ['Transferida', `${n(0, ' N')(Math.abs(s.deltaFz))} para a ${s.deltaFz < 0 ? 'dianteira' : 'traseira'}`],
    ['Agora', `dianteira ${pct(s.FzDiant)} · traseira ${pct(s.FzTras)}`],
    ['Limite de empinar', `${n(2, ' m/s²')(s.axEmpina)} (${n(2, ' g')(s.axEmpina / G)}), se o pneu e o motor permitirem`],
    ['Limite de stoppie', `${n(2, ' m/s²')(s.axStoppie)} (${n(2, ' g')(s.axStoppie / G)}), se o pneu permitir`],
  ];
  if (s.FzDiant < 0 || s.FzTras < 0) linhas.push(['Atenção', 'uma roda saiu do chão: o modelo quase estático deixa de valer aqui']);
  document.querySelector('#leituras')!.innerHTML = linhas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
}

// ---------- tabela de fatos do experimento ativo ----------
const e001 = experimentos.find((x) => x.id === 'E001')!;
const tabela = document.querySelector<HTMLTableElement>('#fatos')!;
tabela.innerHTML = `<thead><tr><th>Fato</th><th>Valor</th><th>Faixa</th><th>Status</th><th>Fonte</th></tr></thead>`;
const corpo = tabela.createTBody();
for (const id of e001.fatos) {
  const f = fato(id);
  const tr = document.createElement('tr');
  const fonte = f.fonte.documento ? `${f.fonte.documento}, ${f.fonte.local}` : f.fonte.local;
  tr.innerHTML = `<td>${f.nome}<br><code>${f.id}</code></td><td>${num(f.valor)} ${f.unidade === '1' ? '' : f.unidade}</td><td>${num(f.faixa[0])} a ${num(f.faixa[1])}</td>`
    + `<td><span class="selo ${f.status}">${f.status}</span><br><small>confiança ${CONF[f.confianca]}</small></td>`
    + `<td><small>${fonte}${f.nota ? `<br><em>${f.nota}</em>` : ''}</small></td>`;
  corpo.append(tr);
}

desenhar();
