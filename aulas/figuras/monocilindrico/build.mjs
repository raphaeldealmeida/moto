// Gera aulas/motor-monocilindrico.html (página única, sem dependências externas além de ../aulas/tema.js).
// Uso: node aulas/figuras/monocilindrico/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../kit/tube.mjs";
import { M, Vd, pressao, levante, pinoZ, RM } from "./modelo.mjs";
import { GEO, EIXO_Y, D2R, prisma, circulo2, naFace, eixoValvula, zTeto, MANO, pontoMano, anguloMano, ladoDe } from "./forma.mjs";
import { solidosDe, linhasDe, deslocsDe, YS } from "./pose.mjs";

const AQUI = dirname(fileURLToPath(import.meta.url));
const ler = (f) => readFileSync(join(AQUI, f), "utf8");
const W = 640, H = 690, C0 = 60;
const B = GEO.banco;
const PLACA = { x: -150, y: -104, w: 296, d: 168, r: 8 };

const P = k.fitProjection(
  [...k.boxCorners(PLACA, B - 17, B), [-70, 0, 262], [70, -48, 266], [-132, 0, 200], [0, -96, 222]],
  W, H, { pad: 14, azimuth: 58 },
);
const at = (p) => k.iso(p, P);
const S = (p, st = {}) => { // prisma(): as arestas do fundo entram antes da tampa
  const s = k.solidSvg(p, st);
  return p.atras ? s.replace('<path class="iso-top"', `<path class="iso-line" data-free="" data-tone="${st.tone || "hi"}" d="${p.atras}"/><path class="iso-top"`) : s;
};
const L = k.lineSvg, D = k.dotsSvg;
const PR = (poly, y0, y1, o) => prisma(EIXO_Y, poly, y0, y1, P, o);
const FY = (x, z) => G.frameOf([x, 0, z], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
const FZ = (x, y) => G.frameOf([x, y, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const FX = (x, y, z, s = 1) => G.frameOf([x, y, z], [s, 0, 0], [0, 1, 0], [0, 0, 1]);
const cil = (F, s0, s1, r, st) => S(G.disc(s0, s1, r, F, P), { tone: "mid", ...st });
const furo = (d, cls = "furo") => `<path class="${cls}" d="${d}"/>`;
const anelY = (x, z, r, y) => naFace(circulo2(x, z, r, 26), y, P, true);
const ret = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Peça cortada: a face do corte (y = 0) recebe a tinta das peças seccionadas. */
const corte = (poly, y0, y1, st = {}) => S(PR(poly, y0, y1), { tone: "mid", crease: "lo", className: "corte", ...st });
const fundo = (poly, y0, y1) => S(PR(poly, y0, y1, { capa: 0 }), { tone: "mid" });
const arco = (cx, cz, r, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + ((a1 - a0) * i) / n) * D2R;
  return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
});

const vivo = (nome, p, { cls = "", tone = "hi", crease = "lo", lit = false, extra = "" } = {}) =>
  `<g class="iso-solid ${cls}" data-m="${nome}"${lit ? ' data-lit=""' : ""}><path class="iso-fill" data-k="fill" d="${p.fill}"/>`
  + p.shades.map((d, i) => `<path class="iso-shade" data-shade="${i}" data-k="${i}" d="${d}"/>`).join("")
  + `<path class="iso-line" data-free="" data-tone="${tone}" data-k="atras" d="${p.atras}"/><path class="iso-top" data-k="top" d="${p.top}"/><path class="iso-line iso-crease" data-tone="${crease}" data-k="crease" d="${p.crease}"/>${extra}`
  + `<path class="iso-line iso-edge" data-tone="${tone}" data-k="outline" d="${p.outline}"/></g>`;
const sol = solidosDe(C0, P), lin = linhasDe(C0, P), des = deslocsDe(C0);
const linha = (nome, tone = "lo", cls = "") => `<path class="iso-line ${cls}" data-tone="${tone}" data-l="${nome}" d="${lin[nome]}"/>`;
const cheio = (nome, cls) => `<path class="${cls}" data-l="${nome}" d="${lin[nome]}"/>`;
const move = (nome, corpo) => `<g data-t="${nome}" transform="${k.translateAlong(P, des[nome])}">${corpo}</g>`;

// ---------- Bancada ----------
function bancada() {
  const o = [`<path class="iso-halo" d="${k.haloOf(PLACA, B - 17, 12, P)}"/>`];
  const cantos = k.corners(PLACA, 24).sort((a, b) => k.depthOf([...a, 0], P) - k.depthOf([...b, 0], P));
  for (const [x, y] of cantos) o.push(S(k.cylinder(x, y, 8, B - 17, 1.6, P, 28), { tone: "lo" }), S(k.cylinder(x, y, 6, B - 15.4, 3.4, P, 28), { tone: "mid" }));
  o.push(S(k.slabOf(PLACA, B - 12, 12, P, 8, 1.4), { tone: "mid" }));
  o.push(L(k.planOutline(k.insetPlan(PLACA, 4.5), B, P), { tone: "faint" }));
  for (const [x, y] of k.corners(PLACA, 11)) o.push(L(k.ring(x, y, 2.6, B, P, 16)), D([at([x, y, B])], { size: 0.7 }));
  for (const y of [-78, 20]) o.push(L(k.planOutline({ x: -128, y, w: 252, d: 5, r: 2.5 }, B, P, 5), { tone: "lo" }));
  const fita = { x: -134, y: 41, w: 150, d: 9, r: 1 };
  o.push(S(k.slabOf(fita, B, 0.8, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(fita.x + 5, fita.x + fita.w - 5, 5, 5, fita.y + 0.6, B + 0.8, [2.6, 5], P);
  o.push(L(t.minor), L(t.major, { tone: "mid" }));
  const placa = { x: 34, y: 35, w: 92, d: 19, r: 2 };
  o.push(S(k.slabOf(placa, B, 1.2, P, 4), { tone: "mid" }), L(k.planOutline(k.insetPlan(placa, 1.8), B + 1.2, P, 4), { tone: "faint" }));
  o.push(k.faceTextSvg(k.topMatrix([placa.x + placa.w / 2, placa.y + 12.4], B + 1.2, P, "x"), "72 × 49 mm · 199,5 cm³", { size: 5.4, tone: "mid", anchor: "middle" }));
  // Berços do cárter
  for (const x of [-82, 46]) {
    const pe = { x: x - 5, y: -60, w: 46, d: 70, r: 3 };
    o.push(S(k.slabOf(pe, B, 5, P, 4, 0.7), { tone: "mid" }));
    for (const px of [x + 3, x + 33]) {
      o.push(S(k.cylinder(px, 3.5, 3.8, B + 5, 1, P, 20), { tone: "lo" }), S(k.extrude(k.circleRing(px, 3.5, 2.8, 6), B + 6, 2.6, P), { tone: "mid" }));
    }
    o.push(S(k.slabOf({ x, y: -54, w: 36, d: 50, r: 2 }, B + 5, GEO.carter.z0 - B - 5, P, 4, 0.6), { tone: "mid" }));
  }
  return o.join("");
}

// ---------- Cárter ----------
const CT = GEO.carter;
const contorno = [
  [-CT.x, CT.z1], ...arco(-CT.x + 22, CT.z0 + 22, 22, 180, 270), ...arco(CT.x - 22, CT.z0 + 22, 22, 270, 360), [CT.x, CT.z1],
];
const aG = Math.asin(CT.garganta / CT.cav) / D2R; // ângulo da garganta a partir da vertical
const U = [...contorno, [CT.garganta, CT.z1], ...arco(0, 0, CT.cav, 90 - aG, -270 + aG, 60), [-CT.garganta, CT.z1]];
const OLEO = -54;
const aO = Math.asin(-OLEO / CT.cav) / D2R;
function carterTras() {
  const o = [fundo(contorno, GEO.yCarter, GEO.yParede)];
  o.push(L(anelY(0, 0, 32, GEO.yParede)), L(anelY(0, 0, 24, GEO.yParede), { tone: "mid" }));
  o.push(D(Array.from({ length: 6 }, (_, i) => at([28 * Math.cos(i * 60 * D2R), GEO.yParede, 28 * Math.sin(i * 60 * D2R)])), { size: 0.9 }));
  o.push(S(PR(U, GEO.yParede, -26), { tone: "mid" }));
  const xo = CT.cav * Math.cos(aO * D2R);
  const topo = (y0, y1) => k.pathOf([[-xo, y0], [xo, y0], [xo, y1], [-xo, y1]].map(([x, y]) => at([x, y, OLEO])), true);
  return { antes: o.join("") + `<path class="oleo" d="${topo(GEO.yParede, -22)}"/>`, topo };
}
function carterFrente() {
  const o = [corte(U, -26, 0)];
  for (const [x, z] of [[-84, 47], [84, 47], [-84, -66], [84, -66]]) o.push(furo(anelY(x, z, 4.4, 0)), L(anelY(x, z, 2.2, 0)));
  o.push(furo(anelY(-80, -8, 4, 0)), furo(anelY(80, -8, 4, 0)));
  for (const x of [-80, 80]) for (const y of [-12, -40]) o.push(L(k.ring(x, y, 4, CT.z1, P, 18)), S(k.extrude(k.circleRing(x, y, 3, 6), CT.z1, 3, P), { tone: "mid" }));
  return o.join("");
}
const CA = carterTras();
const oleoFrente = `<path class="oleo" d="${CA.topo(-22, 0)}"/><path class="oleo fundo-oleo" d="${naFace(arco(0, 0, CT.cav - 0.4, 180 + aO, 360 - aO, 26), 0, P, true)}"/>`;

// ---------- Bloco e junta ----------
const meiaLua = (r, a0 = 180, a1 = 360, n = 44) => arco(0, 0, r, a0, a1, n);
const planoBloco = [[-60, 0], ...meiaLua(GEO.bloco.furo), [60, 0], [60, GEO.yParede], [-60, GEO.yParede]];
function bloco() {
  const { z0, z1 } = GEO.bloco;
  const o = [S(k.extrude(planoBloco, z0, z1 - z0, P, { convex: false }), { tone: "mid", crease: "lo", className: "bloco" })];
  for (const s of [-1, 1]) {
    const f = (a, b, c, d) => ret(Math.min(s * a, s * b), Math.max(s * a, s * b), c, d);
    o.push(`<path class="tinta-corte" d="${naFace(f(36, 60, z0, z1), 0, P, true)}"/>`);
    o.push(furo(naFace(f(41, 49, 74, 141), 0, P, true), "agua"), L(naFace([[s * 39, z0], [s * 39, z1]], 0, P), { tone: "faint" }));
    o.push(L(naFace(f(36, 60, z0, z1), 0, P, true), { tone: "mid" }));
  }
  const topo = [...meiaLua(49), ...meiaLua(41).reverse()];
  o.push(furo(k.pathOf(topo.map(([x, y]) => at([x, y, z1])), true), "agua"));
  for (const [x, y] of [[-52, -40], [52, -40]]) o.push(furo(k.ring(x, y, 3.6, z1, P, 18)));
  return o.join("");
}
// A metade de trás do pistão fica atrás da parede direita do corte: esta face é repintada depois dele.
const paredeDireita = () => {
  const f = ret(36, 60, GEO.bloco.z0, GEO.bloco.z1);
  return `<path class="tinta-corte" d="${naFace(f, 0, P, true)}"/>` + furo(naFace(ret(41, 49, 74, 141), 0, P, true), "agua")
    + L(naFace([[39, GEO.bloco.z0], [39, GEO.bloco.z1]], 0, P), { tone: "faint" }) + L(naFace(f, 0, P, true), { tone: "mid" });
};
const cantoCarter = () => `<path class="tinta-corte" d="${naFace(ret(CT.garganta, 59, 53.5, 60), 0, P, true)}"/>` + L(naFace([[CT.garganta, 54], [CT.garganta, 60]], 0, P), { tone: "mid" });
const junta = () => S(k.extrude(planoBloco, GEO.bloco.z1, 1, P, { convex: false }), { tone: "hi", crease: "lo" });

// ---------- Cabeçote ----------
const X = GEO.cab.x, J = GEO.junta, T1 = GEO.cab.z1;
const sedes = (q) => {
  const s = ladoDe(q), r = GEO.cabecaV[q] + 0.4, c = Math.cos(GEO.teto * D2R);
  const fora = GEO.valvX + r * c, dentro = GEO.valvX - r * c;
  return { fora: [s * fora, zTeto(fora)], dentro: [s * dentro, zTeto(dentro)] };
};
const dutoDe = (q) => {
  const s = ladoDe(q), { fora, dentro } = sedes(q);
  const suave = (pts) => {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [p0, p1, p2, p3] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      for (let j = 0; j < 6; j++) {
        const t = j / 6;
        out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t ** 3)));
      }
    }
    return [...out, pts[pts.length - 1]];
  };
  const baixo = suave([fora, [s * 37, 156], [s * 46, 162.5], [s * 58, 165.5], [s * X, 166.5]]);
  const cima = suave([dentro, [s * 13, 168], [s * 23, 177], [s * 38, 183], [s * 54, 185.6], [s * X, 186.5]]);
  return { baixo, cima };
};
const DUTO = { adm: dutoDe("adm"), esc: dutoDe("esc") };
const meioDuto = (q) => {
  const { baixo, cima } = DUTO[q];
  const n = 16, pega = (a, t) => a[Math.round(t * (a.length - 1))];
  const s = ladoDe(q);
  const pts = Array.from({ length: n + 1 }, (_, i) => { const a = pega(baixo, i / n), b = pega(cima, i / n); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; });
  return [[s * 13, 140], ...pts];
};
function cabecote() {
  const o = [S(PR(ret(-X, X, J, T1), GEO.yParede, GEO.cab.yMeio, { capa: 0 }), { tone: "mid" })];
  const sob = (q) => [[ladoDe(q) * X, J], [ladoDe(q) * GEO.bloco.furo, J], ...DUTO[q].baixo];
  o.push(corte(sob("adm"), GEO.cab.yMeio, 0));
  const topo = [...[...DUTO.adm.cima].reverse(), [0, zTeto(0)], ...DUTO.esc.cima, [X, T1], [-X, T1]];
  o.push(corte(topo, GEO.cab.yMeio, 0));
  o.push(corte(sob("esc"), GEO.cab.yMeio, 0));
  // Galerias de água e guias das válvulas, na face do corte
  o.push(furo(naFace([...arco(0, 185, 5, 0, 180, 8), ...arco(0, 177, 5, 180, 360, 8)], 0, P, true), "agua"));
  for (const s of [-1, 1]) o.push(furo(naFace([...arco(s * 60, 154, 3.4, 0, 360, 18)], 0, P, true), "agua"), furo(anelY(s * 62, 191.3, 2.4, 0)));
  for (const q of ["adm", "esc"]) {
    const F = eixoValvula(q);
    const w = (s, x) => at([F.o[0] + F.a[0] * s + F.u[0] * x, 0, F.o[2] + F.a[2] * s + F.u[2] * x]);
    o.push(`<path class="guia" d="${k.pathOf([w(26, -4.6), w(26, 4.6), w(44, 4.6), w(44, -4.6)], true)}"/>`);
  }
  return o.join("");
}
const dutoGas = (q) => `<path class="gas" data-g="${q === "adm" ? "dutoAdm" : "dutoEsc"}" d="${naFace([...DUTO[q].baixo, ...[...DUTO[q].cima].reverse()], 0, P, true)}"/>`;
const fluxo = (q) => `<path class="fluxo" data-f="${q === "adm" ? "fluxoAdm" : "fluxoEsc"}" d="${naFace(meioDuto(q), 0, P)}"/>`;

