// A peça sozinha em 3D, dentro da ficha do catálogo: gira com o mouse, enquadra sozinha, mostra as medidas
// (cotas tiradas da geometria, com chave para desligar) e, quando houver, troca para o modelo detalhado feito das fotos.
import * as THREE from 'three';
import { TrackballControls } from 'three/examples/jsm/controls/TrackballControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Geometria } from '../pecas/freio-d';
import { eixoDa, medidas } from '../pecas/medidas';
import { malha, v3 } from './tres';

export interface Detalhado { arquivo: string; nota: string }
/** Como pôr o modelo na mesma posição de uma foto: vista da câmera e ajuste da foto (escala, giro em graus, deslocamento em % do palco). */
export interface Alinhamento { vista: 'frente' | 'tras' | 'lado' | '34'; escala: number; giro: number; dx: number; dy: number }
export interface FotoComparar { arquivo: string; legenda: string; alinhamento?: Alinhamento }

export function mostrarPeca(palco: HTMLElement, g: Geometria, controles: HTMLElement, lista: HTMLElement, detalhado?: Detalhado, fotos: FotoComparar[] = [], comparar?: HTMLElement) {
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
  // Giro livre (trackball): a peça vira para qualquer lado, inclusive de cabeça para baixo, para casar com uma foto.
  const giro = new TrackballControls(camera, renderer.domElement);
  giro.rotateSpeed = 3; giro.zoomSpeed = 1.2; giro.panSpeed = 0.6; giro.dynamicDampingFactor = 0.15;
  giro.target.copy(esfera.center);
  const ax = eixoDa(g);
  const eixo3 = ax ? v3(ax.eixo).normalize() : new THREE.Vector3(0, 1, 0);
  const lateral = new THREE.Vector3().crossVectors(eixo3, new THREE.Vector3(0, 1, 0));
  if (lateral.lengthSq() < 1e-6) lateral.set(1, 0, 0);
  lateral.normalize();
  const DIRECOES: Record<Alinhamento['vista'], THREE.Vector3> = {
    frente: eixo3.clone().multiplyScalar(-1),
    tras: eixo3.clone(),
    lado: lateral.clone(),
    '34': eixo3.clone().multiplyScalar(-1).add(new THREE.Vector3(0, 0.55, 0)).add(lateral.clone().multiplyScalar(0.35)).normalize(),
  };
  function olhar(v: Alinhamento['vista'], fov = 30) {
    camera.fov = fov; camera.updateProjectionMatrix();
    const dist = esfera.radius / Math.sin(((fov / 2) * Math.PI) / 180) * 1.1;
    camera.position.copy(esfera.center.clone().add(DIRECOES[v].clone().multiplyScalar(dist)));
    camera.up.set(0, 1, 0);
    if (Math.abs(DIRECOES[v].y) > 0.98) camera.up.set(0, 0, -1);
    giro.target.copy(esfera.center); camera.lookAt(esfera.center);
  }
  olhar(ax ? '34' : '34');
  const vistas = document.createElement('span');
  vistas.className = 'vistas-peca';
  vistas.innerHTML = 'Vista: <button data-v="frente">de frente</button><button data-v="tras">de trás</button><button data-v="lado">de lado</button><button data-v="34">3/4</button>';
  vistas.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => olhar(b.dataset.v as Alinhamento['vista'])));
  controles.append(vistas);

  // Comparar com uma foto: a foto por cima do modelo, transparente ou em "diferença" (o que não casa aparece claro).
  if (comparar && fotos.length) {
    const img = document.createElement('img');
    img.className = 'foto-sobreposta'; img.alt = 'foto para comparar'; img.hidden = true;
    palco.append(img);
    comparar.innerHTML = `<details><summary>Comparar com uma foto</summary>
      <p class="peq">Escolha a foto, ponha o modelo na mesma vista e ajuste a foto por cima. No modo "diferença", o que casa fica escuro e o que não casa aparece claro.</p>
      <label>Foto <select data-c="foto"><option value="">nenhuma</option>${fotos.map((f, i) => `<option value="${i}">${f.legenda}</option>`).join('')}</select></label>
      <label>Modo <select data-c="modo"><option value="normal">transparência</option><option value="difference">diferença</option></select></label>
      <label>Opacidade <input type="range" min="0" max="1" step="0.05" value="0.5" data-c="op"></label>
      <label>Escala <input type="range" min="0.3" max="3" step="0.01" value="1" data-c="escala"></label>
      <label>Giro <input type="range" min="-180" max="180" step="0.5" value="0" data-c="giro"></label>
      <label>Horizontal <input type="range" min="-50" max="50" step="0.25" value="0" data-c="dx"></label>
      <label>Vertical <input type="range" min="-50" max="50" step="0.25" value="0" data-c="dy"></label>
      <button data-c="copiar">copiar alinhamento</button> <code data-c="json"></code></details>`;
    const c = (n: string) => comparar.querySelector<HTMLInputElement>(`[data-c="${n}"]`)!;
    let vistaAtual: Alinhamento['vista'] = 'frente';
    const aplicar = () => {
      const i = c('foto').value;
      img.hidden = i === '';
      if (img.hidden) return;
      img.style.opacity = c('op').value;
      img.style.mixBlendMode = c('modo').value;
      img.style.transform = `translate(${c('dx').value}%, ${c('dy').value}%) rotate(${c('giro').value}deg) scale(${c('escala').value})`;
      c('json').textContent = JSON.stringify({ vista: vistaAtual, escala: +c('escala').value, giro: +c('giro').value, dx: +c('dx').value, dy: +c('dy').value });
    };
    c('foto').addEventListener('change', () => {
      const f = fotos[+c('foto').value];
      if (f) {
        img.src = `${import.meta.env.BASE_URL}${f.arquivo}`;
        const a = f.alinhamento ?? { vista: 'frente', escala: 1, giro: 0, dx: 0, dy: 0 };
        vistaAtual = a.vista;
        c('escala').value = String(a.escala); c('giro').value = String(a.giro); c('dx').value = String(a.dx); c('dy').value = String(a.dy);
        olhar(a.vista, 20);
        if (a.vista === 'frente' || a.vista === 'tras') { c('modo').value = 'difference'; c('op').value = '1'; }
      }
      aplicar();
    });
    vistas.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { vistaAtual = b.dataset.v as Alinhamento['vista']; aplicar(); }));
    for (const n of ['modo', 'op', 'escala', 'giro', 'dx', 'dy']) c(n).addEventListener('input', aplicar);
    c('copiar').addEventListener('click', () => { void navigator.clipboard?.writeText(c('json').textContent ?? ''); });
  }
  const tamanho = () => {
    const w = palco.clientWidth || 400, hh = palco.clientHeight || Math.round(w * 0.62);
    renderer.setSize(w, hh); rotulos.setSize(w, hh); camera.aspect = w / hh; camera.updateProjectionMatrix(); giro.handleResize();
  };
  new ResizeObserver(tamanho).observe(palco); tamanho();
  const quadro = () => {
    if (!palco.isConnected) { renderer.dispose(); return; }
    giro.update(); renderer.render(cena, camera); rotulos.render(cena, camera); requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}
