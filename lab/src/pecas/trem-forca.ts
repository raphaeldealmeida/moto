// Geometria L1/L2 do trem de força, do pistão ao pneu traseiro, gerada a partir dos fatos (F5).
// Referencial ISO 8855: x para a frente a partir do contato traseiro, y para a esquerda, z para cima. Metros.
// Tudo é desenhado na posição de θ = 0 (pistão no PMS); a página gira cada eixo em volta do seu centro.
import { valor, type Subst } from '../parametros';
import { geometriaEmbreagem } from './embreagem';
import { comY, esc, soma, sub, norma, unit, type Forma, type Geometria, type V3 } from './freio-d';

const Y: V3 = [0, 1, 0];
const noPlano = (p: V3, ang: number, d: number): V3 => [p[0] + d * Math.cos(ang), p[1], p[2] + d * Math.sin(ang)];
/** Gira um vetor do plano xz em volta de +y (positivo: o que está em cima vai para a frente, como a roda andando). */
export const girarY = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
/** Raio primitivo de uma roda dentada de corrente. */
export const raioCoroa = (passo: number, dentes: number) => passo / (2 * Math.sin(Math.PI / dentes));

export interface RefTrem {
  eixoTraseiro: V3; pinhao: V3; eixoEntrada: V3; virabrequim: V3; cilindro: V3; ladoCorrente: number;
  /** Pivô da balança: comprimento e ângulo lidos nas fotos do giro da UG2 (P111, docs/lotes/cambio-corrente-p121.md). */
  pivo: V3;
  rPinhao: number; rCoroa: number; yCorrente: number; manivela: number; biela: number;
  zEntrada: number[]; zSaida: number[]; distCambio: number; distPrimaria: number;
  yPares: number[]; yPrimaria: number;
}

// Constantes de arranjo (só posicionam as peças no desenho; não entram em conta nenhuma).
/** Ângulo (rad) do eixo de saída (o do pinhão) para o de entrada: à frente e 27° abaixo. Lido no câmbio aberto e no motor solto do manual da FI ABS, pelo fundo do cárter (P121, docs/lotes/cambio-corrente-p121.md). */
export const ANG_CAMBIO = -0.47;
/** Lugar de cada marcha (1ª a 6ª) no eixo, contado do lado oposto ao pinhão: a fila é 1ª, 6ª, 4ª, 3ª, 5ª, 2ª
 *  (foto do eixo de saída numerado no manual de serviço da versão a carburador, p. 9-28). */
const LUGAR_MARCHA = [0, 5, 3, 2, 4, 1];

export function refTrem(s: Subst = {}): RefTrem {
  const Rt = valor('pneu.t.raio', s);
  const C = valor('trans.distancia_pinhao_coroa', s);
  const beta = valor('trans.angulo_balanca', s);
  const lc = Math.sign(valor('trans.lado_corrente', s)) || 1;
  const passo = valor('corrente.passo', s);
  const eixoTraseiro: V3 = [0, 0, Rt];
  const pinhao = noPlano(eixoTraseiro, beta, C);
  const distCambio = valor('trans.distancia_eixos_cambio', s);
  const distPrimaria = valor('trans.distancia_primaria', s);
  const eixoEntrada = noPlano(pinhao, ANG_CAMBIO, distCambio);
  // Virabrequim (P116): a altura é a lida nas fotos; para a frente, a distância das engrenagens da primária a partir do eixo de entrada.
  const sobe = Math.max(-0.99, Math.min(0.99, (valor('motor.virabrequim_altura', s) - eixoEntrada[2]) / distPrimaria));
  const virabrequim = noPlano(eixoEntrada, Math.asin(sobe), distPrimaria);
  const phi = valor('motor.inclinacao_cilindro', s);
  const zEntrada = [1, 2, 3, 4, 5, 6].map((i) => valor(`trans.marcha${i}_z_entrada`, s));
  const zSaida = [1, 2, 3, 4, 5, 6].map((i) => valor(`trans.marcha${i}_z_saida`, s));
  return {
    eixoTraseiro, pinhao, eixoEntrada, virabrequim, ladoCorrente: lc,
    pivo: noPlano(eixoTraseiro, valor('balanca.angulo_pivo', s), valor('balanca.comprimento', s)),
    cilindro: [Math.sin(phi), 0, Math.cos(phi)],
    rPinhao: raioCoroa(passo, valor('trans.z_pinhao', s)),
    rCoroa: raioCoroa(passo, valor('trans.z_coroa', s)),
    yCorrente: lc * 0.101,   // do meio da moto ao meio da corrente: pelos pinos dela nas fotos do giro (P111)
    manivela: valor('motor.curso', s) / 2,
    biela: valor('motor.biela', s),
    zEntrada, zSaida, distCambio, distPrimaria,
    yPares: LUGAR_MARCHA.map((l) => lc * (l - 2.5) * 0.017),
    yPrimaria: -lc * 0.067,   // P135: o mais para dentro que a roda e a guia da corrente do comando (59 a 60 mm do meio), atrás dela, deixam. Era 0,075, sem fonte
  };
}