// ---------- Válvulas ----------
function valvula(q) {
  const F = eixoValvula(q), n = q === "adm" ? "Adm" : "Esc", r = GEO.cabecaV[q];
  const haste = q === "adm" ? 2.24 : 2.23; // motor.valvula_*_haste (documento), raio
  const trecho = (pts, o = {}) => S(G.solidOf(pts, F, P, { rims: "none", ...o }), { tone: "hi", crease: "none" });
  const corpo = S(G.solidOf([[0, r - 0.6], [0.6, r], [1.8, r]], F, P), { tone: "hi", crease: "lo" })
    + trecho([[1.8, r * 0.93], [4, r * 0.55]]) + trecho([[4, r * 0.55], [7.5, r * 0.32]]) + trecho([[7.5, r * 0.32], [13, haste]]) + trecho([[13, haste], [GEO.hastePonta, haste]]);
  const prato = G.solidOf([[79.4, 11.4], [81.4, 11.4], [82.4, 7], [84.6, 5.6]], F, P);
  return cil(F, 43.2, 44.6, 12, { tone: "mid" }) + linha(`mola${n}T`, "mid", "mola") + cil(F, 44.6, 50, 3.9, { tone: "mid" })
    + move(`valv${n}`, corpo) + linha(`mola${n}F`, "hi", "mola")
    + move(`valv${n}`, S(prato, { tone: "hi", crease: "lo" }) + cil(F, 84.6, GEO.hastePonta, haste, { tone: "hi" }));
}

