// F5 · Arrefecimento no lugar, em 3D (P10.2): o circuito da E017 nas peças (camisa do cabeçote → termostato → radiador →
// T → bomba → camisa, com a derivação quando o termostato está fechado), a ventoinha que gira quando a ECU a liga, a
// válvula do termostato que abre com a temperatura, vista explodida reversível, isolamento, ficha de cada peça e os
// procedimentos do manual (radiador e termostato). A temperatura no tempo é a da simulação da E017 (mesmo modelo).
// O contexto (cilindro e carcaça) vem do trem de força; a roda dianteira e o garfo, do freio dianteiro.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from './leitor-glb';
import { fato } from '../fatos';
import * as AR from '../modelos/arrefecimento';
import { entradaArrefecimento, valor } from '../parametros';
import { CIRCUITO_DERIVACAO, CIRCUITO_RADIADOR, FORMAS_GIRANDO_VENTOINHA, geometriaArref, refArref } from '../pecas/arrefecimento';
import { esc, geometriaFreioD, soma, type Geometria, type V3 } from '../pecas/freio-d';
import { geometriaTrem } from '../pecas/trem-forca';
import { peca } from '../pecas/grafo';
import { ABRE, AGUAS, AR_AMENO, AR_QUENTE, CENTRO_PAS, COTAS_ARREF, CURSO, curso, deslocar, DESLIGA, DIAS, ESPIRAIS, INDICE_MOLA, K0, LIGA, MOLA_VERT, NA_CAMARA, parteRadiador, PARTES, posMola, QUADROS, TRECHOS, ventoinha, PLENO, type Arquivo, type P3 } from '../pecas/arref-viva';
import { h, num } from './comum';
import { chamadas, cortar, materialDeCorte, passeio, seta, type Chamada } from './mecanismo';
import { malha, mostrarFicha as ficharPeca, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'Com o motor frio o termostato está fechado. Por onde o líquido circula, e por que isso faz o motor aquecer mais rápido?',
  'A ventoinha fica atrás do radiador. Ela empurra ou puxa o ar pelo núcleo? Por que ela quase não faz falta com a moto andando?',
  'Por que não se abre a tampa do radiador com o motor quente, e para onde vai o líquido que dilata?',
];
const CONTEXTO_TREM = new Set(['motor.cilindro', 'motor.carcaca']);
const CONTEXTO_FREIO = new Set(['roda.d', 'garfo.tubos']);
const C = (k: number) => k - 273.15;

