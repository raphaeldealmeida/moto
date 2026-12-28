// Conferência de colisão entre peças de GLB: serve para qualquer mecanismo vivo cujas peças saiam fechadas do Blender.
// @ts-expect-error o projeto não instala os tipos do Node; o Vitest roda nele
import { readFileSync } from 'node:fs';

export type P = [number, number, number];
/** Triângulos (mm) de cada peça do arquivo, no referencial dele. */
export function pecasDoGlb(caminho: string): Map<string, Float64Array> {
  const b = readFileSync(new URL(caminho, import.meta.url)), nj = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + nj).toString()), bin = 20 + nj + 8, out = new Map<string, Float64Array>();
  const ini = (a: { bufferView: number; byteOffset?: number }) => bin + (j.bufferViews[a.bufferView].byteOffset ?? 0) + (a.byteOffset ?? 0);
  for (const n of j.nodes) {
    if (n.mesh === undefined) continue;
    if (n.translation || n.rotation || n.scale || n.matrix) throw new Error(`${n.name} tem transformação`);
    const pr = j.meshes[n.mesh].primitives[0], ap = j.accessors[pr.attributes.POSITION], ai = j.accessors[pr.indices], ip = ini(ap), ii = ini(ai);
    const t = new Float64Array(ai.count * 3);
    for (let i = 0; i < ai.count; i++) {
      const v = ai.componentType === 5125 ? b.readUInt32LE(ii + i * 4) : b.readUInt16LE(ii + i * 2);
      for (let k = 0; k < 3; k++) t[i * 3 + k] = b.readFloatLE(ip + v * 12 + k * 4) * 1000;
    }
    out.set(n.name, t);
  }
  return out;
}