/** Pino do pistão e moente para o ângulo θ do virabrequim (θ = 0 no PMS). */
export function bielaEm(r: RefTrem, theta: number) {
  const e = r.cilindro, rm = r.manivela, l = r.biela;
  const s = rm * Math.cos(theta) + Math.sqrt(l * l - rm * rm * Math.sin(theta) ** 2);
  return { moente: soma(r.virabrequim, esc(girarY(e, theta), rm)), pino: soma(r.virabrequim, esc(e, s)), s };
}

/** Trajeto da corrente (laço aberto em volta do pinhão e da coroa), amostrado ~a cada 5 mm. */
export function trajetoCorrente(r: RefTrem): V3[] {
  const A = r.eixoTraseiro, P = r.pinhao;
  const d = sub(P, A), C = norma(d);
  const ang = Math.atan2(d[2], d[0]);                  // direção coroa → pinhão, no plano xz
  const psi = Math.asin((r.rCoroa - r.rPinhao) / C);
  // Normal comum das tangentes externas: (P − A)·n = rCoroa − rPinhao.
  const topo = ang + Math.PI / 2 - psi, baixo = ang - Math.PI / 2 + psi;
  const em = (c: V3, rr: number, a: number): V3 => [c[0] + rr * Math.cos(a), r.yCorrente, c[2] + rr * Math.sin(a)];
  const passo = 0.005;
  const arco = (c: V3, rr: number, a0: number, a1: number): V3[] => {
    const k = Math.max(2, Math.ceil((Math.abs(a1 - a0) * rr) / passo));
    return Array.from({ length: k }, (_, i) => em(c, rr, a0 + ((a1 - a0) * i) / k));
  };
  const reta = (a: V3, b: V3): V3[] => {
    const k = Math.max(2, Math.ceil(norma(sub(b, a)) / passo));
    return Array.from({ length: k }, (_, i) => soma(a, esc(sub(b, a), i / k)));
  };
  return [
    ...reta(em(A, r.rCoroa, topo), em(P, r.rPinhao, topo)),   // trecho de cima (o que puxa)
    ...arco(P, r.rPinhao, topo, baixo),                        // pela frente do pinhão
    ...reta(em(P, r.rPinhao, baixo), em(A, r.rCoroa, baixo)),  // trecho de baixo (frouxo)
    ...arco(A, r.rCoroa, baixo, topo - 2 * Math.PI),           // por trás da coroa
  ];
}

/** Comprimento do trajeto (m), para conferir com o número de elos. */
export function comprimentoTrajeto(pts: V3[]): number {
  let L = 0;
  for (let i = 0; i < pts.length; i++) L += norma(sub(pts[(i + 1) % pts.length], pts[i]));
  return L;
}

/** Comprimento teórico da corrente para a distância entre centros (fórmula clássica, em elos). */
export function elosParaDistancia(C: number, passo: number, z1: number, z2: number): number {
  const x = C / passo;
  return 2 * x + (z1 + z2) / 2 + (z2 - z1) ** 2 / (4 * Math.PI ** 2 * x);
}

