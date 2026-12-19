// Esqueleto L0 da moto vista do lado direito (frente para a direita), no referencial-base:
// x para a frente a partir do contato traseiro, z para cima. Unidades em metros.
import { valor } from '../parametros';

const NS = 'http://www.w3.org/2000/svg';
export type Add = (tag: string, a: Record<string, string | number>, pai?: Element) => SVGElement;

export interface OpcoesCena {
  piloto?: { x: number; h: number; massa: number };
  cg?: { x: number; h: number };
  ax?: number;              // m/s², desenha a "inércia" no CG
  destaques?: string[];     // 'freio-d' | 'motor' | 'transmissao' | 'roda-d' | 'garfo'
  inclinacao?: number;      // rad, arfagem para desenhar mergulho (positivo = frente desce)
  rotacaoRodaD?: number;    // rad, para mostrar a roda girando ou parada
}

export function cenaLado(L: number, o: OpcoesCena = {}) {
  const rT = valor('pneu.t.raio'), rD = valor('pneu.d.raio');
  const caster = valor('dir.caster');
  const svg = document.createElementNS(NS, 'svg') as SVGSVGElement;
  svg.setAttribute('viewBox', '-0.45 -1.45 2.3 1.62');
  svg.setAttribute('class', 'cena');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Moto vista de lado, em esqueleto simplificado');
  const add: Add = (tag, a, pai = svg) => {
    const e = document.createElementNS(NS, tag) as SVGElement;
    for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
    pai.append(e);
    return e;
  };
  const d = new Set(o.destaques ?? []);
  add('line', { x1: -0.45, y1: 0, x2: 1.85, y2: 0, class: 'solo' });
  const g = add('g', o.inclinacao ? { transform: `rotate(${(o.inclinacao * 180) / Math.PI} 0 0)` } : {});
  // Rodas.
  add('circle', { cx: 0, cy: -rT, r: rT, class: 'roda' }, g);
  add('circle', { cx: L, cy: -rD, r: rD, class: `roda${d.has('roda-d') ? ' destaque' : ''}` }, g);
  const ang = o.rotacaoRodaD ?? 0;
  add('line', { x1: L, y1: -rD, x2: L + rD * 0.8 * Math.cos(ang), y2: -rD + rD * 0.8 * Math.sin(ang), class: 'raio' }, g);
  // Discos.
  add('circle', { cx: L, cy: -rD, r: valor('freio.d.disco_diametro') / 2, class: `disco${d.has('freio-d') ? ' destaque' : ''}` }, g);
  add('circle', { cx: 0, cy: -rT, r: valor('freio.t.disco_diametro') / 2, class: 'disco' }, g);
  // Garfo: ao longo do eixo de direção, do eixo da roda até a mesa.
  const topo = { x: L - Math.sin(caster) * 0.62 - 0.04, y: -rD - Math.cos(caster) * 0.62 };
  add('line', { x1: L, y1: -rD, x2: topo.x, y2: topo.y, class: `garfo${d.has('garfo') ? ' destaque' : ''}` }, g);
  add('line', { x1: topo.x - 0.03, y1: topo.y - 0.05, x2: topo.x - 0.2, y2: topo.y - 0.03, class: 'garfo' }, g); // guidão
  // Quadro, balança, motor.
  add('polyline', { points: `0,${-rT} 0.45,-0.78 ${topo.x},${topo.y + 0.05}`, class: 'quadro' }, g);
  add('line', { x1: 0, y1: -rT, x2: 0.5, y2: -0.42, class: 'quadro' }, g); // balança
  add('rect', { x: 0.55, y: -0.6, width: 0.42, height: 0.3, class: `caixa${d.has('motor') ? ' destaque' : ''}` }, g);
  add('text', { x: 0.76, y: -0.43, class: 'rotulo-peca' }, g).textContent = 'motor';
  if (d.has('transmissao')) {
    add('line', { x1: 0.62, y1: -0.4, x2: 0, y2: -rT + 0.06, class: 'corrente destaque' }, g);
    add('line', { x1: 0.62, y1: -0.33, x2: 0, y2: -rT - 0.06, class: 'corrente destaque' }, g);
  }
  if (d.has('freio-d')) {
    add('rect', { x: L - 0.13, y: -rD - 0.06, width: 0.06, height: 0.11, rx: 0.015, class: 'pinca destaque' }, g);
    add('line', { x1: topo.x - 0.12, y1: topo.y - 0.02, x2: L - 0.1, y2: -rD - 0.06, class: 'linha-freio destaque' }, g);
  }
  if (o.piloto && o.piloto.massa > 0) add('rect', { x: o.piloto.x - 0.14, y: -o.piloto.h - 0.28, width: 0.28, height: 0.56, rx: 0.06, class: 'caixa piloto' }, g);
  if (o.cg) {
    add('circle', { cx: o.cg.x, cy: -o.cg.h, r: 0.035, class: 'cg' }, g);
    add('text', { x: o.cg.x + 0.05, y: -o.cg.h - 0.04, class: 'rotulo' }, g).textContent = 'CG';
    if (o.ax && Math.abs(o.ax) > 0.01) add('line', { x1: o.cg.x, y1: -o.cg.h, x2: o.cg.x - o.ax * 0.04, y2: -o.cg.h, class: 'inercia' }, g);
  }
  return { svg, add, rT, rD };
}

/** Reação do solo num pneu: nasce no contato e aponta para cima. */
export function setaCarga(add: Add, x: number, Fz: number, cor: string, escala = 0.0002) {
  const comp = Math.max(0, Fz) * escala;
  const g = add('g', { stroke: cor, fill: cor });
  if (comp < 0.06) add('circle', { cx: x, cy: 0, r: 0.015, stroke: 'none' }, g);
  else {
    add('line', { x1: x, y1: 0, x2: x, y2: -comp + 0.05, 'stroke-width': 0.018 }, g);
    add('path', { d: `M ${x} ${-comp} l -0.03 0.055 l 0.06 0 z`, stroke: 'none' }, g);
  }
  const t = add('text', { x, y: 0.1, class: 'rotulo centro', stroke: 'none' }, g);
  t.textContent = `${Math.round(Fz).toLocaleString('pt-BR')} N`;
}

/** Força horizontal no contato (frenagem: aponta para trás). */
export function setaHorizontal(add: Add, x: number, Fx: number, cor: string, escala = 0.0002) {
  const comp = Fx * escala;
  if (Math.abs(comp) < 0.02) return;
  const g = add('g', { stroke: cor, fill: cor });
  add('line', { x1: x, y1: 0.005, x2: x + comp, y2: 0.005, 'stroke-width': 0.016 }, g);
  const s = Math.sign(comp);
  add('path', { d: `M ${x + comp} 0.005 l ${-s * 0.05} -0.028 l 0 0.056 z`, stroke: 'none' }, g);
}
