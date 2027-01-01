// Desenho da aula 17: uma moto só, em três dimensões, projetada em SVG. A câmera, as peças à vista e o que se mexe mudam a cada passo.
// Metros; x para a frente, y para a esquerda, z para cima; origem onde o pneu da frente toca o chão (o mesmo referencial de direcao-conta.js).
// Medidas com fonte: entre-eixos, raios dos pneus, pivô da balança (dados/fatos.json), cáster e trail (carburada). A forma das vigas segue a
// prancha 27 do catálogo; larguras, alturas, motor, tanque e banco são simplificados e supostos.
import { RAD, GEO, BATENTE, eixoDirecao, esterco, girar } from './direcao-conta.js';

export const VB = [560, 500];
const L = 1.363, RT = 0.3069, EIXO_T = [-L, 0, RT], PIVO = [-L + 0.553 * Math.cos(0.134), 0, RT + 0.553 * Math.sin(0.134)];
const U = eixoDirecao(), N = [Math.cos(GEO.caster), 0, Math.sin(GEO.caster)];          // eixo da direção e a direção "para a frente" dele
const noEixo = (z, f = 0, y = 0) => { const s = z / U[2]; return [GEO.trail + U[0] * s + N[0] * f, y, z + N[2] * f]; };
const f1 = (v) => (+v).toFixed(1);
const mais = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const meio = (ps) => ps.reduce((s, p) => mais(s, p, 1 / ps.length), [0, 0, 0]);
const suave = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

// ---------- Cores: variáveis, com a versão escura ----------
export const CORES = {
  creme: { viga1: '#eeb06b', viga2: '#d98a3d', viga3: '#a8621f', motor1: '#c9cfd7', motor2: '#a3abb6', motor3: '#747d8a', gira1: '#8fc0e8', gira2: '#4d8fc4', gira3: '#2b6697', alu1: '#dde1e6', alu2: '#b4bbc5', alu3: '#858e9a',
    pneu: '#3b4048', aro: '#aab1bb', corpo: '#8d7f6a', pele: '#7d8794', forca: '#c2154b', trail: '#15803d', chao: '#e9dfc8', risco: '#b5a98d', marca: '#4b5563', mancal: '#c08a12' },
  escuro: { viga1: '#f2b673', viga2: '#d48a42', viga3: '#99571a', motor1: '#7f8997', motor2: '#646e7c', motor3: '#48515e', gira1: '#7db6e4', gira2: '#3f82b8', gira3: '#285d8a', alu1: '#a5aebb', alu2: '#7f8997', alu3: '#5b6573',
    pneu: '#68717f', aro: '#98a2b0', corpo: '#8d8371', pele: '#8e9aab', forca: '#ff6f95', trail: '#4ade80', chao: '#22262d', risco: '#4a515d', marca: '#c3cad5', mancal: '#e0b040' },
};
export const cssCores = () => Object.entries(CORES).map(([t, c]) => `${t === 'creme' ? ':root' : 'html[data-tema="escuro"]'}{${Object.entries(c).map(([k, v]) => `--q-${k}:${v}`).join(';')}}`).join('\n');
const cor = (k) => `var(--q-${k})`;

// ---------- Sólidos ----------
/** Prisma convexo: perfil [x, z] com largura de y0 a y1. */
function prisma(part, grupo, perfil, y0, y1, tom, extra = {}) {
  const a = perfil.map(([x, z]) => [x, y0, z]), b = perfil.map(([x, z]) => [x, y1, z]), c = meio([...a, ...b]);
  const faces = [a, b, ...perfil.map((_, i) => { const j = (i + 1) % perfil.length; return [a[i], a[j], b[j], b[i]]; })];
  return { part, grupo, tipo: 'faces', faces, c, tom, ...extra };
}
/** Viga de chapa dobrada: estações { p: [x, y, z], h: altura, e: espessura }. */
function viga(part, grupo, est, tom, extra = {}) {
  const dir = est.map((s, i) => { const a = est[Math.max(0, i - 1)].p, b = est[Math.min(est.length - 1, i + 1)].p, d = [b[0] - a[0], 0, b[2] - a[2]], m = Math.hypot(...d); return [-d[2] / m, 0, d[0] / m]; });
  const q = (i, k, l) => mais(mais(est[i].p, dir[i], k * est[i].h / 2), [0, 1, 0], l * est[i].e / 2), n = est.length, ids = [...est.keys()];
  const lado = (l) => [...ids.map((i) => q(i, 1, l)), ...ids.slice().reverse().map((i) => q(i, -1, l))], faces = [lado(1), lado(-1)], normais = [[0, 1, 0], [0, -1, 0]];
  for (const k of [1, -1]) for (let i = 0; i < n - 1; i++) { faces.push([q(i, k, 1), q(i + 1, k, 1), q(i + 1, k, -1), q(i, k, -1)]); normais.push(meio([dir[i], dir[i + 1]]).map((v) => v * k * 2)); }
  for (const i of [0, n - 1]) { faces.push([q(i, 1, 1), q(i, -1, 1), q(i, -1, -1), q(i, 1, -1)]); normais.push(mais(est[i].p, est[i ? n - 2 : 1].p, -1)); }
  return { part, grupo, tipo: 'faces', faces, normais, c: meio(est.map((s) => s.p)), tom, ...extra };
}
const tubo = (part, grupo, pts, w, tinta, extra = {}) => ({ part, grupo, tipo: 'tubo', pts, w, tinta, ...extra });
const circulo = (c, r, n = 40, a0 = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + i * 2 * Math.PI / n; return [c[0] + r * Math.cos(a), c[1], c[2] + r * Math.sin(a)]; });
function roda(part, grupo, c, R, frente) {
  const s = 0.046, w = frente ? 0.03 : 0.036, out = [tubo(part, grupo, circulo(c, R - s), 2 * s, cor('pneu'), { fecha: true, k: 0.002 }), tubo(part, grupo, circulo(c, 0.205), 0.018, cor('aro'), { fecha: true })];
  out.push({ part, grupo, tipo: 'raios', c, r0: 0.03, r1: 0.2, w: 0.014, tinta: cor('aro'), n: 10 });
  for (const y of [w, -w]) out.push(tubo(part, grupo, circulo([c[0], c[1] + y * 1.6, c[2]], frente ? 0.13 : 0.1), 0.02, cor('alu3'), { fecha: true }));
  out.push(tubo(part, grupo, [mais(c, [0, 0.07, 0]), mais(c, [0, -0.07, 0])], 0.045, cor('alu2')));
  return out;
}
const par = (f) => [f(1), f(-1)];