// ---------- Comando, balancins e tampa ----------
const TP = GEO.tampa, xi = TP.x - TP.parede, zi = TP.z1 - TP.parede;
function tampaTras() {
  const o = [fundo([[-TP.x, T1], ...arco(-TP.x + 14, TP.z1 - 14, 14, 180, 90), ...arco(TP.x - 14, TP.z1 - 14, 14, 90, 0), [TP.x, T1]], -54, GEO.yParede)];
  o.push(corte(ret(-TP.x, -xi, T1, 248), GEO.yParede, 0));
  o.push(S(PR([[-20, T1], [20, T1], [20, 216], ...arco(0, 214, 20, 6, 174, 14), [-20, 216]], GEO.yParede, -36), { tone: "mid" }));
  o.push(L(anelY(0, 214, 15, -36), { tone: "mid" }));
  for (const x of [-16, 16]) o.push(D([at([x, -36, 201])], { size: 0.9 }));
  for (const s of [-1, 1]) o.push(cil(FY(s * GEO.eixoBal, GEO.zBal), GEO.yParede, s < 0 ? -14 : -3, 5));
  return o.join("");
}
function comando() {
  const F = FY(...GEO.came);
  return cil(F, -36, -14, 9, { tone: "hi" })
    + vivo("cameAdm", sol.cameAdm, { cls: "ressalto-adm" }) + cil(F, -4, 4, 9, { tone: "hi" })
    + vivo("balAdm", sol.balAdm, { extra: linha("balAdm_eixo", "mid") + linha("balAdm_rolo") }) 
    + vivo("cameEsc", sol.cameEsc, { cls: "ressalto-esc" })
    + cil(F, 14, 20, 9, { tone: "hi" }) + L(G.circleOf(F, 20, 2.4, P), { tone: "mid" }) + cheio("cameMarca", "marca")
    + vivo("balEsc", sol.balEsc, { extra: linha("balEsc_eixo", "mid") + linha("balEsc_rolo") });
}
function tampaFrente() {
  const teto = [[-TP.x, 248], ...arco(-TP.x + 14, TP.z1 - 14, 14, 180, 90), ...arco(TP.x - 14, TP.z1 - 14, 14, 90, 0), [TP.x, 248], [xi, 248], ...arco(xi - 8, zi - 8, 8, 0, 90), ...arco(-xi + 8, zi - 8, 8, 90, 180), [-xi, 248]];
  const o = [corte(ret(xi, TP.x, T1, 248), GEO.yParede, 0), corte(teto, GEO.yParede, 0)];
  for (const x of [-46, 46]) o.push(S(k.cylinder(x, -24, 5, TP.z1, 1, P, 24), { tone: "lo" }), S(k.extrude(k.circleRing(x, -24, 3.6, 6), TP.z1 + 1, 3.4, P), { tone: "mid" }));
  const bocal = [0, -26];
  o.push(S(k.cylinder(...bocal, 12, TP.z1, 2.4, P, 40), { tone: "mid" }), S(k.cylinder(...bocal, 10, TP.z1 + 2.4, 5, P, 40, 0.6), { tone: "mid" }));
  o.push(L(k.knurl(...bocal, 10, TP.z1 + 2.4, TP.z1 + 7.4, 40, P)), L(k.planOutline({ x: -7, y: -27.6, w: 14, d: 3.2, r: 1.2 }, TP.z1 + 7.4, P, 4), { tone: "mid" }));
  return o.join("");
}

