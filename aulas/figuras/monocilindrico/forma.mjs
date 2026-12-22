// Geometria do motor em corte, compartilhada entre o build (Node) e a página (o build cola este arquivo no <script>).
// Mundo em mm: x para o lado do escape, y para fora do corte (o plano do corte é y = 0), z para cima.
// O eixo do virabrequim é o eixo y em x = z = 0.
import { iso, pathOf, cameraOf } from "../kit/iso-kit.mjs";
import { M, RM, pinoZ, moente, levante } from "./modelo.mjs";

export const D2R = Math.PI / 180;
export const v3 = {
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  unit: (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
};
export function vistaDe(P) {
  const { sinA, cosA, sinE, cosE } = cameraOf(P);
  return [cosA * cosE, sinA * cosE, sinE];
}
export function luzDe(P) {
  const { sinA, cosA } = cameraOf(P);
  return v3.unit([-sinA, cosA, 1.2]);
}
const FAIXAS = [0, 0.2, 0.42, 0.62];
export const tomDe = (n, P) => {
  const s = v3.dot(v3.unit(n), luzDe(P));
  let t = 0;
  while (t < 4 && s >= FAIXAS[t]) t++;
  return t;
};

// ---------- Medidas (mm) ----------
export const GEO = {
  banco: -104, // topo da bancada
  yCarter: -56, // fundo do cárter
  yParede: -48, // fundo do bloco e do cabeçote
  carter: { x: 98, z0: -84, z1: 60, cav: 66, garganta: 38 },
  bloco: { x: 60, z0: 60, z1: 147, furo: 36 },
  junta: 148,
  cab: { x: 72, z1: 196, yMeio: -14 },
  tampa: { x: 70, z1: 262, parede: 6 },
  came: [0, 214],
  eixoBal: 22, // |x| do eixo dos balancins
  zBal: 244,
  teto: 22, // inclinação do teto da câmara e das válvulas (°)
  valvX: 19, // |x| do centro da cabeça da válvula
  cabecaV: { adm: 13, esc: 11.5 }, // raio da cabeça da válvula (suposição; o manual dá 23,5 mm de sede)
  hastePonta: 88, // comprimento da válvula
  molaBase: 44.5, // s da base da mola (topo do cabeçote)
  molaTopo: 80, // s da base do prato com a válvula fechada
  pistao: { saia: 16, coroa: 26, r: 35.85 },
  braco: { y0: 8, y1: 22, boss: 24, pino: 19, contrapeso: 50 },
  biela: { y: 7, grande: 21, pequena: 11.5 },
  vela: { ponta: [0, -2, 161], dir: [0, -Math.sin(60 * D2R), Math.cos(60 * D2R)] },
};
export const zTeto = (x) => GEO.junta + (GEO.bloco.furo - Math.abs(x)) * Math.tan(GEO.teto * D2R);
export const ladoDe = (qual) => (qual === "adm" ? -1 : 1);
/** Referencial da válvula: origem no centro da cabeça, eixo subindo pela haste. */
export function eixoValvula(qual) {
  const sx = ladoDe(qual);
  const o = [sx * GEO.valvX, 0, zTeto(GEO.valvX)];
  const a = [sx * Math.sin(GEO.teto * D2R), 0, Math.cos(GEO.teto * D2R)];
  const u = [Math.cos(GEO.teto * D2R), 0, -sx * Math.sin(GEO.teto * D2R)];
  return { o, a, u: v3.unit(u), v: [0, 1, 0] };
}
export const noEixo = (F, s, x = 0, y = 0) => [
  F.o[0] + F.a[0] * s + F.u[0] * x + F.v[0] * y,
  F.o[1] + F.a[1] * s + F.u[1] * x + F.v[1] * y,
  F.o[2] + F.a[2] * s + F.u[2] * x + F.v[2] * y,
];
/** Referencial de prisma ao longo de y: polígonos em (x, z). */
export const EIXO_Y = { o: [0, 0, 0], a: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1] };

