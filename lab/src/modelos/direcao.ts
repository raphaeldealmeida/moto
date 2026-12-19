// Modelo "direcao" (E009): geometria de direção. Espelha ref/modelos/direcao.py.
// Referencial ISO local da roda dianteira: origem no contato com o solo (esterço zero), x para a frente, y esquerda, z cima.
// Roda fina e rígida (disco de raio R), moto em pé (inclinação zero), quadro rígido.

export interface GeoDirecao { caster: number; raio: number; trail: number }
type V = [number, number, number];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const norm = (a: V) => Math.sqrt(dot(a, a));

/** Offset do garfo: distância do eixo da roda ao eixo de direção. d = R·sen ε − t·cos ε. */
export function offset(g: GeoDirecao): number {
  return g.raio * Math.sin(g.caster) - g.trail * Math.cos(g.caster);
}

/** Gira v em volta do eixo unitário u pelo ângulo a (Rodrigues). */
function girar(v: V, u: V, a: number): V {
  return add(add(mul(v, Math.cos(a)), mul(cross(u, v), Math.sin(a))), mul(u, dot(u, v) * (1 - Math.cos(a))));
}

/**
 * Esterço δ (positivo vira para a esquerda) com a moto em pé.
 * queda: quanto a frente do quadro desce para o pneu continuar no chão (positivo = desce).
 * trailSolo: do contato até onde o eixo de direção fura o chão, na direção em que a roda aponta.
 * O eixo de direção fica sempre no plano da roda, então contato e ponto do eixo no chão estão na mesma linha da roda.
 * lateralContato: quanto o contato sai para o lado (em relação ao plano de simetria do quadro). anguloSolo: direção da roda no chão.
 */
export function esterco(g: GeoDirecao, delta: number) {
  const e = g.caster, R = g.raio;
  const G: V = [g.trail, 0, 0];
  const u: V = [-Math.sin(e), 0, Math.cos(e)];
  const W0: V = [0, 0, R];
  const Q = add(G, mul(u, dot(sub(W0, G), u)));
  const o = sub(W0, Q);
  const W = add(Q, girar(o, u, delta));
  const n = girar([0, 1, 0], u, delta);
  const zh: V = [0, 0, 1];
  const pz = sub(zh, mul(n, dot(zh, n)));
  const P = add(W, mul(pz, -R / norm(pz)));
  const queda = P[2];
  const rumo = (() => { const c = cross(n, zh); return mul(c, 1 / norm(c)); })();
  const s = queda / Math.cos(e);
  const Gd = sub(add(G, mul(u, s)), [0, 0, queda]);
  const Pd = sub(P, [0, 0, queda]);
  const d = sub(Gd, Pd);
  return {
    queda,
    trailSolo: dot(d, rumo),
    lateralContato: Pd[1],
    trailNormal: norm(cross(sub(Pd, Gd), u)),
    anguloSolo: Math.atan2(rumo[1], rumo[0]),
    contato: Pd as V,
    eixoNoSolo: Gd as V,
  };
}

/** Ângulo de esterço no chão (moto em pé): tan Δ = tan δ · cos ε. */
export function anguloNoSolo(caster: number, delta: number): number {
  return Math.atan(Math.tan(delta) * Math.cos(caster));
}

/** Raio de giro medido no contato dianteiro (bicicleta cinemática, sem escorregamento): R = L / sen Δ. */
export function raioDeGiro(L: number, caster: number, delta: number): number {
  return L / Math.sin(anguloNoSolo(caster, delta));
}

/** Esterço máximo que dá um raio de giro mínimo (inverso de raioDeGiro). */
export function estercoMaximo(L: number, caster: number, raioGiro: number): number {
  const solo = Math.asin(L / raioGiro);
  return Math.atan(Math.tan(solo) / Math.cos(caster));
}

/**
 * Mergulho: o garfo comprime c ao longo do próprio eixo e a traseira fica como está.
 * O quadro gira em volta do eixo traseiro (mesmo raio nas duas rodas) até a roda dianteira voltar ao chão.
 */
export function mergulho(g: GeoDirecao, L: number, c: number) {
  const vx = L - c * Math.sin(g.caster), vz = c * Math.cos(g.caster);
  const arfagem = Math.atan2(vz, vx);           // rad, nariz para baixo
  const caster = g.caster - arfagem;
  const d = offset(g);
  return {
    arfagem,
    caster,
    trail: (g.raio * Math.sin(caster) - d) / Math.cos(caster),
    entreEixos: Math.hypot(vx, vz),
  };
}

/** Compressão do garfo numa desaceleração a (m/s²): carga extra na frente ÷ rigidez, limitada ao curso. */
export function compressaoFrenagem(rigidez: number, massa: number, h: number, L: number, a: number, curso: number): number {
  return Math.min(Math.max((massa * a * h) / L / rigidez, 0), curso);
}
