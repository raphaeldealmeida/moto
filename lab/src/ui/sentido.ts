// De onde a força vem, por onde passa e para onde vai (uma fita com ponta), e para que lado cada peça gira (um arco fino em volta dela). Serve a qualquer sistema.
// O que uma peça cobre aparece mais fraco, como num desenho técnico: a fita parece correr sobre a peça e por dentro dela. Milímetros, no referencial do grupo que a leva.
import * as THREE from 'three';
import type { P3 } from './sistema/definicao';

const RESERVA = 4800;
/** Uma fita chata e as pontas dela, refeitas a cada quadro. `fraca`: quanto se vê do que está coberto. */
export function fita(pai: THREE.Object3D, fraca: number) {
  const pos = new THREE.BufferAttribute(new Float32Array(RESERVA * 3), 3), cor = new THREE.BufferAttribute(new Float32Array(RESERVA * 3), 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', pos); geo.setAttribute('color', cor);
  const mat = (depthTest: boolean) => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest, depthWrite: false, side: THREE.DoubleSide }), mats = [mat(false), mat(true)], malhas = mats.map((m, i) => { const x = new THREE.Mesh(geo, m); x.frustumCulled = false; x.renderOrder = 7 + i; x.visible = false; pai.add(x); return x; });
  let n = 0, op = 0; const c = new THREE.Color();
  const v = (p: THREE.Vector3) => { if (n >= RESERVA) return; pos.setXYZ(n, p.x / 1000, p.y / 1000, p.z / 1000); cor.setXYZ(n, c.r, c.g, c.b); n++; }, tri = (a: THREE.Vector3, b: THREE.Vector3, d: THREE.Vector3) => { v(a); v(b); v(d); };
  return {
    comeca() { n = 0; }, pinta(x: THREE.ColorRepresentation) { c.set(x); }, tri,
    /** Uma tira pelos pontos `p`, com o lado `l` e meia largura `w` em cada um. */
    tira(p: THREE.Vector3[], l: THREE.Vector3[], w: (i: number) => number) { for (let i = 1; i < p.length; i++) { const q = (j: number, s: number) => p[j].clone().addScaledVector(l[j], s * w(j)), a = q(i - 1, 1), b = q(i - 1, -1), d = q(i, 1), e = q(i, -1); tri(a, b, d); tri(d, b, e); } },
    mostra(quer: boolean, dt: number, quente: boolean) { op = quente ? +quer : Math.max(0, Math.min(1, op + (quer ? dt : -dt) / 0.25)); malhas.forEach((m, i) => { m.visible = op > 0.02; mats[i].opacity = op * (i ? 1 : fraca); }); geo.setDrawRange(0, n); pos.needsUpdate = cor.needsUpdate = true; },
  };
}
export type Fita = ReturnType<typeof fita>;
const V = (p: P3) => new THREE.Vector3(...p);

