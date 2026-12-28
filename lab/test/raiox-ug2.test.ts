// P69 e P70 · Farol, painel e silencioso do raio X (L1) no lugar da peça da casca: ≥ 95 % das amostras dentro da caixa que ela ocupa (docs/margens.md, P69).
// A caixa vem do GLB, pelos acabamentos de cada peça; a do painel vai da tela até a moldura
// (medidas da moldura em painel_instrumentos, casca_ug2_detalhe.py), porque a moldura tem o mesmo acabamento de outras peças.
// @ts-expect-error o projeto não instala os tipos do Node; o Vitest roda nele
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { geometriaEletrica } from '../src/pecas/eletrica';
import { geometriaLote22 } from '../src/pecas/lote22';
import { malha } from '../src/ui/tres';

type Caixa = [number[], number[]];
const b = readFileSync(new URL('../public/pecas/terceiros/ns200-ug2.glb', import.meta.url)), nj = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + nj).toString()), bin = 20 + nj + 8, no = j.nodes[0];
function caixa(acabamentos: string[], vale: (p: number[]) => boolean = () => true, menos = [0, 0, 0], mais = [0, 0, 0]): Caixa {
  const lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const pr of j.meshes[0].primitives) {
    if (!acabamentos.includes(j.materials[pr.material].name)) continue;
    const a = j.accessors[pr.attributes.POSITION], v = j.bufferViews[a.bufferView], i = j.accessors[pr.indices], iv = j.bufferViews[i.bufferView], tam = i.componentType === 5125 ? 4 : 2;
    for (let k = 0; k < i.count; k++) {
      const oi = bin + (iv.byteOffset ?? 0) + (i.byteOffset ?? 0) + k * tam, n = tam === 4 ? b.readUInt32LE(oi) : b.readUInt16LE(oi), ov = bin + (v.byteOffset ?? 0) + (a.byteOffset ?? 0) + n * (v.byteStride ?? 6);
      const g = [0, 1, 2].map((e) => (b.readInt16LE(ov + 2 * e) / 32767) * no.scale[e] + no.translation[e]), p = [g[0], -g[2], g[1]];   // cena do GLB → ISO da moto
      if (vale(p)) for (let e = 0; e < 3; e++) { lo[e] = Math.min(lo[e], p[e]); hi[e] = Math.max(hi[e], p[e]); }
    }
  }
  return [lo.map((x, e) => x - menos[e]), hi.map((x, e) => x + mais[e])];
}
/** Fração das amostras (vértices e centros dos triângulos) da peça L1 dentro da caixa. */
function dentro(id: string, [lo, hi]: Caixa) {
  const g = [...geometriaEletrica(), ...geometriaLote22()].find((x) => x.id === id)!, mat = new THREE.MeshBasicMaterial(); let n = 0, ok = 0;
  for (const f of g.formas) {
    const m = malha(f, mat); m.updateMatrixWorld(true); const pos = m.geometry.toNonIndexed().attributes.position, t: THREE.Vector3[] = [];
    const conta = (p: THREE.Vector3) => { const q = [-p.z, -p.x, p.y]; n++; if (q.every((c, e) => c >= lo[e] - 1e-4 && c <= hi[e] + 1e-4)) ok++; };
    for (let i = 0; i < pos.count; i++) { t.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld)); if (t.length === 3) { t.forEach(conta); conta(t[0].clone().add(t[1]).add(t[2]).divideScalar(3)); t.length = 0; } }
  }
  return ok / n;
}
describe('raio X da UG2 (P69): as peças L1 ficam onde a casca as mostra', () => {
  // a caixa do silencioso vem do corpo ('escape'); a folga cobre a ponteira (atrás, à direita) e os coxins do topo, que têm outro acabamento
  const farol = caixa(['lente', 'luz', 'refletor_farol']), painel = caixa(['visor'], undefined, [0.011, 0.015, 0.033], [0.038, 0.015, 0.017]), escape = caixa(['escape'], (p) => p[0] > 0.31 && p[0] < 0.584 && p[2] > 0.18 && p[2] < 0.56, [0.025, 0.012, 0], [0, 0, 0.026]);
  it('farol, painel e silencioso: ao menos 95 % dentro da caixa', () => {
    const f = { farol: dentro('eletrica.farol', farol), painel: dentro('eletrica.painel', painel), silencioso: dentro('p22.1', escape) };
    for (const [k, v] of Object.entries(f)) expect(v, `${k}: ${JSON.stringify(f)}`).toBeGreaterThanOrEqual(0.95);
  });
  it('controle: o farol deslocado 5 cm para trás e o silencioso visto pela caixa do farol reprovam', () => {
    expect(dentro('eletrica.farol', [farol[0].map((x, e) => x + (e ? 0 : 0.05)), farol[1].map((x, e) => x + (e ? 0 : 0.05))])).toBeLessThan(0.95); expect(dentro('p22.1', farol)).toBe(0);
  });
});
