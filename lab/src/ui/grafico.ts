// Gráfico de linhas em SVG, sem dependências. Eixos com marcas "redondas", legenda e marcadores.
const NS = 'http://www.w3.org/2000/svg';

export interface Serie { nome: string; pontos: [number, number][]; cor: string; tracejado?: boolean; largura?: number; passos?: boolean }
export interface Marcador { x?: number; y?: number; rotulo: string; cor?: string }
export interface Faixa { x0: number; x1: number; rotulo?: string; cor?: string }
export interface OpcoesGrafico {
  titulo?: string;
  eixoX: { rotulo: string; min?: number; max?: number };
  eixoY: { rotulo: string; min?: number; max?: number };
  series: Serie[];
  marcadores?: Marcador[];
  faixas?: Faixa[];
  pontos?: { x: number; y: number; cor: string; rotulo?: string }[];
}

function marcas(min: number, max: number, alvo = 5): number[] {
  const bruto = (max - min) / alvo;
  const ordem = 10 ** Math.floor(Math.log10(bruto));
  const passo = [1, 2, 2.5, 5, 10].map((m) => m * ordem).find((p) => p >= bruto) ?? bruto;
  const out: number[] = [];
  for (let v = Math.ceil(min / passo) * passo; v <= max + passo * 1e-9; v += passo) out.push(Math.abs(v) < passo * 1e-9 ? 0 : v);
  return out;
}

const fmt = (v: number) => {
  const a = Math.abs(v);
  const casas = a === 0 || a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3;
  return v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
};

