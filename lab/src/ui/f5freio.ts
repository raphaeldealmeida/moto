// F5 · Freio dianteiro no lugar, em 3D: funcionamento (cadeia da E002 nas peças), vista explodida,
// isolamento, corte, ficha de cada peça a partir do grafo e procedimento do manual com precedência.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from './leitor-glb';
import { fato } from '../fatos';
import { cadeiaFreio, limitesFrenagem } from '../modelos/freio';
import { cgTotal, entradaCadeia, valor } from '../parametros';
import { geometriaDirecao } from '../pecas/direcao';
import { eixosDoMestre, geometriaFreioD, noMestre, referencias, esc, soma, type Geometria, type V3 } from '../pecas/freio-d';
import { grafo, peca } from '../pecas/grafo';
import { CAUDA, COTAS_FREIO, deslocarFreio, estadoFreio, FOLGA, FOLGA_REAL, FUNDO_MESTRE, FUNDO_PINCA, maneteParaForca, MOLA_M, PARTES, PIVO, PONTA_MESTRE, torcao, torce, XP, type Arquivo, type P3 } from '../pecas/freio-vivo';
import { G, h, num } from './comum';
import { chamadas, cortar, materialDeCorte, passeio, seta, type Chamada } from './mecanismo';
import { girarEmYMoto, malha, mostrarFicha as ficharPeca, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'Por que a pinça tem pistões de um lado só e mesmo assim aperta as duas faces do disco?',
  'Para trocar as pastilhas, precisa tirar a pinça da moto? O que sai primeiro?',
  'Quando o ABS alivia, que trecho do circuito perde pressão, e o que o piloto sente na manete?',
];

