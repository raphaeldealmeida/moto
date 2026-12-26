// O líquido que se vê: um tubo colorido em cada trecho, que acende até onde o clarão chegou, e o vidro das mangueiras. Só desenho; o caminho vem de ../../pecas/arref-viva.ts.
import * as THREE from 'three';
import { material, type Acabamento, type MaterialDeEstudio } from '../estudio';

/** Cor quente e fria do trecho, quanto ele anda (0: parado, cinza), até onde o clarão chegou (mm) e quanto a frente dele brilha. */
export interface Molho { quente: THREE.Color; frio: THREE.Color; vivo: number; ate: number; frente: number; op: number }
export interface Agua { m: THREE.Mesh; mat: THREE.MeshStandardMaterial; por: (x: Molho) => void }
/** Cada ponto da malha leva `agua`: quantos mm já andou no trecho e quanto está quente (0 a 1). */
export function agua(pai: THREE.Object3D, geo: THREE.BufferGeometry, parado: THREE.ColorRepresentation): Agua {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.26, metalness: 0, transparent: true, side: THREE.FrontSide }), u = { uQuente: { value: new THREE.Color() }, uFrio: { value: new THREE.Color() }, uParado: { value: new THREE.Color(parado) }, uVivo: { value: 1 }, uAte: { value: 1e6 }, uFrente: { value: 0 } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u); sh.vertexShader = `attribute vec2 agua; varying vec2 vAgua;\n${sh.vertexShader}`.replace('#include <project_vertex>', '#include <project_vertex>\nvAgua = agua;');
    sh.fragmentShader = `varying vec2 vAgua; uniform vec3 uQuente, uFrio, uParado; uniform float uVivo, uAte, uFrente; vec3 corAgua;\n${sh.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        corAgua = mix(uFrio, uQuente, vAgua.y); corAgua = mix(mix(corAgua, vec3(0.80, 0.82, 0.84), 0.72), corAgua, 1.0 - smoothstep(uAte - 8.0, uAte, vAgua.x)); corAgua = mix(uParado, corAgua, uVivo); diffuseColor.rgb = corAgua;`)
      .replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, corAgua * 1.1, 0.4);
        { float d = (vAgua.x - uAte) / (vAgua.x > uAte ? 7.0 : 46.0), c = exp(-d * d) * uFrente; outgoingLight = mix(outgoingLight, corAgua * 1.5 + 0.35, 0.75 * c); }\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'liquido'; const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.visible = false; pai.add(m);
  return { m, mat, por(x) { u.uQuente.value.copy(x.quente); u.uFrio.value.copy(x.frio); u.uVivo.value = x.vivo; u.uAte.value = x.ate; u.uFrente.value = x.frente; mat.opacity = x.op; m.visible = x.op > 0.02; mat.depthWrite = x.op > 0.6; } };
}
/** Tubo de líquido por uma curva (m). `quente(u)`: quanto está quente a cada fração do caminho; `L`: comprimento (mm) para a conta do clarão. */
export function tuboDeAgua(curva: THREE.Curve<THREE.Vector3>, raio: number, L: number, quente: (u: number) => number): THREE.BufferGeometry {
  const n = Math.max(6, Math.round(L / 5)), k = 18, g = new THREE.TubeGeometry(curva, n, raio, k), a = new Float32Array(g.attributes.position.count * 2); for (let i = 0; i < a.length / 2; i++) { const u = Math.floor(i / (k + 1)) / n; a[2 * i] = u * L; a[2 * i + 1] = quente(u); } g.setAttribute('agua', new THREE.BufferAttribute(a, 2)); return g;
}

/** O material de estúdio mais duas coisas: `vidro`, que deixa ver dentro sem perder o contorno, e a parede molhada, que mostra o líquido onde a peça está cortada ou aberta. */
export interface DeVidro extends MaterialDeEstudio { vidro: { value: number }; molha: { value: THREE.Color }; molhado: { value: number }; /** abaixo desta altura no eixo da peça (m), a parede tem esta outra cor. */ molhaB: { value: THREE.Color }; abaixo: { value: number }; /** só na peça aberta: tinge as paredes de dentro até este raio (m). */ raio: { value: number } }
export function deVidro(cor: THREE.ColorRepresentation, acab: Acabamento, risco: 1 | -1): DeVidro {
  const me = material(cor, acab, risco, 0.15), vidro = { value: 0 }, molha = { value: new THREE.Color() }, molhado = { value: 0 }, raio = { value: 0 }, molhaB = { value: new THREE.Color() }, abaixo = { value: -1 }, antes = me.mat.onBeforeCompile.bind(me.mat);
  me.mat.onBeforeCompile = (sh, r) => {
    antes(sh, r); Object.assign(sh.uniforms, { uVidro: vidro, uMolha: molha, uMolhado: molhado, uRaioM: raio, uMolhaB: molhaB, uAbaixo: abaixo });
    sh.fragmentShader = `uniform float uVidro, uMolhado, uRaioM, uAbaixo; uniform vec3 uMolha, uMolhaB;\n${sh.fragmentShader}`.replace('#include <opaque_fragment>', `{ float molha = 0.0;
      #ifdef CORTE
      if (gl_FrontFacing) molha = uMolhado;
      #endif
      if (uRaioM > 0.0 && vPeca.z < -0.0008) molha = uMolhado * (1.0 - smoothstep(uRaioM - 0.004, uRaioM, length(vPeca.xy)));
      outgoingLight = mix(outgoingLight, (vPeca.z < uAbaixo ? uMolhaB : uMolha) * (0.4 + 1.1 * clamp(dot(outgoingLight, vec3(0.33)), 0.0, 0.8)), molha); }
      #include <opaque_fragment>
      if (uVidro > 0.0) { float raso = 1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0); gl_FragColor.a = min(1.0, gl_FragColor.a * mix(1.0, 0.5 + 2.6 * raso * raso, uVidro)); }`);
  };
  me.mat.customProgramCacheKey = () => 'de vidro'; return Object.assign(me, { vidro, molha, molhado, raio, molhaB, abaixo });
}