// ---------- Prisma de qualquer polígono (côncavo também) ao longo de F.a ----------
const area2 = (poly) => poly.reduce((acc, [x, y], i) => {
  const [x2, y2] = poly[(i + 1) % poly.length];
  return acc + x * y2 - x2 * y;
}, 0);
const antiHorario = (poly) => (area2(poly) < 0 ? [...poly].reverse() : poly);
const telaHoraria = (pts) => (area2(pts) < 0 ? [...pts].reverse() : pts);
function trechos(flags, want) {
  const n = flags.length;
  const out = [];
  const start = flags.findIndex((f, i) => f !== flags[(i + n - 1) % n]);
  if (start < 0) return flags[0] === want ? [Array.from({ length: n + 1 }, (_, i) => i % n)] : [];
  let run = null;
  for (let step = 0; step < n; step++) {
    const i = (start + step) % n;
    if (flags[i] === want) {
      if (!run) run = [i];
      run.push((i + 1) % n);
    } else if (run) {
      out.push(run);
      run = null;
    }
  }
  if (run) out.push(run);
  return out;
}
/** Caminhos de um sólido (mesmo formato do kit), com a tampa próxima pintada por último em `top` (ou num tom de sombra). */
export function prisma(F, poly, s0, s1, P, { capa = "topo" } = {}) {
  const V = vistaDe(P);
  const anel = antiHorario(poly);
  const n = anel.length;
  const W = (s, [x, y]) => noEixo(F, s, x, y);
  const perto = v3.dot(F.a, V) > 0;
  const [sn, sf] = perto ? [s1, s0] : [s0, s1];
  const near = anel.map((p) => iso(W(sn, p), P));
  const far = anel.map((p) => iso(W(sf, p), P));
  const normais = anel.map(([x0, y0], i) => {
    const [x1, y1] = anel[(i + 1) % n];
    return v3.unit(v3.add(v3.mul(F.u, y1 - y0), v3.mul(F.v, -(x1 - x0))));
  });
  const ve = normais.map((m) => v3.dot(m, V) > 1e-9);
  const contorno = [];
  const atras = []; // arestas do fundo: pintadas antes da tampa, que pode escondê-las
  const vinco = [];
  for (const run of trechos(ve, false)) contorno.push(pathOf(run.map((i) => near[i])));
  for (const run of trechos(ve, true)) {
    vinco.push(pathOf(run.map((i) => near[i])));
    atras.push(pathOf(run.map((i) => far[i])));
  }
  for (let i = 0; i < n; i++) if (ve[(i + n - 1) % n] !== ve[i]) atras.push(pathOf([near[i], far[i]]));
  const partes = [pathOf(telaHoraria(near), true), pathOf(telaHoraria(far), true)];
  const baldes = [[], [], [], [], []];
  for (let i = 0; i < n; i++) {
    if (!ve[i]) continue;
    const quad = telaHoraria([near[i], near[(i + 1) % n], far[(i + 1) % n], far[i]]);
    partes.push(pathOf(quad, true));
    baldes[Math.min(3, tomDe(normais[i], P))].push(pathOf(quad, true));
  }
  const tampa = pathOf(telaHoraria(near), true);
  const topo = capa === "topo" ? tampa : "";
  if (capa !== "topo") baldes[capa].push(tampa);
  return { fill: partes.join(""), outline: contorno.join(""), atras: atras.join(""), crease: vinco.join(""), top: topo, shades: baldes.slice(0, 4).map((b) => b.join("")) };
}

/** Hull convexo de pontos 2D. */
export function casca(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [];
  for (const q of p) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-9) lo.pop();
    lo.push(q);
  }
  const up = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 1e-9) up.pop();
    up.push(q);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
/** Pontos de um círculo (fechado, sem repetir o primeiro) ou de um arco de a0 a a1 (com as duas pontas). */
export const circulo2 = (cx, cy, r, n = 28, a0 = 0, a1 = Math.PI * 2) => {
  const passos = Math.abs(a1 - a0) >= Math.PI * 2 - 1e-9 ? n : n - 1;
  return Array.from({ length: n }, (_, i) => [cx + r * Math.cos(a0 + ((a1 - a0) * i) / passos), cy + r * Math.sin(a0 + ((a1 - a0) * i) / passos)]);
};
const gira = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
/** Linha (ou anel fechado) num plano y = const, a partir de pontos (x, z). */
export const naFace = (pts, y, P, fechado = false) => pathOf(pts.map(([x, z]) => iso([x, y, z], P)), fechado);

