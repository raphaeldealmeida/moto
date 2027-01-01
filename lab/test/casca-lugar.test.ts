// P122 · O lugar de cada corpo da casca tem uma origem só, ref/blender/casca_lugar.py: as fichas presas ao quadro andam pelo mesmo número, e o motor de dentro cai na carcaça de fora.
// @ts-expect-error o projeto não instala os tipos do Node; o Vitest roda nele
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { refTrem } from '../src/pecas/trem-forca';
import { DESCE_QUADRO, sistemaDe } from '../src/ui/pecas-soltas';
import { bytesDoGlb } from './apoio/ler-glb';

const py = (nome: string): string => readFileSync(new URL(`../../ref/blender/${nome}.py`, import.meta.url), 'utf8');
const numeros = (texto: string, padrao: RegExp) => { const m = texto.match(padrao); if (!m) throw new Error(`não achei ${padrao}`); return m[1].split(',').map(Number); };
const lugar = py('casca_lugar'), casca = py('casca_ug2');
const QUADRO = numeros(lugar, /^QUADRO = ([-.\d]+)/m)[0];

/** Caixa (x, y, z da moto) dos vértices de um acabamento que obedecem a `vale`. */
function caixa(acabamento: string, vale: (p: number[]) => boolean) {
  const b = bytesDoGlb(new URL('../public/pecas/terceiros/ns200-ug2.glb', import.meta.url)), nj = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + nj).toString()), bin = 20 + nj + 8, no = j.nodes[0];
  const lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const pr of j.meshes[0].primitives) {
    if (j.materials[pr.material].name !== acabamento) continue;
    const a = j.accessors[pr.attributes.POSITION], v = j.bufferViews[a.bufferView];
    for (let k = 0; k < a.count; k++) {
      const ov = bin + (v.byteOffset ?? 0) + (a.byteOffset ?? 0) + k * (v.byteStride ?? 6), g = [0, 1, 2].map((e) => (b.readInt16LE(ov + 2 * e) / 32767) * no.scale[e] + no.translation[e]), p = [g[0], -g[2], g[1]];
      if (vale(p)) for (let e = 0; e < 3; e++) { lo[e] = Math.min(lo[e], p[e]); hi[e] = Math.max(hi[e], p[e]); }
    }
  }
  return { lo, hi, meio: lo.map((x, e) => (x + hi[e]) / 2) };
}

describe('lugar da casca (P122)', () => {
  it('a página e a casca usam o mesmo deslocamento do quadro', () => { expect(DESCE_QUADRO).toBe(QUADRO); });

  it('tampas laterais e defletores soltos ficam onde a casca os desenha', async () => {
    const orelha = numeros(casca, /^ORELHA_TAMPA = \(([^)]+)\)/m), furo = numeros(casca, /A, B, g = Vector\(\(([^)]+)\)\)/);
    for (const [ficha, p0] of [['tampa-lateral-e', orelha], ['tampa-lateral-d', orelha], ['defletor-lh', furo], ['defletor-rh', furo]] as const) {
      const p = new THREE.Vector3().setFromMatrixPosition((await sistemaDe(ficha)).lugar);   // cena: X para a direita, Y para cima, Z para trás
      expect(-p.z, ficha).toBeCloseTo(p0[0], 3); expect(p.y, ficha).toBeCloseTo(p0[2] + QUADRO, 3);   // 0,5 mm: a ficha arredonda a cota da casca
    }
  });

  it('o virabrequim de dentro e o centro da tampa do magneto, na malha publicada, ficam a menos de 8 mm', () => {
    const r = refTrem(), disco = caixa('brilho', (p) => p[1] > 0.128 && p[1] < 0.14 && p[0] > 0.72 && p[0] < 0.81 && p[2] > 0.34 && p[2] < 0.44);   // disco do meio da tampa, 29,6 mm de diâmetro
    expect(disco.hi[0] - disco.lo[0]).toBeCloseTo(0.0296, 3);
    expect(Math.abs(disco.meio[2] - r.virabrequim[2])).toBeLessThan(0.008); expect(Math.abs(disco.meio[0] - r.virabrequim[0])).toBeLessThan(0.008);
  });

  it('o eixo da embreagem de dentro e o centro da tampa dela ficam a menos de 8 mm em altura', () => {
    const r = refTrem(), [dx, dz] = numeros(lugar, /^EMBREAGEM = \(([^)]+)\)/m), x = numeros(casca, /M = Matrix\.Translation\(\((\.\d+), y0/)[0], z = numeros(casca, /M = Matrix\.Translation\(\(\.\d+, y0, (\.\d+)\)\)/)[0];
    expect(Math.abs(z + dz - r.eixoEntrada[2])).toBeLessThan(0.008); expect(Math.abs(x + dx - r.eixoEntrada[0])).toBeLessThan(0.012);   // em x ficam uns 9 mm: docs/lotes/altura-casca-p122.md
  });
});
