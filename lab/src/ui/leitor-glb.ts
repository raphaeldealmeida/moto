// P100: o leitor de GLB de todas as páginas. É o do Three.js já com o decodificador do meshopt, que vem junto com ele: lê tanto o arquivo comum
// quanto o comprimido por ferramentas/glb.mjs. Importe daqui, e não do Three.js (test/glb-compacto.test.ts confere).
import type { LoadingManager } from 'three';
import { GLTFLoader as Leitor } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export class GLTFLoader extends Leitor {
  constructor(m?: LoadingManager) { super(m); this.setMeshoptDecoder(MeshoptDecoder); }
}
