// F5 · Suspensão traseira como mecanismo vivo (P40): a roda sobe, a balança gira no eixo dela e o amortecedor encurta, com a conta
// do monoshock da E010. Corte, vista explodida, medidas lado a lado, lomba com e sem óleo e passeio de 6 passos.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { V3 } from '../pecas/freio-d';
import { camaras, COTAS_SUSP, CURSO_MAX, CURSO_PARADA, deslocarSusp, ENTRADA, estadoSusp, INDICE_MOLA, LOMBA, PARTES, passarLomba, posMola, quadroDe, RAZAO, type Anda, type Arquivo, type EstadoSusp, type P3 } from '../pecas/susp-viva';
import { G, h, num } from './comum';
import { chamadas, cortar, materialDeCorte, passeio, seta, type Chamada } from './mecanismo';
import { v3 } from './tres';

const PERGUNTAS = [
  'A roda sobe 120 mm. O amortecedor encurta os mesmos 120 mm? Por quê?',
  'Se a mola já segura a moto, para que serve o óleo?',
  'Que peças sobem junto com a roda, e quais ficam paradas no quadro?',
];
/** Câmera lenta: mais lenta enquanto a roda está em cima da lomba. */
const lenta = (t: number) => (t > -0.06 && t < 0.3 ? 10 : 2.5), OLEO = 0x2fa39a, GAS = 0xbfe0ff;