export function montarF5Freio(el: HTMLElement, arg?: string) {
  el.append(h('h2', {}, 'Freio dianteiro no lugar, em 3D'));
  const convite = document.createElement('button');
  convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Freio por dentro: passeio em 6 passos';
  el.append(convite);
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/F5-freio-dianteiro.md</code>):<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Geometria <strong>gerada a partir dos fatos</strong> (níveis L1/L2 do plano): proporções e posições estimadas, não um modelo medido. '
    + 'O lado do disco (direito) vem da foto do manual BR (página <a href="#F5-FOTO">O modelo sobre a foto</a>); a posição dos pistões e a do ABS seguem marcadas <em>a conferir</em>. Arraste para girar, role para aproximar (no ponto do cursor), clique numa peça; duplo clique centraliza nela. Os nomes das peças pequenas aparecem de perto.</p>';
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
  let focoAlvo: THREE.Vector3 | null = null;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x445066, 2.2));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(-1.5, 2.5, 1.2); cena.add(sol);
  const luzDaCamera = new THREE.DirectionalLight(0xffffff, 1.2); luzDaCamera.position.set(-0.3, 0.4, 1); camera.add(luzDaCamera); cena.add(camera);
  const r = referencias(), EM = eixosDoMestre(), doMestre = (x: number, y: number, z: number): V3 => soma(soma(esc(EM.x, x), esc(EM.y, y)), esc(EM.z, z));
  const chao = new THREE.GridHelper(2.4, 24, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.25; (chao.material as THREE.Material).transparent = true;
  chao.position.copy(v3([r.eixoRoda[0] - 0.4, 0, 0])); cena.add(chao);
  // Eixo de direção (tracejado) até o chão: mostra o cáster e o trail.
  const eixoDir = (() => {
    const pe: V3 = [fato('moto.entre_eixos').valor + fato('dir.trail').valor, 0, 0];
    const geo = new THREE.BufferGeometry().setFromPoints([v3(pe), v3(soma(pe, esc(r.u, 1.08)))]);
    const l = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: 0x5aa9ef, dashSize: 0.02, gapSize: 0.015 }));
    l.computeLineDistances(); return l;
  })();
  cena.add(eixoDir);

  // Dois cortes: na pinça, de través pelo meio do pistão de cima (sai o lado de cima); no mestre, ao comprido (sai a metade de trás).
  const corte = new THREE.Plane().setFromNormalAndCoplanarPoint(v3(esc(r.t, -1)).normalize(), v3(soma(r.centroPinca, esc(r.t, (XP + 0.15) / 1000))));
  const corteMestre = new THREE.Plane().setFromNormalAndCoplanarPoint(v3(EM.x), v3(EM.o));
  const DO_MESTRE = new Set(['freio.d.cilindro_mestre']);
  const CORTADAS = new Set(['freio.d.pinca', 'freio.d.pistoes', 'freio.d.pastilha_pistao', 'freio.d.pastilha_fixa', 'freio.d.disco', 'freio.d.suporte', 'freio.d.pino', 'freio.d.mola', 'freio.d.travas', 'freio.d.sangrador', 'freio.d.banjo', ...DO_MESTRE]);
  /** O que fica à vista em "Só a pinça" e em "Só a manete e o mestre". */
  const SO_PINCA = new Set(['freio.d.pinca', 'freio.d.pistoes', 'freio.d.pastilha_pistao', 'freio.d.pastilha_fixa', 'freio.d.disco', 'freio.d.suporte', 'freio.d.pino', 'freio.d.mola', 'freio.d.travas', 'freio.d.sangrador', 'freio.d.banjo', 'freio.d.parafusos_pinca', 'garfo.tubos']);
  /** Dão o contexto na vista fechada; no corte e na explosão só atrapalham. */
  const FORA_DA_VISTA = new Set(['freio.d.parafusos_pinca', 'garfo.tubos']);
  const SO_MESTRE = new Set(['freio.d.cilindro_mestre', 'freio.d.manete']);

  interface Item { g: Geometria; grupo: THREE.Group; mats: THREE.MeshStandardMaterial[]; base: THREE.Vector3; extra: THREE.Vector3 }
  const itens = new Map<string, Item>();
  const geos = [...geometriaFreioD(), ...geometriaDirecao()];
  for (const g of geos) {
    const grupo = new THREE.Group();
    const mats: THREE.MeshStandardMaterial[] = [];
    for (const f of g.formas) {
      const mat = new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55, transparent: true, opacity: g.contexto ? 0.18 : 1, side: THREE.DoubleSide });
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
  const Yl: V3 = [0, r.lado, 0];
  const QUADRO: Record<Arquivo, THREE.Matrix4> = {
    pinca: base3(r.t, r.c, Yl, r.centroPinca), disco: base3(r.t, r.c, Yl, [r.eixoRoda[0], r.yDisco, r.eixoRoda[2]]), mestre: base3(EM.x, EM.y, EM.z, EM.o),
  };
  const quadroDe = (arquivo: Arquivo, id: string) => {
    const q = new THREE.Group(); q.applyMatrix4(QUADRO[arquivo]); itens.get(id)!.grupo.add(q); return q;
  };
  interface Viva { nome: string; m: THREE.Mesh; mat: THREE.MeshStandardMaterial }
  const vivas = new Map<string, Viva>();
  const SIMPLES = new Map([...itens].map(([id, it]) => [id, it.grupo.children.length]));
  for (const arquivo of ['pinca', 'disco', 'mestre'] as Arquivo[]) {
    new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/freio-d-${arquivo}.glb`, (gltf) => {
      const quadros = new Map<string, THREE.Group>();
      gltf.scene.traverse((o) => {
        const p = PARTES[o.name];
        if (!(o instanceof THREE.Mesh) || !p) return;
        const it = itens.get(p.peca)!;
        if (!quadros.has(p.peca)) {
          quadros.set(p.peca, quadroDe(arquivo, p.peca));
          it.grupo.children.slice(0, SIMPLES.get(p.peca)).forEach((c) => { c.visible = false; });
        }
        const mat = materialDeCorte(p.cor, { metalness: 0.2, roughness: 0.55 }, ['pistao', 'pastilhaPistao', 'pistaoMestre'].includes(p.anda) || o.name === 'metade_roda' ? -1 : 1);
        const m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, mat);
        if (o.name.startsWith('vedador')) mat.color.set(0x868c96);   // parede mais clara que a seção, para se ver a borracha entortar
        if (/vedador|guarda_po|labio/.test(o.name)) (mat.userData.secao as THREE.Color).set(0x15171b);   // borracha escura também na seção
        m.userData.peca = p.peca; quadros.get(p.peca)!.add(m); it.mats.push(mat);
        vivas.set(o.name, { nome: o.name, m, mat });
      });
      aplicarVisual();
    });
  }
  // Fluido: enche o que sobra entre o pistão e o fundo. Cresce na pinça, encolhe no mestre.
  const corFluido = new THREE.Color(0xf2b632), corPressao = new THREE.Color(0xe0301e);
  const fluido = (id: string, arquivo: Arquivo, raio: number, eixo: 'y' | 'z') => {
    const mat = materialDeCorte(0xf2b632, { metalness: 0, roughness: 0.35, emissive: 0x3a2400 }, 1);
    const g3 = new THREE.CylinderGeometry(raio / 1000, raio / 1000, 0.001, 48); if (eixo === 'z') g3.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(g3, mat); m.userData.peca = id; quadroDe(arquivo, id).add(m); itens.get(id)!.mats.push(mat); return { m, mat };
  };
  const fPinca = [-XP, XP].map((x) => ({ x, ...fluido('freio.d.pinca', 'pinca', 13.45, 'z') }));
  const fMestre = fluido('freio.d.cilindro_mestre', 'mestre', 6.4, 'y');
  const fReserva = (() => {
    const mat = materialDeCorte(0xf2b632, { metalness: 0, roughness: 0.35, emissive: 0x3a2400 }, 1), m = new THREE.Mesh(new THREE.BoxGeometry(0.0335, 0.0485, 0.0105), mat);
    m.position.set(0.0015, 0.017, 0.0175); m.userData.peca = 'freio.d.cilindro_mestre'; quadroDe('mestre', 'freio.d.cilindro_mestre').add(m); itens.get('freio.d.cilindro_mestre')!.mats.push(mat); return { m, mat };
  })();
  /** Ponto de um referencial das peças detalhadas (mm) na cena. */
  const naCena = (arquivo: Arquivo, p: P3) => new THREE.Vector3(p[0] / 1000, p[1] / 1000, p[2] / 1000).applyMatrix4(QUADRO[arquivo]);
  // Setas: quem empurra quem.
  const setas = {
    pistao: [seta(naCena('pinca', [XP, -21, 34]), naCena('pinca', [XP, -21, 9]), 0.0011)],
    pinca: [seta(naCena('pinca', [XP, 45, -8]), naCena('pinca', [XP, 45, 26]), 0.0011, 0xcf7a30), seta(naCena('pinca', [XP, -21, -34]), naCena('pinca', [XP, -21, -9]), 0.0011, 0xcf7a30)],
    borrachaVai: [seta(naCena('pinca', [XP, 11.2, 30]), naCena('pinca', [XP, 11.2, 18]), 0.0005)],
    borrachaVolta: [seta(naCena('pinca', [XP, 11.2, 18]), naCena('pinca', [XP, 11.2, 30]), 0.0005, 0x2f6fd0)],
    manete: [seta(naCena('mestre', [-4, -14, -15]), naCena('mestre', [-4, 16, -15]), 0.0011)],
  };
  for (const s of Object.values(setas).flat()) { s.visible = false; cena.add(s); }

  // Pulsos do fluido nas mangueiras.
  const pulsos: { m: THREE.Mesh; curva: THREE.CatmullRomCurve3; fase: number }[] = [];
  for (const id of ['freio.d.mangueira_mestre_abs', 'freio.d.mangueira_abs_pinca']) {
    const curva = itens.get(id)!.grupo.children[0].userData.curva as THREE.CatmullRomCurve3;
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff5a3c, transparent: true }));
      cena.add(m); pulsos.push({ m, curva, fase: i / 6 });
      m.userData.trecho = id;
    }
  }

  // Câmera inicial: de lado e um pouco à frente, olhando o conjunto do garfo.
  const alvo = v3([1.2, 0, 0.53]);
  ctl.target.copy(alvo);
  camera.position.copy(alvo.clone().add(v3([0.9, r.lado * 2.5, 0.38])));
  ctl.zoomToCursor = true;

  // ---------- Controles ----------
  const estado = { manete: maneteParaForca(100), maneteAlvo: maneteParaForca(100), forca: 100, abs: false, explosao: 0, corte: false, isolar: 'tudo', nomes: true, selecionada: 'freio.d.pinca', setas: [] as (keyof typeof setas)[], repete: false, ciclo: null as [number, number] | null };
  const vivo = () => estadoFreio(estado.manete);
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
  const dedos = (x: number) => { const e = estadoFreio(x); return x === 0 ? 'solta' : e.pressiona ? `${num(x * 100, 0)} % puxada, ${num(e.forca, 0)} N nos dedos` : `${num(x * 100, 0)} % puxada, só fechando folgas`; };
  const poeManete = slider('Manete do freio', 0, 1, 0.005, estado.manete, dedos, (x) => { estado.manete = estado.maneteAlvo = x; estado.repete = false; estado.ciclo = null; atualizar(); }, comando);
  const poeExplosao = slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.explosao = x; aplicarVisual(); });
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void, onde?: HTMLElement) => {
    const lab = h('label', { class: 'marca' });
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = v;
    i.addEventListener('change', () => aoMudar(i.checked));
    lab.append(i, h('span', {}, rot)); (onde ?? form).append(lab); return (x: boolean) => { i.checked = x; };
  };
  const poeAbs = marca('ABS aliviando (válvula de saída aberta)', false, (x) => { estado.abs = x; atualizar(); });
  const poeCorte = marca('Cortar a pinça e o cilindro da manete', false, (x) => { estado.corte = x; aplicarVisual(); }, comando);
  const frase = h('p', { class: 'frase' });
  comando.append(frase);
  marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  const sel = document.createElement('select');
  sel.innerHTML = '<option value="tudo">Mostrar tudo</option><option value="so-pinca">Só a pinça e o disco</option><option value="so-mestre">Só a manete e o cilindro dela</option>'
    + grafo.sistemas.filter((s) => s.pagina === 'F5').map((s) => `<option value="${s.id}">Isolar: ${s.nome}</option>`).join('')
    + '<option value="hidraulico">Isolar: só o caminho do fluido</option><option value="abs">Isolar: só o ABS (sensor, roda fônica, unidade)</option>';
  sel.addEventListener('change', () => { estado.isolar = sel.value; aplicarVisual(); });
  const poeIsolar = (x: string) => { estado.isolar = sel.value = x; };
  const naPinca = (b: number, p: number, w: number): V3 => soma(soma(r.centroPinca, esc(r.t, b / 1000)), soma(esc(r.c, p / 1000), [0, (r.lado * w) / 1000, 0]));
  const dir = (b: number, p: number, w: number): V3 => soma(soma(esc(r.t, b), esc(r.c, p)), [0, r.lado * w, 0]);
  const VISTAS: Record<string, () => [V3, V3]> = {
    lado: () => [[1.2, 0, 0.53], [0.9, r.lado * 2.5, 0.38]],
    frente: () => [[1.2, 0, 0.53], [2.6, r.lado * 0.53, 0.45]],
    pinca: () => [naPinca(8, -8, 12), dir(0.12, 0.13, 0.36)],
    pincaCorte: () => [naPinca(XP, 1, 10), dir(0.235, -0.08, 0.035)],
    pincaAberta: () => [naPinca(-14, -8, 40), dir(0.3, 0.46, 0.2)],
    guidao: () => [noMestre([12, -50, 8]), doMestre(-0.2, r.lado * 0.09, 0.37)],
    borracha: () => [naPinca(XP, 12.5, 23), dir(0.045, -0.009, 0.005)],
    guidaoCorte: () => [noMestre([6, -14, 7]), doMestre(-0.22, -0.035, 0.15)],
    abs: () => [r.abs, [0.1, r.lado * 0.45, 0.3]],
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
  const selVista = document.createElement('select');
  selVista.innerHTML = '<option value="lado">Vista: lado do disco</option><option value="frente">Vista: de frente</option><option value="pinca">Vista: pinça de perto</option><option value="pincaCorte">Vista: pinça, de frente para o corte</option><option value="guidao">Vista: manete e cilindro mestre</option><option value="guidaoCorte">Vista: cilindro mestre, de frente para o corte</option><option value="abs">Vista: unidade ABS</option>';
  selVista.addEventListener('change', () => irPara(selVista.value, true));
  const labVista = h('label', { class: 'escolha' }); labVista.append(h('span', {}, 'De onde olhar'), selVista); form.append(labVista);
  const labSel = h('label', { class: 'escolha' }); labSel.append(h('span', {}, 'O que ver'), sel); form.append(labSel);
  lado.append(form);

  const leit = h('dl', { class: 'leituras f5' });
  lado.append(leit);

  // Procedimento.
  const proc = h('div', { class: 'procedimento' });
  lado.append(proc);
  const ficha = h('div', { class: 'ficha' });
  visual.append(ficha);
  const base = import.meta.env.BASE_URL;
  const refs = h('details', { class: 'fatos referencias' });
  refs.innerHTML = '<summary>Imagens de referência dos manuais (de onde saíram as peças e o roteamento)</summary><div class="figs">'
    + `<figure><img loading="lazy" src="${base}pecas/p35-freio-dianteiro.jpg" alt="Catálogo de peças, prancha 35: pinça dianteira explodida"><figcaption>Catálogo de peças NS200 (BS IV), prancha 35: pinça, pastilhas, mola, sangrador e kits. <code>manuais/bajaj-pulsar-ns200-parts-manual.pdf</code></figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}pecas/abs-mangueiras-dianteiro.jpg" alt="Roteamento das mangueiras do ABS dianteiro"><figcaption>Training Notes FI USD ABS (Anexo C), p. 126: mestre → ABS → presilha com ilhó → pinça.</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}pecas/abs-diagrama-blocos.jpg" alt="Diagrama de blocos do ABS"><figcaption>Training Notes (Anexo C), p. 115: válvulas de entrada e saída, reservatório e bomba.</figcaption></figure>`
    + '</div>';
  visual.append(refs);

  const HIDRAULICO = new Set(['freio.d.cilindro_mestre', 'freio.d.mangueira_mestre_abs', 'abs.unidade', 'freio.d.mangueira_abs_pinca', 'freio.d.banjo', 'freio.d.pinca', 'freio.d.pistoes', 'freio.d.sangrador']);
  const ABS = new Set(['abs.unidade', 'abs.sensor_d', 'abs.fonica_d']);

  const LENTA = 15;
  let saida = cadeiaFreio(entradaCadeia(estado.forca));
  const massa = saida.forcaPneu / saida.desaceleracao, limite = (() => { const c = cgTotal(); return limitesFrenagem({ g: G, L: valor('moto.entre_eixos'), x: c.x, h: c.h, mu: valor('pneu.mu_pico_seco') }).dDianteiro; })();
  const V0 = 40 / 3.6;
  let veloc = V0, paradaHa = 0, giro = 0;
  /** O que dizer agora, conforme a fase do curso. */
  function mostrarGiros() {
    const e = vivo(), v = valores(), lenta = `roda em câmera lenta, ${LENTA} vezes`;
    giros.innerHTML = `<div class="motor"><b>Fluido na pinça</b> <strong>${num(v.pDepois / 1e5, 1)} bar</strong><small>${e.pressiona ? `cada pastilha aperta com ${num(v.aperto, 0)} N` : e.fase === 0 ? 'manete solta' : 'o fluido anda quase sem esforço; pressão só depois de fechar as folgas'}</small></div>`
      + `<div class="cambio"><b>Moto</b> <strong>${num(veloc * 3.6, 0)} km/h</strong><small>${v.pneu > 0 ? (veloc > 0 ? 'freando' : 'já parou; a manete segue puxada') : veloc < V0 ? 'voltando a andar' : lenta}</small></div>`;
    const texto = [
      'Solta: há folga entre as pastilhas e o disco, que gira livre',
      'O pistão da manete anda e tampa o furinho do reservatório: o fluido fica preso',
      'O fluido empurra os pistões: a pastilha do lado deles anda até o disco',
      'Aquela pastilha já encostou: agora é a pinça que desliza e traz a outra',
      'As duas pastilhas encostaram: puxar mais só aumenta a pressão e o aperto',
    ][e.fase];
    frase.innerHTML = `<strong>${texto}.</strong> Folga real suposta: ${num(FOLGA_REAL, 2)} mm de cada lado; o desenho mostra ${num(FOLGA / FOLGA_REAL, 0)} vezes maior.`;
  }
  function valores() {
    const pAntes = saida.pressao;
    const pDepois = estado.abs ? saida.pressao * 0.25 : saida.pressao;
    const k = pDepois / Math.max(pAntes, 1e-9);
    return {
      pAntes, pDepois,
      aperto: saida.forcaAperto * k, atrito: saida.forcaAtrito * k, torque: saida.torqueDisco * k, pneu: saida.forcaPneu * k,
    };
  }
  const bar = (p: number) => `${num(p / 1e5, 1)} bar`;
  const N = (f: number) => `${num(f, 0)} N`;
  function valorDaPeca(id: string): string | null {
    const v = valores();
    switch (id) {
      case 'freio.d.manete': return `${N(estado.forca)} nos dedos → ${N(saida.forcaMestre)} no pistão do mestre`;
      case 'freio.d.cilindro_mestre': case 'freio.d.mangueira_mestre_abs': return `pressão ${bar(v.pAntes)}`;
      case 'abs.unidade': return estado.abs ? `entrada ${bar(v.pAntes)} · saída ${bar(v.pDepois)} (aliviando)` : `passa direto: ${bar(v.pAntes)}`;
      case 'freio.d.mangueira_abs_pinca': case 'freio.d.banjo': case 'freio.d.pinca': return `pressão ${bar(v.pDepois)}`;
      case 'freio.d.pistoes': return `aperto ${N(v.aperto)} em cada pastilha`;
      case 'freio.d.pastilha_pistao': case 'freio.d.pastilha_fixa': return `atrito ${N(v.atrito / 2)} nesta face`;
      case 'freio.d.disco': return `torque ${num(v.torque, 0)} N·m`;
      case 'roda.d': return `força no solo ${N(v.pneu)} (se o pneu aguentar)`;
      case 'freio.d.suporte': case 'freio.d.parafusos_pinca': return `seguram ${N(v.atrito)} de atrito`;
      default: return null;
    }
  }

  function atualizar() {
    estado.forca = vivo().forca;
    saida = cadeiaFreio(entradaCadeia(estado.forca));
    const v = valores();
    const linhas: [string, string][] = [
      ['Pistão do mestre', N(saida.forcaMestre)],
      ['Pressão antes do ABS', bar(v.pAntes)],
      ['Pressão na pinça', bar(v.pDepois) + (estado.abs ? ' (ABS aliviando)' : '')],
      ['Aperto em cada pastilha', N(v.aperto)],
      ['Torque no disco', `${num(v.torque, 0)} N·m`],
      ['Força no solo', `${N(v.pneu)} (${num(v.pneu / massa / G, 2)} g)`],
    ];
    leit.innerHTML = linhas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    legenda.textContent = estado.isolar.startsWith('so-') ? 'Clique numa peça para ver a ficha dela. Arraste para girar.' : estado.abs
      ? 'ABS aliviando: a válvula de entrada fecha e a de saída abre; a pressão cai só entre a unidade e a pinça. A manete pulsa quando a bomba devolve o fluido.'
      : 'Os pulsos vermelhos são o fluido sob pressão. A cor das mangueiras escurece ou avermelha com a pressão; as pastilhas encostam no disco quando há força.';
    mostrarFicha(); mostrarGiros();
  }

  function aplicarVisual() {
    const so = estado.isolar === 'so-pinca' ? SO_PINCA : estado.isolar === 'so-mestre' ? SO_MESTRE : null;
    rotulos.classList.toggle('guia', !!so);
    chao.visible = eixoDir.visible = !so;
    for (const [id, it] of itens) {
      let visivel = true, fantasma = it.g.contexto === true;
      if (so) { visivel = so.has(id) && !(FORA_DA_VISTA.has(id) && (estado.corte || estado.explosao > 0.05)); fantasma = id === 'garfo.tubos'; }
      else if (estado.isolar === 'hidraulico') fantasma ||= !HIDRAULICO.has(id);
      else if (estado.isolar === 'abs') fantasma ||= !ABS.has(id);
      else if (estado.isolar !== 'tudo') fantasma ||= peca(id).sistema !== estado.isolar;
      if (estado.corte && !so) fantasma ||= !CORTADAS.has(id) && id !== 'freio.d.manete';
      const sel = id === estado.selecionada;
      for (const m of it.mats) {
        m.opacity = fantasma ? (so ? 0.28 : 0.1) : 1;
        m.depthWrite = !fantasma;
        if (!m.userData.corte) m.emissive.set(sel ? 0x553311 : 0x000000);
        cortar(m, estado.corte && CORTADAS.has(id) ? [DO_MESTRE.has(id) ? corteMestre : corte] : null);
        m.needsUpdate = true;
      }
      it.grupo.visible = visivel;
    }
  }

  function mostrarFicha() { ficharPeca(ficha, estado.selecionada, valorDaPeca(estado.selecionada), selecionar, new Set(itens.keys())); }
  function selecionar(id: string) { estado.selecionada = id; aplicarVisual(); mostrarFicha(); }

  // Rótulos em HTML, projetados a cada quadro. As peças pequenas só ganham nome de perto.
  const GRANDES = new Set(['roda.d', 'garfo.tubos', 'direcao.guidao', 'abs.unidade', 'freio.d.cilindro_mestre', 'freio.d.manete', 'freio.d.mangueira_mestre_abs', 'freio.d.mangueira_abs_pinca', 'freio.d.disco', 'freio.d.pinca']);
  const rot = new Map<string, HTMLElement>();
  for (const g of geos) {
    if (g.contexto) continue;
    const d = h('span', { 'data-peca': g.id }, peca(g.id).nome.replace(/ \(.*\)$/, ''));
    d.addEventListener('click', () => selecionar(g.id));
    rotulos.append(d); rot.set(g.id, d);
  }

  // Clique: escolhe a peça.
  const ray = new THREE.Raycaster();
  let inicioClique = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointerdown', (e) => { inicioClique = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - inicioClique.x, e.clientY - inicioClique.y) > 4) return;
    const b = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera);
    const alvos = [...itens.values()].filter((it) => it.mats[0].opacity > 0.5).map((it) => it.grupo);
    const hit = ray.intersectObjects(alvos, true).find((x) => !(estado.corte && x.object.userData.peca && (DO_MESTRE.has(x.object.userData.peca) ? corteMestre : corte).distanceToPoint(x.point) < 0 && CORTADAS.has(x.object.userData.peca)));
    if (hit) selecionar(hit.object.userData.peca);
  });
  // Duplo clique: centraliza a rotação na peça.
  renderer.domElement.addEventListener('dblclick', () => {
    const it = itens.get(estado.selecionada)!;
    focoAlvo = v3(it.g.rotulo).add(it.grupo.position);
  });

  // ---------- Laço ----------
  const pressaoMax = 70e5;
  const corMangueira = (p: number) => new THREE.Color(0x1d1f22).lerp(new THREE.Color(0xd6402e), Math.min(p / pressaoMax, 1));
  const eixo0: V3 = r.eixoRoda, zero = new THREE.Vector3(), qId = new THREE.Quaternion();
  const desenhaChamadas = chamadas(palco);
  /** Nomes do modo de perto: onde a linha toca a peça (mm, no referencial dela), com e sem corte. */
  type Nome = { t: string; parte: string; em: P3; corte?: P3 | null; so?: 'corte' | 'aberta' | 'fechada' };
  const NOMES_PINCA: Nome[] = [
    { t: 'Pinça', parte: 'metade_pistoes', em: [20, 30, 24], corte: [XP, 30, 12], so: 'fechada' }, { t: 'Metade dos pistões', parte: 'metade_pistoes', em: [20, 30, 24], so: 'aberta' },
    { t: 'Parafuso no garfo', parte: 'arruela_0', em: [50.7, -22.4, 41], corte: null, so: 'fechada' },
    { t: 'Suporte (parado)', parte: 'suporte', em: [30, -38, 33], corte: null },
    { t: 'Pino-guia', parte: 'guia_0', em: [48, 18, 46], so: 'aberta' }, { t: 'Capa do pino-guia', parte: 'capa_0', em: [48, 18, 58], corte: null },
    { t: 'Disco', parte: 'pista', em: [100, 98, 2.5], corte: [XP, 124, 0] },
    { t: 'Pastilha do pistão', parte: 'pastilha_pistao_atrito', em: [18, 9, 8], corte: [XP, 6, 8] }, { t: 'Outra pastilha', parte: 'pastilha_fixa_atrito', em: [18, 9, -8], corte: [XP, 6, -8] },
    { t: 'Pistão', parte: 'pistao_1', em: [XP, 13, 25], corte: [XP, 11.7, 24], }, { t: 'Borracha que segura o fluido', parte: 'vedador_1', em: [XP, 15.9, 25.5], corte: [XP, 15.2, 25.8] }, { t: 'Borracha contra poeira', parte: 'guarda_po_0', em: [-XP, -15.5, 20], so: 'aberta' }, { t: 'Borracha contra poeira', parte: 'guarda_po_1', em: [XP, 15, 20], so: 'corte' },
    { t: 'Sangrador', parte: 'sangrador', em: [44, 36, 12], so: 'aberta' }, { t: 'Entrada da mangueira', parte: 'banjo', em: [-43, 32, 6], so: 'aberta' },
    { t: 'Metade da roda', parte: 'metade_roda', em: [20, 34, -12], so: 'aberta' }, { t: 'Parafuso das metades', parte: 'parafuso_metades_1', em: [27, 30, -10], so: 'aberta' },
    { t: 'Mola das pastilhas', parte: 'mola', em: [12, 20.3, 0], so: 'aberta' }, { t: 'Pino das pastilhas', parte: 'pino', em: [-42, 14.8, 0], so: 'aberta' },
    { t: 'Fluido', parte: '_fluido', em: [XP, 4, 0], so: 'corte' },
  ];
  const NOMES_MESTRE: Nome[] = [
    { t: 'Manete', parte: 'manete', em: [30, -40, 5] }, { t: 'Cilindro mestre', parte: 'corpo_mestre', em: [0, 20, 32], corte: [0, 25, -8.5] }, { t: 'Pistão da manete', parte: 'pistao_mestre', em: [0, -4, 6], corte: [0, -4, 0] },
    { t: 'Reservatório de fluido', parte: 'corpo_mestre', em: [0, 28, 17], so: 'corte' }, { t: 'Furinho do reservatório', parte: 'corpo_mestre', em: [0, 8.4, 9.5], so: 'corte' },
    { t: 'Mola', parte: 'mola_mestre', em: [0, 30, 4.4], so: 'corte' }, { t: 'Eixo da manete', parte: 'pivo', em: [20, -20, 12] }, { t: 'Saída para a mangueira', parte: 'saida_mangueira', em: [0, 48, 8] }, { t: 'Fluido', parte: '_mestre', em: [0, 22, 0], so: 'corte' },
  ];
  const deNome = (l: Nome[]) => l.map((n) => { const d = h('span', {}, n.t); d.style.display = 'none'; d.addEventListener('click', () => selecionar(n.parte.startsWith('_') ? (n.parte === '_mestre' ? 'freio.d.cilindro_mestre' : 'freio.d.pinca') : PARTES[n.parte].peca)); rotulos.append(d); return { ...n, d }; });
  const nomesPinca = deNome(NOMES_PINCA), nomesMestre = deNome(NOMES_MESTRE);
  const pa = new THREE.Vector3();
  function nomear(w: number, hh: number) {
    const lista: Chamada[] = [], aberta = estado.explosao > 0.6;
    for (const [l, modo] of [[nomesPinca, 'so-pinca'], [nomesMestre, 'so-mestre']] as const) for (const n of l) {
      let p: P3 | null = estado.corte ? (n.corte === undefined ? n.em : n.corte) : n.em;
      const dentroDaPeca = ['pistao_1', 'vedador_1', 'pastilha_pistao_atrito', 'pastilha_fixa_atrito', 'pistao_mestre'].includes(n.parte) && !estado.corte && !aberta;
      if (n.so === 'corte' && (!estado.corte || aberta) || n.so === 'aberta' && !aberta || n.so === 'fechada' && aberta || dentroDaPeca) p = null;
      if (aberta && n.parte === 'capa_0') p = null;
      const m = n.parte === '_fluido' ? fPinca[1].m : n.parte === '_mestre' ? fMestre.m : vivas.get(n.parte)?.m;
      if (!estado.nomes || estado.isolar !== modo || !p || !m) { n.d.style.display = 'none'; continue; }
      n.d.style.display = '';
      if (n.parte === '_fluido') m.getWorldPosition(pa); else if (n.parte === '_mestre') m.getWorldPosition(pa);
      else if (n.parte === 'pista') pa.set(p[0] / 1000, p[1] / 1000, p[2] / 1000).applyMatrix4(QUADRO.disco);        // o disco gira; o nome não
      else m.localToWorld(pa.set(p[0] / 1000, p[1] / 1000, p[2] / 1000));
      pa.project(camera);
      lista.push({ el: n.d, x: ((pa.x + 1) / 2) * w, y: ((1 - pa.y) / 2) * hh });
    }
    desenhaChamadas(lista, w);
  }
  let exAgora = 0, torAgora = 0, parada = 0, ultimoGiro = 0, situacao = '';
  /** Peças detalhadas: cada uma com quem ela anda (lab/src/pecas/freio-vivo.ts). */
  function mover(dt: number) {
    const e = vivo();
    // Seta segue o movimento: puxando, a de ida; soltando, a de volta.
    for (const [k, l] of Object.entries(setas)) for (const s of l) s.visible = estado.setas.includes(k as keyof typeof setas)
      && (k === 'manete' || k === 'borrachaVai' ? estado.maneteAlvo > 0 : k !== 'borrachaVolta' || (estado.maneteAlvo === 0 && estado.manete > 0.02));
    exAgora += (estado.explosao - exAgora) * Math.min(1, dt * 5);
    for (const { nome, m } of vivas.values()) {
      const d = deslocarFreio(nome, e, exAgora);
      m.position.set(d[0] / 1000, d[1] / 1000, d[2] / 1000);
      if (nome === 'pista' || nome === 'aranha') m.rotation.z = r.lado * giro;
      if (nome === 'manete') {
        const c = Math.cos(e.angulo), s = Math.sin(e.angulo), [px, py] = [PIVO[0] / 1000, PIVO[1] / 1000];
        m.rotation.z = -e.angulo; m.position.x += px - (c * px + s * py); m.position.y += py - (c * py - s * px);
      }
      if (nome === 'mola_mestre') { const k = (MOLA_M.fim - MOLA_M.ini - e.curso) / (MOLA_M.fim - MOLA_M.ini); m.scale.y = k; m.position.y += (MOLA_M.fim * (1 - k)) / 1000; }
    }
    const tor = exAgora > 0.03 ? 0 : torcao(e);
    if (Math.abs(tor - torAgora) > 0.004) {
      torAgora = tor;
      for (const nome of ['vedador_0', 'vedador_1']) {
        const m = vivas.get(nome)?.m; if (!m) continue;
        const pos = m.geometry.getAttribute('position') as THREE.BufferAttribute, z0 = (m.userData.z0 ??= Float32Array.from({ length: pos.count }, (_, i) => pos.getZ(i))) as Float32Array, x = nome === 'vedador_1' ? XP : -XP;
        for (let i = 0; i < pos.count; i++) pos.setZ(i, z0[i] + (tor ? torce(Math.hypot(pos.getX(i) * 1000 - x, pos.getY(i) * 1000), e) / 1000 : 0));
        pos.needsUpdate = true;
      }
    }
    const some = exAgora > 0.03, p = valores().pDepois, cor = corFluido.clone().lerp(corPressao, Math.min(1, p / 50e5));
    for (const f of fPinca) {
      const a = CAUDA - e.pistao, b = FUNDO_PINCA + e.pinca;
      f.m.visible = !some; f.m.scale.z = b - a - 0.04; f.m.position.set(f.x / 1000, 0, (a + b) / 2000); f.mat.color.copy(cor); (f.mat.userData.secao as THREE.Color).copy(cor);
    }
    const a = PONTA_MESTRE + e.curso;
    fMestre.m.visible = !some; fMestre.m.scale.y = FUNDO_MESTRE - a - 0.04; fMestre.m.position.set(0, (a + FUNDO_MESTRE) / 2000, 0); fMestre.mat.color.copy(cor); (fMestre.mat.userData.secao as THREE.Color).copy(cor); (fReserva.mat.userData.secao as THREE.Color).copy(corFluido);
    fReserva.m.visible = !some;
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
    if (estado.manete !== estado.maneteAlvo) {                     // o passeio puxa e solta a manete em ~3 s
      const d = estado.maneteAlvo - estado.manete;
      estado.manete = Math.abs(d) < dt / 3 ? estado.maneteAlvo : estado.manete + Math.sign(d) * (dt / 3);
      poeManete(estado.manete); atualizar();
    }
    if (estado.ciclo && estado.manete === estado.maneteAlvo) {    // puxa e solta sem parar, com uma pausa em cada ponta
      parada += dt; if (parada > 1.6) { parada = 0; estado.maneteAlvo = estado.ciclo[estado.maneteAlvo === estado.ciclo[0] ? 1 : 0]; }
    }
    // Moto: freia com a força do pneu, até o limite de aderência; solta, volta a andar.
    const freia = Math.min(v.pneu / massa, limite);
    veloc = freia > 0 ? Math.max(0, veloc - freia * dt) : Math.min(V0, veloc + 6 * dt);
    giro += (veloc / valor('pneu.d.raio') / LENTA) * dt;
    paradaHa = veloc === 0 ? paradaHa + dt : 0;
    if (estado.repete && paradaHa > 2 && estado.manete === estado.maneteAlvo) veloc = V0;
    const s = `${freia > 0}${veloc === 0}${veloc === V0}`;
    if (agora - ultimoGiro > 120 || s !== situacao) { ultimoGiro = agora; situacao = s; mostrarGiros(); }
    for (const [id, it] of itens) {
      const detalhe = [...vivas.keys()].some((n) => PARTES[n].peca === id);
      const alvoPos = (detalhe ? zero.clone() : v3(esc(it.g.explosao, estado.explosao))).add(it.extra);
      it.base.lerp(alvoPos, Math.min(1, dt * 8));
      if (id === 'roda.d' || id === 'abs.fonica_d') girarEmYMoto(it.grupo, eixo0, giro, zero, qId, it.base);
      else it.grupo.position.copy(it.base);
    }
    mover(dt);
    if (camAlvo) {
      const k = Math.min(1, dt * 4);
      ctl.target.lerp(camAlvo.alvo, k); camera.position.lerp(camAlvo.pos, k);
      if (camera.position.distanceTo(camAlvo.pos) < 5e-4) camAlvo = null;
    }
    itens.get('freio.d.mangueira_mestre_abs')!.mats[0].color.copy(corMangueira(v.pAntes));
    itens.get('freio.d.mangueira_abs_pinca')!.mats[0].color.copy(corMangueira(v.pDepois));
    for (const p of pulsos) {
      const trecho2 = p.m.userData.trecho === 'freio.d.mangueira_abs_pinca';
      const pres = trecho2 ? v.pDepois : v.pAntes;
      p.fase = (p.fase + dt * (0.12 + pres / pressaoMax) * (trecho2 && estado.abs ? -0.6 : 1) + 1) % 1;
      const off = itens.get(p.m.userData.trecho)!.grupo.position;
      p.m.position.copy(p.curva.getPointAt(p.fase)).add(off);
      p.m.visible = pres > 1e4 && !estado.isolar.startsWith('so-') && itens.get(p.m.userData.trecho)!.mats[0].opacity > 0.5;
      (p.m.material as THREE.MeshBasicMaterial).color.set(trecho2 && estado.abs ? 0x3c9bff : 0xff5a3c);
    }
    if (focoAlvo) {
      const antes = ctl.target.clone();
      ctl.target.lerp(focoAlvo, Math.min(1, dt * 6));
      camera.position.add(ctl.target.clone().sub(antes));
      if (ctl.target.distanceTo(focoAlvo) < 1e-4) focoAlvo = null;
    }
    ctl.update();
    renderer.render(cena, camera);
    // Rótulos.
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
  const cena1 = (c: { onde: 'so-pinca' | 'so-mestre'; de?: number; manete: number; ex?: number; corte?: boolean; setas?: (keyof typeof setas)[]; vista: string; repete?: boolean; ciclo?: [number, number]; peca: string }) => {
    poeIsolar(c.onde);
    if (c.de !== undefined) estado.manete = c.de;
    estado.maneteAlvo = c.manete; estado.repete = c.repete ?? false; estado.ciclo = c.ciclo ?? null; poeManete(estado.manete);
    estado.explosao = c.ex ?? 0; poeExplosao(estado.explosao);
    estado.setas = c.setas ?? []; estado.corte = c.corte ?? false; poeCorte(estado.corte); estado.abs = false; poeAbs(false);
    estado.selecionada = c.peca; irPara(c.vista); if (c.vista in VISTAS && [...selVista.options].some((o) => o.value === c.vista)) selVista.value = c.vista;
    aplicarVisual(); atualizar();
  };
  const cor = (k: 'motor' | 'cambio', x: string) => `<span class="cor-${k}">${x}</span>`;
  const volta = passeio([
    { titulo: 'Manete solta: o disco gira livre', texto: `O disco é preso à roda e gira com ela, passando por dentro da pinça. O ${cor('cambio', 'suporte azul')} é parafusado no garfo (em transparência) e não sai do lugar. A ${cor('motor', 'pinça laranja')} não é presa ao garfo: ela corre em dois pinos do suporte, os pinos-guia, e pode deslizar um pouquinho de lado. Guarde isso, porque é assim que uma pinça com pistões de um lado só aperta o disco dos dois lados.`, fazer: () => cena1({ onde: 'so-pinca', manete: 0, vista: 'pinca', peca: 'freio.d.pinca' }) },
    { titulo: 'O que tem dentro', texto: 'A pinça é feita de duas metades unidas por dois parafusos, com o disco no meio. Só uma delas tem pistões: a de fora, longe da roda. Entre cada metade e o disco vai uma pastilha. As duas pastilhas correm num pino que passa pelo furo da orelha, e a mola de chapa só evita que elas chacoalhem. Em volta de cada pistão há duas borrachas: a mais funda segura o fluido, a mais perto da pastilha barra a poeira.', fazer: () => cena1({ onde: 'so-pinca', manete: 0, ex: 1, vista: 'pincaAberta', peca: 'freio.d.pistoes' }) },
    { titulo: 'A manete empurra o fluido', texto: 'Agora no guidão, com o cilindro aberto ao meio. A manete gira no eixo dela e empurra um pistão pequeno (seta). Logo no começo a borracha dele passa pelo furinho que vem do reservatório: daí em diante o fluido amarelo não tem como voltar para cima, e só lhe resta sair pela mangueira. Ela passa pela unidade do ABS, que alivia o freio se a roda for travar, e desce até a pinça (esse caminho aparece em "Mostrar tudo"). A cena se repete.', fazer: () => cena1({ onde: 'so-mestre', de: 0, manete: 0.8, ciclo: [0, 0.8], corte: true, setas: ['manete'], vista: 'guidaoCorte', peca: 'freio.d.cilindro_mestre' }) },
    { titulo: 'O fluido empurra os pistões', texto: `A pinça cortada pelo meio de um pistão. O fluido entra atrás dele e o empurra (seta vermelha), e a pastilha desse lado encosta no disco. A outra ainda não tocou, porque daquele lado não há pistão. As folgas estão desenhadas ${num(FOLGA / FOLGA_REAL, 0)} vezes maiores: na moto são de décimos de milímetro. Enquanto há folga, quase não há pressão, e a manete fica leve.`, fazer: () => cena1({ onde: 'so-pinca', de: 0.18, manete: 0.5, corte: true, setas: ['pistao'], vista: 'pincaCorte', peca: 'freio.d.pistoes' }) },
    { titulo: 'A pinça desliza e traz a outra pastilha', texto: `O fluido empurra para os dois lados ao mesmo tempo: o pistão contra o disco, e o fundo da ${cor('motor', 'pinça')} para longe dele. O pistão já está apoiado no disco, então quem anda é a pinça. Ela desliza nos pinos-guia (setas laranja), e a metade da roda traz a outra pastilha até o disco. Agora nada mais tem para onde ir: puxar com mais força já não move nada, só aumenta a pressão (o fluido fica vermelho-alaranjado), o disco é apertado dos dois lados com a mesma força, e a moto freia.`, fazer: () => cena1({ onde: 'so-pinca', de: 0.5, manete: maneteParaForca(100), corte: true, setas: ['pinca'], vista: 'pincaCorte', repete: true, peca: 'freio.d.pinca' }) },
    { titulo: 'Solta: a borracha puxa o pistão de volta', texto: 'Bem de perto: a borracha que segura o fluido está presa num canal da pinça. Quando o pistão avança, ele arrasta a borda de dentro dela, e a borracha entorta (seta vermelha). Solta a manete, ela volta à forma e traz o pistão junto (seta azul). É isso, e não uma mola, que abre a folga; por isso a folga é tão pequena. E quando a pastilha gasta? O pistão tem de andar mais do que a borracha entorta. Aí ele escorrega dentro dela e passa a descansar mais perto do disco. O espaço atrás dele se enche de fluido, e o nível do reservatório baixa. A cena se repete.', fazer: () => cena1({ onde: 'so-pinca', manete: 0, ciclo: [0, maneteParaForca(100)], corte: true, setas: ['borrachaVai', 'borrachaVolta'], vista: 'borracha', peca: 'freio.d.pistoes' }) },
  ], () => { estado.repete = false; estado.ciclo = null; estado.setas = []; estado.corte = false; poeCorte(false); estado.maneteAlvo = 0; aplicarVisual(); atualizar(); });
  comando.before(volta.el);
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  const cotas = h('details', { class: 'fatos' });
  cotas.innerHTML = '<summary>De onde vem cada medida do freio (e o que é suposto)</summary><table><tbody>'
    + COTAS_FREIO.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
    + '</tbody></table><p class="nota">As duas folgas fecham quase ao mesmo tempo na moto; aqui o pistão vai primeiro e a pinça depois, para dar para ver. As cores laranja e azul são do desenho: na peça real, pinça e suporte são pretos.</p>';
  refs.before(cotas);

  atualizar();
  aplicarVisual();
  if (arg?.toLowerCase() === 'pinca') requestAnimationFrame(() => volta.comecar());
  procedimentos(proc, new Set(itens.keys()), (passo, desfazer) => {
    const dir: V3 = passo.movimento.direcao === 'radial' ? r.c : passo.movimento.direcao === 'tras' ? [-1, 0, 0] : [0, r.lado, 0];
    for (const id of passo.pecas) itens.get(id)!.extra.add(v3(esc(dir, passo.movimento.distancia * (desfazer ? -1 : 1))));
  }, selecionar);
  requestAnimationFrame(quadro);
}
