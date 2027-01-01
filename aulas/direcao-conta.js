// Contas da aula 17, em JavaScript puro porque as aulas não têm build.
// Cópias conferidas em lab/test/aula-quadro.test.ts: o esterço é o de lab/src/modelos/direcao.ts (E009) e as matrizes são as de
// lab/src/modelos/whipple.ts com os parâmetros da NS200 (E008). Se um fato mudar, o teste acusa e estes números têm de ser refeitos.

export const RAD = Math.PI / 180;
/** Cáster e trail: manual de serviço da carburada (26° e 85 mm), garfo convencional. Raio: pneu 100/80-17, calculado. */
export const GEO = { caster: 0.4538, raio: 0.2959, trail: 0.085 };
/** Batente: calculado pelo raio mínimo de giro de 2,5 m (E009), não medido. */
export const BATENTE = 0.6264;

const soma = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vezes = (a, k) => a.map((x) => x * k);
/** Gira v em volta do eixo unitário u pelo ângulo a. */
export const girar = (v, u, a) => soma(soma(vezes(v, Math.cos(a)), vezes(cruz(u, v), Math.sin(a))), vezes(u, dot(u, v) * (1 - Math.cos(a))));
export const eixoDirecao = (g = GEO) => [-Math.sin(g.caster), 0, Math.cos(g.caster)];
export const offset = (g = GEO) => g.raio * Math.sin(g.caster) - g.trail * Math.cos(g.caster);

/** Esterço δ (positivo: esquerda), moto em pé. x para a frente, y para a esquerda, z para cima; origem no toque do pneu com a roda reta. */
export function esterco(delta, g = GEO) {
  const G = [g.trail, 0, 0], u = eixoDirecao(g), W0 = [0, 0, g.raio], Q = soma(G, u, dot(soma(W0, G, -1), u));
  const W = soma(Q, girar(soma(W0, Q, -1), u, delta)), n = girar([0, 1, 0], u, delta), pz = soma([0, 0, 1], n, -n[2]);
  const P = soma(W, pz, -g.raio / Math.hypot(...pz)), queda = P[2], c = cruz(n, [0, 0, 1]), rumo = vezes(c, 1 / Math.hypot(...c));
  const eixo = soma(soma(G, u, queda / Math.cos(g.caster)), [0, 0, queda], -1), contato = soma(P, [0, 0, queda], -1);
  return { queda, contato, eixo, trail: dot(soma(eixo, contato, -1), rumo), noChao: Math.atan2(rumo[1], rumo[0]) };
}

/** Matrizes M, C1, K0 e K2 do modelo de Whipple (Meijaard e outros, 2007). 't': com trail; 'g': com o giro das rodas; '-': sem os dois. */
export const MATRIZES = {
  tg: { M: [[144.224010916, 7.089053553], [7.089053553, 1.192183092]], C1: [[0, 81.267063491], [-1.391207223, 7.220061184]], K0: [[-167.74, -9.776041052], [-9.776041052, -4.285660806]], K2: [[0, 112.684060199], [0, 6.837283509]] },
  t: { M: [[144.224010916, 7.089053553], [7.089053553, 1.192183092]], C1: [[0, 79.875856268], [0, 7.220061184]], K0: [[-167.74, -9.776041052], [-9.776041052, -4.285660806]], K2: [[0, 110.610898643], [0, 6.446504626]] },
  g: { M: [[144.224010916, 1.925621424], [1.925621424, 0.836568691]], C1: [[0, 71.688918374], [-1.214988491, 2.581851576]], K0: [[-167.74, -2.878791444], [-2.878791444, -1.262016351]], K2: [[0, 112.684060199], [0, 2.289107896]] },
  '-': { M: [[144.224010916, 1.925621424], [1.925621424, 0.836568691]], C1: [[0, 70.473929883], [0, 2.581851576]], K0: [[-167.74, -2.878791444], [-2.878791444, -1.262016351]], K2: [[0, 110.610898643], [0, 1.898329013]] },
};
/** Faixa em que a moto se endireita sozinha, em m/s (faixaEstavel do E008); null: em nenhuma velocidade até 45 m/s. */
export const FAIXAS = { tg: [6.769879, 11.618456], t: null, g: [4.905763, 5.786089], '-': null };
export const chaveEq = (trail, giro) => `${trail ? 't' : ''}${giro ? 'g' : ''}` || '-';

/** Piloto de mentira, inventado para a aula: vira o guidão para o lado da queda. Não é medida de ninguém. */
const PILOTO = { kp: 400, kd: 120, ka: 60, kz: 20 };
const G0 = 9.80665, ENTRE = 1.363;

/**
 * Empurrão que deixa a moto inclinada de phi0 (positivo: direita). Devolve amostras a cada 20 ms: inclinação e esterço (positivo: direita),
 * avanço x, desvio lateral y (positivo: esquerda) e rumo. Para quando passa de 45°: dali em diante a conta não vale e a moto caiu.
 */
export function empurrao({ v, trail = true, giro = true, piloto = false, phi0 = 5 * RAD, T = 6 }) {
  const m = MATRIZES[chaveEq(trail, giro)], D = m.M[0][0] * m.M[1][1] - m.M[0][1] * m.M[1][0], h = 0.002, out = [];
  const f = ([a, d, da, dd]) => {
    const K = (i, j) => G0 * m.K0[i][j] + v * v * m.K2[i][j], tq = piloto ? PILOTO.kp * a + PILOTO.kd * da - PILOTO.ka * d - PILOTO.kz * dd : 0;
    const r0 = -v * (m.C1[0][0] * da + m.C1[0][1] * dd) - K(0, 0) * a - K(0, 1) * d, r1 = tq - v * (m.C1[1][0] * da + m.C1[1][1] * dd) - K(1, 0) * a - K(1, 1) * d;
    return [da, dd, (m.M[1][1] * r0 - m.M[0][1] * r1) / D, (m.M[0][0] * r1 - m.M[1][0] * r0) / D];
  };
  let y = [phi0, 0, 0, 0], px = 0, py = 0, rumo = 0, caiu = false;
  for (let i = 0; i <= T / h; i++) {
    if (i % 10 === 0) out.push({ t: i * h, phi: y[0], delta: y[1], x: px, y: py, rumo });
    if (Math.abs(y[0]) > 45 * RAD) { caiu = true; break; }
    const k = (w, j, s) => w.map((a, q) => a + s * j[q]), a = f(y), b = f(k(y, a, h / 2)), c = f(k(y, b, h / 2)), d = f(k(y, c, h));
    y = y.map((w, q) => w + h / 6 * (a[q] + 2 * b[q] + 2 * c[q] + d[q]));
    rumo -= v * y[1] * Math.cos(GEO.caster) / ENTRE * h; px += v * Math.cos(rumo) * h; py += v * Math.sin(rumo) * h;
  }
  const fim = out[out.length - 1];
  return { s: out, caiu, endireitou: !caiu && Math.abs(fim.phi) < Math.abs(phi0) * 0.3, fim: fim.phi };
}
