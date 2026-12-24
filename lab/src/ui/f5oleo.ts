// F5 · Lubrificação no lugar, em 3D (P10.3): o caminho do óleo da E018 nas peças (cárter → tela → bomba → filtro →
// virabrequim, cabeçote e câmbio), os rotores e a engrenagem da bomba girando com o motor, a pressão no interruptor e a
// luz do painel pelo mesmo modelo da E018 (p ∝ viscosidade × rotação, calibrada no teste do manual), vista explodida
// reversível, isolamento, ficha de cada peça e os procedimentos do manual (filtro, tela e bomba).
// O contexto (carcaça, cilindro, virabrequim, embreagem, eixo de entrada e pistão) vem do trem de força.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as LU from '../modelos/lubrificacao';
import { entradaOleo, valor } from '../parametros';
import { CAMINHO_OLEO, centrosRotores, FORMAS_ROTORES, geometriaOleo, LOBOS_ROTOR, refOleo } from '../pecas/lubrificacao';
import { esc, soma, sub, unit, type Geometria, type V3 } from '../pecas/freio-d';
import { bielaEm, geometriaTrem, refTrem } from '../pecas/trem-forca';
import { peca } from '../pecas/grafo';
import { h, num } from './comum';
import { girarEmYMoto, malha, mostrarFicha as ficharPeca, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'A tela (malha grossa) fica antes da bomba e o filtro de papel (fino) fica depois. Por que nessa ordem, e não o contrário?',
  'O interruptor de pressão fica no cabeçote, no fim do caminho e no ponto mais alto. Por que ali, e não logo na saída da bomba?',
  'A bomba é de deslocamento: cada volta empurra o mesmo volume. O que a válvula de alívio faz com o óleo frio e o giro alto, e por que ela não muda a conta da E018 em marcha lenta?',
];
const CONTEXTO = new Set(['motor.carcaca', 'motor.cilindro', 'motor.virabrequim', 'embreagem.cesta', 'cambio.eixo_entrada', 'motor.pistao', 'motor.biela']);
const C = (k: number) => k - 273.15;
const RPM = Math.PI / 30;