// ---------- A moto ----------
const ALTO = 0.885, BAIXO = 0.715, FUNDO = noEixo(BAIXO), TOPO = noEixo(ALTO), EIXO_D = [0, 0, GEO.raio], dG = (GEO.raio * Math.sin(GEO.caster) - GEO.trail * Math.cos(GEO.caster)), AV = 0.045;
const CABECA = meio([FUNDO, TOPO]);
const naPerna = (z, y) => { const s = (z - EIXO_D[2]) / U[2]; return [EIXO_D[0] + U[0] * s - N[0] * (dG - AV), y, z - N[2] * (dG - AV)]; };
/** As duas vigas: da caixa de direção, pelos lados do motor, até a chapa do pivô. */
const ESTACOES = (k) => [{ p: [-0.318, k * 0.03, 0.8], h: 0.155, e: 0.03 }, { p: [-0.43, k * 0.095, 0.757], h: 0.135, e: 0.036 }, { p: [-0.58, k * 0.128, 0.69], h: 0.115, e: 0.04 }, { p: [-0.735, k * 0.13, 0.595], h: 0.115, e: 0.04 }, { p: [-0.805, k * 0.122, 0.485], h: 0.105, e: 0.036 }, { p: [PIVO[0], k * 0.118, PIVO[2]], h: 0.1, e: 0.034 }, { p: [-0.825, k * 0.115, 0.27], h: 0.085, e: 0.032 }];
const TR = (k, a, b) => tubo('quadro', 'q', [a, b].map(([x, z]) => [x, k * Math.min(0.125, 0.03 + Math.max(0, -x - 0.3) * 0.6), z]), 0.024, cor('viga2'));
const TIPOS = {
  perimetral: [...par((k) => viga('quadro', 'q', ESTACOES(k), 'viga'))],
  berco: [tubo('quadro', 'q', [[-0.325, 0, 0.84], [-0.55, 0, 0.79], [-0.74, 0, 0.72]], 0.046, cor('viga2')), ...par((k) => tubo('quadro', 'q', [[-0.74, 0, 0.72], [-0.79, k * 0.1, 0.56], [PIVO[0], k * 0.115, PIVO[2]], [-0.8, k * 0.11, 0.23], [-0.74, k * 0.1, 0.19]], 0.032, cor('viga2'))),
    ...par((k) => tubo('quadro', 'q', [[-0.28, k * 0.02, 0.74], [-0.37, k * 0.075, 0.45], [-0.415, k * 0.1, 0.24], [-0.47, k * 0.1, 0.19], [-0.74, k * 0.1, 0.19]], 0.032, cor('viga2')))],
  trelica: [1, -1].flatMap((k) => { const c = [[-0.335, 0.875], [-0.5, 0.79], [-0.66, 0.7], [-0.79, 0.6]], b = [[-0.28, 0.73], [-0.43, 0.63], [-0.6, 0.535], [-0.745, 0.45]];
    return [TR(k, c[0], c[3]), TR(k, b[0], b[3]), TR(k, b[0], c[1]), TR(k, c[1], b[1]), TR(k, b[1], c[2]), TR(k, c[2], b[2]), TR(k, b[2], c[3]),
      viga('quadro', 'q', [{ p: [-0.765, k * 0.12, 0.6], h: 0.1, e: 0.026 }, { p: [-0.8, k * 0.12, 0.47], h: 0.11, e: 0.026 }, { p: [PIVO[0], k * 0.118, 0.33], h: 0.09, e: 0.026 }], 'viga')]; }),
};
/** Linha do meio do caminho, da caixa de direção ao pivô, em cada tipo (um lado). */
const CAMINHO = { perimetral: (k) => ESTACOES(k).slice(0, 6).map((s) => s.p), berco: (k) => [[-0.28, k * 0.02, 0.74], [-0.37, k * 0.075, 0.45], [-0.415, k * 0.1, 0.24], [-0.47, k * 0.1, 0.19], [-0.74, k * 0.1, 0.19], [-0.8, k * 0.11, 0.23], [PIVO[0], k * 0.115, PIVO[2]]],
  trelica: (k) => [[-0.28, k * 0.03, 0.73], [-0.745, k * 0.125, 0.45], [PIVO[0], k * 0.118, PIVO[2]]] };

const caixaDirecao = [tubo('caixa', 'q', [FUNDO, TOPO], 0.062, cor('viga1'))];
const travessa = [tubo('quadro', 'q', [[-0.79, 0.11, 0.56], [-0.79, -0.11, 0.56]], 0.036, cor('viga3')), tubo('pivo', 'q', [mais(PIVO, [0, 0.145, 0]), mais(PIVO, [0, -0.145, 0])], 0.042, cor('mancal'), { k: 0.02 })];
const rabeta = [...par((k) => tubo('rabeta', 'q', [[-0.6, k * 0.11, 0.73], [-0.95, k * 0.1, 0.8], [-1.38, k * 0.06, 0.93]], 0.026, cor('viga2'))), ...par((k) => tubo('rabeta', 'q', [[-0.77, k * 0.115, 0.6], [-1.2, k * 0.08, 0.86]], 0.022, cor('viga2')))];
const motor = [prisma('motor', 'm', [[-0.47, 0.25], [-0.52, 0.2], [-0.74, 0.2], [-0.785, 0.27], [-0.79, 0.4], [-0.72, 0.47], [-0.56, 0.48], [-0.47, 0.39]], -0.15, 0.15, 'motor'), prisma('motor', 'm', [[-0.555, 0.46], [-0.7, 0.46], [-0.63, 0.66], [-0.485, 0.62]], -0.078, 0.078, 'motor'),
  ...[0, 1, 2].map((i) => tubo('motor', 'm', [[-0.7 + i * 0.022, 0.08, 0.5 + i * 0.045], [-0.545 + i * 0.022, 0.08, 0.49 + i * 0.045]], 0.006, cor('motor3'), { k: 0.03, liso: true, face: 1 })), ...par((k) => tubo('motor', 'm', circulo([-0.64, k * 0.152, 0.335], 0.07), 0.01, cor('motor3'), { fecha: true, k: 0.03, liso: true, face: k }))];
const balanca = [...par((k) => viga('balanca', 't', [{ p: [PIVO[0] - 0.005, k * 0.088, PIVO[2]], h: 0.07, e: 0.03 }, { p: [-1.02, k * 0.105, 0.358], h: 0.066, e: 0.03 }, { p: [EIXO_T[0] - 0.03, k * 0.105, RT], h: 0.05, e: 0.028 }], 'alu')), tubo('balanca', 't', [[-0.95, 0.09, 0.365], [-0.95, -0.09, 0.365]], 0.05, cor('alu2'))];
const pernas = par((k) => tubo('garfo', 'g', [naPerna(0.93, k * 0.095), naPerna(0.55, k * 0.095)], 0.05, cor('alu2')));
/** Mesa: placa fina que une a coluna e os dois tubos, perpendicular ao eixo. */
const mesa = (z) => { const o = noEixo(z), t = 0.014, pt = (f, y, s) => mais(mais(mais(o, N, f), [0, y, 0]), U, s), c = [[-0.032, 0.03], [0.02, 0.125], [0.075, 0.125], [0.075, -0.125], [0.02, -0.125], [-0.032, -0.03]], a = c.map(([f, y]) => pt(f, y, t)), b = c.map(([f, y]) => pt(f, y, -t));
  return { part: 'mesas', grupo: 'g', tipo: 'faces', faces: [a, b, ...c.map((_, i) => { const j = (i + 1) % c.length; return [a[i], a[j], b[j], b[i]]; })], c: meio([...a, ...b]), tom: 'alu' }; };
