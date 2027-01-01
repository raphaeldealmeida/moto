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
import { geometriaDaMalha, NA_MOTO } from '../pecas/simples-da-malha';
import { valor } from '../parametros';
import { h, num } from './comum';
import { CORES, materialDe, pintar, type Cor } from './moto-cores';
import { raioX, vestirRaioX } from './moto-fantasma';
import { pecasSoltas } from './pecas-soltas';
import { cameraDaFoto, FOTOS } from './moto-foto';
import { estudioDeFoto } from './moto-luz';
import { amostrasDe, cobertura, donosEm, obedece, pedacosDe, quemTapa, Sumico, TAPA, vulto, type Cone, type Pedacos } from './moto-pedacos';
import { aoSepararNaMoto, malha, v3 } from './tres';

/** Vistas prontas: de onde se olha (graus: 0 = frente, 90 = lado esquerdo) e a altura. */
const VISTAS: [string, string, number, number][] = [['34f', '3/4 de frente', -40, 10], ['frente', 'Frente', 0, 4], ['tras', 'Traseira', 180, 4], ['dir', 'Lado direito', -90, 3], ['esq', 'Lado esquerdo', 90, 3], ['34t', '3/4 de trás', -140, 12], ['cima', 'De cima', -90, 82], ['baixo', 'Por baixo', -60, -38]];
/** Ver de perto: onde fica o centro (m: frente, esquerda, cima), de onde se olha (graus, como nas vistas), a distância (m), o raio que tem de ficar livre e a folga antes dele. */
interface Regiao { id: string; nome: string; p: [number, number, number]; az: number; el: number; d: number; raio: number; folga: number }
const REGIOES: Regiao[] = [
  { id: 'roda-d', nome: 'Roda dianteira', p: [1.363, 0, 0.2959], az: -72, el: 6, d: 1.35, raio: 0.1, folga: 0.12 },
  { id: 'roda-t', nome: 'Roda traseira', p: [0, 0, 0.3069], az: -105, el: 8, d: 1.4, raio: 0.1, folga: 0.12 },
  { id: 'motor', nome: 'Motor', p: [0.72, 0, 0.4], az: -80, el: 8, d: 1.2, raio: 0.12, folga: 0.21 },
  { id: 'painel', nome: 'Painel e guidão', p: [1.03, 0, 1.0], az: 180, el: 38, d: 1.25, raio: 0.1, folga: 0.1 },
  { id: 'suspensao', nome: 'Suspensão', p: [0.4, 0, 0.5], az: -100, el: 8, d: 0.95, raio: 0.08, folga: 0.07 },
  { id: 'escapamento', nome: 'Escapamento', p: [0.62, -0.03, 0.2], az: -70, el: -6, d: 1.15, raio: 0.1, folga: 0.12 },
];
const NADA: ReadonlySet<number> = new Set();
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
  const perto = h('div', { class: 'moto-barra moto-perto', role: 'group', 'aria-label': 'Ver de perto' }, '<span>Ver de perto</span>' + REGIOES.map((r) => `<button type="button" data-perto="${r.id}">${r.nome}</button>`).join(''));
  const volta = h('div', { class: 'moto-volta' }, '<button type="button" data-inteira>Ver a moto inteira</button><button type="button" data-esconder aria-pressed="true">Esconder o que tapa</button>'); volta.hidden = true; palco.append(volta);
  const passa = h('div', { class: 'moto-barra moto-passa' }, '<button type="button" data-passo="-1" aria-label="Foto anterior">‹</button><span></span><button type="button" data-passo="1" aria-label="Próxima foto">›</button><button type="button" data-compara>Fechar a comparação</button>'); passa.hidden = true;
  tela.append(vistas, perto, passa);
  const ctl = h('div', { class: 'controles-foto' });
  ctl.innerHTML = '<label>Moto transparente <input type="range" min="0" max="1" step="0.05" value="0.6" data-k="op"></label>'
    + '<label>Separar as peças <input type="range" min="0" max="1" step="0.01" value="0" data-k="ex"></label>';
  tela.append(ctl);
  const info = h('p', { class: 'peq' }, 'Carregando a moto…');
  tela.append(info);
  const L = valor('moto.entre_eixos');
  const sep = FOTOS.filter((f) => f.conferencia);
  alvo.append(h('details', { class: 'peq' }, `<summary>De onde vem esta moto, e o quanto ela confere</summary><p>Forma aproximada (nível A): serve para reconhecer a moto e situar as peças, não para tirar medida. Partiu do modelo da Pulsar NS200 de Nicole Rozas (CC BY-NC 4.0). Rodas, frente, farol, painel, garfo, freios, lados do tanque, tampas laterais, viga do quadro, motor, radiador, quilha, escape, corrente, espelhos, amortecedor, para-lamas e traseira foram refeitos pelas fotos da UG2 no site da Bajaj, pelo catálogo de peças e por fotos de anúncio. O entre-eixos (${num(L * 1000, 0)} mm) e os raios dos pneus são os da ficha.</p><p>Nas ${sep.length} fotos que ficaram fora da modelagem, a silhueta coincide ${num(100 * media(sep.map((f) => f.iou)), 0)} % com a da foto (área em comum sobre a área total); a casca anterior chegava a ${num(100 * media(Object.values(IOU_ANTIGA)), 0)} %. É conferência de silhueta, não medida de peça. Logos, nomes e o "200" do tanque ficaram de fora.</p><p>Por dentro: peças paramétricas geradas dos fatos (nível L1) e peças do catálogo com medidas aproximadas (nível A).</p>`));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  palco.append(renderer.domElement);
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 50);
  const orbita = new OrbitControls(camera, renderer.domElement);
  orbita.enableDamping = true; orbita.zoomToCursor = true; orbita.minDistance = 0.12; orbita.maxDistance = 6;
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
  const piso = new THREE.Mesh(new THREE.CircleGeometry(1.75, 64), new THREE.ShadowMaterial({ opacity: 0.32 })); piso.rotation.x = -Math.PI / 2; piso.position.copy(v3([L / 2, 0, 0])); piso.receiveShadow = true; cena.add(piso);
  const alvo0 = v3([L / 2, 0, 0.55]);
  orbita.target.copy(alvo0);

  // Peças L1, agrupadas por peça, com o deslocamento de explosão a partir do centro da moto.
  interface Item { g: Geometria; obj: THREE.Group; base: THREE.Vector3; dir: THREE.Vector3; /** 0: à vista; 1: escondida por tapar o foco. */ some: number; tapa: boolean; am?: Float32Array }
  const itens: Item[] = [];
  const centro = v3([L / 2, 0, 0.5]);
  for (const g of [...geometriaFreioD(), ...geometriaDirecao(), ...geometriaTrem(), ...geometriaFreioT(), ...geometriaArref(), ...geometriaOleo(), ...geometriaEletrica(), ...geometriaInjecao(), ...geometriaLote01(), ...geometriaLote17(), ...geometriaLote18(), ...geometriaLote19(), ...geometriaLote20(), ...geometriaLote21(), ...geometriaLote22(), ...geometriaLote24(), ...geometriaDaMalha().filter((g) => g.id in NA_MOTO)]) {
    if (g.contexto) continue;
    const obj = new THREE.Group();
    for (const f of g.formas) {
      const m = malha(f, new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55 }));
      m.userData.peca = g.id;
      obj.add(m);
    }
    cena.add(obj);
    const cx = new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3());
    itens.push({ g, obj, base: obj.position.clone(), dir: aoSepararNaMoto(cx, centro, g.explosao), some: 0, tapa: false });
  }

  /** Peças com malha detalhada: a forma simples segura o lugar até o arquivo chegar, na primeira vez que "Peças por dentro" abre. */
  let pediu = false;
  function detalhar() {
    if (pediu) return; pediu = true;
    for (const it of itens) {
      const d = it.g.id in NA_MOTO ? ficha(it.g.id)?.modelo3d.detalhado : undefined; if (!d?.partes) continue;
      pecasSoltas(d.arquivo, d.partes).then((nova) => {
        const antiga = (it.obj.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
        nova.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.userData.peca = it.g.id; if (it === destacada) m.material = antiga; else Object.assign(m.material, { transparent: antiga.transparent, opacity: antiga.opacity, depthWrite: antiga.depthWrite }); });
        it.obj.clear(); it.obj.add(nova); it.am = undefined; if (it.some > 0) { it.some = 0; olhou.set(9, 9, 9); }
      }).catch((e) => console.warn(`Forma detalhada de ${it.g.id} não abriu; fica a simples:`, e));
    }
  }

  // A casca está no referencial da moto (z para cima); o glTF sai em y para cima, e o laboratório usa v3(x, y, z) = (−y, z, −x).
  // De glTF (x, z, −y) para isso, é um giro de +90° em y. Cada malha tem duas roupas: a cor do acabamento e o raio X.
  let modo: 'moto' | 'pecas' = destaque ? 'pecas' : 'moto', cor: Cor = 'vermelha', comparando = -1;
  const raio = raioX(), solidos = new Map<THREE.Mesh, THREE.MeshStandardMaterial>(), fundo: THREE.Mesh[] = [];
  let pedacos: Pedacos | null = null, sumico: Sumico | null = null; const some: { value: THREE.Texture | null } = { value: null }, vultoMat = vulto(some, raio.cor);
  new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/terceiros/ns200-ug2.glb`, (gltf) => {
    gltf.scene.rotation.y = Math.PI / 2;
    gltf.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.userData.acabamento = (m.material as THREE.Material).name; solidos.set(m, materialDe(m.userData.acabamento)); } });
    fundo.push(...vestirRaioX([...solidos.keys()], raio));
    cena.add(gltf.scene);
    pedacos = pedacosDe([...solidos.keys()]); sumico = new Sumico(pedacos); some.value = sumico.tex;
    for (const [m, s] of solidos) { obedece(s, some); const d = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); obedece(d, some); m.customDepthMaterial = d; }   // quem sumiu também não faz sombra
    vestir(); if (!destacada) info.textContent = DICA;
  }, undefined, () => { info.textContent = 'Não foi possível carregar a moto.'; });

  const DICA = matchMedia('(pointer: coarse)').matches ? 'Arraste para girar; dois toques numa parte para vê-la de perto; dois dedos aproximam.' : 'Arraste para girar; dois cliques numa parte para vê-la de perto; a rodinha aproxima no cursor.';
  const k = (n: string) => ctl.querySelector<HTMLInputElement>(`[data-k="${n}"]`)!;
  /** Só a moto: sólida, com cor e sombra, sem nada por dentro. Peças por dentro: raio X, com as peças. */
  function vestir() {
    const so = modo === 'moto', escuro = document.documentElement.dataset.tema === 'escuro';
    pintar(solidos.values(), comparando >= 0 ? 'branca' : cor);
    for (const [m, s] of solidos) { m.material = so ? s : raio.fundo; m.renderOrder = so ? 0 : 8; m.castShadow = so; m.receiveShadow = so; m.visible = so || +k('op').value > 0; }
    for (const f of fundo) { f.material = so ? vultoMat : raio.frente; f.visible = !so || !!sumico?.algum; }
    raio.op.value = +k('op').value * 1.6; raio.cor.value.set(escuro ? 0x93a6bb : 0x5b6675);
    cena.environment = sala(modo); ceu.intensity = so ? 0 : 2.2; baixo.intensity = so ? 0.35 : 0; atras.intensity = so ? 0.35 : 0; sol.intensity = so ? 0.9 : 2.4; cena.environmentIntensity = so ? 1 : 0.25; grade.visible = !so; piso.visible = so; renderer.shadowMap.needsUpdate = true;
    if (!so) detalhar();
    ctl.hidden = so; palco.classList.toggle('so-moto', so); explodir();
    const marca = (raiz: HTMLElement, attr: string, v: string) => raiz.querySelectorAll<HTMLElement>(`[data-${attr}]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[attr] === v)));
    marca(modos, 'modo', modo); marca(cores, 'cor', so ? (comparando >= 0 ? 'branca' : cor) : '');
  }
  const temaMudou = new MutationObserver(vestir); temaMudou.observe(document.documentElement, { attributeFilter: ['data-tema'] });

  // Vistas prontas: a câmera vai andando em arco até lá.
  let voo: { de: THREE.Spherical; para: THREE.Spherical; alvoDe: THREE.Vector3; alvoPara: THREE.Vector3; t0: number } | null = null;
  const longe = () => (palco.clientWidth / Math.max(1, palco.clientHeight) < 1.1 ? 2.7 : 3.0);
  /** Distância que dá, em qualquer quadro, o mesmo tamanho no lado menor que `d` dá no quadro largo. */
  const deCerca = (d: number) => (d * Math.tan((16 * Math.PI) / 180)) / (Math.tan((camera.fov * Math.PI) / 360) * Math.min(1, camera.aspect));
  const esferaDe = (az: number, el: number, dist = longe()) => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; return new THREE.Spherical().setFromVector3(v3([Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]).multiplyScalar(dist)); };
  function voarPara(alvoPara: THREE.Vector3, para: THREE.Spherical, ja = false) {
    const de = new THREE.Spherical().setFromVector3(camera.position.clone().sub(orbita.target)); para.theta = de.theta + Math.atan2(Math.sin(para.theta - de.theta), Math.cos(para.theta - de.theta));
    voo = { de, para, alvoDe: orbita.target.clone(), alvoPara: alvoPara.clone(), t0: ja || matchMedia('(prefers-reduced-motion: reduce)').matches ? -1e9 : performance.now() };
  }
  function irPara(id: string, ja = false) {
    const [, , az, el] = VISTAS.find((v) => v[0] === id)!; if (comparando >= 0) comparar(-1);
    foco = null; voarPara(alvo0, esferaDe(az, el), ja); soltaVista();
    vistas.querySelectorAll<HTMLElement>('[data-vista]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vista === id)));
  }
  function voar(t: number) {
    if (!voo) return; const x = Math.min(1, (t - voo.t0) / 700), e = x * x * (3 - 2 * x), mix = (a: number, b: number) => a + (b - a) * e;
    orbita.target.lerpVectors(voo.alvoDe, voo.alvoPara, e);
    camera.position.setFromSpherical(new THREE.Spherical(mix(voo.de.radius, voo.para.radius), mix(voo.de.phi, voo.para.phi), mix(voo.de.theta, voo.para.theta))).add(orbita.target);
    if (x >= 1) voo = null;
  }
  const soltaVista = () => tela.querySelectorAll('[data-vista], [data-perto]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  orbita.addEventListener('start', () => { voo = null; soltaVista(); });

  // Ver de perto: com um ponto em foco, a câmera gira em volta dele, e o que o tapa some.
  let foco: { p: THREE.Vector3; raio: number; folga: number; fica: ReadonlySet<number>; item: Item | null } | null = null, esconder = true;
  function irRegiao(id: string) {
    const r = REGIOES.find((x) => x.id === id)!, p = v3(r.p); foco = { p, raio: r.raio, folga: r.folga, fica: NADA, item: null }; voarPara(p, esferaDe(r.az, r.el, deCerca(r.d))); soltaVista();
    perto.querySelector(`[data-perto="${id}"]`)!.setAttribute('aria-pressed', 'true');
  }
  /** Volta ao tamanho da moto inteira sem mudar o lado de onde se olha. */
  function inteira() { const e = new THREE.Spherical().setFromVector3(camera.position.clone().sub(orbita.target)); e.radius = longe(); foco = null; voarPara(alvo0, e); soltaVista(); }
  const mira = new THREE.Raycaster();
  /** O que está debaixo do ponteiro, sem contar o que está escondido. Por dentro, as peças vêm antes da casca transparente. */
  function tocado(x: number, y: number): { p: THREE.Vector3; fica: number; item: Item | null } | null {
    const b = renderer.domElement.getBoundingClientRect(); mira.setFromCamera(new THREE.Vector2(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2), camera);
    if (modo === 'pecas') { const a = mira.intersectObjects(itens.filter((i) => i.some < 0.5).map((i) => i.obj), true).find((q) => q.object.userData.peca); if (a) return { p: a.point, fica: -1, item: itens.find((i) => i.g.id === a.object.userData.peca) ?? null }; }
    for (const a of mira.intersectObjects([...solidos.keys()], false)) { const id = ((a.object as THREE.Mesh).geometry as THREE.BufferGeometry).getAttribute('pedaco').getX(a.face!.a); if (modo === 'pecas' || sumico!.aparece(id)) return { p: a.point, fica: id, item: null }; }
    return null;
  }
  /** Tocou no disco ou no cubo de uma roda: o foco vai para o eixo dela, na altura do disco. Sem isso, a porca do eixo, 8 cm à frente, levaria o centro do giro. */
  function noEixo(p: THREE.Vector3): THREE.Vector3 | null {
    if (modo === 'pecas' && +k('ex').value > 0) return null; const x = -p.z, y = -p.x, z = p.y;
    for (const [id, r] of [['roda-d', 0.15], ['roda-t', 0.115]] as const) { const [cx, , cz] = REGIOES.find((q) => q.id === id)!.p; if (Math.hypot(x - cx, z - cz) < r && Math.abs(y) < 0.16) return v3([cx, Math.max(-0.063, Math.min(0.063, y)), cz]); } return null;
  }
  function focar(x: number, y: number) {
    const a = tocado(x, y); if (!a) return; const eixo = noEixo(a.p); foco = eixo ? { p: eixo, raio: 0.07, folga: 0.03, fica: modo === 'moto' ? donosEm(pedacos!, (X, Y, Z) => Math.abs(X - eixo.x) < 0.016 && Math.hypot(Y - eixo.y, Z - eixo.z) < 0.16) : NADA, item: a.item } : { p: a.p.clone(), raio: 0.07, folga: 0.03, fica: a.fica < 0 ? NADA : new Set([pedacos!.dono[a.fica]]), item: a.item };
    const e = new THREE.Spherical().setFromVector3(camera.position.clone().sub(orbita.target)), d = deCerca(0.7); e.radius = e.radius > d * 1.05 ? d : Math.max(deCerca(0.3), e.radius * 0.6); voarPara(foco.p, e); soltaVista();
  }
  // Dois cliques ou dois toques, pela mesma conta: o navegador do celular nem sempre avisa "dblclick".
  const dedos = new Set<number>(); let toque = { x: 0, y: 0, t: -1e9 }, desceu = { x: 0, y: 0, so: false }, girou = -1e9;
  // Na pinça, o OrbitControls (three 0.187) mede o meio dos dedos na página e o quadro na janela: com a página rolada, aproximaria do ponto errado. Desconta a rolagem.
  const oc = orbita as unknown as { _updateZoomParameters?: (x: number, y: number) => void }, contaZoom = oc._updateZoomParameters?.bind(orbita);
  if (contaZoom) oc._updateZoomParameters = (x, y) => (dedos.size > 1 ? contaZoom(x - scrollX, y - scrollY) : contaZoom(x, y));
  /** Põe o centro do giro na profundidade do que está debaixo do ponteiro, sem mexer na imagem: daí a rodinha chega até a peça e não a atravessa. Com um ponto em foco, o centro já é ele. */
  const aprofunda = (x: number, y: number) => { if (comparando >= 0 || voo || (foco && foco.p.distanceTo(orbita.target) < 0.03)) return; const a = tocado(x, y); if (!a) return; const dir = orbita.target.clone().sub(camera.position).normalize(), t = a.p.clone().sub(camera.position).dot(dir); if (t > 0.05) orbita.target.copy(camera.position).addScaledVector(dir, t); };
  palco.addEventListener('wheel', (e) => { const t = performance.now(); if (e.target === renderer.domElement && e.deltaY < 0 && t - girou > 250) { voo = null; aprofunda(e.clientX, e.clientY); } girou = t; }, { capture: true, passive: true });
  palco.addEventListener('pointerdown', (e) => { if (e.target !== renderer.domElement) return; if (e.isPrimary) dedos.clear(); dedos.add(e.pointerId); if (dedos.size === 2) { voo = null; aprofunda((desceu.x + e.clientX) / 2, (desceu.y + e.clientY) / 2); } desceu = { x: e.clientX, y: e.clientY, so: dedos.size === 1 && e.button === 0 }; }, { capture: true });
  for (const ev of ['pointerup', 'pointercancel'] as const) renderer.domElement.addEventListener(ev, (e) => {
    dedos.delete(e.pointerId); if (ev === 'pointercancel' || comparando >= 0 || !desceu.so || Math.hypot(e.clientX - desceu.x, e.clientY - desceu.y) > 8) { toque.t = -1e9; return; }
    const t = performance.now(); if (t - toque.t < 400 && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 28) { toque.t = -1e9; focar(e.clientX, e.clientY); } else toque = { x: e.clientX, y: e.clientY, t };
  });
  const olhou = new THREE.Vector3(), mirou = new THREE.Vector3(); let foi = '', antesT = 0, sombraVelha = false;
  /** A cada quadro: quem tapa o foco vai sumindo, quem deixou de tapar volta. */
  function destapar(t: number) {
    const dt = Math.min(0.1, (t - antesT) / 1000); antesT = t; const vale = !!foco && esconder && comparando < 0 && !!pedacos, chave = `${vale}|${modo}|${k('ex').value}${foco?.p.x}${foco?.raio}`;
    if (chave !== foi || ((olhou.distanceToSquared(camera.position) > 1e-8 || mirou.distanceToSquared(orbita.target) > 1e-8))) {
      foi = chave; olhou.copy(camera.position); mirou.copy(orbita.target);
      palco.dataset.camera = [...camera.position.toArray(), ...orbita.target.toArray(), camera.fov, camera.aspect, camera.near].map((x) => x.toFixed(4)).join(' ');   // lido por tests/moto-cheia.mjs
      const perdeu = !!foco && foco.p.distanceTo(orbita.target) > 0.15 && !voo, c: Cone = { olho: camera.position, alvo: voo ? voo.alvoPara : orbita.target, raio: foco?.raio ?? 0, folga: foco?.folga ?? 0, fica: perdeu || !foco ? NADA : foco.fica };
      if (sumico) sumico.alvo = vale && modo === 'moto' ? quemTapa(pedacos!, c, sumico.alvo) : new Set();
      for (const it of itens) { it.tapa = false; if (vale && modo === 'pecas' && it !== foco!.item && it !== destacada) { it.am ??= amostrasEm(it); it.tapa = cobertura(it.am, () => 0, 1, c, it.obj.position)[0] > TAPA; } }
    }
    if (sumico?.anda(dt)) { sombraVelha = true; if (modo === 'moto') for (const f of fundo) f.visible = true; } else if (sombraVelha) { sombraVelha = false; renderer.shadowMap.needsUpdate = true; if (modo === 'moto') for (const f of fundo) f.visible = sumico!.algum; }
    for (const it of itens) { const para = it.tapa ? 1 : 0; if (it.some === para) continue; it.some = para > it.some ? Math.min(1, it.some + dt / 0.3) : Math.max(0, it.some - dt / 0.3); apagar(it); }
    const longeDaMoto = comparando < 0 && !voo?.alvoPara.equals(alvo0) && (orbita.target.distanceTo(alvo0) > 0.05 || camera.position.distanceTo(orbita.target) < 0.85 * longe()); volta.hidden = !longeDaMoto;
    const eb = volta.querySelector<HTMLElement>('[data-esconder]')!; eb.hidden = !foco; eb.setAttribute('aria-pressed', String(esconder));
  }
  const amostrasEm = (it: Item) => { const p = it.obj.position.clone(); it.obj.position.set(0, 0, 0); const a = amostrasDe(it.obj); it.obj.position.copy(p); it.obj.updateMatrixWorld(true); return a; };
  function apagar(it: Item) {
    it.obj.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (!m) return; const b = (m.userData.inteiro ??= { op: m.opacity, tr: m.transparent, dw: m.depthWrite }) as { op: number; tr: boolean; dw: boolean }, tr = b.tr || it.some > 0; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = b.op * (1 - 0.92 * it.some); m.depthWrite = b.dw && it.some === 0; });
  }

  /** A foto e a moto lado a lado, com a câmera da foto. −1 fecha. */
  function comparar(i: number) {
    const abre = i >= 0; comparando = abre ? (i + FOTOS.length) % FOTOS.length : -1; voo = null; foco = null; if (abre) modo = 'moto';
    foto.hidden = passa.hidden = !abre; vistas.hidden = perto.hidden = abre; topo.hidden = abre; par.classList.toggle('comparando', abre); orbita.enabled = !abre;
    if (abre) {
      const f = FOTOS[comparando], img = foto.querySelector('img')!; img.src = `${import.meta.env.BASE_URL}pecas/ug2/${f.id}.png`; img.alt = `Foto da Dominar NS200 branca: ${f.nome}`;
      foto.querySelector('figcaption')!.textContent = 'Foto: Bajaj do Brasil';
      passa.querySelector('span')!.textContent = `${f.nome} (${comparando + 1} de ${FOTOS.length})`;
      info.textContent = `As fotos do site são da moto branca; o modelo fica branco para comparar. Nesta foto a silhueta coincide ${num(100 * f.iou, 0)} %${f.conferencia ? ' (foto que não foi usada para modelar)' : ''}.`;
      cameraDaFoto(camera, f.c, (p) => v3(p), palco.clientWidth / Math.max(1, palco.clientHeight));
    } else { camera.up.set(0, 1, 0); camera.clearViewOffset(); info.textContent = DICA; orbita.update(); }
    vestir(); tamanho();
  }
  alvo.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button'); if (!b) return; const d = b.dataset;
    if (d.modo) { modo = d.modo as typeof modo; vestir(); }
    else if (d.cor) { cor = d.cor as Cor; modo = 'moto'; vestir(); }
    else if (d.vista) irPara(d.vista);
    else if (d.perto) irRegiao(d.perto); else if ('inteira' in d) inteira(); else if ('esconder' in d) esconder = !esconder;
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

  let acompanha: THREE.Vector3 | null = null;   // para onde vai a peça em destaque
  let separado = 0;   // a separação de antes, para a câmera acompanhar a peça em destaque
  function explodir() {
    const f = +k('ex').value;
    if (acompanha && foco?.item?.dir === acompanha) {   // só enquanto ela está em foco: a câmera fica entre o lugar da peça na moto e onde ela está, e se afasta o bastante para mostrar os dois (P96)
      const anda = acompanha.clone().multiplyScalar(f - separado), olho = camera.position.clone().sub(orbita.target); voo = null;
      olho.setLength(Math.max(0.3, olho.length() + acompanha.length() * (f - separado) * 0.8)); orbita.target.addScaledVector(anda, 0.5); foco.p.addScaledVector(anda, 0.5); camera.position.copy(orbita.target).add(olho);
    }
    separado = f;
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
    orbita.target.copy(c); foco = { p: c.clone(), raio: Math.min(0.12, Math.max(0.03, raio)), folga: raio, fica: NADA, item: destacada }; esconder = false;   // a peça pedida já se destaca pela cor: esconder fica à escolha
    // A que anda muito (a tampa da embreagem) é vista mais de lado, para a fileira de onde ela saiu aparecer na ordem.
    camera.position.copy(c.clone().add(v3(destacada.dir.length() > 0.8 ? [0.6, lado * 0.5, 0.3] : [-0.25, lado * 0.75, 0.3]))); acompanha = destacada.dir;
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
    const hit = ray.intersectObjects(itens.filter((i) => i.some < 0.5).map((i) => i.obj), true).find((x) => x.object.userData.peca);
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
    voar(performance.now()); if (comparando < 0) orbita.update(); destapar(performance.now());
    // As faixas ficam a 1 mm da pintura: o plano de perto acompanha a distância, senão a profundidade não as separa.
    const perto = Math.max(0.01, (camera.position.distanceTo(comparando < 0 ? orbita.target : alvo0) - 1.25) * 0.8); if (Math.abs(perto - camera.near) > 0.02 * camera.near) { camera.near = perto; camera.far = perto + 14; camera.updateProjectionMatrix(); } pulsar(performance.now()); renderer.render(cena, camera); requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}