export function montarF5Arref(el: HTMLElement, arg = '') {
  if (/^(dentro|passeio)/i.test(arg)) { montarDentro(el); return; }
  el.append(h('h2', {}, 'Arrefecimento no lugar, em 3D'));
  const convite = document.createElement('button');
  convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Arrefecimento por dentro: passeio em 6 passos';
  convite.addEventListener('click', () => { location.hash = '#F5-ARREF/dentro'; }); el.append(convite);
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/E017-arrefecimento.md</code>, seção do 3D):<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Geometria <strong>gerada a partir dos fatos</strong> (nível L1): formas simples, nada medido. '
    + 'O arranjo (radiador à frente do cabeçote, ventoinha atrás do núcleo, termostato no alto do cabeçote, bomba à direita no eixo do balanceador, tampa e reservatório à direita) vem do fluxograma do líquido do manual de serviço (p. 4-4) e das pranchas 3, 13 e 15. '
    + 'O tamanho e a posição do radiador e da ventoinha são suposições (os manuais não dão cota); o diâmetro das mangueiras sai das braçadeiras da prancha 15, e a pressão da tampa e o curso do termostato, do manual. '
    + 'A temperatura é a da simulação da <a href="#E017">E017 (arrefecimento em marcha lenta)</a>, parada em marcha lenta desde o motor frio. '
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
  const legenda = h('p', { class: 'legenda3d' });
  visual.append(legenda);

  // ---------- Cena ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  palco.prepend(renderer.domElement);
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 20);
  const ctl = new OrbitControls(camera, renderer.domElement);
  ctl.enableDamping = true;
  ctl.zoomToCursor = true;
  let focoAlvo: THREE.Vector3 | null = null;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x445066, 2.2));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(-1.5, 2.5, 1.2); cena.add(sol);
  const r = refArref();
  const chao = new THREE.GridHelper(2.4, 24, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.25; (chao.material as THREE.Material).transparent = true;
  chao.position.copy(v3([0.9, 0, 0])); cena.add(chao);

  interface Item { g: Geometria; grupo: THREE.Group; mats: THREE.MeshStandardMaterial[]; extra: THREE.Vector3 }
  const itens = new Map<string, Item>();
  const ctx = (g: Geometria): Geometria => ({ ...g, contexto: true, explosao: [0, 0, 0] });
  const geos: Geometria[] = [
    ...geometriaTrem().filter((g) => CONTEXTO_TREM.has(g.id)).map(ctx),
    ...geometriaFreioD().filter((g) => CONTEXTO_FREIO.has(g.id)).map(ctx),
    ...geometriaArref(),
  ];
  for (const g of geos) {
    const grupo = new THREE.Group();
    const mats: THREE.MeshStandardMaterial[] = [];
    for (const f of g.formas) {
      const mat = new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55, transparent: true, opacity: g.contexto ? 0.15 : 1, side: THREE.DoubleSide });
      mats.push(mat);
      const m = malha(f, mat);
      m.userData.peca = g.id;
      m.userData.pos0 = m.position.clone();
      m.userData.q0 = m.quaternion.clone();
      grupo.add(m);
    }
    cena.add(grupo);
    itens.set(g.id, { g, grupo, mats, extra: new THREE.Vector3() });
  }
  const pas = itens.get('arref.ventoinha')!.grupo.children.slice(0, FORMAS_GIRANDO_VENTOINHA) as THREE.Mesh[];
  const centroVentoinha = v3(r.ventoinha), eixoVentoinha = v3(r.n).normalize();
  const valvula = itens.get('arref.termostato')!.grupo.children.at(-1) as THREE.Mesh;
  const eixoCilindro = v3(r.e).normalize();

  // Pulsos do líquido: vermelhos no caminho quente (termostato → radiador, derivação), azuis no frio (radiador → T → bomba).
  interface Pulso { m: THREE.Mesh; curva: THREE.CatmullRomCurve3; fase: number; trecho: string; circuito: 'radiador' | 'derivacao' }
  const pulsos: Pulso[] = [];
  const quente = new Set(['arref.mangueira_termostato_radiador', 'arref.mangueira_derivacao']);
  const pulsar = (id: string, circuito: Pulso['circuito']) => {
    const curva = itens.get(id)!.grupo.children[0].userData.curva as THREE.CatmullRomCurve3;
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 12, 8), new THREE.MeshBasicMaterial({ color: quente.has(id) ? 0xff5a3c : 0x3c9bff }));
      cena.add(m); pulsos.push({ m, curva, fase: i / 6, trecho: id, circuito });
    }
  };
  for (const id of CIRCUITO_RADIADOR) pulsar(id, 'radiador');
  pulsar('arref.mangueira_derivacao', 'derivacao');

  const VISTAS: Record<string, () => [V3, V3]> = {
    lado: () => [[0.95, 0, 0.5], [0.05, r.lado * 1.6, 0.25]],
    frente: () => [r.radiador, [0.9, r.lado * 0.45, 0.35]],
    termostato: () => [r.termostato, [0.12, r.lado * 0.3, 0.3]],
    bomba: () => [r.bomba, [0.2, r.lado * 0.45, 0.05]],
    cima: () => [[0.95, 0, 0.5], [0.02, r.lado * 0.15, 1.5]],
  };
  const irPara = (k: string) => { const [a, d] = VISTAS[k](); focoAlvo = null; ctl.target.copy(v3(a)); camera.position.copy(v3(soma(a, d))); };
  irPara('lado');

  // ---------- Simulação da E017 ----------
  const estado = { tempo: 0, tocar: true, calor: 1, ventoinhaForcada: false, explosao: 0, isolar: 'tudo', nomes: true, selecionada: 'arref.radiador' };
  let sim = simular();
  function simular() {
    const e = entradaArrefecimento({ 'motor.potencia_combustivel_lenta': valor('motor.potencia_combustivel_lenta') * estado.calor });
    return { e, r: AR.simular(e, 3600, 1, 5) };
  }
  function agora() {
    const { e, r: s } = sim;
    const i = Math.min(s.serie.t.length - 1, Math.round(estado.tempo / 5));
    const T = s.serie.T[i];
    const ventE017 = s.serie.ventoinha[i] === 1;                // o que a simulação da E017 decidiu
    const vent = estado.ventoinhaForcada || ventE017;            // o que a animação mostra
    const ab = AR.abertura(e, T);
    const radiador = ab * (e.uaRadiador + (ventE017 ? e.uaVentoinha : 0)) * (T - e.tAr);
    const motor = e.uaMotor * (T - e.tAr);
    return { e, T, vent, ventE017, ab, radiador, motor, calor: s.calor, alerta: T >= e.tAlerta };
  }

  // ---------- Controles ----------
  const form = h('form', { class: 'controles' });
  const sliders: Record<string, HTMLInputElement> = {};
  const slider = (chave: string, rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void) => {
    const lab = h('label'); const out = h('output');
    lab.append(h('span', {}, rot), out);
    const i = document.createElement('input');
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo), value: String(v) });
    const mostrar = () => { out.textContent = fmt(Number(i.value)); };
    i.addEventListener('input', () => { mostrar(); aoMudar(Number(i.value)); });
    lab.append(i); form.append(lab); mostrar();
    sliders[chave] = i;
    return mostrar;
  };
  const mostrarTempo = slider('tempo', 'Tempo parado em marcha lenta, desde o motor frio', 0, 3600, 5, 0, (x) => `${num(x / 60, 1)} min`, (x) => { estado.tempo = x; estado.tocar = false; tocar.checked = false; atualizar(); });
  slider('calor', 'Calor de marcha lenta (× o da E017)', 0.5, 2, 0.05, 1, (x) => `${num(x, 2)} ×`, (x) => { estado.calor = x; sim = simular(); atualizar(); });
  slider('explosao', 'Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.explosao = x; });
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void) => {
    const lab = h('label', { class: 'marca' });
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = v;
    i.addEventListener('change', () => aoMudar(i.checked));
    lab.append(i, h('span', {}, rot)); form.append(lab);
    return i;
  };
  const tocar = marca('Passar o tempo (1 minuto por segundo)', true, (x) => { estado.tocar = x; if (x && estado.tempo >= 3600) estado.tempo = 0; });
  marca('Ligar a ventoinha à mão (teste: só a animação; a temperatura segue a E017)', false, (x) => { estado.ventoinhaForcada = x; atualizar(); });
  marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  const escolha = (rot: string, opcoes: [string, string][], aoMudar: (v: string) => void) => {
    const s = document.createElement('select');
    s.innerHTML = opcoes.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => aoMudar(s.value));
    const lab = h('label', { class: 'escolha' }); lab.append(h('span', {}, rot), s); form.append(lab);
  };
  escolha('De onde olhar', [['lado', 'Vista: lado direito'], ['frente', 'Vista: radiador pela frente'], ['termostato', 'Vista: termostato de perto'], ['bomba', 'Vista: bomba de perto'], ['cima', 'Vista: de cima']], irPara);
  escolha('O que ver', [['tudo', 'Mostrar tudo'], ['circuito', 'Isolar: o caminho do líquido'], ['radiador', 'Isolar: radiador, tampa, ventoinha e reservatório'], ['termostato', 'Isolar: termostato, sensor e derivação']], (v) => { estado.isolar = v; aplicarVisual(); });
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
    + `<figure><img loading="lazy" src="${base}pecas/arrefecimento-fluxo.jpg" alt="Fluxograma do líquido de arrefecimento, lado direito do motor"><figcaption>Manual de serviço (Kawasaki/Bajaj), cap. 4, p. 4-4 (girado): líquido quente (setas pretas) do cabeçote ao termostato e ao radiador; frio (setas brancas) do radiador à bomba. Daqui saiu o arranjo. <code>manuais/bajaj_pulsar_200_nsServiceManual.pdf</code></figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p15-radiador.jpg" alt="Catálogo de peças, prancha 15: radiador"><figcaption>Catálogo de peças NS200 (BS IV), prancha 15: radiador, ventoinha, tampa, mangueiras, tubo em T e reservatório.</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p03-cabecote.jpg" alt="Catálogo de peças, prancha 3: cabeçote"><figcaption>Prancha 3: termostato, tampa do termostato e sensor de temperatura no cabeçote.</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p13-balanceador-bomba-agua.jpg" alt="Catálogo de peças, prancha 13: balanceador e bomba d'água"><figcaption>Prancha 13: rotor e tampa da bomba d'água, no eixo do balanceador.</figcaption></figure>`
    + '</div>';
  visual.append(refs);

  const CIRCUITO = new Set(['arref.termostato', 'arref.tampa_termostato', ...CIRCUITO_RADIADOR, ...CIRCUITO_DERIVACAO, 'arref.radiador', 'arref.bomba']);
  const RADIADOR = new Set(['arref.radiador', 'arref.tampa', 'arref.ventoinha', 'arref.reservatorio', 'arref.mangueira_reservatorio']);
  const TERMOSTATO = new Set(['arref.termostato', 'arref.tampa_termostato', 'arref.sensor_temperatura', 'arref.mangueira_derivacao']);

  const W = (x: number) => `${num(x, 0)} W`;
  const grau = (k: number) => `${num(C(k), 1)} °C`;
  function valorDaPeca(id: string): string | null {
    const a = agora();
    switch (id) {
      case 'arref.termostato': return `${a.ab === 0 ? 'fechado' : a.ab === 1 ? 'aberto' : 'abrindo'}: ${num(a.ab * 100, 0)} % (válvula ${num(a.ab * r.cursoTermostato * 1000, 1)} mm no desenho)`;
      case 'arref.sensor_temperatura': return `lê ${grau(a.T)}`;
      case 'arref.ventoinha': return a.vent ? 'ligada' : `desligada (liga a ${grau(a.e.tLiga)})`;
      case 'arref.radiador': return `troca ${W(a.radiador)} com o ar`;
      case 'arref.mangueira_termostato_radiador': case 'arref.mangueira_radiador_t': return a.ab > 0 ? `líquido passando (${num(a.ab * 100, 0)} % aberto)` : 'parado: termostato fechado';
      case 'arref.mangueira_derivacao': return a.ab < 1 ? 'líquido circulando pelo motor' : 'pouco fluxo: o caminho pelo radiador está aberto';
      case 'arref.tampa': return `segura até ${num(valor('arrefecimento.tampa_pressao') / 1000, 0)} kPa`;
      case 'motor.cilindro': return `${W(a.calor)} de calor para o líquido; ${W(a.motor)} saem direto do motor para o ar`;
      default: return null;
    }
  }

  function atualizar() {
    const a = agora();
    const linhas: [string, string][] = [
      ['Tempo parado', `${num(estado.tempo / 60, 1)} min`],
      ['Temperatura do líquido', grau(a.T) + (a.alerta ? ' (alerta!)' : '')],
      ['Termostato', `${num(a.ab * 100, 0)} % aberto`],
      ['Ventoinha', a.ventE017 ? 'ligada (ECU)' : a.vent ? 'ligada à mão (a conta segue desligada)' : 'desligada'],
      ['Calor que entra no líquido', W(a.calor)],
      ['Sai pelo radiador', W(a.radiador)],
      ['Sai pelo motor, direto', W(a.motor)],
      ['Sem ventoinha, equilibra em', grau(sim.r.tEquilibrioSem)],
    ];
    leit.innerHTML = linhas.map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('');
    legenda.textContent = a.ab === 0
      ? 'Motor frio: o termostato está fechado e o líquido só dá a volta pelo motor (derivação → T → bomba → camisa). O radiador fica parado.'
      : a.vent
        ? 'A ventoinha está ligada: ela puxa ar pelo núcleo e multiplica a troca do radiador. A ECU a desliga a 92 °C.'
        : 'O termostato abriu: o líquido quente vai ao radiador e volta frio pela mangueira de baixo, pelo T e pela bomba.';
    if (a.vent && !a.ventE017) legenda.textContent = 'Ventoinha ligada à mão, só para ver: na E017 ela ainda está desligada, e as contas ao lado seguem a E017.';
    sliders.tempo.value = String(estado.tempo); mostrarTempo();
    mostrarFicha();
  }

  function aplicarVisual() {
    for (const [id, it] of itens) {
      let fantasma = it.g.contexto === true;
      if (estado.isolar === 'circuito') fantasma ||= !CIRCUITO.has(id);
      else if (estado.isolar === 'radiador') fantasma ||= !RADIADOR.has(id);
      else if (estado.isolar === 'termostato') fantasma ||= !TERMOSTATO.has(id);
      const sel = id === estado.selecionada;
      for (const m of it.mats) {
        m.opacity = fantasma ? (it.g.contexto ? 0.12 : 0.1) : 1;
        m.depthWrite = !fantasma;
        m.emissive.set(sel ? 0x553311 : 0x000000);
        m.needsUpdate = true;
      }
    }
  }

  function mostrarFicha() { ficharPeca(ficha, estado.selecionada, valorDaPeca(estado.selecionada), selecionar, new Set(itens.keys())); }
  function selecionar(id: string) { estado.selecionada = id; aplicarVisual(); mostrarFicha(); }

  // Rótulos em HTML; as peças pequenas só ganham nome de perto.
  const GRANDES = new Set(['arref.radiador', 'arref.ventoinha', 'arref.termostato', 'arref.bomba', 'arref.reservatorio', 'arref.mangueira_termostato_radiador', 'arref.mangueira_radiador_t']);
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
    const alvos = [...itens.values()].filter((it) => it.mats[0].opacity > 0.5 || it.g.contexto).map((it) => it.grupo);
    const hit = ray.intersectObjects(alvos, true).find((x) => !itens.get(x.object.userData.peca)?.g.contexto) ?? ray.intersectObjects(alvos, true)[0];
    if (hit) selecionar(hit.object.userData.peca);
  });
  renderer.domElement.addEventListener('dblclick', () => {
    const it = itens.get(estado.selecionada)!;
    focoAlvo = v3(it.g.rotulo).add(it.grupo.position);
  });

  // ---------- Laço ----------
  const corTemp = (T: number) => new THREE.Color(0x1d1f22).lerp(new THREE.Color(0xd6402e), Math.min(1, Math.max(0, (C(T) - 30) / 80)));
  const giro = new THREE.Quaternion();
  let angulo = 0, velVentoinha = 0, ultimoSegundo = -1;
  let t0 = performance.now();
  function quadro(ms: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.max(0, Math.min((ms - t0) / 1000, 0.1)); t0 = ms;
    const w = palco.clientWidth, hh = palco.clientHeight;
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(hh * renderer.getPixelRatio())) {
      renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix();
    }
    if (estado.tocar) {
      estado.tempo = Math.min(3600, estado.tempo + dt * 60);
      if (estado.tempo >= 3600) { estado.tocar = false; tocar.checked = false; }
      const seg = Math.floor(estado.tempo / 5);
      if (seg !== ultimoSegundo) { ultimoSegundo = seg; atualizar(); }
    }
    const a = agora();
    for (const [, it] of itens) {
      const alvoPos = v3(esc(it.g.explosao, estado.explosao)).add(it.extra);
      it.grupo.position.lerp(alvoPos, Math.min(1, dt * 8));
    }
    // Ventoinha: acelera e desacelera; as pás giram em volta do eixo do motor (a moldura fica parada).
    velVentoinha += ((a.vent ? 14 : 0) - velVentoinha) * Math.min(1, dt * 1.5);
    angulo += velVentoinha * dt;
    giro.setFromAxisAngle(eixoVentoinha, angulo);
    for (const m of pas) {
      m.position.copy((m.userData.pos0 as THREE.Vector3).clone().sub(centroVentoinha).applyQuaternion(giro).add(centroVentoinha));
      m.quaternion.copy(giro).multiply(m.userData.q0 as THREE.Quaternion);
    }
    // Válvula do termostato: sobe o curso do manual (6 mm) × a abertura do modelo, exagerada 3× para aparecer.
    valvula.position.copy((valvula.userData.pos0 as THREE.Vector3).clone().addScaledVector(eixoCilindro, a.ab * r.cursoTermostato * 3));
    // Cores das mangueiras pela temperatura (a de baixo volta mais fria; só o tom, sem conta).
    itens.get('arref.mangueira_termostato_radiador')!.mats[0].color.copy(corTemp(a.T));
    itens.get('arref.mangueira_derivacao')!.mats[0].color.copy(corTemp(a.T));
    itens.get('arref.mangueira_radiador_t')!.mats[0].color.copy(corTemp(a.T - 8 * a.ab));
    for (const p of pulsos) {
      const vazao = p.circuito === 'radiador' ? a.ab : 1 - 0.7 * a.ab;
      p.fase = (((p.fase + dt * 0.35 * vazao) % 1) + 1) % 1;
      p.m.position.copy(p.curva.getPointAt(p.fase)).add(itens.get(p.trecho)!.grupo.position);
      p.m.visible = vazao > 0.02 && itens.get(p.trecho)!.mats[0].opacity > 0.5;
    }
    if (focoAlvo) {
      const antes = ctl.target.clone();
      ctl.target.lerp(focoAlvo, Math.min(1, dt * 6));
      camera.position.add(ctl.target.clone().sub(antes));
      if (ctl.target.distanceTo(focoAlvo) < 1e-4) focoAlvo = null;
    }
    ctl.update();
    renderer.render(cena, camera);
    for (const [id, d] of rot) {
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

  atualizar();
  aplicarVisual();
  procedimentos(proc, new Set(itens.keys()), (passo, desfazer) => {
    const dir: V3 = passo.movimento.direcao === 'radial' ? r.n : passo.movimento.direcao === 'cima' ? [0, 0, 1] : [0, r.lado, 0];
    for (const id of passo.pecas) itens.get(id)!.extra.add(v3(esc(dir, passo.movimento.distancia * (desfazer ? -1 : 1))));
  }, selecionar);
  requestAnimationFrame(quadro);
}