const mesas = [mesa(ALTO + 0.022), mesa(BAIXO - 0.02)];
const coluna = [tubo('coluna', 'g', [noEixo(BAIXO - 0.02), noEixo(ALTO + 0.03)], 0.026, cor('alu1'))];
const mancais = [BAIXO + 0.008, ALTO - 0.008].map((z) => tubo('caixa', 'q', [noEixo(z, -0.022), noEixo(z, 0.022)], 0.022, cor('mancal'), { k: 0.03 }));
const guidao = [tubo('guidao', 'g', [[-0.47, 0.35, 1.0], [-0.42, 0.2, 1.01], [-0.375, 0.07, 0.965], [-0.375, -0.07, 0.965], [-0.42, -0.2, 1.01], [-0.47, -0.35, 1.0]], 0.026, cor('alu3')), ...par((k) => tubo('guidao', 'g', [[-0.47, k * 0.35, 1.0], [-0.446, k * 0.25, 1.003]], 0.038, cor('pneu')))];
const inferiores = par((k) => tubo('garfo', 'b', [naPerna(0.6, k * 0.095), mais(naPerna(0.33, k * 0.095), [0, 0, 0])], 0.034, cor('alu1')));
const pes = par((k) => tubo('garfo', 'b', [naPerna(0.36, k * 0.095), [EIXO_D[0], k * 0.095, EIXO_D[2]]], 0.046, cor('alu3')));
const tanque = [prisma('tanque', 'k', [[-0.36, 0.86], [-0.42, 0.985], [-0.62, 1.0], [-0.78, 0.9], [-0.76, 0.82], [-0.55, 0.79]], -0.12, 0.12, 'corpo')];
const banco = [prisma('banco', 'a', [[-0.79, 0.88], [-0.82, 0.915], [-1.08, 0.9], [-1.1, 0.86], [-0.9, 0.835]], -0.105, 0.105, 'corpo'), prisma('banco', 'a', [[-1.1, 0.9], [-1.11, 0.965], [-1.4, 1.02], [-1.42, 0.98]], -0.085, 0.085, 'corpo')];
const piloto = [...par((k) => tubo('pernas', 'p', [[-0.86, k * 0.07, 0.93], [-0.53, k * 0.165, 0.79], [-0.84, k * 0.17, 0.44], [-0.72, k * 0.17, 0.4]], 0.1, cor('pele'), { k: 0.02 })), tubo('piloto', 'p', [[-0.88, 0, 0.97], [-0.72, 0, 1.3]], 0.25, cor('pele')),
  ...par((k) => tubo('maos', 'p', [[-0.72, k * 0.15, 1.34], [-0.66, k * 0.3, 1.12], [-0.47, k * 0.32, 1.02]], 0.075, cor('pele'), { k: 0.02 })), ...par((k) => tubo('soltas', 'p', [[-0.72, k * 0.15, 1.34], [-0.82, k * 0.27, 1.1], [-0.62, k * 0.17, 0.9]], 0.075, cor('pele'), { k: 0.02 })), tubo('piloto', 'p', [[-0.66, 0, 1.53], [-0.645, 0, 1.56]], 0.21, cor('corpo'))];
const MOLA0 = [-0.965, 0, 0.405], MOLA1 = [-0.845, 0, 0.67];
const amortecedor = [{ part: 'amortecedor', grupo: 'x', tipo: 'mola', tinta: cor('alu1') }];
const corrente = [1, -1].map((s) => tubo('corrente', 't', [[-0.745, 0.13, 0.36 + s * 0.03], [EIXO_T[0], 0.13, RT + s * 0.09]], 0.014, cor('marca'), { liso: true, k: 0.02, solta: true }));
const coroa = [tubo('corrente', 't', circulo([EIXO_T[0], 0.13, RT], 0.09), 0.012, cor('marca'), { fecha: true, liso: true, k: 0.02 }), tubo('corrente', 'm', circulo([-0.745, 0.13, 0.36], 0.03), 0.012, cor('marca'), { fecha: true, liso: true, k: 0.05 })];

export const MODELO = [...roda('roda_t', 't', EIXO_T, RT, false), ...roda('roda_d', 'b', EIXO_D, GEO.raio, true), ...caixaDirecao, ...travessa, ...rabeta, ...motor, ...balanca, ...pernas, ...mesas, ...coluna, ...mancais, ...guidao, ...inferiores, ...pes, ...tanque, ...banco, ...amortecedor, ...corrente, ...coroa, ...piloto,
  ...Object.entries(TIPOS).flatMap(([tipo, ps]) => ps.map((p) => ({ ...p, tipoQ: tipo })))].map((p, i) => ({ ...p, id: `q${i}` }));

// ---------- Movimento ----------
/** Estado do movimento: separa (0 a 1), delta, comp (garfo), bal (balança), mergulho, jogo, torce, torto, phi, giro (rodas), queda. */
export const PARADO = { sep: 0, delta: 0, comp: 0, bal: 0, arf: 0, jogo: 0, torce: 0, torto: 0, phi: 0, giroD: 0, giroT: 0, queda: 0 };
const SEPARA = { m: [0.02, 0, -0.19], g: [0.24, 0, 0], b: [0.24, 0, 0], t: [-0.3, 0, -0.02], k: [0, 0, 0.17], a: [-0.12, 0, 0.17], x: [-0.13, 0, 0.0], q: [0, 0, 0], p: [0, 0, 0.3] };
const emY = (p, o, a) => { const x = p[0] - o[0], z = p[2] - o[2]; return [o[0] + x * Math.cos(a) + z * Math.sin(a), p[1], o[2] - x * Math.sin(a) + z * Math.cos(a)]; };   // a > 0: a frente desce
export function mover(p, g, e) {
  if (g === 'b' && e.comp) p = mais(p, U, e.comp);
  if ((g === 'g' || g === 'b') && e.delta) p = mais(girar(mais(p, [GEO.trail, 0, 0], -1), U, e.delta), [GEO.trail, 0, 0]);
  if ((g === 'g' || g === 'b') && e.jogo) p = emY(p, TOPO, e.jogo);
  if (g === 't' && e.bal) p = emY(p, PIVO, e.bal);
  if (e.sep) p = mais(p, SEPARA[g] ?? SEPARA.q, e.sep);
  if (e.torce || e.torto) {
    const s = g === 't' ? 0 : suave((p[0] - PIVO[0]) / (CABECA[0] - PIVO[0]));
    if (e.torce) { const a = e.torce * s, y = p[1], z = p[2] - PIVO[2]; p = [p[0], y * Math.cos(a) - z * Math.sin(a), PIVO[2] + y * Math.sin(a) + z * Math.cos(a)]; }
    if (e.torto) { const a = e.torto * s, x = p[0] - PIVO[0]; p = [PIVO[0] + x * Math.cos(a) - p[1] * Math.sin(a), x * Math.sin(a) + p[1] * Math.cos(a), p[2]]; }
  }
  if (e.arf) p = emY(p, EIXO_T, e.arf);
  if (e.queda) p = [p[0], p[1], p[2] - e.queda * suave((p[0] + L) / L)];
  if (e.phi) { const a = e.phi; p = [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)]; }
  return p;
}