// ---------- Virabrequim ----------
const ANG = (c) => -c * D2R; // o moente gira no sentido horário visto de +y
export function bracoPoly(c) {
  const B = GEO.braco;
  const local = [
    ...circulo2(0, 0, B.boss, 36),
    ...circulo2(0, RM, B.pino, 32),
    ...circulo2(0, 0, B.contrapeso, 40, (205 * Math.PI) / 180, (335 * Math.PI) / 180),
  ];
  return casca(local.map((p) => gira(p, ANG(c))));
}
export const furosBraco = (c) => [[-19, -35], [19, -35]].map((p) => gira(p, ANG(c)));

// ---------- Biela ----------
export function bielaPoly(c) {
  const [bx, bz] = moente(c);
  const sz = pinoZ(c);
  const L = Math.hypot(0 - bx, sz - bz);
  const vv = [(0 - bx) / L, (sz - bz) / L];
  const uu = [vv[1], -vv[0]];
  const { grande: R1, pequena: R2 } = GEO.biela;
  const w1 = 8.5, w2 = 6;
  const pts = [];
  const a1 = Math.atan2(Math.sqrt(R1 * R1 - w1 * w1), w1);
  for (let i = 0; i <= 30; i++) {
    const a = a1 - ((Math.PI + 2 * a1) * i) / 30;
    pts.push([R1 * Math.cos(a), R1 * Math.sin(a)]);
  }
  // pts vai do lado +u (junto da haste) dando a volta por baixo até o lado -u
  const b2 = Math.atan2(-Math.sqrt(R2 * R2 - w2 * w2), -w2);
  const b2b = Math.atan2(-Math.sqrt(R2 * R2 - w2 * w2), w2);
  for (let i = 0; i <= 20; i++) {
    const a = b2 - ((b2 - (b2b - Math.PI * 2)) * i) / 20;
    pts.push([R2 * Math.cos(a), L + R2 * Math.sin(a)]);
  }
  const mundo = ([u, v]) => [bx + u * uu[0] + v * vv[0], bz + u * uu[1] + v * vv[1]];
  return { poly: pts.map(mundo), mundo, L };
}

// ---------- Comando e balancins ----------
const rot2 = ([x, y], [cx, cy], a) => {
  const dx = x - cx, dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};