// ---------- Vela ----------
const FV = G.frameAlong(GEO.vela.ponta, GEO.vela.dir);
function velaFora() {
  const hexa = circulo2(0, 0, 8, 6);
  return S(G.prismOf(FV, hexa, 54, 61, P), { tone: "hi" }) + cil(FV, 61, 68, 5, { tone: "hi" })
    + S(G.solidOf([[68, 9], [92, 9], [95, 7], [102, 7]], FV, P), { tone: "mid", inner: [72, 75, 78].map((s) => L(G.arcOf(FV, s, 9, P))).join("") });
}
const velaPonta = () => cil(FV, -1.2, 5, 3.2, { tone: "hi" })
  + `<g data-faisca opacity="0">${(() => { const [x, y] = at([0, 0, 159.5]); return `<circle class="faisca-halo" cx="${x}" cy="${y}" r="17"/><path class="faisca" d="M${x - 9} ${y}L${x + 9} ${y}M${x} ${y - 9}L${x} ${y + 9}M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x - 5} ${y + 5}L${x + 5} ${y - 5}"/><circle class="faisca-nucleo" cx="${x}" cy="${y}" r="3"/>`; })()}</g>`;

// ---------- Virabrequim, biela e pistão ----------
const F0 = FY(0, 0);
const braco = (n) => vivo(n, sol[n], { extra: cheio(`${n}_furos`, "furo") + (n === "bracoF" ? linha("bracoF_moente", "mid") + linha("bracoF_moente2") : linha("bracoT_eixo")) });
const viraTras = () => cil(F0, GEO.yParede, -22, 15, { tone: "hi" }) + braco("bracoT") + move("moente", cil(FY(0, RM), -8, -7, 13, { tone: "hi" }));
const viraFrente = () => braco("bracoF") + cil(F0, 22, 34, 15, { tone: "hi" }) + cil(F0, 34, 42, 10, { tone: "hi" })
  + S(G.prismOf(F0, circulo2(0, 0, 8, 6), 42, 47, P), { tone: "hi" }) + L(G.circleOf(F0, 47, 3.4, P), { tone: "mid" });
