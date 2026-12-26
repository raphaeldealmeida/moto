// Troca de passo contínua, comum aos mecanismos vivos: peças, cores e câmera saem de onde estão e chegam ao passo novo.
// A pessoa tem de sentir que manipula a mesma peça. Regra na skill `mecanismo-vivo`, "Transição entre passos".
import * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { suave } from '../pecas/partida-viva2';
import type { MaterialDeEstudio } from './estudio';

export { suave };

/** Quanto dura a troca (s). */
export const DESLIZE = 1.5;
/** De onde a peça saiu. */
export interface Saida { p: THREE.Vector3; q: THREE.Quaternion; cor: THREE.Color; forca: number }
export const saidaVazia = (): Saida => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), cor: new THREE.Color(), forca: 0 });
export interface Deslizavel extends MaterialDeEstudio { m: THREE.Mesh; de: Saida }
export interface Olhar { alvo: THREE.Vector3; pos: THREE.Vector3; up: THREE.Vector3 }

/** Quem entra ou sai de cena esmaece: anda de 0 a 1 (ou volta) em pouco mais de meia troca. */
export const esmaecer = (vis: number, quer: boolean, dt: number) => Math.max(0, Math.min(1, vis + (quer ? dt : -dt) / (DESLIZE * 0.6)));

const giro = new THREE.Quaternion(), meio = new THREE.Quaternion(), v0 = new THREE.Vector3(), v1 = new THREE.Vector3();
/** Ponto `k` (0 a 1) do caminho em arco, em volta do alvo, entre dois olhares. `a` e `b` não mudam. */
export function arco(a: Olhar, b: Olhar, k: number): Olhar {
  v0.copy(a.pos).sub(a.alvo); v1.copy(b.pos).sub(b.alvo);
  const r = v0.length() + (v1.length() - v0.length()) * k, alvo = a.alvo.clone().lerp(b.alvo, k);
  giro.setFromUnitVectors(v0.normalize(), v1.normalize());
  return { alvo, pos: v0.applyQuaternion(meio.identity().slerp(giro, k)).multiplyScalar(r).add(alvo).clone(), up: a.up.clone().lerp(b.up, k).normalize() };
}

export function deslize(camera: THREE.PerspectiveCamera, ctl: OrbitControls) {
  const de: Olhar = { alvo: new THREE.Vector3(), pos: new THREE.Vector3(), up: new THREE.Vector3() };
  const escala = new THREE.Vector3(), pos1 = new THREE.Vector3(), q1 = new THREE.Quaternion(), um = new THREE.Vector3(1, 1, 1), cor1 = new THREE.Color();
  let u = 1;
  return {
    /** Fração do tempo da troca (1: chegou). */ get u() { return u; },
    get indo() { return u < 1; },
    /** Fração do caminho, com partida e chegada suaves. */ get k() { return suave(u); },
    /** Guarda onde tudo está e começa a troca. */
    guardar(itens: Deslizavel[]) {
      for (const v of itens) { v.m.matrix.decompose(v.de.p, v.de.q, escala); v.de.cor.copy(v.mat.color); v.de.forca = v.onda.forca; }
      u = 0; de.pos.copy(camera.position); de.alvo.copy(ctl.target); de.up.copy(camera.up);
    },
    avancar(dt: number) { u = Math.min(1, u + dt / DESLIZE); },
    /** Leva a matriz `M` (onde a peça deve chegar) para o ponto do caminho em que ela está agora. */
    pose(v: Deslizavel, M: THREE.Matrix4) { const k = suave(u); M.decompose(pos1, q1, escala); M.compose(pos1.lerpVectors(v.de.p, pos1, k), q1.slerp(v.de.q, 1 - k), um); },
    cor(v: Deslizavel) { const k = suave(u); cor1.copy(v.mat.color); v.mat.color.lerpColors(v.de.cor, cor1, k); v.onda.forca = v.de.forca + (v.onda.forca - v.de.forca) * k; },
    olhar(c: Olhar) { const o = arco(de, c, suave(u)); ctl.target.copy(o.alvo); camera.position.copy(o.pos); camera.up.copy(o.up); },
  };
}
