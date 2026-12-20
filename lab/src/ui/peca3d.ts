// A peça sozinha em 3D, dentro da ficha do catálogo: gira com o mouse, enquadra sozinha, mostra as medidas
// (cotas tiradas da geometria, com chave para desligar) e, quando houver, troca para o modelo detalhado feito das fotos.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Geometria } from '../pecas/freio-d';
import { eixoDa, medidas } from '../pecas/medidas';
import { malha, v3 } from './tres';

export interface Detalhado { arquivo: string; nota: string }

export function mostrarPeca(palco: HTMLElement, g: Geometria, controles: HTMLElement, lista: HTMLElement, detalhado?: Detalhado) {
  palco.style.position = 'relative';
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  palco.append(renderer.domElement);
  const rotulos = new CSS2DRenderer();
  Object.assign(rotulos.domElement.style, { position: 'absolute', top: '0', left: '0', pointerEvents: 'none' });
  palco.append(rotulos.domElement);

  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight(0xffffff, 0x5a6478, 2.6));
  const sol = new THREE.DirectionalLight(0xffffff, 2.4); sol.position.set(-2, 3, 2); cena.add(sol);
  const simples = new THREE.Group();
  for (const f of g.formas) simples.add(malha(f, new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55 })));
  cena.add(simples);

  // Cotas: linha amarela com traço nas pontas e o valor num rótulo HTML no meio.
  const cotas = new THREE.Group();
  const finas = new THREE.Group();   // cotas de cada forma: só com a chave "todas"
  const grupos = medidas(g);
  const medidasTemEnvelope = grupos[0]?.cotas[0]?.rotulo.startsWith('Ø total') ?? false;
  const esfera = new THREE.Box3().setFromObject(simples).getBoundingSphere(new THREE.Sphere());
  const mat = new THREE.LineBasicMaterial({ color: 0xffd23f, depthTest: false });
  grupos.forEach(({ n, cotas: cs }, gi) => {
    const destino = gi === 0 && grupos.length > 1 && medidasTemEnvelope ? cotas : grupos.length > 1 && medidasTemEnvelope ? finas : cotas;
    for (const c of cs) {
      const a = v3(c.a), b = v3(c.b);
      if (a.distanceTo(b) > 1e-6) {
        const linha = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), mat);
        linha.renderOrder = 10; destino.add(linha);
        for (const p of [a, b]) {
          const t = new THREE.Mesh(new THREE.SphereGeometry(esfera.radius * 0.012, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd23f, depthTest: false }));
          t.position.copy(p); t.renderOrder = 10; destino.add(t);
        }
      }
      const el = document.createElement('span');
      el.className = 'cota3d';
      el.textContent = c.rotulo + (n > 1 ? ` (×${n})` : '');
      const r = new CSS2DObject(el); r.position.copy(a.clone().lerp(b, c.t ?? 0.5)); destino.add(r);
    }
  });
  cotas.add(finas); finas.visible = false;
  finas.traverse((o) => { if (o instanceof CSS2DObject) o.element.style.display = 'none'; });
  cena.add(cotas);
  lista.innerHTML = `<ul>${grupos.map(({ n, cotas: cs }) => `<li>${cs.map((c) => c.rotulo).join(' · ')}${n > 1 ? ` <small>(${n} iguais)</small>` : ''}</li>`).join('')}</ul>`;

  // Modelo detalhado (das fotos), no mesmo lugar que o simples, para que as cotas sirvam aos dois.
  let det: THREE.Object3D | null = null;
  controles.innerHTML = '<label><input type="checkbox" data-k="cotas" checked> medidas</label>'
    + (medidasTemEnvelope ? ' <label><input type="checkbox" data-k="finas"> todas as cotas no 3D</label>' : '')
    + (detalhado ? ' <label><input type="radio" name="modelo3d" value="simples"> simples (no lugar, na moto)</label> <label><input type="radio" name="modelo3d" value="detalhado" checked> detalhado (das fotos)</label>' : '');
  const chave = controles.querySelector<HTMLInputElement>('[data-k="cotas"]')!;
  const mostrarCotas = () => { cotas.visible = chave.checked; rotulos.domElement.style.display = chave.checked ? '' : 'none'; };
  chave.addEventListener('change', mostrarCotas);
  const chaveFinas = controles.querySelector<HTMLInputElement>('[data-k="finas"]');
  chaveFinas?.addEventListener('change', () => {
    finas.visible = chaveFinas.checked;
    finas.traverse((o) => { if (o instanceof CSS2DObject) o.element.style.display = chaveFinas.checked ? '' : 'none'; });
  });
  const escolher = () => {
    const d = controles.querySelector<HTMLInputElement>('input[name="modelo3d"]:checked')?.value === 'detalhado';
    simples.visible = !d || !det; if (det) det.visible = d;
  };
  if (detalhado) {
    controles.querySelectorAll('input[name="modelo3d"]').forEach((r) => r.addEventListener('change', escolher));
    new GLTFLoader().load(`${import.meta.env.BASE_URL}${detalhado.arquivo}`, (gltf) => {
      det = new THREE.Group();
      gltf.scene.rotation.y = Math.PI / 2;           // GLB em ISO (z para cima), como a casca
      det.add(gltf.scene); det.position.copy(new THREE.Box3().setFromObject(simples).getCenter(new THREE.Vector3()));
      cena.add(det); escolher();
    });
  }

  const camera = new THREE.PerspectiveCamera(30, 1, esfera.radius / 50, esfera.radius * 50);
  const orbita = new OrbitControls(camera, renderer.domElement);
  orbita.enableDamping = true;
  orbita.target.copy(esfera.center);
  // Peça de revolução: olhar de 3/4 ao longo do eixo, para ver a face; senão, 3/4 padrão.
  const ax = eixoDa(g);
  const dir = ax ? v3(ax.eixo).normalize().multiplyScalar(-1).add(new THREE.Vector3(0, 0.55, 0)).add(new THREE.Vector3(0, 0, 0.35)).normalize() : new THREE.Vector3(1.6, 1.1, 2.2).normalize();
  camera.position.copy(esfera.center.clone().add(dir.multiplyScalar(esfera.radius / Math.sin((15 * Math.PI) / 180) * 1.1)));
  const tamanho = () => {
    const w = palco.clientWidth || 400, hh = palco.clientHeight || Math.round(w * 0.62);
    renderer.setSize(w, hh); rotulos.setSize(w, hh); camera.aspect = w / hh; camera.updateProjectionMatrix();
  };
  new ResizeObserver(tamanho).observe(palco); tamanho();
  const quadro = () => {
    if (!palco.isConnected) { renderer.dispose(); return; }
    orbita.update(); renderer.render(cena, camera); rotulos.render(cena, camera); requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}