// ---------- Câmera ----------
/** psi: 0 olha o lado esquerdo da moto (a frente fica à esquerda do desenho); -90° olha por trás. th: altura da câmera. */
export function camera({ psi = 0, th = 0, zoom = 260, c = [-0.68, 0, 0.5], o = [280, 250] }) {
  const d = [Math.sin(psi) * Math.cos(th), Math.cos(psi) * Math.cos(th), Math.sin(th)], r = [-Math.cos(psi), Math.sin(psi), 0];
  const u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]], k = (a, p) => a[0] * (p[0] - c[0]) + a[1] * (p[1] - c[1]) + a[2] * (p[2] - c[2]);
  return { d, zoom, pr: (p) => [o[0] + zoom * k(r, p), o[1] - zoom * k(u, p)], fundo: (p) => k(d, p) };
}
const LUZ = [0.25, 0.35, 0.9];
const caminho = (pts, fecha) => 'M' + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L') + (fecha ? 'Z' : '');
const normal = (f, c) => { const a = mais(f[1], f[0], -1), b = mais(f[2], f[1], -1), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], m = Math.hypot(...n) || 1, s = meio(f), k = (n[0] * (s[0] - c[0]) + n[1] * (s[1] - c[1]) + n[2] * (s[2] - c[2])) < 0 ? -1 / m : 1 / m; return n.map((v) => v * k); };
const pint = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Peça projetada: { id, part, z, ps: [{ d, fill, stroke, w }] }. */
function projeta(p, e, cam, azul) {
  const mv = (q) => mover(q, p.grupo, e), troca = (t) => (azul && (p.grupo === 'g' || p.grupo === 'b') && p.part !== 'roda_d' ? 'gira' : t);
  if (p.tipo === 'faces') {
    const c = mv(p.c), ps = p.faces.map((f, i) => { const g = f.map(mv), n0 = p.normais?.[i], n = n0 ? (() => { const a = mv(mais(p.c, n0, 0.01)), v = mais(a, c, -1), m = Math.hypot(...v) || 1; return v.map((x) => x / m); })() : normal(g, c);
      if (pint(n, cam.d) < 0.012) return { d: '' };
      const l = pint(n, LUZ), t = troca(p.tom); return { d: caminho(g.map(cam.pr), true), fill: t === 'corpo' ? cor('corpo') : cor(t + (l > 0.55 ? 1 : l > 0.05 ? 2 : 3)), stroke: 'var(--k-ink)', w: 1 }; });
    return { z: cam.fundo(c) + (p.k ?? 0), ps };
  }
  if (p.face && cam.d[1] * p.face < 0.1) return { z: -98, ps: [{ d: '' }] };
  let pts = p.pts, tinta = p.tinta;
  if (p.tipo === 'raios') { const giro = p.grupo === 'b' ? e.giroD : e.giroT; let d = ''; for (let i = 0; i < p.n; i++) { const a = giro + (Math.floor(i / 2) * 72 + (i % 2 ? 11 : -11)) * RAD, q = (r, b) => cam.pr(mv([p.c[0] + r * Math.cos(b), p.c[1], p.c[2] + r * Math.sin(b)])); d += caminho([q(p.r0, a), q(p.r1, a)]); } const w = Math.max(2, p.w * cam.zoom); return { z: cam.fundo(mv(p.c)) + 0.001, ps: [{ d, stroke: 'var(--k-ink)', w: w + 1.6 }, { d, stroke: tinta, w }] }; }
  if (p.tipo === 'mola') {
    const a = mover(mover(MOLA0, 't', { ...PARADO, bal: e.bal }), 'x', { ...e, bal: 0 }), b = mover(MOLA1, 'x', { ...e, bal: 0 }), v = mais(b, a, -1), n = 7, m = 84, q = [];
    const lx = [v[2], 0, -v[0]].map((x) => x / Math.hypot(v[0], v[2])); for (let i = 0; i <= m; i++) { const t = i / m, g = t * n * 2 * Math.PI, u = 0.14 + 0.72 * t; q.push(mais(mais(mais(a, v, u), lx, 0.032 * Math.cos(g)), [0, 1, 0], 0.032 * Math.sin(g))); }
    const h = [a, b].map(cam.pr), d = caminho(q.map(cam.pr)), z = cam.zoom; return { z: cam.fundo(meio([a, b])), ps: [{ d: caminho(h), stroke: 'var(--k-ink)', w: 0.026 * z }, { d: caminho(h), stroke: cor('alu3'), w: 0.02 * z }, { d, stroke: 'var(--k-ink)', w: 0.02 * z + 1.2 }, { d, stroke: cor('mancal'), w: 0.014 * z }] };
  }
  if (p.solta) pts = [mover(p.pts[0], 'm', { ...PARADO, bal: 0 }), p.pts[1]];                      // corrente: a ponta da frente fica no pinhão
  const g = pts.map((q, i) => (p.solta && i === 0 ? mover(q, 'm', e) : mv(q))), d = caminho(g.map(cam.pr), p.fecha), w = Math.max(1.4, p.w * cam.zoom), t = troca('');
  const ps = p.liso ? [{ d, stroke: tinta, w }] : [{ d, stroke: 'var(--k-ink)', w: w + 2 }, { d, stroke: t ? cor('gira2') : tinta, w }, { d, stroke: '#fff', w: w * 0.22, op: p.part === 'roda_d' || p.part === 'roda_t' ? 0.12 : 0.34 }];
  return { z: cam.fundo(meio(p.fecha ? g.slice(0, -1) : g)) + (p.k ?? 0), ps };
}

// ---------- Quadro completo ----------
/** Nomes: [chave, texto, ponto 3D, grupo, [x, y] do texto, âncora]. */
const ROT = (t, p, g, x, y, anc = 'middle') => ({ t, p, g, x, y, anc });
const MAO = { perimetral: 'Perimetral (Perimeter Frame)', berco: 'Berço duplo', trelica: 'Treliça' };
export const PECAS_PASSO = {
  tudo: ['roda_t', 'roda_d', 'caixa', 'quadro', 'pivo', 'rabeta', 'motor', 'balanca', 'garfo', 'mesas', 'coluna', 'guidao', 'tanque', 'banco', 'amortecedor', 'corrente'],
};
const lerp = (a, b, t) => a + (b - a) * t;
const onda = (t, sobe, fica, desce, T) => { const x = t % T; return suave(x / sobe) * (1 - suave((x - sobe - fica) / desce)); };

/**
 * Tudo o que se vê num instante. S: { step, t, tipo, sit, sinal, guidao (graus; positivo: esquerda), eq (amostras do empurrão) }.
 * Devolve { cam, e, mostra: { peça: opacidade }, azul, rotulos, linhas, faixas, titulo, rodape }.
 */
