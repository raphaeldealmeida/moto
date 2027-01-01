// Lê os GLB do site sem navegador e tira de uma malha um modelo simples: cilindros, anéis e caixas do mesmo tamanho.
// @ts-expect-error: os testes rodam em Node, sem @types/node instalado
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import type { Forma, V3 } from '../../src/pecas/freio-d';
import { malha } from '../../src/ui/tres';
import { montarSoltas, sistemaDe } from '../../src/ui/pecas-soltas';

const lidos = new Map<string, Map<string, THREE.BufferGeometry>>();
export function lerGlb(arquivo: string): Map<string, THREE.BufferGeometry> {
  const antes = lidos.get(arquivo); if (antes) return antes;
  const b = readFileSync(new URL(`../../public/${arquivo}`, import.meta.url)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n).toString()), bin = 28 + n, r = new Map<string, THREE.BufferGeometry>();
  const ler = (i: number) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType as 5126]!, de = b.byteOffset + bin + (v.byteOffset ?? 0) + (a.byteOffset ?? 0), k = a.count * (a.type === 'VEC3' ? 3 : 1); if (v.byteStride && v.byteStride !== 12) throw new Error('intercalado'); return new T(b.buffer.slice(de, de + k * T.BYTES_PER_ELEMENT)); };
  for (const no of j.nodes) { if (no.mesh === undefined) continue; const p = j.meshes[no.mesh].primitives[0], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(ler(p.attributes.POSITION), 3)); g.setIndex(new THREE.BufferAttribute(ler(p.indices), 1)); r.set(no.name, g); }
  lidos.set(arquivo, r); return r;
}
/** As malhas da ficha, no lugar delas, como a página as monta. */
export async function montada(arquivo: string, partes: string[], naMoto = false) { const g = montarSoltas(await sistemaDe(arquivo), partes, arquivo.endsWith('.glb') ? lerGlb(arquivo) : new Map(), naMoto); g.updateMatrixWorld(true); return g; }

/** Triângulos (na cena, m) de cada pedaço solto de uma malha. */
function pedacos(m: THREE.Mesh): Float64Array[] {
  const p = m.geometry.getAttribute('position'), idx = m.geometry.getIndex()!, chave = new Map<string, number>(), de = new Int32Array(p.count), pai: number[] = [], v = new THREE.Vector3(), pos: number[] = [];
  for (let i = 0; i < p.count; i++) { const k = `${Math.round(p.getX(i) * 2e5)},${Math.round(p.getY(i) * 2e5)},${Math.round(p.getZ(i) * 2e5)}`; let q = chave.get(k); if (q === undefined) { q = pai.length; chave.set(k, q); pai.push(q); v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); pos.push(v.x, v.y, v.z); } de[i] = q; }
  const raiz = (x: number) => { while (pai[x] !== x) x = pai[x] = pai[pai[x]]; return x; };
  for (let t = 0; t < idx.count; t += 3) { const a = raiz(de[idx.getX(t)]); pai[raiz(de[idx.getX(t + 1)])] = a; pai[raiz(de[idx.getX(t + 2)])] = a; }
  const por = new Map<number, number[]>();
  for (let t = 0; t < idx.count; t += 3) { const r = raiz(de[idx.getX(t)]); let l = por.get(r); if (!l) por.set(r, l = []); for (let k = 0; k < 3; k++) { const q = de[idx.getX(t + k)] * 3; l.push(pos[q], pos[q + 1], pos[q + 2]); } }
  return [...por.values()].map((l) => Float64Array.from(l));
}
const caixaDe = (t: Float64Array) => { const b = new THREE.Box3(); for (let i = 0; i < t.length; i += 3) b.expandByPoint(new THREE.Vector3(t[i], t[i + 1], t[i + 2])); return b; };

