// A peça sozinha em 3D, dentro da ficha do catálogo: gira com o mouse, enquadra sozinha.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Geometria } from '../pecas/freio-d';
import { malha } from './tres';

export function mostrarPeca(palco: HTMLElement, g: Geometria) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  palco.append(renderer.domElement);
  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight(0xffffff, 0x445066, 2.4));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(-2, 3, 2); cena.add(sol);
  const obj = new THREE.Group();
  for (const f of g.formas) obj.add(malha(f, new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55 })));
  cena.add(obj);
  const esfera = new THREE.Box3().setFromObject(obj).getBoundingSphere(new THREE.Sphere());
  const camera = new THREE.PerspectiveCamera(30, 1, esfera.radius / 50, esfera.radius * 50);
  const orbita = new OrbitControls(camera, renderer.domElement);
  orbita.enableDamping = true;
  orbita.target.copy(esfera.center);
  // Vista de 3/4 pelo lado em que a peça aparece na moto.
  camera.position.copy(esfera.center.clone().add(new THREE.Vector3(1.6, 1.1, 2.2).normalize().multiplyScalar(esfera.radius * 4.2)));
  const tamanho = () => { const w = palco.clientWidth || 400, hh = Math.round(w * 0.62); renderer.setSize(w, hh); camera.aspect = w / hh; camera.updateProjectionMatrix(); };
  new ResizeObserver(tamanho).observe(palco); tamanho();
  const quadro = () => { if (!palco.isConnected) { renderer.dispose(); return; } orbita.update(); renderer.render(cena, camera); requestAnimationFrame(quadro); };
  requestAnimationFrame(quadro);
}