export function quadroDe(S) {
  const t = S.t, e = { ...PARADO }, tudo = Object.fromEntries(PECAS_PASSO.tudo.map((k) => [k, 1])), linhas = [], faixas = [], chaoL = (a, b, w = 1.2, c = 'risco') => linhas.push({ pts: [a, b], w, c });
  let cam, mostra = tudo, rot = [], azul = false, titulo = '', rodape = '', tipo = 'perimetral';
  const chao = (x0, x1, y0, y1) => linhas.unshift({ pts: [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], area: true });
  if (S.step === 0) {
    e.sep = onda(t, 2.2, 3.2, 2.2, 9); cam = { psi: 0.38, th: 0.2, zoom: 205, c: [-0.69, 0, 0.47], o: [280, 276] }; chao(0.62, -2.05, -0.35, 0.35);
    titulo = 'O quadro liga tudo'; rodape = 'Laranja: o quadro. As peças saem e voltam ao lugar.';
    rot = [ROT('Quadro', [-0.66, 0.15, 0.66], 'q', 340, 72), ROT('Caixa de direção', CABECA, 'q', 86, 96), ROT('Garfo e roda da frente', [0.0, 0.1, 0.45], 'b', 102, 448), ROT('Motor', [-0.62, 0.15, 0.3], 'm', 246, 448), ROT('Pivô da balança', mais(PIVO, [0, 0.14, 0]), 'q', 336, 418),
      ROT('Balança e roda de trás', [-1.2, 0.12, 0.34], 't', 448, 448), ROT('Amortecedor', mais(MOLA1, [-0.05, 0, -0.1]), 'x', 484, 196), ROT('Tanque', [-0.52, 0.12, 0.95], 'k', 214, 62), ROT('Banco, em duas partes', [-1.2, 0.09, 0.95], 'a', 452, 106)];
  } else if (S.step === 1) {
    tipo = S.tipo in TIPOS ? S.tipo : 'perimetral'; const a = onda(t + 1.2, 2.4, 2.6, 2.4, 10);
    cam = { psi: lerp(0.3, 0, a), th: lerp(0.14, 1.5, a), zoom: 395, c: [-0.58, 0, lerp(0.53, 0.5, a)], o: [284, lerp(262, 258, a)] };
    mostra = { caixa: 1, quadro: 1, pivo: 1, motor: 1, coluna: 1, rabeta: 0.28, roda_d: 0.13, roda_t: 0.13, garfo: 0.13, balanca: 0.2, mesas: 0.13 };
    for (const k of a > 0.5 ? [1, -1] : [1]) faixas.push({ pts: CAMINHO[tipo](k), g: 'q' });
    titulo = MAO[tipo]; rodape = `Visto de ${a > 0.5 ? 'cima' : 'lado'}. Vermelho: da caixa de direção ao pivô.`;
    const cima = a > 0.5; rot = [ROT('Caixa de direção', CABECA, 'q', cima ? 92 : 96, cima ? 176 : 62), ROT('Pivô da balança', mais(PIVO, [0, 0.14, 0]), 'q', cima ? 450 : 452, cima ? 392 : 396), ROT('Motor', cima ? [-0.64, 0, 0.5] : [-0.6, 0.15, 0.3], 'm', cima ? 300 : 206, cima ? 74 : 452)];
    rot.push(tipo === 'perimetral' ? ROT(cima ? 'Uma viga de cada lado do motor' : 'Viga', [-0.58, 0.14, 0.7], 'q', cima ? 250 : 330, cima ? 408 : 54) : tipo === 'berco' ? ROT('Tubos por baixo do motor', [-0.6, 0.1, 0.19], 'q', cima ? 250 : 372, cima ? 408 : 452) : ROT('Tubos finos em triângulos', [-0.58, 0.125, cima ? 0.74 : 0.62], 'q', cima ? 250 : 360, cima ? 408 : 54));
  } else if (S.step === 2) {
    if (S.lado === 'custo') {
      cam = { psi: 0, th: 1.42, zoom: 395, c: [-0.6, 0, 0.5], o: [284, 262] }; mostra = { caixa: 1, quadro: 1, pivo: 1, motor: 1, coluna: 1, pernas: 0.72, banco: 0.25, rabeta: 0.28, roda_d: 0.13, roda_t: 0.13, garfo: 0.13, balanca: 0.2, mesas: 0.13 };
      titulo = 'O outro lado: o que custa'; rodape = 'Visto de cima. A largura do desenho é suposta.';
      rot = [ROT('A viga fica entre o motor e o joelho', [-0.5, 0.12, 0.72], 'q', 250, 424), ROT('Perna de quem pilota', [-0.72, 0.13, 0.86], 'p', 430, 400), ROT('Motor cercado: menos lugar para a mão', [-0.6, 0.02, 0.66], 'm', 280, 84)];
    } else {
      e.torce = 9 * RAD * Math.sin(t * 1.5); cam = { psi: -2.3, th: 0.42, zoom: 262, c: [-0.66, 0, 0.45], o: [288, 268] }; chao(0.75, -1.95, -0.5, 0.5);
    mostra = { caixa: 1, quadro: 1, pivo: 1, motor: 1, roda_t: 1, roda_d: 1, balanca: 1, garfo: 1, mesas: 1, coluna: 1, guidao: 1 };
    const a = mover([0.3, 0, 0], 'b', e), b = mover([-0.3, 0, 0], 'b', e);
    linhas.push({ pts: [[0.7, 0, 0], [-1.9, 0, 0]], w: 2, c: 'marca', tr: '7 6' }, { pts: [[a[0], a[1], 0], [b[0], b[1], 0]], w: 5, c: 'forca' }, { pts: [[-L + 0.3, 0, 0], [-L - 0.3, 0, 0]], w: 5, c: 'forca' });
    titulo = 'Torção: uma roda inclina, a outra não'; rodape = 'Exagerado de propósito: no metal o olho não vê.';
    rot = [ROT('Roda da frente', [0, 0, 0.56], 'b', 470, 92), ROT('Roda de trás', [-L - 0.15, 0, 0.5], 't', 82, 176), ROT('Viga', [-0.52, 0.14, 0.73], 'q', 232, 92), ROT('Apoio do pneu da frente', [0.25, 0, 0], 'b', 446, 372), ROT('Apoio do pneu de trás', [-L - 0.2, 0, 0], '-', 286, 456), ROT('Linha reta', [-0.6, 0, 0], '-', 408, 420)];
    }
  } else if (S.step === 3) {
    cam = { psi: 0.12, th: 0.05, zoom: 258, c: [-0.68, 0, 0.55], o: [280, 262] }; mostra = { ...tudo, tanque: 0.3, banco: 0.3, rabeta: 0.5 }; chao(0.45, -1.85, -0.2, 0.2);
    const c = t % 4.2; Object.assign(faixas, { seta: true }); const aperta = onda(t, 0.7, 2, 0.8, 4.2); e.giroD = e.giroT = 0;
    const perna = [[0, 0.095, GEO.raio], naPerna(0.6, 0.095), naPerna(BAIXO, 0.095), noEixo(BAIXO, 0, 0.03)], vig = ESTACOES(1).slice(0, 4).map((s) => s.p), mot = [-0.66, 0.15, 0.42];
    if (S.sit === 'acelerar') { e.giroT = e.giroD = -t * 3;
      faixas.push({ pts: [[-L - 0.3, 0.1, 0.012], [-L, 0.1, 0.012], [-L, 0.12, RT]], g: '-' }, { pts: [[-L, 0.12, RT], [-1.02, 0.12, 0.358], [PIVO[0], 0.12, PIVO[2]]], g: 't' }, { pts: [...ESTACOES(1).slice(2, 6).map((s) => s.p).reverse(), mot], g: 'q' });
      titulo = 'Acelerar: de trás para a frente'; rodape = 'Chão → roda → balança → pivô → vigas → massa';
      rot = [ROT('O chão empurra para a frente', [-L - 0.16, 0.1, 0.01], '-', 424, 444), ROT('Balança', [-1.1, 0.12, 0.35], 't', 430, 232), ROT('Pivô', mais(PIVO, [0, 0.14, 0]), 'q', 248, 444), ROT('Viga', [-0.58, 0.14, 0.7], 'q', 262, 84), ROT('Motor: parte da massa', [-0.6, 0.15, 0.3], 'm', 116, 444)];
    } else if (S.sit === 'buraco_t') { const w = 0.075 * onda(c, 0.35, 0.05, 0.5, 4.2); e.bal = Math.asin(w / 0.553) || 0; linhas.push({ pts: lomba(-L + 0.0, Math.max(w, 0)), w: 0, area: true, c: 'risco' });
      faixas.push({ pts: [[-L, 0.1, 0.01], [-L, 0.12, RT]], g: 't' }, { pts: [[-L, 0.12, RT], [-1.02, 0.12, 0.358], [PIVO[0], 0.12, PIVO[2]]], g: 't' }, { pts: [MOLA0, MOLA1, [-0.79, 0.11, 0.57]], g: 'x' }, { pts: ESTACOES(1).slice(0, 6).map((s) => s.p).reverse(), g: 'q' });
      titulo = 'Lombada na roda de trás'; rodape = 'Chão → roda → balança → pivô e amortecedor → quadro';
      rot = [ROT('Roda sobe', [-L - 0.2, 0.05, 0.42], 't', 486, 196), ROT('Balança', [-1.12, 0.12, 0.35], 't', 420, 444), ROT('Amortecedor', mais(MOLA1, [-0.04, 0, -0.09]), 'x', 402, 104), ROT('Pivô', mais(PIVO, [0, 0.14, 0]), 'q', 290, 444), ROT('Viga', [-0.58, 0.14, 0.7], 'q', 232, 84)];
    } else if (S.sit === 'buraco_d') { const w = 0.075 * onda(c, 0.35, 0.05, 0.5, 4.2); e.comp = w / Math.cos(GEO.caster); linhas.push({ pts: lomba(-w * Math.tan(GEO.caster), w), w: 0, area: true, c: 'risco' });
      faixas.push({ pts: [[0, 0.095, 0.01], [0, 0.095, GEO.raio]], g: 'b' }, { pts: [[0, 0.095, GEO.raio], naPerna(0.6, 0.095)], g: 'b' }, { pts: perna.slice(1), g: 'g' }, { pts: ESTACOES(1).slice(0, 6).map((s) => s.p), g: 'q' });
      titulo = 'Lombada na roda da frente'; rodape = 'Chão → roda → garfo → caixa de direção → vigas';
      rot = [ROT('Roda sobe', [0.2, 0.05, 0.42], 'b', 62, 196), ROT('Garfo encolhe', naPerna(0.52, 0.12), 'b', 84, 116), ROT('Caixa de direção', CABECA, 'q', 196, 62), ROT('Viga', [-0.58, 0.14, 0.7], 'q', 330, 84)];
    } else { e.comp = 0.06 * aperta; e.arf = Math.asin(e.comp * Math.cos(GEO.caster) / L);
      faixas.push({ pts: [[0.3, 0.095, 0.012], [0, 0.095, 0.012], [0, 0.095, GEO.raio], naPerna(0.6, 0.095)], g: 'b' }, { pts: perna.slice(1), g: 'g' }, { pts: [...vig, mot], g: 'q' });
      titulo = 'Frear: da frente para trás'; rodape = 'Chão → roda → garfo → caixa de direção → vigas → massa';
      rot = [ROT('O chão empurra para trás', [0.16, 0.095, 0.01], 'b', 112, 444), ROT('Garfo afunda', naPerna(0.52, 0.12), 'b', 76, 116), ROT('Caixa de direção', CABECA, 'q', 196, 62), ROT('Viga', [-0.58, 0.14, 0.7], 'q', 330, 84), ROT('Motor: parte da massa', [-0.66, 0.15, 0.3], 'm', 356, 444)];
    }
  } else if (S.step === 4) {
    const d = S.guidao * RAD, E = esterco(d); e.delta = d; e.queda = E.queda; azul = true; const k = suave(Math.abs(d) / 0.25);
    cam = { psi: lerp(0.25, 0.62, k), th: lerp(0.14, 0.5, k), zoom: 336, c: [-0.08, 0, 0.5], o: [lerp(196, 190, k), lerp(264, 266, k)] };
    mostra = { roda_d: 0.5, garfo: 0.9, mesas: 1, coluna: 1, caixa: 0.6, quadro: 0.4, guidao: 1 }; chao(0.4, -0.45, -0.25, 0.3);
    for (let x = -0.4; x <= 0.36; x += 0.05) chaoL([x, -0.25, 0], [x, 0.3, 0], 0.7); for (let y = -0.25; y <= 0.31; y += 0.05) chaoL([0.4, y, 0], [-0.45, y, 0], 0.7);
    const c = E.contato, x = E.eixo; linhas.push({ pts: [[0, -0.0, 0], [GEO.trail, 0, 0]], w: 5, c: 'marca' }, { pts: [c, x], w: 8, c: 'trail' }, { pts: [x, mais(x, U, 1.16)], w: 2.4, c: 'forca', tr: '10 5 2 5', cima: true }, { pts: [c], ponto: 6, c: 'trail', cima: true }, { pts: [x], ponto: 6, c: 'forca', cima: true });
    // O chão de novo, visto de cima e ampliado: a frente da moto continua à esquerda, e a esquerda da moto fica para baixo.
    const K = 1300, px = (p) => [482 - p[0] * K, 388 + p[1] * K], caixa = (x0, y0, x1, y1) => `M${x0} ${y0}H${x1}V${y1}H${x0}Z`, seg = (a, b) => caminho([a, b]), ao = (q) => [c[0] + q * Math.cos(E.noChao), c[1] + q * Math.sin(E.noChao), 0];
    linhas.push({ plano: caixa(312, 306, 552, 466), area: true, borda: true, w: 1.2, cima: true });
    for (let i = 0; i <= 3; i++) if (482 - i * 65 > 312) linhas.push({ plano: seg([482 - i * 65, 306], [482 - i * 65, 466]), w: 0.7, c: 'risco', cima: true }); linhas.push({ plano: seg([547, 306], [547, 466]), w: 0.7, c: 'risco', cima: true });
    for (const y of [323, 388, 453]) linhas.push({ plano: seg([312, y], [552, y]), w: 0.7, c: 'risco', cima: true });
    linhas.push({ plano: seg(px(ao(0.032)), px(ao(-0.032))), w: 44, c: 'pneu', op: 0.35, cima: true }, { plano: seg(px([0, 0, 0]), px([GEO.trail, 0, 0])), w: 4, c: 'marca', op: 0.55, cima: true }, { plano: seg(px(c), px(x)), w: 9, c: 'trail', cima: true },
      { plano: '-', ponto: 6, em: px(c), c: 'trail', cima: true }, { plano: '-', ponto: 6, em: px(x), c: 'forca', cima: true });
    titulo = `Trail: ${f0(E.trail * 1000)} mm`; rodape = Math.abs(S.guidao) < 1 ? 'Roda reta. Cada quadrado do chão tem 5 cm.' : `Guidão ${f0(Math.abs(S.guidao))}° para a ${S.guidao > 0 ? 'esquerda' : 'direita'}. Cinza: o trail da roda reta.`;
    rot = [ROT('Linha do eixo de direção', mais(x, U, 1.0), '-', 430, 62), ROT('Caixa de direção', CABECA, 'q', 452, 236), ROT('O chão, visto de cima', [432, 306], '2d', 432, 298, 'titulo'), ROT('← frente', [352, 458], '2d', 352, 458, 'titulo'), ROT('o pneu toca', px(c), '2d', 498, 448), ROT('a linha chega', px(x), '2d', 372, 338)];
  } else if (S.step === 5) {
    const A = S.eq ?? { phi: 0, delta: 0, x: 0, y: 0, rumo: 0 }; e.phi = A.phi; e.delta = -A.delta; e.giroD = e.giroT = -A.x / 0.3; if (Math.abs(e.delta) > BATENTE) e.delta = Math.sign(e.delta) * BATENTE;
    cam = { psi: -Math.PI / 2, th: 0.3, zoom: 208, c: [-0.68, 0, 0.72], o: [246, 250] }; mostra = { ...tudo, amortecedor: 1, corrente: 0, piloto: 1, pernas: 1, [S.piloto ? 'maos' : 'soltas']: 1, tanque: 1, banco: 1 }; azul = true; chao(3.2, -2.6, -1.15, 1.15);
    const loc = (X, Y) => { const a = X - A.x, b = Y - A.y, c = Math.cos(A.rumo), s = Math.sin(A.rumo); return [a * c + b * s - L, -a * s + b * c, 0]; };           // o ponto do mundo visto da moto (A é o pneu de trás)
    for (let i = 0; i < 6; i++) { const X = Math.ceil((A.x - 1.2) / 1.2) * 1.2 + i * 1.2 - 0.6, a = loc(X, 0), b = loc(X + 0.6, 0); if (a[0] > -2.6 && b[0] < 3.2) linhas.push({ pts: [a, b], w: 4, c: 'risco' }); }
    if (S.rastro?.length > 1) linhas.push({ pts: S.rastro.map(([X, Y]) => loc(X, Y)).filter((p) => p[0] > -2.6), w: 3, c: 'marca' });
    linhas.push({ pts: [[-L, 0, 0], [-L, 0, 1.62]], w: 1.6, c: 'marca', tr: '5 5', cima: true });
    const g = (v) => f0(Math.abs(v / RAD)), lado = (v) => (v > 0 ? 'direita' : 'esquerda'); titulo = S.caiu ? `Caiu para a ${lado(A.phi)}` : Math.abs(A.phi) < 0.6 * RAD ? 'Em pé' : `Inclinada ${g(A.phi)}° para a ${lado(A.phi)}`;
    rodape = S.caiu ? `Passou de 45°: a conta para. Roda virada para a ${lado(A.delta)}.` : Math.abs(A.delta) < 0.3 * RAD ? 'Roda da frente reta' : `Roda da frente virada ${f1v(Math.abs(A.delta / RAD))}° para a ${lado(A.delta)}`;
    // A roda da frente vista de cima, com o giro aumentado: o de verdade tem 1 a 5 graus e quase não se vê por trás.
    const q = clampa(A.delta * 6, 1.1), cx = 486, cy = 392, r = (k) => [cx + Math.sin(q) * k, cy - Math.cos(q) * k], caixa = 'M420 322H552V462H420Z';
    linhas.push({ plano: caixa, area: true, borda: true, w: 1.2, cima: true }, { plano: caminho([[cx, 330], [cx, 454]]), w: 1.6, c: 'marca', tr: '5 5', cima: true }, { plano: caminho([r(34), r(-34)]), w: 24, c: 'pneu', cima: true }, { plano: caminho([r(30), r(-30)]), w: 3, c: 'gira1', cima: true });
    rot = [ROT('Linha em pé', [-L, 0, 1.55], '-', 420, 74), ROT('Roda da frente, de cima', [486, 322], '2d', 454, 292, 'titulo'), ROT('giro aumentado 6 vezes', [486, 322], '2d', 454, 310, 'titulo'), ROT('Rastro do pneu', (() => { const r = (S.rastro ?? []).filter(([X, Y]) => Math.hypot(X - A.x, Y - A.y) > 0.28).pop(); return r ? loc(...r) : [-L, 0, 0]; })(), '-', 92, 446)];
  } else {
    const s = S.sinal; chao(s === 'torto' || s === 'certo' ? 1.35 : 0.55, -1.95, -0.5, 0.5);
    if (s === 'folga') { e.arf = -0.05; e.jogo = 1.9 * RAD * Math.sign(Math.sin(t * 4.2)) * suave(Math.abs(Math.sin(t * 4.2)) * 3); cam = { psi: 0.1, th: 0.07, zoom: 400, c: [-0.2, 0, 0.5], o: [280, 262] }; mostra = { ...tudo, caixa: 0.55, tanque: 0.15, rabeta: 0.3, banco: 0.2 }; azul = true;
      titulo = 'Folga: o garfo bate para a frente e para trás'; rodape = 'Exagerado. O laranja fica parado; o azul vai e volta.'; rot = [ROT('Rolamento de baixo', noEixo(BAIXO), 'q', 92, 176), ROT('A coluna balança aqui dentro', CABECA, 'q', 420, 84), ROT('Empurre e puxe aqui', [0, 0.1, 0.38], 'b', 96, 452), ROT('Roda no ar', [-0.1, 0, 0.06], 'b', 330, 452)];
    } else if (s === 'presa') { const a = onda(t, 1, 0.9, 1, 3.6); e.delta = 6 * RAD * a; cam = { psi: 0.55, th: 0.5, zoom: 330, c: [-0.3, 0, 0.5], o: [280, 268] }; mostra = { ...tudo, tanque: 0.25, banco: 0.3 }; azul = true;
      titulo = 'Presa: para antes do batente'; rodape = 'Com a roda no ar, um toque deveria levar até o fim.'; rot = [ROT('Guidão para aqui', [-0.47, 0.35, 1.0], 'g', 420, 62), ROT('Rolamentos apertados', noEixo(ALTO - 0.008), 'q', 110, 84), ROT('Roda no ar', [0.1, 0, 0.05], 'b', 92, 444)];
      e.arf = -0.05;
    } else { const r = s === 'torto' ? suave(Math.min(1, (t % 8) / 2)) : 0; e.torto = -6 * RAD * r; cam = { psi: -Math.PI / 2, th: 0.95, zoom: 176, c: [-0.5, 0, 0.3], o: [280, 262] }; mostra = { ...tudo, tanque: 0.2, banco: 0.2, corrente: 0 };
      const o = mover([0, 0, 0], 'b', e), d = [Math.cos(e.torto), Math.sin(e.torto), 0];
      linhas.push({ pts: [[1.3, 0, 0], [-1.95, 0, 0]], w: 5, c: 'marca' }, { pts: [mais([o[0], o[1], 0], d, 1.25), mais([o[0], o[1], 0], d, -0.3)], w: 5, c: 'forca' });
      titulo = s === 'torto' ? 'Torto: as rodas não seguem a mesma linha' : 'Tudo certo: as duas rodas na mesma linha'; rodape = s === 'torto' ? 'Exagerado. Visto de cima e de trás.' : 'Visto de cima e de trás';
      rot = s === 'torto' ? [ROT('Linha da roda da frente', mais([o[0], o[1], 0], d, 0.95), '-', 438, 92), ROT('Linha da roda de trás', [0.95, 0, 0], '-', 118, 92), ROT('Quadro', [-0.58, 0.13, 0.72], 'q', 92, 232)] : [ROT('As duas linhas juntas', [0.95, 0, 0], '-', 420, 92), ROT('Quadro', [-0.58, 0.13, 0.72], 'q', 92, 232)]; }
  }
  return { cam, e, mostra, azul, rot, linhas, faixas, titulo, rodape, tipo };
}
const clampa = (v, m) => Math.max(-m, Math.min(m, v)), f0 = (v) => String(Math.round(v)), f1v = (v) => v.toFixed(1).replace('.', ',');
function lomba(x, h) { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16 - 0.5; pts.push([x + u * 0.5, 0.12, Math.max(0, h) * Math.cos(Math.PI * u) ** 2]); } return pts; }