export function montarF5SuspT(el: HTMLElement, arg = '') {
  el.append(h('h2', {}, 'Suspensão traseira no lugar, em 3D'));
  const convite = document.createElement('button');
  convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Suspensão por dentro: passeio em 6 passos';
  el.append(convite);
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, tente responder:</strong><ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Amortecedor e balança modelados a partir de fotos e pranchas das peças; o interior do amortecedor é suposto. '
    + '<strong>O lugar onde o amortecedor prende</strong> foi medido no desenho da balança do catálogo, com margem de uns 2 cm; a <a href="#E010">E010</a> usa o mesmo valor. A força da mola é calculada, não medida.'
    + ' Arraste para girar, role para aproximar.</p>';
  el.append(av);

  const grade = h('div', { class: 'grade f5' }), visual = h('div', { class: 'visual' }), lado = h('div', { class: 'lado' });
  grade.append(visual, lado); el.append(grade);
  const palco = h('div', { class: 'palco3d' }), rotulos = h('div', { class: 'rotulos3d guia' });
  palco.append(rotulos); visual.append(palco);
  const comando = h('div', { class: 'comando3d' }); visual.append(comando);
  const giros = h('div', { class: 'giros' }); palco.append(giros);

  // ---------- Cena ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.localClippingEnabled = true;
  palco.prepend(renderer.domElement);
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.01, 20), ctl = new OrbitControls(camera, renderer.domElement);
  ctl.enableDamping = true; ctl.zoomToCursor = true;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x445066, 2.2));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(1.5, 2.5, 1.2); cena.add(sol);
  const luz = new THREE.DirectionalLight(0xffffff, 1.2); luz.position.set(-0.3, 0.4, 1); camera.add(luz); cena.add(camera);
  /** Tudo o que sobe e desce com a traseira da moto na lomba; o chão fica de fora. */
  const moto = new THREE.Group(); cena.add(moto);
  const chao = new THREE.Group(); cena.add(chao);
  const matChao = new THREE.MeshStandardMaterial({ color: 0xb9b2a3, roughness: 0.95 });
  const piso = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 1.5), matChao); piso.position.copy(v3([0.15, 0, -0.006])); chao.add(piso);
  const lomba = (() => {
    const s = new THREE.Shape(), n = 40; s.moveTo(0, 0);
    for (let i = 1; i <= n; i++) s.lineTo((LOMBA.comprimento * i) / n, (LOMBA.altura / 1000) * Math.sin((Math.PI * i) / n) ** 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: false }); g.translate(0, 0, -0.17);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.9 })); m.rotation.y = Math.PI / 2; chao.add(m); return m;   // x do desenho para a frente da moto (−z da cena)
  })();

  interface Viva { nome: string; m: THREE.Mesh; mat: THREE.MeshStandardMaterial }
  const vivas = new Map<string, Viva>(), grupos = new Map<string, THREE.Group>();
  const chaveG = (a: Arquivo, anda: Anda) => (a === 'balanca' && anda === 'quadro' ? 'balanca/quadro' : a);
  const grupoDe = (a: Arquivo, anda: Anda = 'balanca') => {
    const k = chaveG(a, anda); if (!grupos.has(k)) { const g = new THREE.Group(); g.matrixAutoUpdate = false; g.userData = { a, anda }; moto.add(g); grupos.set(k, g); } return grupos.get(k)!;
  };
  const guardar = (nome: string, geo: THREE.BufferGeometry) => {
    const p = PARTES[nome], alt = ['pistao', 'tubo', 'suporte_amortecedor', 'guia_haste', 'pistao_flutuante', 'parafuso_baixo', 'parafuso_cima', 'espacador_central', 'calco_esticador_d', 'calco_esticador_e'].includes(nome) ? -1 : 1;
    const mat = materialDeCorte(p.cor, { metalness: p.borracha ? 0 : 0.2, roughness: p.borracha ? 0.85 : 0.5 }, alt);
    if (p.borracha) (mat.userData.secao as THREE.Color).set(0x15171b);
    const m = new THREE.Mesh(geo, mat); grupoDe(p.arquivo, p.anda).add(m); vivas.set(nome, { nome, m, mat }); return m;
  };
  for (const a of ['amortecedor', 'balanca', 'quadro', 'roda'] as Arquivo[]) {
    new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/susp-t-${a}.glb`, (gltf) => {
      gltf.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES[o.name]) guardar(o.name, o.geometry as THREE.BufferGeometry); });
      aplicarVisual();
    });
  }
  // Mola: os vértices são refeitos a cada mudança de comprimento.
  const geoMola = new THREE.BufferGeometry(), bufMola = new Float32Array(posMola(estadoSusp(CURSO_PARADA).L).length);
  const attMola = new THREE.BufferAttribute(new Float32Array(bufMola.length), 3); geoMola.setAttribute('position', attMola); geoMola.setIndex(INDICE_MOLA);
  const porMola = (L: number) => { posMola(L, bufMola); for (let i = 0; i < bufMola.length; i++) (attMola.array as Float32Array)[i] = bufMola[i] / 1000; attMola.needsUpdate = true; geoMola.computeVertexNormals(); };
  porMola(estadoSusp(CURSO_PARADA).L); guardar('mola', geoMola).frustumCulled = false;

  // Óleo e gás: sólidos de 1 mm de altura, esticados até encher cada câmara.
  const liquido = (cor: number, fora: number, dentro: number, y = 0) => {
    const mat = materialDeCorte(cor, { metalness: 0, roughness: 0.35 }, 1); (mat.userData.secao as THREE.Color).set(cor);
    let g: THREE.BufferGeometry;
    if (dentro) {
      const s = new THREE.Shape().absarc(0, 0, fora / 1000, 0, 2 * Math.PI); s.holes.push(new THREE.Path().absarc(0, 0, dentro / 1000, 0, 2 * Math.PI, true));
      g = new THREE.ExtrudeGeometry(s, { depth: 0.001, bevelEnabled: false, curveSegments: 48 }); g.translate(0, 0, -0.0005);
    } else { g = new THREE.CylinderGeometry(fora / 1000, fora / 1000, 0.001, 48); g.rotateX(Math.PI / 2); }
    const m = new THREE.Mesh(g, mat); m.position.y = y / 1000; grupoDe('amortecedor').add(m); return { m, mat };
  };
  const YR = -66, fluidos = { baixo: liquido(OLEO, 16.95, 0), alto: liquido(OLEO, 16.95, 6.05), reserva: liquido(OLEO, 17.95, 0, YR), gas: liquido(GAS, 17.95, 0, YR), desce: liquido(OLEO, 3.4, 0) };
  const canal = (() => { const mat = materialDeCorte(OLEO, { metalness: 0, roughness: 0.35 }, 1); (mat.userData.secao as THREE.Color).set(OLEO); const g = new THREE.CylinderGeometry(0.0031, 0.0031, 0.047, 24); const m = new THREE.Mesh(g, mat); m.position.set(0, -0.0245, 0.0385); grupoDe('amortecedor').add(m); return { m, mat }; })();
  const bolhas = [-11.4, 11.4].flatMap((y) => [0, 1, 2, 3, 4].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0017, 14, 10), new THREE.MeshBasicMaterial({ color: 0xf4fffd })); m.userData = { y, f: i / 5 }; grupoDe('amortecedor').add(m); return m; }));

  // Setas e medidas. As do amortecedor e da roda andam com as peças.
  const p3 = (a: P3) => new THREE.Vector3(a[0] / 1000, a[1] / 1000, a[2] / 1000);
  const doGrupo = (k: Arquivo, de: P3, ate: P3, raio: number, cor?: number) => { const s = seta(p3(de), p3(ate), raio, cor); grupoDe(k).add(s); return s; };
  const AZUL = 0x2f6fd0, LARANJA = 0xcf6a20;
  const setas = {
    sobe: [doGrupo('roda', [-60, -170, -50], [-60, -170, 90], 0.0055, AZUL)], desce: [doGrupo('roda', [-60, -170, 90], [-60, -170, -50], 0.0055, AZUL)],
    encurta: [doGrupo('amortecedor', [62, -40, 60], [62, -40, 150], 0.005, LARANJA)], estica: [doGrupo('amortecedor', [62, -40, 150], [62, -40, 60], 0.005, LARANJA)],
  };
  type Seta = keyof typeof setas | 'mola';
  /** Força da mola nas duas pontas: a seta cresce na mesma proporção da força (cheia, 78 mm, no fim do curso). */
  const F_MAX = estadoSusp(CURSO_MAX).forca, setasMola = [-1, 1].map((s) => {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0xd6281e, depthTest: false, transparent: true });
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.0026, 0.0026, 1, 16), mat), bico = new THREE.Mesh(new THREE.ConeGeometry(0.0064, 1, 20), mat); haste.renderOrder = bico.renderOrder = 10;
    g.add(haste, bico); g.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2; g.position.set(0, 0.046, 0.16 + s * 0.004); g.visible = false; grupoDe('amortecedor').add(g);
    return { g, por: (f: number) => { const L = (0.078 * f) / F_MAX, p = Math.min(0.012, L * 0.6); haste.scale.y = L - p; haste.position.y = (L - p) / 2; bico.scale.y = p; bico.position.y = L - p / 2; } };
  });
  for (const s of Object.values(setas).flat()) s.visible = false;
  const barra = (cor: number) => {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true });
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.013, 1, 0.013), mat), a = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.003, 0.04), mat), b = a.clone();
    for (const m of [c, a, b]) { m.renderOrder = 11; g.add(m); } moto.add(g); g.visible = false;
    return { g, por: (de: THREE.Vector3, ate: THREE.Vector3) => { const L = Math.max(1e-4, de.distanceTo(ate)); g.position.copy(de); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ate.clone().sub(de).divideScalar(L)); c.scale.y = L; c.position.y = L / 2; b.position.y = L; } };
  };
  const barraRoda = barra(AZUL), barraAmort = barra(LARANJA);
  /** Caminho do eixo da roda: um arco em volta do pivô. */
  const arco = (() => {
    const pts = Array.from({ length: 40 }, (_, i) => { const q = estadoSusp((i / 39) * CURSO_MAX).eixo; return v3([q[0] / 1000, -0.165, q[2] / 1000]); });
    const mat = new THREE.MeshBasicMaterial({ color: AZUL, depthTest: false, transparent: true, opacity: 0.85 }), m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0022, 8), mat); m.renderOrder = 9;
    const e = estadoSusp(0), raio = (q: P3) => { const g = new THREE.BufferGeometry().setFromPoints([v3([e.P[0] / 1000, -0.165, e.P[2] / 1000]), v3([q[0] / 1000, -0.165, q[2] / 1000])]); const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: AZUL, dashSize: 0.014, gapSize: 0.01, depthTest: false, transparent: true })); l.computeLineDistances(); l.renderOrder = 9; return l; };
    const g = new THREE.Group(); g.add(m, raio(estadoSusp(0).eixo), raio(estadoSusp(CURSO_MAX).eixo)); moto.add(g); g.visible = false; return g;
  })();

  // ---------- Controles ----------
  type Cenario = 'com' | 'sem';
  const estado = { curso: CURSO_PARADA, alvo: CURSO_PARADA, ex: 0, exAlvo: 0, corte: false, nomes: true, ver: 'tudo', setas: [] as Seta[], medidas: false, arco: false, ciclo: null as [number, number] | null, lomba: null as { c: Cenario; t: number; repete: boolean } | null };
  const PASSAGENS = { com: passarLomba(true), sem: passarLomba(false) };
  const form = h('form', { class: 'controles' });
  const slider = (rot: string, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void, onde: HTMLElement) => {
    const lab = h('label'), out = h('output'), i = document.createElement('input');
    lab.append(h('span', {}, rot), out, i);
    Object.assign(i, { type: 'range', min: '0', max: String(max), step: String(passo), value: String(v) });
    const mostrar = () => { out.textContent = fmt(Number(i.value)); };
    i.addEventListener('input', () => { mostrar(); aoMudar(Number(i.value)); }); onde.append(lab); mostrar();
    return (x: number) => { i.value = String(x); mostrar(); };
  };
  const poeCurso = slider('Quanto a roda sobe', Math.floor(CURSO_MAX), 1, CURSO_PARADA, (x) => `${num(x, 0)} mm`, (x) => { estado.curso = estado.alvo = x; estado.ciclo = null; estado.lomba = null; frasear(); }, comando);
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void, onde: HTMLElement) => {
    const lab = h('label', { class: 'marca' }), i = document.createElement('input'); i.type = 'checkbox'; i.checked = v; i.addEventListener('change', () => aoMudar(i.checked));
    lab.append(i, h('span', {}, rot)); onde.append(lab); return (x: boolean) => { i.checked = x; };
  };
  const poeCorte = marca('Cortar o amortecedor ao meio', false, (x) => { estado.corte = x; estado.ver = selVer.value = x ? 'amort' : 'tudo'; irPara(x ? 'pistao' : 'perto'); aplicarVisual(); }, comando);
  const botoes = h('div', { class: 'passeio-nav' }); comando.append(botoes);
  const passar = (c: Cenario, repete = false) => { estado.ciclo = null; estado.lomba = { c, t: -0.2, repete }; frasear(); };
  for (const [c, t] of [['com', 'Passar na lomba'], ['sem', 'Passar na lomba sem o óleo']] as const) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', () => { estado.exAlvo = 0; poeEx(0); irPara('lomba'); passar(c); aplicarVisual(); }); botoes.append(b);
  }
  const frase = h('p', { class: 'frase' }); comando.append(frase);
  const poeEx = slider('Vista explodida', 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.exAlvo = x; aplicarVisual(); }, form);
  marca('Nomes das peças', true, (x) => { estado.nomes = x; }, form);
  const escolha = (rot: string, ops: [string, string][], aoMudar: (v: string) => void) => {
    const lab = h('label', { class: 'escolha' }), s = document.createElement('select'); s.innerHTML = ops.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => aoMudar(s.value)); lab.append(h('span', {}, rot), s); form.append(lab); return s;
  };
  const selVista = escolha('De onde olhar', [['lado', 'De lado'], ['tras', 'De trás e de cima'], ['amort', 'Amortecedor de perto'], ['pistao', 'Por trás, para ver o corte'], ['aberta', 'Vista explodida'], ['perto', 'De lado, de perto'], ['dentro', 'Peças separadas, de perto'], ['medidas', 'De lado, com as medidas'], ['lomba', 'De lado, na lomba']], (v) => irPara(v));
  const selVer = escolha('O que ver', [['tudo', 'Tudo'], ['sem-roda', 'Sem a roda'], ['amort', 'Só o amortecedor e a balança']], (v) => { estado.ver = v; aplicarVisual(); });
  lado.append(form);
  const leit = h('dl', { class: 'leituras f5' }); lado.append(leit);
  const liga = h('p', { class: 'nota' }); liga.innerHTML = 'Fichas: <a href="#CAT/p28.1">amortecedor</a>, <a href="#CAT/quadro.balanca">balança</a>, <a href="#CAT/p28.17">eixo da balança</a>.'; lado.append(liga);

  // ---------- Vistas ----------
  const e0 = estadoSusp(CURSO_PARADA), m3 = (q: P3): V3 => [q[0] / 1000, q[1] / 1000, q[2] / 1000];
  const naHaste = (z: number, x = 0): V3 => { const q = quadroDe('amortecedor', e0); return [0, 1, 2].map((k) => (q.o[k] + x * q.x[k] + z * q.z[k]) / 1000) as V3; };
  const VISTAS: Record<string, [V3, V3]> = {
    lado: [[0.2, 0, 0.36], [0.05, -1.85, 0.2]], tras: [[0.24, 0, 0.42], [-1.05, -0.95, 0.85]],
    perto: [[0.29, 0, 0.47], [-0.35, -1.5, 0.42]], amort: [naHaste(140, -10), [-0.6, -0.62, 0.12]], pistao: [(([x, , z]: V3): V3 => [x, -0.02, z])(naHaste(122)), [-0.8, -0.02, 0.19]], dentro: [[0.36, 0, 0.51], [0.2, -1.8, 0.42]],
    aberta: [[0.3, 0, 0.62], [0.3, -2.7, 0.55]], medidas: [[0.2, 0, 0.44], [0.0, -1.35, 0.08]], lomba: [[0.2, 0, 0.13], [0.05, -2.8, 0.36]],
  };
  let camAlvo: { alvo: THREE.Vector3; pos: THREE.Vector3 } | null = null;
  const irPara = (x: string, ja = false) => {
    const [a0, d] = VISTAS[x], k = Math.max(1, (x === 'amort' || x === 'pistao' ? 0.95 : 1.3) / (palco.clientWidth / Math.max(1, palco.clientHeight)));
    const a: V3 = x === 'lomba' && k > 1.2 ? [a0[0], a0[1], a0[2] - 0.16] : a0;           // no celular o gráfico é mais alto: a cena sobe
    camAlvo = { alvo: v3(a), pos: v3([a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k]) };
    if (ja) { ctl.target.copy(camAlvo.alvo); camera.position.copy(camAlvo.pos); camAlvo = null; }
  };
  renderer.domElement.addEventListener('pointerdown', () => { camAlvo = null; });
  renderer.domElement.addEventListener('wheel', () => { camAlvo = null; }, { passive: true });

  // ---------- Aparência ----------
  const plano = new THREE.Plane(v3([1, 0, 0]), 0);                                     // de lado a lado da moto, pelo eixo do amortecedor; some a metade de trás. Anda com ele em `mover`
  function aplicarVisual() {
    const soAmort = estado.ver === 'amort';
    for (const { nome, m, mat } of vivas.values()) {
      const { arquivo } = PARTES[nome], roda = arquivo === 'roda', quadro = arquivo === 'quadro';
      m.visible = !(roda && (soAmort || estado.ver === 'sem-roda')) && !(quadro && soAmort && (estado.corte || estado.exAlvo > 0));
      cortar(mat, estado.corte && !roda ? [plano] : null); mat.needsUpdate = true;
    }
    for (const f of [...Object.values(fluidos), canal]) { cortar(f.mat, estado.corte ? [plano] : null); f.mat.needsUpdate = true; }
  }

  // ---------- Nomes ----------
  type Lista = 'fora' | 'corte' | 'aberta';
  /** `larga`: só aparece em tela larga, para não cobrir a peça no celular. */
  interface Nome { larga?: true; t: string; parte: string; em: P3; em2?: P3; l: Lista[] }
  const NOMES: Nome[] = [
    { t: 'Quadro', parte: 'quadro', em: [22, -125, 110], l: ['fora', 'aberta'] }, { t: 'Eixo da balança', parte: 'porca_pivo', em: [0, -133, 0], l: ['fora'] }, { t: 'Eixo da balança', parte: 'espacador_central', em: [0, 0, 12], l: ['aberta'] },
    { t: 'Balança (gira)', parte: 'balanca', em: [-380, -122, 5], l: ['fora', 'aberta'] }, { t: 'Eixo da roda', parte: 'eixo_roda', em: [-553, -138, 0], l: ['fora', 'aberta'] },
    { t: 'Guia da corrente', parte: 'protetor_corrente', em: [-60, 92, 30], l: ['aberta'] }, { t: 'Esticador da corrente', parte: 'esticador_d', em: [-583, -128, -10], l: ['aberta'] }, { t: 'Roda', parte: 'aro', em: [0, -50, 200], l: ['fora'] }, { t: 'Roda', parte: 'aro', em: [0, -50, 205], l: ['aberta'] },
    { t: 'Reservatório', parte: 'corpo', em: [0, -88, 62], l: ['fora', 'aberta'] }, { t: 'Mola', parte: 'mola', em: [0, -34, 152], l: ['fora', 'aberta'] },
    { t: 'Preso ao quadro', parte: 'olhal_cima', em: [0, -13, 308], l: ['fora'] }, { t: 'Preso à balança', parte: 'corpo', em: [0, -13, 0], l: ['fora'] },
    { t: 'Corpo', parte: 'corpo', em: [0, -12, 4], l: ['aberta'] }, { t: 'Tubo do óleo', parte: 'tubo', em: [0, -20, 130], l: ['aberta'] }, { t: 'Anel da mola', parte: 'anel_mola', em: [0, -33, 66], l: ['aberta'], larga: true },
    { t: 'Haste', parte: 'haste', em: [0, -6, 200], l: ['aberta'] }, { t: 'Haste', parte: 'haste', em: [0, 0, 212], l: ['corte'] }, { t: 'Pistão com furos', parte: 'pistao', em: [0, -16.5, 151], l: ['aberta'] }, { t: 'Pistão com furos', parte: 'pistao', em: [0, 15, 151], l: ['corte'] },
    { t: 'Batente de borracha', parte: 'batente', em: [0, -12, 238], l: ['aberta'], larga: true }, { t: 'Pistão que separa óleo e gás', parte: 'pistao_flutuante', em: [0, -84, 70], l: ['aberta'], larga: true }, { t: 'Prato da mola', parte: 'prato', em: [0, -34, 254.5], l: ['aberta'], larga: true }, { t: 'Mola', parte: 'mola', em: [0, 29, 180], l: ['corte'] },
    { t: 'Óleo', parte: '_oleo', em: [0, -5, 78], l: ['corte'] }, { t: 'Pistão que separa óleo e gás', parte: 'pistao_flutuante', em: [0, -62, 70], l: ['corte'] }, { t: 'Gás', parte: '_gas', em: [0, -74, 87], l: ['corte'] },
  ];
  const spans = NOMES.map((n) => { const d = h('span', {}, n.t); d.style.display = 'none'; rotulos.append(d); return d; });
  const medRoda = h('span', {}), medAmort = h('span', {}); for (const d of [medRoda, medAmort]) { d.style.display = 'none'; rotulos.append(d); }
  const desenha = chamadas(palco), pa = new THREE.Vector3();
  /** Altura (mm) do arame da mola no lado `y` mais perto de `z`: o ponto do nome cai no arame, e não no vão entre duas voltas. */
  const naMola = (y: number, z: number) => {
    let melhor = z, d0 = 1e9;
    for (let i = 0; i < bufMola.length / 3; i++) if (Math.sign(bufMola[3 * i + 1]) === Math.sign(y) && Math.abs(bufMola[3 * i]) < 2.5 && Math.abs(Math.abs(bufMola[3 * i + 1]) - 29.4) > 5) { const d = Math.abs(bufMola[3 * i + 2] - z); if (d < d0) { d0 = d; melhor = bufMola[3 * i + 2]; } }
    return melhor;
  };
  function nomear(w: number, hh: number, e: EstadoSusp) {
    const lista: Chamada[] = [], modo: Lista = exAgora > 0.6 ? 'aberta' : estado.corte ? 'corte' : 'fora';
    const por = (d: HTMLElement, q: THREE.Vector3) => { q.project(camera); const x = ((q.x + 1) / 2) * w, y = ((1 - q.y) / 2) * hh; if (q.z > 1 || x < 0 || x > w || y < 0 || y > hh) { d.style.display = 'none'; return; } d.style.display = ''; lista.push({ el: d, x, y }); };
    NOMES.forEach((n, i) => {
      const m = n.parte.startsWith('_') ? fluidos.baixo.m : vivas.get(n.parte)?.m;
      if (!estado.nomes || !n.l.includes(modo) || (n.larga && w < 500) || !m?.visible || estado.medidas || estado.lomba || (exAgora > 0.03 && modo !== 'aberta')) { spans[i].style.display = 'none'; return; }
      if (n.parte.startsWith('_')) m.parent!.localToWorld(pa.copy(p3(n.em)));
      else if (n.parte === 'aro') m.parent!.localToWorld(pa.copy(p3(n.em)).add(m.position));     // a roda gira; o nome não
      else if (n.parte === 'mola') { const t = deslocarSusp('mola', e, exAgora); const z = naMola(n.em[1], n.em[2]); m.parent!.localToWorld(pa.copy(p3([n.em[0] + t[0], n.em[1], z + t[2]]))); }
      else m.localToWorld(pa.copy(p3(n.em)));
      por(spans[i], pa);
    });
    if (estado.medidas) {
      medRoda.textContent = `A roda subiu ${num(e.curso, 0)} mm`; medAmort.textContent = `O amortecedor encurtou ${num(e.encurtou, 0)} mm`;
      por(medRoda, barraRoda.g.localToWorld(new THREE.Vector3(0, 0.0005 * e.curso, 0))); por(medAmort, barraAmort.g.localToWorld(new THREE.Vector3(0, 0.0005 * e.encurtou, 0)));
    } else medRoda.style.display = medAmort.style.display = 'none';
    desenha(lista, w);
  }

  // ---------- Textos vivos ----------
  function frasear() {
    const e = estadoSusp(estado.curso), L = estado.lomba;
    frase.textContent = L ? (L.c === 'com' ? 'Com óleo: a traseira sobe uma vez e assenta.' : 'Sem óleo: a mola devolve toda a energia, e a traseira fica pulando.')
      : e.curso < 3 ? 'Roda toda para baixo: a mola está no maior comprimento que a moto permite.'
        : e.curso > CURSO_MAX - 3 ? 'Fim do curso: a mola está no menor comprimento.'
          : Math.abs(e.curso - CURSO_PARADA) < 1.5 ? 'Altura da moto parada, sem piloto.' : 'A balança girou em volta do eixo dela, e o amortecedor encurtou.';
  }
  const grafico = h('div', { class: 'cambio' }); grafico.style.gridColumn = '1 / -1'; grafico.style.order = '-1'; grafico.hidden = true;
  const GW = 320, GH = 84, T0 = -0.2, T1 = 3.6, maxY = Math.max(...PASSAGENS.sem.carroceria.map(Math.abs)) * 1.08, gx = (t: number) => ((t - T0) / (T1 - T0)) * GW, gy = (y: number) => GH / 2 - (y / maxY) * (GH / 2 - 3);
  const traco = (c: Cenario) => PASSAGENS[c].t.map((t, i) => (t <= T1 ? `${i ? 'L' : 'M'}${gx(t).toFixed(1)} ${gy(PASSAGENS[c].carroceria[i]).toFixed(1)}` : '')).join('');
  grafico.innerHTML = `<b>Altura da traseira da moto depois da lomba</b><svg viewBox="0 0 ${GW} ${GH}" style="display:block;width:100%;max-height:110px" role="img" aria-label="Com óleo a traseira assenta; sem óleo continua balançando"><line x1="0" x2="${GW}" y1="${GH / 2}" y2="${GH / 2}" stroke="currentColor" opacity="0.35"/>`
    + `<path d="${traco('sem')}" fill="none" stroke="#d6281e" stroke-width="1.6"/><path d="${traco('com')}" fill="none" stroke="#1f8f86" stroke-width="2.4"/><circle r="4" fill="currentColor"/></svg>`
    + '<small><span style="color:#d6281e;font-weight:700">Vermelho: sem óleo.</span> <span style="color:#1f8f86;font-weight:700">Verde: com óleo.</span> A bolinha é o que você está vendo.</small>';
  const ponto = grafico.querySelector('circle')!;
  const gRoda = h('div', { class: 'cambio' }), gAmort = h('div', { class: 'motor' }); giros.append(grafico, gRoda, gAmort);
  /** A mesma escrita da força em toda a página. */
  const kgN = (N: number) => `${num(Math.round(N / G / 10) * 10, 0)} kg de força (${num(Math.round(N / 100) * 100, 0)} N)`;
  function mostrar(e: EstadoSusp) {
    const L = estado.lomba, forca = kgN(e.forca);
    gRoda.innerHTML = L ? `<b>Traseira da moto</b> <strong>${sinal(zc)} mm</strong><small>${L.c === 'com' ? 'com óleo' : 'sem óleo'}; eixo da roda ${sinal(zr)} mm${noAr ? ', roda no ar' : ''}; câmera lenta, ${num(lenta(L.t), lenta(L.t) > 5 ? 0 : 1)} vezes</small>`
      : `<b>Roda</b> <strong>subiu ${num(e.curso, 0)} mm</strong><small>de ${num(CURSO_MAX, 0)} mm possíveis</small>`;
    gAmort.innerHTML = `<b>Amortecedor</b> <strong>encurtou ${num(e.encurtou, 0)} mm</strong><small>a mola empurra com ${forca}, suposto</small>`;
    leit.innerHTML = ([['Roda subiu', `${num(e.curso, 0)} mm`], ['Amortecedor encurtou', `${num(e.encurtou, 1)} mm`], ['Comprimento do amortecedor', `${num(e.L, 0)} mm`], ['Balança girou', `${num(((ENTRADA.alMax - e.al) * 180) / Math.PI, 1)}°`], ['Força da mola (suposta)', forca], ['Roda ÷ amortecedor', `${num(RAZAO, 1)} para 1`]] as const).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  }

  // ---------- Laço ----------
  let exAgora = 0, zc = 0, zr = 0, noAr = false, giro = 0, parada = 0, antesL = e0.L, sentido = 1, ultimo = 0, Lmola = 0, t0 = performance.now();
  const mat4 = new THREE.Matrix4();
  const sinal = (v: number) => `${Math.round(v) > 0 ? '+' : ''}${num(Math.round(v) || 0, 0)}`;
  function mover(e: EstadoSusp, dt: number) {
    exAgora += (estado.exAlvo - exAgora) * Math.min(1, dt * 5); if (Math.abs(exAgora - estado.exAlvo) < 0.002) exAgora = estado.exAlvo;
    for (const g of grupos.values()) { const q = quadroDe(g.userData.a, e, g.userData.anda); g.matrix.copy(mat4.makeBasis(v3(q.x), v3(q.y), v3(q.z)).setPosition(v3(m3(q.o)))); g.matrixWorldNeedsUpdate = true; }
    if (Math.abs(e.L - Lmola) > 0.02) { Lmola = e.L; porMola(e.L); }
    for (const { nome, m } of vivas.values()) { m.position.copy(p3(deslocarSusp(nome, e, exAgora))); if (PARTES[nome].anda === 'roda') m.rotation.y = giro; }
    const dL = antesL - e.L; antesL = e.L; if (Math.abs(dL) > 0.004) sentido = Math.sign(dL);
    const cam = camaras(e), dentro = exAgora < 0.03;
    for (const k of ['baixo', 'alto', 'reserva', 'gas'] as const) { const [a, b] = cam[k]; fluidos[k].m.scale.z = b - a; fluidos[k].m.position.z = (a + b) / 2000; fluidos[k].m.visible = dentro; }
    fluidos.desce.m.scale.z = 9.9; fluidos.desce.m.position.z = 0.0411; fluidos.desce.m.visible = canal.m.visible = dentro;
    const zp = 155 + deslocarSusp('pistao', e, 0)[2];
    for (const b of bolhas) { b.userData.f = (b.userData.f + dL / 46 + 1) % 1; b.position.set(-0.0004, b.userData.y / 1000, (zp - 23 + 46 * b.userData.f) / 1000); b.visible = dentro && estado.corte; }
    const anda = estado.alvo !== estado.curso || !!estado.lomba;
    for (const s of setasMola) { s.g.visible = estado.setas.includes('mola') && dentro && e.forca > 100; s.por(e.forca); }
    for (const [k, l] of Object.entries(setas) as [keyof typeof setas, THREE.Group[]][]) for (const s of l) s.visible = estado.setas.includes(k) && dentro
      && anda && (k === 'sobe' || k === 'encurta' ? sentido > 0 : sentido < 0);
    arco.visible = estado.arco && dentro;
    barraRoda.g.visible = barraAmort.g.visible = estado.medidas && dentro;
    if (estado.corte) { const q = quadroDe('amortecedor', e), n = v3(q.x).normalize(), o = v3(m3(q.o)); o.y += zc / 1000; plano.setFromNormalAndCoplanarPoint(n, o); }
    if (estado.medidas) {
      const a = estadoSusp(0), x = a.eixo[0] / 1000 - 0.03, q = quadroDe('amortecedor', e), em = (z: number): V3 => [0, 1, 2].map((k) => (q.o[k] + 44 * q.x[k] - 40 * q.y[k] + z * q.z[k]) / 1000) as V3;
      barraRoda.por(v3([x, -0.17, a.eixo[2] / 1000]), v3([x, -0.17, e.eixo[2] / 1000]));
      barraAmort.por(v3(em(a.L - 308 + 254)), v3(em(e.L - 308 + 254)));                 // de onde o prato da mola estava com a roda solta até onde está agora
    }
  }
  function quadro(agora: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.min((agora - t0) / 1000, 0.1); t0 = agora;
    const w = palco.clientWidth, hh = palco.clientHeight, pr = renderer.getPixelRatio();
    if (renderer.domElement.width !== Math.round(w * pr) || renderer.domElement.height !== Math.round(hh * pr)) { renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix(); }
    const L = estado.lomba;
    if (L) {
      const lento = lenta(L.t); L.t += dt / lento; const P = PASSAGENS[L.c], i = Math.min(P.t.length - 1, Math.max(0, Math.round((L.t - P.t[0]) / (P.t[1] - P.t[0]))));
      estado.curso = Math.min(CURSO_MAX, Math.max(0, P.curso[i])); zc = P.carroceria[i]; zr = P.roda[i]; noAr = P.folga[i] > 0.5; giro += (LOMBA.velocidade / ENTRADA.Rt / lento) * dt;
      ponto.setAttribute('cx', gx(Math.min(T1, L.t)).toFixed(1)); ponto.setAttribute('cy', gy(P.carroceria[i]).toFixed(1));
      if (L.t > T1) { if (L.repete) estado.lomba = { c: L.c === 'com' ? 'sem' : 'com', t: T0, repete: true }; else { estado.lomba = null; estado.alvo = CURSO_PARADA; } frasear(); }
    } else {
      zc += (0 - zc) * Math.min(1, dt * 6);
      if (estado.curso !== estado.alvo) {
        const d = estado.alvo - estado.curso, passo = dt * 48; estado.curso = Math.abs(d) < passo ? estado.alvo : estado.curso + Math.sign(d) * passo; poeCurso(estado.curso); frasear();
      } else if (estado.ciclo) { parada += dt; if (parada > 1.2) { parada = 0; estado.alvo = estado.ciclo[estado.alvo === estado.ciclo[0] ? 1 : 0]; } }
    }
    const e = estadoSusp(estado.curso);
    mover(e, dt);
    moto.position.y = zc / 1000;
    grafico.hidden = !L; lomba.visible = !!L; chao.visible = exAgora < 0.03 && estado.ver === 'tudo';
    chao.position.y = L ? 0 : (e.eixo[2] / 1000 + zc / 1000) - ENTRADA.Rt;             // fora da lomba, o chão sobe e desce com a roda, como um macaco
    if (L) lomba.position.copy(v3([-LOMBA.velocidade * L.t, 0, 0]));
    if (camAlvo) { const k = Math.min(1, dt * 4); ctl.target.lerp(camAlvo.alvo, k); camera.position.lerp(camAlvo.pos, k); if (camera.position.distanceTo(camAlvo.pos) < 5e-4) camAlvo = null; }
    ctl.update(); renderer.render(cena, camera); nomear(w, hh, e);
    if (agora - ultimo > 100) { ultimo = agora; mostrar(e); }
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio ----------
  const cena1 = (c: { vista: string; de?: number; ate?: number; ciclo?: [number, number]; ex?: number; corte?: boolean; ver?: string; setas?: Seta[]; medidas?: boolean; arco?: boolean; lomba?: Cenario }) => {
    estado.lomba = null; estado.curso = c.de ?? CURSO_PARADA; estado.alvo = c.ate ?? estado.curso; estado.ciclo = c.ciclo ?? null; parada = 0; poeCurso(estado.curso);
    estado.exAlvo = c.ex ?? 0; poeEx(estado.exAlvo); estado.corte = c.corte ?? false; poeCorte(estado.corte); estado.ver = selVer.value = c.ver ?? 'tudo';
    estado.setas = c.setas ?? []; estado.medidas = c.medidas ?? false; estado.arco = c.arco ?? false; irPara(c.vista); selVista.value = c.vista;
    if (c.lomba) passar(c.lomba, true);
    aplicarVisual(); frasear();
  };
  const azul = (x: string) => `<span class="cor-cambio">${x}</span>`, lar = (x: string) => `<span class="cor-motor">${x}</span>`;
  const F = estadoSusp(CURSO_MAX), PESO = ENTRADA.FzT0 / G - ENTRADA.mT;                // kg da moto em cima da roda de trás, sem a própria roda
  const volta = passeio([
    { titulo: 'Quem fica parado e quem se mexe', texto: `O quadro, em cinza, é a parte da moto que leva você. A ${azul('balança azul')} segura a roda de trás e gira em volta de um eixo preso ao quadro, como uma porta na dobradiça. Entre os dois fica o amortecedor: em cima, a ponta preta é parafusada no quadro; embaixo, a ponta dourada é parafusada na balança. O cartão começa a contar com a roda solta no ar. Quando a moto pousa no chão, a traseira dela desce ${num(CURSO_PARADA, 0)} mm. Como aqui o quadro fica parado, você vê a roda subir esses ${num(CURSO_PARADA, 0)} mm.`,
      fazer: () => cena1({ vista: 'perto' }) },
    { titulo: 'O que tem dentro', texto: 'O amortecedor é duas coisas numa peça só. Por fora, uma mola de aço. Por dentro, um tubo cheio de óleo e um pistão com furos na ponta de uma haste. A haste é presa em cima, no quadro; o tubo, embaixo, na balança. O reservatório ao lado guarda óleo e gás. Na balança, os esticadores verdes acertam a posição da roda para regular a corrente, e a guia preta não deixa a corrente raspar no metal. O interior do amortecedor é suposto: nenhuma foto o mostra.',
      fazer: () => cena1({ vista: 'dentro', ex: 1, ver: 'amort' }) },
    { titulo: 'A roda sobe, a balança gira', texto: `A roda encontra uma elevação e sobe (seta azul). Como a ${azul('balança')} é presa ao quadro só pelo eixo da balança, a roda não sobe reto: ela faz um arco em volta desse eixo (linha azul). A ponta de baixo do amortecedor sobe junto, a de cima está presa ao quadro, e o amortecedor é espremido entre as duas (seta laranja). A cena se repete.`,
      fazer: () => cena1({ vista: 'lado', de: 0, ate: CURSO_MAX, ciclo: [0, CURSO_MAX], setas: ['sobe', 'desce', 'encurta', 'estica'], arco: true }) },
    { titulo: 'A roda anda muito, o amortecedor anda pouco', texto: `Compare as duas barras: ${azul(`a roda sobe ${num(CURSO_MAX, 0)} mm`)} e ${lar(`o amortecedor encurta só ${num(F.encurtou, 0)} mm`)}. A balança é uma alavanca: a roda está longe do eixo, e o amortecedor está perto. Em troca, a mola faz mais força: com a moto parada, a roda de trás sustenta uns ${num(Math.round(PESO / 5) * 5, 0)} kg da moto, e a mola empurra com uns ${num(Math.round(e0.forca / G / 10) * 10, 0)} kg, cerca de ${num(e0.forca / G / PESO, 1)} vezes mais. No fim do curso, como na cena, ela chega a uns ${num(Math.round(F.forca / G / 10) * 10, 0)} kg. O ponto onde o amortecedor prende foi medido num desenho, não na moto: o valor real deve ficar entre 45 e 50 mm.`,
      fazer: () => cena1({ vista: 'medidas', de: 0, ate: CURSO_MAX, medidas: true, ver: 'tudo' }) },
    { titulo: 'A mola guarda, o óleo freia', texto: 'O amortecedor cortado ao meio e visto por trás da moto. A mola vermelha guarda a energia da pancada e empurra as pontas para fora (as setas vermelhas crescem com a força): é ela que sustenta a moto. Ao encurtar, a haste move o pistão dentro do óleo (verde-água), e o óleo passa de um lado do pistão para o outro pelos furos estreitos: as bolinhas brancas são esse óleo passando. Isso custa força e transforma o movimento em calor. O óleo que a haste desaloja vai para o reservatório e aperta o gás. A cena se repete.',
      fazer: () => cena1({ vista: 'pistao', de: 0, ate: CURSO_MAX, ciclo: [0, CURSO_MAX], corte: true, ver: 'amort', setas: ['mola'] }) },
    { titulo: 'Depois da lomba: com óleo e sem óleo', texto: `A roda passa numa lomba de ${LOMBA.altura} mm a ${num(LOMBA.velocidade * 3.6, 0)} km/h. Com óleo, a traseira sobe, desce e assenta (linha verde). Se não houvesse óleo nenhum, a mola devolveria toda a energia que guardou, e a traseira continuaria pulando (linha vermelha). Um amortecedor gasto fica entre os dois casos: ainda freia um pouco, mas a moto balança várias vezes depois de cada buraco. As alturas do cartão são contadas a partir da moto parada em chão liso. A cena está em câmera lenta e mostra um caso e depois o outro.`,
      fazer: () => cena1({ vista: 'lomba', lomba: 'com' }) },
  ], () => { estado.ciclo = null; estado.lomba = null; estado.setas = []; estado.medidas = estado.arco = false; estado.corte = false; poeCorte(false); estado.exAlvo = 0; poeEx(0); estado.ver = selVer.value = 'tudo'; estado.alvo = CURSO_PARADA; aplicarVisual(); frasear(); });
  comando.before(volta.el);
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });

  const base = import.meta.env.BASE_URL, cotas = h('details', { class: 'fatos' });
  cotas.innerHTML = '<summary>De onde vem cada medida da suspensão (e o que é suposto)</summary><table><tbody>'
    + COTAS_SUSP.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
    + '</tbody></table><p class="nota">Azul na balança e verde nos esticadores são cores do desenho. O amortecedor tem as cores da foto: ponta dourada, mola vermelha e ponta preta. A corrente, o disco de freio e o paralama não aparecem.</p>';
  const refs = h('details', { class: 'fatos referencias' }), fig = (arq: string, leg: string) => `<figure><img loading="lazy" src="${base}catalogo/fotos/${arq}" alt="${leg}"><figcaption>${leg}</figcaption></figure>`;
  refs.innerHTML = '<summary>Fotos e pranchas de referência</summary><div class="figs">' + fig('JL122006-mlco-1.webp', 'Amortecedor JL122006, foto de anúncio (Mercado Livre)') + fig('ug2-26.jpg', 'Catálogo UG2, prancha 26: balança e amortecedor') + fig('JL122013-99rpm-1.jpg', 'Balança JL122013 explodida (99rpm)') + '</div>';
  visual.append(cotas, refs);

  frasear(); aplicarVisual(); irPara('perto', true);
  if (arg.toLowerCase() === 'passeio') requestAnimationFrame(() => volta.comecar());
  requestAnimationFrame(quadro);
}
