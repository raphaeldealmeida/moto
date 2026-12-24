// F5 · Arrefecimento no lugar, em 3D (P10.2): o circuito da E017 nas peças (camisa do cabeçote → termostato → radiador →
// T → bomba → camisa, com a derivação quando o termostato está fechado), a ventoinha que gira quando a ECU a liga, a
// válvula do termostato que abre com a temperatura, vista explodida reversível, isolamento, ficha de cada peça e os
// procedimentos do manual (radiador e termostato). A temperatura no tempo é a da simulação da E017 (mesmo modelo).
// O contexto (cilindro e carcaça) vem do trem de força; a roda dianteira e o garfo, do freio dianteiro.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as AR from '../modelos/arrefecimento';
import { entradaArrefecimento, valor } from '../parametros';
import { CIRCUITO_DERIVACAO, CIRCUITO_RADIADOR, FORMAS_GIRANDO_VENTOINHA, geometriaArref, refArref } from '../pecas/arrefecimento';
import { esc, geometriaFreioD, soma, type Geometria, type V3 } from '../pecas/freio-d';
import { geometriaTrem } from '../pecas/trem-forca';
import { peca } from '../pecas/grafo';
import { h, num } from './comum';
import { malha, mostrarFicha as ficharPeca, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'Com o motor frio o termostato está fechado. Por onde o líquido circula, e por que isso faz o motor aquecer mais rápido?',
  'A ventoinha fica atrás do radiador. Ela empurra ou puxa o ar pelo núcleo? Por que ela quase não faz falta com a moto andando?',
  'Por que não se abre a tampa do radiador com o motor quente, e para onde vai o líquido que dilata?',
];
const CONTEXTO_TREM = new Set(['motor.cilindro', 'motor.carcaca']);
const CONTEXTO_FREIO = new Set(['roda.d', 'garfo.tubos']);
const C = (k: number) => k - 273.15;

export function montarF5Arref(el: HTMLElement) {
  el.append(h('h2', {}, 'Arrefecimento no lugar, em 3D'));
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
