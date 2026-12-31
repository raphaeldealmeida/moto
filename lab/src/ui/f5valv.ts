// F5 · Comando de válvulas por dentro, em 3D (P49): do virabrequim à válvula, pela corrente, pelo ressalto e pelo balancim.
// As peças vêm de ref/blender/valv_ug2.py; a conta do movimento e a origem de cada medida, de pecas/valv-viva.ts.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { valor } from '../parametros';
import { VALVULAS } from '../pecas/inj-viva';
import { batida, CAMINHOS, COR, COROA, COTAS_VALV, D, DENTES_COMANDO, DENTES_VIRABREQUIM, descida, elo, ELOS, FOLGA, INDICE_MOLAS, LADOS, LEVANTAMENTO, PARTES_VALV, posMolas, poseValv, tempoDoCiclo, TEMPOS, Y_GAXETA, Z_CORRENTE, type ArquivoValv, type EstadoValv, type LadoId, type P2, type P3, type ParteValv } from '../pecas/valv-viva';
import { CURSO_T, INDICE_FITA, posFita } from '../pecas/tensor-vivo';
import { h, num } from './comum';
import { cortar, materialDeCorte, passeio, seta } from './mecanismo';

const PERGUNTAS = [
  'O virabrequim dá duas voltas. Quantas voltas dá o eixo que abre as válvulas?',
  'O ressalto empurra a válvula para abrir. E para fechar, quem empurra?',
  'Por que o mecânico deixa um espaço da grossura de um fio de cabelo entre o parafuso e a válvula?',
];
const LENTA = 100, RPM_LENTA = Math.round((valor('motor.rot_marcha_lenta') * 30) / Math.PI / 50) * 50, RPM_MAX = Math.round((valor('motor.rot_limite') * 30) / Math.PI / 100) * 100;
/** Quantas vezes a folga aparece maior no passo 5. */
const AMPLIA = 60;
/** Quanto a haste quente aparece mais comprida (mm no desenho): só ilustração, o manual não diz. */
const CRESCE = 3.1;
type Modo = 'conjunto' | 'aberta' | 'ressalto' | 'tempos' | 'folga' | 'marcas';
/** O tempo do ciclo em palavras; nas viradas, o fim do tempo que acaba. */
const ACABA = ['fim do escape', 'fim da admissão', 'fim da compressão', 'fim da queima'];
const momento = (f: number) => (Math.abs(f - Math.round(f / 180) * 180) < 1 ? ACABA[Math.round(f / 180) % 4] : tempoDoCiclo(f).toLowerCase());
type CasoFolga = 'fria' | 'quente' | 'semFolga' | 'demais';
const AZUL = '#2f6fd0', LARANJA = '#c2480a', VERDE = '#1d7a4a', VERMELHO = '#c01f17';
const pinta = (cor: string) => (x: string) => `<b style="color:${cor}">${x}</b>`, azul = pinta(AZUL), lar = pinta(LARANJA), verde = pinta(VERDE), verm = pinta(VERMELHO);