/** Autovetores de uma matriz simétrica 3 × 3 (Jacobi). */
function principais(t: Float64Array): THREE.Vector3[] {
  let W = 0; const c = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), m = new THREE.Vector3(), L: [number, THREE.Vector3][] = [];
  for (let i = 0; i < t.length; i += 9) { a.set(t[i], t[i + 1], t[i + 2]); b.set(t[i + 3], t[i + 4], t[i + 5]); d.set(t[i + 6], t[i + 7], t[i + 8]); m.copy(a).add(b).add(d).divideScalar(3); const w = b.sub(a).cross(d.sub(a)).length(); W += w; c.addScaledVector(m, w); L.push([w, m.clone()]); }
  c.divideScalar(W); const S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (const [w, q] of L) { const x = q.sub(c).toArray(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) S[i][j] += (w * x[i] * x[j]) / W; }
  for (let n = 0; n < 40; n++) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
    if (Math.abs(S[p][q]) < 1e-18) continue;
    const f = 0.5 * Math.atan2(2 * S[p][q], S[q][q] - S[p][p]), k = Math.cos(f), s = Math.sin(f);
    for (let i = 0; i < 3; i++) { const x = S[i][p], y = S[i][q]; S[i][p] = k * x - s * y; S[i][q] = s * x + k * y; }
    for (let i = 0; i < 3; i++) { const x = S[p][i], y = S[q][i]; S[p][i] = k * x - s * y; S[q][i] = s * x + k * y; }
    for (let i = 0; i < 3; i++) { const x = V[i][p], y = V[i][q]; V[i][p] = k * x - s * y; V[i][q] = s * x + k * y; }
  }
  return [0, 1, 2].map((k) => new THREE.Vector3(V[0][k], V[1][k], V[2][k]).normalize());
}

const iso = (v: THREE.Vector3): V3 => [-v.z, -v.x, v.y], arr = (x: number) => Math.round(x * 1e5) / 1e5, arrV = (v: V3) => v.map(arr) as V3, eixoV = (v: V3) => v.map((x) => Math.round(x * 1e4) / 1e4 + 0) as V3;

/** A caixa em pé (Y da moto) mais justa. */
function caixaEmPe(t: Float64Array): Forma {
  let v: { A: number; f: Forma } | null = null, reta = false;   // só se vira a caixa quando isso a deixa bem mais justa
  for (let g = 0; g < 180; g += 3) {
    const a = (g * Math.PI) / 180, k = Math.cos(a), s = Math.sin(a); let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < t.length; i += 3) { const X = -t[i + 2], Y = -t[i], Z = t[i + 1], u = X * k + Z * s, w = -X * s + Z * k; if (u < x0) x0 = u; if (u > x1) x1 = u; if (w < z0) z0 = w; if (w > z1) z1 = w; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
    const A = (x1 - x0) * (z1 - z0), u = (x0 + x1) / 2, w = (z0 + z1) / 2;
    if (!v || A < v.A * (reta ? 0.8 : 0.999)) { v = { A, f: { tipo: 'caixa', centro: arrV([u * k - w * s, (y0 + y1) / 2, u * s + w * k]), ex: eixoV([k, 0, s]), dims: arrV([x1 - x0, y1 - y0, z1 - z0]) } }; reta = g === 0; }
  }
  return v!.f;
}