const biela = () => vivo("biela", sol.biela, { extra: linha("biela_mancal", "mid") + linha("biela_cava", "mid") + linha("biela_capa", "mid") + linha("biela_parafusos") });
function pistao() {
  const z0 = pinoZ(0) - GEO.pistao.saia, z1 = pinoZ(0) + GEO.pistao.coroa, r = GEO.pistao.r, F = FZ(0, 0);
  const aneis = [3.2, 4.4, 7, 8.2, 11, 13].map((d) => L(G.arcOf(F, z1 - d, r, P), { tone: "mid" })).join("");
  const pino = (raio, tone) => { // pino na saia: círculo projetado sobre o cilindro
    const pts = circulo2(0, pinoZ(0), raio, 30).map(([x, z]) => at([x, Math.sqrt(r * r - x * x), z]));
    return [k.pathOf(pts, true), tone];
  };
  const [dF] = pino(8.5), [dA] = pino(5);
  const reb = ["adm", "esc"].map((q) => L(k.ring(ladoDe(q) * 17, 0, GEO.cabecaV[q] + 1, z1, P, 34))).join("");
  return move("pistao", S(G.solidOf([[z0, r - 0.8], [z0 + 1.4, r], [z1 - 0.9, r], [z1, r - 0.9]], F, P), { tone: "lit", crease: "lo", lit: true, inner: aneis })
    + furo(dF, "pino") + furo(dA) + reb);
}

