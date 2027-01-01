// Geometria L1/L2 do freio dianteiro, gerada a partir dos fatos (F5).
// Referencial ISO 8855 da base: x para a frente a partir do contato traseiro, y para a esquerda, z para cima. Metros.
// Puro (sem Three.js): a cena converte; os testes conferem as relações geométricas.
import { valor, type Subst } from '../parametros';
import { naBoca, ponta, SOBE_MANGUEIRA } from './abs-unidade';

export type V3 = [number, number, number];
/** Prisma com o contorno dado em coordenadas da moto (x, z), e não relativo ao centro. */
export const prismaEm = (centro: V3, contorno: [number, number][], y0: number, y1: number): Forma => ({ tipo: 'prisma', centro, eixo: [0, 1, 0], contorno: contorno.map(([x, z]) => [x - centro[0], z - centro[2]]), y0: y0 - centro[1], y1: y1 - centro[1] });
export type Forma =
  | { tipo: 'cilindro'; centro: V3; eixo: V3; raio: number; comprimento: number }
  | { tipo: 'anel'; centro: V3; eixo: V3; raioExt: number; raioInt: number; espessura: number; furos?: number }
  | { tipo: 'caixa'; centro: V3; ex: V3; dims: V3 }          // ex: eixo local x no plano xz; y local = y da moto
  | { tipo: 'tubo'; pontos: V3[]; raio: number; fechado?: boolean }
  | { tipo: 'engrenagem'; centro: V3; eixo: V3; raio: number; dentes: number; largura: number; furo?: number } // raio primitivo
  | { tipo: 'toro'; centro: V3; eixo: V3; raio: number; secao: number }
  /** Contorno (x, z do referencial ISO, em m, relativo a `centro`) extrudado ao longo de y de `y0` a `y1` (relativos a centro.y). `eixo` é só o de giro da peça (y). */
  | { tipo: 'prisma'; centro: V3; eixo: V3; contorno: [number, number][]; furos?: [number, number][][]; y0: number; y1: number };

export interface Geometria {
  id: string;            // id da peça no grafo
  formas: Forma[];
  cor: string;
  cores?: string[];      // cor de cada forma, quando a peça tem mais de um material
  explosao: V3;          // deslocamento na vista explodida completa (m)
  rotulo: V3;            // onde ancorar o nome
  semEnvelope?: boolean; // peças soltas entre si (dois parafusos): o diâmetro e a altura do grupo não dizem nada
  resumo?: Forma[];      // cilindro ou caixa em volta da peça (ou de cada peça solta): as cotas principais saem dele, e as das formas ficam para "todas"
  contexto?: boolean;    // peça de contexto: sempre translúcida
}

export const soma = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const esc = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const norma = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => esc(a, 1 / norma(a));
export const comY = (a: V3, y: number): V3 => [a[0], y, a[2]];
const Y: V3 = [0, 1, 0];