/** Redondo em volta de algum eixo: pilha de cilindros ou anéis. Senão, uma caixa em pé, virada para caber justa. */
function formasDe(t: Float64Array, eixos: THREE.Vector3[]): Forma[] {
  let melhor: { k: number; e: THREE.Vector3; p: THREE.Vector3; q: THREE.Vector3; c: [number, number]; R: number } | null = null;
  for (const e of [...eixos, ...principais(t)]) {
    const p = new THREE.Vector3(...(Math.abs(e.x) < 0.7 ? [1, 0, 0] : [0, 1, 0]) as V3).cross(e).normalize(), q = e.clone().cross(p), N = 24, sup = new Float64Array(N).fill(-Infinity), sup2: [number, number][] = [];
    for (let k = 0; k < N; k++) sup2.push([Math.cos((k * 2 * Math.PI) / N), Math.sin((k * 2 * Math.PI) / N)]);
    for (let i = 0; i < t.length; i += 3) { const x = t[i] * p.x + t[i + 1] * p.y + t[i + 2] * p.z, y = t[i] * q.x + t[i + 1] * q.y + t[i + 2] * q.z; for (let k = 0; k < N; k++) { const s = x * sup2[k][0] + y * sup2[k][1]; if (s > sup[k]) sup[k] = s; } }
    const c: [number, number] = [(sup[0] - sup[N / 2]) / 2, (sup[N / 4] - sup[(3 * N) / 4]) / 2], raios = sup2.map(([x, y], k) => sup[k] - x * c[0] - y * c[1]), R = Math.max(...raios), k = Math.min(...raios) / R;
    if (!melhor || k > melhor.k + 0.004) melhor = { k, e, p, q, c, R };
  }
  const m = melhor!;
  if (m.k > 0.84) {
    // Perfil: em cada fatia ao longo do eixo, o maior raio e o menor; o furo só vale se o eixo não encontra a peça.
    const N = 60; let h0 = Infinity, h1 = -Infinity; const pt = (i: number): [number, number, number] => [t[i] * m.p.x + t[i + 1] * m.p.y + t[i + 2] * m.p.z - m.c[0], t[i] * m.q.x + t[i + 1] * m.q.y + t[i + 2] * m.q.z - m.c[1], t[i] * m.e.x + t[i + 1] * m.e.y + t[i + 2] * m.e.z];
    for (let i = 0; i < t.length; i += 3) { const h = pt(i)[2]; h0 = Math.min(h0, h); h1 = Math.max(h1, h); }
    const fora = new Float64Array(N), dentro = new Float64Array(N).fill(Infinity), passo = (h1 - h0) / N; let cheio = false;
    for (let i = 0; i < t.length; i += 9) {
      const T = [pt(i), pt(i + 3), pt(i + 6)], z = (a: number[], b: number[]) => a[0] * b[1] - a[1] * b[0], s = [z(T[0], T[1]), z(T[1], T[2]), z(T[2], T[0])];
      if ((s.every((x) => x > 0) || s.every((x) => x < 0))) cheio = true;
      for (let k = 0; k < 3; k++) { const a = T[k], b = T[(k + 1) % 3], n = Math.max(1, Math.ceil(Math.abs(b[2] - a[2]) / (passo / 2))); for (let u = 0; u <= n; u++) { const f = u / n, r = Math.hypot(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f), j = Math.min(N - 1, Math.max(0, Math.floor((a[2] + (b[2] - a[2]) * f - h0) / passo))); fora[j] = Math.max(fora[j], r); dentro[j] = Math.min(dentro[j], r); } }
    }
    for (let j = 1; j < N; j++) if (!fora[j]) { fora[j] = fora[j - 1]; dentro[j] = dentro[j - 1]; }
    const furo = cheio ? 0 : Math.min(...dentro);
    let tr: { a: number; b: number; r: number }[] = Array.from(fora, (r, a) => ({ a, b: a + 1, r }));
    for (let tol = 0.02; tol < 1.2; tol += 0.02) {   // junta fatias vizinhas de raio parecido até sobrarem no máximo 3 degraus
      for (let j = 0; j + 1 < tr.length;) if (Math.abs(tr[j].r - tr[j + 1].r) < tol * m.R) tr.splice(j, 2, { a: tr[j].a, b: tr[j + 1].b, r: Math.max(tr[j].r, tr[j + 1].r) }); else j++;
      if (tr.length <= 3 && tol > 0.09) break;
    }
    const eixo = eixoV(iso(m.e)), em = (h: number) => arrV(iso(m.p.clone().multiplyScalar(m.c[0]).addScaledVector(m.q, m.c[1]).addScaledVector(m.e, h)));
    const pilha = tr.map(({ a, b, r }): Forma => { const h = h0 + ((a + b) / 2) * passo, L = arr((b - a) * passo); return furo > 0.12 * m.R && furo < 0.97 * r ? { tipo: 'anel', centro: em(h), eixo, raioExt: arr(r), raioInt: arr(furo), espessura: L } : { tipo: 'cilindro', centro: em(h), eixo, raio: arr(r), comprimento: L }; });
    const G = new THREE.Group(); for (const f of pilha) G.add(malha(f, new THREE.MeshBasicMaterial()));
    const s = new THREE.Box3().setFromObject(G, true).getSize(new THREE.Vector3()), d = caixaDe(t).getSize(new THREE.Vector3());
    if ((['x', 'y', 'z'] as const).every((k) => Math.abs(s[k] - d[k]) < Math.max(0.002, 0.08 * d[k]))) return pilha;   // só parece redondo quem, redondo, ocupa o mesmo lugar
  }
  return [caixaEmPe(t)];
}