export function montarF5Oleo(el: HTMLElement) {
  el.append(h('h2', {}, 'Lubrificação no lugar, em 3D'));
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/E018-pressao-do-oleo.md</code>, seção do 3D):<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Geometria <strong>gerada a partir dos fatos</strong> (nível L1): formas simples, nada medido. '
    + 'O arranjo (tela no fundo, entrando pela esquerda; bomba atrás da embreagem, tocada pela engrenagem dela; filtro de papel embaixo, à direita; interruptor no cabeçote) vem da vista explodida e do fluxograma do óleo do manual de serviço (cap. 7, p. 7-2, 7-4 e 7-5) e das pranchas 3, 11, 12 e 14. '
    + 'O filtro tem as cotas do HF155 (Ø41 × 69 mm, anúncios que o dão para a Dominar 200 e a Pulsar 200 NS); a tela, os rotores e a engrenagem são suposições. As galerias são furos da carcaça: o desenho só mostra o caminho. '
    + 'A pressão é a do modelo da <a href="#E018">E018 (pressão do óleo)</a> (validação fraca, P07); a luz segue a lógica do painel do manual da FI (abaixo de 0,9 bar, só acima de 3500 rpm e com o líquido entre 50 e 60 °C, tomado igual ao óleo). '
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
  const r = refOleo();
  const chao = new THREE.GridHelper(2.4, 24, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.25; (chao.material as THREE.Material).transparent = true;
  chao.position.copy(v3([0.9, 0, 0])); cena.add(chao);

  interface Item { g: Geometria; grupo: THREE.Group; mats: THREE.MeshStandardMaterial[]; extra: THREE.Vector3; off: THREE.Vector3 }
  const itens = new Map<string, Item>();
  const ctx = (g: Geometria): Geometria => ({ ...g, contexto: true, explosao: [0, 0, 0] });
  const geos: Geometria[] = [...geometriaTrem().filter((g) => CONTEXTO.has(g.id)).map(ctx), ...geometriaOleo()];
  for (const g of geos) {
    const grupo = new THREE.Group();
    const mats: THREE.MeshStandardMaterial[] = [];
    for (const f of g.formas) {
      const mat = new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55, transparent: true, opacity: g.contexto ? 0.12 : 1, side: THREE.DoubleSide });
      mats.push(mat);
      const m = malha(f, mat);
      m.userData.peca = g.id;
      m.userData.pos0 = m.position.clone();
      m.userData.q0 = m.quaternion.clone();
      grupo.add(m);
    }
    cena.add(grupo);
    itens.set(g.id, { g, grupo, mats, extra: new THREE.Vector3(), off: new THREE.Vector3() });
  }
  // Transmissão do giro (mesma convenção da página do trem de força: ângulo θ do virabrequim em volta de +y):
  // virabrequim θ → carcaça da embreagem −θ / i_primária (engrenagens externas invertem o sentido) → engrenagem da bomba,
  // engrenada na carcaça: inverte de novo e gira mais rápido na razão dos raios (rpv / r_engrenagem) → rotor interno, no
  // mesmo eixo → rotor externo, no mesmo sentido, a 4/5 da velocidade do interno (um lobo a mais), em volta do próprio
  // centro, deslocado do eixo da bomba.
  // Todo giro é em volta de um eixo paralelo ao y da moto (girarEmYMoto); o (0, 1, 0) do Three.js é o vertical.
  const tr = refTrem();
  const zpm = valor('trans.z_primaria_motora'), zpv = valor('trans.z_primaria_movida');
  const iPrimaria = zpv / zpm;
  const rpv = (tr.distPrimaria * zpv) / (zpm + zpv);
  const iBomba = rpv / r.raioEngrenagem;                    // voltas da engrenagem da bomba por volta da embreagem
  const voltasBomba = iBomba / iPrimaria;                    // por volta do virabrequim
  const rotores = centrosRotores(r);
  const [rotorExt, rotorInt] = FORMAS_ROTORES.map((i) => itens.get('oleo.bomba')!.grupo.children[i] as THREE.Mesh);
  const CENTROS: Record<string, V3> = { 'motor.virabrequim': tr.virabrequim, 'embreagem.cesta': tr.eixoEntrada, 'oleo.engrenagem_bomba': r.engrenagem };
  const b0 = bielaEm(tr, 0);
  const dir0 = v3(unit(sub(b0.pino, b0.moente)));

  // Pulsos do óleo pelas galerias (e o ramal do bico); a velocidade segue a vazão (∝ rotação).
  interface Pulso { m: THREE.Mesh; curva: THREE.CatmullRomCurve3; fase: number; trecho: string }
  const pulsos: Pulso[] = [];
  const pulsar = (id: string, idx = 0, n = 6) => {
    const curva = itens.get(id)!.grupo.children[idx].userData.curva as THREE.CatmullRomCurve3;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 12, 8), new THREE.MeshBasicMaterial({ color: 0xe0a030 }));
      cena.add(m); pulsos.push({ m, curva, fase: i / n, trecho: id });
    }
  };
  for (const id of CAMINHO_OLEO) pulsar(id);
  pulsar('oleo.bico_pistao', 1, 3);

  const VISTAS: Record<string, () => [V3, V3]> = {
    direita: () => [[0.74, 0, 0.42], [0.05, -1.25, 0.2]],
    esquerda: () => [[0.74, 0, 0.42], [0.05, 1.25, 0.2]],
    bomba: () => [r.bomba, [0.08, -0.38, 0.06]],
    baixo: () => [[0.72, 0, 0.32], [0.35, -0.6, -0.45]],
    cabecote: () => [r.interruptor, [-0.3, -0.25, 0.2]],
  };
  const irPara = (k: string) => { const [a, d] = VISTAS[k](); focoAlvo = null; ctl.target.copy(v3(a)); camera.position.copy(v3(soma(a, d))); };
  irPara('direita');

  // ---------- Modelo da E018 ----------
  const e = entradaOleo();
  const estado = { lenta: 100, T: valor('oleo.temperatura_quente'), rpm: e.wLenta / RPM, aquecer: false, explosao: 0, isolar: 'tudo', nomes: true, selecionada: 'oleo.bomba' };
  function agora() {
    const w = estado.rpm * RPM;
    const p = LU.pressao(e, estado.T, w);
    const nu = LU.viscosidadeCinematica(e, estado.T);
    return { w, p, nu, baixo: p < e.pAlerta, luz: LU.alerta(e, estado.T, w), janela: LU.naJanela(e, estado.T, w), fora: estado.rpm < 1300 || estado.rpm > 1500, vazaoRel: w / e.wCal };
  }

  // ---------- Controles ----------
  const form = h('form', { class: 'controles' });
  const sliders: Record<string, HTMLInputElement> = {};
  const mostrar: Record<string, () => void> = {};
  const slider = (chave: string, rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void) => {
    const lab = h('label'); const out = h('output');
    lab.append(h('span', {}, rot), out);
    const i = document.createElement('input');
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo), value: String(v) });
    const m = () => { out.textContent = fmt(Number(i.value)); };
    i.addEventListener('input', () => { m(); aoMudar(Number(i.value)); });
    lab.append(i); form.append(lab); m();
    sliders[chave] = i; mostrar[chave] = m;
  };
  slider('T', 'Temperatura do óleo', 20, 130, 1, Math.round(C(estado.T)), (x) => `${num(x, 0)} °C`, (x) => { estado.T = x + 273.15; estado.aquecer = false; aquecer.checked = false; atualizar(); });
  slider('rpm', 'Rotação do motor', 1000, 4000, 50, Math.round(estado.rpm), (x) => `${num(x, 0)} rpm`, (x) => { estado.rpm = x; atualizar(); });
  slider('explosao', 'Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.explosao = x; });
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void) => {
    const lab = h('label', { class: 'marca' });
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = v;
    i.addEventListener('change', () => aoMudar(i.checked));
    lab.append(i, h('span', {}, rot)); form.append(lab);
    return i;
  };
  const aquecer = marca('Aquecer o óleo de 25 a 110 °C (só varre a temperatura; não é o tempo real)', false, (x) => { estado.aquecer = x; if (x) estado.T = 298.15; });
  marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  const escolha = (rot: string, opcoes: [string, string][], aoMudar: (v: string) => void) => {
    const s = document.createElement('select');
    s.innerHTML = opcoes.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => aoMudar(s.value));
    const lab = h('label', { class: 'escolha' }); lab.append(h('span', {}, rot), s); form.append(lab);
  };
  escolha('De onde olhar', [['direita', 'Vista: lado direito'], ['esquerda', 'Vista: lado esquerdo'], ['bomba', 'Vista: bomba de perto'], ['baixo', 'Vista: por baixo (tela e filtro)'], ['cabecote', 'Vista: interruptor no cabeçote']], irPara);
  escolha('Câmera lenta (o giro; a pressão segue a rotação real)', [['100', '100 vezes mais devagar'], ['20', '20 vezes'], ['500', '500 vezes']], (v) => { estado.lenta = Number(v); });
  escolha('O que ver', [['tudo', 'Mostrar tudo'], ['caminho', 'Isolar: o caminho do óleo'], ['filtragem', 'Isolar: tela, bomba e filtro'], ['pressao', 'Isolar: bomba, válvula e interruptor']], (v) => { estado.isolar = v; aplicarVisual(); });
  lado.append(form);
  const leit = h('dl', { class: 'leituras f5' });
  lado.append(leit);
  const proc = h('div', { class: 'procedimento' });
  lado.append(proc);
  const ficha = h('div', { class: 'ficha' });
  visual.append(ficha);
  const base = import.meta.env.BASE_URL;
  const refs = h('details', { class: 'fatos referencias' });
  refs.innerHTML = '<summary>Imagens de referência (de onde saíram as peças e o arranjo)</summary><div class="figs">'
    + `<figure><img loading="lazy" src="${base}pecas/lubrificacao-fluxo.jpg" alt="Fluxograma do óleo, lado direito do motor"><figcaption>Manual de serviço (Kawasaki/Bajaj), cap. 7, p. 7-4: bomba com a válvula de alívio (a → b), filtro (c → d), tampa da embreagem e virabrequim (e → f), subida ao cabeçote (g). Daqui saiu o arranjo. <code>manuais/bajaj_pulsar_200_nsServiceManual.pdf</code></figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p14-bomba-oleo.jpg" alt="Catálogo de peças, prancha 14: bomba de óleo"><figcaption>Catálogo de peças NS200 (BS IV), prancha 14: bomba de óleo completa (JU 5710 00), anel elástico, pinos-guia e 3 parafusos M6 × 30.</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p11-carcaca-direita-filtro-oleo.jpg" alt="Catálogo de peças, prancha 11: carcaça direita e filtro"><figcaption>Prancha 11: filtro de papel (24), anel O (25) e tampa (26).</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p12-carcaca-esquerda-tela-oleo.jpg" alt="Catálogo de peças, prancha 12: carcaça esquerda e tela"><figcaption>Prancha 12: tela (14), tampa da tela (15) e bico de óleo (20).</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/JG571014-mlb-hf155-1.webp" alt="Desenho cotado do filtro HF155"><figcaption>Desenho cotado do Hiflofiltro HF155 (Ø41 × 69 mm), de anúncio do Mercado Livre que o dá para a Dominar 200: daqui saem as cotas do filtro.</figcaption></figure>`
    + '</div>';
  visual.append(refs);

  const CAMINHO = new Set(['oleo.tela', 'oleo.bomba', 'oleo.filtro', 'oleo.bico_pistao', 'oleo.interruptor', ...CAMINHO_OLEO]);
  const FILTRAGEM = new Set(['oleo.tela', 'oleo.tampa_tela', 'oleo.galeria_succao', 'oleo.bomba', 'oleo.engrenagem_bomba', 'oleo.galeria_recalque', 'oleo.filtro', 'oleo.tampa_filtro']);
  const PRESSAO = new Set(['oleo.bomba', 'oleo.valvula_alivio', 'oleo.engrenagem_bomba', 'oleo.galeria_cabecote', 'oleo.interruptor']);

  const kPa = (p: number) => `${num(p / 1000, 1)} kPa`;
  function valorDaPeca(id: string): string | null {
    const a = agora();
    switch (id) {
      case 'oleo.bomba': return `rotor interno a ${num(estado.rpm * voltasBomba, 0)} rpm, externo a ${num((estado.rpm * voltasBomba * LOBOS_ROTOR) / (LOBOS_ROTOR + 1), 0)} rpm, no mesmo sentido; empurra ${num(a.vazaoRel * 100, 0)} % da vazão do teste do manual (1400 rpm), porque a vazão é proporcional à rotação`;
      case 'oleo.engrenagem_bomba': return `${num(estado.rpm * voltasBomba, 0)} rpm, no sentido do virabrequim e ao contrário da embreagem (${num(estado.rpm / iPrimaria, 0)} rpm): ${num(iBomba, 2)} voltas por volta da embreagem pelo engrenamento desenhado (o diâmetro da engrenagem é suposto)`;
      case 'oleo.interruptor': return `${kPa(a.p)} no cabeçote: ${a.baixo ? `abaixo de ${kPa(e.pAlerta)}, o interruptor indica pressão baixa` : `acima de ${kPa(e.pAlerta)}, pressão boa`}; ${a.janela ? (a.luz ? 'dentro da janela do painel: a luz pisca' : 'dentro da janela do painel: luz apagada') : 'fora da janela do painel (3500 rpm, 50 a 60 °C): a luz não pisca'}`;
      case 'oleo.valvula_alivio': return 'fechada no desenho: a E018 não modela a válvula, e o manual não dá a pressão de abertura';
      case 'oleo.galeria_recalque': case 'oleo.galeria_virabrequim': case 'oleo.galeria_cabecote': case 'oleo.galeria_cambio': return `óleo a ${kPa(a.p)} (a E018 trata a pressão como uma só em todo o circuito)`;
      case 'oleo.galeria_succao': case 'oleo.tela': return 'sucção: abaixo da pressão do cárter';
      case 'oleo.filtro': return `viscosidade do óleo: ${num(a.nu * 1e6, 1)} cSt`;
      default: return null;
    }
  }

  function atualizar() {
    const a = agora();
    const linhas: [string, string][] = [
      ['Temperatura do óleo', `${num(C(estado.T), 0)} °C`],
      ['Rotação', `${num(estado.rpm, 0)} rpm` + (a.fora ? ' (fora dos 1300 a 1500 do teste: extrapolação linear)' : '')],
      ['Viscosidade (SAE 20W-50)', `${num(a.nu * 1e6, 1)} cSt`],
      ['Pressão no interruptor (E018)', kPa(a.p)],
      ['Teste do manual (50 °C, 1400 rpm)', `${kPa(e.pCal)} (60 a 100)`],
      ['Luz de óleo no painel', a.luz ? '<span style="color:var(--erro)">● piscando</span>' : '○ apagada'],
    ];
    leit.innerHTML = linhas.map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('');
    legenda.textContent = a.luz
      ? `Dentro da janela do painel (acima de 3500 rpm, líquido entre 50 e 60 °C) a pressão (${kPa(a.p)}) ficou abaixo dos ${kPa(e.pAlerta)}: a luz pisca. Num motor saudável, o modelo dá mais que isso nessa janela.`
      : a.baixo && !a.janela
        ? `A pressão (${kPa(a.p)}) está abaixo dos ${kPa(e.pAlerta)} do interruptor, mas fora da janela em que o painel confere (acima de 3500 rpm, líquido entre 50 e 60 °C): a luz não pisca. É assim que a moto quente em marcha lenta não acende o alerta.`
        : `A bomba empurra o óleo do cárter pela tela, pelo filtro e pelas galerias até os mancais; a pressão (${kPa(a.p)}) é a resistência das folgas a essa vazão.`;
    sliders.T.value = String(Math.round(C(estado.T))); mostrar.T();
    mostrarFicha();
  }

  function aplicarVisual() {
    for (const [id, it] of itens) {
      let fantasma = it.g.contexto === true;
      if (estado.isolar === 'caminho') fantasma ||= !CAMINHO.has(id);
      else if (estado.isolar === 'filtragem') fantasma ||= !FILTRAGEM.has(id);
      else if (estado.isolar === 'pressao') fantasma ||= !PRESSAO.has(id);
      const sel = id === estado.selecionada;
      for (const m of it.mats) {
        m.opacity = fantasma ? 0.1 : 1;
        m.depthWrite = !fantasma;
        m.emissive.set(sel ? 0x553311 : 0x000000);
        m.needsUpdate = true;
      }
    }
  }

  function mostrarFicha() { ficharPeca(ficha, estado.selecionada, valorDaPeca(estado.selecionada), selecionar, new Set(itens.keys())); }
  function selecionar(id: string) { estado.selecionada = id; aplicarVisual(); mostrarFicha(); }

  const GRANDES = new Set(['oleo.bomba', 'oleo.filtro', 'oleo.tela', 'oleo.interruptor', 'oleo.galeria_cabecote', 'oleo.engrenagem_bomba']);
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
    const hits = ray.intersectObjects(alvos, true);
    const hit = hits.find((x) => !itens.get(x.object.userData.peca)?.g.contexto) ?? hits[0];
    if (hit) selecionar(hit.object.userData.peca);
  });
  renderer.domElement.addEventListener('dblclick', () => {
    const it = itens.get(estado.selecionada)!;
    focoAlvo = v3(it.g.rotulo).add(it.off);
  });

  // ---------- Laço ----------
  const corOleo = new THREE.Color();
  const giro = new THREE.Quaternion();
  let theta = 0, ultimoGrau = -1;
  let t0 = performance.now();
  const ZERO = new THREE.Vector3(), Q0 = new THREE.Quaternion();
  const girar = (m: THREE.Mesh, centro: V3, a: number) => girarEmYMoto(m, centro, a, m.userData.pos0 as THREE.Vector3, m.userData.q0 as THREE.Quaternion);
  function quadro(ms: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.max(0, Math.min((ms - t0) / 1000, 0.1)); t0 = ms;
    const w = palco.clientWidth, hh = palco.clientHeight;
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(hh * renderer.getPixelRatio())) {
      renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix();
    }
    if (estado.aquecer) {
      estado.T = Math.min(383.15, estado.T + dt * 5);
      if (estado.T >= 383.15) { estado.aquecer = false; aquecer.checked = false; }
      const grau = Math.floor(C(estado.T));
      if (grau !== ultimoGrau) { ultimoGrau = grau; atualizar(); }
    }
    const a = agora();
    theta += ((estado.rpm * RPM) / estado.lenta) * dt;
    const aBomba = theta * voltasBomba;
    const ANG: Record<string, number> = { 'motor.virabrequim': theta, 'embreagem.cesta': -theta / iPrimaria, 'oleo.engrenagem_bomba': aBomba };
    const b = bielaEm(tr, theta);
    for (const [id, it] of itens) {
      const alvoPos = v3(esc(it.g.explosao, estado.explosao)).add(it.extra);
      it.off.lerp(alvoPos, Math.min(1, dt * 8));
      if (id in ANG) {
        // Gira o grupo em volta do próprio eixo (paralelo a y) e soma o deslocamento da explosão.
        girarEmYMoto(it.grupo, CENTROS[id], ANG[id], ZERO, Q0, it.off);
      } else if (id === 'motor.pistao') {
        it.grupo.position.copy(v3(sub(b.pino, b0.pino))).add(it.off);
      } else if (id === 'motor.biela') {
        giro.setFromUnitVectors(dir0, v3(unit(sub(b.pino, b.moente))));
        it.grupo.quaternion.copy(giro);
        it.grupo.position.copy(v3(b.moente).sub(v3(b0.moente).applyQuaternion(giro))).add(it.off);
      } else it.grupo.position.copy(it.off);
    }
    // Rotores: o interno no eixo da bomba, com a engrenagem; o externo em volta do próprio centro (excêntrico).
    girar(rotorInt, rotores.interno, aBomba);
    girar(rotorExt, rotores.externo, (aBomba * LOBOS_ROTOR) / (LOBOS_ROTOR + 1));
    // Cor do óleo: escuro e grosso a frio, claro e ralo a quente (só o tom).
    corOleo.set(0x6b3d10).lerp(new THREE.Color(0xf0c060), Math.min(1, Math.max(0, (C(estado.T) - 20) / 100)));
    for (const p of pulsos) {
      p.fase = (((p.fase + dt * 0.25 * a.vazaoRel) % 1) + 1) % 1;
      p.m.position.copy(p.curva.getPointAt(p.fase)).add(itens.get(p.trecho)!.off);
      (p.m.material as THREE.MeshBasicMaterial).color.copy(corOleo);
      p.m.visible = itens.get(p.trecho)!.mats[0].opacity > 0.5;
    }
    itens.get('oleo.interruptor')!.mats[0].emissive.set(a.luz ? 0x991a10 : estado.selecionada === 'oleo.interruptor' ? 0x553311 : 0x000000);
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
      const p = v3(it.g.rotulo).add(it.off).project(camera);
      const perto = camera.position.distanceTo(v3(it.g.rotulo)) < 0.6;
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
    for (const id of passo.pecas) {
      const it = itens.get(id)!;
      const f0 = it.g.formas[0];
      const ladoY = Math.sign(f0.tipo === 'tubo' ? f0.pontos[0][1] : f0.centro[1]) || -1;
      const dir: V3 = passo.movimento.direcao === 'cima' ? [0, 0, 1] : passo.movimento.direcao === 'radial' ? [1, 0, 0] : [0, ladoY, 0];
      it.extra.add(v3(esc(dir, passo.movimento.distancia * (desfazer ? -1 : 1))));
    }
  }, selecionar);
  requestAnimationFrame(quadro);
}
