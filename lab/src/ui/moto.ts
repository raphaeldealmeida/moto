// F8.0 · A moto inteira em 3D: a casca de terceiros (L0) com as peças paramétricas da F5 (L1) dentro, no mesmo referencial.
// Serve para conferir o alinhamento e como porta de entrada do catálogo (clique numa peça abre a ficha).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { ficha, NIVEIS } from '../catalogo';
import { geometriaDirecao } from '../pecas/direcao';
import { geometriaFreioD, type Geometria } from '../pecas/freio-d';
import { geometriaTrem } from '../pecas/trem-forca';
import { geometriaLote01 } from '../pecas/lote01';
import { valor } from '../parametros';
import { h, num } from './comum';
import { malha, v3 } from './tres';

/** Medidas da casca tiradas pelo script do Blender (ref/blender/casca.py), para a conferência na página. */
const CASCA = { entreEixos: 1.3853, raioTraseiro: 0.3188, raioDianteiro: 0.2953 };

export function montarMoto(alvo: HTMLElement, destaque?: string) {
  alvo.append(h('h2', {}, 'A moto inteira em 3D'));
  alvo.append(h('p', { class: 'peq' }, 'Casca translúcida: modelo de terceiros da Pulsar NS200 com painel antigo (nível L0), alinhado pelas rodas e sem logos. Dentro, em cor: as peças paramétricas da F5 (nível L1), geradas a partir dos fatos, e as aproximadas dos lotes do catálogo (nível A: forma artística com medidas aproximadas, cotas na ficha). Clique numa peça colorida para abrir a ficha dela no catálogo.'));
  const palco = h('div', { class: 'palco3d' });
  alvo.append(palco);
  const ctl = h('div', { class: 'controles-foto' });
  ctl.innerHTML = '<label>Casca <input type="range" min="0" max="1" step="0.05" value="0.45" data-k="op"></label>'
    + '<label>Cor da casca <select data-k="cor"><option value="clara" selected>clara (para ver a forma)</option><option value="original">original (preta)</option></select></label>'
    + '<label>Explodir <input type="range" min="0" max="1" step="0.01" value="0" data-k="ex"></label>'
    + '<label><input type="checkbox" data-k="pecas" checked> peças L1 e A</label>';
  alvo.append(ctl);
  const info = h('p', { class: 'peq' }, 'Carregando a casca…');
  alvo.append(info);
  const L = valor('moto.entre_eixos'), Rt = valor('pneu.t.raio'), Rd = valor('pneu.d.raio');
  const conf = h('p', { class: 'peq' }, `Conferência da casca (antes de qualquer ajuste): entre-eixos ${num(CASCA.entreEixos * 1000, 0)} mm × ${num(L * 1000, 0)} mm da ficha (${num((CASCA.entreEixos / L - 1) * 100, 1)} %); raio do pneu traseiro ${num(CASCA.raioTraseiro * 1000, 0)} × ${num(Rt * 1000, 0)} mm; dianteiro ${num(CASCA.raioDianteiro * 1000, 0)} × ${num(Rd * 1000, 0)} mm. O garfo e o painel da casca são da Pulsar antiga, não da Dominar BR.`);
  alvo.append(conf);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  palco.append(renderer.domElement);
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 50);
  const orbita = new OrbitControls(camera, renderer.domElement);
  orbita.enableDamping = true;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x5a6478, 2.8));
  const sol = new THREE.DirectionalLight(0xffffff, 2.4); sol.position.set(-2, 4, 2); cena.add(sol);
  const chao = new THREE.GridHelper(4, 40, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.25; (chao.material as THREE.Material).transparent = true;
  chao.position.copy(v3([L / 2, 0, 0])); cena.add(chao);
  const alvo0 = v3([L / 2, 0, 0.55]);
  orbita.target.copy(alvo0);
  camera.position.copy(alvo0.clone().add(v3([0.3, 3.0, 0.6])));

  // Peças L1, agrupadas por peça, com o deslocamento de explosão a partir do centro da moto.
  interface Item { g: Geometria; obj: THREE.Group; base: THREE.Vector3; dir: THREE.Vector3 }
  const itens: Item[] = [];
  const centro = v3([L / 2, 0, 0.5]);
  for (const g of [...geometriaFreioD(), ...geometriaDirecao(), ...geometriaTrem(), ...geometriaLote01()]) {
    if (g.contexto) continue;
    const obj = new THREE.Group();
    for (const f of g.formas) {
      const m = malha(f, new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55 }));
      m.userData.peca = g.id;
      obj.add(m);
    }
    cena.add(obj);
    const cx = new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3());
    // Explosão: um pouco para fora do centro da moto e, principalmente, ao longo do eixo da peça (g.explosao), na ordem da prancha.
    itens.push({ g, obj, base: obj.position.clone(), dir: cx.sub(centro).multiplyScalar(0.5).add(v3(g.explosao).multiplyScalar(2.5)) });
  }

  // Casca L0: o GLB está no referencial ISO (Blender, z para cima); o glTF sai em y para cima, e o laboratório usa
  // v3(x, y, z) = (−y, z, −x) no Three.js. De glTF (x, z, −y) para isso, é um giro de +90° em y.
  const mats: THREE.Material[] = [];
  const originais = new Map<THREE.MeshStandardMaterial, { cor?: THREE.Color; mapa: THREE.Texture | null }>();
  new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/terceiros/ns200-casca.glb`, (gltf) => {
    gltf.scene.rotation.y = Math.PI / 2;
    gltf.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      for (const x of Array.isArray(m) ? m : m ? [m] : []) {
        x.transparent = true; x.depthWrite = false; mats.push(x);
        const s = x as THREE.MeshStandardMaterial;
        originais.set(s, { cor: s.color?.clone(), mapa: s.map ?? null });
      }
    });
    cena.add(gltf.scene);
    corCasca(); opacidade();
    if (!destacada) info.textContent = 'Arraste para girar; role para aproximar.';
  }, undefined, () => { info.textContent = 'Não foi possível carregar a casca.'; });

  const k = (n: string) => ctl.querySelector<HTMLInputElement>(`[data-k="${n}"]`)!;
  function opacidade() { for (const m of mats) m.opacity = +k('op').value; }
  /** A casca original é quase toda preta: no modo claro, cinza-claro liso, para ler a forma da moto. */
  function corCasca() {
    const clara = (k('cor') as unknown as HTMLSelectElement).value === 'clara';
    for (const [m, o] of originais) {
      if (clara) { m.map = null; m.color?.set(0xc3c9d1); } else { m.map = o.mapa; if (o.cor) m.color.copy(o.cor); }
      m.needsUpdate = true;
    }
  }
  function explodir() {
    const f = +k('ex').value;
    for (const it of itens) { it.obj.position.copy(it.base).addScaledVector(it.dir, f); it.obj.visible = k('pecas').checked; }
  }
  k('op').addEventListener('input', opacidade);
  k('cor').addEventListener('change', corCasca);
  k('ex').addEventListener('input', explodir);
  k('pecas').addEventListener('change', explodir);

  // #MOTO/<id>: a peça pedida em destaque. Cor própria (ciano, que nenhuma peça usa), contorno branco, rótulo com linha;
  // as vizinhas ficam à mostra a meia transparência, e a câmera centra na peça.
  const ray = new THREE.Raycaster();
  const COR_DESTAQUE = 0x19d3ff;
  const destacada = destaque ? itens.find((i) => i.g.id === destaque) : undefined;
  if (destacada) {
    for (const o of itens) {
      o.obj.traverse((m) => {
        const mat = (m as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (!mat || !(m as THREE.Mesh).isMesh) return;
        if (o === destacada) { mat.color.set(COR_DESTAQUE); mat.emissive.set(0x06343f); }
        else { mat.transparent = true; mat.opacity = 0.5; mat.depthWrite = false; }
      });
    }
    k('op').value = '0.25';
    const malhas: THREE.Mesh[] = [];
    destacada.obj.traverse((m) => { if ((m as THREE.Mesh).isMesh) malhas.push(m as THREE.Mesh); });
    for (const mm of malhas) mm.add(new THREE.LineSegments(new THREE.EdgesGeometry(mm.geometry, 30), new THREE.LineBasicMaterial({ color: 0xffffff })));
    k('ex').value = '0.3'; explodir();
    const caixa = new THREE.Box3().setFromObject(destacada.obj);
    const c = caixa.getCenter(new THREE.Vector3()), raio = caixa.getSize(new THREE.Vector3()).length() / 2;
    const lado = c.x < 0 ? 1 : -1;   // Three.js x = −y da moto: vê a peça pelo lado em que ela está
    orbita.target.copy(c);
    camera.position.copy(c.clone().add(v3([-0.25, lado * 0.75, 0.3])));
    // Rótulo acima da peça, puxado para o lado da câmera, com uma linha até a borda de cima dela.
    const f = ficha(destacada.g.id);
    const ponta = c.clone().add(new THREE.Vector3(0, raio * 0.45, 0));
    const ancora = c.clone().add(new THREE.Vector3(0, raio * 0.75 + 0.045, 0)).add(new THREE.Vector3(-lado * 0.05, 0, 0));
    // Linha de chamada: um tubo fino (linha de 1 px some no fundo), desenhado por cima de tudo.
    const linha = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(ponta, ancora), 1, raio * 0.012, 6), new THREE.MeshBasicMaterial({ color: COR_DESTAQUE, depthTest: false, depthWrite: false, transparent: true }));
    linha.renderOrder = 20;
    destacada.obj.add(linha); linha.position.sub(destacada.obj.position);   // acompanha a explosão
    const bolinha = new THREE.Mesh(new THREE.SphereGeometry(raio * 0.035, 12, 8), linha.material);
    bolinha.position.copy(ponta).sub(destacada.obj.position); bolinha.renderOrder = 20; destacada.obj.add(bolinha);
    const el = document.createElement('span');
    el.className = 'rotulo-destaque';
    el.innerHTML = `${f?.nome ?? destacada.g.id}${f?.modelo3d.nivel ? ` <span class="selo-nivel n-${f.modelo3d.nivel}">${f.modelo3d.nivel}</span>` : ''}`;
    const rot = new CSS2DObject(el); rot.position.copy(ancora).sub(destacada.obj.position); rot.center.set(0.5, 1);
    destacada.obj.add(rot);

    info.innerHTML = `Em destaque, em ciano: <strong>${f?.nome ?? destacada.g.id}</strong> · <a href="#CAT/${destacada.g.id}">voltar à ficha</a> · <a href="#MOTO">ver sem destaque</a>`;
  } else if (destaque) {
    info.textContent = `A peça "${destaque}" ainda não tem 3D.`;
  }
  const rotulos = new CSS2DRenderer();
  Object.assign(rotulos.domElement.style, { position: 'absolute', top: '0', left: '0', pointerEvents: 'none' });
  palco.style.position = 'relative';
  palco.append(rotulos.domElement);

  // Brilho ao passar o mouse, só na peça em destaque: ela pulsa em ciano.
  let sob: Item | null = null;
  const brilhoBase = new Map<THREE.MeshStandardMaterial, THREE.Color>();
  const matsDe = (it: Item) => { const out: THREE.MeshStandardMaterial[] = []; it.obj.traverse((m) => { if ((m as THREE.Mesh).isMesh) out.push((m as THREE.Mesh).material as THREE.MeshStandardMaterial); }); return out; };
  function apagarBrilho() { if (sob) for (const m of matsDe(sob)) { const b = brilhoBase.get(m); if (b) m.emissive.copy(b); } sob = null; renderer.domElement.style.cursor = 'grab'; }
  renderer.domElement.addEventListener('pointermove', (e) => {
    const b = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera);
    if (!destacada) return;   // o brilho é só da peça em destaque
    const hit = ray.intersectObjects([destacada.obj], true).find((x) => x.object.userData.peca);
    const it = hit ? destacada : null;
    if (it === sob) return;
    apagarBrilho();
    if (it) { sob = it; for (const m of matsDe(it)) { if (!brilhoBase.has(m)) brilhoBase.set(m, m.emissive.clone()); } renderer.domElement.style.cursor = 'pointer'; }
  });
  renderer.domElement.addEventListener('pointerleave', apagarBrilho);
  function pulsar(t: number) {
    if (!sob) return;
    const forca = 0.55 * (0.6 + 0.4 * Math.sin(t / 160));
    const cor = new THREE.Color(COR_DESTAQUE).multiplyScalar(forca);
    for (const m of matsDe(sob)) m.emissive.copy(cor);
  }

  renderer.domElement.addEventListener('click', (e) => {
    const b = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera);
    const hit = ray.intersectObjects(itens.map((i) => i.obj), true).find((x) => x.object.userData.peca);
    if (!hit) return;
    const id = hit.object.userData.peca as string;
    const f = ficha(id);
    const nv = f?.modelo3d.nivel;
    info.innerHTML = f ? `<strong>${f.nome}</strong>${nv ? ` · <span class="selo-nivel n-${nv}">${nv}</span> ${NIVEIS[nv]}` : ''} · <a href="#CAT/${id}">abrir a ficha no catálogo</a>` : id;
  });

  function tamanho() {
    const w = palco.clientWidth || 700, hh = Math.round(w * 0.6);
    renderer.setSize(w, hh); rotulos.setSize(w, hh); camera.aspect = w / hh; camera.updateProjectionMatrix();
  }
  new ResizeObserver(tamanho).observe(palco);
  tamanho();
  const quadro = () => {
    if (!alvo.isConnected) { renderer.dispose(); return; }
    orbita.update(); pulsar(performance.now()); renderer.render(cena, camera); rotulos.render(cena, camera); requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}