/** O cilindro ou a caixa em volta de uma peça já simplificada. */
function emVolta(t: Float64Array, f: Forma[]): Forma {
  const c = f.filter((x) => x.tipo === 'cilindro' || x.tipo === 'anel'), e = c[0]?.eixo; if (c.length !== f.length || !e) return caixaEmPe(t);
  const ao = (p: V3) => p[0] * e[0] + p[1] * e[1] + p[2] * e[2], o = c[0].centro; let a = Infinity, b = -Infinity, raio = 0;
  for (const x of c) { const d = x.centro.map((v, i) => v - o[i]) as V3, h = ao(d), L = x.tipo === 'cilindro' ? x.comprimento : x.espessura; if (Math.abs(Math.abs(ao(x.eixo)) - 1) > 1e-3 || Math.hypot(...d.map((v, i) => v - h * e[i])) > 0.001) return caixaEmPe(t); a = Math.min(a, h - L / 2); b = Math.max(b, h + L / 2); raio = Math.max(raio, x.tipo === 'cilindro' ? x.raio : x.raioExt); }
  return { tipo: 'cilindro', centro: arrV(o.map((v, i) => v + ((a + b) / 2) * e[i]) as V3), eixo: e, raio, comprimento: arr(b - a) };
}

/** Modelo simples de um grupo de malhas. Pedaço muito pequeno perto do maior não ganha forma. */
export function simplificar(g: THREE.Group): { cor: string; soltas?: true; resumo?: Forma[]; formas: Forma[] } {
  const m0 = g.children as THREE.Mesh[], eixos = [0, 1, 2].map((k) => new THREE.Vector3().setFromMatrixColumn(g.matrixWorld, k).normalize()), P: { t: Float64Array; d: number; b: THREE.Box3 }[] = [];
  for (const m of m0) { let l = pedacos(m); if (l.length > 8) l = [Float64Array.from(l.flatMap((x) => [...x]))]; for (const t of l) { const b = caixaDe(t); P.push({ t, b, d: b.getSize(new THREE.Vector3()).length() }); } }
  const maior = Math.max(...P.map((x) => x.d)), fica = P.filter((x) => x.d > 0.12 * maior);
  const grupo = fica.map((_, i) => i), raiz = (i: number): number => (grupo[i] === i ? i : raiz(grupo[i]));   // pedaços que se tocam andam juntos; dois grupos ou mais são peças soltas
  fica.forEach((x, i) => fica.forEach((y, k) => { if (k < i && x.b.intersectsBox(y.b)) grupo[raiz(i)] = raiz(k); }));
  const soltas = new Set(fica.map((_, i) => raiz(i))).size > 1;
  const cada = fica.map((x) => formasDe(x.t, eixos)), formas = cada.flat(), todos = () => Float64Array.from(fica.flatMap((x) => [...x.t]));
  const resumo = formas.length < 2 ? undefined : soltas ? fica.map((x, i) => (cada[i].length > 1 ? emVolta(x.t, cada[i]) : cada[i][0])) : [emVolta(todos(), formas)];
  return { cor: `#${(m0[0].material as THREE.MeshStandardMaterial).color.getHexString()}`, ...(soltas ? { soltas: true as const } : {}), ...(resumo ? { resumo } : {}), formas };
}