// ---------- O guidão: uma origem só (P132) ----------
// A barra é escrita aqui e em mais nenhum lugar. Dela saem punhos, comandos, manetes, cilindro mestre, interruptores, cabos e mangueira, em todas as páginas.
/** Onde a origem da direção (boca de baixo do tubo do quadro) fica no eixo de direção, a partir do ponto em que ele fura o chão (m). Sai do lugar das mesas na casca da moto (suposto, mais ou menos 20 mm). */
export const BOCA_DIRECAO = 0.8167;
/** Eixo de cada lado da barra (mm), nos eixos da direção (pecas/direcao-viva.ts), de onde ela sai do suporte até a ponta. É a barra da casca da moto, lida nas fotos do giro (ref/blender/casca_ug2_pecas.py, `guidao`). */
const BARRA: [V3, V3] = [[51.5, 90, 322.5], [-24.6, 400, 344.5]];
/** O referencial da direção na moto: X para a frente, Y para a esquerda, Z ao longo do eixo, para cima. */
export function eixosDaDirecao(s: Subst = {}): { o: V3; x: V3; y: V3; z: V3 } {
  const e = valor('dir.caster', s), z: V3 = [-Math.sin(e), 0, Math.cos(e)];
  return { o: soma([valor('moto.entre_eixos', s) + valor('dir.trail', s), 0, 0], esc(z, BOCA_DIRECAO)), x: [Math.cos(e), 0, Math.sin(e)], y: [0, 1, 0], z };
}
/** Ponto dos eixos da direção (mm) na moto (m). */
export const naDirecao = (p: readonly number[], s: Subst = {}): V3 => { const l = eixosDaDirecao(s); return soma(l.o, soma(esc(l.x, p[0] / 1000), soma(esc(l.y, p[1] / 1000), esc(l.z, p[2] / 1000)))); };
/** Ponto no eixo da barra, a `y` do meio da moto (m): `y` positivo à esquerda, negativo à direita. */
export function naBarra(y: number, s: Subst = {}): V3 {
  const sy = y < 0 ? -1 : 1, [a, b] = BARRA.map((p) => naDirecao([p[0], sy * p[1], p[2]], s)), k = (y - a[1]) / (b[1] - a[1]); return soma(a, esc(sub(b, a), k));
}
/** Rumo da barra para fora da moto: `lado` 1, esquerda; −1, direita. */
export const rumoDaBarra = (lado: number, s: Subst = {}): V3 => unit(sub(naBarra(lado * 0.4, s), naBarra(lado * 0.09, s)));
/** O centro do furo da braçadeira no arquivo do cilindro mestre (mm): é por ele que a peça se prende à barra. */
const ABRACA: V3 = [-33, 15, 0];
/** Os eixos do cilindro mestre na moto: Y ao longo da barra, para dentro; X para a frente, na horizontal; Z para cima. `o`, a origem do arquivo dele. */
export function eixosDoMestre(s: Subst = {}): { o: V3; x: V3; y: V3; z: V3 } {
  const y = esc(rumoDaBarra(-1, s), -1), x = unit([y[1], -y[0], 0]), z: V3 = [x[1] * y[2], -x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const doFuro = soma(esc(x, ABRACA[0] / 1000), esc(y, ABRACA[1] / 1000)); return { o: sub(naBarra(Y_MESTRE + doFuro[1], s), doFuro), x, y, z };
}
/** De lado a lado, o cilindro mestre fica aqui (m): reservatório e parafuso da mangueira em duas fotos do giro, mais ou menos 7 mm (P112). */
const Y_MESTRE = -0.178;
/** Ponto do arquivo do cilindro mestre (mm) na moto (m). */
export const noMestre = (p: readonly number[], s: Subst = {}): V3 => { const l = eixosDoMestre(s); return soma(l.o, soma(esc(l.x, p[0] / 1000), soma(esc(l.y, p[1] / 1000), esc(l.z, p[2] / 1000)))); };

/** Pontos de referência do conjunto, úteis na cena e nos testes. */
export interface Referencias {
  eixoRoda: V3; u: V3; atras: V3; c: V3; t: V3;
  yDisco: number; lado: number; raioDisco: number; raioEfetivo: number;
  /** Furos do suporte no garfo: [tangencial, radial] a partir do centro da pinça, pela foto da JL132013. */
  furosGarfo: [number, number][];
  mestre: V3;
  centroPinca: V3; topoGarfo: V3; guidao: V3; abs: V3; /** âncora do tanque simples; era a unidade do ABS, que mudou de lugar na P89. */ tanque: V3; espessuraDisco: number; espessuraPastilha: number;
}

export function referencias(s: Subst = {}): Referencias {
  const L = valor('moto.entre_eixos', s);
  const R = valor('pneu.d.raio', s);
  const eps = valor('dir.caster', s);
  const lado = Math.sign(valor('freio.d.lado', s)) || 1;
  const a = valor('freio.d.angulo_pinca', s);
  const dg = valor('garfo.distancia_tubos', s);
  const Lg = valor('garfo.comprimento', s);
  const eixoRoda: V3 = [L, 0, R];
  const u: V3 = [-Math.sin(eps), 0, Math.cos(eps)];         // ao longo do garfo, para cima
  const atras: V3 = [-Math.cos(eps), 0, -Math.sin(eps)];     // perpendicular ao garfo, para trás
  const c: V3 = [-Math.cos(a), 0, Math.sin(a)];             // do eixo para a pinça (atrás, um pouco acima)
  const t: V3 = [Math.sin(a), 0, Math.cos(a)];              // tangente ao disco na pinça
  const raioEfetivo = valor('freio.d.raio_efetivo', s);
  const yDisco = lado * (dg / 2 - 0.035);
  const topoGarfo = soma(eixoRoda, esc(u, Lg));
  return {
    eixoRoda, u, atras, c, t, yDisco, lado,
    raioDisco: valor('freio.d.disco_diametro', s) / 2,
    raioEfetivo,
    centroPinca: comY(soma(eixoRoda, esc(c, raioEfetivo)), yDisco),
    furosGarfo: [[0.0507, -0.0224], [0.008, -0.0546]],
    mestre: eixosDoMestre(s).o,
    topoGarfo, guidao: comY(naBarra(0.09, s), 0),   // no meio da moto, à altura em que a barra sai dos suportes
    abs: [valor('abs.x', s), 0, valor('abs.altura', s)], tanque: [0.92, 0, 0.78],
    espessuraDisco: valor('freio.d.disco_espessura', s),
    espessuraPastilha: valor('freio.d.pastilha_espessura', s),
  };
}

/** Todas as peças do freio dianteiro e o contexto (roda, garfo, guidão, tanque). */
export function geometriaFreioD(s: Subst = {}): Geometria[] {
  const r = referencias(s);
  const { eixoRoda: A, u, atras, c, t, yDisco: yd, lado } = r;
  const R = valor('pneu.d.raio', s);
  const dg = valor('garfo.distancia_tubos', s);
  const Lg = valor('garfo.comprimento', s);
  const dTubo = valor('garfo.diametro_tubo', s);
  const rPistao = valor('freio.d.pistao_pinca_diametro', s) / 2;
  const rMestre = valor('freio.d.cilindro_mestre_diametro', s) / 2;
  const rFonica = valor('roda.d.fonica_raio', s);
  const ed = r.espessuraDisco, ep = r.espessuraPastilha;
  const yFora = (d: number) => yd + lado * d;                 // d > 0: para fora (longe da roda)
  const naPinca = (radial: number, tang: number, dy: number): V3 =>
    comY(soma(A, soma(esc(c, radial), esc(t, tang))), yFora(dy));
  const Yl: V3 = [0, lado, 0];
  const g: Geometria[] = [];

  // Roda (contexto do sistema roda): pneu, aro, cubo e 10 raios.
  const rAro = 0.2159; // aro de 17 pol
  const raios: Forma[] = Array.from({ length: 10 }, (_, i) => {
    const ang = (i * 2 * Math.PI) / 10;
    const d: V3 = [Math.cos(ang), 0, Math.sin(ang)];
    return { tipo: 'caixa', centro: soma(A, esc(d, (0.05 + rAro) / 2)), ex: d, dims: [rAro - 0.05, 0.018, 0.022] } as Forma;
  });
  g.push({
    id: 'roda.d', cor: '#3a3f47', explosao: [0, 0, 0], rotulo: soma(A, [0, 0, R]),
    formas: [
      { tipo: 'toro', centro: A, eixo: Y, raio: (rAro + R) / 2, secao: (R - rAro) / 2 },
      { tipo: 'toro', centro: A, eixo: Y, raio: rAro, secao: 0.01 },
      { tipo: 'cilindro', centro: A, eixo: Y, raio: 0.05, comprimento: 0.11 },
      ...raios,
    ],
  });
  g.push({
    id: 'roda.d.eixo', cor: '#9aa3ad', explosao: [0, -lado * 0.3, 0], rotulo: comY(A, -lado * 0.13),
    formas: [{ tipo: 'cilindro', centro: A, eixo: Y, raio: 0.0075, comprimento: dg + 0.06 }],
  });

  // Garfo invertido: tubo interno fino embaixo, externo grosso em cima, nos dois lados.
  // As mesas põem os tubos mais perto do eixo de direção do que o eixo da roda (fotos da UG2, P126): o pé do garfo leva a roda essa diferença à frente.
  const tubos: Forma[] = [], eps = valor('dir.caster', s), recuo = R * Math.sin(eps) - valor('dir.trail', s) * Math.cos(eps) - valor('direcao.mesa_avanco', s);
  for (const sy of [1, -1]) {
    const y = (sy * dg) / 2;
    const meio = (a0: number, a1: number) => comY(soma(soma(A, esc(u, (a0 + a1) / 2)), esc(atras, recuo)), y);
    tubos.push({ tipo: 'cilindro', centro: meio(-0.03, 0.34), eixo: u, raio: dTubo / 2, comprimento: 0.37 });
    tubos.push({ tipo: 'cilindro', centro: meio(0.3, Lg - 0.037), eixo: u, raio: dTubo / 2 + 0.008, comprimento: Lg - 0.337 });
    tubos.push({ tipo: 'cilindro', centro: meio(Lg - 0.037, Lg), eixo: u, raio: dTubo / 2 + 0.0047, comprimento: 0.037 });   // afina para entrar na mesa de cima
  }
  for (const [b, p] of r.furosGarfo) {                       // orelhas do pé do garfo, do lado do disco: da linha do tubo até o furo do suporte
    const furo = naPinca(r.raioEfetivo + p, b, 0.018), d = sub(comY(furo, 0), comY(A, 0)), ao = d[0] * u[0] + d[2] * u[2];
    const pe = comY(soma(A, esc(u, ao)), furo[1]), L = norma(sub(furo, pe));
    tubos.push({ tipo: 'caixa', centro: esc(soma(furo, pe), 0.5), ex: unit(sub(furo, pe)), dims: [L + 0.018, 0.011, 0.018] });
  }
  // Bojo do sensor de roda, no mesmo pé e à frente do eixo (fotos dos garfos usados): luva furada e braço até a linha do tubo.
  { const em = comY(soma(A, soma(esc(t, 0.0708), esc(c, 0.005))), yFora(0.014)), h = (em[0] - A[0]) * u[0] + (em[2] - A[2]) * u[2], alvo = comY(soma(A, esc(u, h)), em[1]), v = sub(alvo, em), L = Math.hypot(...v), e = esc(v, 1 / L);
    tubos.push({ tipo: 'anel', centro: em, eixo: Y, raioExt: 0.009, raioInt: 0.0047, espessura: 0.0095, furos: 0 }, { tipo: 'caixa', centro: soma(em, esc(e, 0.0085 + (L - 0.0085) / 2)), ex: e, dims: [L - 0.0085, 0.009, 0.016] }); }
  g.push({ id: 'garfo.tubos', cor: '#c9a227', explosao: [0, 0, 0], rotulo: comY(soma(A, esc(u, 0.5)), (lado * dg) / 2 + lado * 0.03), formas: tubos });

  // Guidão em duas metades, cada uma num suporte alto parafusado na mesa de cima (prancha 38 da UG2 e fotos do giro); punho e peso na ponta.
  g.push({
    id: 'direcao.guidao', cor: '#555c66', explosao: [0, 0, 0], rotulo: naBarra(0.3, s),
    formas: [1, -1].flatMap((sy) => {
      const cil = (de: number, ate: number, raio: number): Forma => ({ tipo: 'cilindro', centro: naBarra((sy * (de + ate)) / 2, s), eixo: rumoDaBarra(sy, s), raio, comprimento: norma(sub(naBarra(sy * ate, s), naBarra(sy * de, s))) });
      return [cil(0.095, 0.4, 0.011), cil(0.088, 0.143, 0.0195), { tipo: 'tubo', raio: 0.013, pontos: [[61, 75, 204], [61, 83, 228], [53, 105, 281], [51, 120, 312]].map(([x, y, z]) => naDirecao([x, sy * y, z], s)) } as Forma, cil(0.252, 0.371, 0.0195), cil(0.371, 0.402, 0.0165)];
    }),
  });

  // Cilindro mestre com reservatório, preso à barra do lado direito, e a manete na frente do punho. Os números são do arquivo detalhado (mm).
  const M = eixosDoMestre(s), doMestre_ = (x: number, y: number, z: number): V3 => noMestre([x, y, z], s);
  g.push({
    id: 'freio.d.cilindro_mestre', cor: '#2f6fb5', explosao: [0.04, -0.08, 0.04], rotulo: doMestre_(0, 0, 50),
    formas: [
      { tipo: 'cilindro', centro: doMestre_(0, 10, 0), eixo: M.y, raio: rMestre + 0.007, comprimento: 0.075 },
      { tipo: 'caixa', centro: doMestre_(1.5, 17, 21), ex: [1, 0, 0], dims: [0.041, 0.056, 0.022] },
    ],
  });
  g.push({
    id: 'freio.d.manete', cor: '#d0d4da', explosao: [0.1, -0.16, 0], rotulo: doMestre_(36, -100, 0),
    formas: [{ tipo: 'tubo', raio: 0.006, pontos: [[12, -18, 0], [30, -46, 0], [35, -100, 0], [33, -157, 0]].map(([x, y, z]) => doMestre_(x, y, z)) }],
  });

  // Unidade do ABS embaixo do tanque, com as ligações para cima: bloco, caixa eletrônica com a tampa e conector, no tamanho das fotos (abs-unidade.ts, P89).
  const noAbs = (x: number, y: number, z: number): V3 => soma(r.abs, [x / 1000, y / 1000, z / 1000]);
  g.push({
    id: 'abs.unidade', cor: '#8b9098', explosao: [0, 0, 0], rotulo: soma(r.abs, [0, 0, 0.04]), cores: ['#b9bdc2', '#30343a', '#25282d'],
    formas: [
      { tipo: 'caixa', centro: noAbs(-16.3, -10.9, -8), ex: [1, 0, 0], dims: [0.035, 0.0848, 0.0548] },
      { tipo: 'caixa', centro: noAbs(19.1, 0.5, -7.6), ex: [1, 0, 0], dims: [0.036, 0.1072, 0.0544] },
      { tipo: 'caixa', centro: noAbs(-0.4, 43.8, -7.9), ex: [1, 0, 0], dims: [0.006, 0.018, 0.041] },
    ],
    resumo: [{ tipo: 'caixa', centro: noAbs(0.4, 0.4, -8), ex: [1, 0, 0], dims: [0.0734, 0.1075, 0.0552] }],
  });
  g.push({
    id: 'quadro.tanque', cor: '#8a919b', contexto: true, explosao: [0, 0, 0], rotulo: soma(r.tanque, [0, 0, 0.22]),
    formas: [
      { tipo: 'caixa', centro: soma(r.tanque, [-0.12, 0, 0.17]), ex: unit([1, 0, 0.25]), dims: [0.46, 0.32, 0.2] },
      { tipo: 'tubo', pontos: [soma(r.topoGarfo, esc(atras, 0.05)), soma(r.tanque, [0.02, 0, 0.1]), soma(r.tanque, [-0.5, 0, 0.05])], raio: 0.02 },
      // Caixa de direção do quadro, em volta do eixo de direção (entre as duas mesas).
      { tipo: 'cilindro', centro: soma(soma(A, esc(atras, valor('pneu.d.raio', s) * Math.sin(valor('dir.caster', s)) - valor('dir.trail', s) * Math.cos(valor('dir.caster', s)))), esc(u, Lg - 0.12)), eixo: u, raio: 0.028, comprimento: 0.15 },
    ],
  });

  // Pinça: corpo flutuante (pistões do lado de fora), suporte preso ao garfo.
  const rCorpo = r.raioEfetivo + 0.005;
  const yCorpo = (0.05 + -0.022) / 2;  // o corpo vai de 22 mm por dentro a 50 mm por fora do plano do disco
  g.push({
    id: 'freio.d.pinca', cor: '#b23b3b', explosao: soma(esc(Yl, 0.1), esc(c, 0.09)), rotulo: naPinca(rCorpo + 0.06, 0, 0.03),
    formas: [
      { tipo: 'caixa', centro: naPinca(rCorpo, 0, 0.036), ex: c, dims: [0.055, 0.028, 0.105] },        // ponte dos pistões
      { tipo: 'caixa', centro: naPinca(rCorpo + 0.024, 0, yCorpo), ex: c, dims: [0.012, 0.072, 0.09] },  // ponte sobre o disco
      { tipo: 'caixa', centro: naPinca(rCorpo, 0, -0.015), ex: c, dims: [0.05, 0.012, 0.085] },          // dedo do lado da roda
    ],
  });
  // Suporte: da guia de cima aos dois furos do garfo e de volta à guia de baixo, nas proporções da foto da pinça da UG2 (JL132013).
  const [fa, fb] = r.furosGarfo, noSuporte = (tang: number, rad: number) => naPinca(r.raioEfetivo + rad, tang, 0.0285);
  const barra = (p: V3, q: V3, larg: number): Forma => ({ tipo: 'caixa', centro: esc(soma(p, q), 0.5), ex: unit(sub(q, p)), dims: [norma(sub(q, p)) + 0.015, 0.009, larg] });
  g.push({
    id: 'freio.d.suporte', cor: '#8c8f94', explosao: soma(esc(Yl, 0.04), esc(c, 0.03)), rotulo: soma(noSuporte(fa[0], fa[1]), [0, lado * 0.02, 0]),
    formas: [barra(noSuporte(0.06, 0.005), noSuporte(fa[0], fa[1]), 0.022), barra(noSuporte(fa[0], fa[1]), noSuporte(fb[0], fb[1]), 0.024), barra(noSuporte(fb[0], fb[1]), noSuporte(-0.0126, -0.026), 0.017)],
  });
  g.push({
    id: 'freio.d.parafusos_pinca', cor: '#e0e3e8', explosao: esc(Yl, 0.17), rotulo: naPinca(r.raioEfetivo + fb[1], fb[0], 0.05),
    formas: r.furosGarfo.flatMap(([b, p]) => [
      { tipo: 'cilindro', centro: naPinca(r.raioEfetivo + p, b, 0.026), eixo: Y, raio: 0.004, comprimento: 0.034 },
      { tipo: 'cilindro', centro: naPinca(r.raioEfetivo + p, b, 0.0375), eixo: Y, raio: 0.0065, comprimento: 0.007 },
    ] as Forma[]),
  });

  const yPastilha = ed / 2 + ep / 2;
  g.push({
    id: 'freio.d.pistoes', cor: '#e8e8e8', explosao: soma(esc(Yl, 0.16), esc(c, 0.08)), rotulo: naPinca(rCorpo - 0.04, 0, 0.04),
    formas: [-1, 1].map((k) => ({ tipo: 'cilindro', centro: naPinca(r.raioEfetivo, k * 0.0186, ed / 2 + ep + 0.009), eixo: Y, raio: rPistao, comprimento: 0.018 }) as Forma),
  });
  // Altura radial da pastilha: a maior que cabe no disco centrada no raio efetivo (a borda da pastilha rente à do disco).
  const hPastilha = 2 * (r.raioDisco - r.raioEfetivo) - 0.001;
  const pastilha = (dy: number): Forma => ({ tipo: 'caixa', centro: naPinca(r.raioEfetivo, 0, dy), ex: c, dims: [hPastilha, ep, 0.088] });
  g.push({ id: 'freio.d.pastilha_pistao', cor: '#4d4031', explosao: soma(esc(Yl, 0.07), esc(c, 0.12)), rotulo: naPinca(r.raioEfetivo - 0.03, 0.05, yPastilha), formas: [pastilha(yPastilha)] });
  g.push({ id: 'freio.d.pastilha_fixa', cor: '#4d4031', explosao: soma(esc(Yl, -0.02), esc(c, 0.16)), rotulo: naPinca(r.raioEfetivo - 0.03, 0.05, -yPastilha), formas: [pastilha(-yPastilha)] });
  const rPino = r.raioEfetivo + 0.0148;
  g.push({
    id: 'freio.d.pino', cor: '#f0c419', explosao: soma(esc(Yl, 0.22), esc(c, 0.13)), rotulo: naPinca(rPino, -0.045, 0.04),
    formas: [{ tipo: 'cilindro', centro: naPinca(rPino, -0.042, 0.001), eixo: Y, raio: 0.0025, comprimento: 0.058 }],
  });
  g.push({
    id: 'freio.d.travas', cor: '#2fb08a', explosao: soma(esc(Yl, 0.28), esc(c, 0.15)), rotulo: naPinca(rPino + 0.01, -0.045, 0.045),
    formas: [-1, 1].map((k) => ({ tipo: 'toro', centro: naPinca(rPino, -0.042, 0.001 + k * 0.0275), eixo: t, raio: 0.006, secao: 0.0012 }) as Forma),
  });
  g.push({
    id: 'freio.d.mola', cor: '#2fb08a', explosao: esc(c, 0.22), rotulo: naPinca(r.raioDisco + 0.012, 0, 0),
    formas: [{ tipo: 'caixa', centro: naPinca(r.raioDisco + 0.003, 0, 0), ex: c, dims: [0.0012, 0.026, 0.03] }],
  });
  g.push({
    id: 'freio.d.sangrador', cor: '#f0c419', explosao: soma(esc(Yl, 0.1), esc(c, 0.2)), rotulo: naPinca(r.raioEfetivo + 0.04, 0.055, 0.02),
    formas: [{ tipo: 'cilindro', centro: naPinca(r.raioEfetivo + 0.0365, 0.047, 0.012), eixo: soma(esc(t, 0.894), esc(c, 0.447)), raio: 0.004, comprimento: 0.022 }],
  });
  const banjo = naPinca(r.raioEfetivo + 0.03, -0.0425, 0.006);
  g.push({
    id: 'freio.d.banjo', cor: '#d98c1f', explosao: soma(esc(Yl, 0.2), esc(c, 0.05)), rotulo: soma(banjo, [0, lado * 0.03, -0.02]),
    formas: [{ tipo: 'cilindro', centro: banjo, eixo: t, raio: 0.007, comprimento: 0.009 }],
  });

  // Disco e roda fônica, presos ao cubo.
  g.push({
    id: 'freio.d.disco', cor: '#a9b1bb', explosao: esc(Yl, 0.13), rotulo: comY(soma(A, esc(c, -r.raioDisco - 0.02)), yd),
    formas: [
      { tipo: 'anel', centro: comY(A, yd), eixo: Y, raioExt: r.raioDisco, raioInt: r.raioDisco - 0.042, espessura: ed, furos: 24 },
      { tipo: 'anel', centro: comY(A, yd - lado * 0.0003), eixo: Y, raioExt: r.raioDisco - 0.029, raioInt: 0.0465, espessura: 0.004, furos: 5 },
    ],
  });
  // A fônica vai por fora da aranha do disco, presa pelos mesmos cinco parafusos (prancha 31 da UG2, itens 7 a 9).
  const yFonica = yFora(0.00275);
  g.push({
    id: 'abs.fonica_d', cor: '#5a6270', explosao: esc(Yl, 0.07), rotulo: comY(soma(A, [0.03, 0, -rFonica - 0.02]), yFonica),
    formas: [{ tipo: 'anel', centro: comY(A, yFonica), eixo: Y, raioExt: rFonica, raioInt: rFonica - 0.0187, espessura: 0.002, furos: Math.round(valor('roda.d.fonica_dentes', s)) }],
  });

  // Sensor Hall de frente para as janelas da fônica, num bojo do pé do garfo à frente do eixo, com o cabo subindo até o ABS. O lugar é o do gerador (freio_d_ug2.py).
  const noDisco = (tang: number, radial: number, dy: number): V3 => comY(soma(A, soma(esc(t, tang), esc(c, radial))), yFora(dy)), pSensor = noDisco(0.0708, 0.005, 0.0148), saida = noDisco(0.0844, 0.005, 0.031);
  // Pelo lado de fora do tubo, entre ele e a mangueira, e por trás da mesa de baixo: caminho suposto, só para não atravessar nada.
  const noGarfo = (sobe: number, tras: number, fora: number): V3 => comY(soma(A, soma(esc(u, sobe), esc(atras, tras))), lado * (dg / 2 + fora));
  g.push({
    id: 'abs.sensor_d', cor: '#2a2a2a', explosao: soma(esc(Yl, -0.05), [0, 0, 0.05]), rotulo: soma(pSensor, [0, 0, 0.04]),
    formas: [
      { tipo: 'cilindro', centro: pSensor, eixo: Y, raio: 0.0045, comprimento: 0.02 },
      { tipo: 'tubo', pontos: [saida, noDisco(0.11, 0.008, 0.042), noGarfo(0.1, 0, 0.03), noGarfo(0.25, 0, 0.03), noGarfo(0.29, 0.03, 0.012), noGarfo(0.33, 0.05, -0.01), noGarfo(0.42, 0.077, 0.018), noGarfo(0.468, 0.0925, 0.01), noGarfo(0.52, 0.1, 0.002), [1.01, -0.068, 0.752], soma(r.abs, [0.06, -0.062, 0.036]), soma(r.abs, [0.05, 0.03, 0.034]), soma(r.abs, [0.02, 0.064, 0.022]), soma(r.abs, [-0.03, 0.062, 0.004]), ...naBoca(r.abs, 6).slice(1)], raio: 0.0025 },
    ],
  });

  // Mangueiras e presilha (roteamento do Anexo C, p. 126).
  const presilha = comY(soma(A, soma(esc(u, 0.25), esc(atras, 0.035))), (lado * dg) / 2 + lado * 0.02);
  g.push({
    id: 'freio.d.presilha', cor: '#222', explosao: esc(Yl, 0.06), rotulo: soma(presilha, [0.03, lado * 0.02, 0]),
    formas: [{ tipo: 'caixa', centro: presilha, ex: atras, dims: [0.03, 0.012, 0.03] }],
  });
  const noABS = ponta(r.abs, 'mestreD'), aPinca = ponta(r.abs, 'pincaD');   // a do guidão sai do bocal do cilindro, desce por fora do tubo do garfo e entra embaixo do tanque (caminho suposto)
  g.push({
    id: 'freio.d.mangueira_mestre_abs', cor: '#1d1f22', explosao: [0, 0, SOBE_MANGUEIRA / 1000], rotulo: [1.034, -0.138, 0.94],
    formas: [{ tipo: 'tubo', raio: 0.0045, pontos: [doMestre_(0, 51, -19), doMestre_(4, 51, -33), [1.037, -0.133, 0.98], [1.04, -0.14, 0.935], [1.02, -0.136, 0.89], [1.01, -0.118, 0.845], [1.01, -0.104, 0.812], [0.997, -0.104, 0.789], ...noABS.caminho.reverse()] }, noABS.olhal],
  });
  const fimBanjo: V3 = soma(banjo, esc(t, -0.0045));
  g.push({
    id: 'freio.d.mangueira_abs_pinca', cor: '#1d1f22', explosao: [0, 0, SOBE_MANGUEIRA / 1000], rotulo: comY(soma(A, soma(esc(u, 0.42), esc(atras, 0.05))), (lado * dg) / 2 + lado * 0.05),
    formas: [{
      tipo: 'tubo', raio: 0.0045, pontos: [
        ...aPinca.caminho, [1.016, -0.134, 0.757], [1.03, -0.142, 0.75], [1.065, -0.146, 0.725], [1.11, -0.142, 0.68],
        comY(soma(A, soma(esc(u, 0.4), esc(atras, 0.045))), (lado * dg) / 2 + lado * 0.02),
        presilha,
        naPinca(r.raioEfetivo + 0.075, 0.05, 0.02), naPinca(r.raioEfetivo + 0.07, -0.02, 0.01), naPinca(r.raioEfetivo + 0.045, -0.06, 0.006), fimBanjo,
      ],
    }, aPinca.olhal],
  });

  return g;
}

/** Caminho do fluido, na ordem, para a animação: [peça, fração do percurso total]. */
export const CAMINHO_FLUIDO = ['freio.d.mangueira_mestre_abs', 'freio.d.mangueira_abs_pinca'];
