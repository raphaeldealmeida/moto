// F5 · Freio traseiro no lugar, em 3D (P10.1): a cadeia da E016 nas peças (pé → pedal → haste → mestre → ABS → pinça →
// pastilhas → disco → roda), vista explodida reversível, isolamento, corte pela pinça, ficha de cada peça e o procedimento
// de troca das pastilhas do manual. P39: peças modeladas das fotos que andam com o pedal, e passeio de 6 passos. O contexto (roda, eixo, balança) vem do trem de força; a unidade ABS, do freio dianteiro.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { cadeiaFreio, pedalParaTravar } from '../modelos/freio';
import { entradaPedal, valor } from '../parametros';
import { geometriaFreioD, esc, soma, type Geometria, type V3 } from '../pecas/freio-d';
import { geometriaFreioT, refFreioT, CAMINHO_FLUIDO_T } from '../pecas/freio-t';
import { geometriaTrem } from '../pecas/trem-forca';
import { peca } from '../pecas/grafo';
import { CAUDA_T, COTAS_FREIO_T, deslocarFreioT, estadoFreioT, FOLGA_REAL_T, FOLGA_T, FUNDO_MESTRE_T, FUNDO_PINCA_T, giroFreioT, MOLA_T, PARTES_T, pedalParaForca, PONTA_T, torcaoT, torceT, type ArquivoT } from '../pecas/freio-t-vivo';
import type { P3 } from '../pecas/freio-vivo';
import { G, h, num } from './comum';
import { chamadas, cortar, materialDeCorte, passeio, seta, type Chamada } from './mecanismo';
import { girarEmYMoto, malha, mostrarFicha as ficharPeca, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'A pinça traseira tem um pistão só. Como ela aperta as duas faces do disco?',
  'O pedal multiplica a força do pé. Onde fica o braço curto, e para que lado ele empurra a haste?',
  'O fluido do pedal passa pela mesma unidade ABS do freio dianteiro. Os dois circuitos se misturam lá dentro?',
];
const CONTEXTO = new Set(['roda.t', 'roda.t.eixo', 'quadro.balanca']);

