// Corrente num fio, na estética da partida: o próprio fio acende conforme a corrente, e um clarão macio mostra para onde ela vai.
// Sem setas. Serve a qualquer circuito; a cena é em metros e o percurso em mm.
import * as THREE from 'three';
import { noFio, percurso, solidoFio, type Fio, type Percurso } from '../pecas/elet-viva';
import { material } from './estudio';

/** Luz redonda e macia, sem miolo branco. `cor`: "r,g,b". */
export function luz(cor: string): THREE.Texture {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let i = 0; i <= 20; i++) { const u = i / 20; g.addColorStop(u, `rgba(${cor},${(Math.exp(-5 * u * u) * (1 - u)).toFixed(3)})`); }
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Clarão que as peças na frente escondem. Desenhado antes da moto translúcida. */
export function brilho(mapa: THREE.Texture, tamanho: number): THREE.Sprite {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mapa, transparent: true, depthWrite: false })); s.scale.setScalar(tamanho); s.renderOrder = 7; s.visible = false; return s;
}

export interface Corrente {
  cor: THREE.Color; /** a luz do clarão de número `i` ao longo do fio. */ mapa: (i: number) => THREE.Texture; /** para onde a corrente vai: 1, para o fim do fio; −1, para o começo. A cauda do clarão fica do outro lado. */ sentido: number; /** quanto o fio acende, de 0 a 1. */ forca: number; /** quanto o clarão aparece. */ clarao: number;
  /** onde está um dos clarões (mm); os outros vêm a cada `entre`. */ desloca: number; /** até onde a corrente já chegou (mm). */ ate: number;
}
export interface FioAceso { /** quanto os clarões aparecem num fio translúcido, de 0 a 1. */ veu: number; /** deslocamento do fio inteiro (m), na vista explodida. */ desvio: THREE.Vector3; m: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>; q: Percurso; vis: number; /** `menor`: diâmetro mínimo do clarão (m); menor onde a câmera chega muito perto. */ pintar: (c: Corrente, camera: THREE.PerspectiveCamera, menor?: number) => void }
export function fioAceso(cena: THREE.Scene, f: Fio, entre: number): FioAceso {
  const LADOS = 14, { pos, ix } = solidoFio(f, LADOS), q = percurso(f.p), n = q.p.length, s = new Float32Array(pos.length / 3), g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) s.fill(q.s[i], i * LADOS, (i + 1) * LADOS); s[n * LADOS + 1] = q.L;
  g.setAttribute('position', new THREE.BufferAttribute(pos.map((x) => x / 1000), 3)); g.setAttribute('aoLongo', new THREE.BufferAttribute(s, 1)); g.setIndex(ix); g.computeVertexNormals();
  // Apagado, o fio é claro: a cor de verdade (amarelo, vermelho) se confundiria com a de aceso.
  const { mat } = material(new THREE.Color(f.cor).lerp(new THREE.Color(0xd9d4c8), 0.68), 'plastico'); mat.side = THREE.FrontSide;
  const u = { uCor: { value: new THREE.Color() }, uI: { value: 0 }, uAte: { value: 1e6 }, uCr: { value: 0 }, uCrF: { value: 0 }, uLarg: { value: 20 }, uSent: { value: 1 }, uEntre: { value: entre } }, antes = mat.onBeforeCompile.bind(mat);
  mat.onBeforeCompile = (sh, r) => {
    antes(sh, r); Object.assign(sh.uniforms, u);
    sh.vertexShader = `attribute float aoLongo; varying float vS;\n${sh.vertexShader}`.replace('#include <project_vertex>', '#include <project_vertex>\nvS = aoLongo;');
    sh.fragmentShader = `varying float vS; uniform vec3 uCor; uniform float uI, uAte, uCr, uCrF, uLarg, uEntre, uSent;\n${sh.fragmentShader}`.replace('#include <opaque_fragment>', `{
      float claro = 0.55 + 0.75 * clamp(dot(outgoingLight, vec3(0.33)), 0.0, 1.0), chegou = 1.0 - smoothstep(uAte - 10.0, uAte, vS);
      outgoingLight = mix(outgoingLight, uCor * claro * 1.25, chegou * uI);
      float d = uSent * (mod(vS - uCr + 0.5 * uEntre, uEntre) - 0.5 * uEntre) / uLarg; d *= d > 0.0 ? 1.6 : 0.3; float frente = (vS - uAte + 10.0) / uLarg, c = max(exp(-d * d) * uCrF * chegou, exp(-frente * frente) * uI);
      outgoingLight = mix(outgoingLight, uCor * 1.35, c * 0.9) + vec3(1.0, 0.8, 0.45) * c * c * 0.6; }\n#include <opaque_fragment>`);
  };
  const m = new THREE.Mesh(g, mat); m.castShadow = true; cena.add(m);
  const halos = Array.from({ length: Math.ceil(q.L / entre) + 2 }, () => { const h = brilho(null as unknown as THREE.Texture, 0.03); cena.add(h); return h; }), v = new THREE.Vector3();
  const desvio = new THREE.Vector3(), fio: FioAceso = { veu: 1, desvio, m, q, vis: 0, pintar(c, camera, menor = 0.03) {
    m.position.copy(desvio);
    u.uCor.value.copy(c.cor); u.uI.value = c.forca; u.uAte.value = c.ate >= q.L ? 1e6 : c.ate; u.uCr.value = c.desloca; u.uCrF.value = c.clarao; u.uSent.value = c.sentido < 0 ? -1 : 1;
    const meio = q.p[q.p.length >> 1], longe = v.set(meio[0], meio[1], meio[2]).multiplyScalar(0.001).distanceTo(camera.position), tam = Math.max(menor, Math.min(0.085, 0.036 * longe)); u.uLarg.value = 420 * tam;
    const d0 = ((c.desloca % entre) + entre) % entre;
    halos.forEach((h, i) => {
      const naFrente = i === halos.length - 1, x = naFrente ? c.ate - 10 : d0 + i * entre, op = !m.visible || x <= 0 || x >= q.L || x > c.ate ? 0 : (naFrente ? c.forca : c.clarao) * Math.min(1, x / 25, (q.L - x) / 25) * fio.vis * fio.veu;
      h.visible = op > 0.03; if (!h.visible) return;
      const { o } = noFio(q, x); h.position.set(o[0] / 1000, o[1] / 1000, o[2] / 1000).add(desvio); h.position.addScaledVector(v.copy(camera.position).sub(h.position).normalize(), 0.2 * menor);   // na frente do próprio fio
      const mapa = c.mapa(naFrente ? 0 : i); if (h.material.map !== mapa) { h.material.map = mapa; h.material.needsUpdate = true; } h.material.opacity = 0.85 * op; h.scale.setScalar(tam);
    });
  } };
  return fio;
}