export function geometriaTrem(s: Subst = {}): Geometria[] {
  const r = refTrem(s);
  const lc = r.ladoCorrente;
  const Rt = valor('pneu.t.raio', s);
  const D = valor('motor.diametro', s);
  const e = r.cilindro;
  const K = r.virabrequim, I = r.eixoEntrada, O = r.pinhao, A = r.eixoTraseiro;
  const g: Geometria[] = [];
  const eixoY = (c: V3, y0: number, y1: number, raio: number): Forma => ({ tipo: 'cilindro', centro: comY(c, (y0 + y1) / 2), eixo: Y, raio, comprimento: Math.abs(y1 - y0) });

  // Roda traseira, eixo e balança.
  const rAro = 0.2159;
  const raios: Forma[] = Array.from({ length: 10 }, (_, i) => {
    const a = (i * 2 * Math.PI) / 10; const d: V3 = [Math.cos(a), 0, Math.sin(a)];
    return { tipo: 'caixa', centro: soma(A, esc(d, (0.055 + rAro) / 2)), ex: d, dims: [rAro - 0.055, 0.02, 0.024] } as Forma;
  });
  g.push({
    id: 'roda.t', cor: '#3a3f47', explosao: [-0.3, 0, 0], rotulo: soma(A, [-0.05, 0, Rt]),
    formas: [
      { tipo: 'toro', centro: A, eixo: Y, raio: (rAro + Rt) / 2, secao: (Rt - rAro) / 2 },
      { tipo: 'toro', centro: A, eixo: Y, raio: rAro, secao: 0.012 },
      eixoY(A, -0.065, 0.065, 0.055),
      ...raios,
    ],
  });
  g.push({ id: 'roda.t.eixo', cor: '#9aa3ad', explosao: [0, -lc * 0.3, 0], rotulo: comY(A, -lc * 0.15), formas: [eixoY(A, -0.17, 0.17, 0.0075)] });
  const pivo = r.pivo, Lb = norma(sub(pivo, A)), ub = unit(sub(pivo, A));
  // Cada braço em quatro trechos: rente à corrente no pivô, por fora dela e da coroa perto da roda (P111, docs/lotes/cambio-corrente-p121.md).
  const BRACO: [number, number, number][] = [[-0.05, 0.14, 0.136], [0.14, 0.31, 0.116], [0.31, 0.45, 0.104], [0.45, Lb + 0.023, 0.098]];
  g.push({
    id: 'quadro.balanca', cor: '#8a919b', contexto: true, explosao: [0, 0, 0], rotulo: soma(esc(soma(A, pivo), 0.5), [0, 0, 0.06]),
    formas: [1, -1].flatMap((sy) => BRACO.map(([a, b, y]) => ({ tipo: 'caixa', centro: comY(soma(A, esc(ub, (a + b) / 2)), sy * y), ex: ub, dims: [b - a, 0.03, 0.056] }) as Forma)),
  });

  // Coroa, corrente e pinhão.
  g.push({
    id: 'trans.coroa', cor: '#c9a227', explosao: [-0.06, lc * 0.12, 0], rotulo: soma(comY(A, r.yCorrente), [-0.02, 0, r.rCoroa + 0.03]),
    formas: [{ tipo: 'engrenagem', centro: comY(A, r.yCorrente), eixo: Y, raio: r.rCoroa, dentes: valor('trans.z_coroa', s), largura: 0.006, furo: 0.04 }],
  });
  g.push({
    id: 'trans.corrente', cor: '#5b6170', explosao: [0, lc * 0.18, 0], rotulo: soma(esc(soma(A, O), 0.5), [0, r.yCorrente, r.rCoroa * 0.62]),
    formas: [{ tipo: 'tubo', pontos: trajetoCorrente(r), raio: 0.0045, fechado: true }],
  });
  g.push({
    id: 'trans.pinhao', cor: '#c9a227', explosao: [0, lc * 0.12, 0], rotulo: soma(comY(O, r.yCorrente), [0.02, 0, -0.06]),
    formas: [{ tipo: 'engrenagem', centro: comY(O, r.yCorrente), eixo: Y, raio: r.rPinhao, dentes: valor('trans.z_pinhao', s), largura: 0.008, furo: 0.008 }],
  });

  // Câmbio: os seis pares sempre engrenados; raios primitivos de cada par somam a distância entre os eixos.
  const parRaio = (i: number) => {
    const za = r.zEntrada[i], zb = r.zSaida[i];
    return { entrada: (r.distCambio * za) / (za + zb), saida: (r.distCambio * zb) / (za + zb) };
  };
  g.push({
    id: 'cambio.eixo_entrada', cor: '#7b8fa6', explosao: [0.05, 0, 0.12], rotulo: soma(comY(I, -lc * 0.09), [0, 0, 0.05]),
    formas: [
      eixoY(I, r.yPrimaria - lc * 0.046, lc * 0.06, 0.009),   // termina logo depois da porca do cubo
      ...r.yPares.map((y, i) => ({ tipo: 'engrenagem', centro: comY(I, y), eixo: Y, raio: parRaio(i).entrada, dentes: r.zEntrada[i], largura: 0.012, furo: 0.01 }) as Forma),
    ],
  });
  g.push({
    id: 'cambio.eixo_saida', cor: '#5f7590', explosao: [-0.04, 0, -0.1], rotulo: soma(comY(O, -lc * 0.07), [0, 0, -0.06]),
    formas: [
      eixoY(O, -lc * 0.06, r.yCorrente + lc * 0.012, 0.01),
      ...r.yPares.map((y, i) => ({ tipo: 'engrenagem', centro: comY(O, y), eixo: Y, raio: parRaio(i).saida, dentes: r.zSaida[i], largura: 0.012, furo: 0.011 }) as Forma),
    ],
  });

  // Primária e embreagem, do lado oposto à corrente.
  const zpm = valor('trans.z_primaria_motora', s), zpv = valor('trans.z_primaria_movida', s);
  const rpm = (r.distPrimaria * zpm) / (zpm + zpv);
  g.push(...geometriaEmbreagem(r, s));
  g.push({
    id: 'trans.primaria_motora', cor: '#c9a227', explosao: [0, -lc * 0.09, 0], rotulo: soma(comY(K, r.yPrimaria), [0.03, 0, -0.04]),
    formas: [{ tipo: 'engrenagem', centro: comY(K, r.yPrimaria), eixo: Y, raio: rpm, dentes: zpm, largura: 0.012, furo: 0.006 }],
  });

  // Virabrequim, biela, pistão.
  const { moente, pino } = bielaEm(r, 0);
  g.push({
    id: 'motor.virabrequim', cor: '#9aa3ad', explosao: [0, 0, 0], rotulo: soma(K, [0.05, 0, -0.04]),
    formas: [
      eixoY(K, r.yPrimaria - lc * 0.01, -r.yPrimaria + lc * 0.02, 0.011),
      eixoY(K, 0.014, 0.028, 0.05), eixoY(K, -0.028, -0.014, 0.05),
      eixoY(moente, -0.016, 0.016, 0.011),
    ],
  });
  const vB = sub(pino, moente);
  g.push({
    id: 'motor.biela', cor: '#d0d4da', explosao: esc(e, 0.1), rotulo: soma(esc(soma(moente, pino), 0.5), [0.03, 0, 0]),
    formas: [
      { tipo: 'caixa', centro: esc(soma(moente, pino), 0.5), ex: unit(vB), dims: [norma(vB), 0.012, 0.016] },
      eixoY(moente, -0.009, 0.009, 0.017), eixoY(pino, -0.009, 0.009, 0.01),
    ],
  });
  g.push({
    id: 'motor.pistao', cor: '#e8e8e8', explosao: esc(e, 0.2), rotulo: soma(pino, esc(e, 0.06)),
    formas: [{ tipo: 'cilindro', centro: soma(pino, esc(e, 0.012)), eixo: e, raio: D / 2, comprimento: 0.045 }],
  });
  const topoCil = soma(K, esc(e, r.manivela + r.biela + 0.05));
  g.push({
    id: 'motor.cilindro', cor: '#8a919b', contexto: true, explosao: esc(e, 0.32), rotulo: soma(topoCil, esc(e, 0.08)),
    formas: [
      { tipo: 'cilindro', centro: soma(K, esc(e, r.manivela + r.biela - 0.01)), eixo: e, raio: D / 2 + 0.012, comprimento: 0.13 },
      { tipo: 'caixa', centro: soma(topoCil, esc(e, 0.03)), ex: unit(girarY(e, Math.PI / 2)), dims: [0.15, 0.2, 0.09] },
    ],
  });
  g.push({
    id: 'motor.carcaca', cor: '#8a919b', contexto: true, explosao: [0, 0, 0], rotulo: soma(K, [0.02, 0, -0.12]),
    formas: [{ tipo: 'caixa', centro: soma(esc(soma(K, O), 0.5), [0.01, lc * 0.003, 0.0]), ex: unit(sub(K, O)), dims: [norma(sub(K, O)) + 0.16, 0.214, 0.17] },
      { tipo: 'caixa', centro: [K[0] - 0.045, lc * 0.003, K[2] - 0.11], ex: [1, 0, 0], dims: [0.23, 0.214, 0.07] }],   // o fundo, onde ficam o filtro, a tela e a bomba do óleo (P106 e P121); tamanho suposto
  });
  return g;
}
