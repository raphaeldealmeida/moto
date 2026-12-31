// Peças do comando fora da página das válvulas: a ficha do catálogo mostra as mesmas malhas, no mesmo lugar do motor e com as mesmas cores.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { INDICE_FITA, posFita } from '../../pecas/tensor-vivo';
import { LUGAR_MOTOR } from '../cambio-no-lugar';
import { aparencia } from './pecas';

/** As malhas pedidas, como saem do Blender (tensor com a haste recolhida). A fita da mola é gerada em código. Falha se faltar alguma. */
export async function pecasSoltas(nomes: string[]): Promise<THREE.Group> {
  const g = new THREE.Group(), achou = new Map<string, THREE.BufferGeometry>();
  if (nomes.includes('mola_tensor')) { const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.BufferAttribute(posFita(0).map((x) => x / 1000), 3)); f.setIndex(INDICE_FITA); f.computeVertexNormals(); achou.set('mola_tensor', f); }
  const d = await new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}pecas/detalhado/valv-comando.glb`);
  d.scene.traverse((o) => { if (o instanceof THREE.Mesh && nomes.includes(o.name)) achou.set(o.name, o.geometry); });
  for (const n of nomes) {
    const geo = achou.get(n); if (!geo) throw new Error(`peça sem malha: ${n}`);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: aparencia(n).cor, metalness: 0, roughness: 0.6, side: n === 'mola_tensor' ? THREE.DoubleSide : THREE.FrontSide })); m.name = n; g.add(m);
  }
  LUGAR_MOTOR.decompose(g.position, g.quaternion, g.scale); return g;
}