// ---------- Admissão, escape e manômetro ----------
function admissao() {
  const F = FX(-X, 0, 176.5, -1), z = 176.5;
  const o = [];
  o.push(S(G.solidOf([[42, 15], [47, 15.4, 1], [53, 18, 1], [58, 23], [59.4, 23]], F, P), { tone: "mid" }));
  o.push(cil(F, 38, 42, 18), cil(F, 20, 38, 15.5, { tone: "hi" }), cil(F, 16, 20, 18));
  const Fe = FY(-X - 29, z);
  o.push(cil(Fe, 14, 18, 5), cil(Fe, 18, 22, 11.5, { tone: "hi" }), L(G.circleOf(Fe, 22, 8.6, P)), L(G.circleOf(Fe, 22, 2.4, P), { tone: "mid" }));
  o.push(cil(F, 13, 16, 15.4), cil(F, 3.5, 13, 13.6, { inner: [6, 8.2, 10.4].map((s) => L(G.arcOf(F, s, 13.6, P))).join("") }), cil(F, 0, 3.5, 15.4));
  const Fi = G.frameAlong([-X - 8, 0, z + 12.6], [-0.42, 0, 1]);
  o.push(cil(Fi, 0, 6, 5.4), cil(Fi, 6, 18, 4, { tone: "hi" }), cil(Fi, 18, 21, 5.4), S(G.prismOf(Fi, [[-5, -4], [5, -4], [5, 4], [-5, 4]], 21, 30, P), { tone: "mid" }));
  return o.join("");
}
function manometro() {
  const F = FX(...MANO.o), f = MANO.face;
  const o = [S(G.prismOf(F, circulo2(0, 0, 6, 6), 0, 5, P), { tone: "mid" }), cil(F, 5, 10, 3.4), cil(F, 10, 18, MANO.raio + 1, { tone: "hi" })];
  o.push(S(G.disc(f - 0.6, f, 14.4, F, P), { tone: "mid", lit: true, crease: "none" }));
  let menor = "", maior = "";
  for (let b = 0; b <= MANO.max; b += 5) {
    const g = anguloMano(b), d = k.pathOf([at(pontoMano(13.4, g)), at(pontoMano(b % 10 ? 11.8 : 10.2, g))]);
    if (b % 10) menor += d; else maior += d;
  }
  o.push(L(G.circleOf(F, f, 13.4, P), { tone: "lo" }), L(menor, { tone: "mid" }), L(maior, { tone: "hi" }));
  o.push(`<path class="iso-line ponteiro" data-free="start" data-l="ponteiro" d="${lin.ponteiro}"/>`, furo(G.circleOf(F, f, 1.7, P), "marca"));
  return o.join("");
}
function escape_() {
  const z = 176.5, F = FX(X, 0, z), Fz = FZ(110, 0);
  const o = [cil(F, 0, 5, 20)];
  for (const [y, dz] of [[-15, 5], [15, -5]]) o.push(cil(FX(X, y, z + dz), 5, 9, 3, { tone: "hi" }));
  const rota = G.fillet([[X + 5, 0, z], [110, 0, z], [110, 0, 74]], 24, 14);
  o.push(...tubePieces(rota, 11.5, P, { maxLength: 400 }).map((p) => tubeSvg(p, { tone: "hi" })));
  o.push(cil(Fz, 70, 74, 18));
  for (const a of [20, 200]) o.push(S(k.extrude(k.circleRing(110 + 14.6 * Math.cos(a * D2R), 14.6 * Math.sin(a * D2R), 2.4, 6), 74, 2.6, P), { tone: "hi" }));
  return o.join("");
}

