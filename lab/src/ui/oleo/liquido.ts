// O óleo que se vê: o material de um volume de óleo, que se enche até onde o clarão chegou e, cortado, mostra a seção na mesma cor.
import * as THREE from 'three';
import { materialDeCorte } from '../mecanismo';

export interface Oleo { mat: THREE.MeshStandardMaterial; /** até onde o óleo chegou, na régua do caminho (mm). */ ate: { value: number } }
/** `ate` é um só para todos os volumes. Cada ponto da malha leva `aS`: onde ele está na régua (mm). */
export function oleo(cor: THREE.ColorRepresentation, ate: { value: number }, hachura = 1): Oleo {
  const mat = materialDeCorte(cor, { metalness: 0, roughness: 0.3 }, hachura); (mat.userData.secao as THREE.Color).set(cor);
  const antes = mat.onBeforeCompile.bind(mat);
  mat.onBeforeCompile = (sh, r) => {
    antes(sh, r); sh.uniforms.uAte = ate;
    sh.vertexShader = `attribute float aS; varying float vS;\n${sh.vertexShader}`.replace('#include <project_vertex>', '#include <project_vertex>\nvS = aS;');
    // Depois do que o corte pintou: brilho próprio (é o que se segue com o olho), vazio claro adiante da frente, e a frente acesa.
    sh.fragmentShader = `varying float vS; uniform float uAte;\n${sh.fragmentShader}`.replace('#include <opaque_fragment>', `{ vec3 c = diffuse; outgoingLight = mix(outgoingLight, c * 1.05, 0.55);
      float cheio = 1.0 - smoothstep(uAte - 5.0, uAte, vS); outgoingLight = mix(mix(vec3(0.62, 0.65, 0.70), c, 0.06), outgoingLight, cheio);
      float d = (vS - uAte) / 11.0; outgoingLight = mix(outgoingLight, c * 1.4 + 0.3, 0.8 * exp(-d * d) * step(uAte, 2000.0)); }\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'oleo'; return { mat, ate };
}
/** Escreve em cada ponto da malha o lugar dele na régua. `f` recebe o ponto no referencial da malha, em mm. */
export function regua(geo: THREE.BufferGeometry, f: (x: number, y: number, z: number) => number) {
  const p = geo.getAttribute('position'), a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = f(p.getX(i) * 1000, p.getY(i) * 1000, p.getZ(i) * 1000); geo.setAttribute('aS', new THREE.BufferAttribute(a, 1));
}
/** O lugar na régua pelo ponto mais perto de um caminho (mm) que começa em `de`. */
export function peloCaminho(pts: [number, number, number][], de: number) {
  const ds: number[] = [0]; for (let i = 1; i < pts.length; i++) ds.push(ds[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  return (x: number, y: number, z: number) => {
    let melhor = 1e9, s = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay, az] = pts[i - 1], bx = pts[i][0] - ax, by = pts[i][1] - ay, bz = pts[i][2] - az, k = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by + (z - az) * bz) / (bx * bx + by * by + bz * bz || 1))), d = Math.hypot(x - ax - k * bx, y - ay - k * by, z - az - k * bz);
      if (d < melhor) { melhor = d; s = de + ds[i - 1] + k * (ds[i] - ds[i - 1]); }
    }
    return s;
  };
}
