// Comparação com a foto em tela cheia: o painel deixa de ser 3:2, e o modelo tem de ganhar margem como a foto, sem esticar.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { cameraDaFoto, FOTOS } from '../src/ui/moto-foto';

const FOTO = [1059, 706], v3 = (p: ArrayLike<number>) => new THREE.Vector3(-p[1], p[2], -p[0]);
const PONTOS = [[0, 0, 0.3], [1.35, 0, 0.3], [0.7, 0.2, 0.9], [0.95, -0.35, 1.2], [-0.2, 0.05, 0.93]];
/** Onde cada ponto cai no painel de w × h, em pixels. */
function noPainel(c: number[], w: number, h: number) {
  const cam = new THREE.PerspectiveCamera(); cameraDaFoto(cam, c, v3, w / h); cam.updateProjectionMatrix();
  return PONTOS.map((p) => { const q = v3(p).project(cam); return [((q.x + 1) / 2) * w, ((1 - q.y) / 2) * h]; });
}
describe('comparação com a foto fora de 3:2', () => {
  it.each([[945, 997], [390, 800], [1500, 500], [1059, 706]])('painel de %d × %d: o modelo cai onde a foto (contain) o mostra', (w, h) => {
    const e = Math.min(w / FOTO[0], h / FOTO[1]), mx = (w - FOTO[0] * e) / 2, my = (h - FOTO[1] * e) / 2;
    for (const f of FOTOS) { const foto = noPainel(f.c, FOTO[0], FOTO[1]); noPainel(f.c, w, h).forEach(([x, y], i) => { expect(x).toBeCloseTo(mx + foto[i][0] * e, 3); expect(y).toBeCloseTo(my + foto[i][1] * e, 3); }); }
  });
});
