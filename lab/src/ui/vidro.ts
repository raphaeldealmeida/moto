// Peça grande e transparente que não perde a forma: a parede quase some de frente e fecha onde a superfície vira de lado, e só a camada mais perto aparece.
// Quem usa desenha antes (renderOrder menor) o que está por dentro. Para as caixas que escondem um mecanismo: tanque, caixa do filtro de ar.
import * as THREE from 'three';
import type { MaterialDeEstudio } from './estudio';

/** Faz o material ganhar opacidade nas bordas. `fecha`: quanto a borda soma (0 a 1); com a peça opaca não muda nada. */
export function comBordas(me: MaterialDeEstudio, fecha = 0.75): MaterialDeEstudio {
  const { mat } = me, antes = mat.onBeforeCompile.bind(mat);
  mat.onBeforeCompile = (sh, r) => {
    antes(sh, r); const de = '#include <opaque_fragment>'; if (!sh.fragmentShader.includes(de)) throw new Error('vidro: o programa da peça mudou');
    sh.fragmentShader = sh.fragmentShader.replace('1e-4', '2e-6');   // a parede é fina: com o recuo de sempre, o avesso de fora passava para dentro
    sh.fragmentShader = sh.fragmentShader.replace(de, `if (diffuseColor.a < 0.999) { float raso = 1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0); diffuseColor.a += (1.0 - diffuseColor.a) * ${fecha.toFixed(3)} * smoothstep(0.25, 0.95, raso) + 0.35 * smoothstep(0.55, 1.0, dot(outgoingLight, vec3(0.3333))) * (1.0 - diffuseColor.a); }\n${de}`);
  };
  mat.customProgramCacheKey = () => `bordas ${fecha}`; return me;
}
/** A gêmea que só escreve a profundidade: desenhada logo antes, deixa passar uma camada só. Filha da peça, anda com ela. */
export function soProfundidade(m: THREE.Mesh): THREE.Mesh {
  const g = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true })); g.frustumCulled = false; g.raycast = () => {}; m.add(g); return g;
}
