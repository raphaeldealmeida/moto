// Risco de tinta pintado numa peça que gira em volta do X: recorta a superfície dela, para dois giros se compararem a olho. Serve a qualquer sistema.
import * as THREE from 'three';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';

/** Um risco pintado: a peça que o leva, o retângulo que a tinta cobre no referencial dela (m) e o ângulo em volta do eixo (rad; 0: frente; 90 graus: em cima). */
export interface Tinta { nome: string; id: string; em: string; /** raios de dentro e de fora; ao longo do eixo, de um lado ao outro; largura. */ raio: [number, number]; eixo: [number, number]; larga: number; a: number }
/** A tinta acompanha a forma da peça: recorta a superfície dela e a levanta um fio. `eixoY`: a peça gira em volta do Y dela (a roda). */
export function pintar(peca: THREE.BufferGeometry, t: Tinta, eixoY = false): THREE.BufferGeometry {
  const m = new THREE.Mesh(peca), rm = (t.raio[0] + t.raio[1]) / 2, em = (t.eixo[0] + t.eixo[1]) / 2, alto = t.raio[1] - t.raio[0], comp = t.eixo[1] - t.eixo[0]; m.updateMatrixWorld();
  const g = eixoY ? new DecalGeometry(m, new THREE.Vector3(0, em, rm), new THREE.Euler(), new THREE.Vector3(t.larga, comp, alto)) : new DecalGeometry(m, new THREE.Vector3(em, rm * Math.sin(t.a), -rm * Math.cos(t.a)), new THREE.Euler(t.a - Math.PI / 2, 0, 0), new THREE.Vector3(comp, alto, t.larga));
  const p = g.getAttribute('position'), n = g.getAttribute('normal'), fio = eixoY ? 0.0009 : 0.00035; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * fio, p.getY(i) + n.getY(i) * fio, p.getZ(i) + n.getZ(i) * fio); g.deleteAttribute('uv'); return g;
}