/** O desenho pronto: peças em ordem de profundidade e textos, só números e cadeias (serve à página e ao conversor fora dela). */
export function compor(S) {
  const Q = quadroDe(S), cam = camera(Q.cam), pecas = [];
  for (const p of MODELO) { const op = p.tipoQ && p.tipoQ !== Q.tipo ? 0 : Q.mostra[p.part] ?? 0; if (!op) { pecas.push({ id: p.id, op: 0, z: -99, ps: [] }); continue; } pecas.push({ id: p.id, op, ...projeta(p, Q.e, cam, Q.azul) }); }
  pecas.sort((a, b) => a.z - b.z);
  const lin = Q.linhas.map((l) => ({ d: l.plano ?? (l.ponto ? '' : caminho(l.pts.map(cam.pr), l.area)), em: l.ponto && !l.plano ? cam.pr(l.pts[0]) : l.em, ...l })), fx = Q.faixas.map((f) => { const p = f.pts.map((v) => cam.pr(mover(v, f.g, Q.e))); return { d: caminho(p), setas: Q.faixas.seta ? divisas(p, S.t * 26) : '' }; });
  const rot = Q.rot.map((r) => ({ ...r, a: r.g === '2d' ? r.p : cam.pr(r.g === '-' ? r.p : mover(r.p, r.g, Q.e)) }));
  return { pecas, lin, fx, rot, titulo: Q.titulo, rodape: Q.rodape, desloca: -S.t * 26 };
}