export function montarF5Valv(el: HTMLElement) {
  el.append(h('p', { class: 'ver3d' }, '<a href="#F5-TREM">← Trem de força em 3D</a>'), h('h2', {}, 'Comando de válvulas por dentro'));
  const topo = h('p'), convite = document.createElement('button'); convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Fazer o passeio em 6 passos'; topo.append(convite); el.append(topo);
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Tente responder antes de mexer</strong>:<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + `<p class="nota">As peças foram modeladas a partir das fotos do manual de serviço e das pranchas do catálogo de peças. <strong>Nada foi medido na moto</strong>. Os ângulos, a altura dos ressaltos e a folga são do manual da <strong>versão a carburador</strong>, que é a versão anterior desta mesma moto, de antes da injeção eletrônica; o manual da versão com injeção não traz esses números. Quanto a válvula abre (${num(LEVANTAMENTO, 1)} mm) é suposto. Arraste para girar, role para aproximar.</p>`;
  el.append(av);
  const grade = h('div', { class: 'grade f5' }), visual = h('div', { class: 'visual' }), lado = h('div', { class: 'lado' }), palco = h('div', { class: 'palco3d' });
  palco.style.height = 'min(74vh, 720px)';
  const rotulos = h('div', { class: 'rotulos3d guia' }), giros = h('div', { class: 'giros' }), comando = h('div', { class: 'comando3d' });
  palco.append(rotulos, giros); visual.append(palco, comando); grade.append(visual, lado); el.append(grade);

  // ---------- Cena (origem no eixo do comando; X para a frente, Y para cima, Z para o lado direito; em metros) ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.localClippingEnabled = true;
  palco.prepend(renderer.domElement);
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.02, 10), ctl = new OrbitControls(camera, renderer.domElement); ctl.enableDamping = true;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x5a6474, 2.1));
  const sol = new THREE.DirectionalLight(0xffffff, 2.3); sol.position.set(0.6, 1.4, 1.6); cena.add(sol);
  const luz2 = new THREE.DirectionalLight(0xffffff, 1.4); luz2.position.set(-1, 0.5, -1); cena.add(luz2);
  const V = (q: P3) => new THREE.Vector3(q[0] / 1000, q[1] / 1000, q[2] / 1000), EIXO_Z = new THREE.Vector3(0, 0, 1), EIXO_X = new THREE.Vector3(1, 0, 0);

  interface Viva { nome: string; m: THREE.Mesh; mat: THREE.MeshStandardMaterial }
  const vivas = new Map<string, Viva>(), elos: THREE.InstancedMesh[] = [], RISCO = new Set(['cilindro', 'sedes_adm', 'sedes_esc', 'guias_adm', 'guias_esc', 'eixo_comando', 'assentos_adm', 'assentos_esc']);
  const guardar = (nome: string, geo: THREE.BufferGeometry) => {
    const p = PARTES_VALV[nome], fosco = nome.startsWith('guia_') || nome.startsWith('retentores'), mat = materialDeCorte(p.cor, { metalness: fosco ? 0 : 0.22, roughness: fosco ? 0.8 : 0.48 }, RISCO.has(nome) ? -1 : 1);
    if (p.anda === 'elo') {
      const im = new THREE.InstancedMesh(geo, mat, ELOS / 2), par = nome === 'elo_par' ? 0 : 1; mat.color.set(0xffffff); for (let k = 0; k < ELOS / 2; k++) im.setColorAt(k, new THREE.Color(2 * k + par < 3 ? COR.elo : p.cor)); im.frustumCulled = false; elos[par] = im; cena.add(im);
      return;
    }
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; cena.add(m); vivas.set(nome, { nome, m, mat });
  };
  for (const a of ['comando', 'valvulas', 'motor'] as ArquivoValv[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/valv-${a}.glb`, (g) => {
    g.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES_VALV[o.name] && o.name !== 'chave_tensor') guardar(o.name, o.geometry as THREE.BufferGeometry); }); aplicar();
  });
  // Molas: refeitas quando a válvula anda.
  { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(posFita(CURSO_T).map((x) => x / 1000), 3)); geo.setIndex(INDICE_FITA); geo.computeVertexNormals(); guardar('mola_tensor', geo); }
  const molas = (['adm', 'esc'] as LadoId[]).map((id) => { const geo = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(posMolas(id, 0).map((x) => x / 1000), 3); geo.setAttribute('position', at); geo.setIndex(INDICE_MOLAS); geo.computeVertexNormals(); guardar(`molas_${id}`, geo); return { id, geo, at, ab: 0 }; });

  // Lente: a mesma cena vista bem de perto, num quadro ao lado (válvula e sede, folga, marcas da roda).
  const lente = h('div'), legLente = h('b'), traco = h('i'), camLente = new THREE.PerspectiveCamera(8, 1, 0.02, 10); lente.append(traco, legLente); lente.style.cssText = 'position:absolute;border:2px solid var(--tinta);border-radius:6px;pointer-events:none;font-size:.72rem;box-sizing:border-box;display:none';
  legLente.style.cssText = 'position:absolute;left:-2px;right:-2px;top:100%;text-align:center;background:var(--papel);line-height:1.25;padding:2px 0'; traco.style.cssText = 'position:absolute;left:0;right:0;border-bottom:2px dashed #2f6fd0;color:#2458b0;font-style:normal;font-weight:700;padding-left:4px;line-height:1.3'; palco.append(lente);
  /** Centro (mm), lado do quadro visto (mm) e legenda de cada lente. */
  const LENTES: Partial<Record<Modo, () => [P3, number, string]>> = {
    ressalto: () => [[...LADOS.esc.no(6), 14] as P3, 38, palco.clientWidth < 500 ? 'Sede, de perto' : 'A válvula e a sede, de perto'],
    folga: () => [[...LADOS.esc.no(92), 14] as P3, 27, { fria: `Folga desenhada ${AMPLIA} vezes maior`, quente: 'A haste cresceu e a folga diminuiu', semFolga: 'Sem folga: a haste encosta no parafuso', demais: 'Folga maior que a certa' }[estado.caso]],
    marcas: () => [[0, 3, Z_CORRENTE], 84, palco.clientWidth < 500 ? 'De perto' : 'As marcas, de perto'],
  };
  const verLente = (w: number, hh: number) => {
    const qual = LENTES[estado.modo]; lente.style.display = qual ? '' : 'none'; if (!qual) return;
    const [centroL, campo, leg] = qual(), cel = w < 500, L = cel ? (estado.modo === 'marcas' ? 92 : estado.modo === 'ressalto' ? 84 : 104) : estado.modo === 'marcas' ? 240 : 210, x = cel && estado.modo === 'folga' ? 10 : cel && estado.modo === 'ressalto' ? 8 : w - L - (cel ? 8 : 18), y = cel && estado.modo === 'marcas' ? hh * 0.52 : cel ? (estado.modo === 'ressalto' ? 4 : 10) : 46, alvo = V(centroL);
    lente.style.left = `${x}px`; lente.style.top = `${y}px`; lente.style.width = lente.style.height = `${L}px`; if (legLente.textContent !== leg) legLente.textContent = leg;
    const quente = estado.modo === 'folga' && (estado.caso === 'quente' || estado.caso === 'semFolga'), linhaT = estado.modo === 'marcas'; traco.style.display = quente || linhaT ? '' : 'none'; const txt = linhaT ? '' : 'haste fria'; if (traco.textContent !== txt) traco.textContent = txt;
    traco.style.top = `${(0.5 + (centroL[1] - (linhaT ? 0 : LADOS.esc.no(88)[1])) / campo) * L - 1}px`; traco.style.transform = 'translateY(-100%)';
    camLente.position.copy(alvo).add(new THREE.Vector3(0, 0, campo / 2000 / Math.tan((4 * Math.PI) / 180))); camLente.lookAt(alvo); camLente.updateMatrixWorld(); const setas = [...fixas.filter((q) => q.visible)]; setas.forEach((q) => { q.visible = false; });
    renderer.setScissorTest(true); renderer.setScissor(x, hh - y - L, L, L); renderer.setViewport(x, hh - y - L, L, L); renderer.setClearColor(estado.modo === 'ressalto' ? 0xdfe5ec : 0xffffff, 1); renderer.clear(); renderer.setClearColor(0xffffff, 0); renderer.autoClear = false; renderer.render(cena, camLente); renderer.autoClear = true; renderer.setScissorTest(false); renderer.setViewport(0, 0, w, hh);
    setas.forEach((q) => { q.visible = true; });
  };

  /** A haste quente fica mais comprida: a malha da válvula de escape estica a partir da sede, ao longo da haste. */
  let esticada = 0; const esticar = (mm: number) => {
    const v = vivas.get('valvulas_esc'); if (!v || Math.abs(mm - esticada) < 0.005) return; const at = v.m.geometry.getAttribute('position') as THREE.BufferAttribute, l = LADOS.esc, k = (1 + mm / 88) / (1 + esticada / 88) - 1; esticada = mm;
    for (let i = 0; i < at.count; i++) { const s = (at.getX(i) * 1000 - l.P[0]) * l.u[0] + (at.getY(i) * 1000 - l.P[1]) * l.u[1]; if (s > 0) at.setXY(i, at.getX(i) + (l.u[0] * s * k) / 1000, at.getY(i) + (l.u[1] * s * k) / 1000); } at.needsUpdate = true;
  };

  // ---------- Setas: ar e gases (filas que andam), forças e sentido de giro ----------
  interface Fila { id: LadoId; onde: 'duto' | 'cilindro'; curva: THREE.CatmullRomCurve3; m: THREE.Mesh[]; L: number; f: number }
  const filas: Fila[] = [];
  const cone = (cor: number, tam: number) => { const c = new THREE.Mesh(new THREE.ConeGeometry(tam / 1000, (2.4 * tam) / 1000, 20), new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true })), b = new THREE.Mesh(new THREE.ConeGeometry((1.35 * tam) / 1000, (3.2 * tam) / 1000, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })); b.renderOrder = 13; c.renderOrder = 14; c.add(b); cena.add(c); return c; };
  for (const id of ['adm', 'esc'] as const) for (const onde of ['duto', 'cilindro'] as const) {
    const pts = CAMINHOS[id][onde].map(([x, y]: P2) => V([x, y, 15])); if (id === 'esc') pts.reverse();
    const curva = new THREE.CatmullRomCurve3(pts), L = curva.getLength(), n = Math.max(2, Math.round((L * 1000) / 18)); filas.push({ id, onde, curva, L, f: 0, m: Array.from({ length: n }, () => cone(id === 'adm' ? 0x2f8fd8 : 0xe8590c, 4.6)) });
  }
  const forca = (de: P3, ate: P3, raio: number, cor: number) => { const s = seta(V(de), V(ate), raio / 1000, cor); cena.add(s); return s; };
  const E = LADOS.esc, naHaste = (k: number, w = 0, z = 30): P3 => { const q = E.no(k, w); return [q[0], q[1], z]; };
  const fRessalto = forca([E.C0[0] - 14, E.C0[1] - 14, 30], [E.C0[0] - 14, E.C0[1] + 8, 30], 1.7, 0xd6281e), fParafuso = forca(naHaste(113, 13), naHaste(91, 13), 1.7, 0xd6281e), fMola = forca(naHaste(44, 17), naHaste(74, 17), 1.7, 0x1d9a5a);
  const fTensor = forca([-84, -92, Z_CORRENTE + 14], [-50, -92, Z_CORRENTE + 14], 1.9, 0x1d9a5a);
  const fDesce = forca([-60, 11, 30], [-60, -13, 30], 1.9, 0x7a4fd0), fSobe = forca([-60, -13, 30], [-60, 11, 30], 1.9, 0x7a4fd0);   // para onde o pistão vai
  /** Arco com ponta, no sentido do motor (horário para quem olha do lado direito). */
  const arco = (y: number, raio: number, z: number, cor: number) => {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true }), t = new THREE.Mesh(new THREE.TorusGeometry(raio / 1000, 0.0016, 10, 40, Math.PI * 0.75), mat), p = new THREE.Mesh(new THREE.ConeGeometry(0.0052, 0.013, 20), mat);
    t.rotation.z = Math.PI * 0.25; p.position.set((raio / 1000) * Math.cos(Math.PI * 0.25) + 0.003, (raio / 1000) * Math.sin(Math.PI * 0.25) - 0.003, 0); p.rotation.z = -Math.PI * 0.75; t.renderOrder = p.renderOrder = 12; g.add(t, p); g.position.copy(V([0, y, z])); cena.add(g); return g;
  };
  const giroCam = arco(0, 22, 30, 0xe8730c); giroCam.rotation.z = Math.PI;   // sentido do comando, por baixo do ressalto
  const arcos = [arco(0, 46, Z_CORRENTE + 6, 0xe8730c), arco(-D, 29, Z_CORRENTE + 6, 0xe8730c)], fixas: THREE.Object3D[] = [fRessalto, fParafuso, fMola, giroCam];
  // Contorno de cada ressalto, sempre por cima: o da admissão fica atrás do outro.
  const contornos = (['adm', 'esc'] as LadoId[]).map((id) => { const pts = LADOS[id].perfil(120).map(([x, y]) => V([x, y, 16])), m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.0008, 6, true), new THREE.MeshBasicMaterial({ color: id === 'adm' ? 0x1f63c4 : 0xc2480a, depthTest: false, transparent: true })); m.renderOrder = 9; cena.add(m); return m; });
  // Queima, só ilustração: brilho entre o pistão e o cabeçote, e a faísca que acende.
  const fogo = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.001, 0.001), new THREE.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, depthWrite: false })); fogo.renderOrder = 6; cena.add(fogo);
  const estrela = new THREE.Shape(); for (let i = 0; i < 20; i++) { const r0 = i % 2 ? 0.0035 : 0.0095, a = (i * Math.PI) / 10; estrela[i ? 'lineTo' : 'moveTo'](r0 * Math.cos(a), r0 * Math.sin(a)); }
  const faisca = new THREE.Mesh(new THREE.ShapeGeometry(estrela), new THREE.MeshBasicMaterial({ color: 0xffd21f, depthTest: false, transparent: true })); faisca.position.copy(V([0, Y_GAXETA + 3, 30])); faisca.renderOrder = 12; cena.add(faisca);
  // Os dois fins de curso do pistão.
  const cursos = [0, 49].map((d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.0008, 0.0008), new THREE.MeshBasicMaterial({ color: 0x7a4fd0, depthTest: false, transparent: true })); m.position.copy(V([-72, COROA - d, 30])); m.renderOrder = 9; cena.add(m); return m; });
  // Traço que marca o alto do cabeçote, onde os riscos da roda têm de cair.
  const linhaAlto = new THREE.Group(); for (const x of [-49, 49]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.021, 0.0011, 0.0011), new THREE.MeshBasicMaterial({ color: 0x2f6fd0, depthTest: false, transparent: true })); m.position.copy(V([x, 0, Z_CORRENTE + 5])); m.renderOrder = 11; linhaAlto.add(m); } cena.add(linhaAlto);

  // ---------- Estado e controles ----------
  const estado = { fase: 40, girar: true, rpm: RPM_LENTA, ex: 0, exAlvo: 0, modo: 'conjunto' as Modo, nomes: true, caso: 'fria' as CasoFolga, salto: 0, ate: null as number | null, faixa: null as [number, number] | null };
  const form = h('form', { class: 'controles' }); form.addEventListener('submit', (e) => e.preventDefault());
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void, onde: HTMLElement) => {
    const lab = h('label'), out = h('output'), i = document.createElement('input'); lab.append(h('span', {}, rot), out, i);
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo) }); i.value = String(v);
    const mostra = () => { out.textContent = fmt(Number(i.value)); }; i.addEventListener('input', () => { mostra(); aoMudar(Number(i.value)); }); onde.append(lab); mostra();
    return { por: (x: number) => { i.value = String(x); mostra(); }, lab };
  };
  const fase = slider('Momento do ciclo (o giro do virabrequim, em duas voltas)', 0, 720, 1, 40, (x) => `${num(x, 0)}° de giro: ${momento(x)}`, (x) => { estado.fase = x % 720; estado.ate = null; estado.girar = false; girar.por(false); }, comando);
  const marca = (rot: string, v: boolean, f: (x: boolean) => void, onde: HTMLElement) => { const lab = h('label', { class: 'marca' }), i = document.createElement('input'); i.type = 'checkbox'; i.checked = v; i.addEventListener('change', () => f(i.checked)); lab.append(i, h('span', {}, rot)); onde.append(lab); return { por: (x: boolean) => { i.checked = x; }, lab }; };
  const girar = marca(`Motor girando (${LENTA} vezes mais devagar que o real)`, true, (x) => { estado.girar = x; if (x) estado.ate = null; }, comando);
  const botoes = (itens: [string, () => void][]) => { const d = h('div', { class: 'passeio-nav' }); d.style.marginTop = '0'; const bs = itens.map(([t, f], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', () => { f(); marcar(i); }); d.append(b); return b; }), marcar = (i: number) => bs.forEach((b, k) => { b.setAttribute('aria-pressed', String(k === i)); b.style.outline = k === i ? '2px solid var(--destaque)' : ''; }); comando.append(d); return { d, marcar }; };
  const parar = (f: number) => { estado.fase = f; estado.ate = null; estado.girar = false; girar.por(false); fase.por(f); };
  const MOMENTOS: [string, number][] = [['Fechada', 470], ['Abrindo', 570], ['Toda aberta', 613], ['Fechando', 655]];
  const bMomento = botoes(MOMENTOS.map(([t, f]) => [t, () => parar(f)]));
  const CASOS: [string, CasoFolga][] = [['Motor frio, folga certa', 'fria'], ['Motor quente, folga certa', 'quente'], ['Motor quente, sem folga', 'semFolga'], ['Folga grande demais', 'demais']];
  const bFolga = botoes(CASOS.map(([t, c]) => [t, () => { estado.caso = c; }]));
  const salto = slider('Dentes que a corrente pulou', 0, 3, 1, 0, (x) => (x === 0 ? 'nenhum' : x === 1 ? '1 dente' : `${x} dentes`), (x) => pular(x), comando);
  const pular = (x: number) => { estado.salto = x; parar(360); bMarcas.marcar(0); };
  const bMarcas = botoes([['Pistão no alto, conferir as marcas', () => parar(360)], ['Girar o motor até o fim do escape', () => { parar(360); estado.ate = batida(estado.salto)?.f ?? 719; }]]);
  const frase = h('p', { class: 'frase' }); comando.append(frase);
  const selVer = (() => { const lab = h('label', { class: 'escolha' }), s = document.createElement('select'); s.innerHTML = ([['conjunto', 'O conjunto'], ['aberta', 'Desmontado (vista explodida)'], ['ressalto', 'Ressalto e válvula de escape, de perto'], ['tempos', 'Os quatro tempos, em corte'], ['folga', 'A folga, ampliada'], ['marcas', 'Marcas da roda e tensor']] as [Modo, string][]).map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => ver(s.value as Modo)); lab.append(h('span', {}, 'O que ver'), s); form.append(lab); return s; })();
  slider('Rotação do motor', 1000, RPM_MAX, 100, RPM_LENTA, (x) => `${num(x, 0)} voltas/min`, (x) => { estado.rpm = x; }, form);
  const explode = slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { if (x > 0 && estado.modo !== 'aberta') ver('aberta'); estado.exAlvo = x; explode.por(x); }, form);
  marca('Nomes das peças', true, (x) => { estado.nomes = x; }, form);
  lado.append(form);
  const leit = h('dl', { class: 'leituras f5' }); lado.append(leit);
  const liga = h('p', { class: 'nota' }); liga.innerHTML = 'Fichas: <a href="#CAT/p05.1">eixo de comando</a>, <a href="#CAT/p05.8">corrente</a>, <a href="#CAT/p05.9">tensor</a>. Cuidar: <a href="#MAN/motor/como">como conferir a folga</a>.'; lado.append(liga);

  // ---------- Vistas: [centro, de que lado, largura e altura que precisam caber] em mm, na parte do palco livre dos cartões ----------
  const VISTAS: Record<Modo, [P3, P3, number, number]> = {
    conjunto: [[4, -112, 14], [720, 190, 900], 190, 350], aberta: [[2, 2, 76], [640, 300, 760], 330, 330], ressalto: [[31, -16, 14], [40, 40, 900], 116, 146], tempos: [[0, -62, 14], [40, 60, 900], 184, 222], folga: [[27, -8, 14], [20, 30, 900], 108, 156], marcas: [[6, -106, 54], [30, 50, 900], 210, 316],
  };
  let camAlvo: { alvo: THREE.Vector3; pos: THREE.Vector3 } | null = null, minha = false, chave = '';
  const enquadrar = (ja: boolean) => {
    const w = palco.clientWidth, H = palco.clientHeight, livre = H - (giros.offsetHeight ? giros.offsetHeight + 12 : 0), [a, d, larg, alt] = VISTAS[estado.modo], tg = Math.tan((15 * Math.PI) / 180);
    const dist = Math.max((larg * H) / (2 * tg * w), (alt * H) / (2 * tg * livre)), dir = new THREE.Vector3(...d).normalize(), dirX = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), cima = dir.clone().cross(dirX), desce = ((H - livre) / 2) * ((2 * tg * dist) / H);
    const alvo = V(a).addScaledVector(cima, -desce / 1000); camAlvo = { alvo, pos: alvo.clone().addScaledVector(dir, dist / 1000) };
    if (ja) { ctl.target.copy(camAlvo.alvo); camera.position.copy(camAlvo.pos); camAlvo = null; }
  };
  const solta = () => { camAlvo = null; minha = true; };
  renderer.domElement.addEventListener('pointerdown', solta); renderer.domElement.addEventListener('wheel', solta, { passive: true });

  // ---------- Aparência ----------
  const PLANO = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.0135)], CORTADAS = /^(cabecote|torre|cilindro|pistao|aneis|pino_pistao|eixo_comando|rolamento|sedes|guias|retentores|assentos|pratos|travas|molas|eixo_balancim|arruelas)/;
  const VIDRO: Partial<Record<Modo, Record<string, number>>> = { conjunto: { cabecote: 0.16, tampa: 0.12, cilindro: 0.13, torre_esquerda: 0.3, torre_direita: 0.3, pistao: 0.55, roda_comando: 1 }, tempos: { ressalto_esc: 0.45, balancim_esc: 1 }, marcas: { cabecote: 0.13, cilindro: 0.12, torre_esquerda: 0, torre_direita: 0.12, tampa: 0, pistao: 0.75 } };
  const some = (p: ParteValv, nome: string): boolean => {
    const { modo } = estado; if (modo === 'conjunto') return false;
    if (modo === 'aberta') return p.grupo === 'motor' || (p.grupo === 'corrente' && !/comando/.test(nome) && nome !== 'marcas_roda') || nome === 'cilindro' || nome === 'tampa' || nome.startsWith('torre');
    if (modo === 'marcas') return nome === 'tampa' || nome === 'tampa_tensor' || nome === 'anelo_tensor' || nome === 'torre_esquerda' || nome === 'biela' || nome === 'virabrequim';
    if (p.grupo === 'corrente' || nome === 'tampa' || nome === 'virabrequim' || nome === 'espacador' || nome === 'anel_trava' || nome.includes('placa')) return true;
    if (modo === 'tempos') return nome === 'biela';
    return p.lado === 'adm' || p.grupo === 'motor' || nome.startsWith('torre') || nome === 'cilindro';
  };
  function aplicar() {
    const corte = ['ressalto', 'tempos', 'folga'].includes(estado.modo), semElo = corte || estado.modo === 'aberta';
    for (const { nome, m, mat } of vivas.values()) {
      const p = PARTES_VALV[nome], op = estado.modo === 'aberta' && nome === 'cabecote' ? 0.35 : VIDRO[estado.modo]?.[nome] ?? 1; m.visible = !some(p, nome) && op > 0;
      mat.opacity = op; mat.depthWrite = op === 1; m.renderOrder = op === 1 ? 0 : 5; cortar(mat, corte && (CORTADAS.test(nome) || (estado.modo === 'folga' && /^(balancim|porcas)/.test(nome))) ? PLANO : null); mat.needsUpdate = true;
    }
    elos.forEach((m) => { m.visible = !semElo; });
    fase.lab.hidden = estado.modo === 'folga'; girar.lab.hidden = estado.modo === 'folga' || estado.modo === 'aberta' || estado.modo === 'marcas'; for (const x of [fase.lab, girar.lab, salto.lab]) x.style.display = x.hidden ? 'none' : '';
    bMomento.d.style.display = estado.modo === 'ressalto' ? '' : 'none'; bFolga.d.style.display = estado.modo === 'folga' ? '' : 'none'; salto.lab.style.display = bMarcas.d.style.display = estado.modo === 'marcas' ? '' : 'none';
  }

  // ---------- Nomes ----------
  /** `em`: ponto na peça montada (mm); `d`: do ponto até o meio do nome, em pixels; `larga`: só em tela larga. */
  interface Nome { t: string; parte: string; em: P3; l: Modo; d: [number, number]; larga?: true; gira?: true; se?: (f: number) => boolean }
  const n3 = (id: LadoId, k: number, w = 0, z = 13.5): P3 => { const q = LADOS[id].no(k, w); return [q[0], q[1], z]; }, C = Z_CORRENTE;
  const nariz = (id: LadoId): P3 => { const q = LADOS[id].perfil(360).reduce((a, b) => (Math.hypot(...b) > Math.hypot(...a) ? b : a)); return [q[0] * 0.9, q[1] * 0.9, id === 'adm' ? 16 : 13]; };
  const NOMES: Nome[] = [
    { t: 'Eixo de comando', parte: 'ressalto_esc', em: [15, 3, 6], l: 'conjunto', d: [170, 26] }, { t: `Roda do comando, ${DENTES_COMANDO} dentes`, parte: 'roda_comando', em: [-22, 18, C + 2], l: 'conjunto', d: [-150, 20] }, { t: 'Corrente', parte: 'guia_movel', em: [-20, -64, C + 4], l: 'conjunto', d: [-130, 10] },
    { t: `Roda do virabrequim, ${DENTES_VIRABREQUIM} dentes`, parte: 'roda_virabrequim', em: [-4, -D + 6, C + 3], l: 'conjunto', d: [-170, -30] }, { t: 'Virabrequim', parte: 'virabrequim', em: [30, -D - 10, 10], l: 'conjunto', d: [120, 10] }, { t: 'Pistão', parte: 'pistao', em: [33, COROA - 20, 6], l: 'conjunto', d: [130, 24] }, { t: 'Válvula de escape', parte: 'valvulas_esc', em: n3('esc', 9, 0), l: 'conjunto', d: [130, 20], larga: true }, { t: 'Balancim', parte: 'balancim_esc', em: [30, 30, 6], l: 'conjunto', d: [130, -10] },
    { t: 'Balancim', parte: 'balancim_esc', em: [22, 30, 0], l: 'aberta', d: [70, 44] }, { t: 'Rolete', parte: 'rolete_esc', em: [E.C0[0], E.C0[1], 5], l: 'aberta', d: [-50, 44] }, { t: 'Parafusos de regulagem', parte: 'parafusos_esc', em: n3('esc', 108), l: 'aberta', d: [-20, -46] }, { t: 'Ressalto de admissão', parte: 'ressalto_adm', em: [0, 13, -8], l: 'aberta', d: [-60, -60] }, { t: 'Ressalto de escape', parte: 'ressalto_esc', em: [0, -13, 8], l: 'aberta', d: [40, 70] }, { t: 'Roda do comando', parte: 'roda_comando', em: [0, 30, C], l: 'aberta', d: [-20, -50] },
    { t: 'Prato e travas', parte: 'pratos_esc', em: n3('esc', 80, 8), l: 'aberta', d: [90, -20], larga: true }, { t: 'Mola', parte: 'molas_esc', em: n3('esc', 60, 9), l: 'aberta', d: [90, 0] }, { t: 'Válvulas de escape', parte: 'valvulas_esc', em: n3('esc', 10, 0), l: 'aberta', d: [60, 58] }, { t: 'Válvulas de admissão', parte: 'valvulas_adm', em: n3('adm', 10, 0), l: 'aberta', d: [-80, 34] },
    { t: 'Bico do ressalto', parte: 'ressalto_esc', em: nariz('esc'), gira: true, l: 'ressalto', d: [-120, 34] }, { t: 'Rolete', parte: 'rolete_esc', em: [E.C0[0] - 3, E.C0[1] + 3, 13], l: 'ressalto', d: [-120, -40] }, { t: 'Balancim', parte: 'balancim_esc', em: [28, 26, 13], l: 'ressalto', d: [-30, -70] }, { t: 'Parafuso de regulagem', parte: 'parafusos_esc', em: n3('esc', 104), l: 'ressalto', d: [-10, -60] }, { t: 'Mola', parte: 'molas_esc', em: n3('esc', 56, 9), l: 'ressalto', d: [120, 0] }, { t: 'Válvula de escape', parte: 'valvulas_esc', em: n3('esc', 1), l: 'ressalto', d: [130, 20] }, { t: 'Sede', parte: 'sedes_esc', em: n3('esc', 1, -12), l: 'ressalto', d: [-100, 10] },
    { t: 'Válvula de admissão', parte: 'valvulas_adm', em: n3('adm', 26), l: 'tempos', d: [-130, 34] }, { t: 'Válvula de escape', parte: 'valvulas_esc', em: n3('esc', 26), l: 'tempos', d: [130, 34] }, { t: 'Ressalto da admissão', parte: 'ressalto_adm', em: nariz('adm'), gira: true, l: 'tempos', d: [-190, -16] }, { t: 'Ressalto do escape', parte: 'ressalto_esc', em: nariz('esc'), gira: true, l: 'tempos', d: [190, -16] }, { t: 'mais alto', parte: 'cilindro', em: [-84, COROA, 30], l: 'tempos', d: [-44, 0] }, { t: 'mais baixo', parte: 'cilindro', em: [-84, COROA - 49, 30], l: 'tempos', d: [-46, 0] }, { t: 'Queima (ilustração)', parte: 'cilindro', em: [10, Y_GAXETA - 1, 14], l: 'tempos', d: [150, 16], se: (f) => f >= 352 && f < 515 }, { t: 'Pistão', parte: 'pistao', em: [24, COROA - 12, 13], l: 'tempos', d: [100, 14] },
    { t: 'Parafuso', parte: 'parafusos_esc', em: n3('esc', 104), l: 'folga', d: [56, -34] }, { t: 'Folga', parte: 'valvulas_esc', em: n3('esc', 90, 0), l: 'folga', d: [58, 10] }, { t: 'Haste da válvula', parte: 'valvulas_esc', em: n3('esc', 30, 0), l: 'folga', d: [-130, -6] }, { t: 'Ressalto, na parte redonda', parte: 'ressalto_esc', em: [-1, 11.6, 13], l: 'folga', d: [-120, 40], larga: true }, { t: 'Válvula', parte: 'valvulas_esc', em: n3('esc', 0, 4), l: 'folga', d: [120, 10] }, { t: 'Sede', parte: 'sedes_esc', em: n3('esc', 1, -12), l: 'folga', d: [-110, 10] },
    { t: 'Letra T', parte: 'marcas_roda', em: [0, -26.4, C + 3], l: 'marcas', d: [90, -20] }, { t: 'Alto do cabeçote', parte: 'cabecote', em: [-56, 0, C + 5], l: 'marcas', d: [-70, 20] }, { t: 'Tensor', parte: 'tensor', em: [-83, -92, C], l: 'marcas', d: [-10, 46] }, { t: 'Haste do tensor', parte: 'haste_tensor', em: [-55, -110, C], l: 'marcas', d: [-60, -60] }, { t: 'Guia que o tensor empurra', parte: 'guia_movel', em: [-30, -140, C], l: 'marcas', d: [-120, 40] }, { t: 'Roda do virabrequim', parte: 'roda_virabrequim', em: [8, -D, C + 3], l: 'marcas', d: [120, 6] }, { t: 'Guia fixa', parte: 'guia_fixa', em: [27, -140, C], l: 'marcas', d: [110, 10] }, { t: 'Pistão', parte: 'pistao', em: [6, COROA - 12, 34], l: 'marcas', d: [150, 78], larga: true },
  ];
  const spans = NOMES.map((n) => { const d = h('span', {}, n.t); d.style.display = 'none'; rotulos.append(d); return d; }), pa = new THREE.Vector3();
  const tracos = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); tracos.setAttribute('class', 'chamadas'); tracos.setAttribute('aria-hidden', 'true'); palco.insertBefore(tracos, rotulos);
  function nomear(w: number, hh: number, e: EstadoValv) {
    const parado = Math.abs(estado.ex - estado.exAlvo) < 0.03, k = w < 500 ? 0.62 : 1, postos: [number, number, number, number][] = []; let marcas = '';
    const fundo = giros.offsetHeight ? hh - giros.offsetHeight - 14 : hh - 6;
    const lado = (id: LadoId) => { const a = poseValv(`ressalto_${id}`, e).a, p = nariz(id); return Math.cos(a) * p[0] - Math.sin(a) * p[1]; }, troca = estado.modo === 'tempos' && lado('adm') > lado('esc') ? -1 : 1;   // cada linha sai para o lado em que o bico está
    NOMES.forEach((n, i) => {
      const el1 = spans[i], viva = vivas.get(n.parte); el1.style.display = 'none';
      if (!estado.nomes || !parado || n.l !== estado.modo || (n.larga && w < 500) || !viva?.m.visible || (n.t === 'Folga' && estado.caso === 'semFolga') || (n.se && !n.se(e.f))) return;
      const q = poseValv(n.parte, e), roda = PARTES_VALV[n.parte].anda === 'balancim' || PARTES_VALV[n.parte].anda === 'parafuso' || n.gira || n.parte === 'marcas_roda', c = roda ? Math.cos(q.a) : 1, s = roda ? Math.sin(q.a) : 0, x0 = n.em[0] - q.centro[0], y0 = n.em[1] - q.centro[1];
      pa.copy(V([c * x0 - s * y0 + q.centro[0] + q.o[0], s * x0 + c * y0 + q.centro[1] + q.o[1], n.em[2] + q.o[2]])).project(camera);
      const x = ((pa.x + 1) / 2) * w, y = ((1 - pa.y) / 2) * hh; if (pa.z > 1 || x < 0 || x > w || y < 0 || y > fundo) return;
      el1.style.display = ''; const lw = el1.offsetWidth, lh = 22, passo = n.d[1] < 0 ? -24 : 24; let lx = Math.max(6, Math.min(x + n.d[0] * k * (n.l === 'tempos' && n.gira ? troca : 1) - lw / 2, w - lw - 6)), ly = Math.max(6, Math.min(y + n.d[1] * k - lh / 2, fundo - lh));
      for (let v = 0; v < 6 && postos.some(([a, b, cc]) => lx < a + cc + 4 && a < lx + lw + 4 && Math.abs(ly - b) < lh + 2); v++) ly = Math.max(6, Math.min(ly + (ly < 32 && passo < 0 ? 24 : passo), fundo - lh));
      postos.push([lx, ly, lw, lh]); el1.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px)`;
      const px = Math.max(lx + 4, Math.min(x, lx + lw - 4)), py = Math.max(ly + 2, Math.min(y, ly + 18)); marcas += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3"/>`;
    });
    tracos.innerHTML = marcas;
  }

  // ---------- Cartões, gráfico e quadros da folga ----------
  const cA = h('div', { class: 'motor' }), cB = h('div', { class: 'cambio' }), grafico = h('div', { class: 'cambio' }), quadros = h('div', { class: 'motor' });
  for (const x of [grafico, quadros]) { x.style.gridColumn = '1 / -1'; x.style.background = 'var(--papel)'; } cA.style.background = cB.style.background = 'var(--papel)'; giros.append(grafico, quadros, cA, cB);
  const GW = 360, GH = 132, X0 = 26, gx = (g: number) => X0 + (g / 720) * (GW - X0 - 6), Y0 = 102, gy = (mm: number) => Y0 - (mm / 8) * 84;
  const linha = (id: LadoId) => { let s = '', solto = true; for (let f = 0; f <= 720; f += 4) { const v = LADOS[id].abertura(f % 720); if (v > 0 || !solto) s += `${solto ? 'M' : 'L'}${gx(f).toFixed(1)} ${gy(v).toFixed(1)}`; solto = v === 0; } return s; };
  grafico.innerHTML = `<svg viewBox="0 0 ${GW} ${GH}" style="display:block;width:100%;max-height:172px" role="img" aria-label="Quanto cada válvula abre ao longo das duas voltas do virabrequim">`
    + TEMPOS.map((t, i) => `<rect x="${gx(i * 180)}" y="0" width="${gx(180) - gx(0)}" height="${Y0}" fill="currentColor" opacity="${i % 2 ? 0.04 : 0.11}"/><text x="${gx(i * 180 + 90)}" y="10" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">${t}</text>`).join('')
    + [0, 2, 4, 6].map((v) => `<line x1="${X0 - 3}" x2="${GW - 6}" y1="${gy(v)}" y2="${gy(v)}" stroke="currentColor" stroke-width=".5" opacity=".35"/><text x="${X0 - 5}" y="${gy(v) + 3}" text-anchor="end" font-size="8.5" fill="currentColor">${v}</text>`).join('') + `<text x="1" y="${gy(6) - 9}" font-size="8.5" fill="currentColor">mm</text>`
    + `<path d="${linha('adm')}" fill="none" stroke="#2f7fd6" stroke-width="2.6"/><path d="${linha('esc')}" fill="none" stroke="#d9601e" stroke-width="2.6"/>`
    + [0, 180, 360, 540, 720].map((v) => `<text x="${gx(v)}" y="${Y0 + 11}" text-anchor="${v === 0 ? 'start' : v === 720 ? 'end' : 'middle'}" font-size="8.5" fill="currentColor">${v}°</text>`).join('') + `<text x="${gx(360)}" y="${GH - 6}" text-anchor="middle" font-size="8.5" fill="currentColor">graus de giro do virabrequim (720° são 2 voltas)</text>`
    + `<line class="agora" y1="13" y2="${Y0}" stroke="currentColor" stroke-width="1.6"/><circle class="ponto" r="3.6" fill="currentColor"/></svg><small>Quanto a válvula abre: ${azul('admissão')} e ${lar('escape')}. A linha em pé é agora.</small>`;
  /** Uma válvula de perfil: `alonga` empurra a haste para cima; `abre` tira o disco da sede; `vao` é o espaço até o parafuso. */
  const quadrinho = (t: string, sub: string, caso: CasoFolga, alonga: number, abre: number) => {
    const viva = estado.caso === caso, topoH = 30 - alonga + abre, quente = caso === 'quente' || caso === 'semFolga', cor = quente ? '#d9601e' : '#7f8792', paraf = caso === 'semFolga' ? 30 : caso === 'demais' ? 12 : 21;
    return `<div style="text-align:center;padding:2px;border-radius:6px;border:2px solid ${viva ? 'var(--destaque)' : 'transparent'}"><svg viewBox="0 0 70 92" style="display:block;width:100%;height:92px" aria-hidden="true"><path d="M27 0H43V${paraf - 4}Q35 ${paraf + 4} 27 ${paraf - 4}Z" fill="var(--tinta)"/><path d="M31 ${topoH}H39V${74 + abre}L54 ${80 + abre}V${84 + abre}H16V${80 + abre}L31 ${74 + abre}Z" fill="${cor}"/><path d="M0 70H13L21 78V81H0ZM70 70H57L49 78V81H70Z" fill="#c9a03a"/>`
      + (caso === 'semFolga' ? '<path d="M8 90L17 84M62 90L53 84" stroke="#c01f17" stroke-width="2.6"/><path d="M20 80l-6 1 4 5zM50 80l6 1-4 5z" fill="#c01f17"/>' : '') + `</svg><b style="display:block;font-size:.72rem;line-height:1.15">${t}</b><small style="font-size:.68rem;line-height:1.15">${sub}</small></div>`;
  };
  let quadroDe = '';
  const pintaQuadros = () => { if (quadroDe === estado.caso) return; quadroDe = estado.caso;
    quadros.innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px">${quadrinho('Frio, folga certa', 'fecha de todo', 'fria', 0, 0)}${quadrinho('Quente, folga certa', 'a haste cresce e ainda fecha', 'quente', 5, 0)}${quadrinho('Quente, sem folga', 'não fecha: o gás vaza', 'semFolga', 5, 5)}${quadrinho('Folga demais', 'bate e abre menos', 'demais', 0, 0)}</div>`; };
  const por = (x: HTMLElement, s: string) => { if (x.innerHTML !== s) x.innerHTML = s; };
  const TXT_FOLGA: Record<CasoFolga, string> = {
    fria: `Motor frio: entre o parafuso e a haste sobra um espaço de ${num(FOLGA.esc, 2)} mm. A válvula encosta na sede e fecha de todo.`, quente: 'Motor quente: o parafuso ficou no mesmo lugar, e a haste cresceu para cima. Ela comeu parte da folga, mas ainda sobra espaço, e a válvula continua fechando de todo.',
    semFolga: 'Regulada sem espaço nenhum: quando a haste cresce, ela não tem para onde subir, porque o parafuso está encostado. A válvula é empurrada para baixo e não chega à sede. Na queima, o gás quente escapa por ali e queima a válvula e a sede (o estrago não está desenhado).', demais: 'Espaço grande demais: o parafuso anda no vazio antes de tocar a haste. A válvula abre mais tarde e abre menos, e o motor respira pior. A cada volta o parafuso bate na haste, e isso faz barulho e gasta as peças. O espaço a mais se vê bem no quadro ampliado.',
  };
  function mostrar(e: EstadoValv) {
    const { modo } = estado, f = e.f, visto = (v: number) => (v < 0.05 ? 0 : v), a = visto(LADOS.adm.abertura(f)), x = visto(LADOS.esc.abertura(f)), t = tempoDoCiclo(f), aberta = (v: number) => (v > 0 ? `abertas ${num(v, 1)} mm` : 'fechadas');
    grafico.hidden = modo !== 'tempos'; quadros.hidden = modo !== 'folga'; cA.hidden = cB.hidden = ['aberta', 'folga', 'tempos'].includes(modo); for (const c of [grafico, quadros, cA, cB]) c.style.display = c.hidden ? 'none' : '';
    let fr = '';
    if (modo === 'conjunto') { por(cA, `<b>Virabrequim</b> <strong>${num(f / 360, 2)} de 2 voltas</strong><small>roda de ${DENTES_VIRABREQUIM} dentes</small>`); por(cB, `<b>Eixo de comando</b> <strong>${num(f / 720, 2)} de 1 volta</strong><small>roda de ${DENTES_COMANDO} dentes, o dobro</small>`); fr = 'Siga o trecho rosa da corrente: ela leva o giro da roda pequena, embaixo, para a roda grande, em cima.'; }
    if (modo === 'aberta') fr = 'A ordem de montagem está mantida: cada peça saiu na direção em que se desmonta.';
    if (modo === 'ressalto') {
      const sobe = LADOS.esc.ponta((f + 1) % 720) > LADOS.esc.ponta(f) + 1e-6, cheia = x > LEVANTAMENTO - 0.05, q = x <= 0 ? 'fechada' : cheia ? 'toda aberta' : sobe ? 'abrindo' : 'fechando';
      por(cA, `<b>Válvula de escape</b> <strong>${q}</strong><small>${x > 0 ? `${num(x, 1)} mm longe da sede` : 'encostada na sede'}</small>`); por(cB, `<b>Quem move agora</b> <strong style="color:${q === 'abrindo' || q === 'toda aberta' ? VERMELHO : VERDE}">${q === 'abrindo' ? 'o ressalto' : q === 'fechando' ? 'a mola' : q === 'fechada' ? 'a mola segura' : 'o ressalto segura'}</strong><small>${q === 'abrindo' ? 'empurra o balancim' : q === 'fechando' ? 'empurra a válvula de volta' : q === 'fechada' ? 'o bico está longe do rolete' : 'o bico está debaixo do rolete'}</small>`);
      fr = 'Só o lado do escape está desenhado. O da admissão funciona igual. A seta laranja mostra o sentido em que o ressalto gira.';
    }
    if (modo === 'tempos') fr = `${momento(f).replace(/^./, (q) => q.toUpperCase())}: ${({ Admissão: 'o pistão desce e puxa ar com gasolina pelas válvulas de admissão, abertas.', Compressão: a > 0 ? 'o pistão começa a subir; as válvulas de admissão estão acabando de fechar.' : 'o pistão sobe com todas as válvulas fechadas e aperta a mistura.', Queima: x > 0 ? 'o pistão está no fim da descida; as de escape já começaram a abrir.' : 'a faísca acende a mistura, que queima e empurra o pistão. O brilho é só ilustração.', Escape: 'o pistão sobe e empurra os gases queimados pelas válvulas de escape, abertas.' } as const)[t]}`;
    if (modo === 'folga') { pintaQuadros(); fr = `${TXT_FOLGA[estado.caso]} ${estado.caso === 'semFolga' ? '' : `Só a folga está ampliada, ${AMPLIA} vezes. `}${estado.caso === 'quente' || estado.caso === 'semFolga' ? 'O tanto que a haste cresce é ilustração. ' : ''}As outras peças estão na proporção do desenho.`; }
    if (modo === 'marcas') {
      const s = estado.salto, b = batidaDe(s), toca = !!b && Math.abs(estado.fase - b.f) < 1, conferindo = estado.fase === 360;
      por(cA, `<b>${conferindo ? 'Marcas da roda' : 'O motor girou'}</b> <strong style="color:${!conferindo ? 'inherit' : s ? VERMELHO : VERDE}">${!conferindo ? `mais ${num(estado.fase - 360, 0)}°` : s ? `fora por ${s} ${s === 1 ? 'dente' : 'dentes'}` : 'no lugar'}</strong><small>${!conferindo ? `agora: ${momento(f)}` : s ? 'pistão no alto, mas o T não está em cima' : 'pistão no alto, T em cima, riscos no traço azul'}</small>`);
      por(cB, `<b>Válvula e pistão</b> <strong style="color:${toca ? VERMELHO : 'inherit'}">${toca ? 'encostaram' : conferindo ? 'longe um do outro' : 'não se tocam'}</strong><small>neste desenho, com medidas supostas</small>`);
      fr = !conferindo ? (toca ? `Com ${s} dentes pulados, o pistão chegou ao alto com a válvula de escape ainda aberta, e os dois encostaram (em vermelho). O motor de verdade pode bater com mais ou com menos dentes: o manual só avisa que a válvula pode bater.` : 'O pistão sobe no escape, e as válvulas fecham antes de ele chegar.')
        : s === 0 ? 'Fim da compressão, pistão no alto: é nesta posição que se conferem as marcas.' : `O pistão está na mesma posição de antes, mas a roda do comando ficou ${s} ${s === 1 ? 'dente' : 'dentes'} para trás: as válvulas abrem e fecham atrasadas. ${b ? 'Toque em “Girar o motor” para ver o que acontece.' : 'O motor funciona mal.'}`;
    }
    if (frase.textContent !== fr) frase.textContent = fr;
    por(leit, ([['Rotação do motor', `${num(estado.rpm, 0)} voltas/min`], ['Rotação do comando', `${num(estado.rpm / 2, 0)} voltas/min`], ['Tempo do ciclo', momento(f)], ['Válvulas de admissão', aberta(a)], ['Válvulas de escape', aberta(x)], ['Pistão', descida(f) < 0.5 ? 'no ponto mais alto' : `${num(descida(f), 0)} mm abaixo do ponto mais alto`], ['Cada válvula abre', `${num(estado.rpm / 120, 0)} vezes por segundo`]] as const).map(([p, c]) => `<div><dt>${p}</dt><dd>${c}</dd></div>`).join(''));
  }

  // ---------- Laço ----------
  const detalhe = (): EstadoValv['detalhe'] => { if (estado.modo !== 'folga') return undefined; const g = FOLGA.esc * AMPLIA; return { esc: ({ fria: { sobe: g, abre: 0 }, quente: { sobe: g, abre: 0, cresce: CRESCE }, semFolga: { sobe: 0, abre: CRESCE, cresce: CRESCE }, demais: { sobe: g * 2, abre: 0 } } as Record<CasoFolga, { sobe: number; abre: number; cresce?: number }>)[estado.caso] }; };
  let t0 = performance.now(), ultimo = 0; const det = { sobe: 0, abre: 0, cresce: 0 }, cima = new THREE.Vector3(0, 1, 0), tgv = new THREE.Vector3(), centro = new THREE.Vector3(), mElo = new THREE.Matrix4(), MAIOR = new THREE.Vector3(1.05, 1.5, 1.35);
  let naTela = true; new IntersectionObserver((l) => { naTela = l[l.length - 1].intersectionRatio > 0.25; }, { threshold: [0, 0.25, 0.3] }).observe(palco);
  function quadro(agora: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    if (!naTela && agora - t0 < 1000) { requestAnimationFrame(quadro); return; }   // fora da tela, quase não desenha: poupa bateria
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.1)); t0 = agora; const w = palco.clientWidth, hh = palco.clientHeight, pr = renderer.getPixelRatio(), { modo } = estado;
    const novo = renderer.domElement.width !== Math.round(w * pr) || renderer.domElement.height !== Math.round(hh * pr);
    if (novo) { renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix(); }
    estado.ex += (estado.exAlvo - estado.ex) * Math.min(1, dt * 5); if (Math.abs(estado.ex - estado.exAlvo) < 0.002) estado.ex = estado.exAlvo;
    if (estado.girar && modo !== 'aberta' && modo !== 'folga') { estado.fase = (estado.fase + ((estado.rpm * 6) / LENTA) * dt) % 720; if (estado.faixa && (estado.fase < estado.faixa[0] || estado.fase > estado.faixa[1])) estado.fase = estado.faixa[0]; }
    else if (estado.ate !== null) { estado.fase = Math.min(estado.ate, estado.fase + 90 * dt); }
    const alvoD = { cresce: 0, ...(detalhe()?.esc ?? { sobe: 0, abre: 0 }) }; for (const k of ['sobe', 'abre', 'cresce'] as const) det[k] = modo === 'folga' ? det[k] + (alvoD[k] - det[k]) * Math.min(1, dt * 6) : 0;
    const e: EstadoValv = { f: estado.fase, ex: estado.ex, salto: estado.salto, detalhe: { esc: det } }, junto = estado.ex < 0.03 && estado.exAlvo === 0;
    for (const { nome, m } of vivas.values()) { const q = poseValv(nome, e); if (q.x) m.quaternion.setFromAxisAngle(EIXO_X, q.x); else m.quaternion.setFromAxisAngle(EIXO_Z, q.a); centro.copy(V(q.centro)); m.position.copy(centro).applyQuaternion(m.quaternion).multiplyScalar(-1).add(centro).add(V(q.o)); if (/^(pratos|travasb?)_esc/.test(nome)) m.position.addScaledVector(V([...LADOS.esc.u, 0]), det.cresce * 0.9); }
    esticar(det.cresce);
    const exE = PARTES_VALV.elo_par.ex; elos.forEach((m, par) => { if (!m.visible) return; for (let k = 0; k < ELOS / 2; k++) { const q = elo(2 * k + par, e.f); m.setMatrixAt(k, mElo.makeRotationZ(q.a).setPosition((q.em[0] + exE[0] * estado.ex) / 1000, (q.em[1] + exE[1] * estado.ex) / 1000, (Z_CORRENTE + exE[2] * estado.ex) / 1000)); if (2 * k + par < 3) m.setMatrixAt(k, mElo.scale(MAIOR)); } m.instanceMatrix.needsUpdate = true; });
    const fc = e.f - estado.salto * (720 / DENTES_COMANDO);
    for (const x of molas) { const ab = LADOS[x.id].abertura(fc) + (x.id === 'esc' ? det.abre - det.cresce * 0.9 : 0); if (Math.abs(ab - x.ab) > 0.004) { x.ab = ab; posMolas(x.id, ab).forEach((v, i) => { (x.at.array as Float32Array)[i] = v / 1000; }); x.at.needsUpdate = true; x.geo.computeVertexNormals(); } }
    // Calor e batida: a cor muda na própria peça.
    const b = batidaDe(estado.salto), toca = modo === 'marcas' && !!b && Math.abs(estado.fase - b.f) < 1, quente = modo === 'folga' && (estado.caso === 'quente' || estado.caso === 'semFolga');
    const brilho = (nome: string, cor: number, k: number) => { const v = vivas.get(nome); if (v) { v.mat.emissive.set(cor); v.mat.emissiveIntensity = k; } }; brilho('valvulas_esc', toca ? 0xff0000 : 0xff5a1a, toca ? 0.8 : quente ? 0.55 : 0); brilho('pistao', 0xff0000, toca ? 0.45 : 0);
    const l = LADOS.esc, x = l.abertura(e.f), sobe = l.ponta((e.f + 1) % 720) > l.ponta(e.f) + 1e-6, perto = modo === 'ressalto', cheia = x > LEVANTAMENTO - 0.05;
    fRessalto.visible = fParafuso.visible = perto && x > 0 && sobe && !cheia; fMola.visible = perto && !(x > 0 && (sobe || cheia)); const [rx, ry] = l.rolete(e.f); fRessalto.position.copy(V([rx - 14, ry - 14, 30])); fParafuso.position.copy(V([...l.no(113 - x, 13), 30] as P3));
    contornos.forEach((q) => { q.visible = modo === 'tempos'; q.rotation.z = -(fc / 2) * (Math.PI / 180); }); cursos.forEach((q) => { q.visible = modo === 'tempos'; });
    const arde = modo === 'tempos' && e.f >= 360 && e.f < 515, alto = Y_GAXETA - (COROA - descida(e.f)); fogo.visible = arde; faisca.visible = modo === 'tempos' && e.f >= 352 && e.f < 400; if (arde) { fogo.scale.y = alto; fogo.position.copy(V([0, Y_GAXETA - alto / 2, 12.5])); (fogo.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - (e.f - 360) / 200); }
    const desce = e.f % 360 < 180; fDesce.visible = modo === 'tempos' && desce; fSobe.visible = modo === 'tempos' && !desce; const xS = palco.clientWidth < 500 ? -46 : -72, yP = COROA - descida(e.f); fDesce.position.copy(V([xS, Math.max(yP, COROA - 49 + 25), 30])); fSobe.position.copy(V([xS, Math.min(yP, COROA - 25), 30]));   // a seta fica entre os dois limites
    arcos.forEach((q) => { q.visible = modo === 'conjunto'; }); giroCam.visible = modo === 'ressalto' || modo === 'tempos'; linhaAlto.visible = fTensor.visible = modo === 'marcas';
    for (const f of filas) {
      const ab = LADOS[f.id].abertura(e.f), vaza = modo === 'folga' && estado.caso === 'semFolga' && f.id === 'esc', liga = junto && ((modo === 'tempos' && ab > 0.15) || vaza), k = vaza ? 0.4 : ab / LEVANTAMENTO;
      if (liga && (estado.girar || vaza)) f.f = (f.f + (0.13 * k * dt) / f.L) % 1; const chao = COROA - descida(e.f) + 5;
      f.m.forEach((m, i) => { const t = (i / f.m.length + f.f) % 1; m.visible = liga; if (!liga) return; f.curva.getPointAt(t, m.position); if (f.onde === 'cilindro' && (vaza || m.position.y * 1000 < chao)) { m.visible = false; return; } m.quaternion.setFromUnitVectors(cima, f.curva.getTangentAt(t, tgv)); m.scale.setScalar((vaza ? 0.6 : 0.6 + 0.5 * k) * Math.min(1, 6 * Math.min(t, 1 - t) + 0.3)); });
    }
    if (agora - ultimo > 90 || novo) { ultimo = agora; mostrar(e); if (estado.girar || estado.ate !== null) fase.por(Math.round(estado.fase)); }
    if (modo === 'tempos') { const gX = gx(estado.fase).toFixed(1), ln = grafico.querySelector('.agora'), pt = grafico.querySelector('.ponto'); ln?.setAttribute('x1', gX); ln?.setAttribute('x2', gX); pt?.setAttribute('cx', gX); pt?.setAttribute('cy', gy(Math.max(LADOS.adm.abertura(e.f), x)).toFixed(1)); }
    const c = `${modo}|${w}|${hh}|${giros.offsetHeight}`; if (c !== chave) { const pulo = chave === '' || novo || chave.split('|')[0] === modo; chave = c; if (!minha || novo) enquadrar(pulo); }
    if (camAlvo) { ctl.target.lerp(camAlvo.alvo, Math.min(1, dt * 5)); camera.position.lerp(camAlvo.pos, Math.min(1, dt * 5)); if (camera.position.distanceTo(camAlvo.pos) < 5e-4) camAlvo = null; }
    ctl.update(); camera.updateMatrixWorld(); nomear(w, hh, e); renderer.render(cena, camera); verLente(w, hh); requestAnimationFrame(quadro);
  }
  const guardadas = new Map<number, ReturnType<typeof batida>>(), batidaDe = (s: number) => { if (!guardadas.has(s)) guardadas.set(s, batida(s)); return guardadas.get(s)!; };

  // ---------- Passeio ----------
  function ver(modo: Modo) {
    Object.assign(estado, { modo, exAlvo: modo === 'aberta' ? 1 : 0, salto: 0, ate: null, caso: 'fria', girar: !['aberta', 'folga', 'marcas'].includes(modo), faixa: modo === 'ressalto' ? [480, 719] : null }); minha = false; selVer.value = modo; explode.por(estado.exAlvo); salto.por(0); girar.por(estado.girar); bMomento.marcar(-1); bFolga.marcar(0); bMarcas.marcar(0);
    if (modo === 'aberta' || modo === 'folga' || modo === 'marcas') estado.fase = 360; if (modo === 'ressalto') estado.fase = 480; if (modo === 'tempos') estado.fase = 40; fase.por(Math.round(estado.fase)); aplicar();
  }
  const volta = passeio([
    { titulo: 'Do virabrequim às válvulas', texto: `O motor respira por válvulas, que são tampas que abrem e fecham. Quem move as válvulas é o próprio motor. O virabrequim, embaixo, gira a roda pequena. A corrente leva esse giro até a roda grande, em cima, presa ao eixo de comando. O comando empurra os balancins, e os balancins empurram as válvulas. A roda de cima tem ${DENTES_COMANDO} dentes e a de baixo tem ${DENTES_VIRABREQUIM}, a metade. Por isso o comando dá 1 volta enquanto o virabrequim dá 2. Siga o trecho ${pinta(COR.elo)('rosa')} da corrente. As partes de fora do motor estão transparentes.`, fazer: () => ver('conjunto') },
    { titulo: 'O que tem dentro', texto: `O mesmo conjunto, desmontado. O eixo de comando tem dois ressaltos. Cada ressalto é uma roda com um bico. Um é para a ${azul('admissão')}, por onde entra ar com gasolina, e o outro é para o ${lar('escape')}, por onde saem os gases. Cada ressalto move um balancim. Cada balancim tem um rolete numa ponta, que roda no ressalto, e dois parafusos de regulagem na outra, um para cada válvula. São quatro válvulas, duas de cada lado. Cada uma tem a sua mola, presa em cima por um prato e por duas travas pequenas (${pinta('#0a8f99')('turquesa')}). A corrente e as guias dela ficaram de fora, para caber: elas voltam no último passo.`, fazer: () => ver('aberta') },
    { titulo: 'O ressalto abre, a mola fecha', texto: `O lado do escape, cortado. O ressalto gira. Quando o bico dele chega ao rolete, ele levanta essa ponta do balancim. O balancim é uma gangorra: a outra ponta desce e empurra a válvula para baixo (setas ${verm('vermelhas')}). A válvula sai da sede, que é o anel onde ela encosta, e a mola se aperta. Quando o bico passa, o ressalto não puxa nada de volta: é a ${verde('mola')} que se estica e fecha a válvula. Use os botões para parar em cada momento.`, fazer: () => ver('ressalto') },
    { titulo: 'Quatro tempos, um par de válvulas por vez', texto: `O motor trabalha em quatro tempos, em duas voltas do virabrequim. A seta ${pinta('#7a4fd0')('roxa')} mostra para onde o pistão vai. As duas válvulas de ${azul('admissão')} abrem quando o pistão começa a descer, e o ar com gasolina entra. Em quase toda a compressão e em quase toda a queima, todas as válvulas ficam fechadas. As duas de ${lar('escape')} ficam abertas quando o pistão sobe e empurra os gases para fora. A troca não acontece exatamente quando o pistão chega ao ponto mais alto ou ao mais baixo. As de admissão só fecham quando o pistão já está subindo, e ficam abertas nos primeiros ${VALVULAS.adm[1] - 180}° da subida. As de escape começam a abrir ${-VALVULAS.esc[0] - 180}° antes de o pistão chegar embaixo. Os graus contam o giro do virabrequim e vêm do manual da versão a carburador da mesma moto. A altura da curva no gráfico, ${num(LEVANTAMENTO, 1)} mm, é suposta.`, fazer: () => ver('tempos') },
    { titulo: 'A folga: um espaço de propósito', texto: `Com a válvula fechada, sobra um espaço bem pequeno entre o parafuso do balancim e a haste da válvula. É a folga. Com o motor frio, o manual da versão a carburador pede de 0,04 a 0,06 mm na admissão e de 0,07 a 0,09 mm no escape. Ela existe porque o metal cresce quando esquenta. Se não houver espaço, a haste crescida encosta no parafuso e a válvula não fecha: o gás vaza, o motor perde força, e a válvula e a sede queimam (o estrago não está desenhado). Com folga demais, o parafuso anda no vazio antes de tocar a haste: a válvula abre tarde, abre menos, e as peças batem. Só a folga está desenhada maior, <b>${AMPLIA} vezes</b>. O quanto a haste cresce é ilustração. Toque nos botões abaixo para comparar.`, fazer: () => ver('folga') },
    { titulo: 'O tempo certo', texto: `As válvulas só abrem na hora certa se a corrente estiver no dente certo. Para conferir, o pistão fica no alto, no fim da compressão: a letra T da roda aponta para cima, e os dois riscos ficam na linha do alto do cabeçote (${azul('traço azul')}). O cabeçote é a peça que fecha o cilindro por cima e guarda as válvulas. O T só aponta para cima uma vez a cada duas voltas do virabrequim: na outra vez em que o pistão chega ao alto, ele aponta para baixo. O tensor empurra uma das guias (seta ${verde('verde')}) e mantém a corrente esticada. Dentro do tensor, uma fita de mola gira um parafuso, e a rosca empurra a haste para a frente quando a corrente fica frouxa. A corrente não consegue empurrá-la de volta, porque o atrito prende a rosca. Se a corrente pular dentes, as válvulas abrem fora de hora. O manual avisa que elas podem bater no pistão ou uma na outra e entortar (a válvula torta não está desenhada). Experimente pular dentes nos controles abaixo.`, fazer: () => ver('marcas') },
  ], () => ver('conjunto'));
  comando.before(volta.el);
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });

  const cotas = h('details', { class: 'fatos' });
  cotas.innerHTML = '<summary>De onde vem cada medida e cada número (e o que é suposto)</summary><table><tbody>' + COTAS_VALV.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
    + '</tbody></table><p class="nota">As cores são do desenho: azul para a admissão, laranja para o escape, verde para as molas, turquesa para as travas, rosa para o trecho da corrente que serve de referência. As peças reais são de metal.</p>';
  visual.append(cotas); ver('conjunto'); requestAnimationFrame(() => volta.comecar()); requestAnimationFrame(quadro);
}