// ---------- Montagem (de trás para a frente; data-e = andar da vista separada) ----------
const E = (n, corpo) => `<g data-e="${n}">${corpo}</g>`;
const gasCamara = `<g data-camara><path class="gas" data-g="camara" data-l="camara" d="${lin.camara}"/><g clip-path="url(#clipe-camara)"><path class="gas chama" data-g="chama" data-l="chama" d="${lin.chama}"/></g></g>`;
const svg = k.figureSvg({
  width: W, height: H,
  label: "Motor monocilíndrico de 4 tempos em corte, preso a uma bancada. O virabrequim, a biela e o pistão se movem; duas válvulas abrem pelos balancins e pelo comando; um manômetro no cabeçote mostra a pressão no cilindro.",
  body: [
    `<defs><clipPath id="clipe-camara"><path data-l="camara" d="${lin.camara}"/></clipPath></defs><g data-cena>`,
    bancada(),
    E(2, admissao()), E(2, velaFora()), E(3, tampaTras()),
    CA.antes, viraTras(), oleoFrente, carterFrente(),
    E(1, bloco()),
    biela(), viraFrente(), pistao(), cantoCarter(), E(1, paredeDireita()),
    E(1.5, junta()),
    E(2, cabecote() + dutoGas("adm") + dutoGas("esc")),
    gasCamara, E(2, fluxo("adm") + fluxo("esc") + velaPonta() + valvula("adm") + valvula("esc")),
    E(3, comando() + tampaFrente()),
    E(2, manometro() + escape_()),
    "</g>",
  ],
});

