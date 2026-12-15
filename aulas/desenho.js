// Kit de desenho técnico das aulas (SVG puro, offline).
// Estilo de prancha: contorno a nanquim, metal com degradê, superfícies cortadas hachuradas, cotas e rótulos com linha-guia.
// As cores de tinta, papel, água e óleo vêm de variáveis CSS (aula.css), então o mesmo desenho serve ao tema creme e ao escuro.
// O <svg> que usa o kit deve ter a classe "kit" (assim a tabela de cores antigas do tema creme não interfere).

const CSS = `
  svg.kit { overflow: visible; }
  svg.kit .ink { stroke: var(--k-ink); stroke-linejoin: round; stroke-linecap: round; }
  svg.kit .fino { stroke: var(--k-ink); stroke-width: .6; fill: none; }
  svg.kit .oculto { stroke: var(--k-ink); stroke-width: .8; stroke-dasharray: 4 3; fill: none; opacity: .55; }
  svg.kit .cav { fill: var(--k-cav); }
  svg.kit text { fill: var(--k-ink); font: 600 11px system-ui, sans-serif; }
  svg.kit text.mut { fill: var(--ink3); font-weight: 500; font-size: 10px; }
  svg.kit text.cota { font: 600 10.5px ui-monospace, Menlo, monospace; }
  svg.kit text.cota, svg.kit text.mut { paint-order: stroke; stroke: var(--k-paper); stroke-width: 3px; stroke-linejoin: round; }
  svg.kit .rot { cursor: pointer; }
  svg.kit .rot circle.bola { fill: var(--acc); stroke: var(--k-paper); stroke-width: 2; }
  svg.kit .rot text { fill: var(--on-acc); font: 700 11px system-ui; text-anchor: middle; dominant-baseline: central; pointer-events: none; }
  @media (max-width: 600px) { svg.kit .rot .bola { r: 15px; } svg.kit .rot text { font-size: 14px; } }  /* alvo de toque maior no celular */
  svg.kit .rot .guia { stroke: var(--k-ink); stroke-width: .9; fill: none; }
  svg.kit .rot .ponta { fill: var(--k-ink); }
  svg.kit .rot.sel circle.bola { fill: var(--acc2); }
  svg.kit .rot.dim { opacity: .3; }
  svg.kit .rot:focus-visible { outline: none; }
  svg.kit .rot:focus-visible circle.bola { stroke: var(--acc2); stroke-width: 3; }
  svg.kit .peca { transition: opacity .2s; }
  svg.kit .peca.dim { opacity: .22; }
  svg.kit .peca.sel { filter: drop-shadow(0 0 4px var(--acc2)); }
`;
let cssPronto = false;
export function kitCss() {
  if (cssPronto) return; cssPronto = true;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
}

