// Corte técnico 2D do cabeçote (aula 3): comando com dois cames, balancins com rolete e parafuso de ajuste,
// válvulas com mola, prato e travas, sedes, guias e dutos; topo do cilindro e pistão (vista interrompida).
// Detalhe A: folga entre o parafuso do balancim e a ponta da válvula (ampliada). Detalhe B: corrente do comando 2 : 1.
// Peças numeradas como na aula 3: 1 cabeçote, 2 cilindro, 3 pistão e biela, 4 válvula adm., 5 válvula esc.,
// 6 molas, 7 balancins, 8 comando, 9 virabrequim.
// A geometria de válvula/balancim/came segue a de corte-motor.js; o perfil dos cames sai dos tempos de válvula da aula.
import { kitCss, defs, corte, mola, parafuso, rotulo, moverRotulo } from './desenho.js';

const RAD = Math.PI / 180, ANG = 13, BETA = 130, W = 940, H = 640;
const mod = (a, m) => ((a % m) + m) % m;
const shape = u => (u <= 0 || u >= 1 ? 0 : (1 - Math.cos(2 * Math.PI * u)) / 2);
const nf = (v, d = 2) => v.toFixed(d).replace('.', ',');
const bez = (p0, p1, p2, p3, n = 12) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
});
function along(pts, t) {
  const L = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
  let d = t * tot;
  for (let i = 0; i < L.length; i++) {
    if (d <= L[i] || i === L.length - 1) { const u = Math.min(1, d / (L[i] || 1)); return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; }
    d -= L[i];
  }
  return pts[pts.length - 1];
}

/**
 * @param svg  <svg> de destino
 * @param E    motor (createEngine)
 * build(p): p = { winI:{start,dur}, winE:{start,dur}, lift, gapI, gapE, ratio }  (tempos e medidas da aula)
 * pose(c, { nI, nE, vI, vE }): ângulo do ciclo (0–720°), came normalizado (0–1) e levantamento da válvula (mm)
 */
