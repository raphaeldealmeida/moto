// Tudo o que muda com o ângulo do ciclo: o build desenha a pose inicial com isto e a página repete a cada quadro.
import { iso, pathOf } from "../kit/iso-kit.mjs";
import { RM, moente, pinoZ, levante, pressao, queimado, gas } from "./modelo.mjs";
import {
  GEO, EIXO_Y, D2R, prisma, bracoPoly, furosBraco, bielaPoly, cameloPoly, balancimDe, BAL, eixoValvula, helice,
  naFace, circulo2, poligonoCamara, pontoMano, anguloMano, v3,
} from "./forma.mjs";

const Y = { bracoT: [-22, -8], bracoF: [8, 22], biela: [-7, 7], cameAdm: [-14, -4], cameEsc: [4, 14], balAdm: [-14, 3], balEsc: [-3, 14] };
export const YS = Y;

export function solidosDe(c, P) {
  return {
    bracoT: prisma(EIXO_Y, bracoPoly(c), ...Y.bracoT, P),
    bracoF: prisma(EIXO_Y, bracoPoly(c), ...Y.bracoF, P),
    biela: prisma(EIXO_Y, bielaPoly(c).poly, ...Y.biela, P),
    cameAdm: prisma(EIXO_Y, cameloPoly(c, "adm"), ...Y.cameAdm, P),
    cameEsc: prisma(EIXO_Y, cameloPoly(c, "esc"), ...Y.cameEsc, P),
    balAdm: prisma(EIXO_Y, balancimDe(c, "adm").poly, ...Y.balAdm, P),
    balEsc: prisma(EIXO_Y, balancimDe(c, "esc").poly, ...Y.balEsc, P),
  };
}

const anel = (cx, cz, r, y, P, n = 24) => naFace(circulo2(cx, cz, r, n), y, P, true);

export function linhasDe(c, P) {
  const out = {};
  const [mx, mz] = moente(c);
  // Virabrequim: furos de balanceamento e o moente prensado nos braços.
  const furos = furosBraco(c);
  out.bracoT_furos = furos.map(([x, z]) => anel(x, z, 5, Y.bracoT[1], P, 18)).join("");
  out.bracoF_furos = furos.map(([x, z]) => anel(x, z, 5, Y.bracoF[1], P, 18)).join("");
  out.bracoF_moente = anel(mx, mz, 13, Y.bracoF[1], P, 30);
  out.bracoF_moente2 = anel(mx, mz, 4, Y.bracoF[1], P, 16);
  out.bracoT_eixo = anel(0, 0, 18, Y.bracoT[1], P, 30);
  // Biela: mancal, corte da capa com os dois parafusos e a cava do perfil em I.
  const B = bielaPoly(c);
  const w = (u, v) => B.mundo([u, v]);
  const yb = Y.biela[1];
  out.biela_mancal = anel(mx, mz, 14, yb, P, 30);
  out.biela_capa = pathOf([w(-20.9, -1.6), w(-14, -1.6)].map(([x, z]) => iso([x, yb, z], P)))
    + pathOf([w(14, -1.6), w(20.9, -1.6)].map(([x, z]) => iso([x, yb, z], P)));
  out.biela_parafusos = [-17, 17].flatMap((u) => [w(u, -8), w(u, 8)]).map(([x, z]) => anel(x, z, 1.6, yb, P, 12)).join("");
  const cava = [];
  for (let i = 0; i <= 8; i++) cava.push([4.2 - 1.4 * (i / 8), 25 + 53 * (i / 8)]);
  const lado = [...cava, ...[...cava].reverse().map(([u, v]) => [-u, v])];
  out.biela_cava = naFace(lado.map(([u, v]) => w(u, v)), yb, P, true);
  // Balancins: eixo e a porca de regulagem.
  for (const q of ["adm", "esc"]) {
    const b = balancimDe(c, q);
    const y = q === "adm" ? Y.balAdm[1] : Y.balEsc[1];
    out[`bal${q === "adm" ? "Adm" : "Esc"}_eixo`] = anel(BAL[q].Pv[0], BAL[q].Pv[1], 5.2, y, P, 24);
    out[`bal${q === "adm" ? "Adm" : "Esc"}_rolo`] = anel(b.Q[0], b.Q[1], 3.4, y, P, 18);
    // Mola da válvula: base fixa no cabeçote, topo no prato que desce com a válvula.
    const L = levante(c, q);
    const m = helice(eixoValvula(q), GEO.molaBase, GEO.molaTopo - L, 9.6, 6.5, P);
    out[`mola${q === "adm" ? "Adm" : "Esc"}T`] = m.tras;
    out[`mola${q === "adm" ? "Adm" : "Esc"}F`] = m.frente;
  }
  // Marca no topo do eixo de comando: dá uma volta a cada ciclo (metade da rotação do virabrequim).
  const am = Math.PI / 2 - (c / 2) * D2R;
  out.cameMarca = anel(GEO.came[0] + 5.4 * Math.cos(am), GEO.came[1] + 5.4 * Math.sin(am), 1.7, 20, P, 14);
  // Ponteiro do manômetro.
  const g = anguloMano(pressao(c));
  out.ponteiro = pathOf([iso(pontoMano(-3.2, g), P), iso(pontoMano(12, g), P)]);
  // Gás: câmara no plano do corte e a frente de chama a partir da vela.
  // A câmara vai até a borda da frente da cabeça do pistão, para o gás cobrir a coroa inteira.
  const [, , ...alto] = poligonoCamara(c);
  const zc = pinoZ(c) + GEO.pistao.coroa;
  const borda = circulo2(0, 0, GEO.pistao.r, 40, Math.PI, 0).map(([x, y]) => iso([x, y, zc], P));
  out.camara = pathOf([...borda, ...alto.map(([x, z]) => iso([x, 0, z], P))], true);
  const xb = queimado(c);
  const [vx, , vz] = GEO.vela.ponta;
  const R = 78 * Math.sqrt(xb);
  out.chama = R > 0.5 ? naFace(circulo2(vx, vz, R, 48), 0, P, true) : "";
  return out;
}