const stops = (id, pares, x2 = 1, y2 = 0) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${pares.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;

/** <defs> com materiais, hachuras e sombra. `p` prefixa os ids (para mais de um SVG na página). */
export function defs(p = 'k') {
  const aco = [[0, '#5b636e'], [0.28, '#c9ced5'], [0.45, '#f3f4f6'], [0.7, '#9aa1ab'], [1, '#4a515b']];
  const alu = [[0, '#80858c'], [0.35, '#d5d8dc'], [0.55, '#e9ebed'], [1, '#8e939a']];
  const ferro = [[0, '#2f353d'], [0.4, '#6b7280'], [0.6, '#7d8490'], [1, '#262b31']];
  const latao = [[0, '#8a5a12'], [0.45, '#e9b949'], [1, '#9a6a1c']];
  const ceram = [[0, '#cfcac3'], [0.45, '#fbfaf7'], [1, '#c9c3ba']];
  const borr = [[0, '#141414'], [0.5, '#3a3a3a'], [1, '#141414']];
  const hach = (id, ang, cor = 'var(--k-hatch)', esp = 5, w = 0.8) =>
    `<pattern id="${id}" width="${esp}" height="${esp}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><line x1="0" y1="0" x2="0" y2="${esp}" style="stroke:${cor}" stroke-width="${w}"/></pattern>`;
  return `<defs>
    ${stops(p + '-aco', aco)}${stops(p + '-aco-v', aco, 0, 1)}
    ${stops(p + '-alu', alu)}${stops(p + '-alu-v', alu, 0, 1)}
    ${stops(p + '-ferro', ferro)}${stops(p + '-ferro-v', ferro, 0, 1)}
    ${stops(p + '-latao', latao)}${stops(p + '-ceram', ceram)}${stops(p + '-borr', borr)}
    <radialGradient id="${p}-chama"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#fde047"/><stop offset=".7" stop-color="#f97316" stop-opacity=".7"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}-brilho" cx=".35" cy=".3"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    ${hach(p + '-corte', 45)}${hach(p + '-corte-b', -45)}${hach(p + '-corte-f', 45, 'var(--k-hatch)', 3.2, 0.6)}
    <pattern id="${p}-agua" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="6" style="fill:var(--k-water)"/><path d="M0 3 q2.5 -2 5 0 t5 0" fill="none" style="stroke:var(--k-water-line)" stroke-width=".7"/></pattern>
    <pattern id="${p}-oleo" width="8" height="5" patternUnits="userSpaceOnUse"><rect width="8" height="5" style="fill:var(--k-oil)"/><path d="M0 2.5 q2 -1.6 4 0 t4 0" fill="none" style="stroke:var(--k-oil-line)" stroke-width=".6"/></pattern>
    <filter id="${p}-sombra" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="1.6" style="flood-color:var(--shadow)"/></filter>
    <marker id="${p}-seta" viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8 z" style="fill:var(--k-ink)"/></marker>
  </defs>`;
}

/** Superfície cortada: material (degradê) + hachura por cima + contorno. */
export function corte(d, mat = 'url(#k-alu)', hach = 'url(#k-corte)', extra = '') {
  return `<path d="${d}" fill="${mat}" class="ink" stroke-width="1.2" ${extra}/><path d="${d}" fill="${hach}" pointer-events="none"/>`;
}

/** Peça inteira (não cortada): material + contorno + um brilho suave. */
export function solido(d, mat = 'url(#k-aco)', extra = '') {
  return `<path d="${d}" fill="${mat}" class="ink" stroke-width="1.1" ${extra}/>`;
}

/** Mola helicoidal vista de lado, entre (x, y1) e (x, y2), raio r, n espiras.
 *  Devolve { fundo, frente }: caminhos "d" das espiras de trás (finas) e da frente (grossas). */
export function mola(x, y1, y2, r, n = 6) {
  const passo = (y2 - y1) / n; let fundo = '', frente = '';
  for (let i = 0; i < n; i++) {
    const a = y1 + i * passo, m = a + passo / 2, b = a + passo;
    frente += `M${(x - r).toFixed(1)} ${a.toFixed(1)} L${(x + r).toFixed(1)} ${m.toFixed(1)} `;
    fundo += `M${(x + r).toFixed(1)} ${m.toFixed(1)} L${(x - r).toFixed(1)} ${b.toFixed(1)} `;
  }
  return { fundo, frente };
}
/** Mola desenhada inteira (espiras de trás em tom escuro, da frente em aço). */
export function molaSvg(x, y1, y2, r, n = 6, w = 2.4, id = '') {
  const { fundo, frente } = mola(x, y1, y2, r, n);
  return `<g ${id ? `id="${id}"` : ''}><path d="${fundo}" class="mf" fill="none" stroke="#4b5563" stroke-width="${w * 0.8}" stroke-linecap="round"/>
    <path d="${frente}" class="mr" fill="none" style="stroke:var(--k-ink)" stroke-width="${w + 1.2}" stroke-linecap="round"/>
    <path d="${frente}" class="mr2" fill="none" stroke="#c9ced5" stroke-width="${w}" stroke-linecap="round"/></g>`;
}

/** Parafuso / porca sextavada vista de cima, centro (x, y), raio s. */
export function parafuso(x, y, s = 5, ang = 0) {
  const pts = Array.from({ length: 6 }, (_, i) => { const a = (ang + 30 + i * 60) * Math.PI / 180; return `${(x + s * Math.cos(a)).toFixed(1)},${(y + s * Math.sin(a)).toFixed(1)}`; }).join(' ');
  return `<polygon points="${pts}" fill="url(#k-aco)" class="ink" stroke-width=".9"/><circle cx="${x}" cy="${y}" r="${(s * 0.55).toFixed(1)}" fill="none" class="fino"/>`;
}
/** Parafuso visto de lado (cabeça + rosca), de (x, y) para baixo com comprimento L. */
export function parafusoLado(x, y, L, d = 6) {
  let r = '';
  for (let k = 4; k < L - 1; k += 2.2) r += `M${x - d / 2} ${y + k} L${x + d / 2} ${y + k + 1.2} `;
  return `<rect x="${x - d * 0.9}" y="${y - d * 0.7}" width="${d * 1.8}" height="${d * 0.7}" rx="1" fill="url(#k-aco)" class="ink" stroke-width=".9"/>
    <rect x="${x - d / 2}" y="${y}" width="${d}" height="${L}" fill="url(#k-aco)" class="ink" stroke-width=".8"/><path d="${r}" class="fino"/>`;
}

/** Aletas de arrefecimento a ar (para motores a ar), de y1 a y2 no lado x0→x1. */
export function aletas(x0, x1, y1, y2, n = 8, esp = 2.4) {
  let h = ''; const p = (y2 - y1) / n;
  for (let i = 0; i < n; i++) h += `<rect x="${Math.min(x0, x1)}" y="${(y1 + i * p).toFixed(1)}" width="${Math.abs(x1 - x0)}" height="${esp}" fill="url(#k-alu-v)" class="ink" stroke-width=".7"/>`;
  return h;
}

/** Cota (linha de medida com setas e texto), de (x1,y1) a (x2,y2). `lado` desloca o texto. */
export function cota(x1, y1, x2, y2, texto, lado = -8) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, vert = Math.abs(x2 - x1) < Math.abs(y2 - y1);
  const t = vert
    ? `<text class="cota" x="${mx + lado}" y="${my}" text-anchor="${lado < 0 ? 'end' : 'start'}" dominant-baseline="central">${texto}</text>`
    : `<text class="cota" x="${mx}" y="${my + lado}" text-anchor="middle">${texto}</text>`;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="fino" marker-start="url(#k-seta)" marker-end="url(#k-seta)"/>${t}`;
}

/** Rótulo numerado com linha-guia: ponta em (ax, ay), bola com o número em (lx, ly).
 *  O grupo recebe data-id, tabindex e role=button, para clicar ou usar o teclado. */
export function rotulo(n, ax, ay, lx, ly, nome, id = n) {
  ax = +ax; ay = +ay; lx = +lx; ly = +ly;
  const cot = Math.abs(lx - ax) > 20 ? lx + (lx > ax ? -16 : 16) : lx;
  return `<g class="rot" data-id="${id}" data-part="${id}" id="rot${id}" tabindex="0" role="button" aria-label="${n}. ${nome}">
    <polyline class="guia" points="${ax},${ay} ${cot},${ly} ${lx},${ly}"/><circle class="ponta" cx="${ax}" cy="${ay}" r="2.2"/>
    <circle class="bola" cx="${lx}" cy="${ly}" r="11"/><text x="${lx}" y="${(+ly + 0.5).toFixed(1)}">${n}</text></g>`;
}
/** Move a ponta de um rótulo já desenhado (para peças que se mexem). */
export function moverRotulo(svg, id, ax, ay) {
  const g = svg.querySelector('#rot' + id); if (!g) return;
  const pl = g.querySelector('polyline'), pts = pl.getAttribute('points').split(' ');
  pts[0] = `${ax.toFixed(1)},${ay.toFixed(1)}`; pl.setAttribute('points', pts.join(' '));
  const c = g.querySelector('.ponta'); c.setAttribute('cx', ax.toFixed(1)); c.setAttribute('cy', ay.toFixed(1));
}