export interface Solido { t: Float64Array; min: P; max: P; amostras: Float64Array; grade: Map<number, number[]> }
const CEL = 2, chave = (i: number, j: number) => (i + 5000) * 10000 + (j + 5000);
/** Prepara um sólido fechado: caixa, pontos da casca recuados `recuo` mm para dentro (encostar não conta) e grade em XY para o teste de dentro. */
export function solido(t: Float64Array, recuo = 0.12, passo = 2.5): Solido {
  const min: P = [Infinity, Infinity, Infinity], max: P = [-Infinity, -Infinity, -Infinity], am: number[] = [], grade = new Map<number, number[]>();
  for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], t[i + k]); max[k] = Math.max(max[k], t[i + k]); }
  for (let i = 0; i < t.length; i += 9) {
    const u = [t[i + 3] - t[i], t[i + 4] - t[i + 1], t[i + 5] - t[i + 2]], v = [t[i + 6] - t[i], t[i + 7] - t[i + 1], t[i + 8] - t[i + 2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(n[0], n[1], n[2]);
    if (L < 1e-9) continue;
    const nu = Math.max(1, Math.ceil(Math.hypot(u[0], u[1], u[2]) / passo)), nv = Math.max(1, Math.ceil(Math.hypot(v[0], v[1], v[2]) / passo));
    for (let a = 0; a < nu; a++) for (let c = 0; c < nv; c++) {
      const p = (a + 1 / 3) / nu, q = (c + 1 / 3) / nv;
      if (p + q < 1) for (let k = 0; k < 3; k++) am.push(t[i + k] + p * u[k] + q * v[k] - (n[k] / L) * recuo);
    }
    const xs = [t[i], t[i + 3], t[i + 6]], ys = [t[i + 1], t[i + 4], t[i + 7]];
    for (let x = Math.floor(Math.min(...xs) / CEL); x <= Math.floor(Math.max(...xs) / CEL); x++) for (let y = Math.floor(Math.min(...ys) / CEL); y <= Math.floor(Math.max(...ys) / CEL); y++) {
      const ch = chave(x, y), l = grade.get(ch); if (l) l.push(i); else grade.set(ch, [i]);
    }
  }
  return { t, min, max, amostras: new Float64Array(am), grade };
}
export function dentro(s: Solido, x: number, y: number, z: number): boolean {
  x += 1.7e-5; y += 2.3e-5;                          // fora de aresta e de vértice
  const { t } = s; let n = 0, m = 0;                 // cruzamentos acima e abaixo: só conta se os dois forem ímpares
  for (const i of s.grade.get(chave(Math.floor(x / CEL), Math.floor(y / CEL))) ?? []) {
    const ax = t[i], ay = t[i + 1], bx = t[i + 3] - ax, by = t[i + 4] - ay, cx = t[i + 6] - ax, cy = t[i + 7] - ay, d = bx * cy - cx * by;
    if (Math.abs(d) < 1e-14) continue;
    const p = ((x - ax) * cy - cx * (y - ay)) / d, q = (bx * (y - ay) - (x - ax) * by) / d;
    if (p >= 0 && q >= 0 && p + q <= 1) { if (t[i + 2] + p * (t[i + 5] - t[i + 2]) + q * (t[i + 8] - t[i + 2]) > z) n++; else m++; }
  }
  return n % 2 === 1 && m % 2 === 1;
}
/** Quantos pontos da casca de A, movida por `da`, caem dentro de B, movido por `db`. */
export function penetra(A: Solido, da: P, B: Solido, db: P): number {
  const d: P = [da[0] - db[0], da[1] - db[1], da[2] - db[2]];
  for (let k = 0; k < 3; k++) if (A.min[k] + d[k] >= B.max[k] - 0.1 || A.max[k] + d[k] <= B.min[k] + 0.1) return 0;
  let n = 0; const a = A.amostras;
  for (let i = 0; i < a.length; i += 3) {
    const x = a[i] + d[0], y = a[i + 1] + d[1], z = a[i + 2] + d[2];
    if (x > B.min[0] && x < B.max[0] && y > B.min[1] && y < B.max[1] && z > B.min[2] && z < B.max[2] && dentro(B, x, y, z)) n++;
  }
  return n;
}

/** A carenagem do 3D vista de lado, a cada milímetro: até onde ela vai para a esquerda e para a direita em cada ponto (x, y) da cena.
 *  `descoberto` diz se um ponto aparece por fora, olhando da esquerda ou da direita. */
export function carenagem(caminho: string, moto: P, [x0, x1, y0, y1]: [number, number, number, number]): { descoberto: (p: ArrayLike<number>) => boolean } {
  const b = readFileSync(new URL(caminho, import.meta.url)), nj = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + nj).toString()), bin = 20 + nj + 8;
  const n = j.nodes[0], prs = j.meshes[0].primitives, vs = prs.map((pr: { attributes: { POSITION: number } }) => { const ap = j.accessors[pr.attributes.POSITION], vp = j.bufferViews[ap.bufferView]; return { ap, ip: bin + (vp.byteOffset ?? 0) + (ap.byteOffset ?? 0), st: vp.byteStride ?? 6 }; });
  if (vs.some(({ ap }: { ap: { componentType: number; normalized?: boolean } }) => ap.componentType !== 5122 || !ap.normalized) || n.rotation || n.matrix) throw new Error('formato da carenagem mudou');
  const W = x1 - x0;
  // Um pedaço por acabamento, cada um com os seus vértices: aqui o índice já vira o endereço do vértice no arquivo.
  const indices: number[] = prs.flatMap((pr: { indices: number }, q: number) => { const ai = j.accessors[pr.indices], ii = bin + (j.bufferViews[ai.bufferView].byteOffset ?? 0) + (ai.byteOffset ?? 0); return Array.from({ length: ai.count }, (_, i) => vs[q].ip + vs[q].st * (ai.componentType === 5125 ? b.readUInt32LE(ii + i * 4) : b.readUInt16LE(ii + i * 2))); });
  const ponto = (i: number): P => { const v = indices[i], c = [0, 1, 2].map((k) => (b.readInt16LE(v + k * 2) / 32767 * n.scale[k] + n.translation[k]) * 1000); return [moto[0] - c[0], moto[1] + c[1], moto[2] - c[2]]; };
  const esq = new Float32Array(W * (y1 - y0)).fill(-Infinity), dir = new Float32Array(W * (y1 - y0)).fill(Infinity);
  for (let f = 0; f < indices.length; f += 3) {
    const a = ponto(f), c = ponto(f + 1), d = ponto(f + 2), D = (c[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (c[1] - a[1]); if (Math.abs(D) < 1e-6) continue;
    for (let y = Math.max(y0, Math.floor(Math.min(a[1], c[1], d[1]))); y <= Math.min(y1 - 1, Math.ceil(Math.max(a[1], c[1], d[1]))); y++) for (let x = Math.max(x0, Math.floor(Math.min(a[0], c[0], d[0]))); x <= Math.min(x1 - 1, Math.ceil(Math.max(a[0], c[0], d[0]))); x++) {
      const u = ((x - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (y - a[1])) / D, v = ((c[0] - a[0]) * (y - a[1]) - (x - a[0]) * (c[1] - a[1])) / D; if (u < -0.01 || v < -0.01 || u + v > 1.01) continue;
      const z = a[2] + u * (c[2] - a[2]) + v * (d[2] - a[2]), k = (y - y0) * W + x - x0; if (z > esq[k]) esq[k] = z; if (z < dir[k]) dir[k] = z;
    }
  }
  return { descoberto: (p) => { const x = Math.round(p[0]), y = Math.round(p[1]); if (x < x0 || x >= x1 || y < y0 || y >= y1) throw new Error('ponto fora do mapa'); const k = (y - y0) * W + x - x0; return !(esq[k] > p[2]) || !(dir[k] < p[2]); } };
}
