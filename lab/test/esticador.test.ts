// P131 · O esticador da corrente tem um desenho só: a casca da moto e a balança (suspensão, trem de força, catálogo e peças por dentro) mostram o mesmo caracol,
// e nos dois lados da moto o pino do braço encosta na borda dele. Só verificação: o tamanho é proporção de foto de anúncio.
import { describe, expect, it } from 'vitest';
import encaixes from '../../dados/casca-ug2-encaixes.json';
import { valor } from '../src/parametros';
import { CURSO_PARADA, estadoSusp, quadroDe } from '../src/pecas/susp-viva';
import { bytesDoGlb } from './apoio/ler-glb';
import { pecasDoGlb } from './glb';

type XZ = [number, number];
const Lb = valor('balanca.comprimento') * 1000, pecas = pecasDoGlb('../public/pecas/detalhado/susp-t-balanca.glb');
/** Vértices da peça em volta do furo (mm), vistos de lado e virados como a balança fica com a moto parada. */
const daBalanca = (v: Float64Array): XZ[] => { const q = quadroDe('balanca', estadoSusp(CURSO_PARADA)); return Array.from({ length: v.length / 3 }, (_, i) => { const a = v[3 * i] + Lb, c = v[3 * i + 2]; return [a * q.x[0] + c * q.z[0], a * q.x[2] + c * q.z[2]]; }); };
/** O caracol da casca publicada, do lado dado (1 = esquerdo). */
function daCasca(lado: number): XZ[] {
  const b = bytesDoGlb(new URL('../public/pecas/terceiros/ns200-ug2.glb', import.meta.url)), nj = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + nj).toString()), bin = 20 + nj + 8, no = j.nodes[0], r: XZ[] = [];
  for (const pr of j.meshes[0].primitives) {
    if (j.materials[pr.material].name !== 'esticador') continue; const a = j.accessors[pr.attributes.POSITION], v = j.bufferViews[a.bufferView];
    for (let k = 0; k < a.count; k++) { const ov = bin + (v.byteOffset ?? 0) + (a.byteOffset ?? 0) + k * (v.byteStride ?? 6), g = [0, 1, 2].map((e) => (b.readInt16LE(ov + 2 * e) / 32767) * no.scale[e] + no.translation[e]); if (-g[2] * lado > 0) r.push([g[0] * 1000, (g[1] - encaixes.raioT) * 1000]); }
  }
  return r;
}
/** Raio da borda em cada direção, de 2 em 2 graus: o ponto mais longe do furo. Só na espiral, onde a borda tem um raio por direção. */
const GRAUS = Array.from({ length: 128 }, (_, i) => 4 + 2 * i);
function borda(p: XZ[]): number[] { return GRAUS.map((g) => Math.max(...p.filter(([x, z]) => Math.abs(((Math.atan2(z, x) * 180) / Math.PI - g + 540) % 360 - 180) < 2).map(([x, z]) => Math.hypot(x, z)))); }
const maior = (a: number[], b: number[]) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
/** A ponta da garra: o ponto mais à frente da parte de baixo. */
const garra = (p: XZ[]) => p.filter(([, z]) => z < -20).reduce((m, q) => (q[0] > m[0] ? q : m));

describe('esticador da corrente (P131)', () => {
  for (const [n, lado] of [['e', 1], ['d', -1]] as const) {
    const meu = daBalanca(pecas.get(`esticador_${n}`)!);
    it(`lado ${n === 'e' ? 'esquerdo' : 'direito'}: a borda e a garra são as da casca, a menos de 1,2 mm no raio e 3 mm na ponta`, () => {
      const casca = daCasca(lado); expect(casca.length).toBeGreaterThan(200);
      expect(maior(borda(meu), borda(casca))).toBeLessThan(1.2); const [a, b] = [garra(meu), garra(casca)]; expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(3);
    });
    it(`lado ${n === 'e' ? 'esquerdo' : 'direito'}: garra embaixo, pino à frente, encostado na borda`, () => {
      const v = pecas.get(`esticador_${n}`)!, ch = pecas.get(`chapa_ponta_${n}`)!, pontas: XZ[] = [];
      for (let i = 0; i < ch.length; i += 3) if (ch[i + 1] * lado > 155) pontas.push([ch[i] + Lb, ch[i + 2]]);                    // o que sai da chapa além da face de dentro do caracol é o pino
      const x = pontas.map((p) => p[0]), z = pontas.map((p) => p[1]), centro: XZ = [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...z) + Math.max(...z)) / 2], raio = (Math.max(...z) - Math.min(...z)) / 2;
      expect(centro[0]).toBeGreaterThan(23); expect(centro[0]).toBeLessThan(33); expect(Math.abs(centro[1])).toBeLessThan(0.1);      // 25 mm no giro, 30 na foto da nota de treinamento
      let d = Infinity; for (let i = 0; i < v.length; i += 9) for (let k = 0; k < 3; k++) { const a = i + 3 * k, b = i + 3 * ((k + 1) % 3), [ax, az, bx, bz] = [v[a] + Lb, v[a + 2], v[b] + Lb, v[b + 2]], q = (bx - ax) ** 2 + (bz - az) ** 2, t = q ? Math.max(0, Math.min(1, ((centro[0] - ax) * (bx - ax) + (centro[1] - az) * (bz - az)) / q)) : 0; d = Math.min(d, Math.hypot(centro[0] - ax - t * (bx - ax), centro[1] - az - t * (bz - az))); }
      expect(d - raio).toBeGreaterThan(0); expect(d - raio).toBeLessThan(0.3);
      const r = borda(daBalanca(v)); expect(r.at(-1)! / r[0]).toBeGreaterThan(1.8); for (let i = 12; i < r.length; i++) expect(r[i]).toBeGreaterThan(r[i - 12]);   // a espiral cresce para trás: girar empurra o eixo
    });
  }
  it('o lado direito é o espelho do esquerdo, com a letra no lugar', () => { expect(maior(borda(daBalanca(pecas.get('esticador_e')!)), borda(daBalanca(pecas.get('esticador_d')!)))).toBeLessThan(0.05); });
  it('o teste acusa: a gota redonda de antes não passa', () => {
    const gota: XZ[] = Array.from({ length: 360 }, (_, i) => [36 * Math.cos((i * Math.PI) / 180), 2 + 36 * Math.sin((i * Math.PI) / 180)]); expect(maior(borda(gota), borda(daCasca(1)))).toBeGreaterThan(8);
  });
});
