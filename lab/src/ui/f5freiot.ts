// F5 · Freio traseiro no lugar, em 3D (P10.1): a cadeia da E016 nas peças (pé → pedal → haste → mestre → ABS → pinça →
// pastilhas → disco → roda), vista explodida reversível, isolamento, corte pela pinça, ficha de cada peça e o procedimento
// de troca das pastilhas do manual. O contexto (roda, eixo, balança) vem do trem de força; a unidade ABS, do freio dianteiro.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { cadeiaFreio, pedalParaTravar } from '../modelos/freio';
import { entradaPedal } from '../parametros';
import { geometriaFreioD, esc, soma, type Geometria, type V3 } from '../pecas/freio-d';
import { geometriaFreioT, refFreioT, CAMINHO_FLUIDO_T } from '../pecas/freio-t';
import { geometriaTrem } from '../pecas/trem-forca';
import { peca } from '../pecas/grafo';
import { G, h, num } from './comum';
import { malha, mostrarFicha as ficharPeca, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'A pinça traseira tem um pistão só. Como ela aperta as duas faces do disco?',
  'O pedal multiplica a força do pé. Onde fica o braço curto, e para que lado ele empurra a haste?',
  'O fluido do pedal passa pela mesma unidade ABS do freio dianteiro. Os dois circuitos se misturam lá dentro?',
];
const CONTEXTO = new Set(['roda.t', 'roda.t.eixo', 'quadro.balanca']);

