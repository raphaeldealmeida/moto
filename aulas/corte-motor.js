// Corte técnico 2D de um motor monocilíndrico 4T com comando no cabeçote (SOHC) e balancins, no estilo prancha.
// Usado pela aula 2 (e pensado para servir às aulas 1 e 3). Geometria do pistão, da biela e do virabrequim vem de createEngine (comum.js).
// Peças numeradas como na aula 2: 1 cabeçote, 2 cilindro, 3 pistão, 4 válvula adm., 5 válvula esc., 6 vela, 7 duto adm., 8 duto esc., 9 biela e virabrequim.
import { kitCss, defs, corte, mola, parafuso, cota, rotulo, moverRotulo } from './desenho.js';

const RAD = Math.PI / 180, ANGV = 13 * RAD;
const W = 760, H = 640;
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => c1.map((v, i) => Math.round(lerp(v, c2[i], t)));
const smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

/** Cor e opacidade do gás na câmara ao longo do ciclo (0–720°). */
function gasCor(c) {
  const azul = [56, 189, 248], amar = [250, 204, 21], lar = [249, 115, 22], bra = [255, 243, 176], verm = [220, 38, 38], cin = [148, 163, 184];
  if (c < 180) return [azul, 0.22 + 0.16 * c / 180];
  if (c < 360) { const t = (c - 180) / 180; return [mix(mix(azul, amar, Math.min(1, t * 1.6)), lar, Math.max(0, (t - 0.7) / 0.3)), 0.36 + 0.3 * t]; }
  if (c < 540) { const t = (c - 360) / 180; return [mix(mix(bra, lar, Math.min(1, t * 5)), verm, Math.max(0, (t - 0.3) / 0.7)), 0.85 - 0.5 * t]; }
  return [cin, 0.4 - 0.25 * (c - 540) / 180];
}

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
const bez = (p0, p1, p2, p3, n = 12) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
});

