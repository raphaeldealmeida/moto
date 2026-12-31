// A peça sozinha em 3D, dentro da ficha do catálogo: gira com o mouse, enquadra sozinha, mostra as medidas
// (cotas tiradas da geometria, com chave para desligar) e, quando houver, troca para o modelo detalhado feito das fotos.
import * as THREE from 'three';
import { TrackballControls } from 'three/examples/jsm/controls/TrackballControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Geometria } from '../pecas/freio-d';
import { eixoDa, medidas } from '../pecas/medidas';
import { malha, v3 } from './tres';

export interface Detalhado { arquivo: string; nota: string; partes?: string[]; centrar?: boolean }
type Vista = 'frente' | 'tras' | 'lado' | '34' | '34t' | 'moto';

export function mostrarPeca(palco: HTMLElement, g: Geometria, controles: HTMLElement, lista: HTMLElement, detalhado?: Detalhado, vista: '34' | '34t' | 'lado' | 'moto' = '34') {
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
  for (const [k, f] of g.formas.entries()) simples.add(malha(f, new THREE.MeshStandardMaterial({ color: g.cores?.[k] ?? g.cor, metalness: 0.25, roughness: 0.55 })));
  cena.add(simples);

  // Cotas: linha amarela com traço nas pontas e o valor num rótulo HTML no meio.
  const cotas = new THREE.Group();
  const finas = new THREE.Group();   // cotas de cada forma: só com a chave "todas"
  const grupos = medidas(g);
  const temTotal = !!grupos[0]?.total && grupos.some((x) => !x.total);
  const esferaDe = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getBoundingSphere(new THREE.Sphere());
  let esfera = new THREE.Box3().setFromObject(simples).getBoundingSphere(new THREE.Sphere());
  const mat = new THREE.LineBasicMaterial({ color: 0xffd23f, depthTest: false });
  grupos.forEach(({ n, cotas: cs, total }) => {
    const destino = temTotal && !total ? finas : cotas;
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
  let det: THREE.Object3D | null = null, combina = true;   // combina: o simples e o detalhado têm quase o mesmo tamanho, e as cotas servem aos dois
  controles.innerHTML = '<label><input type="checkbox" data-k="cotas" checked> medidas</label>'
    + (temTotal ? ' <label><input type="checkbox" data-k="finas"> todas as cotas no 3D</label>' : '')
    + (detalhado ? ' <label><input type="radio" name="modelo3d" value="simples"> simples</label> <label><input type="radio" name="modelo3d" value="detalhado" checked> detalhado</label>' : '');
  const chave = controles.querySelector<HTMLInputElement>('[data-k="cotas"]')!;
  const noDetalhado = () => !!det && controles.querySelector<HTMLInputElement>('input[name="modelo3d"]:checked')?.value === 'detalhado';
  const aviso = document.createElement('span'); aviso.className = 'peq'; aviso.hidden = true; aviso.textContent = 'Nesta peça o modelo simples tem outro tamanho: as medidas são dele e só aparecem com ele.';
  const mostrarCotas = () => { const v = chave.checked && (combina || !noDetalhado()); cotas.visible = v; rotulos.domElement.style.display = v ? '' : 'none'; };
  chave.addEventListener('change', mostrarCotas);
  const chaveFinas = controles.querySelector<HTMLInputElement>('[data-k="finas"]');
  chaveFinas?.addEventListener('change', () => {
    finas.visible = chaveFinas.checked;
    finas.traverse((o) => { if (o instanceof CSS2DObject) o.element.style.display = chaveFinas.checked ? '' : 'none'; });
  });
  const escolher = () => {
    const d = controles.querySelector<HTMLInputElement>('input[name="modelo3d"]:checked')?.value === 'detalhado';
    simples.visible = !d || !det; if (det) det.visible = d;
    mostrarCotas(); if (det && !combina) { esfera = esferaDe(d ? det : simples); olhar(vista); }
  };
  if (detalhado) {
    controles.querySelectorAll('input[name="modelo3d"]').forEach((r) => r.addEventListener('change', escolher));
    if (detalhado.partes) void import('./pecas-soltas').then((m) => m.pecasSoltas(detalhado.arquivo, detalhado.partes!)).then((o) => { det = o; cena.add(o); o.updateMatrixWorld(true); if (detalhado.centrar) { const meio = (x: THREE.Object3D) => new THREE.Box3().setFromObject(x).getCenter(new THREE.Vector3()), falta = meio(simples).sub(meio(o)); o.position.add(falta); o.updateMatrixWorld(true); } const t = (x: THREE.Object3D) => new THREE.Box3().setFromObject(x, true).getSize(new THREE.Vector3()).toArray(), a = t(simples), b = t(o); combina = a.every((x, k) => Math.abs(x - b[k]) < Math.max(0.008, 0.2 * b[k])); aviso.hidden = combina; escolher(); }, () => escolher());
    else new GLTFLoader().load(`${import.meta.env.BASE_URL}${detalhado.arquivo}`, (gltf) => {
      det = new THREE.Group();
      gltf.scene.rotation.y = Math.PI / 2;           // GLB em ISO (z para cima), como a casca
      det.add(gltf.scene); det.position.copy(eixoDa(g) ? v3(eixoDa(g)!.centro) : new THREE.Box3().setFromObject(simples).getCenter(new THREE.Vector3()));   // a origem do GLB é o eixo da peça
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
  const DIRECOES: Record<Vista, THREE.Vector3> = {
    frente: eixo3.clone(),                 // face de cima da peça (+y: linguetas e furos)
    tras: eixo3.clone().multiplyScalar(-1),
    lado: lateral.clone(), moto: new THREE.Vector3(0.7, 0.5, 0.65).normalize(),   // moto: de cima e de trás, igual para todas, venha o eixo de onde vier
    '34': eixo3.clone().add(new THREE.Vector3(0, 0.55, 0)).add(lateral.clone().multiplyScalar(0.35)).normalize(),
    '34t': eixo3.clone().multiplyScalar(-1).add(new THREE.Vector3(0, 0.55, 0)).add(lateral.clone().multiplyScalar(0.35)).normalize(),
  };
  function olhar(v: Vista, fov = 30) {
    camera.fov = fov; camera.updateProjectionMatrix();
    const dist = esfera.radius / Math.sin(((fov / 2) * Math.PI) / 180) * 1.1;
    camera.position.copy(esfera.center.clone().add(DIRECOES[v].clone().multiplyScalar(dist)));
    camera.up.set(0, 1, 0);
    if (Math.abs(DIRECOES[v].y) > 0.98) camera.up.set(0, 0, -1);
    giro.target.copy(esfera.center); camera.lookAt(esfera.center);
  }
  olhar(vista);
  const vistas = document.createElement('span');
  vistas.className = 'vistas-peca';
  vistas.innerHTML = 'Vista: <button data-v="frente">de frente</button><button data-v="tras">de trás</button><button data-v="lado">de lado</button><button data-v="34">3/4</button><button data-v="34t">3/4 de trás</button>';
  vistas.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => olhar(b.dataset.v as Vista)));
  controles.append(vistas, aviso);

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