export function montarCorteValvulas(svg, E, { nomes, onSelect }) {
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
    const cs = [...svg.querySelectorAll('.cotaV')], d0 = cs.map(c => c.style.display);
    cs.forEach(c => { c.style.display = ''; });           // o quadro inclui as cotas, para não pular quando elas aparecem
    // união das caixas das peças de primeiro nível; o pistão e a biela ficam de fora (são recortados pela vista interrompida)
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const el of svg.children) {
      if (!(el instanceof SVGGraphicsElement) || el.dataset.semQuadro !== undefined || el.tagName === 'defs' || el.tagName === 'clipPath') continue;
      const bb = el.getBBox(); if (!bb.width && !bb.height) continue;
      x0 = Math.min(x0, bb.x); y0 = Math.min(y0, bb.y); x1 = Math.max(x1, bb.x + bb.width); y1 = Math.max(y1, bb.y + bb.height);
    }
    const b = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, m = 10;
    cs.forEach((c, i) => { c.style.display = d0[i]; });
    const mt = m + 34;                                     // espaço em cima para o selo da fase do ciclo
    if (b.width > 0) svg.setAttribute('viewBox', `${(b.x - m).toFixed(0)} ${(b.y - mt).toFixed(0)} ${(b.width + 2 * m).toFixed(0)} ${(b.height + m + mt).toFixed(0)}`);
    ajustado = true;
  }

  function build(p) {
    ajustado = false;
    const K = E.K, r = E.BORE / 2, R = E.R, D = E.HEAD_Y;
    const left = -(r + 46 * K), right = r + 46 * K, bot = D - 72 * K, top = D + 118 * K;
    const s = (H - 36) / (top - bot), x0 = 40;
    const X = x => x0 + (x - left) * s, Y = y => 18 + (top - y) * s;
    const f = v => (+v).toFixed(1), L = 'stroke-width', k = K * s;
    const P = (pts, z = true) => 'M' + pts.map(([x, y]) => `${f(X(x))} ${f(Y(y))}`).join(' L') + (z ? ' Z' : '');
    const rr = (xa, ya, xb, yb, rt, rb = rt) => {
      const a = X(xa), b = X(xb), c = Y(yb), d = Y(ya), t = rt * s, u = rb * s;
      return `M${f(a + t)} ${f(c)} H${f(b - t)} Q${f(b)} ${f(c)} ${f(b)} ${f(c + t)} V${f(d - u)} Q${f(b)} ${f(d)} ${f(b - u)} ${f(d)} H${f(a + u)} Q${f(a)} ${f(d)} ${f(a)} ${f(d - u)} V${f(c + t)} Q${f(a)} ${f(c)} ${f(a + t)} ${f(c)} Z`;
    };
    const roofY = x => D + 1 * K + 8 * K * Math.min(1, Math.max(0, 1 - (Math.abs(x) - 0.12 * r) / (0.88 * r)));
    const V = side => {                                       // geometria de uma válvula (side −1 admissão, +1 escape)
      const hv = (side < 0 ? 0.36 : 0.31) * r, sx = side * 0.46 * r, S = [sx, roofY(sx) + 0.3 * K];
      const u = [side * Math.sin(ANG * RAD), Math.cos(ANG * RAD)];
      const at = t => [S[0] + u[0] * t, S[1] + u[1] * t];
      const n = [side * Math.cos(ANG * RAD), -Math.sin(ANG * RAD)];      // normal à haste, apontando para fora do cilindro
      const pt = (w, t) => [S[0] + n[0] * w + u[0] * t, S[1] + n[1] * w + u[1] * t];
      return { side, hv, S, u, n, at, pt, g: side * ANG, tip: at(64 * K), pw: (side < 0 ? 1.7 : 1.6) * hv };
    };
    const VI = V(-1), VE = V(1);
    const C = [0, D + 96 * K], CAMB = 10 * K, ROLR = 3 * K;
    const ROL = side => { const b = side * BETA * RAD; return [C[0] + (CAMB + ROLR) * Math.sin(b), C[1] + (CAMB + ROLR) * Math.cos(b)]; };
    // distância do rolete ao centro do comando quando a ponta do balancim desce t mm (para o came encostar no rolete)
    let ARM = 22 * K;
    const pivOf = (side, arm) => { const v = side < 0 ? VI : VE; return [v.tip[0] - side * arm * Math.cos(ANG * RAD), v.tip[1] + arm * Math.sin(ANG * RAD)]; };
    const rolDistA = (side, t, arm) => {
      const pv = pivOf(side, arm), ro = ROL(side), ph = -side * Math.asin(Math.min(1, t / arm));
      const ax = ro[0] - pv[0], ay = ro[1] - pv[1];
      const x = pv[0] + ax * Math.cos(ph) - ay * Math.sin(ph), y = pv[1] + ax * Math.sin(ph) + ay * Math.cos(ph);
      return Math.hypot(x - C[0], y - C[1]);
    };
    // braço do balancim (eixo → ponta da válvula) escolhido para a razão do desenho ficar igual à da aula,
    // sem o eixo do balancim invadir a volta dos cames
    let melhor = 1e9;
    for (let a = 14 * K; a <= 28 * K; a += 0.25 * K) {
      const pv = pivOf(1, a); if (Math.hypot(pv[0] - C[0], pv[1] - C[1]) < 21 * K) continue;
      const dl = rolDistA(1, p.lift, a) - (CAMB + ROLR); if (dl <= 0) continue;
      const e = Math.abs(p.lift / dl - p.ratio); if (e < melhor) { melhor = e; ARM = a; }
    }
    const PIV = side => pivOf(side, ARM);
    const rolDist = (side, t) => rolDistA(side, t, ARM);
    const FI = [-(r + 30 * K), D + 27 * K], FE = [r + 30 * K, D + 18 * K];
    const yBase = bot;                                       // a vista é interrompida aqui
    G = { K, r, R, D, s, X, Y, P, VI, VE, C, PIV, ARM, lift: p.lift, gap: { 4: p.gapI, 5: p.gapE } };

    let h = defs('k');
    // janela da vista interrompida (borda de baixo ondulada)
    const wav = []; for (let x = r + 24 * K; x >= -(r + 24 * K); x -= 2 * K) wav.push([x, bot + 1.4 * K * Math.sin(x / (4 * K))]);
    const janela = P([[-(r + 60 * K), top + 10 * K], [r + 60 * K, top + 10 * K], [r + 60 * K, wav[0][1]], ...wav, [-(r + 60 * K), wav[wav.length - 1][1]]]);
    h += `<clipPath id="kv-jan"><path d="${janela}"/></clipPath>`;

    // ---------- cilindro (2) ----------
    h += `<g class="peca p2" data-part="2"><g clip-path="url(#kv-jan)">`;
    h += corte(P([[-(r + 22 * K), yBase - 4 * K], [r + 22 * K, yBase - 4 * K], [r + 22 * K, D], [-(r + 22 * K), D]]), 'url(#k-alu)');
    const jt = D - 2 * K;
    for (const sd of [-1, 1]) h += `<path d="${P([[sd * (r + 7 * K), yBase - 4 * K], [sd * (r + 16 * K), yBase - 4 * K], [sd * (r + 16 * K), jt], [sd * (r + 7 * K), jt]])}" fill="url(#k-agua)" class="ink" ${L}=".8"/>`;
    h += `<path class="cav" d="${P([[-r, yBase - 4.5 * K], [r, yBase - 4.5 * K], [r, D], [-r, D]])}"/>`;
    for (const sd of [-1, 1]) h += corte(P([[sd * r, yBase - 4 * K], [sd * (r + 3.5 * K), yBase - 4 * K], [sd * (r + 3.5 * K), D], [sd * r, D]]), 'url(#k-ferro)', 'url(#k-corte-f)');
    h += `</g><path d="${P([[-(r + 22 * K), D], [r + 22 * K, D], [r + 22 * K, D + 1 * K], [-(r + 22 * K), D + 1 * K]])}" fill="#374151"/>`;
    h += `<path d="${'M' + wav.map(([x, y]) => `${f(X(x))} ${f(Y(y))}`).join(' L')}" fill="none" class="ink" ${L}="1.2"/>`;
    h += `<text class="mut" x="${f(X(-(r + 11.5 * K)))}" y="${f(Y(D - 30 * K))}" text-anchor="middle">água</text></g>`;

    // ---------- pistão e biela (3), recortados pela vista interrompida ----------
    const pc = r - 0.4 * K, cr = E.CROWN, sk = -18 * K;
    const pl = (x, y) => `${f(x * s)} ${f(-y * s)}`;
    const crown = [[-pc, cr - 1 * K], [-0.7 * r, cr - 1 * K], [-0.62 * r, cr - 2.4 * K], [-0.25 * r, cr - 2.4 * K], [-0.18 * r, cr], [0.18 * r, cr], [0.25 * r, cr - 2.4 * K], [0.62 * r, cr - 2.4 * K], [0.7 * r, cr - 1 * K], [pc, cr - 1 * K]];
    const pistD = 'M' + crown.map(([x, y]) => pl(x, y)).join(' L') + ` L${pl(pc, sk)} L${pl(pc - 3 * K, sk)} L${pl(pc - 3 * K, cr - 8 * K)} L${pl(-pc + 3 * K, cr - 8 * K)} L${pl(-pc + 3 * K, sk)} L${pl(-pc, sk)} Z`;
    let rings = '';
    for (const [yy, hh, col] of [[cr - 4.5 * K, 1.6 * K, '#374151'], [cr - 8 * K, 1.6 * K, '#374151'], [cr - 12.5 * K, 2.6 * K, '#6b7280']]) for (const sd of [-1, 1]) {
      const xa = sd < 0 ? -pc - 0.3 * K : pc - 2.6 * K;
      rings += `<rect x="${f(xa * s)}" y="${f(-yy * s)}" width="${f(2.9 * k)}" height="${f(hh * s)}" fill="${col}"/>`;
    }
    const Lr = E.ROD * s;
    const rodD = `M${f(-6 * k)} ${f(7 * k)} L${f(6 * k)} ${f(7 * k)} L${f(9 * k)} ${f(Lr - 15 * k)} L${f(-9 * k)} ${f(Lr - 15 * k)} Z`;
    h += `<g class="peca p3" data-part="3" data-sem-quadro><g clip-path="url(#kv-jan)">
      <g id="kvBiela"><path d="${rodD}" fill="url(#k-aco)" class="ink" ${L}="1.1"/><path d="M0 ${f(9 * k)} V${f(Lr - 17 * k)}" style="stroke:var(--k-ink)" ${L}="${f(3.4 * k)}" opacity=".18"/>
        <circle r="${f(8.5 * k)}" fill="url(#k-aco)" class="ink" ${L}="1.1"/><circle r="${f(6.4 * k)}" fill="url(#k-latao)" class="ink" ${L}=".7"/></g>
      <g id="kvPistao">${corte(pistD, 'url(#k-alu)', 'url(#k-corte)')}${rings}
        <circle r="${f(5.4 * k)}" fill="url(#k-aco)" class="ink" ${L}=".8"/><circle r="${f(2.6 * k)}" style="fill:var(--k-cav)" class="ink" ${L}=".6"/></g></g></g>`;

    // ---------- cabeçote (1): corpo, tampa, câmara, galeria; dutos; sedes e guias ----------
    h += `<g class="peca p1" data-part="1">`;
    h += corte(rr(-(r + 26 * K), D + 1 * K, r + 26 * K, D + 61 * K, 4 * K, 0), 'url(#k-alu)', 'url(#k-corte-b)');
    h += corte(rr(-(r + 16 * K), D + 60 * K, r + 16 * K, D + 116 * K, 12 * K, 0), 'url(#k-alu)', 'url(#k-corte-b)');
    for (const sd of [-1, 1]) h += `<path d="${P([[sd * (r + 3 * K), D + 3 * K], [sd * (r + 17 * K), D + 3 * K], [sd * (r + 17 * K), D + 11 * K], [sd * (r + 6 * K), D + 13 * K]])}" fill="url(#k-agua)" class="ink" ${L}=".8"/>`;
    // dutos: contorno + vazio, e flange até fora do cabeçote
    const portPts = (v, F) => bez(v.at(-1 * K), v.at(16 * K), [F[0] - v.side * 14 * K, F[1]], F, 16);
    const xFl = side => side * (r + 40 * K);
    for (const [v, F] of [[VI, FI], [VE, FE]]) {
      const pts = [...portPts(v, F), [xFl(v.side), F[1]]];
      const d = 'M' + pts.map(([x, y]) => `${f(X(x))} ${f(Y(y))}`).join(' L');
      h += `<path d="${d}" fill="none" style="stroke:var(--k-ink)" ${L}="${f(v.pw * s + 2.4)}"/><path d="${d}" fill="none" style="stroke:var(--k-cav)" ${L}="${f(v.pw * s)}"/>`;
      const fx = xFl(v.side), fw = v.pw / 2 + 4 * K;
      h += `<path d="${P([[fx - v.side * 3 * K, F[1] - fw], [fx, F[1] - fw], [fx, F[1] - v.pw / 2], [fx - v.side * 3 * K, F[1] - v.pw / 2]])}" fill="url(#k-alu)" class="ink" ${L}=".9"/>`;
      h += `<path d="${P([[fx - v.side * 3 * K, F[1] + v.pw / 2], [fx, F[1] + v.pw / 2], [fx, F[1] + fw], [fx - v.side * 3 * K, F[1] + fw]])}" fill="url(#k-alu)" class="ink" ${L}=".9"/>`;
    }
    const roof = [[-r, D], [r, D], [r, D + 1 * K], [0.12 * r, D + 9 * K], [-0.12 * r, D + 9 * K], [-r, D + 1 * K]];
    h += `<path class="cav" d="${P(roof)}"/>`;
    h += `<path class="cav" d="${rr(-(r + 12 * K), D + 33 * K, r + 12 * K, D + 61.5 * K, 6 * K, 0)}"/>`;
    h += `<path class="cav" d="${rr(-(r + 12.5 * K), D + 61 * K, r + 12.5 * K, D + 112.5 * K, 9 * K, 0)}"/>`;
    h += `<path class="cav" d="${P([[-7 * K, D + 20 * K], [7 * K, D + 20 * K], [7 * K, D + 34 * K], [-7 * K, D + 34 * K]])}"/>`;
    // vela (contorno oculto: fica atrás do plano de corte)
    h += `<path d="${P([[-3.6 * K, D + 9 * K], [3.6 * K, D + 9 * K], [3.6 * K, D + 44 * K], [-3.6 * K, D + 44 * K]])}" class="oculto"/>`;
    for (const v of [VI, VE]) {
      for (const sd of [-1, 1]) {                                     // sedes (anéis de assento) postiças
        const pp = (w, t) => v.pt(w, t);
        h += `<path d="${P([pp(sd * v.hv, -0.4 * K), pp(sd * (v.hv + 2.6 * K), -0.4 * K), pp(sd * (v.hv + 2.6 * K), 2.6 * K), pp(sd * (v.hv - 0.4 * K), 2.4 * K)])}" fill="url(#k-ferro)" class="ink" ${L}=".7"/>`;
      }
      const [gx, gy] = [X(v.S[0]), Y(v.S[1])];
      h += `<g transform="translate(${f(gx)} ${f(gy)}) rotate(${v.g})"><rect x="${f(-2.7 * k)}" y="${f(-44 * k)}" width="${f(5.4 * k)}" height="${f(20 * k)}" fill="url(#k-latao)" class="ink" ${L}=".7"/>
        <rect x="${f(-7.5 * k)}" y="${f(-36 * k)}" width="${f(15 * k)}" height="${f(1.4 * k)}" fill="url(#k-aco)" class="ink" ${L}=".7"/></g>`;
    }
    for (const sd of [-1, 1]) h += parafuso(X(sd * (r + 8 * K)), Y(D + 116 * K) - 3, 4.5 * k);
    // engrenagem do comando: atrás do plano de corte (contorno oculto); ver detalhe B
    h += `<circle cx="${f(X(C[0]))}" cy="${f(Y(C[1]))}" r="${f(20 * k)}" class="oculto"/>`;
    h += `</g>`;

    // ---------- textos de apoio ----------
    const T = (x, y, t, a = 'middle') => `<text class="mut" x="${f(X(x))}" y="${f(Y(y))}" text-anchor="${a}">${t}</text>`;
    h += T(xFl(-1), FI[1] + VI.pw / 2 + 7 * K, 'mistura →', 'start') + T(xFl(1), FE[1] + VE.pw / 2 + 7 * K, '→ gases', 'end')
      + T(0, D + 47 * K, 'vela') + T(r - 2 * K, D + 106 * K, 'roda dentada atrás', 'start') + T(r - 2 * K, D + 102 * K, '(detalhe B)', 'start');
    // eixo (traço-ponto) das válvulas
    for (const v of [VI, VE]) { const a = v.at(-4 * K), b = v.at(70 * K); h += `<line x1="${f(X(a[0]))}" y1="${f(Y(a[1]))}" x2="${f(X(b[0]))}" y2="${f(Y(b[1]))}" class="fino" stroke-dasharray="8 2 2 2" opacity=".5"/>`; }

    // ---------- fluxo (atrás das válvulas) ----------
    h += `<g id="kvFluxo">${Array.from({ length: 9 }, (_, i) => `<circle id="kvfi${i}" cx="${f(X(0))}" cy="${f(Y(D))}" r="${f(1.8 * k)}" fill="#0284c7" opacity="0"/><circle id="kvfe${i}" cx="${f(X(0))}" cy="${f(Y(D))}" r="${f(1.8 * k)}" fill="#6b7280" opacity="0"/>`).join('')}</g>`;

    // ---------- comando (8): dois cames (admissão atrás) desenhados a partir dos tempos de válvula ----------
    const lobe = (w, side) => {
      const beta = side * BETA, off = beta - mod(w.start + w.dur / 2, 720) / 2, half = w.dur / 4, b0 = CAMB + ROLR;
      const pts = [];
      for (let a = 0; a < 360; a += 2) {
        const dd = mod(a - off + 180, 360) - 180, u = (dd + half) / (w.dur / 2);
        const rad = (CAMB + (rolDist(side, shape(u) * p.lift) - b0)) * s;
        pts.push([rad * Math.sin(a * RAD), -rad * Math.cos(a * RAD)]);
      }
      return 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + ' Z';
    };
    h += `<g class="peca p8" data-part="8"><g id="kvCam" transform="translate(${f(X(C[0]))} ${f(Y(C[1]))})">
      <path d="${lobe(p.winI, -1)}" fill="url(#k-ferro)" class="ink" ${L}=".9" opacity=".8"/><path d="${lobe(p.winE, 1)}" fill="url(#k-aco)" class="ink" ${L}="1"/>
      <circle r="${f(CAMB * s)}" class="fino" stroke-dasharray="3 2" opacity=".8"/>
      <circle r="${f(5 * k)}" fill="url(#k-ferro)" class="ink" ${L}=".8"/><rect x="${f(-1 * k)}" y="${f(-5 * k)}" width="${f(2 * k)}" height="${f(2.4 * k)}" fill="#111827"/></g>
      <circle cx="${f(X(C[0]))}" cy="${f(Y(C[1]))}" r="${f(1.2 * k)}" style="fill:var(--k-ink)"/></g>`;

    // ---------- válvulas (4, 5), molas com prato e travas (6), balancins (7) ----------
    for (const [id, v] of [[4, VI], [5, VE]]) {
      const ls = (w, t) => `${f(w * s)} ${f(-t * s)}`;
      const vs = [[-v.hv, 0], [v.hv, 0], [0.92 * v.hv, 2.2 * K], [0.42 * v.hv, 4.6 * K], [1.6 * K, 9 * K], [1.6 * K, 64 * K], [-1.6 * K, 64 * K], [-1.6 * K, 9 * K], [-0.42 * v.hv, 4.6 * K], [-0.92 * v.hv, 2.2 * K]];
      const valveD = 'M' + vs.map(([w, t]) => ls(w, t)).join(' L') + ' Z';
      const base = `translate(${f(X(v.S[0]))} ${f(Y(v.S[1]))}) rotate(${v.g})`;
      h += `<g class="peca p6" data-part="6"><g transform="${base}"><path id="kvmf${id}" d="" fill="none" stroke="#4b5563" ${L}="${f(1.3 * k)}" stroke-linecap="round"/></g></g>`;
      h += `<g class="peca p${id}" data-part="${id}"><g id="kvValv${id}" data-base="${base}"><path d="${valveD}" fill="${id === 4 ? 'url(#k-aco)' : 'url(#k-ferro)'}" class="ink" ${L}="1"/></g></g>`;
      // prato (retentor) e travas (meia-luas cônicas) sobem e descem com a válvula
      h += `<g class="peca p6" data-part="6"><g id="kvPrato${id}" data-base="${base}">
        <path d="M${f(-6 * k)} ${f(-59.8 * k)} H${f(6 * k)} L${f(4.6 * k)} ${f(-57 * k)} H${f(-4.6 * k)} Z" fill="url(#k-aco)" class="ink" ${L}=".7"/>
        ${[-1, 1].map(sd => `<path d="M${f(sd * 1.6 * k)} ${f(-61 * k)} L${f(sd * 3 * k)} ${f(-61 * k)} L${f(sd * 2.2 * k)} ${f(-56.6 * k)} L${f(sd * 1.6 * k)} ${f(-56.6 * k)} Z" fill="#4b5563" class="ink" ${L}=".5"/>`).join('')}</g>
        <g transform="${base}"><path id="kvmr${id}" d="" fill="none" style="stroke:var(--k-ink)" ${L}="${f(1.9 * k + 1.2)}" stroke-linecap="round"/><path id="kvmr2${id}" d="" fill="none" stroke="#c9ced5" ${L}="${f(1.9 * k)}" stroke-linecap="round"/></g></g>`;
      // balancim: rolete no came, eixo, braço até a ponta da válvula e parafuso de ajuste da folga
      const pv = PIV(v.side), ro = ROL(v.side), tip = v.tip, gp = G.gap[id];
      const arm = `M${f(X(ro[0]))} ${f(Y(ro[1]))} L${f(X(pv[0]))} ${f(Y(pv[1]))} L${f(X(tip[0]))} ${f(Y(tip[1] + 6 * K))}`;
      h += `<g class="peca p7" data-part="7"><g id="kvBal${id}">
        <path d="${arm}" fill="none" style="stroke:var(--k-ink)" ${L}="${f(6.4 * k + 2.2)}" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="${arm}" fill="none" stroke="#a7adb6" ${L}="${f(6.4 * k)}" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="${arm}" fill="none" stroke="#eef0f3" ${L}="${f(1.6 * k)}" stroke-linejoin="round" stroke-linecap="round" opacity=".7" transform="translate(0 ${f(-1.4 * k)})"/>
        <circle cx="${f(X(pv[0]))}" cy="${f(Y(pv[1]))}" r="${f(4.2 * k)}" fill="url(#k-aco)" class="ink" ${L}=".9"/><circle cx="${f(X(pv[0]))}" cy="${f(Y(pv[1]))}" r="${f(2 * k)}" fill="url(#k-ferro)" class="ink" ${L}=".6"/>
        <circle cx="${f(X(ro[0]))}" cy="${f(Y(ro[1]))}" r="${f(ROLR * s)}" fill="url(#k-latao)" class="ink" ${L}=".8"/><circle cx="${f(X(ro[0]))}" cy="${f(Y(ro[1]))}" r="${f(1 * k)}" fill="#4b5563"/>
        <rect x="${f(X(tip[0]) - 1.8 * k)}" y="${f(Y(tip[1] + 7.3 * K))}" width="${f(3.6 * k)}" height="${f((7.3 * K - gp) * s)}" fill="url(#k-aco)" class="ink" ${L}=".6"/>
        ${parafuso(X(tip[0]), Y(tip[1] + 8 * K), 2.6 * k)}</g></g>`;
      // cota do levantamento (ao lado da cabeça da válvula, lado de fora)
      h += `<g class="cotaV" id="kvCota${id}" style="display:none"><line id="kvCl${id}" class="fino" marker-start="url(#k-seta)" marker-end="url(#k-seta)"/>
        <line id="kvCe${id}" class="fino" opacity=".7"/><text id="kvCt${id}" class="cota" text-anchor="${v.side < 0 ? 'end' : 'start'}" dominant-baseline="central">8,0 mm</text></g>`;
    }
    // marca do detalhe A na ponta da válvula de admissão
    const tA = VI.at(66 * K);
    h += `<circle cx="${f(X(tA[0]))}" cy="${f(Y(tA[1]))}" r="${f(7 * k)}" class="fino" stroke-dasharray="3 2"/><text x="${f(X(tA[0] - 9 * K))}" y="${f(Y(tA[1] + 5 * K))}" text-anchor="end">A</text>`;
    // legenda da alavanca
    // (alinhada à direita, para não ficar sob a dica no canto de baixo à esquerda do palco)
    h += `<text class="mut" x="${f(X(right))}" y="${f(Y(bot) + 20)}" text-anchor="end">came ${nf(p.lift / p.ratio, 1)} mm × balancim ${nf(p.ratio, 2)}</text>
      <text class="mut" x="${f(X(right))}" y="${f(Y(bot) + 33)}" text-anchor="end">= válvula ${nf(p.lift, 1)} mm (levantamento máx., estimado)</text>`;

    // ---------- Detalhe A: folga de válvula, ampliada ----------
    const ax = X(right) + 64, ay = 14, aw = 250, ah = 300, tip0 = ay + 128;
    G.A = { tip0, cols: { 4: ax + 62, 5: ax + 172 } };
    h += `<g><rect x="${f(ax)}" y="${ay}" width="${aw}" height="${ah}" rx="8" style="fill:var(--k-paper)" class="ink" ${L}="1"/>
      <text x="${f(ax + 10)}" y="${ay + 18}">Detalhe A · folga de válvula</text><text class="mut" x="${f(ax + 10)}" y="${ay + 32}">ampliada, fora de escala</text>
      <clipPath id="kv-jA"><rect x="${f(ax + 3)}" y="${ay + 40}" width="${aw - 6}" height="${ah - 84}"/></clipPath><g clip-path="url(#kv-jA)">`;
    for (const id of [4, 5]) {
      const c = G.A.cols[id], gp = Math.min(40, Math.max(G.gap[id] > 0 ? 3 : 0, G.gap[id] * 120)), dir = id === 4 ? 1 : -1;   // braço vem do lado do comando (centro)
      G.A[id] = gp;
      h += `<g class="peca p6" data-part="6"><path id="kvAmf${id}" d="" fill="none" stroke="#4b5563" ${L}="3" stroke-linecap="round"/><path id="kvAmr${id}" d="" fill="none" style="stroke:var(--k-ink)" ${L}="5.2" stroke-linecap="round"/><path id="kvAmr2${id}" d="" fill="none" stroke="#c9ced5" ${L}="4" stroke-linecap="round"/></g>`;
      h += `<g class="peca p${id}" data-part="${id}"><g id="kvAv${id}"><rect x="${f(c - 7)}" y="${tip0}" width="14" height="${ah}" fill="${id === 4 ? 'url(#k-aco)' : 'url(#k-ferro)'}" class="ink" ${L}="1"/>
        <path d="M${f(c - 7)} ${tip0 + 20} h3 M${f(c + 7)} ${tip0 + 20} h-3 M${f(c - 7)} ${tip0 + 25} h3 M${f(c + 7)} ${tip0 + 25} h-3" class="fino"/></g></g>`;
      h += `<g class="peca p6" data-part="6"><g id="kvAp${id}"><path d="M${f(c - 32)} ${tip0 + 12} H${f(c + 32)} L${f(c + 22)} ${tip0 + 30} H${f(c - 22)} Z" fill="url(#k-aco)" class="ink" ${L}="1"/>
        ${[-1, 1].map(sd => `<path d="M${f(c + sd * 7)} ${tip0 + 8} L${f(c + sd * 15)} ${tip0 + 8} L${f(c + sd * 11)} ${tip0 + 31} L${f(c + sd * 7)} ${tip0 + 31} Z" fill="#4b5563" class="ink" ${L}=".8"/>`).join('')}</g></g>`;
      h += `<g class="peca p7" data-part="7"><g id="kvAr${id}"><rect x="${f(dir > 0 ? c - 22 : c - 34)}" y="${tip0 - 70}" width="56" height="22" rx="4" fill="#a7adb6" class="ink" ${L}="1.1"/>
        <rect x="${f(c - 6)}" y="${tip0 - 60}" width="12" height="${f(60 - gp)}" fill="url(#k-aco)" class="ink" ${L}=".9"/>
        <path d="M${f(c - 6)} ${tip0 - 40} l12 2 M${f(c - 6)} ${tip0 - 34} l12 2 M${f(c - 6)} ${tip0 - 28} l12 2 M${f(c - 6)} ${tip0 - 22} l12 2" class="fino"/>
        <rect x="${f(c - 11)}" y="${tip0 - 48}" width="22" height="9" fill="url(#k-aco)" class="ink" ${L}=".9"/><path d="M${f(c - 4)} ${tip0 - 48} v9 M${f(c + 4)} ${tip0 - 48} v9" class="fino"/></g></g>`;
      h += `<g id="kvAc${id}"><line id="kvAc1${id}" x1="${f(c + 9)}" x2="${f(c + 9)}" class="fino" marker-end="url(#k-seta)"/><line id="kvAc2${id}" x1="${f(c + 9)}" x2="${f(c + 9)}" class="fino" marker-end="url(#k-seta)"/>
        <line id="kvAe1${id}" x1="${f(c + 6)}" x2="${f(c + 13)}" class="fino"/><line id="kvAe2${id}" x1="${f(c + 7)}" x2="${f(c + 13)}" class="fino"/></g>`;
    }
    h += `</g>`;
    for (const id of [4, 5]) {
      const c = G.A.cols[id];
      h += `<text id="kvAt${id}" class="cota" x="${f(c + 15)}" y="${tip0 - 6}">0,05 mm</text>`;
      h += `<text class="mut" x="${f(c)}" y="${ay + ah - 30}" text-anchor="middle">${id === 4 ? 'admissão' : 'escape'}</text>`;
    }
    h += `<text class="mut" x="${f(ax + 10)}" y="${ay + ah - 10}">medir a frio, no PMS de compressão</text></g>`;

    // ---------- Detalhe B: corrente do comando (2 : 1) ----------
    const bx = ax, by = ay + ah + 14, bw = aw, bh = 280, cB = bx + 92, y1 = by + 112, y2 = by + 226, R1 = 50, R2 = 25;
    G.B = { cB, y1, y2, R1, R2 };
    const dent = (Rr, n) => {                                   // roda dentada vista de frente
      const pts = []; for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * 2 * Math.PI, rr2 = (i % 4 === 1 || i % 4 === 2) ? Rr + 3 : Rr - 2; pts.push(`${f(rr2 * Math.sin(a))} ${f(-rr2 * Math.cos(a))}`); }
      return 'M' + pts.join(' L') + ' Z';
    };
    const al = Math.asin((R1 - R2) / (y2 - y1));                // tangentes externas
    const tg = (cy, Rr, sd) => [cB + sd * Rr * Math.cos(al), cy - Rr * Math.sin(al)];
    const [a1, a2, b1, b2] = [tg(y1, R1 + 1, -1), tg(y2, R2 + 1, -1), tg(y1, R1 + 1, 1), tg(y2, R2 + 1, 1)];
    const chain = `M${f(a1[0])} ${f(a1[1])} A${R1 + 1} ${R1 + 1} 0 1 1 ${f(b1[0])} ${f(b1[1])} L${f(b2[0])} ${f(b2[1])} A${R2 + 1} ${R2 + 1} 0 1 1 ${f(a2[0])} ${f(a2[1])} Z`;
    h += `<g><rect x="${f(bx)}" y="${by}" width="${bw}" height="${bh}" rx="8" style="fill:var(--k-paper)" class="ink" ${L}="1"/>
      <text x="${f(bx + 10)}" y="${by + 18}">Detalhe B · corrente 2 : 1</text><text class="mut" x="${f(bx + 10)}" y="${by + 32}">vista de lado, sem escala</text>`;
    h += `<g class="peca p8" data-part="8">
      <path d="M${f(cB - R1 - 16)} ${f(y1 + 12)} Q${f(cB - R1 - 6)} ${f((y1 + y2) / 2 + 6)} ${f(cB - R2 - 13)} ${f(y2 - 18)}" fill="none" stroke="#3f4652" ${L}="7" stroke-linecap="round"/>
      <path d="M${f(cB + R1 + 9)} ${f(y1 + 12)} L${f(cB + R2 + 9)} ${f(y2 - 18)}" fill="none" stroke="#3f4652" ${L}="5" stroke-linecap="round" opacity=".7"/>
      <path d="${chain}" fill="none" stroke="#6b7280" ${L}="6"/><path id="kvChain" d="${chain}" fill="none" style="stroke:var(--k-ink)" ${L}="2.4" stroke-dasharray="4 3"/>
      <g id="kvSpC" transform="translate(${f(cB)} ${y1})"><path d="${dent(R1, 30)}" fill="url(#k-aco)" class="ink" ${L}=".8"/><circle r="${R1 - 10}" class="fino"/>
        ${[0, 90, 180, 270].map(a => `<circle cx="${f(26 * Math.sin(a * RAD))}" cy="${f(-26 * Math.cos(a * RAD))}" r="6" style="fill:var(--k-cav)" class="ink" ${L}=".7"/>`).join('')}
        <circle r="9" fill="url(#k-ferro)" class="ink" ${L}=".8"/><line y1="-12" y2="${-R1 + 6}" stroke="#d97706" ${L}="3"/><circle cy="${-R1 + 8}" r="3" fill="#d97706"/></g>
      <path d="M${f(cB)} ${y1 - R1 - 7} l-4 -7 h8 Z" style="fill:var(--k-ink)"/>
      <text class="mut" x="${f(cB + R1 + 16)}" y="${y1 - 4}">comando</text><text class="mut" x="${f(cB + R1 + 16)}" y="${y1 + 9}">½ volta</text>
      <text class="mut" x="${f(bx + 8)}" y="${f((y1 + y2) / 2 + 40)}">tensor</text></g>`;
    h += `<g class="peca p9" data-part="9"><g id="kvSpK" transform="translate(${f(cB)} ${y2})"><path d="${dent(R2, 15)}" fill="url(#k-aco)" class="ink" ${L}=".8"/>
        <circle r="10" fill="url(#k-ferro)" class="ink" ${L}=".8"/><line y1="-10" y2="${-R2 + 4}" stroke="#d97706" ${L}="3"/><circle cy="${-R2 + 6}" r="2.6" fill="#d97706"/></g>
      <path d="M${f(cB)} ${y2 - R2 - 5} l-4 -7 h8 Z" style="fill:var(--k-ink)"/>
      <text class="mut" x="${f(cB + R2 + 16)}" y="${y2 - 4}">virabrequim</text><text class="mut" x="${f(cB + R2 + 16)}" y="${y2 + 9}">1 volta</text></g>`;
    h += `<text class="mut" x="${f(bx + 10)}" y="${by + bh - 10}">em 0° as marcas apontam para os triângulos</text></g>`;

    // ---------- rótulos ----------
    const anc = {
      1: [r + 20 * K, D + 50 * K], 2: [r + 1.8 * K, D - 30 * K], 3: [-0.62 * r, (E.yT + E.yB) / 2 - 4 * K], 4: VI.at(22 * K), 5: VE.at(22 * K),
      6: VE.at(49 * K), 7: PIV(-1), 8: [0, C[1] - 6 * K]
    };
    const col = { 1: 'd', 5: 'd', 6: 'd', 8: 'd', 2: 'd', 3: 'e', 4: 'e', 7: 'e' };
    const pos = {};
    for (const lado of ['e', 'd']) {
      const ids = Object.keys(col).filter(i => col[i] === lado).map(Number).sort((a, b) => Y(anc[a][1]) - Y(anc[b][1]));
      let yPrev = -1e9;
      const colX = lado === 'e' ? X(left) - 24 : X(right) + 26;
      ids.forEach(i => { let y = Math.max(Y(anc[i][1]), yPrev + 34); y = Math.min(y, H - 18); pos[i] = [colX, y]; yPrev = y; });
    }
    h += `<g id="kvRot">${Object.keys(anc).map(i => rotulo(i, f(X(anc[i][0])), f(Y(anc[i][1])), f(pos[i][0]), f(pos[i][1]), nomes[i])).join('')}`;
    h += rotulo(9, f(cB + 12), f(y2 + 8), f(bx + bw - 18), f(y2 + 20), nomes[9]) + `</g>`;
    svg.innerHTML = h;
    cotaLev(4, VI, p.lift); cotaLev(5, VE, p.lift);        // posição de abertura máxima (para o quadro já incluir as cotas)

    G.paths = {
      i: [[xFl(-1), FI[1]], [FI[0], FI[1]], ...portPts(VI, FI).reverse(), VI.at(-2 * K), [VI.S[0] * 0.5, D - 10 * K]],
      e: [[VE.S[0] * 0.5, D - 8 * K], VE.at(-2 * K), ...portPts(VE, FE), [xFl(1), FE[1]]]
    };
  }

  /** Cota do levantamento ao lado da cabeça da válvula (lado de fora). */
  function cotaLev(id, v, lv) {
    const { X, Y, K } = G, f = x => x.toFixed(1);
    const w = v.hv + 2 * K, a = v.pt(w, 0), b = v.pt(w, -lv), e0 = v.pt(v.hv, -lv), lp = Math.hypot(X(a[0]) - X(b[0]), Y(a[1]) - Y(b[1]));
    const l = q('#kvCl' + id); l.setAttribute('x1', f(X(a[0]))); l.setAttribute('y1', f(Y(a[1]))); l.setAttribute('x2', f(X(b[0]))); l.setAttribute('y2', f(Y(b[1])));
    if (lp < 16) { l.removeAttribute('marker-start'); l.removeAttribute('marker-end'); } else { l.setAttribute('marker-start', 'url(#k-seta)'); l.setAttribute('marker-end', 'url(#k-seta)'); }
    const e = q('#kvCe' + id); e.setAttribute('x1', f(X(e0[0]))); e.setAttribute('y1', f(Y(e0[1]))); e.setAttribute('x2', f(X(b[0]))); e.setAttribute('y2', f(Y(b[1])));
    const tx = q('#kvCt' + id), mpt = v.pt(w + 1.5 * K, -lv / 2);
    tx.setAttribute('x', f(X(mpt[0]))); tx.setAttribute('y', f(Y(mpt[1]))); tx.textContent = `${nf(lv, 1)} mm`;
  }

  /** Posa o mecanismo no ângulo do ciclo c (0–720°). n*: came normalizado 0–1; v*: levantamento da válvula (mm). */
  function pose(c, { nI, nE, vI, vE }) {
    if (!G) return;
    if (!ajustado) queueMicrotask(ajustar);
    const { s, X, Y, K, R, VI, VE } = G, f = v => v.toFixed(1), k = K * s;
    const th = (c % 360) * RAD, y = E.pinY(th);
    const px = X(0), py = Y(y), cpx = X(R * Math.sin(th)), cpy = Y(R * Math.cos(th));
    q('#kvPistao').setAttribute('transform', `translate(${f(px)} ${f(py)})`);
    q('#kvBiela').setAttribute('transform', `translate(${f(px)} ${f(py)}) rotate(${f(Math.atan2(-(cpx - px), cpy - py) / RAD)})`);
    q('#kvCam').setAttribute('transform', `translate(${f(X(G.C[0]))} ${f(Y(G.C[1]))}) rotate(${f(c / 2)})`);
    for (const [id, v, n, lv] of [[4, VI, nI, vI], [5, VE, nE, vE]]) {
      const t = n * G.lift, dl = lv * s;                     // t: quanto a ponta do balancim desceu; lv: quanto a válvula desceu
      for (const sel of ['#kvValv', '#kvPrato']) { const g = q(sel + id); g.setAttribute('transform', `${g.dataset.base} translate(0 ${f(dl)})`); }
      const m = mola(0, -57 * k + dl, -36.4 * k, 6.2 * k, 6);
      q('#kvmf' + id).setAttribute('d', m.fundo); q('#kvmr' + id).setAttribute('d', m.frente); q('#kvmr2' + id).setAttribute('d', m.frente);
      const pv = G.PIV(v.side), phi = v.side * Math.asin(Math.min(1, t / G.ARM)) / RAD;
      q('#kvBal' + id).setAttribute('transform', `rotate(${f(phi)} ${f(X(pv[0]))} ${f(Y(pv[1]))})`);
      // cota do levantamento
      const cg = q('#kvCota' + id);
      if (lv > 0.3) { cg.style.display = ''; cotaLev(id, v, lv); } else cg.style.display = 'none';
      // detalhe A
      const gap = G.gap[id], gp = G.A[id], Zv = 3, cx = G.A.cols[id], tip0 = G.A.tip0;
      const dr = t <= gap ? (gap > 0 ? t / gap * gp : 0) : gp + (t - gap) * Zv, dv = Math.max(0, t - gap) * Zv;
      q('#kvAr' + id).setAttribute('transform', `translate(0 ${f(dr)})`);
      q('#kvAv' + id).setAttribute('transform', `translate(0 ${f(dv)})`);
      q('#kvAp' + id).setAttribute('transform', `translate(0 ${f(dv)})`);
      const ma = mola(cx, tip0 + 30 + dv, tip0 + 190, 24, 5);
      q('#kvAmf' + id).setAttribute('d', ma.fundo); q('#kvAmr' + id).setAttribute('d', ma.frente); q('#kvAmr2' + id).setAttribute('d', ma.frente);
      const gc = Math.max(0, gap - t), yS = tip0 - gp + dr, yT = tip0 + dv;
      const show = gc > 0.0005 && yT - yS > 0.5;
      q('#kvAc' + id).style.display = show ? '' : 'none';
      if (show) {
        const c1 = q('#kvAc1' + id), c2 = q('#kvAc2' + id);
        c1.setAttribute('y1', f(yS - 14)); c1.setAttribute('y2', f(yS)); c2.setAttribute('y1', f(yT + 14)); c2.setAttribute('y2', f(yT));
        for (const [e, yy] of [['#kvAe1', yS], ['#kvAe2', yT]]) { const el = q(e + id); el.setAttribute('y1', f(yy)); el.setAttribute('y2', f(yy)); }
      }
      const at = q('#kvAt' + id);
      at.textContent = gc > 0.0005 ? `${nf(gc)} mm` : lv > 0.005 ? `abre ${nf(lv, 1)}` : '0,00 mm';
      at.setAttribute('y', f((yS + yT) / 2 + 4));
    }
    // detalhe B
    q('#kvSpC').setAttribute('transform', `translate(${f(G.B.cB)} ${G.B.y1}) rotate(${f(c / 2)})`);
    q('#kvSpK').setAttribute('transform', `translate(${f(G.B.cB)} ${G.B.y2}) rotate(${f(c % 360)})`);
    q('#kvChain').setAttribute('stroke-dashoffset', f(-mod(c * RAD * (G.B.R2 + 1), 7)));
    // fluxo
    for (let i = 0; i < 9; i++) {
      const a = q('#kvfi' + i), b = q('#kvfe' + i), oi = vI > 0.8, oe = vE > 0.8;
      a.setAttribute('opacity', oi ? 0.85 : 0); b.setAttribute('opacity', oe ? 0.85 : 0);
      if (oi) { const p = along(G.paths.i, ((c / 60) + i / 9) % 1); a.setAttribute('cx', f(X(p[0]))); a.setAttribute('cy', f(Y(p[1]))); }
      if (oe) { const p = along(G.paths.e, ((c / 60) + i / 9) % 1); b.setAttribute('cx', f(X(p[0]))); b.setAttribute('cy', f(Y(p[1]))); }
    }
    moverRotulo(svg, 3, X(-0.62 * G.r), Y(y + E.CROWN - 4 * K));
  }

  function focus(set, sel) {
    svg.querySelectorAll('.peca, .rot').forEach(el => { const id = +el.dataset.part; el.classList.toggle('dim', !set.has(id)); el.classList.toggle('sel', sel === id); });
    svg.querySelectorAll('.rot').forEach(el => el.setAttribute('aria-pressed', String(sel === +el.dataset.part)));
  }
  return { build, pose, focus };
}