/** Divisas ">" ao longo de uma linha, a cada 24 unidades: dizem o sentido sem sair de dentro da peça. */
function divisas(p, anda) {
  let d = '', s = anda % 24, soma = 0;
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.01) continue; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (; s <= soma + l; s += 24) { const q = s - soma, c = [a[0] + u[0] * q, a[1] + u[1] * q]; d += caminho([[c[0] - u[0] * 4 - u[1] * 5, c[1] - u[1] * 4 + u[0] * 5], [c[0] + u[0] * 3, c[1] + u[1] * 3], [c[0] - u[0] * 4 + u[1] * 5, c[1] - u[1] * 4 - u[0] * 5]]); }
    soma += l;
  }
  return d;
}
const nFaces = (p) => (p.tipo === 'faces' ? p.faces.length : p.tipo === 'mola' ? 4 : p.tipo === 'raios' ? 2 : p.liso ? 1 : 3);
const MAXL = 40, MAXF = 6, MAXR = 10;
/** SVG de partida: um grupo por peça, sempre os mesmos elementos, para o toque e o teclado funcionarem com o desenho em movimento. */
export function cena() {
  const ja = new Set(), g = (p) => { const primeiro = !ja.has(p.part); ja.add(p.part); return `<g id="${p.id}" data-part="${p.part}"${primeiro ? '' : ' tabindex="-1"'}>${Array.from({ length: nFaces(p) }, (_, i) => `<path id="${p.id}-${i}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}</g>`; };
  const linha = (k) => Array.from({ length: MAXL }, (_, i) => `<path id="${k}${i}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return `<g id="chao17">${linha('lc')}</g><g id="pecas17">${MODELO.map(g).join('')}</g><g id="forca17" style="pointer-events:none">${Array.from({ length: MAXF }, (_, i) => `<path id="fa${i}" fill="none" stroke-linecap="round" stroke-linejoin="round" style="stroke:${cor('forca')};opacity:.3" stroke-width="13"/><path id="fb${i}" fill="none" stroke-linecap="round" stroke-linejoin="round" style="stroke:${cor('forca')}" stroke-width="6" stroke-dasharray="1 15"/>`).join('')}</g>
    <g id="cima17" style="pointer-events:none">${linha('ld')}${Array.from({ length: 6 }, (_, i) => `<circle id="pt${i}" r="0" style="stroke:var(--k-paper)" stroke-width="2"/>`).join('')}</g>
    <g id="nomes17" style="pointer-events:none">${Array.from({ length: MAXR }, (_, i) => `<path id="ng${i}" fill="none" style="stroke:var(--k-ink)" stroke-width="1.1"/><circle id="np${i}" r="0" style="fill:var(--k-ink)"/><text id="nt${i}" text-anchor="middle" style="font-size:15px;paint-order:stroke;stroke:var(--k-paper);stroke-width:5px;stroke-linejoin:round"></text>`).join('')}
    <text id="tit17" x="280" y="20" text-anchor="middle" style="font-size:17px;font-weight:700;paint-order:stroke;stroke:var(--k-paper);stroke-width:5px"></text><text id="rod17" x="280" y="482" text-anchor="middle" style="font-size:15px;font-weight:500;paint-order:stroke;stroke:var(--k-paper);stroke-width:5px"></text></g>`;
}
/** Muda os elementos da cena: `muda(id, atributos)` e `ordem(ids)`. Atributo 'texto' é o conteúdo; 'cor' e 'tinta' vão no estilo. */
export function aplicar(C, muda, ordem) {
  ordem(C.pecas.map((p) => p.id));
  for (const p of C.pecas) { muda(p.id, { vis: p.op > 0, op: p.op }); p.ps.forEach((f, i) => muda(`${p.id}-${i}`, { d: f.d, cor: f.fill ?? 'none', tinta: f.stroke ?? 'none', 'stroke-width': f1(f.w ?? 0), opacity: f.op ?? 1 })); }
  let a = 0, b = 0, q = 0; const poe = (k, i, l) => muda(k + i, l ? { d: l.d, cor: l.area ? cor(l.c ?? 'chao') : 'none', tinta: l.borda ? 'var(--k-ink)' : l.area ? 'none' : cor(l.c), opacity: l.op ?? 1, 'stroke-width': l.w ?? 0, 'stroke-dasharray': l.tr ?? 'none' } : { d: '' });
  for (const l of C.lin) { if (l.ponto) muda(`pt${q++}`, { r: l.ponto, cx: f1(l.em[0]), cy: f1(l.em[1]), cor: cor(l.c) }); else if (l.cima) poe('ld', b++, l); else poe('lc', a++, l); }
  for (; a < MAXL; a++) poe('lc', a); for (; b < MAXL; b++) poe('ld', b); for (; q < 6; q++) muda(`pt${q}`, { r: 0 });
  for (let i = 0; i < MAXF; i++) { const { d = '', setas = '' } = C.fx[i] ?? {}; muda(`fa${i}`, { d }); muda(`fb${i}`, setas ? { d: setas, 'stroke-dasharray': 'none', 'stroke-width': 3.2 } : { d, 'stroke-dasharray': '1 15', 'stroke-width': 6, 'stroke-dashoffset': f1(C.desloca % 16) }); }
  for (let i = 0; i < MAXR; i++) { const r = C.rot[i]; if (!r) { muda(`ng${i}`, { d: '' }); muda(`np${i}`, { r: 0 }); muda(`nt${i}`, { texto: '' }); continue; }
    const dy = r.a[1] - r.y, lado = Math.abs(dy + 5) < 16, x0 = lado ? r.x + Math.sign(r.a[0] - r.x) * (r.t.length * 4.3 + 4) : r.x; const guia = r.anc !== 'titulo'; muda(`ng${i}`, { d: guia ? caminho([[x0, r.y + (lado ? -5 : dy > 0 ? 5 : -14)], r.a]) : '' }); muda(`np${i}`, { r: guia ? 2.6 : 0, cx: f1(r.a[0]), cy: f1(r.a[1]) }); muda(`nt${i}`, { x: r.x, y: r.y, texto: r.t }); }
  muda('tit17', { texto: C.titulo }); muda('rod17', { texto: C.rodape });
}
/** Os três tipos parados, de lado e de cima, para comparar de uma vez. */
export function grade() {
  let h = '';
  ['perimetral', 'berco', 'trelica'].forEach((tipo, l) => ['lado', 'cima'].forEach((v, c) => {
    const cam = camera({ psi: v === 'lado' ? 0.12 : 0, th: v === 'lado' ? 0.06 : 1.5, zoom: 196, c: [-0.57, 0, 0.52], o: [c ? 462 : 106, 108 + l * 148] }), ps = MODELO.filter((p) => (p.tipoQ ? p.tipoQ === tipo : ['motor', 'caixa', 'pivo'].includes(p.part))).map((p) => projeta(p, PARADO, cam, false)).sort((a, b) => a.z - b.z);
    h += ps.map((p) => p.ps.map((f) => `<path d="${f.d}" style="fill:${f.fill ?? 'none'};stroke:${f.stroke ?? 'none'}" stroke-width="${f1(f.w ?? 0)}" opacity="${f.op ?? 1}" stroke-linejoin="round" stroke-linecap="round"/>`).join('')).join('');
    for (const k of v === 'lado' ? [1] : [1, -1]) h += `<path d="${caminho(CAMINHO[tipo](k).map(cam.pr))}" fill="none" style="stroke:${cor('forca')}" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round"/>`;
  }));
  const T = (x, y, t, s = 15, w = 600) => `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${s}px;font-weight:${w};paint-order:stroke;stroke:var(--k-paper);stroke-width:5px">${t}</text>`;
  return h + T(106, 20, 'De lado', 16, 700) + T(462, 20, 'De cima', 16, 700) + [['Perimetral', 'vigas pelos lados'], ['Berço duplo', 'tubos por baixo'], ['Treliça', 'tubos em triângulos']].map(([a, b], i) => T(282, 104 + i * 148, a, 16, 700) + T(282, 124 + i * 148, b, 15, 500)).join('') + T(280, 482, 'Vermelho: da caixa de direção ao pivô', 15, 500);
}