const RPAD = 4.5;
function montaBalancim(qual) {
  const sx = ladoDe(qual);
  const F = eixoValvula(qual);
  const ponta = noEixo(F, GEO.hastePonta);
  const T0 = [ponta[0] + F.a[0] * RPAD, ponta[2] + F.a[2] * RPAD];
  const Pv = [sx * GEO.eixoBal, GEO.zBal];
  const alfa = (90 - sx * 30) * D2R;
  let Rb = 11.8;
  let razao = 1.2;
  for (let k = 0; k < 8; k++) {
    const Q0 = [GEO.came[0] + (Rb + RPAD) * Math.cos(alfa), GEO.came[1] + (Rb + RPAD) * Math.sin(alfa)];
    razao = Math.hypot(T0[0] - Pv[0], T0[1] - Pv[1]) / Math.hypot(Q0[0] - Pv[0], Q0[1] - Pv[1]);
    Rb = (M.camAltura[qual] - M.levante / razao) / 2;
  }
  const Q0 = [GEO.came[0] + (Rb + RPAD) * Math.cos(alfa), GEO.came[1] + (Rb + RPAD) * Math.sin(alfa)];
  const a2 = [F.a[0], F.a[2]];
  const desce = (phi) => {
    const T = rot2(T0, Pv, phi);
    return (T[0] - T0[0]) * a2[0] + (T[1] - T0[1]) * a2[1];
  };
  const phiDe = (L) => {
    if (L <= 0) return 0;
    let lo = 0, hi = sx < 0 ? 0.7 : -0.7;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (-desce(mid) < L) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  };
  // Perfil do ressalto em coordenadas do corpo do comando (que gira a metade do virabrequim).
  const perfil = [];
  for (let c = 0; c < 720; c += 1.5) {
    const phi = phiDe(levante(c, qual));
    const Q = rot2(Q0, Pv, phi);
    const dx = Q[0] - GEO.came[0], dz = Q[1] - GEO.came[1];
    const rho = Math.hypot(dx, dz) - RPAD;
    const beta = Math.atan2(dz, dx) + (c / 2) * D2R;
    perfil.push([rho * Math.cos(beta), rho * Math.sin(beta)]);
  }
  return { qual, sx, F, T0, Pv, Q0, Rb, razao, phiDe, perfil: casca(perfil), camLevante: M.levante / razao };
}
export const BAL = { adm: montaBalancim("adm"), esc: montaBalancim("esc") };
export function cameloPoly(c, qual) {
  const a = -(c / 2) * D2R;
  return BAL[qual].perfil.map((p) => {
    const q = gira(p, a);
    return [GEO.came[0] + q[0], GEO.came[1] + q[1]];
  });
}
export function balancimDe(c, qual) {
  const B = BAL[qual];
  const phi = B.phiDe(levante(c, qual));
  const Q = rot2(B.Q0, B.Pv, phi);
  const T = rot2(B.T0, B.Pv, phi);
  const pts = [...circulo2(B.Pv[0], B.Pv[1], 8.5, 28), ...circulo2(Q[0], Q[1], RPAD + 1.2, 20), ...circulo2(T[0], T[1], RPAD + 0.6, 20)];
  // parafuso de regulagem: um ressalto sobre a ponta
  const up = [B.F.a[0], B.F.a[2]];
  const topo = [T[0] + up[0] * 9, T[1] + up[1] * 9];
  pts.push(...circulo2(topo[0], topo[1], 3.6, 14));
  return { poly: casca(pts), Q, T, phi, topo };
}

// ---------- Mola helicoidal ao longo de qualquer eixo ----------
export function helice(F, s0, s1, raio, voltas, P, porVolta = 22) {
  const V = vistaDe(P);
  const n = Math.round(voltas * porVolta);
  let tras = "", frente = "";
  let corrente = [], lado = null;
  const flush = () => {
    if (corrente.length > 1) {
      const d = pathOf(corrente);
      if (lado) frente += d; else tras += d;
    }
  };
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * voltas * Math.PI * 2;
    const radial = v3.add(v3.mul(F.u, Math.cos(a)), v3.mul(F.v, Math.sin(a)));
    // Espira de apoio achatada nas duas pontas, como numa mola de válvula
    const plano = 0.9 / voltas;
    const sobe = Math.min(1, Math.max(0, (t - plano) / (1 - 2 * plano)));
    const p = noEixo(F, s0 + (s1 - s0) * sobe, raio * Math.cos(a), raio * Math.sin(a));
    const f = v3.dot(radial, V) >= 0;
    const q = iso(p, P);
    if (lado === null) lado = f;
    if (f !== lado) {
      corrente.push(q);
      flush();
      corrente = [q];
      lado = f;
    } else corrente.push(q);
  }
  flush();
  return { tras, frente };
}

// ---------- Mostrador do manômetro (face voltada para +x) ----------
export const MANO = { o: [72, -32, 188], face: 18.6, raio: 15, max: 70 };
export const pontoMano = (r, g) => [MANO.o[0] + MANO.face, MANO.o[1] + r * Math.sin(g), MANO.o[2] + r * Math.cos(g)];
export const anguloMano = (bar) => (-135 + (270 * Math.min(MANO.max, Math.max(0, bar))) / MANO.max) * D2R;

// ---------- Gás no plano do corte ----------
export function poligonoCamara(c) {
  const zc = pinoZ(c) + GEO.pistao.coroa;
  const R = GEO.bloco.furo;
  return [[-R, zc], [R, zc], [R, GEO.junta], [0, zTeto(0)], [-R, GEO.junta]];
}