export function montarF5FreioT(el: HTMLElement, arg = '') {
  el.append(h('h2', {}, 'Freio traseiro no lugar, em 3D'));
  const convite = document.createElement('button');
  convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Freio traseiro por dentro: passeio em 6 passos';
  el.append(convite);
  { const p = h('p', { class: 'nota' }); p.innerHTML = 'Há uma página nova deste freio, em avaliação: <a href="#F5-FREIOT/nova">abrir a página nova</a>.'; el.append(p); }
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/E016-freio-traseiro.md</code>):<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Geometria <strong>gerada a partir dos fatos</strong> (nível L1), nada medido. A pinça, as pastilhas, o disco, o pedal, o cilindro mestre e o reservatório têm a forma tirada de fotos das peças. '
    + 'O disco à direita vem da foto do manual BR; a posição da pinça (no alto do disco, sobre a balança), do eixo do pedal, do mestre e do reservatório vem da figura de roteamento das mangueiras do ABS (Anexo C), com o disco de 230 mm como escala. '
    + 'A razão do pedal e o pistão da pinça são suposições (pendência P08), as mesmas da <a href="#E016">E016 (freio traseiro)</a>. '
    + 'Arraste para girar, role para aproximar, clique numa peça; duplo clique centraliza nela.</p>';
  el.append(av);

  const grade = h('div', { class: 'grade f5' });
  const visual = h('div', { class: 'visual' });
  const lado = h('div', { class: 'lado' });
  grade.append(visual, lado);
  el.append(grade);
  const palco = h('div', { class: 'palco3d' });
  const rotulos = h('div', { class: 'rotulos3d' });
  palco.append(rotulos);
  visual.append(palco);
  const comando = h('div', { class: 'comando3d' });
  visual.append(comando);
  const giros = h('div', { class: 'giros' });
  palco.append(giros);
  const legenda = h('p', { class: 'legenda3d' });
  visual.append(legenda);

  // ---------- Cena ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  palco.prepend(renderer.domElement);
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 20);
  const ctl = new OrbitControls(camera, renderer.domElement);
  ctl.enableDamping = true;
  ctl.zoomToCursor = true;
  let focoAlvo: THREE.Vector3 | null = null;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x445066, 2.2));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(-1.5, 2.5, 1.2); cena.add(sol);
  const luzDaCamera = new THREE.DirectionalLight(0xffffff, 1.2); luzDaCamera.position.set(-0.3, 0.4, 1); camera.add(luzDaCamera); cena.add(camera);
  const r = refFreioT();
  const chao = new THREE.GridHelper(2.4, 24, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.25; (chao.material as THREE.Material).transparent = true;
  chao.position.copy(v3([0.4, 0, 0])); cena.add(chao);

  // Dois cortes: na pinça, de través pelo meio do pistão, do olhal do eixo ao dorso (sai a metade da frente); no mestre, ao comprido (sai a metade de fora).
  const corte = new THREE.Plane().setFromNormalAndCoplanarPoint(v3(r.t).normalize(), v3(soma(r.centroPinca, esc(r.t, 0.001))));
  const corteMestre = new THREE.Plane().setFromNormalAndCoplanarPoint(v3([0, -r.lado, 0]), v3(soma(r.fimBraco, [0, r.lado * 0.00015, 0])));
  const DO_MESTRE = new Set(['freio.t.cilindro_mestre']);
  const DA_PINCA = ['freio.t.pinca', 'freio.t.pistao', 'freio.t.pastilha_pistao', 'freio.t.pastilha_fixa', 'freio.t.disco', 'freio.t.pino', 'freio.t.sangrador', 'freio.t.banjo'];
  const CORTADAS = new Set([...DA_PINCA, ...DO_MESTRE]);
  /** O que fica à vista em "Só a pinça" e em "Só o pedal e o mestre". */
  const SO_PINCA = new Set([...DA_PINCA, 'quadro.balanca', 'roda.t.eixo']);
  const SO_MESTRE = new Set(['freio.t.cilindro_mestre', 'freio.t.pedal', 'freio.t.reservatorio']);

  interface Item { g: Geometria; grupo: THREE.Group; mats: THREE.MeshStandardMaterial[]; base: THREE.Vector3; extra: THREE.Vector3 }
  const itens = new Map<string, Item>();
  const geos: Geometria[] = [
    ...geometriaTrem().filter((g) => CONTEXTO.has(g.id)).map((g) => ({ ...g, contexto: true, explosao: [0, 0, 0] as V3 })),
    ...geometriaFreioD().filter((g) => g.id === 'abs.unidade'),
    ...geometriaFreioT(),
  ];
  for (const g of geos) {
    const grupo = new THREE.Group();
    const mats: THREE.MeshStandardMaterial[] = [];
    for (const f of g.formas) {
      const mat = new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55, transparent: true, opacity: g.contexto ? 0.15 : 1, side: THREE.DoubleSide });
      mats.push(mat);
      const m = malha(f, mat);
      m.userData.peca = g.id;
      grupo.add(m);
    }
    cena.add(grupo);
    itens.set(g.id, { g, grupo, mats, base: new THREE.Vector3(), extra: new THREE.Vector3() });
  }

  // Peças detalhadas (Blender, das fotos) no lugar das simples; se não carregarem, ficam as simples.
  const base3 = (x: V3, y: V3, z: V3, pos: V3) => new THREE.Matrix4().makeBasis(v3(x), v3(y), v3(z)).setPosition(v3(pos));
  const frente = esc(r.t, -1), Yl: V3 = [0, r.lado, 0];
  const QUADRO: Record<ArquivoT, THREE.Matrix4> = {
    pinca: base3(frente, r.c, Yl, r.centroPinca), disco: base3(frente, r.c, Yl, [r.eixo[0], r.yDisco, r.eixo[2]]),
    mestre: base3([1, 0, 0], [0, 1, 0], [0, 0, 1], r.fimBraco), reserva: base3([1, 0, 0], [0, 1, 0], [0, 0, 1], r.reservatorio),
  };
  const quadroDe = (arquivo: ArquivoT, id: string) => {
    const q = new THREE.Group(); q.applyMatrix4(QUADRO[arquivo]); itens.get(id)!.grupo.add(q); return q;
  };
  const vivas = new Map<string, THREE.Mesh>(), detalhadas = new Set<string>();
  const SIMPLES = new Map([...itens].map(([id, it]) => [id, it.grupo.children.length]));
  for (const arquivo of ['pinca', 'disco', 'mestre', 'reserva'] as ArquivoT[]) {
    new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/freio-t-${arquivo}.glb`, (gltf) => {
      const quadros = new Map<string, THREE.Group>();
      gltf.scene.traverse((o) => {
        const p = PARTES_T[o.name];
        if (!(o instanceof THREE.Mesh) || !p) return;
        const it = itens.get(p.peca)!;
        if (!quadros.has(p.peca)) {
          quadros.set(p.peca, quadroDe(arquivo, p.peca)); detalhadas.add(p.peca);
          // As formas simples saem; só a mangueira do reservatório continua.
          it.grupo.children.slice(0, SIMPLES.get(p.peca)).forEach((c, k) => { c.visible = it.g.formas[k].tipo === 'tubo'; if (c.visible) it.mats[k].color.set(0x1d1f22); });
        }
        const mat = materialDeCorte(p.cor, { metalness: 0.2, roughness: 0.55 }, ['pistao', 'pastilhaPistao', 'pistaoMestre'].includes(p.anda) ? -1 : 1);
        const m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, mat);
        if (o.name === 'vedador') mat.userData.parede = 0x5a6068;   // no corte, parede mais clara que a seção, para se ver a borracha entortar
        if (/vedador|guarda_po|labio/.test(o.name)) (mat.userData.secao as THREE.Color).set(0x15171b);   // borracha escura também na seção
        if (o.name === 'copo_reserva') mat.userData.vidro = 0.42;                                          // copo translúcido: vê-se o nível
        m.userData.peca = p.peca; quadros.get(p.peca)!.add(m); it.mats.push(mat); vivas.set(o.name, m);
      });
      aplicarVisual();
    });
  }
  // Fluido: enche o que sobra entre o pistão e o fundo. Cresce na pinça, encolhe no mestre.
  const corFluido = new THREE.Color(0xf2b632), corPressao = new THREE.Color(0xe0301e);
  const fluido = (id: string, arquivo: ArquivoT, raio: number) => {
    const mat = materialDeCorte(0xf2b632, { metalness: 0, roughness: 0.35, emissive: 0x3a2400 }, 1);
    const g3 = new THREE.CylinderGeometry(raio / 1000, raio / 1000, 0.001, 64); g3.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(g3, mat); m.userData.peca = id; m.visible = false; quadroDe(arquivo, id).add(m); itens.get(id)!.mats.push(mat); return { m, mat };
  };
  const fPinca = fluido('freio.t.pinca', 'pinca', 14.95), fMestre = fluido('freio.t.cilindro_mestre', 'mestre', 6.9);
  /** Ponto de um referencial das peças detalhadas (mm) na cena. */
  const naCena = (arquivo: ArquivoT, p: P3) => new THREE.Vector3(p[0] / 1000, p[1] / 1000, p[2] / 1000).applyMatrix4(QUADRO[arquivo]);
  // Setas: quem empurra quem.
  const setas = {
    pistao: [seta(naCena('pinca', [1, -8, 36]), naCena('pinca', [1, -8, 13]), 0.0011)],
    pinca: [seta(naCena('pinca', [1, 47, -20]), naCena('pinca', [1, 47, 14]), 0.0011, 0xcf7a30), seta(naCena('pinca', [1, -8, -38]), naCena('pinca', [1, -8, -12]), 0.0011, 0xcf7a30)],
    borrachaVai: [seta(naCena('pinca', [-0.5, 12.6, 31]), naCena('pinca', [-0.5, 12.6, 19]), 0.0005)],
    borrachaVolta: [seta(naCena('pinca', [-0.5, 12.6, 19]), naCena('pinca', [-0.5, 12.6, 31]), 0.0005, 0x2f6fd0)],
    pe: [seta(naCena('mestre', [184, -44, 28]), naCena('mestre', [184, -44, -14]), 0.0016)],
    haste: [seta(naCena('mestre', [-15, -9, -8]), naCena('mestre', [-15, -9, 20]), 0.0012)],
  };
  for (const s of Object.values(setas).flat()) { s.visible = false; cena.add(s); }

  // Pulsos do fluido nas duas mangueiras (mestre → ABS → pinça).
  const pulsos: { m: THREE.Mesh; curva: THREE.CatmullRomCurve3; fase: number; trecho: string }[] = [];
  for (const id of CAMINHO_FLUIDO_T) {
    const curva = itens.get(id)!.grupo.children[0].userData.curva as THREE.CatmullRomCurve3;
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff5a3c }));
      cena.add(m); pulsos.push({ m, curva, fase: i / 8, trecho: id });
    }
  }

  // ---------- Controles ----------
  const estado = { manete: pedalParaForca(100), maneteAlvo: pedalParaForca(100), pe: 100, abs: true, explosao: 0, corte: false, isolar: 'tudo', nomes: true, selecionada: 'freio.t.pinca', setas: [] as (keyof typeof setas)[], repete: false, ciclo: null as [number, number] | null };
  const vivo = () => estadoFreioT(estado.manete);
  const naPinca = (x: number, y: number, z: number): V3 => soma(soma(r.centroPinca, esc(frente, x / 1000)), soma(esc(r.c, y / 1000), [0, (r.lado * z) / 1000, 0]));
  const dir = (x: number, y: number, z: number): V3 => soma(soma(esc(frente, x), esc(r.c, y)), [0, r.lado * z, 0]);
  const VISTAS: Record<string, () => [V3, V3]> = {
    lado: () => [[0.3, r.lado * 0.1, 0.4], [0.05, r.lado * 2.0, 0.35]],
    pinca: () => [naPinca(12, -34, 12), dir(-0.23, 0.197, 0.493)],
    pincaCorte: () => [naPinca(0, -4, 8), dir(0.3, 0.045, 0.06)],
    pincaAberta: () => [naPinca(6, 34, 72), dir(0.68, 0.17, 0.33)],
    borracha: () => [naPinca(-1, 14.2, 24), dir(0.05, -0.008, 0.005)],
    pedal: () => [soma(r.fimBraco, [0.03, 0, 0.12]), [0.14, r.lado * 0.86, 0.2]],
    pedalCorte: () => [soma(r.fimBraco, [0.085, r.lado * 0.01, 0.045]), [0.055, r.lado * 0.56, 0.1]],
    cima: () => [[0.35, 0, 0.4], [0.02, r.lado * 0.15, 1.6]],
  };
  let camAlvo: { alvo: THREE.Vector3; pos: THREE.Vector3 } | null = null;
  /** Leva a câmera até a vista; em tela estreita, mais longe, para a peça caber. */
  const irPara = (x: string, ja = false) => {
    const [a, d] = VISTAS[x](), k = Math.max(1, 1.15 / (palco.clientWidth / Math.max(1, palco.clientHeight)));
    focoAlvo = null; camAlvo = { alvo: v3(a), pos: v3(soma(a, esc(d, k))) };
    if (ja) { ctl.target.copy(camAlvo.alvo); camera.position.copy(camAlvo.pos); camAlvo = null; }
  };
  renderer.domElement.addEventListener('pointerdown', () => { camAlvo = null; });
  renderer.domElement.addEventListener('wheel', () => { camAlvo = null; }, { passive: true });
  irPara('lado', true);

  const form = h('form', { class: 'controles' });
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void, onde?: HTMLElement) => {
    const lab = h('label'); const out = h('output');
    lab.append(h('span', {}, rot), out);
    const i = document.createElement('input');
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo), value: String(v) });
    const mostrar = () => { out.textContent = fmt(Number(i.value)); };
    i.addEventListener('input', () => { mostrar(); aoMudar(Number(i.value)); });
    lab.append(i); (onde ?? form).append(lab); mostrar();
    return (x: number) => { i.value = String(x); mostrar(); };
  };
  const noPe = (x: number) => { const e = estadoFreioT(x); return x === 0 ? 'solto' : e.pressiona ? `${num(x * 100, 0)} % pisado, ${num(e.forca, 0)} N do pé` : `${num(x * 100, 0)} % pisado, só fechando folgas`; };
  const poePedal = slider('Pedal do freio traseiro', 0, 1, 0.005, estado.manete, noPe, (x) => { estado.manete = estado.maneteAlvo = x; estado.repete = false; estado.ciclo = null; atualizar(); }, comando);
  const poeExplosao = slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.explosao = x; aplicarVisual(); });
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void, onde?: HTMLElement) => {
    const lab = h('label', { class: 'marca' });
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = v;
    i.addEventListener('change', () => aoMudar(i.checked));
    lab.append(i, h('span', {}, rot)); (onde ?? form).append(lab); return (x: boolean) => { i.checked = x; };
  };
  const poeAbs = marca('ABS ligado (alivia a pressão quando a roda vai travar)', true, (x) => { estado.abs = x; atualizar(); });
  const poeCorte = marca('Cortar a pinça e o cilindro mestre', false, (x) => { estado.corte = x; aplicarVisual(); }, comando);
  const frase = h('p', { class: 'frase' });
  comando.append(frase);
  marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  const escolha = (rot: string, opcoes: [string, string][], aoMudar: (v: string) => void) => {
    const s = document.createElement('select');
    s.innerHTML = opcoes.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => aoMudar(s.value));
    const lab = h('label', { class: 'escolha' }); lab.append(h('span', {}, rot), s); form.append(lab); return s;
  };
  const selVista = escolha('De onde olhar', [['lado', 'Vista: lado direito'], ['pinca', 'Vista: pinça de perto'], ['pincaCorte', 'Vista: pinça, de frente para o corte'], ['pedal', 'Vista: pedal e cilindro mestre'], ['pedalCorte', 'Vista: cilindro mestre, de frente para o corte'], ['cima', 'Vista: de cima']], (v) => irPara(v, true));
  const selIsolar = escolha('O que ver', [['tudo', 'Mostrar tudo'], ['so-pinca', 'Só a pinça e o disco'], ['so-mestre', 'Só o pedal, o mestre e o reservatório'], ['hidraulico', 'Isolar: só o caminho do fluido'], ['pedal', 'Isolar: pedal, mestre e reservatório'], ['abs', 'Isolar: só o ABS (sensor, roda fônica, unidade)']], (v) => { estado.isolar = v; aplicarVisual(); atualizar(); });
  lado.append(form);
  const leit = h('dl', { class: 'leituras f5' });
  lado.append(leit);
  const proc = h('div', { class: 'procedimento' });
  lado.append(proc);
  const ficha = h('div', { class: 'ficha' });
  visual.append(ficha);
  const base = import.meta.env.BASE_URL;
  const refs = h('details', { class: 'fatos referencias' });
  refs.innerHTML = '<summary>Imagens de referência dos manuais (de onde saíram as peças e o arranjo)</summary><div class="figs">'
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p37-freio-traseiro.jpg" alt="Catálogo de peças, prancha 37: freio traseiro explodido"><figcaption>Catálogo de peças NS200 (BS IV), prancha 37: pinça, cilindro mestre, reservatório, mangueira, pastilhas. <code>manuais/bajaj-pulsar-ns200-parts-manual.pdf</code></figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p38-pedal-freio-traseiro.jpg" alt="Catálogo de peças, prancha 38: pedal do freio traseiro"><figcaption>Prancha 38: pedal, eixo, interruptor da luz de freio e molas.</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}pecas/abs-mangueiras-traseiro.jpg" alt="Roteamento das mangueiras do ABS traseiro"><figcaption>Training Notes FI USD ABS (Anexo C): mestre traseiro → ABS → pinça, pela balança. Daqui saiu o arranjo (escala pelo disco).</figcaption></figure>`
    + '</div>';
  visual.append(refs);

  const HIDRAULICO = new Set(['freio.t.reservatorio', 'freio.t.cilindro_mestre', ...CAMINHO_FLUIDO_T, 'abs.unidade', 'freio.t.banjo', 'freio.t.pinca', 'freio.t.pistao', 'freio.t.sangrador']);
  const PEDAL = new Set(['freio.t.pedal', 'freio.t.cilindro_mestre', 'freio.t.reservatorio']);
  const ABS = new Set(['abs.unidade', 'abs.sensor_t', 'abs.fonica_t']);

  // Cadeia da E016: linear na força do pé até a roda travar (limite de aderência e de carga da E001/E003).
  const e = entradaPedal();
  const unitario = cadeiaFreio(e.cadeia);           // por 1 N no pé
  const trava = pedalParaTravar(unitario, e.g, e.L, e.x, e.h, e.mu);
  const massa = unitario.forcaPneu / unitario.desaceleracao, LENTA = 15, V0 = 40 / 3.6;
  let veloc = V0, paradaHa = 0, giro = 0;
  /** O que dizer agora, conforme a fase do curso. */
  function mostrarGiros() {
    const s = vivo(), v = valores();
    giros.innerHTML = `<div class="motor"><b>Fluido na pinça</b> <strong>${num(v.pDepois / 1e5, 1)} bar</strong><small>${s.pressiona ? `cada pastilha aperta com ${num(v.aperto, 0)} N` : s.fase === 0 ? 'pedal solto' : 'o fluido anda quase sem esforço; pressão só depois de fechar as folgas'}</small></div>`
      + `<div class="cambio"><b>Moto</b> <strong>${num(veloc * 3.6, 0)} km/h</strong><small>${v.travada && veloc > 0 ? 'roda travada: o pneu escorrega' : v.pneu > 0 ? (veloc > 0 ? 'freando só com o traseiro' : 'já parou; o pedal segue pisado') : veloc < V0 ? 'voltando a andar' : `roda em câmera lenta, ${LENTA} vezes`}</small></div>`;
    const texto = [
      'Solto: há folga entre as pastilhas e o disco, que gira livre',
      'O pedal empurra a haste, e o pistão do mestre tampa o furinho do reservatório: o fluido fica preso',
      'O fluido empurra o único pistão da pinça: a pastilha do lado dele anda até o disco',
      'Aquela pastilha já encostou: agora é a pinça que desliza e traz a outra',
      'As duas pastilhas encostaram: pisar mais só aumenta a pressão e o aperto',
    ][s.fase];
    frase.innerHTML = `<strong>${texto}.</strong> Folga real suposta: ${num(FOLGA_REAL_T, 2)} mm de cada lado; o desenho mostra ${num(FOLGA_T / FOLGA_REAL_T, 0)} vezes maior.`;
  }
  function valores() {
    const pAntes = unitario.pressao * estado.pe;
    const passou = estado.pe > trava.forcaPe;
    const pDepois = estado.abs && passou ? trava.pressao : pAntes;
    const k = pDepois / unitario.pressao;            // força no pé "efetiva" depois do ABS
    return {
      pAntes, pDepois, passou, haste: unitario.forcaMestre * estado.pe,
      aperto: unitario.forcaAperto * k, atrito: unitario.forcaAtrito * k, torque: unitario.torqueDisco * k,
      pneu: Math.min(unitario.forcaPneu * k, trava.forcaPneu), travada: passou && !estado.abs,
    };
  }
  const bar = (p: number) => `${num(p / 1e5, 1)} bar`;
  const N = (f: number) => `${num(f, 0)} N`;
  function valorDaPeca(id: string): string | null {
    const v = valores();
    switch (id) {
      case 'freio.t.pedal': return `${N(estado.pe)} no pé → ${N(v.haste)} na haste`;
      case 'freio.t.cilindro_mestre': case 'freio.t.mangueira_mestre_abs': return `pressão ${bar(v.pAntes)}`;
      case 'abs.unidade': return estado.abs && v.passou ? `entrada ${bar(v.pAntes)} · saída ${bar(v.pDepois)} (aliviando o canal traseiro)` : `canal traseiro passa direto: ${bar(v.pAntes)}`;
      case 'freio.t.mangueira_abs_pinca': case 'freio.t.banjo': case 'freio.t.pinca': return `pressão ${bar(v.pDepois)}`;
      case 'freio.t.pistao': return `aperto ${N(v.aperto)}`;
      case 'freio.t.pastilha_pistao': case 'freio.t.pastilha_fixa': return `atrito ${N(v.atrito / 2)} nesta face`;
      case 'freio.t.disco': return `torque ${num(v.torque, 0)} N·m`;
      case 'roda.t': return v.travada ? 'travada: o pneu escorrega' : `força no solo ${N(v.pneu)}`;
      default: return null;
    }
  }

  function atualizar() {
    estado.pe = vivo().forca;
    const v = valores();
    const linhas: [string, string][] = [
      ['Força na haste do mestre', N(v.haste)],
      ['Pressão antes do ABS', bar(v.pAntes)],
      ['Pressão na pinça', bar(v.pDepois) + (estado.abs && v.passou ? ' (ABS aliviando)' : '')],
      ['Aperto do pistão', N(v.aperto)],
      ['Torque no disco', `${num(v.torque, 0)} N·m`],
      ['Força no solo', v.travada ? 'roda travada' : `${N(v.pneu)} (${num(v.pneu / (unitario.forcaPneu / unitario.desaceleracao) / G, 2)} g)`],
      ['A roda trava a partir de', `${N(trava.forcaPe)} no pé (${num(trava.dTraseiro / G, 2)} g)`],
    ];
    leit.innerHTML = linhas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    legenda.textContent = estado.isolar.startsWith('so-') ? 'Clique numa peça para ver a ficha dela. Arraste para girar.' : v.passou
      ? (estado.abs ? 'Passou do limite: o ABS fecha a entrada e abre a saída do canal traseiro; a pressão na pinça fica no valor de travar, e o pedal pulsa.' : 'Sem ABS, passou do limite: a roda traseira trava e o pneu escorrega.')
      : 'Os pulsos vermelhos são o fluido sob pressão. A cor das mangueiras avermelha com a pressão; as pastilhas encostam no disco quando há força.';
    mostrarFicha(); mostrarGiros();
  }

  function aplicarVisual() {
    const so = estado.isolar === 'so-pinca' ? SO_PINCA : estado.isolar === 'so-mestre' ? SO_MESTRE : null;
    rotulos.classList.toggle('guia', !!so);
    chao.visible = !so;
    for (const [id, it] of itens) {
      const contexto = it.g.contexto === true;
      let visivel = true, fantasma = contexto;
      // A balança e o eixo dão o lugar na vista fechada; no corte e na explosão só atrapalham.
      if (so) visivel = so.has(id) && !(contexto && (estado.corte || estado.explosao > 0.05));
      else if (estado.isolar === 'hidraulico') fantasma ||= !HIDRAULICO.has(id);
      else if (estado.isolar === 'pedal') fantasma ||= !PEDAL.has(id);
      else if (estado.isolar === 'abs') fantasma ||= !ABS.has(id);
      if (estado.corte && !so) fantasma ||= !CORTADAS.has(id) && id !== 'freio.t.pedal';
      const sel = id === estado.selecionada;
      for (const m of it.mats) {
        const vidro = m.userData.vidro as number | undefined;
        m.opacity = fantasma ? (so ? 0.2 : contexto ? 0.12 : 0.1) : vidro ?? 1;
        m.depthWrite = !fantasma && !vidro;
        if (m.userData.parede) m.color.set(estado.corte ? m.userData.parede as number : 0x22262c);
        if (!m.userData.corte) m.emissive.set(sel ? 0x553311 : 0x000000);
        cortar(m, estado.corte && CORTADAS.has(id) ? [DO_MESTRE.has(id) ? corteMestre : corte] : null);
        m.needsUpdate = true;
      }
      it.grupo.visible = visivel;
    }
  }

  function mostrarFicha() { ficharPeca(ficha, estado.selecionada, valorDaPeca(estado.selecionada), selecionar, new Set(itens.keys())); }
  function selecionar(id: string) { estado.selecionada = id; aplicarVisual(); mostrarFicha(); }

  // Rótulos em HTML; as peças pequenas só ganham nome de perto.
  const GRANDES = new Set(['freio.t.pedal', 'freio.t.cilindro_mestre', 'freio.t.reservatorio', 'abs.unidade', 'freio.t.mangueira_mestre_abs', 'freio.t.mangueira_abs_pinca', 'freio.t.disco', 'freio.t.pinca']);
  const rot = new Map<string, HTMLElement>();
  for (const g of geos) {
    if (g.contexto) continue;
    const d = h('span', { 'data-peca': g.id }, peca(g.id).nome.replace(/ \(.*\)$/, ''));
    d.addEventListener('click', () => selecionar(g.id));
    rotulos.append(d); rot.set(g.id, d);
  }

  const ray = new THREE.Raycaster();
  let inicio = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointerdown', (ev) => { inicio = { x: ev.clientX, y: ev.clientY }; });
  renderer.domElement.addEventListener('pointerup', (ev) => {
    if (Math.hypot(ev.clientX - inicio.x, ev.clientY - inicio.y) > 4) return;
    const b = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((ev.clientX - b.left) / b.width) * 2 - 1, -((ev.clientY - b.top) / b.height) * 2 + 1), camera);
    const alvos = [...itens.values()].filter((it) => it.grupo.visible && it.mats[0].opacity > 0.5).map((it) => it.grupo);
    const hit = ray.intersectObjects(alvos, true).find((x) => !(estado.corte && CORTADAS.has(x.object.userData.peca) && (DO_MESTRE.has(x.object.userData.peca) ? corteMestre : corte).distanceToPoint(x.point) < 0));
    if (hit) selecionar(hit.object.userData.peca);
  });
  renderer.domElement.addEventListener('dblclick', () => {
    const it = itens.get(estado.selecionada)!;
    focoAlvo = v3(it.g.rotulo).add(it.grupo.position);
  });

  // ---------- Laço ----------
  const pressaoMax = 40e5;
  const corMangueira = (p: number) => new THREE.Color(0x1d1f22).lerp(new THREE.Color(0xd6402e), Math.min(p / pressaoMax, 1));
  const zero = new THREE.Vector3(), qId = new THREE.Quaternion();
  const desenhaChamadas = chamadas(palco);
  /** Nomes do modo de perto: onde a linha toca a peça (mm, no referencial dela), com e sem corte. */
  type Nome = { t: string; parte: string; em: P3; corte?: P3 | null; so?: 'corte' | 'aberta' | 'fechada'; perto?: boolean };
  const NOMES_PINCA: Nome[] = [
    { t: 'Pinça (desliza)', parte: 'corpo_pinca', em: [-2, 4, 42.5], corte: [-1, 33, 10] },
    { t: 'Suporte (parado)', parte: 'suporte', em: [52, -34, 21], corte: [-1, -62, 14] },
    { t: 'Eixo da roda passa aqui', parte: 'arruela_eixo', em: [0, -85.5, 34], corte: null, so: 'fechada' },
    { t: 'Pino-guia da frente', parte: 'guia_0', em: [47.5, 17, 30.5], corte: null }, { t: 'Pino-guia de baixo', parte: 'guia_1', em: [-4, -33, 40], corte: [-1, -33, 34], so: 'corte' }, { t: 'Pino-guia de baixo', parte: 'guia_1', em: [0, -33, 22], so: 'aberta' },
    { t: 'Disco', parte: 'disco', em: [-88, 48, 2], corte: null, so: 'fechada' }, { t: 'Disco', parte: 'disco', em: [0, 0, 0], corte: [-1, 72, 0], so: 'corte' }, { t: 'Disco', parte: 'disco', em: [98, 6, 2], so: 'aberta' },
    { t: 'Pastilha do pistão', parte: 'pastilha_pistao_atrito', em: [18, 6, 8], corte: [-1, 8, 8] }, { t: 'Outra pastilha', parte: 'pastilha_fixa_atrito', em: [18, 6, -8], corte: [-1, 8, -8] },
    { t: 'Pistão (um só)', parte: 'pistao', em: [6, 13.5, 28], corte: [-1, -13, 30] }, { t: 'Borracha que segura o fluido', parte: 'vedador', em: [6, 16.3, 25.5], corte: [-1, 16.3, 25.5], perto: true }, { t: 'Vão para onde a borracha entorta', parte: 'corpo_pinca', em: [-1, 16.4, 23.2], so: 'corte', perto: true }, { t: 'Borracha contra poeira', parte: 'guarda_po', em: [-4, -16.4, 20], so: 'aberta' }, { t: 'Borracha contra poeira', parte: 'guarda_po', em: [-1, 16, 20], so: 'corte', perto: true },
    { t: 'Sangrador', parte: 'sangrador', em: [13, 42, 38], so: 'fechada', corte: null }, { t: 'Entrada da mangueira', parte: 'banjo', em: [35, 27, 38], so: 'fechada', corte: null },
    { t: 'Mola das pastilhas', parte: 'mola', em: [16, 21.4, 11], so: 'aberta' }, { t: 'Pino das pastilhas', parte: 'pino', em: [-32.4, 20, 8], so: 'aberta' },
    { t: 'Fluido', parte: '_pinca', em: [0, 0, 0], so: 'corte' },
  ];
  const NOMES_MESTRE: Nome[] = [
    { t: 'Pedal', parte: 'pedal', em: [95, -36, -8] }, { t: 'Aqui o pé pisa', parte: 'pedal', em: [184, -52, -25] }, { t: 'Eixo do pedal', parte: 'eixo_pedal', em: [37.5, -38, 0] }, { t: 'Braço curto', parte: 'eixo_pedal', em: [5, -3.2, -2] },
    { t: 'Haste', parte: 'haste', em: [4, -4, 19] }, { t: 'Cilindro mestre', parte: 'corpo_mestre', em: [6, -8, 60], corte: [8.6, 0, 74] }, { t: 'Pistão do mestre', parte: 'pistao_mestre', em: [0, 0, 48], corte: [-3, 0, 50] },
    { t: 'Reservatório', parte: 'copo_reserva', em: [0, -20, -4] }, { t: 'Furinho do reservatório', parte: 'corpo_mestre', em: [-7.6, 0, 61.8], so: 'corte' },
    { t: 'Mola', parte: 'mola_mestre', em: [5, 0, 84], so: 'corte' }, { t: 'Mola do pedal', parte: 'mola_pedal', em: [37.5, 25, 10], corte: null }, { t: 'Parafuso que aperta o pedal no eixo', parte: 'parafuso_pedal', em: [22, -29.5, 14], corte: null }, { t: 'Saída para a mangueira', parte: 'banjo_mestre', em: [12, 0, 109], corte: null }, { t: 'Fluido', parte: '_mestre', em: [0, 0, 0], so: 'corte' },
  ];
  const deNome = (l: Nome[]) => l.map((n) => { const d = h('span', {}, n.t); d.style.display = 'none'; d.addEventListener('click', () => selecionar(n.parte === '_mestre' ? 'freio.t.cilindro_mestre' : n.parte === '_pinca' ? 'freio.t.pinca' : PARTES_T[n.parte].peca)); rotulos.append(d); return { ...n, d }; });
  const nomesPinca = deNome(NOMES_PINCA), nomesMestre = deNome(NOMES_MESTRE);
  const pa = new THREE.Vector3(), SO_POR_DENTRO = new Set(['pistao', 'vedador', 'pastilha_pistao_atrito', 'pastilha_fixa_atrito', 'pistao_mestre']);
  function nomear(w: number, hh: number) {
    const lista: Chamada[] = [], aberta = estado.explosao > 0.6;
    for (const [l, modo] of [[nomesPinca, 'so-pinca'], [nomesMestre, 'so-mestre']] as const) for (const n of l) {
      let p: P3 | null = estado.corte ? (n.corte === undefined ? n.em : n.corte) : n.em;
      if (n.so === 'corte' && (!estado.corte || aberta) || n.so === 'aberta' && !aberta || n.so === 'fechada' && aberta || SO_POR_DENTRO.has(n.parte) && !estado.corte && !aberta) p = null;
      if (n.perto && estado.corte && camera.position.distanceTo(ctl.target) > 0.12) p = null;                          // borrachas: só no close, para não cobrir a peça
      const m = n.parte === '_pinca' ? fPinca.m : n.parte === '_mestre' ? fMestre.m : vivas.get(n.parte);
      if (!estado.nomes || estado.isolar !== modo || !p || !m) { n.d.style.display = 'none'; continue; }
      n.d.style.display = '';
      if (n.parte.startsWith('_')) m.getWorldPosition(pa);
      else if (n.parte === 'disco') pa.set(p[0] / 1000, p[1] / 1000, p[2] / 1000).applyMatrix4(QUADRO.disco);        // o disco gira; o nome não
      else m.localToWorld(pa.set(p[0] / 1000, p[1] / 1000, p[2] / 1000));
      pa.project(camera);
      if (Math.abs(pa.x) > 1.02 || Math.abs(pa.y) > 1.02) { n.d.style.display = 'none'; continue; }                  // fora do quadro (close da borracha)
      lista.push({ el: n.d, x: ((pa.x + 1) / 2) * w, y: ((1 - pa.y) / 2) * hh });
    }
    desenhaChamadas(lista, w);
  }
  let exAgora = 0, torAgora = 0, parada = 0, ultimoGiro = 0, situacao = '';
  /** Peças detalhadas: cada uma com quem ela anda (lab/src/pecas/freio-t-vivo.ts). */
  function mover(dt: number) {
    const s = vivo();
    // Seta segue o movimento: pisando, a de ida; soltando, a de volta.
    for (const [k, l] of Object.entries(setas)) for (const x of l) x.visible = estado.setas.includes(k as keyof typeof setas)
      && (k === 'borrachaVolta' ? estado.maneteAlvo === 0 && estado.manete > 0.02 : ['pe', 'haste', 'borrachaVai'].includes(k) ? estado.maneteAlvo > 0 : s.fase >= (k === 'pistao' ? 2 : 3));
    { const d = estado.explosao - exAgora; exAgora += Math.sign(d) * Math.min(Math.abs(d), dt / 2.4); }   // devagar, para se ver a ordem da desmontagem
    for (const [nome, m] of vivas) {
      const d = deslocarFreioT(nome, s, exAgora), g = giroFreioT(nome, s);
      m.position.set(d[0] / 1000, d[1] / 1000, d[2] / 1000);
      if (PARTES_T[nome].anda === 'roda') m.rotation.z = r.lado * giro;
      if (g) {
        const c = Math.cos(g.a), sn = Math.sin(g.a), [px, pz] = [g.em[0] / 1000, g.em[1] / 1000];
        m.rotation.y = g.a; m.position.x += px - (c * px + sn * pz); m.position.z += pz - (c * pz - sn * px);
      }
      if (nome === 'mola_mestre') { const k = (MOLA_T.fim - MOLA_T.ini - s.curso) / (MOLA_T.fim - MOLA_T.ini); m.scale.z = k; m.position.z += (MOLA_T.fim * (1 - k)) / 1000; }
    }
    const tor = exAgora > 0.03 ? 0 : torcaoT(s), bor = vivas.get('vedador');
    if (bor && Math.abs(tor - torAgora) > 0.004) {
      torAgora = tor;
      const pos = bor.geometry.getAttribute('position') as THREE.BufferAttribute, z0 = (bor.userData.z0 ??= Float32Array.from({ length: pos.count }, (_, i) => pos.getZ(i))) as Float32Array;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, z0[i] + (tor ? torceT(Math.hypot(pos.getX(i), pos.getY(i)) * 1000, s) / 1000 : 0));
      pos.needsUpdate = true;
    }
    const cor = corFluido.clone().lerp(corPressao, Math.min(1, valores().pDepois / 30e5));
    const enche = (f: { m: THREE.Mesh; mat: THREE.MeshStandardMaterial }, a: number, b: number, tem: boolean) => {
      f.m.visible = tem && exAgora <= 0.03; f.m.scale.z = b - a - 0.04; f.m.position.z = (a + b) / 2000; f.mat.color.copy(cor); (f.mat.userData.secao as THREE.Color).copy(cor);
    };
    enche(fPinca, CAUDA_T - s.pistao, FUNDO_PINCA_T + s.pinca, vivas.has('pistao')); enche(fMestre, PONTA_T + s.curso, FUNDO_MESTRE_T, vivas.has('pistao_mestre'));
  }
  let t0 = performance.now();
  function quadro(agora: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.min((agora - t0) / 1000, 0.1); t0 = agora;
    const w = palco.clientWidth, hh = palco.clientHeight;
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(hh * renderer.getPixelRatio())) {
      renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix();
    }
    const v = valores();
    if (estado.manete !== estado.maneteAlvo) {                     // o passeio pisa e solta o pedal em ~3 s
      const d = estado.maneteAlvo - estado.manete;
      estado.manete = Math.abs(d) < dt / 3 ? estado.maneteAlvo : estado.manete + Math.sign(d) * (dt / 3);
      poePedal(estado.manete); atualizar();
    }
    if (estado.ciclo && estado.manete === estado.maneteAlvo) {    // pisa e solta sem parar, com uma pausa em cada ponta
      parada += dt; if (parada > 1.6) { parada = 0; estado.maneteAlvo = estado.ciclo[estado.maneteAlvo === estado.ciclo[0] ? 1 : 0]; }
    }
    // Moto: freia só com a força do pneu traseiro; solta, volta a andar. Roda travada não gira.
    const freia = v.pneu / massa;
    veloc = freia > 0 ? Math.max(0, veloc - freia * dt) : Math.min(V0, veloc + 6 * dt);
    if (!v.travada) giro += (veloc / valor('pneu.t.raio') / LENTA) * dt;
    paradaHa = veloc === 0 ? paradaHa + dt : 0;
    if (estado.repete && paradaHa > 2 && estado.manete === estado.maneteAlvo) veloc = V0;
    const quem = `${freia > 0}${veloc === 0}${veloc === V0}`;
    if (agora - ultimoGiro > 120 || quem !== situacao) { ultimoGiro = agora; situacao = quem; mostrarGiros(); }
    // Peças simples: vista explodida e procedimento. As detalhadas se movem em mover().
    for (const [id, it] of itens) {
      const alvoPos = (detalhadas.has(id) ? zero.clone() : v3(esc(it.g.explosao, estado.explosao))).add(it.extra);
      it.base.lerp(alvoPos, Math.min(1, dt * 8));
      if (id === 'roda.t' || id === 'abs.fonica_t') girarEmYMoto(it.grupo, r.eixo, giro, zero, qId, it.base);
      else it.grupo.position.copy(it.base);
    }
    mover(dt);
    if (camAlvo) {
      const k = Math.min(1, dt * 4);
      ctl.target.lerp(camAlvo.alvo, k); camera.position.lerp(camAlvo.pos, k);
      if (camera.position.distanceTo(camAlvo.pos) < 5e-4) camAlvo = null;
    }
    itens.get('freio.t.mangueira_mestre_abs')!.mats[0].color.copy(corMangueira(v.pAntes));
    itens.get('freio.t.mangueira_abs_pinca')!.mats[0].color.copy(corMangueira(v.pDepois));
    for (const p of pulsos) {
      const segundo = p.trecho === 'freio.t.mangueira_abs_pinca';
      const pres = segundo ? v.pDepois : v.pAntes;
      const aliviando = segundo && estado.abs && v.passou;
      p.fase = (p.fase + dt * (0.12 + pres / pressaoMax) * (aliviando ? -0.6 : 1) + 1) % 1;
      p.m.position.copy(p.curva.getPointAt(p.fase)).add(itens.get(p.trecho)!.grupo.position);
      p.m.visible = pres > 1e4 && !estado.isolar.startsWith('so-') && itens.get(p.trecho)!.mats[0].opacity > 0.5;
      (p.m.material as THREE.MeshBasicMaterial).color.set(aliviando ? 0x3c9bff : 0xff5a3c);
    }
    if (focoAlvo) {
      const antes = ctl.target.clone();
      ctl.target.lerp(focoAlvo, Math.min(1, dt * 6));
      camera.position.add(ctl.target.clone().sub(antes));
      if (ctl.target.distanceTo(focoAlvo) < 1e-4) focoAlvo = null;
    }
    ctl.update();
    renderer.render(cena, camera);
    nomear(w, hh);
    const dePerto = estado.isolar.startsWith('so-');
    for (const [id, d] of rot) {
      if (dePerto) { d.style.display = 'none'; continue; }
      const it = itens.get(id)!;
      const p = v3(it.g.rotulo).add(it.grupo.position).project(camera);
      const perto = camera.position.distanceTo(v3(it.g.rotulo)) < 0.75;
      const vis = (estado.nomes && p.z < 1 && it.mats[0].opacity > 0.5 && (GRANDES.has(id) || perto)) || id === estado.selecionada;
      d.style.display = vis ? '' : 'none';
      if (vis) d.style.transform = `translate(${((p.x + 1) / 2) * w}px, ${((1 - p.y) / 2) * hh}px)`;
      d.classList.toggle('sel', id === estado.selecionada);
    }
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio por dentro do freio ----------
  const cena1 = (c: { onde: 'so-pinca' | 'so-mestre'; de?: number; pedal: number; ex?: number; corte?: boolean; setas?: (keyof typeof setas)[]; vista: string; repete?: boolean; ciclo?: [number, number]; peca: string }) => {
    estado.isolar = selIsolar.value = c.onde;
    if (c.de !== undefined) estado.manete = c.de;
    estado.maneteAlvo = c.pedal; estado.repete = c.repete ?? false; estado.ciclo = c.ciclo ?? null; parada = 0; poePedal(estado.manete);
    estado.explosao = c.ex ?? 0; poeExplosao(estado.explosao);
    estado.setas = c.setas ?? []; estado.corte = c.corte ?? false; poeCorte(estado.corte); estado.abs = true; poeAbs(true);
    estado.selecionada = c.peca; irPara(c.vista); if ([...selVista.options].some((o) => o.value === c.vista)) selVista.value = c.vista;
    aplicarVisual(); atualizar();
  };
  const cor = (k: 'motor' | 'cambio', x: string) => `<span class="cor-${k}">${x}</span>`;
  const razao = num(valor('freio.t.razao_pedal'), 0);
  const volta = passeio([
    { titulo: 'Pedal solto: quem gira e quem fica', texto: `O disco é parafusado na roda e gira com ela. O ${cor('cambio', 'suporte azul')} é uma chapa: o eixo da roda passa pelo olhal de baixo, e um encaixe na balança, o braço que segura a roda (em transparência), não o deixa girar junto. A ${cor('motor', 'pinça laranja')} não é presa na roda: fica pendurada no suporte por dois pinos-guia e pode correr neles um pouquinho, de lado. O bojo redondo do lado de fora guarda o único pistão deste freio.`, fazer: () => cena1({ onde: 'so-pinca', pedal: 0, vista: 'pinca', peca: 'freio.t.pinca' }) },
    { titulo: 'O que tem dentro', texto: 'A pinça abraça o disco por cima. Do lado de fora vai o pistão; do lado da roda, só uma parede, sem pistão nenhum. Entre cada lado e o disco há uma pastilha. A chapa de cada pastilha tem uma ponta furada: um pino atravessa os dois furos e segura as duas. A outra ponta se apoia no suporte. No pistão há duas borrachas: a mais funda segura o fluido, a mais perto da pastilha barra a poeira.', fazer: () => cena1({ onde: 'so-pinca', pedal: 0, ex: 1, vista: 'pincaAberta', peca: 'freio.t.pistao' }) },
    { titulo: 'O pedal é uma alavanca', texto: `O pé pisa na ponta do braço comprido, e o pedal gira no eixo dele. Do outro lado do eixo há um braço ${razao} vezes mais curto (valor estimado, não medido), que sobe e empurra a haste. Ele anda ${razao} vezes menos que o pé, mas empurra com ${razao} vezes mais força. A haste empurra o pistão do cilindro mestre, aberto aqui ao meio. Logo no começo a borracha do pistão passa pelo furinho do reservatório; daí em diante o fluido só pode sair por cima, pela mangueira que vai à unidade do ABS e desce até a pinça. Quando o pé sai, uma mola levanta o pedal e outra, dentro do cilindro, devolve o pistão. A cena se repete.`, fazer: () => cena1({ onde: 'so-mestre', de: 0, pedal: 0.8, ciclo: [0, 0.8], corte: true, setas: ['pe', 'haste'], vista: 'pedalCorte', peca: 'freio.t.pedal' }) },
    { titulo: 'Um pistão só empurra uma pastilha', texto: `A pinça cortada pelo meio do pistão. O fluido entra atrás dele e o empurra (seta vermelha), até a pastilha desse lado encostar no disco. A outra ainda não tocou. As folgas estão desenhadas ${num(FOLGA_T / FOLGA_REAL_T, 0)} vezes maiores: na moto são de décimos de milímetro. A pressão continua perto de zero, porque o fluido ainda tem para onde ir: ela só sobe quando nada mais pode andar.`, fazer: () => cena1({ onde: 'so-pinca', de: 0.18, pedal: 0.5, corte: true, setas: ['pistao'], vista: 'pincaCorte', peca: 'freio.t.pistao' }) },
    { titulo: 'A pinça desliza e traz a outra', texto: `O fluido empurra para os dois lados: empurra o pistão contra o disco e, no sentido contrário, empurra o fundo da ${cor('motor', 'pinça')}. A pastilha do pistão já se apoiou no disco, então quem anda é a pinça inteira. Ela corre nos pinos-guia do ${cor('cambio', 'suporte')} (setas laranja), e a parede do lado da roda empurra a outra pastilha até o disco. Agora o disco está apertado dos dois lados com a mesma força. Pisar mais quase não move nada: só aumenta a pressão (o fluido avermelha) e a roda freia.`, fazer: () => cena1({ onde: 'so-pinca', de: 0.5, pedal: pedalParaForca(100), corte: true, setas: ['pinca'], vista: 'pincaCorte', repete: true, peca: 'freio.t.pinca' }) },
    { titulo: 'A borracha devolve o pistão', texto: 'Bem de perto, a borracha que segura o fluido. Ela mora num canal da pinça e abraça o pistão. Quando o pistão avança (seta vermelha), arrasta a parte da borracha que encosta nele, e ela entorta. Quando o pé sai, a pressão some, a borracha volta à forma e puxa o pistão para trás (seta azul). Não há mola na pinça fazendo isso. Com a pastilha gasta, o pistão escorrega pela borracha e passa a descansar mais à frente: a folga continua a mesma, e o nível do reservatório baixa. A cena se repete.', fazer: () => cena1({ onde: 'so-pinca', pedal: 0, ciclo: [0, pedalParaForca(100)], corte: true, setas: ['borrachaVai', 'borrachaVolta'], vista: 'borracha', peca: 'freio.t.pistao' }) },
  ], () => { estado.repete = false; estado.ciclo = null; estado.setas = []; estado.corte = false; poeCorte(false); estado.maneteAlvo = 0; aplicarVisual(); atualizar(); });
  comando.before(volta.el);
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  const cotas = h('details', { class: 'fatos' });
  cotas.innerHTML = '<summary>De onde vem cada medida do freio (e o que é suposto)</summary><table><tbody>'
    + COTAS_FREIO_T.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
    + '</tbody></table><p class="nota">As duas folgas fecham quase ao mesmo tempo na moto; aqui o pistão vai primeiro e a pinça depois, para dar para ver. As cores laranja e azul são do desenho: na peça real, pinça e suporte são pretos.</p>';
  refs.before(cotas);

  atualizar();
  aplicarVisual();
  if (arg.toLowerCase() === 'pinca') requestAnimationFrame(() => volta.comecar());
  procedimentos(proc, new Set(itens.keys()), (passo, desfazer) => {
    const dir: V3 = passo.movimento.direcao === 'radial' ? r.c : passo.movimento.direcao === 'tras' ? [-1, 0, 0] : [0, r.lado, 0];
    for (const id of passo.pecas) itens.get(id)!.extra.add(v3(esc(dir, passo.movimento.distancia * (desfazer ? -1 : 1))));
  }, selecionar);
  requestAnimationFrame(quadro);
}
