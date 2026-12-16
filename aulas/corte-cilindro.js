// Corte técnico 2D do conjunto cilindro–pistão–biela–virabrequim (aula 1), no estilo prancha.
// Peças numeradas como na aula 1: 1 cabeçote, 2 cilindro, 3 pistão, 4 anéis de compressão, 5 anel de óleo, 6 pino, 7 biela, 8 virabrequim.
// Geometria (diâmetro, curso, biela, posição do pino) vem de createEngine (comum.js); o resto é proporcional ao diâmetro.
import { kitCss, defs, corte, cota, rotulo, moverRotulo } from './desenho.js';

const RAD = Math.PI / 180, W = 760, H = 600;

export function montarCorteCilindro(svg, E, { nomes, onSelect }) {
  kitCss();
  svg.classList.add('kit');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  let G = null, ajustado = false;
  const q = s => svg.querySelector(s);
  svg.addEventListener('click', e => { const g = e.target.closest('[data-part]'); if (g) onSelect(+g.dataset.part); });
  svg.addEventListener('keydown', e => {
    const g = e.target.closest('.rot'); if (!g) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(+g.dataset.part); }
  });
  function ajustar() {
    if (!svg.getBoundingClientRect().width) return;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const c = q('#cotas1'), d0 = c ? c.style.display : '';
    if (c) c.style.display = '';                 // o quadro inclui as cotas, para não pular quando elas aparecem
    const b = svg.getBBox(), m = 10;
    if (c) c.style.display = d0;
    if (b.width > 0) svg.setAttribute('viewBox', `${(b.x - m).toFixed(0)} ${(b.y - m).toFixed(0)} ${(b.width + 2 * m).toFixed(0)} ${(b.height + 2 * m).toFixed(0)}`);
    ajustado = true;
  }

  function build() {
    ajustado = false;
    const K = E.K, r = E.BORE / 2, R = E.R, D = E.HEAD_Y, yBase = E.LY - E.LH / 2, cr = E.CROWN;
    const RW = R + 16 * K, cw = Math.max(RW + 12 * K, r + 22 * K);
    const left = -cw, right = cw, bot = -(RW + 12 * K), top = D + 58 * K;
    const s = Math.min(380 / (right - left), (H - 40) / (top - bot));
    const cx = 290, oy = H / 2 + s * (top + bot) / 2;
    const X = x => cx + x * s, Y = y => oy - y * s, f = v => v.toFixed(1);
    const P = pts => 'M' + pts.map(([x, y]) => `${f(X(x))} ${f(Y(y))}`).join(' L') + ' Z';
    const rr = (x0, y0, x1, y1, rt, rb = rt) => {
      const a = X(x0), b = X(x1), c = Y(y1), d = Y(y0), t = rt * s, u = rb * s;
      return `M${f(a + t)} ${f(c)} H${f(b - t)} Q${f(b)} ${f(c)} ${f(b)} ${f(c + t)} V${f(d - u)} Q${f(b)} ${f(d)} ${f(b - u)} ${f(d)} H${f(a + u)} Q${f(a)} ${f(d)} ${f(a)} ${f(d - u)} V${f(c + t)} Q${f(a)} ${f(c)} ${f(a + t)} ${f(c)} Z`;
    };
    const roof = [[-r, D], [r, D], [r, D + 1 * K], [0.14 * r, D + 9 * K], [-0.14 * r, D + 9 * K], [-r, D + 1 * K]];
    const pc = r - 0.4 * K, sk = -18 * K, k = K * s;
    const RINGS = [[4, cr - 4.5 * K, 1.6 * K], [4, cr - 8 * K, 1.6 * K], [5, cr - 12.5 * K, 2.6 * K]];
    G = { K, r, R, D, cr, s, X, Y, P, roof, RINGS };
    const L = 'stroke-width';
    let h = defs('k');

    // ---------- bloco e cárter (2) ----------
    h += `<g class="peca p2" data-part="2">`;
    const carter = rr(-cw + 5 * K, bot + 5 * K, cw - 5 * K, yBase - 4 * K, 6 * K, (cw - 5 * K) * 0.8);
    h += corte(rr(-cw, bot, cw, yBase + 0.5 * K, 8 * K, cw * 0.8), 'url(#k-alu)');
    h += `<path class="cav" d="${carter}"/><clipPath id="k-carter1"><path d="${carter}"/></clipPath>`;
    h += `<rect x="${f(X(-cw))}" y="${f(Y(bot + 13 * K))}" width="${f(2 * cw * s)}" height="${f(8 * K * s)}" fill="url(#k-oleo)" clip-path="url(#k-carter1)"/>`;
    h += corte(P([[-(r + 22 * K), yBase], [r + 22 * K, yBase], [r + 22 * K, D], [-(r + 22 * K), D]]), 'url(#k-alu)');
    const jt = D - 2 * K, jb = D - 0.55 * (D - yBase);
    for (const sd of [-1, 1]) h += `<path d="${P([[sd * (r + 7 * K), jb], [sd * (r + 16 * K), jb], [sd * (r + 16 * K), jt], [sd * (r + 7 * K), jt]])}" fill="url(#k-agua)" class="ink" ${L}=".8"/>`;
    h += `<path class="cav" d="${P([[-r, yBase - 4.5 * K], [r, yBase - 4.5 * K], [r, D], [-r, D]])}"/>`;
    for (const sd of [-1, 1]) h += corte(P([[sd * r, yBase - 4 * K], [sd * (r + 3.5 * K), yBase - 4 * K], [sd * (r + 3.5 * K), D], [sd * r, D]]), 'url(#k-ferro)', 'url(#k-corte-f)');
    h += `<path d="${P([[-(r + 22 * K), D], [r + 22 * K, D], [r + 22 * K, D + 1 * K], [-(r + 22 * K), D + 1 * K]])}" fill="#374151"/>`;
    h += `<text class="mut" x="${f(X(-r - 11.5 * K))}" y="${f(Y(jb) + 12)}" text-anchor="middle">água</text>`;
    h += `</g>`;

    // ---------- cabeçote (1): câmara em telhado, válvulas fechadas e vela ----------
    h += `<g class="peca p1" data-part="1">`;
    h += corte(rr(-(r + 26 * K), D + 1 * K, r + 26 * K, D + 44 * K, 4 * K, 0), 'url(#k-alu)', 'url(#k-corte-b)');
    h += `<path class="cav" d="${P(roof)}"/>`;
    for (const sd of [-1, 1]) {                       // válvulas fechadas (sedes, cabeças e hastes)
      const hx = sd * 0.5 * r, hy = D + 1 * K + 8 * K * (1 - (0.5 * r - 0.14 * r) / (0.86 * r)), hv = 0.32 * r;
      h += `<path d="${P([[hx - hv, hy - 0.6 * K], [hx + hv, hy - 0.6 * K], [hx + 2.2 * K, hy + 3 * K], [hx + 2.2 * K, D + 42 * K], [hx - 2.2 * K, D + 42 * K], [hx - 2.2 * K, hy + 3 * K]])}" fill="url(#k-aco)" class="ink" ${L}=".9"/>`;
      h += `<text class="mut" x="${f(X(hx))}" y="${f(Y(D + 46 * K))}" text-anchor="middle">${sd < 0 ? 'adm.' : 'esc.'}</text>`;
    }
    h += `<path d="${P([[-3.2 * K, D + 8 * K], [3.2 * K, D + 8 * K], [3.2 * K, D + 24 * K], [-3.2 * K, D + 24 * K]])}" fill="url(#k-aco)" class="ink" ${L}=".8"/>`;
    h += `<path d="${P([[-4.6 * K, D + 24 * K], [4.6 * K, D + 24 * K], [4.6 * K, D + 31 * K], [-4.6 * K, D + 31 * K]])}" fill="url(#k-aco)" class="ink" ${L}=".9"/>`;
    h += `<path d="${P([[-3 * K, D + 31 * K], [3 * K, D + 31 * K], [2.4 * K, D + 52 * K], [-2.4 * K, D + 52 * K]])}" fill="url(#k-ceram)" class="ink" ${L}=".9"/>`;
    h += `<line x1="${f(X(0))}" y1="${f(Y(D + 9 * K))}" x2="${f(X(0))}" y2="${f(Y(D + 6.5 * K))}" class="ink" ${L}="1.4"/>`;
    h += `<text class="mut" x="${f(X(5 * K))}" y="${f(Y(D + 50 * K))}">vela</text>`;
    h += `</g>`;

    // ---------- cotas (aparecem na etapa de cilindrada) ----------
    const yt = E.PIN_TDC + cr, yb = E.PIN_BDC + cr, xc = r + 30 * K;
    h += `<g id="cotas1">`;
    for (const [yy, t] of [[yt, 'PMS'], [yb, 'PMI']]) h += `<line x1="${f(X(r + 4 * K))}" y1="${f(Y(yy))}" x2="${f(X(xc + 4 * K))}" y2="${f(Y(yy))}" class="fino" stroke-dasharray="3 2"/><text class="mut" x="${f(X(xc + 5 * K))}" y="${f(Y(yy) + 3)}">${t}</text>`;
    h += cota(X(xc), Y(yt), X(xc), Y(yb), `curso ${E.STROKE.toFixed(0)}`, 8);
    const yd = D + 54 * K;
    h += `<line x1="${f(X(-r))}" y1="${f(Y(D))}" x2="${f(X(-r))}" y2="${f(Y(yd) - 4)}" class="fino" stroke-dasharray="2 2"/><line x1="${f(X(r))}" y1="${f(Y(D))}" x2="${f(X(r))}" y2="${f(Y(yd) - 4)}" class="fino" stroke-dasharray="2 2"/>`;
    h += cota(X(-r), Y(yd), X(r), Y(yd), `Ø ${E.BORE.toFixed(0)} mm`, -6);
    h += `</g>`;

    // ---------- peças móveis ----------
    h += `<path id="gas1" d="" style="fill:#38bdf8" opacity=".38"/><text id="gasTx" class="cota" text-anchor="middle"></text>`;
    // virabrequim (8): volante com contrapeso; o círculo tracejado é o caminho do moente
    const cwP = [];
    for (let a = 95; a <= 265; a += 5) cwP.push([(RW - 1.2 * K) * Math.sin(a * RAD) * s, -(RW - 1.2 * K) * Math.cos(a * RAD) * s]);
    const webD = `M${f(-RW * s)} 0 A${f(RW * s)} ${f(RW * s)} 0 1 1 ${f(RW * s)} 0 A${f(RW * s)} ${f(RW * s)} 0 1 1 ${f(-RW * s)} 0 Z`;
    const cwD = 'M' + cwP.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + ` Q0 ${f(4 * K * s)} ${f(cwP[0][0])} ${f(cwP[0][1])} Z`;
    h += `<g class="peca p3" data-part="3"><path id="pistaoFundo1" d="${'M' + [[-pc, cr - 1 * K], [pc, cr - 1 * K], [pc, sk], [-pc, sk]].map(([x, y]) => `${f(x * s)} ${f(-y * s)}`).join(' L')} Z" fill="url(#k-alu)" opacity=".55" class="ink" ${L}=".8"/></g>`;
    h += `<g class="peca p8" data-part="8"><g id="vira1"><path d="${webD}" fill="url(#k-aco)" class="ink" ${L}="1.1"/><path d="${cwD}" fill="url(#k-ferro)" class="ink" ${L}=".8" opacity=".85"/><path d="${cwD}" fill="url(#k-corte)"/>
      ${[-1, 1].map(sd => `<circle cx="${f(sd * 0.62 * RW * s)}" cy="${f(-0.45 * RW * s)}" r="${f(4.5 * k)}" style="fill:var(--k-cav)" class="ink" ${L}=".7"/>`).join('')}
      <circle r="${f(14.5 * k)}" fill="url(#k-latao)" class="ink" ${L}=".8"/><circle r="${f(12 * k)}" fill="url(#k-aco)" class="ink" ${L}=".8"/><circle r="${f(2.5 * k)}" fill="#1f2937"/></g>
      <circle cx="${f(X(0))}" cy="${f(Y(0))}" r="${f(R * s)}" class="fino" stroke-dasharray="4 3" fill="none"/>
      <text class="mut" x="${f(X(-RW - 2 * K))}" y="${f(Y(-RW) + 4)}" text-anchor="end">contrapeso</text></g>`;
    // biela (7)
    const Lr = E.ROD * s;
    const rodD = `M${f(-6 * k)} ${f(7 * k)} L${f(6 * k)} ${f(7 * k)} L${f(9 * k)} ${f(Lr - 15 * k)} L${f(-9 * k)} ${f(Lr - 15 * k)} Z`;
    h += `<g class="peca p7" data-part="7"><g id="biela1">
      <circle cy="${f(Lr)}" r="${f(18 * k)}" fill="url(#k-aco)" class="ink" ${L}="1.1"/><path d="${rodD}" fill="url(#k-aco)" class="ink" ${L}="1.1"/>
      <path d="M0 ${f(9 * k)} V${f(Lr - 17 * k)}" style="stroke:var(--k-ink)" ${L}="${f(3.4 * k)}" opacity=".18"/>
      <circle r="${f(8.5 * k)}" fill="url(#k-aco)" class="ink" ${L}="1.1"/><circle r="${f(6.4 * k)}" fill="url(#k-latao)" class="ink" ${L}=".7"/>
      <line x1="${f(-18 * k)}" x2="${f(18 * k)}" y1="${f(Lr + 3 * k)}" y2="${f(Lr + 3 * k)}" class="fino"/>
      <circle cy="${f(Lr)}" r="${f(13.7 * k)}" fill="url(#k-latao)" class="ink" ${L}=".7"/></g></g>`;
    h += `<g class="peca p8" data-part="8"><g id="moente1"><circle r="${f(12 * k)}" fill="url(#k-aco)" class="ink" ${L}=".9"/><circle r="${f(2 * k)}" fill="#1f2937"/></g></g>`;
    // pistão (3): coroa, canaletas, saia aberta para mostrar a biela
    const pl = (x, y) => `${f(x * s)} ${f(-y * s)}`;
    const pistD = 'M' + [[-pc, cr - 1 * K], [-0.6 * r, cr - 1 * K], [-0.5 * r, cr], [0.5 * r, cr], [0.6 * r, cr - 1 * K], [pc, cr - 1 * K]].map(([x, y]) => pl(x, y)).join(' L') +
      ` L${pl(pc, sk)} L${pl(pc - 3 * K, sk)} L${pl(pc - 3 * K, cr - 15 * K)} L${pl(-pc + 3 * K, cr - 15 * K)} L${pl(-pc + 3 * K, sk)} L${pl(-pc, sk)} Z`;
    h += `<g class="peca p3" data-part="3"><g id="pistao1">${corte(pistD, 'url(#k-alu)', 'url(#k-corte)')}
      ${RINGS.map(([, yy, hh]) => [-1, 1].map(sd => `<rect x="${f((sd < 0 ? -pc : pc - 3 * K) * s)}" y="${f(-yy * s)}" width="${f(3 * K * s)}" height="${f(hh * s)}" style="fill:var(--k-cav)"/>`).join('')).join('')}
      <circle r="${f(9.5 * k)}" class="oculto"/></g></g>`;
    // anéis (4 e 5): ficam nas canaletas e se movem com o pistão
    for (const id of [4, 5]) {
      h += `<g class="peca p${id}" data-part="${id}"><g id="aneis${id}">`;
      for (const [rid, yy, hh] of RINGS) if (rid === id) for (const sd of [-1, 1]) {
        const x0 = sd < 0 ? -pc - 0.3 * K : pc - 2.6 * K;
        h += `<rect x="${f(x0 * s)}" y="${f(-yy * s)}" width="${f(2.9 * K * s)}" height="${f(hh * s)}" fill="${id === 4 ? '#374151' : '#6b7280'}" class="ink" ${L}=".4"/>`;
      }
      h += `</g></g>`;
    }
    // pino (6)
    h += `<g class="peca p6" data-part="6"><g id="pino1"><circle r="${f(5.6 * k)}" fill="url(#k-aco)" class="ink" ${L}=".9"/><circle r="${f(2.8 * k)}" style="fill:var(--k-cav)" class="ink" ${L}=".6"/></g></g>`;

    // ---------- Detalhe B: pacote de anéis ampliado ----------
    const bx = Math.min(560, cx + cw * s + 115), by = 46, bw = 186, Z = 15, wall = bx + bw - 34;   // detalhe fora de escala: 15 px por unidade de anel
    const yr = t => by + 62 + t * Z, pb = yr(8.6), bh = pb - by + 84;
    h += `<g><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="8" style="fill:var(--k-paper)" class="ink" ${L}="1"/>
      <text class="t2" x="${bx + 10}" y="${by + 18}">Detalhe B · anéis</text><text class="mut" x="${bx + 10}" y="${by + 32}">ampliado, fora de escala</text>`;
    h += corte(`M${wall} ${by + 42} H${bx + bw - 8} V${pb} H${wall} Z`, 'url(#k-ferro)', 'url(#k-corte-f)');
    h += `<text class="mut" x="${wall + 13}" y="${pb + 14}" text-anchor="middle">cilindro</text>`;
    const pe = wall - 4;                                        // borda do pistão (folga de 4 px exagerada)
    const det = [[4, 0.6, 1.2, '1º anel'], [4, 2.6, 1.2, '2º anel'], [5, 4.8, 2.4, 'anel de óleo']];
    let pd = `M${bx + 8} ${yr(-1.2)} H${pe} `;
    for (const [, t, hh] of det) pd += `V${yr(t)} H${pe - 3.4 * Z} V${yr(t + hh)} H${pe} `;
    pd += `V${pb} H${bx + 8} Z`;
    h += `<g class="peca p3" data-part="3">${corte(pd, 'url(#k-alu)', 'url(#k-corte)')}<text class="mut" x="${bx + 14}" y="${pb + 14}">pistão</text></g>`;
    h += `<path d="M${pe} ${yr(-1.2)} V${pb}" fill="none" stroke="#d97706" ${L}="3" opacity=".55"/>`;
    for (const [id, t, hh, nome] of det) {
      const top = yr(t + 0.1), hgt = (hh - 0.2) * Z, x0 = pe - 3.1 * Z;
      h += `<g class="peca p${id}" data-part="${id}">`;
      if (id === 4) h += `<rect x="${f(x0)}" y="${f(top)}" width="${f(wall - x0)}" height="${f(hgt)}" fill="#374151" class="ink" ${L}=".6"/>`;
      else {
        h += `<rect x="${f(x0)}" y="${f(top)}" width="${f(wall - x0)}" height="${f(hgt)}" fill="#6b7280" class="ink" ${L}=".6"/>`;
        h += `<rect x="${f(x0 + 0.8 * Z)}" y="${f(top + hgt * 0.35)}" width="${f(1.2 * Z)}" height="${f(hgt * 0.3)}" style="fill:var(--k-cav)"/>`;
        h += `<path d="M${f(pe - 3.4 * Z)} ${f(top + hgt / 2)} H${bx + 8}" class="fino" stroke-dasharray="2 2"/>`;
      }
      h += `<text x="${f(x0 - 6)}" y="${f(top + hgt / 2 + 3)}" text-anchor="end" style="fill:#1f2937;stroke:none;font-size:11px">${nome}</text></g>`;   // sobre o alumínio (claro nos dois temas)
    }
    h += `<text class="mut" x="${bx + 10}" y="${f(pb + 32)}">laranja: película de óleo; o anel</text><text class="mut" x="${bx + 10}" y="${f(pb + 45)}">de óleo devolve o excesso ao cárter.</text><text class="mut" x="${bx + 10}" y="${f(pb + 58)}">As pontas dos anéis ficam</text><text class="mut" x="${bx + 10}" y="${f(pb + 71)}">desencontradas ao montar.</text></g>`;
    // marca B na vista principal
    h += `<circle id="marcaB" r="${f(9 * K * s)}" class="fino" stroke-dasharray="3 2" fill="none"/><text id="marcaBt" class="t2">B</text>`;

    // ---------- rótulos ----------
    const lx0 = cx - cw * s - 34, lx1 = cx + cw * s + 26;
    h += rotulo(1, X(-r - 18 * K), Y(D + 30 * K), lx0, Y(D + 30 * K), nomes[1]);
    h += rotulo(2, X(-r - 1.8 * K), Y(D - 30 * K), lx0, Y(D - 30 * K), nomes[2]);
    h += rotulo(3, X(0), Y(0), lx0, Y(D - 70 * K), nomes[3]);
    h += rotulo(4, X(0), Y(0), lx0, Y(D - 100 * K), nomes[4]);
    h += rotulo(5, X(0), Y(0), lx1, Y(D - 100 * K), nomes[5]);
    h += rotulo(6, X(0), Y(0), lx1, Y(D - 130 * K), nomes[6]);
    h += rotulo(7, X(0), Y(0), lx1, Y(-10 * K), nomes[7]);
    h += rotulo(8, X(-0.55 * RW), Y(-0.45 * RW), lx0, Y(-RW + 6 * K), nomes[8]);
    svg.innerHTML = h;
  }

  /** Posa o mecanismo no ângulo do virabrequim (graus). */
  function pose(deg, { vol = false, dims = false } = {}) {
    if (!G) return;
    if (!ajustado) queueMicrotask(ajustar);
    const { s, X, Y, K, R, D, r, cr, roof } = G, f = v => v.toFixed(1);
    const th = deg * RAD, y = E.pinY(th);
    const px = X(0), py = Y(y), cpx = X(R * Math.sin(th)), cpy = Y(R * Math.cos(th));
    const tr = `translate(${f(px)} ${f(py)})`;
    for (const id of ['#pistao1', '#pistaoFundo1', '#aneis4', '#aneis5', '#pino1']) q(id).setAttribute('transform', tr);
    q('#biela1').setAttribute('transform', `${tr} rotate(${f(Math.atan2(-(cpx - px), cpy - py) / RAD)})`);
    q('#vira1').setAttribute('transform', `translate(${f(X(0))} ${f(Y(0))}) rotate(${f(deg)})`);
    q('#moente1').setAttribute('transform', `translate(${f(cpx)} ${f(cpy)})`);
    const crown = y + cr, g = q('#gas1'), t = q('#gasTx');
    if (vol) {
      g.setAttribute('d', G.P([[-r, crown], [r, crown], ...roof.slice(2)]));
      g.setAttribute('opacity', '.38');
      const v = E.VC + E.AREA * (E.PIN_TDC - y) / 1000;
      t.textContent = `${v.toFixed(0)} cc`; t.setAttribute('x', f(X(0.55 * r))); t.setAttribute('y', f((Y(crown) + Y(D)) / 2 + 4));
    } else { g.setAttribute('opacity', 0); t.textContent = ''; }
    q('#cotas1').style.display = dims ? '' : 'none';
    const ry = crown - 8 * K;
    q('#marcaB').setAttribute('cx', f(X(r - 1 * K))); q('#marcaB').setAttribute('cy', f(Y(ry)));
    q('#marcaBt').setAttribute('x', f(X(r - 1 * K) + 9 * K * s + 2)); q('#marcaBt').setAttribute('y', f(Y(ry) - 6 * K * s));
    moverRotulo(svg, 3, X(-0.55 * r), Y(crown - 4 * K));
    moverRotulo(svg, 4, X(-r + 1 * K), Y(crown - 4.5 * K));
    moverRotulo(svg, 5, X(r - 1 * K), Y(crown - 12 * K));
    moverRotulo(svg, 6, px + 4 * K * s, py);
    moverRotulo(svg, 7, (px + cpx) / 2, (py + cpy) / 2);
  }

  function focus(set, sel) {
    svg.querySelectorAll('.peca, .rot').forEach(el => { const id = +el.dataset.part; el.classList.toggle('dim', !set.has(id)); el.classList.toggle('sel', sel === id); });
    svg.querySelectorAll('.rot').forEach(el => el.setAttribute('aria-pressed', String(sel === +el.dataset.part)));
  }
  return { build, pose, focus };
}