// ---------- Página ----------
const semModulo = (s) => s.replace(/^import[\s\S]*?from\s+"[^"]+";\n/gm, "").replace(/^export /gm, "");
const script = [readFileSync(join(AQUI, "../kit/iso-kit.mjs"), "utf8"), ler("modelo.mjs"), ler("forma.mjs"), ler("pose.mjs"),
  `const P = ${JSON.stringify(P)}, C0 = ${C0};`, "{\n" + ler("vivo.js") + "}"].map(semModulo).join("\n");
const N = 360, yP = (b) => (96 - (86 * b) / 62).toFixed(2);
const curva = Array.from({ length: N + 1 }, (_, i) => `${((i * 720) / N).toFixed(1)} ${yP(pressao(Math.min(719.99, (i * 720) / N)))}`).join("L");
const lev = (q) => { const { abre, fecha } = M[q]; return Array.from({ length: 41 }, (_, i) => { const c = abre + ((fecha - abre) * i) / 40; return `${c.toFixed(1)} ${(96 - 3.6 * levante(Math.min(c, 719.99), q)).toFixed(2)}`; }).join("L"); };
const html = ler("pagina.html")
  .replace("/*CSS*/", () => k.ISO_CSS + ler("figura.css"))
  .replace("<!--FIGURA-->", () => svg)
  .replaceAll("{{CURVA}}", curva).replaceAll("{{ADM}}", lev("adm")).replaceAll("{{ESC}}", lev("esc"))
  .replace("/*SCRIPT*/", () => script.replace(/<\/(script)/gi, "<\\/$1"));
writeFileSync(join(AQUI, "../../motor-monocilindrico.html"), html);
console.log("aulas/motor-monocilindrico.html", (html.length / 1024).toFixed(0) + " kB", "sólidos:", (svg.match(/class="iso-solid/g) || []).length, "caminhos:", (svg.match(/<path/g) || []).length, "Vd", Vd.toFixed(1));