// ====================================================================================================================
// Arrefecimento por dentro (P42), rota F5-ARREF/dentro: peças feitas a partir de fotos, a bomba que empurra o líquido, o
// termostato que escolhe o caminho com a abertura do modelo da E017, a ventoinha que liga e desliga, e o passeio de 6 passos.
const ROT_LENTA = fato('motor.rot_marcha_lenta').valor, GIRO_TELA = 1.3, LENTA = Math.round(ROT_LENTA / GIRO_TELA / 10) * 10;
const RPM = Math.round((ROT_LENTA * 60) / (2 * Math.PI) / 10) * 10, KPA = valor('arrefecimento.tampa_pressao') / 1000;
type Dia = 'ameno' | 'quente';

function montarDentro(el: HTMLElement) {
  el.append(h('h2', {}, 'Arrefecimento por dentro, em 3D'));
  const convite = document.createElement('button'); convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Começar o passeio em 6 passos'; el.append(convite);
  const av = h('div', { class: 'aviso' });
  av.innerHTML = '<strong>Antes de mexer, tente responder:</strong><ol><li>Com o motor frio, por onde o líquido anda?</li><li>Quem empurra o líquido?</li><li>Se o radiador já esfria, para que serve a ventoinha?</li></ol>'
    + '<p class="nota">Peças modeladas a partir de fotos, do manual e das pranchas; os canais de dentro do motor são supostos. A temperatura e a abertura do termostato são as da conta da <a href="#E017">E017</a>. <a href="#F5-ARREF">Voltar à página do sistema inteiro</a>. Arraste para girar, role para aproximar.</p>';
  el.append(av);
  const grade = h('div', { class: 'grade f5' }), visual = h('div', { class: 'visual' }), lado = h('div', { class: 'lado' });
  grade.append(visual, lado); el.append(grade);
  const palco = h('div', { class: 'palco3d' }), rotulos = h('div', { class: 'rotulos3d guia' }), giros = h('div', { class: 'giros' }), comando = h('div', { class: 'comando3d' });
  palco.append(rotulos, giros); visual.append(palco, comando);

  // ---------- Cena ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.localClippingEnabled = true; palco.prepend(renderer.domElement);
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.01, 20), ctl = new OrbitControls(camera, renderer.domElement);
  ctl.enableDamping = true; ctl.zoomToCursor = true;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x445066, 2.2));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(1.5, 2.5, 1.2); cena.add(sol);
  const luz = new THREE.DirectionalLight(0xffffff, 1.2); luz.position.set(-0.3, 0.4, 1); camera.add(luz); cena.add(camera);
  const m3 = (q: P3): V3 => [q[0] / 1000, q[1] / 1000, q[2] / 1000], c3 = (q: P3) => v3(m3(q)), p3 = (a: P3) => new THREE.Vector3(a[0] / 1000, a[1] / 1000, a[2] / 1000);
  // O motor, só como bloco transparente, para situar.
  const motor = new THREE.Group(); cena.add(motor);
  for (const g of [...geometriaTrem().filter((x) => CONTEXTO_TREM.has(x.id)), ...geometriaArref().filter((x) => x.contexto)]) for (const f of g.formas)
    motor.add(malha(f, new THREE.MeshStandardMaterial({ color: 0x8c96a5, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide })));

  interface Viva { nome: string; m: THREE.Mesh; mat: THREE.MeshStandardMaterial }
  const vivas = new Map<string, Viva>(), aguas: THREE.Mesh[] = [], grupos = new Map<Arquivo, THREE.Group>();
  for (const [a, q] of Object.entries(QUADROS) as [Arquivo, (typeof QUADROS)[Arquivo]][]) {
    const g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.makeBasis(v3(q.x), v3(q.y), v3(q.z)).setPosition(c3(q.o)); cena.add(g); grupos.set(a, g);
  }
  const guardar = (nome: string, geo: THREE.BufferGeometry) => {
    const p = PARTES[nome], alt = ['valvula', 'tampa_termostato', 'bico_derivacao', 'vedacao_termostato'].includes(nome) ? -1 : 1;
    const mat = materialDeCorte(p.cor, { metalness: p.borracha ? 0 : 0.2, roughness: p.borracha ? 0.85 : 0.5 }, alt); if (p.borracha) (mat.userData.secao as THREE.Color).set(0x15171b);
    const m = new THREE.Mesh(geo, mat); grupos.get(p.arquivo)!.add(m); vivas.set(nome, { nome, m, mat }); return m;
  };
  const matAgua = (cor: number) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.4, transparent: true, opacity: 0.9 });
  const agua = { motor: matAgua(0), radiador: matAgua(0), mistura: matAgua(0), parado: matAgua(0xaeb7c1), entrada: matAgua(0) };   // cinza: líquido parado
  for (const a of Object.keys(QUADROS) as Arquivo[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/arref-${a}.glb`, (gltf) => {
    gltf.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      if (PARTES[o.name]) guardar(o.name, o.geometry as THREE.BufferGeometry);
      else if (AGUAS.includes(o.name)) { const m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, o.name === 'agua_tanque_e' ? agua.entrada : agua.radiador); grupos.get(a)!.add(m); aguas.push(m); }
    });
    aplicarVisual();
  });
  const geoMola = new THREE.BufferGeometry(), bufMola = new Float32Array(MOLA_VERT * 3), attMola = new THREE.BufferAttribute(new Float32Array(MOLA_VERT * 3), 3); geoMola.setAttribute('position', attMola); geoMola.setIndex(INDICE_MOLA);
  const porMola = (T: number) => { posMola(T, bufMola); for (let i = 0; i < bufMola.length; i++) (attMola.array as Float32Array)[i] = bufMola[i] / 1000; attMola.needsUpdate = true; geoMola.computeVertexNormals(); };
  porMola(30); guardar('mola', geoMola).frustumCulled = false;

  // ---------- Líquido: um tubo colorido em cada trecho e pontas de seta que andam por ele ----------
  type Quem = 'motor' | 'radiador' | 'derivacao' | 'sobra' | 'ar';
  interface Fila { curva: THREE.CatmullRomCurve3; L: number; quem: Quem; cor: 'motor' | 'radiador' | 'mistura' | 'nucleo'; pontas: THREE.Group[]; tubo?: THREE.Mesh; onde: 'circuito' | 'camara' | 'rotor' | 'nucleo' | 'ar' | 'sobra'; f: number }
  const cores = { nucleo: new THREE.MeshBasicMaterial(), motor: new THREE.MeshBasicMaterial({ depthTest: false, transparent: true }), radiador: new THREE.MeshBasicMaterial({ depthTest: false, transparent: true }), mistura: new THREE.MeshBasicMaterial({ depthTest: false, transparent: true }) };
  const branco = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true });
  const brancoDentro = new THREE.MeshBasicMaterial({ color: 0xffffff }); const filas: Fila[] = [];
  const fila = (pts: P3[], quem: Quem, cor: Fila['cor'], onde: Fila['onde'], tam: number, passo: number, raio = 0) => {
    const curva = new THREE.CatmullRomCurve3(pts.map(c3)), L = curva.getLength() * 1000, n = Math.max(1, Math.round(L / passo));
    const pontas = Array.from({ length: n }, () => {
      const g = new THREE.Group(), a = new THREE.Mesh(new THREE.ConeGeometry((tam * 0.5) / 1000, tam * 1.15 / 1000, 18), cores[cor]), b = new THREE.Mesh(new THREE.ConeGeometry((tam * 0.72) / 1000, tam * 1.6 / 1000, 18), cor === 'nucleo' ? brancoDentro : branco);
      if (onde === 'nucleo') a.material = new THREE.MeshBasicMaterial();
      if (onde === 'camara') for (const [rr, mt, o] of [[0.17, cores.motor, 13], [0.33, branco, 12]] as const) { const c = new THREE.Mesh(new THREE.CylinderGeometry(tam * rr / 1000, tam * rr / 1000, tam * 1.7 / 1000, 12), mt); c.position.y = (-1.3 * tam) / 1000; c.renderOrder = o; g.add(c); }
      a.renderOrder = 13; b.renderOrder = 12; b.position.y = -0.04 * tam / 1000; if (cor === 'nucleo') b.visible = false; g.add(a, b); cena.add(g); return g;
    });
    let tubo: THREE.Mesh | undefined;
    if (raio) { tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, Math.round(L / 5), raio / 1000, 20), agua[cor as keyof typeof agua]); cena.add(tubo); }
    filas.push({ curva, L, quem, cor, pontas, tubo, onde, f: 0 }); return filas.at(-1)!;
  };
  for (const [k, t] of Object.entries(TRECHOS)) fila(t.pts, t.quem, t.cor, k === 'sobra' ? 'sobra' : 'circuito', k === 'sobra' ? 8 : 15, k === 'sobra' ? 40 : 58, t.raio);
  // Quem esquenta o líquido é o motor, não a bomba: a cor passa da de entrada à de saída ao longo da volta na camisa (de 20 % a 75 % do trecho; suposto).
  const noMotor = filas.find((f) => f.cor === 'motor' && f.quem === 'motor' && f.onde === 'circuito')!, aquece = (u: number) => Math.min(1, Math.max(0, (u - 0.2) / 0.55));
  const matMotor = agua.motor.clone(); matMotor.vertexColors = true; matMotor.color.set(0xffffff);
  { const g = noMotor.tubo!.geometry; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); }
  for (const g of noMotor.pontas) (g.children[0] as THREE.Mesh).material = cores.motor.clone();
  for (const e of ESPIRAIS) fila(e, 'motor', 'mistura', 'rotor', 5, 21);
  for (const c of NA_CAMARA) fila(c.pts, c.quem, 'motor', 'camara', 4.6, 21);
  const doRad = (v: P3): P3 => { const q = QUADROS.radiador; return [0, 1, 2].map((k) => q.o[k] + v[0] * q.x[k] + v[1] * q.y[k] + v[2] * q.z[k]) as P3; };
  for (const z of [82, 44, 0, -44, -82]) fila([128, 0, -128].map((y) => doRad([-15, y, z])), 'radiador', 'nucleo', 'nucleo', 14, 43);
  // Sentido do giro do rotor: seta curva por cima da borda da bomba.
  const giroSeta = new THREE.Group(); grupos.get('bomba')!.add(giroSeta);
  {
    const pt = (g: number) => new THREE.Vector3(0.041 * Math.cos((g * Math.PI) / 180), 0.041 * Math.sin((g * Math.PI) / 180), 0.012), mat = new THREE.MeshBasicMaterial({ color: 0xcf6a20, depthTest: false, transparent: true });
    const arco = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => pt(118 + 6 * i))), 30, 0.0019, 10), mat), bico = new THREE.Mesh(new THREE.ConeGeometry(0.0048, 0.011, 20), mat);
    bico.position.copy(pt(191)); bico.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pt(193).sub(pt(189)).normalize()); arco.renderOrder = bico.renderOrder = 14; giroSeta.add(arco, bico);
  }
  // Ar: setas compridas que entram pela frente do núcleo e saem atrás da ventoinha.
  const ar = [[46, 40], [-28, 52], [-96, 40], [46, -46], [-28, -56], [-96, -46]].map(([y, z]) => { const g = seta(c3(doRad([0, y, z])), c3(doRad([-62, y, z])), 0.0042, 0x2b8fb8); cena.add(g); return { g, y, z }; });

  // ---------- Estado e controles ----------
  type Ver = 'tudo' | 'termostato' | 'bomba' | 'radiador' | 'tampa';
  const estado = { T: 30, alvo: 30, ligada: false, ex: 0, liquido: true, nomes: true, ver: 'tudo' as Ver, dia: null as Dia | null, alterna: false, tAlt: 0, tempo: 0, tocar: true };
  const form = h('form', { class: 'controles' });
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void, onde: HTMLElement) => {
    const lab = h('label'), out = h('output'), i = document.createElement('input'); lab.append(h('span', {}, rot), out, i);
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo), value: String(v) });
    const mostrar = () => { out.textContent = fmt(Number(i.value)); }; i.addEventListener('input', () => { mostrar(); aoMudar(Number(i.value)); }); onde.append(lab); mostrar();
    return { por: (x: number) => { i.value = String(x); mostrar(); }, lab };
  };
  /** Motor quente, com o termostato já todo aberto e a ventoinha ainda desligada. */
  const QUENTE = PLENO + 1;
  const sT = slider('Temperatura do líquido que sai do motor', 30, 115, 0.5, 30, (x) => `${num(x, 0)} °C`, (x) => { pararDia(); estado.T = estado.alvo = x; }, comando);
  const sTempo = slider('Tempo parado em marcha lenta, desde o motor frio', 0, 60, 0.05, 0, (x) => `${num(x, 1)} min`, (x) => { estado.tempo = x * 60; estado.tocar = false; }, comando); sTempo.lab.hidden = true;
  const botoes = h('div', { class: 'passeio-nav' }); comando.append(botoes);
  const botao = (t: string, f: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', f); botoes.append(b); };
  botao('Esquentar o motor', () => { pararDia(); estado.T = 30; estado.alvo = QUENTE; });
  botao(`Dia muito quente, ${AR_QUENTE} °C`, () => ligarDia('quente')); botao(`Dia ameno, ${num(AR_AMENO, 0)} °C`, () => ligarDia('ameno'));
  botao('Tampa de pressão', () => { cenaDe({ ver: 'tampa', vista: 'tampa', T: 95 }); });
  const frase = h('p', { class: 'frase' }); comando.append(frase);
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void) => { const lab = h('label', { class: 'marca' }), i = document.createElement('input'); i.type = 'checkbox'; i.checked = v; i.addEventListener('change', () => aoMudar(i.checked)); lab.append(i, h('span', {}, rot)); form.append(lab); };
  const sEx = slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.ex = x; aplicarVisual(); }, form);
  marca('Ver o líquido (mangueiras transparentes)', true, (x) => { estado.liquido = x; aplicarVisual(); }); marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  const lab = h('label', { class: 'escolha' }), sel = document.createElement('select'); lab.append(h('span', {}, 'O que olhar'), sel); form.append(lab);
  sel.innerHTML = ([['tudo', 'O conjunto'], ['bomba', "Bomba d'água"], ['termostato', 'Termostato cortado ao meio'], ['radiador', 'Radiador e ventoinha'], ['tampa', 'Tampa de pressão e reservatório']] as const).map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  sel.addEventListener('change', () => { estado.alterna = false; estado.ver = sel.value as Ver; irPara(sel.value === 'radiador' && !estado.dia ? 'radiadorSo' : sel.value); aplicarVisual(); });
  lado.append(form); const leit = h('dl', { class: 'leituras f5' }); lado.append(leit);
  const liga = h('p', { class: 'nota' }); liga.innerHTML = 'Fichas: <a href="#CAT/arref.radiador">radiador</a>, <a href="#CAT/arref.termostato">termostato</a>, <a href="#CAT/arref.bomba">bomba d\'água</a>, <a href="#CAT/arref.ventoinha">ventoinha</a>.'; lado.append(liga);
  function pararDia() { estado.dia = null; estado.alterna = false; sTempo.lab.hidden = true; }
  /** Começa pouco antes da primeira vez que a ventoinha entra (ou do começo, no dia em que ela não entra). */
  function ligarDia(d: Dia) { if (!estado.dia) { estado.ver = 'radiador'; sel.value = 'radiador'; irPara('radiador'); } const v = DIAS[d].serie, i = v.ventoinha.indexOf(1); estado.dia = d; estado.tempo = i > 0 ? v.t[i] - 100 : 0; estado.tocar = true; sTempo.lab.hidden = false; estado.ex = 0; sEx.por(0); aplicarVisual(); }

  // ---------- Vistas ----------
  const VISTAS: Record<string, [V3, V3, number]> = {           // alvo, de onde, largura mínima que precisa caber (em alturas)
    tudo: [[0.925, -0.02, 0.5], [-0.66, -0.88, 0.42], 1.05], aberta: [[1.05, -0.06, 0.525], [0.39, -1.41, 0.46], 0.9],
    bomba: [[0.826, -0.13, 0.333], [0.09, -0.33, 0.04], 0.95], termostato: [[QUADROS.termostato.o[0] / 1000 + 0.006, QUADROS.termostato.o[1] / 1000, QUADROS.termostato.o[2] / 1000 - 0.013], [0.0, -0.33, 0.0], 0.95],
    tampaDia: [[1.0, -0.13, 0.505], [-0.66, -0.66, 0.32], 1.0], radiador: [[1.0, -0.02, 0.468], [-0.78, -0.44, 0.58], 1.0], radiadorSo: [[1.0, -0.02, 0.57], [-0.66, -0.37, 0.49], 1.0], tampa: [[0.99, -0.17, 0.6], [-0.6, -0.55, 0.28], 0.85],
  };
  let camAlvo: { alvo: THREE.Vector3; pos: THREE.Vector3 } | null = null;
  const irPara = (x: string, ja = false) => {
    const [a0, d, cabe] = VISTAS[x], k = Math.max(1, cabe / (palco.clientWidth / Math.max(1, palco.clientHeight)));
    const a: V3 = (x === 'radiador' || x === 'tampaDia') && k > 1.2 ? [a0[0], a0[1], a0[2] - 0.07] : a0;      // no celular o gráfico é mais alto: a cena sobe
    camAlvo = { alvo: v3(a), pos: v3([a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k]) }; if (ja) { ctl.target.copy(camAlvo.alvo); camera.position.copy(camAlvo.pos); camAlvo = null; }
  };
  renderer.domElement.addEventListener('pointerdown', () => { camAlvo = null; estado.alterna = false; }); renderer.domElement.addEventListener('wheel', () => { camAlvo = null; estado.alterna = false; }, { passive: true });

  // ---------- Aparência ----------
  const planoT = new THREE.Plane(v3([0, 1, 0]), -QUADROS.termostato.o[1] / 1000);                      // corte do termostato: some a metade da direita da moto
  const VIDRO = new Set(['mangueira_quente', 'mangueira_fria', 'mangueira_derivacao', 'tubo_t', 'bico_entrada', 'bico_saida', 'bico_derivacao', 'tampa_bomba', 'mangueira_ladrao', 'trecho_cabecote', 'tampa_termostato']);
  function aplicarVisual() {
    const corte = estado.ver === 'termostato' && estado.ex === 0;
    for (const { nome, m, mat } of vivas.values()) {
      const { arquivo } = PARTES[nome], reserva = /reservatorio|ladrao|respiro/.test(nome), T = arquivo === 'termostato';
      m.visible = estado.ver === 'termostato' ? T : estado.ver === 'bomba' ? arquivo === 'bomba' && !nome.startsWith('parafuso') || nome === 'tubo_t' : estado.ver === 'radiador' ? arquivo === 'radiador' && !reserva || /quente|fria/.test(nome) && !/_ladrao/.test(nome) : estado.ver === 'tampa' ? arquivo === 'radiador' && !['moldura', 'pas', 'motor_ventoinha'].includes(nome) : true;
      if (nome.startsWith('parafuso_tampa') && corte) m.visible = false;
      const vidro = estado.liquido && estado.ex === 0 && VIDRO.has(nome) && !(corte && arquivo === 'termostato') || (estado.ver === 'radiador' && estado.liquido && /^tanque_/.test(nome)) || (estado.ver === 'tampa' && nome === 'reservatorio') || (estado.ver === 'tudo' && estado.ex === 0 && estado.liquido && nome === 'reservatorio');
      mat.opacity = !vidro ? 1 : estado.ver === 'bomba' ? 0.15 : 0.3; mat.depthWrite = !vidro; m.renderOrder = vidro ? 5 : 0;
      cortar(mat, corte && arquivo === 'termostato' && nome !== 'mola' ? [planoT] : null); mat.needsUpdate = true;
    }
    motor.visible = estado.ver === 'tudo' && estado.ex < 0.5;
  }

  // ---------- Nomes ----------
  type Modo = Ver | 'aberta';
  interface Nome { t: string; parte: string; em: P3; l: Modo[]; larga?: true }
  const NOMES: Nome[] = [
    { t: 'Radiador', parte: 'aletas', em: [-9, 44, 88], l: ['tudo'] }, { t: 'Radiador', parte: 'aletas', em: [10, 40, 60], l: ['aberta'] }, { t: 'Ventoinha', parte: 'motor_ventoinha', em: [-69, -28, 0], l: ['aberta', 'radiador'] }, { t: 'Pás', parte: 'pas', em: [-32, 20, 30], l: ['aberta'], larga: true },
    { t: 'Motor', parte: 'tubo_t', em: [748, -45, 498], l: ['tudo'] }, { t: 'Termostato', parte: 'tampa_termostato', em: [0, -20, 8], l: ['tudo'] }, { t: 'Termostato', parte: 'corpo_termostato', em: [0, -15, -14], l: ['aberta'] }, { t: 'Tampa do termostato', parte: 'tampa_termostato', em: [0, -9, 40], l: ['aberta'], larga: true },
    { t: "Bomba d'água", parte: 'tampa_bomba', em: [-10, 30, 9], l: ['tudo'] }, { t: 'Tampa da bomba', parte: 'tampa_bomba', em: [12, 45, 9], l: ['aberta'] }, { t: 'Rotor da bomba', parte: 'pas_rotor', em: [0, 16, -1], l: ['aberta'] }, { t: 'Carcaça da bomba', parte: 'carcaca_bomba', em: [20, 45, 0], l: ['aberta'], larga: true },
    { t: 'Mangueira da derivação', parte: 'mangueira_derivacao', em: [992, -66, 400], l: ['tudo', 'aberta'] }, { t: 'Reservatório', parte: 'reservatorio', em: [-114, -205, 10], l: ['tudo', 'aberta', 'tampa'] }, { t: 'Tampa de pressão', parte: 'tampa_pressao', em: [-10, -165, 112], l: ['aberta', 'tampa'] }, { t: 'Tubo em T', parte: 'tubo_t', em: [925, -140, 322.7], l: ['tudo', 'aberta'], larga: true },
    { t: 'Rotor: gira com o motor', parte: 'pas_rotor', em: [-12, 13, -1], l: ['bomba'] }, { t: 'Líquido entra pelo centro', parte: 'porca', em: [0, 0, 6], l: ['bomba'] }, { t: 'Sai pela borda e sobe para o cilindro', parte: 'carcaca_bomba', em: [19, 52, -4], l: ['bomba'] },
    { t: 'Para o radiador', parte: 'tampa_termostato', em: [0, 0, 31], l: ['termostato'] }, { t: 'Válvula', parte: 'valvula', em: [-11, 0, -2.2], l: ['termostato'] }, { t: 'Cápsula de cera', parte: 'valvula', em: [-5, 0, -23], l: ['termostato'] }, { t: 'Pino', parte: 'corpo_termostato', em: [0, 0, 4], l: ['termostato'] }, { t: 'Arco', parte: 'corpo_termostato', em: [0, 0, 10.5], l: ['termostato'], larga: true }, { t: 'Anel', parte: 'corpo_termostato', em: [-15, 0, 0], l: ['termostato'], larga: true }, { t: 'Mola', parte: 'mola', em: [0, 0, 0], l: ['termostato'] },
    { t: 'Segundo prato', parte: 'valvula', em: [-9, 0, -36.9], l: ['termostato'] }, { t: 'Vem do motor', parte: 'trecho_cabecote', em: [-26, 0, -18], l: ['termostato'] }, { t: 'Derivação', parte: 'bico_derivacao', em: [44, 0, -45], l: ['termostato'] },
    { t: 'Chega quente do motor', parte: 'bico_entrada', em: [-46, 134, 66], l: ['radiador'] }, { t: 'Volta para a bomba', parte: 'mangueira_fria', em: [1036, -134.5, 427], l: ['radiador'] }, { t: 'Tubos e aletas', parte: 'aletas', em: [-9, 92, -48], l: ['radiador'] },
    { t: 'Mangueira fina', parte: 'mangueira_ladrao', em: [-59, -206, 10], l: ['tampa'] },
  ];
  const spans = NOMES.map((n) => { const d = h('span', {}, n.t); d.style.display = 'none'; rotulos.append(d); return d; }), desenha = chamadas(palco), pa = new THREE.Vector3();
  function nomear(w: number, hh: number) {
    const lista: Chamada[] = [], modo: Modo = exAgora > 0.6 ? 'aberta' : estado.ver;
    NOMES.forEach((n, i) => {
      const m = vivas.get(n.parte)?.m, d = spans[i]; if (!estado.nomes || !m?.visible || !n.l.includes(modo) || (n.larga && w < 500) || (exAgora > 0.03 && modo !== 'aberta')) { d.style.display = 'none'; return; }
      if (n.parte === 'pas' || n.parte === 'pas_rotor') { const t = deslocar(n.parte, estado.T, exAgora); m.parent!.localToWorld(pa.copy(p3([n.em[0] + t[0], n.em[1] + t[1], n.em[2] + t[2]]))); }
      else if (n.parte === 'mola') m.parent!.localToWorld(pa.copy(p3([11.5, 0, bufMola[3 * 32 * 10 + 2]])));
      else m.localToWorld(pa.copy(p3(n.em)));
      const q = pa.project(camera), x = ((q.x + 1) / 2) * w, y = ((1 - q.y) / 2) * hh; if (q.z > 1 || x < 0 || x > w || y < 0 || y > hh) { d.style.display = 'none'; return; }
      d.style.display = ''; lista.push({ el: d, x, y });
    });
    const sp = spans[NOMES.findIndex((n) => n.t === 'Segundo prato')], fe = parteRadiador(estado.T) === 1 ? 'Segundo prato: fechou a derivação' : 'Segundo prato: afastado'; if (sp.textContent !== fe) sp.textContent = fe;
    desenha(lista, w);
  }

  // ---------- Cartões, gráfico e leituras ----------
  const AZUL = new THREE.Color(0x1f6fe0), ROXO = new THREE.Color(0x9a4fb8), VERM = new THREE.Color(0xe03018);
  const corT = (T: number) => { const f = Math.min(1, Math.max(0, (T - 30) / 70)); return f < 0.5 ? AZUL.clone().lerp(ROXO, f * 2) : ROXO.clone().lerp(VERM, f * 2 - 1); };
  const gLiq = h('div', { class: 'motor' }), gVent = h('div', { class: 'cambio' }), graf = h('div', { class: 'cambio' });
  const arrumar = () => { const largo = palco.clientWidth > 620 && !graf.hidden; graf.style.gridColumn = largo ? '1' : '1 / -1'; graf.style.gridRow = largo ? '1 / span 2' : '1'; giros.style.gridTemplateColumns = largo ? '1.5fr 1fr' : ''; };
  graf.style.order = '-1'; giros.append(graf, gLiq, gVent);
  const GW = 340, GH = 104, X0 = 34, Y1 = 88, gx = (t: number) => X0 + (t / 3600) * (GW - X0 - 8), gy = (T: number) => Y1 - ((T - 30) / 75) * (Y1 - 6);
  const traco = (d: Dia) => DIAS[d].serie.T.map((T, i) => `${i ? 'L' : 'M'}${gx(DIAS[d].serie.t[i]).toFixed(1)} ${gy(T - K0).toFixed(1)}`).join('');
  const faixas = DIAS.quente.serie.ventoinha.map((v, i) => (v ? `<rect x="${gx(DIAS.quente.serie.t[i] - 2.5).toFixed(1)}" width="1.3" y="6" height="${Y1 - 6}" fill="#2b8fb8" opacity="0.45"/>` : '')).join('');
  const tx = (x: number, y: number, s: string, a = 'end') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="8.5" fill="currentColor">${s}</text>`, reta = (T: number, c: string) => `<line x1="${X0}" x2="${GW - 8}" y1="${gy(T)}" y2="${gy(T)}" stroke="${c}" stroke-dasharray="4 3" stroke-width="0.8"/>`;
  graf.innerHTML = `<b>Moto parada, motor ligado: temperatura do líquido (°C)</b><svg viewBox="0 0 ${GW} ${GH}" style="display:block;width:100%;max-height:150px" role="img" aria-label="No dia muito quente a ventoinha liga em 98 e desliga em 92 graus; no dia ameno a temperatura para em ${num(DIAS.ameno.serie.T.at(-1)! - K0, 0)} e ela não liga">`
    + faixas + reta(LIGA, '#c0392b') + reta(DESLIGA, '#1f6fe0') + `<path d="M${X0} 6V${Y1}H${GW - 8}" fill="none" stroke="currentColor" stroke-width="0.8"/>` + tx(X0 - 3, gy(LIGA) + 1, num(LIGA, 0)) + tx(X0 - 3, gy(DESLIGA) + 6, num(DESLIGA, 0)) + tx(X0 - 3, gy(60) + 3, '60') + tx(X0 - 3, gy(30) + 1, '30')
    + [0, 15, 30, 45, 60].map((m) => tx(gx(m * 60), GH - 5, m === 60 ? '60 min' : String(m), m === 60 ? 'end' : 'middle')).join('')
    + `<path d="${traco('ameno')}" fill="none" stroke="#2f8f4e" stroke-width="2"/><path d="${traco('quente')}" fill="none" stroke="#c2410c" stroke-width="2"/><circle r="4.2" fill="currentColor"/></svg>`
    + `<small><span style="color:#c2410c;font-weight:700">Laranja: dia de ${AR_QUENTE} °C.</span> <span style="color:#2f8f4e;font-weight:700">Verde: dia de ${num(AR_AMENO, 0)} °C.</span> <span style="color:#1c7595;font-weight:700">Faixas: ventoinha ligada.</span> A bolinha é o instante da cena.</small>`;
  const ponto = graf.querySelector('circle')!;
  function mostrar() {
    const T = estado.T, a = parteRadiador(T), c = `#${corT(T).getHexString()}`, term = a === 0 ? 'fechado' : a === 1 ? 'todo aberto' : 'abrindo';
    giros.hidden = estado.ex > 0.5; giros.style.display = giros.hidden ? 'none' : ''; graf.hidden = !estado.dia || estado.ex > 0; arrumar();
    const passo = estado.dia ? `; tempo ${num(ritmo(), 0)} vezes mais rápido` : '';
    gLiq.innerHTML = estado.ver === 'bomba' ? `<b>Bomba</b> <strong>gira com o motor</strong><small>${num(RPM, 0)} voltas por minuto na marcha lenta; na tela, câmera lenta, ${num(LENTA, 0)} vezes</small>`
      : `<b>Líquido que sai do motor</b> <strong style="color:${c}">${num(T, 0)} °C</strong><small>cor: <span style="color:#1f6fe0;font-weight:700">azul, frio</span>; <span style="color:#d03018;font-weight:700">vermelho, quente</span>; <span style="color:#6b7480;font-weight:700">cinza, parado</span>${estado.ver === 'radiador' ? '; o degradê no radiador é suposto e exagerado' : ''}${passo}</small>`;
    gVent.innerHTML = estado.ver === 'tampa' ? `<b>Tampa de pressão</b> <strong>${num(KPA, 0)} kPa</strong><small>só abre acima dessa pressão, cerca de ${num(KPA / 101.3, 1)} vez a pressão do ar, somada a ela</small>`
      : estado.ver === 'radiador' ? `<b>Ventoinha</b> <strong>${estado.ligada ? 'ligada' : 'desligada'}</strong><small>liga em ${num(LIGA, 0)} °C e desliga em ${num(DESLIGA, 0)} °C</small>`
      : estado.ver === 'bomba' ? `<b>Líquido</b> <strong style="color:${c}">${num(T, 0)} °C</strong><small>entra pelo centro do rotor e sai pela borda</small>`
        : `<b>Termostato</b> <strong>${term}</strong><small>${a === 0 ? 'o líquido volta pela derivação' : a === 1 ? 'o líquido vai ao radiador' : 'uma parte vai ao radiador, outra volta pela derivação'}; válvula andou ${num(curso(T), 1)} de ${num(CURSO, 0)} mm</small>`;
    frase.textContent = a === 0 ? 'Motor frio: o termostato fecha o caminho do radiador, e o líquido volta para a bomba pela derivação.' : a < 1 ? 'O termostato está abrindo: os dois caminhos funcionam ao mesmo tempo.' : estado.ligada ? 'Termostato aberto e ventoinha ligada: ela puxa o ar pelo núcleo do radiador.' : 'Termostato aberto: o líquido passa pelo radiador antes de voltar para a bomba.';
    leit.innerHTML = ([['Líquido', `${num(T, 1)} °C`], ['Termostato', `${term}, ${num(curso(T), 1)} mm`], ['Vai ao radiador (divisão suposta)', `${num(a * 100, 0)} %`], ['Volta pela derivação (divisão suposta)', `${num((1 - a) * 100, 0)} %`], ['Ventoinha', estado.ligada ? 'ligada' : 'desligada'], ['Tampa de pressão abre em', `${num(KPA, 0)} kPa`]] as const).map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('');
  }

  // ---------- Laço ----------
  let exAgora = 0, giro = 0, giroPas = 0, vPas = 0, faseAr = 0, Tmola = 30, t0 = performance.now(), ultimo = 0;
  /** Segundos simulados por segundo de tela: devagar enquanto a ventoinha trabalha, que é quando algo acontece. */
  const ritmo = () => (estado.ligada ? 6 : 60);
  const Y = new THREE.Vector3(0, 1, 0), tan = new THREE.Vector3(), RAIO = CENTRO_PAS[1] / 1000;
  function mover(dt: number) {
    exAgora += (estado.ex - exAgora) * Math.min(1, dt * 5); if (Math.abs(exAgora - estado.ex) < 0.002) exAgora = estado.ex;
    const T = estado.T, a = parteRadiador(T), junto = exAgora < 0.03, ver = estado.ver;
    if (Math.abs(T - Tmola) > 0.02) { Tmola = T; porMola(T); }
    giro += GIRO_TELA * dt; vPas += ((estado.ligada ? 5 : 0) - vPas) * Math.min(1, dt * 2.5); giroPas -= vPas * dt;
    for (const { nome, m } of vivas.values()) {
      const p = PARTES[nome]; m.position.copy(p3(deslocar(nome, T, exAgora)));
      if (p.anda === 'rotor') m.rotation.z = giro;
      if (p.anda === 'pas') { m.rotation.x = giroPas; m.position.y += RAIO * (1 - Math.cos(giroPas)); m.position.z -= RAIO * Math.sin(giroPas); }
    }
    // Cores: só existe uma temperatura na conta. A do radiador é só um tom: frio enquanto ele está parado, bem mais frio que a entrada (exagerado, para aparecer) quando o líquido passa.
    const cq = corT(T), cr = corT(a > 0 ? 30 + (T - 62) * a : 30), cm = cq.clone().lerp(cr, a);
    for (const [k, c] of [['motor', cq], ['radiador', cr], ['mistura', cm]] as const) { agua[k].color.copy(c); cores[k].color.copy(c); agua[k].opacity = ver === 'bomba' ? 0.35 : 0.9; }
    matMotor.opacity = agua.motor.opacity;
    { const g = noMotor.tubo!.geometry, uv = g.attributes.uv, k = g.attributes.color as THREE.BufferAttribute, t = new THREE.Color(); for (let i = 0; i < uv.count; i++) { t.copy(cm).lerp(cq, aquece(uv.getX(i))); k.setXYZ(i, t.r, t.g, t.b); } k.needsUpdate = true; }
    agua.entrada.color.copy(a > 0.02 ? cq : agua.parado.color); if (a <= 0.02) agua.radiador.color.copy(agua.parado.color);
    for (const m of aguas) m.visible = junto && ver !== 'bomba' && ver !== 'termostato';
    for (const f of filas) {
      const parte = f.quem === 'motor' ? 1 : f.quem === 'radiador' ? a : f.quem === 'derivacao' ? 1 - a : 1;
      const lugar = f.onde === 'circuito' ? (ver === 'tudo' || (ver === 'bomba' && f === filas.find((x) => x.curva && x.quem === 'motor' && x.cor === 'mistura')) || (ver === 'radiador' && f.quem === 'radiador')) : f.onde === 'rotor' ? ver === 'bomba' : f.onde === 'camara' ? ver === 'termostato' : f.onde === 'nucleo' ? ver === 'radiador' : ver === 'tampa';
      const v = junto && estado.liquido && lugar; if (f.tubo) f.tubo.visible = v || (junto && estado.liquido && ((ver === 'bomba' && f.onde === 'circuito' && f.quem === 'motor') || (ver === 'radiador' && f.quem === 'radiador')));
      if (f.tubo) f.tubo.material = f === noMotor ? matMotor : parte > 0.02 ? agua[f.cor as keyof typeof agua] : agua.parado;
      f.f = (f.f + (dt * (f.onde === 'rotor' ? 26 : f.onde === 'camara' ? 15 : 55) * Math.max(0.25, parte)) / f.L) % 1;
      f.pontas.forEach((g, i) => { g.visible = v && parte > 0.02 && !(ver === 'bomba' && f.onde === 'circuito' && f.cor === 'motor' && f.quem === 'motor'); if (!g.visible) return; const u = (f.f + i / f.pontas.length) % 1; g.position.copy(f.curva.getPointAt(u)); if (f === noMotor) ((g.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.copy(cm).lerp(cq, aquece(u)); if (f.onde === 'nucleo') ((g.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.copy(cq).lerp(cr, u); g.quaternion.setFromUnitVectors(Y, tan.copy(f.curva.getTangentAt(u))); g.scale.setScalar((ver === 'bomba' && f.onde === 'circuito' ? 0.6 : 1) * (0.55 + 0.45 * Math.sqrt(parte))); });
    }
    giroSeta.visible = junto && ver === 'bomba';
    faseAr = (faseAr + dt * 0.5) % 1;
    ar.forEach(({ g, y, z }, i) => { g.visible = junto && ver === 'radiador' && estado.ligada; const u = (faseAr + (i % 3) / 3) % 1; g.position.copy(c3(doRad([165 - 265 * u, y, z]))); });
  }
  function quadro(agora: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.1)); t0 = agora; const w = palco.clientWidth, hh = palco.clientHeight, pr = renderer.getPixelRatio();
    if (renderer.domElement.width !== Math.round(w * pr) || renderer.domElement.height !== Math.round(hh * pr)) { renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix(); }
    if (estado.dia) {
      const s = DIAS[estado.dia].serie; if (estado.tocar) { estado.tempo += dt * ritmo(); if (estado.tempo > 3600) ligarDia(estado.dia); }
      const x = Math.min(s.t.length - 1.001, estado.tempo / 5), i = Math.floor(x); estado.T = estado.alvo = s.T[i] + (s.T[i + 1] - s.T[i]) * (x - i) - K0; estado.ligada = s.ventoinha[Math.round(x)] === 1; sT.por(estado.T); sTempo.por(estado.tempo / 60);
      ponto.setAttribute('cx', gx(estado.tempo).toFixed(1)); ponto.setAttribute('cy', gy(estado.T).toFixed(1));
    } else {
      if (estado.T !== estado.alvo) { const d = estado.alvo - estado.T, p = dt * (estado.T > ABRE - 2 && estado.T < QUENTE ? 2 : 14); estado.T = Math.abs(d) < p ? estado.alvo : estado.T + Math.sign(d) * p; sT.por(estado.T); }
      estado.ligada = ventoinha(estado.T, estado.ligada);
    }
    if (estado.alterna) { estado.tAlt += dt; const quer: Ver = estado.tAlt % 18 < 11 ? 'radiador' : 'tampa'; if (quer !== estado.ver) { estado.ver = quer; sel.value = quer; irPara(quer === 'tampa' ? 'tampaDia' : 'radiador'); aplicarVisual(); } }
    mover(dt);
    if (camAlvo) { const k = Math.min(1, dt * 4); ctl.target.lerp(camAlvo.alvo, k); camera.position.lerp(camAlvo.pos, k); if (camera.position.distanceTo(camAlvo.pos) < 5e-4) camAlvo = null; }
    ctl.update(); renderer.render(cena, camera); nomear(w, hh);
    if (agora - ultimo > 100) { ultimo = agora; mostrar(); }
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio ----------
  function cenaDe(c: { ver: Ver; vista: string; T: number; ate?: number; ex?: number; dia?: Dia }) {
    pararDia(); estado.ligada = false; estado.T = c.T; estado.alvo = c.ate ?? c.T; sT.por(c.T); estado.ex = c.ex ?? 0; sEx.por(estado.ex); estado.ver = c.ver; sel.value = c.ver; irPara(c.vista); if (c.dia) { ligarDia(c.dia); estado.alterna = true; estado.tAlt = 0; } aplicarVisual();
  }
  const forte = (x: string) => `<strong>${x}</strong>`;
  const volta = passeio([
    { titulo: 'O conjunto e o caminho do líquido', texto: `O motor esquenta, e um líquido leva esse calor embora. Siga as setas. A ${forte("bomba d'água")} empurra o líquido para dentro do motor, desenhado aqui como blocos transparentes. Dentro do motor o líquido esquenta (de roxo a vermelho), sai no alto, passa pelo ${forte('termostato')} e vai ao ${forte('radiador')}, onde o ar o esfria. Depois desce e volta para a bomba. A mangueira cinza é a ${forte('derivação')}, um atalho direto do motor para a bomba: o líquido passa por ela enquanto o motor esquenta, e para quando o termostato abre todo, como agora. As mangueiras estão transparentes para mostrar o líquido.`, fazer: () => cenaDe({ ver: 'tudo', vista: 'tudo', T: QUENTE }) },
    { titulo: 'O que tem dentro', texto: 'As mesmas peças, afastadas umas das outras. A bomba é um rotor com seis pás dentro de uma carcaça, fechado por uma tampa. O termostato é uma válvula pequena, com uma mola e uma cápsula de cera. O radiador tem tubos finos entre duas caixas, com aletas de metal entre os tubos. A ventoinha fica atrás do radiador. O reservatório guarda o líquido que sobra: quente, o líquido ocupa mais espaço, e a parte que não cabe mais no radiador vai para lá.', fazer: () => cenaDe({ ver: 'tudo', vista: 'aberta', T: 30, ex: 1 }) },
    { titulo: 'A bomba empurra', texto: `A bomba vista pelo lado direito da moto, com a tampa transparente. O rotor é ligado ao motor: motor girando, bomba girando. O líquido chega pelo tubo e entra no centro do rotor. As pás o jogam para a borda, e ele sai pelo canal que sobe para o cilindro. No centro a pressão cai, e isso puxa mais líquido. O rotor real dá ${num(RPM, 0)} voltas por minuto na marcha lenta; a tela mostra ${num(LENTA, 0)} vezes mais devagar, no sentido da seta laranja.`, fazer: () => cenaDe({ ver: 'bomba', vista: 'bomba', T: 60 }) },
    { titulo: 'Motor frio: o termostato fecha o radiador', texto: 'O termostato cortado ao meio. Com o líquido frio, a mola segura a válvula dourada encostada no anel de cima, e o caminho do radiador fica fechado. O líquido que vem do motor só tem uma saída: a derivação, embaixo, que o leva de volta à bomba. Sem passar pelo radiador, o líquido esquenta depressa, e o motor chega logo à temperatura de trabalho.', fazer: () => cenaDe({ ver: 'termostato', vista: 'termostato', T: 40 }) },
    { titulo: 'Motor quente: a válvula abre', texto: `Com o líquido perto de ${num(ABRE, 0)} °C, a cera dentro da cápsula começa a derreter e aumenta de volume. A cera empurra o pino preso no arco de cima. Como o pino não sai do lugar, quem desce é a válvula, que vence a mola. Ela abre aos poucos: em ${num(PLENO, 0)} °C andou ${num(CURSO, 0)} mm e está toda aberta. O líquido passa em volta da válvula e sobe para o radiador. O segundo prato desce junto, encosta no fundo e fecha a derivação (função suposta: o manual mostra o prato, mas não diz para que serve). Quando o líquido esfria, a cera encolhe e a mola devolve a válvula.`, fazer: () => cenaDe({ ver: 'termostato', vista: 'termostato', T: ABRE - 2, ate: QUENTE }) },
    { titulo: 'O radiador esfria, e a ventoinha ajuda', texto: `O líquido atravessa os tubos do radiador e entrega calor às aletas; o ar que passa entre elas leva o calor. Com a moto andando, o vento costuma bastar. Com a moto parada num dia de ${AR_QUENTE} °C, o líquido continua esquentando: em ${num(LIGA, 0)} °C a ventoinha liga e puxa ar pelo radiador (setas azuis); em ${num(DESLIGA, 0)} °C ela desliga. No dia de ${num(AR_AMENO, 0)} °C, a temperatura para de subir perto de ${num(DIAS.ameno.serie.T.at(-1)! - K0, 0)} °C, com o termostato quase todo aberto, e a ventoinha nem liga. A cena mostra também a ${forte('tampa de pressão')}, por alguns segundos: quente, o líquido ocupa mais espaço, e a pressão sobe. Acima de ${num(KPA, 0)} kPa (cerca de ${num(KPA / 101.3, 1)} vez a pressão do ar, somada a ela), a tampa abre e deixa a sobra ir para o reservatório. Quando o motor esfria, o líquido encolhe e puxa essa sobra de volta para o radiador.`, fazer: () => cenaDe({ ver: 'radiador', vista: 'radiador', T: 90, dia: 'quente' }) },
  ], () => { cenaDe({ ver: 'tudo', vista: 'tudo', T: QUENTE }); });
  comando.before(volta.el);
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  const base = import.meta.env.BASE_URL, cotas = h('details', { class: 'fatos' }), refs = h('details', { class: 'fatos referencias' });
  cotas.innerHTML = '<summary>De onde vem cada medida do arrefecimento (e o que é suposto)</summary><table><tbody>' + COTAS_ARREF.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
    + '</tbody></table><p class="nota">As cores das peças são do desenho. A cor do líquido muda aos poucos dentro do motor, que esquenta o líquido, e dentro do radiador, que o esfria; esse degradê é suposto e exagerado, porque a conta tem uma temperatura só. Cinza é líquido parado. O sensor de temperatura e os fios não aparecem.</p>';
  const fig = (arq: string, leg: string) => `<figure><img loading="lazy" src="${base}catalogo/fotos/${arq}" alt="${leg}"><figcaption>${leg}</figcaption></figure>`;
  refs.innerHTML = '<summary>Fotos e pranchas de referência</summary><div class="figs">' + fig('JL601200-fasmotos-1.webp', 'Radiador JL601200, foto de anúncio (Fasmotos)') + fig('99rpm-radiator-fan.jpg', 'Ventoinha (99rpm)') + fig('ug2-14.jpg', 'Catálogo UG2, prancha 14: radiador') + fig('ug2-12.jpg', "Catálogo UG2, prancha 12: bomba d'água") + '</div>';
  visual.append(cotas, refs);
  aplicarVisual(); irPara('tudo', true); requestAnimationFrame(() => volta.comecar()); requestAnimationFrame(quadro);
}