export function grafico(alvo: HTMLElement, o: OpcoesGrafico): void {
  const W = 640, H = 340, m = { e: 62, d: 16, t: o.titulo ? 30 : 14, b: 46 };
  const xs = o.series.flatMap((s) => s.pontos.map((p) => p[0])).filter(Number.isFinite);
  const ys = o.series.flatMap((s) => s.pontos.map((p) => p[1])).filter(Number.isFinite);
  for (const p of o.pontos ?? []) { xs.push(p.x); ys.push(p.y); }
  let x0 = o.eixoX.min ?? Math.min(...xs), x1 = o.eixoX.max ?? Math.max(...xs);
  let y0 = o.eixoY.min ?? Math.min(0, ...ys), y1 = o.eixoY.max ?? Math.max(...ys);
  if (!(x1 > x0)) { x1 = x0 + 1; }
  if (!(y1 > y0)) { y1 = y0 + 1; }
  if (o.eixoY.max === undefined) y1 += (y1 - y0) * 0.05;
  const X = (v: number) => m.e + ((v - x0) / (x1 - x0)) * (W - m.e - m.d);
  const Y = (v: number) => H - m.b - ((v - y0) / (y1 - y0)) * (H - m.t - m.b);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('class', 'grafico');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', o.titulo ?? `${o.eixoY.rotulo} por ${o.eixoX.rotulo}`);
  const add = (tag: string, a: Record<string, string | number>, texto?: string) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
    if (texto !== undefined) e.textContent = texto;
    svg.append(e);
    return e;
  };
  if (o.titulo) add('text', { x: m.e, y: 18, class: 'g-titulo' }, o.titulo);
  for (const f of o.faixas ?? []) {
    const a = X(Math.max(x0, f.x0)), b = X(Math.min(x1, f.x1));
    if (b > a) {
      add('rect', { x: a, y: m.t, width: b - a, height: H - m.t - m.b, fill: f.cor ?? 'var(--faixa)', class: 'g-faixa' });
      if (f.rotulo) add('text', { x: (a + b) / 2, y: m.t + 14, class: 'g-rotulo-faixa' }, f.rotulo);
    }
  }
  for (const v of marcas(x0, x1)) {
    add('line', { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, class: 'g-grade' });
    add('text', { x: X(v), y: H - m.b + 16, class: 'g-marca g-centro' }, fmt(v));
  }
  for (const v of marcas(y0, y1)) {
    add('line', { x1: m.e, x2: W - m.d, y1: Y(v), y2: Y(v), class: v === 0 ? 'g-zero' : 'g-grade' });
    add('text', { x: m.e - 6, y: Y(v) + 4, class: 'g-marca g-direita' }, fmt(v));
  }
  add('text', { x: (m.e + W - m.d) / 2, y: H - 8, class: 'g-eixo g-centro' }, o.eixoX.rotulo);
  const ry = add('text', { x: 14, y: (m.t + H - m.b) / 2, class: 'g-eixo g-centro' }, o.eixoY.rotulo);
  ry.setAttribute('transform', `rotate(-90 14 ${(m.t + H - m.b) / 2})`);
  // Recorte da área útil.
  const id = `r${Math.random().toString(36).slice(2, 8)}`;
  const defs = add('defs', {});
  const cp = document.createElementNS(NS, 'clipPath');
  cp.setAttribute('id', id);
  const r = document.createElementNS(NS, 'rect');
  for (const [k, v] of Object.entries({ x: m.e, y: m.t, width: W - m.e - m.d, height: H - m.t - m.b })) r.setAttribute(k, String(v));
  cp.append(r); defs.append(cp);
  for (const s of o.series) {
    const pts = s.pontos.filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
    if (pts.length < 2) continue;
    let d = '';
    pts.forEach((p, i) => {
      if (i === 0) d += `M${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`;
      else if (s.passos) d += `H${X(p[0]).toFixed(1)}V${Y(p[1]).toFixed(1)}`;
      else d += `L${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`;
    });
    add('path', { d, fill: 'none', stroke: s.cor, 'stroke-width': s.largura ?? 2, 'stroke-dasharray': s.tracejado ? '6 4' : 'none', 'clip-path': `url(#${id})`, 'stroke-linejoin': 'round' });
  }
  // Rótulos de marcadores verticais próximos não se sobrepõem: cada um desce para a primeira linha livre.
  const fimDaLinha: number[] = [];
  const verticais = (o.marcadores ?? []).filter((mk) => mk.x !== undefined && mk.x >= x0 && mk.x <= x1).sort((a, b) => a.x! - b.x!);
  const linhaDe = new Map<Marcador, number>();
  for (const mk of verticais) {
    const ini = X(mk.x!) + 4, larg = mk.rotulo.length * 6.2;
    let l = fimDaLinha.findIndex((fim) => ini > fim + 6);
    if (l < 0) { l = fimDaLinha.length; fimDaLinha.push(0); }
    fimDaLinha[l] = ini + larg;
    linhaDe.set(mk, l);
  }
  for (const mk of o.marcadores ?? []) {
    if (mk.x !== undefined && mk.x >= x0 && mk.x <= x1) {
      add('line', { x1: X(mk.x), x2: X(mk.x), y1: m.t, y2: H - m.b, stroke: mk.cor ?? 'var(--suave)', 'stroke-dasharray': '3 3' });
      add('text', { x: X(mk.x) + 4, y: m.t + 12 + 14 * (linhaDe.get(mk) ?? 0), class: 'g-rotulo', fill: mk.cor ?? 'var(--suave)' }, mk.rotulo);
    }
    if (mk.y !== undefined && mk.y >= y0 && mk.y <= y1) {
      add('line', { x1: m.e, x2: W - m.d, y1: Y(mk.y), y2: Y(mk.y), stroke: mk.cor ?? 'var(--suave)', 'stroke-dasharray': '3 3' });
      add('text', { x: W - m.d - 4, y: Y(mk.y) - 4, class: 'g-rotulo g-direita', fill: mk.cor ?? 'var(--suave)' }, mk.rotulo);
    }
  }
  for (const p of o.pontos ?? []) {
    add('circle', { cx: X(p.x), cy: Y(p.y), r: 5, fill: p.cor, stroke: 'var(--papel)', 'stroke-width': 1.5 });
    if (p.rotulo) {
      const direita = X(p.x) > W - 90;
      add('text', { x: X(p.x) + (direita ? -8 : 8), y: Y(p.y) - 8, class: `g-rotulo${direita ? ' g-direita' : ''}`, fill: p.cor }, p.rotulo);
    }
  }
  // Legenda.
  const leg = document.createElement('div');
  leg.className = 'legenda';
  for (const s of o.series.filter((s) => s.nome)) {
    const i = document.createElement('span');
    i.innerHTML = `<i style="border-color:${s.cor};border-style:${s.tracejado ? 'dashed' : 'solid'}"></i>${s.nome}`;
    leg.append(i);
  }
  alvo.replaceChildren(svg, leg);
}
