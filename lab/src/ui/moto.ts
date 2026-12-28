// F8.0 e P68 · A moto inteira em 3D. "Só a moto": a casca sólida como a Dominar NS200 UG2 (nível A), nas quatro cores da Bajaj, com vistas prontas
// e a foto ao lado, no mesmo ângulo. "Peças por dentro": a casca vira raio X e as peças da F5 (L1) e do catálogo (A) aparecem no lugar.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import cameras from '../../../dados/casca-ug2-cameras.json';
import { ficha, NIVEIS } from '../catalogo';
import { geometriaArref } from '../pecas/arrefecimento';
import { geometriaDirecao } from '../pecas/direcao';
import { geometriaEletrica } from '../pecas/eletrica';
import { geometriaInjecao } from '../pecas/injecao';
import { geometriaFreioD, type Geometria } from '../pecas/freio-d';
import { geometriaFreioT } from '../pecas/freio-t';
import { geometriaOleo } from '../pecas/lubrificacao';
import { geometriaTrem } from '../pecas/trem-forca';
import { geometriaLote01 } from '../pecas/lote01';
import { geometriaLote17 } from '../pecas/lote17';
import { geometriaLote18 } from '../pecas/lote18';
import { geometriaLote19 } from '../pecas/lote19';
import { geometriaLote20 } from '../pecas/lote20';
import { geometriaLote21 } from '../pecas/lote21';
import { geometriaLote22 } from '../pecas/lote22';
import { geometriaLote24 } from '../pecas/lote24';
import { valor } from '../parametros';
import { h, num } from './comum';
import { CORES, materialDe, pintar, type Cor } from './moto-cores';
import { raioX, vestirRaioX } from './moto-fantasma';
import { cameraDaFoto, FOTOS } from './moto-foto';
import { estudioDeFoto } from './moto-luz';
import { malha, v3 } from './tres';

/** Vistas prontas: de onde se olha (graus: 0 = frente, 90 = lado esquerdo) e a altura. */
const VISTAS: [string, string, number, number][] = [['34f', '3/4 de frente', -40, 10], ['frente', 'Frente', 0, 4], ['tras', 'Traseira', 180, 4], ['dir', 'Lado direito', -90, 3], ['esq', 'Lado esquerdo', 90, 3], ['34t', '3/4 de trás', -140, 12], ['cima', 'De cima', -90, 82], ['baixo', 'Por baixo', -60, -38]];
const IOU_ANTIGA: Record<string, number> = cameras.iouAntigaNaConferencia;
const media = (l: number[]) => l.reduce((s, x) => s + x, 0) / l.length;