/** O caminho com os cantos arredondados, em passos de uns 3 mm. */
export function arredonda(cantos: P3[], raio = 9): THREE.Vector3[] {
  const out = [V(cantos[0])], reto = (b: THREE.Vector3) => { const a = out.at(-1)!, m = Math.max(1, Math.round(a.distanceTo(b) / 4)), de = a.clone(); for (let i = 1; i <= m; i++) out.push(de.clone().lerp(b, i / m)); };
  for (let i = 1; i < cantos.length - 1; i++) { const c = V(cantos[i]), a = V(cantos[i - 1]).sub(c), b = V(cantos[i + 1]).sub(c), r = Math.min(raio, a.length() / 2, b.length() / 2), p = c.clone().add(a.setLength(r)), q = c.clone().add(b.setLength(r)); reto(p); for (let k = 1; k <= 6; k++) { const t = k / 6; out.push(p.clone().multiplyScalar((1 - t) ** 2).addScaledVector(c, 2 * t * (1 - t)).addScaledVector(q, t * t)); } }
  reto(V(cantos.at(-1)!)); return out;
}
/** Desenha a fita da força até `ate` (mm do começo), virada para quem olha (`olho`: direção da câmera), com a ponta na frente e um sinal de direção em cada lugar de `sinais` (mm). `borda`: a cor do contorno. */
export function porForca(f: Fita, pontos: THREE.Vector3[], ate: number, olho: THREE.Vector3, sinais: number[], cor: number, meia = 2.3, borda = 0x4a3a00) {
  f.comeca(); const PONTA = meia * 4.6, d = [0]; for (let i = 1; i < pontos.length; i++) d.push(d[i - 1] + pontos[i].distanceTo(pontos[i - 1])); const L = Math.min(ate, d.at(-1)!); if (L < PONTA * 1.4) return;
  const em = (s: number) => { s = Math.max(0, Math.min(d.at(-1)!, s)); let i = 1; while (i < d.length - 1 && d[i] < s) i++; const p = pontos[i - 1].clone().lerp(pontos[i], (s - d[i - 1]) / (d[i] - d[i - 1])), t = pontos[i].clone().sub(pontos[i - 1]).normalize(); return { p, t, l: new THREE.Vector3().crossVectors(t, olho).normalize() }; };
  const fim = Math.max(0, L - PONTA), corpo: ReturnType<typeof em>[] = []; for (let s = 0; s < fim; s += 3) corpo.push(em(s)); corpo.push(em(fim)); const p = corpo.map((x) => x.p), l = corpo.map((x) => x.l), b = em(fim), t = em(L), cauda = (i: number) => Math.min(1, 0.35 + i / 6);
  const cabeca = (x: number) => f.tri(b.p.clone().addScaledVector(b.t, -x).addScaledVector(b.l, meia * 2.3 + x * 1.7), b.p.clone().addScaledVector(b.t, -x).addScaledVector(b.l, -meia * 2.3 - x * 1.7), t.p.clone().addScaledVector(t.t, x * 2));
  f.pinta(borda); f.tira(p, l, (i) => (meia + 0.8) * cauda(i)); cabeca(0.8); f.pinta(cor); f.tira(p, l, (i) => meia * cauda(i)); cabeca(0);
  f.pinta(borda); for (const s of sinais) if (s < fim - 6) { const a = em(s - 2.2), z = em(s + 2.6); f.tri(a.p.clone().addScaledVector(a.l, meia * 0.78), a.p.clone().addScaledVector(a.l, -meia * 0.78), z.p); }
}
/** Um arco em volta do centro `c` (Y, Z), no plano X = `x`, de `a0` até `a0 + anda` (rad; 0 é o Y do grupo, cresce para o Z dele), com ponta. `cresce`: o raio aumenta a cada volta, para uma volta não cobrir a outra. `deitado`: a fita fica como um pneu em volta da engrenagem, para quem olha de cima, e não na face dela. */
export function porArco(f: Fita, c: readonly number[], x: number, raio: number, a0: number, anda: number, cor: number, borda: number, { meia = 1.1, cresce = 0, cauda = true, deitado = false } = {}) {
  const s = Math.sign(anda) || 1, T = Math.abs(anda), ponta = Math.min(T * 0.7, (meia * 4.4) / raio), corpo = T - ponta; if (T * raio < 1.5) return;
  const r = (t: number) => raio + (cresce * t) / (2 * Math.PI), em = (t: number, lado = 0) => { const a = a0 + s * t, R = r(t) + (deitado ? 0 : lado); return new THREE.Vector3(x + (deitado ? lado : 0), c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)); }, m = Math.max(3, Math.ceil(corpo / 0.09)), p: THREE.Vector3[] = [], l: THREE.Vector3[] = [];
  for (let i = 0; i <= m; i++) { const t = (corpo * i) / m, a = a0 + s * t; p.push(em(t)); l.push(deitado ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, Math.cos(a), Math.sin(a))); } const w = (i: number) => (cauda ? 0.25 + (0.75 * i) / m : 1), cabeca = (e: number) => f.tri(em(corpo - e / raio, meia * 2.4 + e * 1.6), em(corpo - e / raio, -meia * 2.4 - e * 1.6), em(T + (e * 2) / raio));
  f.pinta(borda); f.tira(p, l, (i) => meia * w(i) + 0.55); cabeca(0.55); f.pinta(cor); f.tira(p, l, (i) => meia * w(i)); cabeca(0);
}