/** Deslocamentos de mundo das peças que só transladam. */
export function deslocsDe(c) {
  const [mx, mz] = moente(c);
  const out = { pistao: [0, 0, pinoZ(c) - pinoZ(0)], moente: [mx, 0, mz - RM] };
  for (const q of ["adm", "esc"]) {
    const a = eixoValvula(q).a;
    out[q === "adm" ? "valvAdm" : "valvEsc"] = v3.mul(a, -levante(c, q));
  }
  return out;
}

/** Cor e opacidade do gás, das chamas e dos dutos. */
export function tintaDe(c, cor) {
  const g = gas(c);
  const mistura = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const rgb = (v, a) => `rgba(${v.map((x) => Math.round(x)).join(",")},${a.toFixed(3)})`;
  const queimado = mistura(cor.frio, cor.quente, Math.min(1, g.calor * 1.15));
  const total = Math.max(1e-6, g.fresco + g.queimado);
  const base = mistura(cor.fresco, queimado, g.queimado / total);
  const densidade = 0.16 + 0.5 * Math.min(1, Math.sqrt(pressao(c) / 60)) + 0.12 * g.calor;
  const frente = g.xb > 0.01 && g.xb < 0.985 ? Math.min(1, g.xb * 12) * Math.min(1, (0.985 - g.xb) * 12) : 0;
  const k = (c % 720) - 335; // centelha a 25° antes do PMS
  const faisca = k >= 0 && k < 14 ? Math.min(1, k / 1.5) * (1 - k / 14) : 0;
  return {
    camara: rgb(base, densidade * (g.fresco + g.queimado > 0.02 ? 1 : 0.6)),
    chama: rgb(cor.quente, 0.6 * Math.min(1, g.calor + 0.3) * (g.xb > 0.003 && g.xb < 0.999 ? 1 : 0)),
    frente,
    faisca,
    dutoAdm: rgb(cor.fresco, 0.08 + 0.42 * g.fluxoAdm),
    dutoEsc: rgb(mistura(cor.frio, cor.quente, Math.min(1, g.calor * 2)), 0.08 + 0.5 * g.fluxoEsc),
    fluxoAdm: g.fluxoAdm,
    fluxoEsc: g.fluxoEsc,
  };
}