export function montarCorte(svg, E, { nomes, onSelect }) {
  kitCss();
  svg.classList.add('kit');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  let G = null;
  const q = s => svg.querySelector(s);

  svg.addEventListener('click', e => { const g = e.target.closest('[data-part]'); if (g) onSelect(+g.dataset.part); });
  svg.addEventListener('keydown', e => {
    const g = e.target.closest('.rot'); if (!g) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(+g.dataset.part); }
  });

  // recorta o quadro pelo desenho (sem margens sobrando), quando o SVG está visível
  let ajustado = false;
  function ajustar() {
    if (!svg.getBoundingClientRect().width) return;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const b = svg.getBBox(), m = 10;
    if (b.width > 0) svg.setAttribute('viewBox', `${(b.x - m).toFixed(0)} ${(b.y - m).toFixed(0)} ${(b.width + 2 * m).toFixed(0)} ${(b.height + 2 * m).toFixed(0)}`);
    ajustado = true;
  }

  function build() {
    const K = E.K, r = E.BORE / 2, R = E.R, D = E.HEAD_Y, yBase = E.LY - E.LH / 2;
    const left = -(r + 96 * K), right = r + 84 * K, bot = -(R + 30 * K), top = D + 104 * K;
    const mx = 80, my = 18;
    const s = Math.min((W - 2 * mx) / (right - left), (H - 2 * my) / (top - bot));
    const cx = W / 2 - s * (left + right) / 2, oy = H / 2 + s * (top + bot) / 2;
    const X = x => cx + x * s, Y = y => oy - y * s;
    const f = v => v.toFixed(1);
    const P = (pts, z = true) => 'M' + pts.map(([x, y]) => `${f(X(x))} ${f(Y(y))}`).join(' L') + (z ? ' Z' : '');
    const rr = (x0, y0, x1, y1, rt, rb = rt) => {          // retângulo arredondado em mm (rt: cantos de cima, rb: de baixo)
      const a = X(x0), b = X(x1), c = Y(y1), d = Y(y0), t = rt * s, u = rb * s;
      return `M${f(a + t)} ${f(c)} H${f(b - t)} Q${f(b)} ${f(c)} ${f(b)} ${f(c + t)} V${f(d - u)} Q${f(b)} ${f(d)} ${f(b - u)} ${f(d)} H${f(a + u)} Q${f(a)} ${f(d)} ${f(a)} ${f(d - u)} V${f(c + t)} Q${f(a)} ${f(c)} ${f(a + t)} ${f(c)} Z`;
    };
    const roofY = x => D + 1 * K + 8 * K * Math.min(1, Math.max(0, 1 - (Math.abs(x) - 0.12 * r) / (0.88 * r)));
    const ANG = 13;
    const V = side => {                                       // geometria de uma válvula (side −1 admissão, +1 escape)
      const hv = (side < 0 ? 0.36 : 0.31) * r, sx = side * 0.46 * r, S = [sx, roofY(sx) + 0.3 * K];
      const u = [side * Math.sin(ANG * RAD), Math.cos(ANG * RAD)];
      const at = t => [S[0] + u[0] * t, S[1] + u[1] * t];
      return { side, hv, S, u, at, g: side * ANG, tip: at(64 * K), pw: (side < 0 ? 1.7 : 1.6) * hv };
    };
    const VI = V(-1), VE = V(1);
    const C = [0, D + 82 * K], CAMB = 10 * K, LOBE = 5.9 * K;
    const ARM = 16 * K;                                      // braço do balancim, do eixo até a ponta da válvula
    const PIV = side => { const v = side < 0 ? VI : VE; return [v.tip[0] - side * ARM * Math.cos(ANG * RAD), v.tip[1] + ARM * Math.sin(ANG * RAD)]; };
    const ROL = side => { const b = side * 100 * RAD; return [C[0] + 13 * K * Math.sin(b), C[1] + 13 * K * Math.cos(b)]; };
    const cw = Math.max(R + 32 * K, r + 22 * K);
    const FI = [-(r + 30 * K), D + 27 * K], FE = [r + 30 * K, D + 18 * K];
    G = { K, r, R, D, yBase, s, X, Y, P, VI, VE, C, LOBE, PIV, ROL, ARM, FI, FE, cw, bot };

    const L = 'stroke-width';
    let h = defs('k');
    // ---------- carcaça e bloco (2) ----------
    h += `<g class="peca p2" data-part="2">`;
    h += corte(rr(-cw, bot, cw, yBase + 0.5 * K, 8 * K, cw * 0.8), 'url(#k-alu)');
    h += `<path class="cav" d="${rr(-cw + 5 * K, bot + 5 * K, cw - 5 * K, yBase - 4 * K, 6 * K, (cw - 5 * K) * 0.8)}"/>`;
    h += `<clipPath id="k-carter"><path d="${rr(-cw + 5 * K, bot + 5 * K, cw - 5 * K, yBase - 4 * K, 6 * K, (cw - 5 * K) * 0.8)}"/></clipPath>`;
    h += `<rect x="${f(X(-cw))}" y="${f(Y(bot + 13 * K))}" width="${f(2 * cw * s)}" height="${f(8 * K * s)}" fill="url(#k-oleo)" clip-path="url(#k-carter)"/>`;
    h += corte(P([[-(r + 22 * K), yBase], [r + 22 * K, yBase], [r + 22 * K, D], [-(r + 22 * K), D]]), 'url(#k-alu)');
    const jt = D - 2 * K, jb = D - 0.55 * (D - yBase);
    for (const sd of [-1, 1]) h += `<path d="${P([[sd * (r + 7 * K), jb], [sd * (r + 16 * K), jb], [sd * (r + 16 * K), jt], [sd * (r + 7 * K), jt]])}" fill="url(#k-agua)" class="ink" ${L}=".8"/>`;
    h += `<path class="cav" d="${P([[-r, yBase - 4.5 * K], [r, yBase - 4.5 * K], [r, D], [-r, D]])}"/>`;
    for (const sd of [-1, 1]) h += corte(P([[sd * r, yBase - 4 * K], [sd * (r + 3.5 * K), yBase - 4 * K], [sd * (r + 3.5 * K), D], [sd * r, D]]), 'url(#k-ferro)', 'url(#k-corte-f)');
    h += `<path d="${P([[-(r + 22 * K), D], [r + 22 * K, D], [r + 22 * K, D + 1 * K], [-(r + 22 * K), D + 1 * K]])}" fill="#374151"/>`;
    h += `</g>`;

    // ---------- cabeçote (1): corpo, tampa, câmara, galeria dos balancins ----------
    h += `<g class="peca p1" data-part="1">`;
    h += corte(rr(-(r + 26 * K), D + 1 * K, r + 26 * K, D + 61 * K, 4 * K, 0), 'url(#k-alu)', 'url(#k-corte-b)');
    h += corte(rr(-(r + 16 * K), D + 60 * K, r + 16 * K, D + 104 * K, 12 * K, 0), 'url(#k-alu)', 'url(#k-corte-b)');
    for (const sd of [-1, 1]) h += `<path d="${P([[sd * (r + 3 * K), D + 3 * K], [sd * (r + 17 * K), D + 3 * K], [sd * (r + 17 * K), D + 11 * K], [sd * (r + 6 * K), D + 13 * K]])}" fill="url(#k-agua)" class="ink" ${L}=".8"/>`;
    h += `</g>`;
    // dutos (7 e 8) dentro do cabeçote: contorno + vazio
    const portPts = (v, F) => bez(v.at(-1 * K), v.at(16 * K), [F[0] - v.side * 14 * K, F[1]], F, 16);
    for (const [id, v, F] of [[7, VI, FI], [8, VE, FE]]) {
      const d = 'M' + portPts(v, F).map(([x, y]) => `${f(X(x))} ${f(Y(y))}`).join(' L');
      h += `<g class="peca p${id}" data-part="${id}"><path d="${d}" fill="none" style="stroke:var(--k-ink)" ${L}="${f(v.pw * s + 2.4)}"/><path d="${d}" fill="none" style="stroke:var(--k-cav)" ${L}="${f(v.pw * s)}"/></g>`;
    }
    h += `<g class="peca p1" data-part="1">`;
    const roof = [[-r, D], [r, D], [r, D + 1 * K], [0.12 * r, D + 9 * K], [-0.12 * r, D + 9 * K], [-r, D + 1 * K]];
    h += `<path class="cav" d="${P(roof)}"/>`;
    h += `<path class="cav" d="${rr(-(r + 12 * K), D + 33 * K, r + 12 * K, D + 61.5 * K, 6 * K, 0)}"/>`;
    h += `<path class="cav" d="${rr(-(r + 12.5 * K), D + 61 * K, r + 12.5 * K, D + 100.5 * K, 9 * K, 0)}"/>`;
    h += `<path class="cav" d="${P([[-7 * K, D + 20 * K], [7 * K, D + 20 * K], [7 * K, D + 34 * K], [-7 * K, D + 34 * K]])}"/>`;
    // sedes, guias e pratos fixos das molas
    for (const v of [VI, VE]) {
      for (const sd of [-1, 1]) {
        const a = v.at(0), n = [Math.cos(ANG * RAD), -v.side * Math.sin(ANG * RAD)];
        const p = (w, t) => [a[0] + n[0] * w + v.u[0] * t, a[1] + n[1] * w + v.u[1] * t];
        h += `<path d="${P([p(sd * v.hv, -0.4 * K), p(sd * (v.hv + 2.6 * K), -0.4 * K), p(sd * (v.hv + 2.6 * K), 2.6 * K), p(sd * (v.hv - 0.4 * K), 2.4 * K)])}" fill="url(#k-ferro)" class="ink" ${L}=".7"/>`;
      }
      const [gx, gy] = [X(v.S[0]), Y(v.S[1])];
      h += `<g transform="translate(${f(gx)} ${f(gy)}) rotate(${v.g})"><rect x="${f(-2.7 * K * s)}" y="${f(-44 * K * s)}" width="${f(5.4 * K * s)}" height="${f(20 * K * s)}" fill="url(#k-latao)" class="ink" ${L}=".7"/>
        <rect x="${f(-7.5 * K * s)}" y="${f(-36 * K * s)}" width="${f(15 * K * s)}" height="${f(1.4 * K * s)}" fill="url(#k-aco)" class="ink" ${L}=".7"/></g>`;
    }
    // prisioneiros do cabeçote (por trás do plano de corte)
    for (const sd of [-1, 1]) h += `<line x1="${f(X(sd * (r + 19.5 * K)))}" y1="${f(Y(D + 61 * K))}" x2="${f(X(sd * (r + 19.5 * K)))}" y2="${f(Y(yBase + 6 * K))}" class="oculto"/>`;
    for (const sd of [-1, 1]) h += parafuso(X(sd * (r + 8 * K)), Y(D + 104 * K) - 3, 4.5 * K * s);
    // engrenagem do comando atrás (oculta)
    h += `<circle cx="${f(X(C[0]))}" cy="${f(Y(C[1]))}" r="${f(20 * K * s)}" class="oculto"/>`;
    h += `</g>`;

    // ---------- corpo de borboleta e injetor (7) ----------
    const tb0 = -(r + 30 * K), tb1 = -(r + 88 * K), tr = VI.pw / 2, ty = FI[1];
    h += `<g class="peca p7" data-part="7">`;
    h += corte(P([[tb1, ty + tr], [tb0, ty + tr], [tb0, ty + tr + 2.6 * K], [tb1, ty + tr + 2.6 * K]]), 'url(#k-alu-v)');
    h += corte(P([[tb1, ty - tr - 2.6 * K], [tb0, ty - tr - 2.6 * K], [tb0, ty - tr], [tb1, ty - tr]]), 'url(#k-alu-v)');
    h += `<path class="cav" d="${P([[tb1, ty - tr], [tb0, ty - tr], [tb0, ty + tr], [tb1, ty + tr]])}"/>`;
    h += corte(P([[tb0 - 1.5 * K, ty - tr - 6 * K], [tb0 + 1.5 * K, ty - tr - 6 * K], [tb0 + 1.5 * K, ty + tr + 6 * K], [tb0 - 1.5 * K, ty + tr + 6 * K]]), 'url(#k-borr)', 'none');
    const bx = -(r + 70 * K);
    h += `<line x1="${f(X(bx) - tr * s * 0.42)}" y1="${f(Y(ty) + tr * s * 0.9)}" x2="${f(X(bx) + tr * s * 0.42)}" y2="${f(Y(ty) - tr * s * 0.9)}" style="stroke:var(--k-ink)" ${L}="${f(1.6 * K * s)}" stroke-linecap="round"/><circle cx="${f(X(bx))}" cy="${f(Y(ty))}" r="${f(1.6 * K * s)}" fill="url(#k-aco)" class="ink" ${L}=".7"/>`;
    const ij = [-(r + 42 * K), ty + tr + 2.6 * K];
    h += `<g transform="translate(${f(X(ij[0]))} ${f(Y(ij[1]))}) rotate(-35)">
      <rect x="${f(-3 * K * s)}" y="${f(-20 * K * s)}" width="${f(6 * K * s)}" height="${f(16 * K * s)}" rx="${f(1.5 * K * s)}" fill="#3f4652" class="ink" ${L}=".8"/>
      <rect x="${f(-4.5 * K * s)}" y="${f(-24 * K * s)}" width="${f(9 * K * s)}" height="${f(5 * K * s)}" rx="1" fill="#1f2937" class="ink" ${L}=".8"/>
      <rect x="${f(-1.6 * K * s)}" y="${f(-4 * K * s)}" width="${f(3.2 * K * s)}" height="${f(6 * K * s)}" fill="url(#k-aco)" class="ink" ${L}=".6"/>
      <path id="spray" d="M0 ${f(2 * K * s)} L${f(-5 * K * s)} ${f(17 * K * s)} L${f(5 * K * s)} ${f(17 * K * s)} Z" fill="#f59e0b" opacity="0"/></g>`;
    h += `</g>`;

    // ---------- coletor de escape e sonda (8) ----------
    const ew = VE.pw + 4 * K, ex = r + 62 * K;
    const pipe = [[FE[0], FE[1]], [r + 46 * K, FE[1]], [ex - 4 * K, FE[1] - 6 * K], [ex, FE[1] - 18 * K], [ex, bot + 6 * K]];
    const pd = P(pipe, false);
    h += `<g class="peca p8" data-part="8"><path d="${pd}" fill="none" style="stroke:var(--k-ink)" ${L}="${f(ew * s + 2.4)}" stroke-linejoin="round"/>
      <path d="${pd}" fill="none" stroke="#9aa1ab" ${L}="${f(ew * s)}" stroke-linejoin="round"/>
      <path d="${pd}" fill="none" style="stroke:var(--k-cav)" ${L}="${f(VE.pw * s)}" stroke-linejoin="round"/>`;
    h += `<path d="${P([[FE[0], FE[1] - ew / 2 - 7 * K], [FE[0] + 3.5 * K, FE[1] - ew / 2 - 7 * K], [FE[0] + 3.5 * K, FE[1] + ew / 2 + 7 * K], [FE[0], FE[1] + ew / 2 + 7 * K]])}" fill="url(#k-aco-v)" class="ink" ${L}="1"/>`;
    for (const sd of [-1, 1]) h += parafuso(X(FE[0] + 5 * K), Y(FE[1] + sd * (ew / 2 + 4 * K)), 3 * K * s, 0);
    const lb = [ex + ew / 2, D - 34 * K];
    h += `<g transform="translate(${f(X(lb[0]))} ${f(Y(lb[1]))})"><rect x="0" y="${f(-3.5 * K * s)}" width="${f(5 * K * s)}" height="${f(7 * K * s)}" fill="url(#k-aco-v)" class="ink" ${L}=".8"/>
      <rect x="${f(5 * K * s)}" y="${f(-2.4 * K * s)}" width="${f(12 * K * s)}" height="${f(4.8 * K * s)}" rx="${f(2 * K * s)}" fill="#3f4652" class="ink" ${L}=".8"/></g>`;
    h += `</g>`;

    // ---------- textos de apoio ----------
    const T = (x, y, t, a = 'middle') => `<text class="mut" x="${f(X(x))}" y="${f(Y(y))}" text-anchor="${a}">${t}</text>`;
    h += T(-(r + 11.5 * K), jb - 6 * K, 'água') + T(0, bot + 7.5 * K, 'óleo') + T(tb1 + 2 * K, ty + tr + 8 * K, 'ar →', 'start')
      + T(bx, ty - tr - 9 * K, 'borboleta') + T(ij[0] - 20 * K, ij[1] + 22 * K, 'injetor') + T(lb[0] + 4 * K, lb[1] - 8 * K, 'sonda λ', 'start')
      + T(r + 18 * K, D + 80 * K, '← comando (½ volta)', 'start') + T(ex, bot + 1 * K, '↓ escape');

    // ---------- cotas (atrás das peças móveis) ----------
    const yt = E.yT, yb = E.yB, xc = r + 28 * K;
    h += `<g class="cotas">`;
    for (const [yy, t] of [[yt, 'PMS'], [yb, 'PMI']]) h += `<line x1="${f(X(r + 4 * K))}" y1="${f(Y(yy))}" x2="${f(X(xc + 4 * K))}" y2="${f(Y(yy))}" class="fino" stroke-dasharray="3 2"/><text class="mut" x="${f(X(xc + 5 * K))}" y="${f(Y(yy) + 3)}">${t}</text>`;
    h += cota(X(xc), Y(yt), X(xc), Y(yb), `${E.STROKE.toFixed(0)} mm`, 8);
    const ybore = yBase - 7 * K;
    // texto da cota do diâmetro à esquerda do centro, para a biela não cobri-lo
    h += cota(X(-r), Y(ybore), X(r), Y(ybore), '') + `<text class="cota" x="${f(X(-0.5 * r))}" y="${f(Y(ybore) - 6)}" text-anchor="middle">Ø ${E.BORE.toFixed(0)} mm</text>`;
    h += `</g>`;

    // ---------- peças móveis ----------
    h += `<path id="gas" d=""/>`;
    h += `<circle id="faisca" cx="${f(X(0))}" cy="${f(Y(D + 6.5 * K))}" r="${f(9 * K * s)}" fill="url(#k-chama)" opacity="0"/>`;
    h += `<g id="fluxo">${Array.from({ length: 10 }, (_, i) => `<circle id="fi${i}" r="${f(1.9 * K * s)}" fill="#0284c7" opacity="0"/><circle id="fe${i}" r="${f(1.9 * K * s)}" fill="#6b7280" opacity="0"/>`).join('')}</g>`;
    const pc = r - 0.4 * K, cr = E.CROWN, sk = -18 * K;
    // virabrequim (9): contrapeso em perfil polar (união de mancal, braço e contrapeso)
    const RW = R + 16 * K, cwP = [];
    for (let a = 95; a <= 265; a += 5) cwP.push([(RW - 1.2 * K) * Math.sin(a * RAD) * s, -(RW - 1.2 * K) * Math.cos(a * RAD) * s]);
    const webD = `M${f(-RW * s)} 0 A${f(RW * s)} ${f(RW * s)} 0 1 1 ${f(RW * s)} 0 A${f(RW * s)} ${f(RW * s)} 0 1 1 ${f(-RW * s)} 0 Z`;
    const cwD = 'M' + cwP.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + ` Q0 ${f(4 * K * s)} ${f(cwP[0][0])} ${f(cwP[0][1])} Z`;
    const furos = [-1, 1].map(sd => `<circle cx="${f(sd * 0.62 * RW * s)}" cy="${f(-0.45 * RW * s)}" r="${f(4.5 * K * s)}" style="fill:var(--k-cav)" class="ink" stroke-width=".7"/>`).join('');
    h += `<g class="peca p3" data-part="3"><path id="pistaoFundo" d="${'M' + [[-pc, cr - 1 * K], [pc, cr - 1 * K], [pc, sk], [-pc, sk]].map(([x, y]) => `${f(x * s)} ${f(-y * s)}`).join(' L')} Z" fill="url(#k-alu)" opacity=".55" class="ink" stroke-width=".8"/></g>`;
    h += `<g class="peca p9" data-part="9"><g id="vira"><path d="${webD}" fill="url(#k-aco)" class="ink" stroke-width="1.1"/><path d="${cwD}" fill="url(#k-ferro)" class="ink" stroke-width=".8" opacity=".85"/><path d="${cwD}" fill="url(#k-corte)"/>${furos}
      <circle r="${f((RW - 3 * K) * s)}" class="fino" opacity=".4"/>
      <circle r="${f(14.5 * K * s)}" fill="url(#k-latao)" class="ink" ${L}=".8"/><circle r="${f(12 * K * s)}" fill="url(#k-aco)" class="ink" ${L}=".8"/><circle r="${f(2.5 * K * s)}" fill="#1f2937"/></g></g>`;
    // biela (9)
    const Lr = E.ROD * s, k = K * s;
    const rodD = `M${f(-6 * k)} ${f(7 * k)} L${f(6 * k)} ${f(7 * k)} L${f(9 * k)} ${f(Lr - 15 * k)} L${f(-9 * k)} ${f(Lr - 15 * k)} Z`;
    h += `<g class="peca p9" data-part="9"><g id="biela">
      <circle cy="${f(Lr)}" r="${f(18 * k)}" fill="url(#k-aco)" class="ink" ${L}="1.1"/><path d="${rodD}" fill="url(#k-aco)" class="ink" ${L}="1.1"/>
      <path d="M0 ${f(9 * k)} V${f(Lr - 17 * k)}" style="stroke:var(--k-ink)" ${L}="${f(3.4 * k)}" opacity=".18"/>
      <circle r="${f(8.5 * k)}" fill="url(#k-aco)" class="ink" ${L}="1.1"/><circle r="${f(6.4 * k)}" fill="url(#k-latao)" class="ink" ${L}=".7"/>
      <line x1="${f(-18 * k)}" x2="${f(18 * k)}" y1="${f(Lr + 3 * k)}" y2="${f(Lr + 3 * k)}" class="fino"/>
      ${[-12.5, 12.5].map(x => `<rect x="${f(x * k - 1.8 * k)}" y="${f(Lr - 8 * k)}" width="${f(3.6 * k)}" height="${f(20 * k)}" fill="url(#k-aco-v)" class="ink" ${L}=".6"/>`).join('')}
      <circle cy="${f(Lr)}" r="${f(13.7 * k)}" fill="url(#k-latao)" class="ink" ${L}=".7"/></g>
      <g id="moente"><circle r="${f(12 * k)}" fill="url(#k-aco)" class="ink" ${L}=".9"/><circle r="${f(2 * k)}" fill="#1f2937"/></g></g>`;
    // pistão (3): coroa com rebaixos de válvula, canaletas e anéis, saia; o interior fica aberto para mostrar a biela
    const pl = (x, y) => `${f(x * s)} ${f(-y * s)}`;
    const crown = [[-pc, cr - 1 * K], [-0.7 * r, cr - 1 * K], [-0.62 * r, cr - 2.4 * K], [-0.25 * r, cr - 2.4 * K], [-0.18 * r, cr], [0.18 * r, cr], [0.25 * r, cr - 2.4 * K], [0.62 * r, cr - 2.4 * K], [0.7 * r, cr - 1 * K], [pc, cr - 1 * K]];
    const pistD = 'M' + crown.map(([x, y]) => pl(x, y)).join(' L') + ` L${pl(pc, sk)} L${pl(pc - 3 * K, sk)} L${pl(pc - 3 * K, cr - 8 * K)} L${pl(-pc + 3 * K, cr - 8 * K)} L${pl(-pc + 3 * K, sk)} L${pl(-pc, sk)} Z`;
    let rings = '';
    for (const [yy, hh, col] of [[cr - 4.5 * K, 1.6 * K, '#374151'], [cr - 8 * K, 1.6 * K, '#374151'], [cr - 12.5 * K, 2.6 * K, '#6b7280']]) for (const sd of [-1, 1]) {
      const x0 = sd < 0 ? -pc - 0.3 * K : pc - 2.6 * K;
      rings += `<rect x="${f(x0 * s)}" y="${f(-(yy) * s)}" width="${f(2.9 * K * s)}" height="${f(hh * s)}" fill="${col}"/>`;
    }
    h += `<g class="peca p3" data-part="3"><g id="pistao">${corte(pistD, 'url(#k-alu)', 'url(#k-corte)')}${rings}
      <circle r="${f(9.5 * K * s)}" class="oculto"/>
      <circle r="${f(5.4 * K * s)}" fill="url(#k-aco)" class="ink" ${L}=".8"/><circle r="${f(2.6 * K * s)}" style="fill:var(--k-cav)" class="ink" ${L}=".6"/></g></g>`;
    // comando (1)
    const camD = off => {
      const pts = [];
      for (let a = 0; a < 360; a += 4) { let d = Math.abs(((a - off + 540) % 360) - 180); const b = d < 62 ? Math.cos(d / 62 * Math.PI / 2) ** 2 : 0; const rad = (CAMB + LOBE * b) * s; pts.push([rad * Math.sin(a * RAD), -rad * Math.cos(a * RAD)]); }
      return 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + ' Z';
    };
    const betaI = -100, betaE = 100;             // ângulo do rolete em torno do comando (0 = para cima)
    G.offI = betaI - 45; G.offE = betaE - 315;
    h += `<g class="peca p1" data-part="1"><g id="cam" transform="translate(${f(X(C[0]))} ${f(Y(C[1]))})">
      <path d="${camD(G.offI)}" fill="url(#k-ferro)" class="ink" ${L}=".9" opacity=".75"/><path d="${camD(G.offE)}" fill="url(#k-aco)" class="ink" ${L}="1"/>
      <circle r="${f(5 * K * s)}" fill="url(#k-ferro)" class="ink" ${L}=".8"/><rect x="${f(-1 * K * s)}" y="${f(-5 * K * s)}" width="${f(2 * K * s)}" height="${f(2.4 * K * s)}" fill="#111827"/></g></g>`;
    // válvulas, molas e balancins (4 e 5)
    for (const [id, v] of [[4, VI], [5, VE]]) {
      const ls = (w, t) => `${f(w * s)} ${f(-t * s)}`;
      const vs = [[-v.hv, 0], [v.hv, 0], [0.92 * v.hv, 2.2 * K], [0.42 * v.hv, 4.6 * K], [1.6 * K, 9 * K], [1.6 * K, 64 * K], [-1.6 * K, 64 * K], [-1.6 * K, 9 * K], [-0.42 * v.hv, 4.6 * K], [-0.92 * v.hv, 2.2 * K]];
      const valveD = 'M' + vs.map(([w, t]) => ls(w, t)).join(' L') + ' Z';
      const col = id === 4 ? 'url(#k-aco)' : 'url(#k-ferro)';
      const Sx = X(v.S[0]), Sy = Y(v.S[1]);
      h += `<g class="peca p${id}" data-part="${id}">
        <g transform="translate(${f(Sx)} ${f(Sy)}) rotate(${v.g})"><path id="mf${id}" d="" fill="none" stroke="#4b5563" ${L}="${f(1.3 * K * s)}" stroke-linecap="round"/></g>
        <g id="valv${id}" data-base="translate(${f(Sx)} ${f(Sy)}) rotate(${v.g})"><path d="${valveD}" fill="${col}" class="ink" ${L}="1"/>
          <rect x="${f(-5.8 * K * s)}" y="${f(-59.6 * K * s)}" width="${f(11.6 * K * s)}" height="${f(2.6 * K * s)}" rx="1" fill="url(#k-aco)" class="ink" ${L}=".7"/>
          <path d="M${f(-2.6 * K * s)} ${f(-57 * K * s)} L${f(-1.6 * K * s)} ${f(-62 * K * s)} M${f(2.6 * K * s)} ${f(-57 * K * s)} L${f(1.6 * K * s)} ${f(-62 * K * s)}" class="fino"/></g>
        <g transform="translate(${f(Sx)} ${f(Sy)}) rotate(${v.g})"><path id="mr${id}" d="" fill="none" style="stroke:var(--k-ink)" ${L}="${f(1.9 * K * s + 1.2)}" stroke-linecap="round"/><path id="mr2${id}" d="" fill="none" stroke="#c9ced5" ${L}="${f(1.9 * K * s)}" stroke-linecap="round"/></g>`;
      const pv = PIV(v.side), ro = ROL(v.side), tip = v.tip;
      const arm = `M${f(X(ro[0]))} ${f(Y(ro[1]))} L${f(X(pv[0]))} ${f(Y(pv[1]))} L${f(X(tip[0]))} ${f(Y(tip[1] + 6 * K))}`;
      h += `<g id="bal${id}">
        <path d="${arm}" fill="none" style="stroke:var(--k-ink)" ${L}="${f(6.4 * K * s + 2.2)}" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="${arm}" fill="none" stroke="#a7adb6" ${L}="${f(6.4 * K * s)}" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="${arm}" fill="none" stroke="#eef0f3" ${L}="${f(1.6 * K * s)}" stroke-linejoin="round" stroke-linecap="round" opacity=".7" transform="translate(0 ${f(-1.4 * K * s)})"/>
        <circle cx="${f(X(pv[0]))}" cy="${f(Y(pv[1]))}" r="${f(4.2 * K * s)}" fill="url(#k-aco)" class="ink" ${L}=".9"/><circle cx="${f(X(pv[0]))}" cy="${f(Y(pv[1]))}" r="${f(2 * K * s)}" fill="url(#k-ferro)" class="ink" ${L}=".6"/>
        <circle cx="${f(X(ro[0]))}" cy="${f(Y(ro[1]))}" r="${f(3 * K * s)}" fill="url(#k-latao)" class="ink" ${L}=".8"/>
        <rect x="${f(X(tip[0]) - 1.8 * K * s)}" y="${f(Y(tip[1] + 7.3 * K))}" width="${f(3.6 * K * s)}" height="${f(7 * K * s)}" fill="url(#k-aco)" class="ink" ${L}=".6"/>
        ${parafuso(X(tip[0]), Y(tip[1] + 8 * K), 2.6 * K * s)}</g></g>`;
    }
    // vela (6)
    const pv = (w, y0, y1, fill, extra = '') => `<path d="${P([[-w, y0], [w, y0], [w, y1], [-w, y1]])}" fill="${fill}" class="ink" ${L}=".8" ${extra}/>`;
    let thr = ''; for (let y = D + 9.5 * K; y < D + 20 * K; y += 1.4 * K) thr += `M${f(X(-4 * K))} ${f(Y(y))} L${f(X(4 * K))} ${f(Y(y + 0.7 * K))} `;
    h += `<g class="peca p6" data-part="6">${pv(4 * K, D + 9 * K, D + 20.5 * K, 'url(#k-aco)')}<path d="${thr}" class="fino"/>
      ${pv(6 * K, D + 20.5 * K, D + 26 * K, 'url(#k-aco)')}${pv(3.6 * K, D + 26 * K, D + 42 * K, 'url(#k-ceram)')}
      ${[30, 34, 38].map(y => `<line x1="${f(X(-3.6 * K))}" x2="${f(X(3.6 * K))}" y1="${f(Y(D + y * K))}" y2="${f(Y(D + y * K))}" class="fino" opacity=".5"/>`).join('')}
      ${pv(1.5 * K, D + 42 * K, D + 46 * K, 'url(#k-aco)')}${pv(5 * K, D + 44 * K, D + 58 * K, 'url(#k-borr)')}
      ${pv(0.7 * K, D + 6.8 * K, D + 9 * K, 'url(#k-aco)')}<path d="M${f(X(3.6 * K))} ${f(Y(D + 9 * K))} V${f(Y(D + 6.2 * K))} H${f(X(0.2 * K))}" fill="none" style="stroke:var(--k-ink)" ${L}="${f(0.9 * K * s)}"/></g>`;

    // ---------- rótulos com linha-guia ----------
    const aI = VI.at(48 * K), aE = VE.at(48 * K), ptI = portPts(VI, FI)[9], ptE = along(pipe, 0.55);
    const anc = {
      1: [r + 20 * K, D + 50 * K], 2: [-(r + 1.8 * K), (D + yBase) / 2 + 12 * K], 3: [-0.62 * r, E.PIN_TDC + E.CROWN - 10 * K], 4: aI, 5: aE,
      6: [3.6 * K, D + 34 * K], 7: ptI, 8: ptE, 9: [0, 0]
    };
    const col = { 1: 'd', 6: 'd', 5: 'd', 8: 'd', 9: 'd', 7: 'e', 4: 'e', 2: 'e', 3: 'e' };
    const pos = {};
    for (const lado of ['e', 'd']) {
      const ids = Object.keys(col).filter(i => col[i] === lado).map(Number).sort((a, b) => Y(anc[a][1]) - Y(anc[b][1]));
      let yPrev = -1e9;
      const colX = lado === 'e' ? Math.max(16, X(left) - 22) : Math.min(W - 16, X(right) + 22);
      ids.forEach(i => { let y = Math.max(Y(anc[i][1]), yPrev + 34); y = Math.min(y, H - 18); pos[i] = [colX, y]; yPrev = y; });
    }
    G.anc = anc; G.pos = pos;
    h += `<g id="rotulos">${Object.keys(anc).map(i => rotulo(i, f(X(anc[i][0])), f(Y(anc[i][1])), pos[i][0], f(pos[i][1]), nomes[i])).join('')}</g>`;
    svg.innerHTML = h;
    ajustado = false;
    G.paths = {
      i: [[tb1, ty], [FI[0], FI[1]], ...portPts(VI, FI).reverse(), VI.at(-2 * K), [VI.S[0] * 0.5, D - 14 * K]],
      e: [[VE.S[0] * 0.5, D - 12 * K], VE.at(-2 * K), ...portPts(VE, FE), ...pipe.slice(1)]
    };
  }

  /** Atualiza a cena para o ângulo do ciclo c (0–720°). */
  function pose(c, [li, le], { gas = true, flow = true } = {}) {
    if (!G) return;
    if (!ajustado) queueMicrotask(ajustar);   // depois de posar as peças móveis
    const { s, X, Y, K, R, D, r } = G, f = v => v.toFixed(1);
    const th = (c % 360) * RAD, y = E.pinY(th);
    const px = X(0), py = Y(y), cpx = X(R * Math.sin(th)), cpy = Y(R * Math.cos(th));
    q('#pistao').setAttribute('transform', `translate(${f(px)} ${f(py)})`); q('#pistaoFundo').setAttribute('transform', `translate(${f(px)} ${f(py)})`);
    const ang = Math.atan2(-(cpx - px), cpy - py) / RAD;
    q('#biela').setAttribute('transform', `translate(${f(px)} ${f(py)}) rotate(${f(ang)})`);
    q('#vira').setAttribute('transform', `translate(${f(X(0))} ${f(Y(0))}) rotate(${f(th / RAD)})`);
    q('#moente').setAttribute('transform', `translate(${f(cpx)} ${f(cpy)})`);
    // válvulas, molas e balancins
    for (const [id, v, lift] of [[4, G.VI, li], [5, G.VE, le]]) {
      const dl = lift * 9 * K * s;
      const vg = q('#valv' + id); vg.setAttribute('transform', `${vg.dataset.base} translate(0 ${f(dl)})`);
      const m = mola(0, -57 * K * s + dl, -36.4 * K * s, 6.2 * K * s, 6);
      q('#mf' + id).setAttribute('d', m.fundo); q('#mr' + id).setAttribute('d', m.frente); q('#mr2' + id).setAttribute('d', m.frente);
      // o balancim gira até apontar para a ponta da válvula, que desceu ao longo da haste
      // braço perpendicular à haste: girar asin(curso/braço) desce a ponta exatamente o curso da válvula
      const pv = G.PIV(v.side), phi = v.side * Math.asin(Math.min(1, lift * 9 * K / G.ARM)) / RAD;
      q('#bal' + id).setAttribute('transform', `rotate(${f(phi)} ${f(X(pv[0]))} ${f(Y(pv[1]))})`);
    }
    q('#cam').setAttribute('transform', `translate(${f(X(G.C[0]))} ${f(Y(G.C[1]))}) rotate(${f(c / 2)})`);
    // gás
    const g = q('#gas'), crown = y + E.CROWN;
    if (gas) {
      const [rgb, op] = gasCor(c);
      g.setAttribute('d', G.P([[-r, crown], [r, crown], [r, D + 1 * K], [0.12 * r, D + 9 * K], [-0.12 * r, D + 9 * K], [-r, D + 1 * K]]));
      g.setAttribute('fill', `rgb(${rgb.join(',')})`); g.setAttribute('opacity', op.toFixed(2));
    } else g.setAttribute('opacity', 0);
    // centelha e injetor
    const SP = 345, on = c >= SP && c < SP + 25, fsk = on ? 1 - (c - SP) / 25 : 0;
    const fa = q('#faisca'); fa.setAttribute('opacity', on ? (0.35 + 0.65 * fsk).toFixed(2) : 0); fa.setAttribute('r', f((4 + 9 * fsk) * K * s));
    q('#spray').setAttribute('opacity', li > 0.15 ? (0.25 + 0.45 * li).toFixed(2) : 0);
    // fluxo
    for (let i = 0; i < 10; i++) {
      const a = q('#fi' + i), b = q('#fe' + i), oi = flow && li > 0.12, oe = flow && le > 0.12;
      a.setAttribute('opacity', oi ? 0.9 : 0); b.setAttribute('opacity', oe ? 0.9 : 0);
      if (oi) { const p = along(G.paths.i, ((c / 70) + i / 10) % 1); a.setAttribute('cx', f(X(p[0]))); a.setAttribute('cy', f(Y(p[1]))); }
      if (oe) { const p = along(G.paths.e, ((c / 70) + i / 10) % 1); b.setAttribute('cx', f(X(p[0]))); b.setAttribute('cy', f(Y(p[1]))); }
    }
    // pontas dos rótulos que se movem
    moverRotulo(svg, 3, X(-0.62 * r), Y(crown - 10 * K));
    moverRotulo(svg, 9, (px + cpx) / 2, (py + cpy) / 2);
  }

  /** Destaque: apaga as peças fora do foco da etapa e realça a selecionada. */
  function focus(set, sel) {
    svg.querySelectorAll('.peca').forEach(el => { const id = +el.dataset.part; el.classList.toggle('dim', !set.has(id)); el.classList.toggle('sel', sel === id); });
    svg.querySelectorAll('.rot').forEach(el => { const id = +el.dataset.part; el.classList.toggle('dim', !set.has(id)); el.classList.toggle('sel', sel === id); el.setAttribute('aria-pressed', String(sel === id)); });
  }
  return { build, pose, focus };
}
