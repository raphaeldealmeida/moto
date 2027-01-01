// @ts-expect-error o projeto não instala os tipos do Node; o Vitest roda nele
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bytesDoGlb } from './apoio/ler-glb';

// P93: curva suave sem normal suave aparece em facetas na tela. Quem falhar aqui: python3 ref/blender/facetas.py alisar
const PASTA = new URL('../public/pecas/detalhado/', import.meta.url);
const LEITOR = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array } as const;

function facetadas(nome: string): { suaves: number; facetadas: number; nulas: number } {
  const d = bytesDoGlb(new URL(nome, PASTA)), n = d.readUInt32LE(12), j = JSON.parse(d.toString('utf8', 20, 20 + n)), bin = d.subarray(28 + n), r = { suaves: 0, facetadas: 0, nulas: 0 };
  const le = (i: number) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], ini = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), T = LEITOR[a.componentType as 5126], q = a.count * (a.type === 'SCALAR' ? 1 : 3); return new T(new Uint8Array(bin.subarray(ini, ini + q * T.BYTES_PER_ELEMENT)).buffer); };
  for (const m of j.meshes) for (const p of m.primitives) {
    const P = le(p.attributes.POSITION), N = le(p.attributes.NORMAL), I = le(p.indices), ids = new Map<string, number>(), ponto = new Int32Array(P.length / 3);
    for (let i = 0; i < ponto.length; i++) {
      const k = `${Math.round(P[3 * i] * 1e6)},${Math.round(P[3 * i + 1] * 1e6)},${Math.round(P[3 * i + 2] * 1e6)}`; let q = ids.get(k); if (q === undefined) ids.set(k, q = ids.size); ponto[i] = q;
      if (Math.abs(Math.hypot(N[3 * i], N[3 * i + 1], N[3 * i + 2]) - 1) > 0.01) r.nulas++;
    }
    const face = (t: number) => { const [a, b, c] = [I[3 * t], I[3 * t + 1], I[3 * t + 2]].map((v) => [P[3 * v], P[3 * v + 1], P[3 * v + 2]]), u = b.map((x, k) => x - a[k]), w = c.map((x, k) => x - a[k]); const g = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...g); return l > 1e-14 ? g.map((x) => x / l) : null; };
    const G = Array.from({ length: I.length / 3 }, (_, t) => face(t)), abertas = new Map<number, [number, number]>(), tam = ids.size, ponta = (a: number, b: number) => N[3 * a] * N[3 * b] + N[3 * a + 1] * N[3 * b + 1] + N[3 * a + 2] * N[3 * b + 2];
    // Só aresta de dois triângulos, como em facetas.py: onde três ou mais se encontram, o par dependeria da ordem dos triângulos no arquivo.
    const usos = new Map<number, number>(), chave = (c: number) => { const a = ponto[I[c]], b = ponto[I[3 * ((c / 3) | 0) + ((c + 1) % 3)]]; return Math.min(a, b) * tam + Math.max(a, b); }; for (let c = 0; c < I.length; c++) usos.set(chave(c), (usos.get(chave(c)) ?? 0) + 1);
    for (let c = 0; c < I.length; c++) {
      if (usos.get(chave(c)) !== 2) continue;
      const t = (c / 3) | 0, prox = 3 * t + ((c + 1) % 3), a = ponto[I[c]], b = ponto[I[prox]], par = abertas.get(b * tam + a);          // a mesma aresta, no sentido contrário
      if (!par) { abertas.set(a * tam + b, [t, c]); continue; }
      const [g, h] = [G[t], G[par[0]]]; if (!g || !h) continue;
      const cos = g[0] * h[0] + g[1] * h[1] + g[2] * h[2]; if (cos > Math.cos(3 * Math.PI / 180) || cos < Math.cos(30 * Math.PI / 180)) continue;
      const c2 = par[1], prox2 = 3 * par[0] + ((c2 + 1) % 3); r.suaves++; if (ponta(I[c], I[prox2]) < Math.cos(2 * Math.PI / 180)) r.facetadas++;
    }
  }
  return r;
}

describe('sombreado das peças 3D (P93)', () => {
  it('nenhum arquivo mostra as curvas em facetas nem tem normal nula', () => {
    const ruins = (readdirSync(PASTA) as string[]).filter((x) => x.endsWith('.glb')).map((nome) => ({ nome, ...facetadas(nome) })).filter((x) => x.nulas > 0 || x.facetadas > 0.1 * x.suaves);
    expect(ruins).toEqual([]);
  }, 60_000);
});