export function montarMoto(alvo: HTMLElement, destaque?: string) {
  alvo.append(h('h2', {}, 'A moto inteira em 3D'));
  alvo.append(h('p', { class: 'peq' }, 'A Dominar NS200 UG2, para girar. Em <strong>Peças por dentro</strong>, a moto fica transparente e cada peça aparece no lugar dela; clique numa para abrir a ficha.'));
  const modos = h('div', { class: 'moto-barra moto-modos' }, '<button type="button" data-modo="moto">Só a moto</button><button type="button" data-modo="pecas">Peças por dentro</button>');
  const cores = h('div', { class: 'moto-barra', role: 'group', 'aria-label': 'Cor da moto' }, (Object.keys(CORES) as Cor[]).map((c) => `<button type="button" data-cor="${c}" title="${CORES[c].bajaj}"><i style="background:${CORES[c].amostra}"></i>${CORES[c].nome}</button>`).join(''));
  const topo = h('div', { class: 'moto-topo' }); topo.append(modos, cores);
  const tela = h('div', { class: 'moto-tela' }); alvo.append(tela); tela.append(topo);
  const palco = h('div', { class: 'palco3d palco-moto' });
  const foto = h('figure', { class: 'moto-foto' }, '<img alt=""><figcaption></figcaption>'); foto.hidden = true;
  const par = h('div', { class: 'moto-par' }); par.append(foto, palco); tela.append(par);
  const cheiaB = h('button', { type: 'button', class: 'moto-cheia-b' }); palco.append(cheiaB);
  const vistas = h('div', { class: 'moto-barra', role: 'group', 'aria-label': 'Vistas' }, VISTAS.map(([id, nome]) => `<button type="button" data-vista="${id}">${nome}</button>`).join('') + '<button type="button" class="moto-compara" data-compara>Comparar com a foto</button>');
  const passa = h('div', { class: 'moto-barra moto-passa' }, '<button type="button" data-passo="-1" aria-label="Foto anterior">‹</button><span></span><button type="button" data-passo="1" aria-label="Próxima foto">›</button><button type="button" data-compara>Fechar a comparação</button>'); passa.hidden = true;
  tela.append(vistas, passa);
  const ctl = h('div', { class: 'controles-foto' });
  ctl.innerHTML = '<label>Moto transparente <input type="range" min="0" max="1" step="0.05" value="0.6" data-k="op"></label>'
    + '<label>Separar as peças <input type="range" min="0" max="1" step="0.01" value="0" data-k="ex"></label>';
  tela.append(ctl);
  const info = h('p', { class: 'peq' }, 'Carregando a moto…');
  tela.append(info);
  const L = valor('moto.entre_eixos');
  const sep = FOTOS.filter((f) => f.conferencia);
  alvo.append(h('details', { class: 'peq' }, `<summary>De onde vem esta moto, e o quanto ela confere</summary><p>Forma aproximada (nível A): serve para reconhecer a moto e situar as peças, não para tirar medida. Partiu do modelo da Pulsar NS200 de Nicole Rozas (CC BY-NC 4.0). Frente, farol, painel, garfo, freios, lados do tanque, viga do quadro, motor, radiador, quilha, escape, corrente, espelhos, amortecedor, para-lamas e traseira foram refeitos pelas fotos da UG2 no site da Bajaj, pelo catálogo de peças e por fotos de anúncio. O entre-eixos (${num(L * 1000, 0)} mm) e os raios dos pneus são os da ficha.</p><p>Nas ${sep.length} fotos que ficaram fora da modelagem, a silhueta coincide ${num(100 * media(sep.map((f) => f.iou)), 0)} % com a da foto (área em comum sobre a área total); a casca anterior chegava a ${num(100 * media(Object.values(IOU_ANTIGA)), 0)} %. É conferência de silhueta, não medida de peça. Logos, nomes e o "200" do tanque ficaram de fora.</p><p>Por dentro: peças paramétricas geradas dos fatos (nível L1) e peças do catálogo com medidas aproximadas (nível A).</p>`));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  palco.append(renderer.domElement);
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 50);
  const orbita = new OrbitControls(camera, renderer.domElement);
  orbita.enableDamping = true;
  const pmrem = new THREE.PMREMGenerator(renderer); const salas: Partial<Record<'moto' | 'pecas', THREE.Texture>> = {};
  const sala = (m: 'moto' | 'pecas') => salas[m] ??= m === 'moto' ? pmrem.fromScene(estudioDeFoto(), 0.03).texture : pmrem.fromScene(new RoomEnvironment(), 0.04).texture;   // cada ambiente só é preparado quando o modo dele abre
  const ceu = new THREE.HemisphereLight(0xffffff, 0x5a6478, 1); cena.add(ceu);
  const sol = new THREE.DirectionalLight(0xffffff, 2.4); sol.position.copy(v3([1.6, -1.6, 3.4])); sol.target.position.copy(v3([L / 2, 0, 0])); cena.add(sol, sol.target);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 6; sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.012; Object.assign(sol.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 8 });
  const baixo = new THREE.DirectionalLight(0xffffff, 0); baixo.position.copy(v3([0.2, -1.4, -2.2])); baixo.target.position.copy(v3([L / 2, 0, 0.3])); const atras = new THREE.DirectionalLight(0xffffff, 0); atras.position.copy(v3([-2.4, 0.5, 1.5])); atras.target.position.copy(v3([L / 2, 0, 0.6])); cena.add(baixo, baixo.target, atras, atras.target);   // luz por baixo: sem ela o escapamento some no escuro
  const grade = new THREE.GridHelper(4, 40, 0x8a8f99, 0x8a8f99);
  (grade.material as THREE.Material).opacity = 0.25; (grade.material as THREE.Material).transparent = true;
  grade.position.copy(v3([L / 2, 0, 0])); cena.add(grade);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.32 })); piso.rotation.x = -Math.PI / 2; piso.position.copy(v3([L / 2, 0, 0])); piso.receiveShadow = true; cena.add(piso);
  const alvo0 = v3([L / 2, 0, 0.55]);
  orbita.target.copy(alvo0);

  // Peças L1, agrupadas por peça, com o deslocamento de explosão a partir do centro da moto.
  interface Item { g: Geometria; obj: THREE.Group; base: THREE.Vector3; dir: THREE.Vector3 }
  const itens: Item[] = [];
  const centro = v3([L / 2, 0, 0.5]);
  for (const g of [...geometriaFreioD(), ...geometriaDirecao(), ...geometriaTrem(), ...geometriaFreioT(), ...geometriaArref(), ...geometriaOleo(), ...geometriaEletrica(), ...geometriaInjecao(), ...geometriaLote01(), ...geometriaLote17(), ...geometriaLote18(), ...geometriaLote19(), ...geometriaLote20(), ...geometriaLote21(), ...geometriaLote22(), ...geometriaLote24()]) {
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

  // A casca está no referencial da moto (z para cima); o glTF sai em y para cima, e o laboratório usa v3(x, y, z) = (−y, z, −x).
  // De glTF (x, z, −y) para isso, é um giro de +90° em y. Cada malha tem duas roupas: a cor do acabamento e o raio X.
  let modo: 'moto' | 'pecas' = destaque ? 'pecas' : 'moto', cor: Cor = 'vermelha', comparando = -1;
  const raio = raioX(), solidos = new Map<THREE.Mesh, THREE.MeshStandardMaterial>(), fundo: THREE.Mesh[] = [];
  new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/terceiros/ns200-ug2.glb`, (gltf) => {
    gltf.scene.rotation.y = Math.PI / 2;
    gltf.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) solidos.set(m, materialDe((m.material as THREE.Material).name)); });
    fundo.push(...vestirRaioX([...solidos.keys()], raio));
    cena.add(gltf.scene); vestir();
    if (!destacada) info.textContent = 'Arraste para girar; role para aproximar.';
  }, undefined, () => { info.textContent = 'Não foi possível carregar a moto.'; });

  const k = (n: string) => ctl.querySelector<HTMLInputElement>(`[data-k="${n}"]`)!;
  /** Só a moto: sólida, com cor e sombra, sem nada por dentro. Peças por dentro: raio X, com as peças. */
  function vestir() {
    const so = modo === 'moto', escuro = document.documentElement.dataset.tema === 'escuro';
    pintar(solidos.values(), comparando >= 0 ? 'branca' : cor);
    for (const [m, s] of solidos) { m.material = so ? s : raio.fundo; m.renderOrder = so ? 0 : 8; m.castShadow = so; m.receiveShadow = so; m.visible = so || +k('op').value > 0; }
    for (const f of fundo) f.visible = !so;
    raio.op.value = +k('op').value * 1.6; raio.cor.value.set(escuro ? 0x93a6bb : 0x5b6675);
    cena.environment = sala(modo); ceu.intensity = so ? 0 : 2.2; baixo.intensity = so ? 0.35 : 0; atras.intensity = so ? 0.35 : 0; sol.intensity = so ? 0.9 : 2.4; cena.environmentIntensity = so ? 1 : 0.25; grade.visible = !so; piso.visible = so; renderer.shadowMap.needsUpdate = true;
    ctl.hidden = so; palco.classList.toggle('so-moto', so); explodir();
    const marca = (raiz: HTMLElement, attr: string, v: string) => raiz.querySelectorAll<HTMLElement>(`[data-${attr}]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[attr] === v)));
    marca(modos, 'modo', modo); marca(cores, 'cor', so ? (comparando >= 0 ? 'branca' : cor) : '');
  }
  const temaMudou = new MutationObserver(vestir); temaMudou.observe(document.documentElement, { attributeFilter: ['data-tema'] });

  // Vistas prontas: a câmera vai andando em arco até lá.
  let voo: { de: THREE.Spherical; para: THREE.Spherical; alvoDe: THREE.Vector3; t0: number } | null = null;
  const longe = () => (palco.clientWidth / Math.max(1, palco.clientHeight) < 1.1 ? 2.7 : 3.0);
  const esferaDe = (az: number, el: number) => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; return new THREE.Spherical().setFromVector3(v3([Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]).multiplyScalar(longe())); };
  function irPara(id: string, ja = false) {
    const [, , az, el] = VISTAS.find((v) => v[0] === id)!; if (comparando >= 0) comparar(-1);
    const para = esferaDe(az, el), de = new THREE.Spherical().setFromVector3(camera.position.clone().sub(orbita.target));
    para.theta = de.theta + Math.atan2(Math.sin(para.theta - de.theta), Math.cos(para.theta - de.theta));
    voo = { de, para, alvoDe: orbita.target.clone(), t0: ja || matchMedia('(prefers-reduced-motion: reduce)').matches ? -1e9 : performance.now() };
    vistas.querySelectorAll<HTMLElement>('[data-vista]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vista === id)));
  }
  function voar(t: number) {
    if (!voo) return; const x = Math.min(1, (t - voo.t0) / 700), e = x * x * (3 - 2 * x), mix = (a: number, b: number) => a + (b - a) * e;
    orbita.target.lerpVectors(voo.alvoDe, alvo0, e);
    camera.position.setFromSpherical(new THREE.Spherical(mix(voo.de.radius, voo.para.radius), mix(voo.de.phi, voo.para.phi), mix(voo.de.theta, voo.para.theta))).add(orbita.target);
    if (x >= 1) voo = null;
  }
  const soltaVista = () => vistas.querySelectorAll('[data-vista]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  orbita.addEventListener('start', () => { voo = null; soltaVista(); });

  /** A foto e a moto lado a lado, com a câmera da foto. −1 fecha. */
  function comparar(i: number) {
    const abre = i >= 0; comparando = abre ? (i + FOTOS.length) % FOTOS.length : -1; voo = null; if (abre) modo = 'moto';
    foto.hidden = passa.hidden = !abre; vistas.hidden = abre; topo.hidden = abre; par.classList.toggle('comparando', abre); orbita.enabled = !abre;
    if (abre) {
      const f = FOTOS[comparando], img = foto.querySelector('img')!; img.src = `${import.meta.env.BASE_URL}pecas/ug2/${f.id}.png`; img.alt = `Foto da Dominar NS200 branca: ${f.nome}`;
      foto.querySelector('figcaption')!.textContent = 'Foto: Bajaj do Brasil';
      passa.querySelector('span')!.textContent = `${f.nome} (${comparando + 1} de ${FOTOS.length})`;
      info.textContent = `As fotos do site são da moto branca; o modelo fica branco para comparar. Nesta foto a silhueta coincide ${num(100 * f.iou, 0)} %${f.conferencia ? ' (foto que não foi usada para modelar)' : ''}.`;
      cameraDaFoto(camera, f.c, (p) => v3(p), palco.clientWidth / Math.max(1, palco.clientHeight));
    } else { camera.up.set(0, 1, 0); camera.clearViewOffset(); info.textContent = 'Arraste para girar; role para aproximar.'; orbita.update(); }
    vestir(); tamanho();
  }
  alvo.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button'); if (!b) return; const d = b.dataset;
    if (d.modo) { modo = d.modo as typeof modo; vestir(); }
    else if (d.cor) { cor = d.cor as Cor; modo = 'moto'; vestir(); }
    else if (d.vista) irPara(d.vista);
    else if (d.passo) comparar(comparando + +d.passo + FOTOS.length);
    else if ('compara' in d) { if (comparando >= 0) { comparar(-1); irPara('34f', true); } else comparar(FOTOS.findIndex((f) => f.id === 'giro-03')); }
  });

  // Tela cheia (botão, tecla F, Esc), nos dois modos e na comparação. Onde o navegador não deixa (iPhone), a página ocupa a janela só pelo estilo.
  let cheia = false, rolagem = 0;
  const rotuloCheia = () => { const nome = cheia ? 'Sair da tela cheia' : 'Tela cheia'; cheiaB.innerHTML = `<span aria-hidden="true">${cheia ? '✕' : '⛶'}</span> <span class="rot">${nome}</span>`; cheiaB.setAttribute('aria-label', nome); cheiaB.title = `${nome} (tecla ${cheia ? 'Esc' : 'F'})`; };
  const porCheia = (x: boolean) => { if (x === cheia) return; if (x) rolagem = scrollY; cheia = x; tela.classList.toggle('moto-cheia', x); document.documentElement.classList.toggle('sis-trava', x); if (!x) scrollTo({ top: rolagem, behavior: 'instant' }); rotuloCheia(); };
  async function alternarCheia() { if (cheia) { if (document.fullscreenElement) await document.exitFullscreen(); porCheia(false); return; } porCheia(true); try { await tela.requestFullscreen?.(); } catch (e) { console.warn('Tela cheia só na janela:', e); } }
  const aoMudarCheia = () => { if (!alvo.isConnected) { document.removeEventListener('fullscreenchange', aoMudarCheia); return; } if (!document.fullscreenElement) porCheia(false); };
  const aoTeclar = (ev: KeyboardEvent) => {
    if (!tela.isConnected) { document.removeEventListener('keydown', aoTeclar); if (cheia) document.documentElement.classList.remove('sis-trava'); return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return;
    if (ev.key === 'Escape' && cheia && !document.fullscreenElement) porCheia(false); else if (ev.key.toLowerCase() === 'f' && !(ev.target as HTMLElement).matches?.('select, textarea, input:not([type=range])')) { ev.preventDefault(); void alternarCheia(); }
  };
  cheiaB.addEventListener('click', () => { void alternarCheia(); }); document.addEventListener('fullscreenchange', aoMudarCheia); document.addEventListener('keydown', aoTeclar); rotuloCheia();

  function explodir() {
    const f = +k('ex').value;
    for (const it of itens) { it.obj.position.copy(it.base).addScaledVector(it.dir, f); it.obj.visible = modo === 'pecas'; }
  }
  k('op').addEventListener('input', vestir);
  k('ex').addEventListener('input', explodir);

  // #MOTO/<id>: a peça pedida em destaque. Cor própria (ciano, que nenhuma peça usa), contorno branco, selo no canto;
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
    k('op').value = '0.35';
    const malhas: THREE.Mesh[] = [];
    destacada.obj.traverse((m) => { if ((m as THREE.Mesh).isMesh) malhas.push(m as THREE.Mesh); });
    for (const mm of malhas) mm.add(new THREE.LineSegments(new THREE.EdgesGeometry(mm.geometry, 30), new THREE.LineBasicMaterial({ color: 0xffffff })));
    k('ex').value = '0.3'; explodir();
    const caixa = new THREE.Box3().setFromObject(destacada.obj);
    const c = caixa.getCenter(new THREE.Vector3()), raio = caixa.getSize(new THREE.Vector3()).length() / 2;
    const lado = c.x < 0 ? 1 : -1;   // Three.js x = −y da moto: vê a peça pelo lado em que ela está
    orbita.target.copy(c);
    camera.position.copy(c.clone().add(v3([-0.25, lado * 0.75, 0.3])));
    // Selo fixo no canto do palco (não cobre a vista): o nome da peça, com a mesma cor do destaque.
    const f = ficha(destacada.g.id);
    const selo = document.createElement('div');
    selo.className = 'selo-destaque';
    selo.innerHTML = `<span class="ponto"></span>${f?.nome ?? destacada.g.id}${f?.modelo3d.nivel ? ` <span class="selo-nivel n-${f.modelo3d.nivel}">${f.modelo3d.nivel}</span>` : ''}`;
    palco.style.position = 'relative';
    palco.append(selo);
    info.innerHTML = `Em destaque, em ciano: <strong>${f?.nome ?? destacada.g.id}</strong> · <a href="#CAT/${destacada.g.id}">abrir a ficha</a> · <a href="#MOTO">ver sem destaque</a>`;
  } else if (destaque) {
    info.textContent = `A peça "${destaque}" ainda não tem 3D.`;
  }
  if (!destacada) { camera.position.copy(alvo0).add(v3([1, -1, 0.3])); irPara('34f', true); }
  vestir();

  // Brilho ao passar o mouse, só na peça em destaque: ela pulsa em ciano.
  let sob: Item | null = null;
  const brilhoBase = new Map<THREE.MeshStandardMaterial, THREE.Color>();
  const matsDe = (it: Item) => { const out: THREE.MeshStandardMaterial[] = []; it.obj.traverse((m) => { const mat = (m as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if ((m as THREE.Mesh).isMesh && m.userData.peca && mat && 'emissive' in mat) out.push(mat); }); return out; };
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

  // Clique só conta se o mouse quase não andou (arrastar para girar não seleciona peça).
  let apertou = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointerdown', (e) => { apertou = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('click', (e) => {
    if (modo === 'moto' || Math.hypot(e.clientX - apertou.x, e.clientY - apertou.y) > 5) return;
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
    const w = palco.clientWidth || 700, hh = palco.clientHeight || Math.round(w * 0.6);
    if (comparando >= 0) { renderer.setSize(w, hh, false); cameraDaFoto(camera, FOTOS[comparando].c, (p) => v3(p), w / hh); return; }
    // Quadro estreito (celular): abre o campo de visão para a moto não ficar cortada dos lados.
    camera.fov = 2 * Math.atan(Math.tan((32 / 2) * Math.PI / 180) * Math.max(1, 1.5 / (w / hh))) * 180 / Math.PI;
    renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix();
  }
  new ResizeObserver(tamanho).observe(palco);
  tamanho();
  const quadro = () => {
    if (!tela.isConnected) { renderer.dispose(); temaMudou.disconnect(); if (cheia) document.documentElement.classList.remove('sis-trava'); return; }
    voar(performance.now()); if (comparando < 0) orbita.update();
    // As faixas ficam a 1 mm da pintura: o plano de perto acompanha a distância, senão a profundidade não as separa.
    const perto = Math.max(0.01, (camera.position.distanceTo(comparando < 0 ? orbita.target : alvo0) - 1.25) * 0.8); if (Math.abs(perto - camera.near) > 0.02 * camera.near) { camera.near = perto; camera.far = perto + 14; camera.updateProjectionMatrix(); } pulsar(performance.now()); renderer.render(cena, camera); requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}