export function montarF5FreioT(el: HTMLElement) {
  el.append(h('h2', {}, 'Freio traseiro no lugar, em 3D'));
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/E016-freio-traseiro.md</code>):<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Geometria <strong>gerada a partir dos fatos</strong> (nível L1): formas simples, nada medido. '
    + 'O disco à direita vem da foto do manual BR; a posição da pinça (no alto do disco, sobre a balança), do eixo do pedal, do mestre e do reservatório vem da figura de roteamento das mangueiras do ABS (Anexo C), com o disco de 230 mm como escala. '
    + 'A razão do pedal, o cilindro mestre e o pistão da pinça são suposições (pendência P08), as mesmas da <a href="#E016">E016 (freio traseiro)</a>. '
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
  const r = refFreioT();
  const chao = new THREE.GridHelper(2.4, 24, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.25; (chao.material as THREE.Material).transparent = true;
  chao.position.copy(v3([0.4, 0, 0])); cena.add(chao);

  // Corte perpendicular ao disco, pelo meio da pinça: pistão, pastilha, disco, pastilha, dedo do corpo.
  const corte = new THREE.Plane().setFromNormalAndCoplanarPoint(v3(r.t).normalize(), v3(r.centroPinca));
  const CORTADAS = new Set(['freio.t.pinca', 'freio.t.pistao', 'freio.t.pastilha_pistao', 'freio.t.pastilha_fixa', 'freio.t.disco', 'freio.t.pino']);

  interface Item { g: Geometria; grupo: THREE.Group; mats: THREE.MeshStandardMaterial[]; extra: THREE.Vector3 }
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
    itens.set(g.id, { g, grupo, mats, extra: new THREE.Vector3() });
  }

  // Pulsos do fluido nas duas mangueiras (mestre → ABS → pinça).
  const pulsos: { m: THREE.Mesh; curva: THREE.CatmullRomCurve3; fase: number; trecho: string }[] = [];
  for (const id of CAMINHO_FLUIDO_T) {
    const curva = itens.get(id)!.grupo.children[0].userData.curva as THREE.CatmullRomCurve3;
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff5a3c }));
      cena.add(m); pulsos.push({ m, curva, fase: i / 8, trecho: id });
    }
  }

  const VISTAS: Record<string, () => [V3, V3]> = {
    lado: () => [[0.3, r.lado * 0.1, 0.4], [0.05, r.lado * 2.0, 0.35]],
    pinca: () => [r.centroPinca, soma(esc(r.t, 0.3), [0, r.lado * 0.25, 0.08])],
    pedal: () => [soma(r.pivoPedal, [-0.03, 0, 0.06]), [0.15, r.lado * 0.45, 0.12]],
    cima: () => [[0.35, 0, 0.4], [0.02, r.lado * 0.15, 1.6]],
  };
  const irPara = (k: string) => { const [a, d] = VISTAS[k](); focoAlvo = null; ctl.target.copy(v3(a)); camera.position.copy(v3(soma(a, d))); };
  irPara('lado');

  // ---------- Controles ----------
  const estado = { pe: 100, abs: true, explosao: 0, corte: false, isolar: 'tudo', nomes: true, selecionada: 'freio.t.pinca' };
  const form = h('form', { class: 'controles' });
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void) => {
    const lab = h('label'); const out = h('output');
    lab.append(h('span', {}, rot), out);
    const i = document.createElement('input');
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo), value: String(v) });
    const mostrar = () => { out.textContent = fmt(Number(i.value)); };
    i.addEventListener('input', () => { mostrar(); aoMudar(Number(i.value)); });
    lab.append(i); form.append(lab); mostrar();
  };
  slider('Força do pé no pedal (modelo da E016)', 0, 400, 5, estado.pe, (x) => `${num(x, 0)} N`, (x) => { estado.pe = x; atualizar(); });
  slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.explosao = x; });
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void) => {
    const lab = h('label', { class: 'marca' });
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = v;
    i.addEventListener('change', () => aoMudar(i.checked));
    lab.append(i, h('span', {}, rot)); form.append(lab);
  };
  marca('ABS ligado (alivia a pressão quando a roda vai travar)', true, (x) => { estado.abs = x; atualizar(); });
  marca('Corte pelo meio da pinça (pistão, pastilha, disco, pastilha); o resto fica transparente', false, (x) => { estado.corte = x; aplicarVisual(); });
  marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  const escolha = (rot: string, opcoes: [string, string][], aoMudar: (v: string) => void) => {
    const s = document.createElement('select');
    s.innerHTML = opcoes.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => aoMudar(s.value));
    const lab = h('label', { class: 'escolha' }); lab.append(h('span', {}, rot), s); form.append(lab);
  };
  escolha('De onde olhar', [['lado', 'Vista: lado direito'], ['pinca', 'Vista: pinça de perto (bom para o corte)'], ['pedal', 'Vista: pedal e cilindro mestre'], ['cima', 'Vista: de cima']], irPara);
  escolha('O que ver', [['tudo', 'Mostrar tudo'], ['hidraulico', 'Isolar: só o caminho do fluido'], ['pedal', 'Isolar: pedal, mestre e reservatório'], ['abs', 'Isolar: só o ABS (sensor, roda fônica, unidade)']], (v) => { estado.isolar = v; aplicarVisual(); });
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
    legenda.textContent = v.passou
      ? (estado.abs ? 'Passou do limite: o ABS fecha a entrada e abre a saída do canal traseiro; a pressão na pinça fica no valor de travar, e o pedal pulsa.' : 'Sem ABS, passou do limite: a roda traseira trava e o pneu escorrega.')
      : 'Os pulsos vermelhos são o fluido sob pressão. A cor das mangueiras avermelha com a pressão; as pastilhas encostam no disco quando há força.';
    mostrarFicha();
  }

  function aplicarVisual() {
    for (const [id, it] of itens) {
      let fantasma = it.g.contexto === true;
      if (estado.isolar === 'hidraulico') fantasma ||= !HIDRAULICO.has(id);
      else if (estado.isolar === 'pedal') fantasma ||= !PEDAL.has(id);
      else if (estado.isolar === 'abs') fantasma ||= !ABS.has(id);
      if (estado.corte) fantasma ||= !CORTADAS.has(id);
      const sel = id === estado.selecionada;
      for (const m of it.mats) {
        m.opacity = fantasma ? (it.g.contexto ? 0.12 : 0.1) : 1;
        m.depthWrite = !fantasma;
        m.emissive.set(sel ? 0x553311 : 0x000000);
        m.clippingPlanes = estado.corte && CORTADAS.has(id) ? [corte] : [];
        m.needsUpdate = true;
      }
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
    const alvos = [...itens.values()].filter((it) => it.mats[0].opacity > 0.5).map((it) => it.grupo);
    const hit = ray.intersectObjects(alvos, true).find((x) => !(estado.corte && corte.distanceToPoint(x.point) < 0 && CORTADAS.has(x.object.userData.peca)));
    if (hit) selecionar(hit.object.userData.peca);
  });
  renderer.domElement.addEventListener('dblclick', () => {
    const it = itens.get(estado.selecionada)!;
    focoAlvo = v3(it.g.rotulo).add(it.grupo.position);
  });

  // ---------- Laço ----------
  const pressaoMax = 40e5;
  const corMangueira = (p: number) => new THREE.Color(0x1d1f22).lerp(new THREE.Color(0xd6402e), Math.min(p / pressaoMax, 1));
  let t0 = performance.now();
  function quadro(agora: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.min((agora - t0) / 1000, 0.1); t0 = agora;
    const w = palco.clientWidth, hh = palco.clientHeight;
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(hh * renderer.getPixelRatio())) {
      renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix();
    }
    const v = valores();
    // Pastilhas: folga (exagerada) que fecha com a força; o pedal desce um pouco com a força; explosão; procedimento.
    const folga = Math.max(0, 1 - estado.pe / 20) * 0.0018;
    for (const [id, it] of itens) {
      const alvoPos = v3(esc(it.g.explosao, estado.explosao)).add(it.extra);
      if (id === 'freio.t.pastilha_pistao' || id === 'freio.t.pistao') alvoPos.add(v3([0, r.lado * folga, 0]));
      if (id === 'freio.t.pastilha_fixa') alvoPos.add(v3([0, -r.lado * folga, 0]));
      it.grupo.position.lerp(alvoPos, Math.min(1, dt * 8));
    }
    itens.get('freio.t.mangueira_mestre_abs')!.mats[0].color.copy(corMangueira(v.pAntes));
    itens.get('freio.t.mangueira_abs_pinca')!.mats[0].color.copy(corMangueira(v.pDepois));
    for (const p of pulsos) {
      const segundo = p.trecho === 'freio.t.mangueira_abs_pinca';
      const pres = segundo ? v.pDepois : v.pAntes;
      const aliviando = segundo && estado.abs && v.passou;
      p.fase = (p.fase + dt * (0.12 + pres / pressaoMax) * (aliviando ? -0.6 : 1) + 1) % 1;
      p.m.position.copy(p.curva.getPointAt(p.fase)).add(itens.get(p.trecho)!.grupo.position);
      p.m.visible = pres > 1e4 && itens.get(p.trecho)!.mats[0].opacity > 0.5;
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
    const dir: V3 = passo.movimento.direcao === 'radial' ? r.c : passo.movimento.direcao === 'tras' ? [-1, 0, 0] : [0, r.lado, 0];
    for (const id of passo.pecas) itens.get(id)!.extra.add(v3(esc(dir, passo.movimento.distancia * (desfazer ? -1 : 1))));
  }, selecionar);
  requestAnimationFrame(quadro);
}
