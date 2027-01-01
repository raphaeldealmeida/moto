// F5 · Lubrificação no lugar, em 3D (P10.3): o caminho do óleo da E018 nas peças (cárter → tela → bomba → filtro →
// virabrequim, cabeçote e câmbio), os rotores e a engrenagem da bomba girando com o motor, a pressão no interruptor e a
// luz do painel pelo mesmo modelo da E018 (p ∝ viscosidade × rotação, calibrada no teste do manual), vista explodida
// reversível, isolamento, ficha de cada peça e os procedimentos do manual (filtro, tela e bomba).
// O contexto (carcaça, cilindro, virabrequim, embreagem, eixo de entrada e pistão) vem do trem de força.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from './leitor-glb';
import * as LU from '../modelos/lubrificacao';
import { entradaOleo, valor } from '../parametros';
import { CAMINHO_OLEO, centrosRotores, FORMAS_ROTORES, geometriaOleo, LOBOS_ROTOR, refOleo } from '../pecas/lubrificacao';
import { esc, soma, sub, unit, type Geometria, type V3 } from '../pecas/freio-d';
import { bielaEm, geometriaTrem, refTrem } from '../pecas/trem-forca';
import { peca } from '../pecas/grafo';
import { CAMINHOS, COTAS_OLEO, EIXO_EMBREAGEM, EIXO_MOTOR, estadoOleo, GIRO_MAX, GIRO_MIN, giroOleo, INDICE_MOLA_OLEO, P_ABRE, PARTES_OLEO, PONTOS_VAO, posMolaOleo, poseOleo, RASGOS, RAZAO_BOMBA, ROTOR, TELA, VALVULA, vaos, type ArquivoOleo, type CorOleo, type EstadoOleo, type P2, type P3, type Vao } from '../pecas/oleo-viva';
import { h, num } from './comum';
import { chamadas, cortar, materialDeCorte, passeio, type Chamada } from './mecanismo';
import { girarEmYMoto, malha, mostrarFicha as ficharPeca, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'A tela (malha grossa) fica antes da bomba e o filtro de papel (fino) fica depois. Por que nessa ordem, e não o contrário?',
  'O interruptor de pressão fica no cabeçote, no fim do caminho e no ponto mais alto. Por que ali, e não logo na saída da bomba?',
  'A bomba é de deslocamento: cada volta empurra o mesmo volume. O que a válvula de alívio faz com o óleo frio e o giro alto, e por que ela não muda a conta da E018 em marcha lenta?',
];
const CONTEXTO = new Set(['motor.carcaca', 'motor.cilindro', 'motor.virabrequim', 'embreagem.cesta', 'cambio.eixo_entrada', 'motor.pistao', 'motor.biela']);
const C = (k: number) => k - 273.15;
const RPM = Math.PI / 30;

export function montarF5Oleo(el: HTMLElement, arg = '') {
  if (arg.toLowerCase() === 'dentro') return montarDentro(el);
  el.append(h('h2', {}, 'Lubrificação no lugar, em 3D'));
  const conv = h('p'); conv.innerHTML = '<a class="convite" style="display:inline-block;text-decoration:none" href="#F5-OLEO/dentro">Ver a bomba de óleo por dentro, em 6 passos</a>'; el.append(conv);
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

// ---------- /dentro (P41): a bomba que gira, de perto ----------
const PERGUNTAS_DENTRO = [
  'A bomba não tem motor próprio. O que a faz girar?',
  'O rotor de dentro tem 4 pontas e o de fora tem 5 vãos. O que acontece com o espaço entre os dois quando eles giram?',
  'Se o óleo estiver frio e grosso, a pressão sobe demais. Por onde ela pode escapar?',
];
/** Câmera lenta fixa: a mesma em todos os giros, para dar para comparar. */
const RPM_LENTA = Math.round((entradaOleo().wLenta * 30) / Math.PI), LENTA = 100, F_COR: Record<CorOleo, number> = { puxado: 0x3a86d8, empurrado: 0xe0701a, limpo: 0xe8b923 };
type Corte = 'nao' | 'frente' | 'cima' | 'valvula';
type Ver = 'tudo' | 'bomba';

function montarDentro(el: HTMLElement) {
  el.append(h('h2', {}, 'Bomba de óleo por dentro'));
  const topo = h('p'), convite = document.createElement('button'); convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Fazer o passeio em 6 passos';
  topo.append(convite); const volta0 = h('span', { class: 'nota' }); volta0.innerHTML = ' ou veja <a href="#F5-OLEO">o caminho do óleo no motor inteiro</a>.'; topo.append(volta0); el.append(topo);
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Tente responder antes de mexer</strong>:<ol>${PERGUNTAS_DENTRO.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">As peças foram modeladas a partir das fotos do manual de serviço e do catálogo. <strong>Nada foi medido na moto</strong>: o tamanho da bomba, o interior da válvula de alívio e os canais são supostos. A pressão vem da conta da <a href="#E018">E018</a>. Arraste para girar, role para aproximar.</p>';
  el.append(av);
  const grade = h('div', { class: 'grade f5' }), visual = h('div', { class: 'visual' }), lado = h('div', { class: 'lado' }), palco = h('div', { class: 'palco3d' });
  const rotulos = h('div', { class: 'rotulos3d guia' }), giros = h('div', { class: 'giros' }), comando = h('div', { class: 'comando3d' });
  palco.append(rotulos, giros); visual.append(palco, comando); grade.append(visual, lado); el.append(grade);

  // ---------- Cena (a origem é o eixo da bomba; X para a frente, Y para cima, Z para o lado direito; em metros) ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.localClippingEnabled = true;
  palco.prepend(renderer.domElement);
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.01, 10), ctl = new OrbitControls(camera, renderer.domElement); ctl.enableDamping = true;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x5a6474, 2.1));
  const sol = new THREE.DirectionalLight(0xffffff, 2.3); sol.position.set(0.6, 1.4, 1.6); cena.add(sol);
  const luz2 = new THREE.DirectionalLight(0xffffff, 0.8); luz2.position.set(-1, 0.4, -0.6); cena.add(luz2);

  interface Viva { nome: string; m: THREE.Mesh; mat: THREE.MeshStandardMaterial }
  const vivas = new Map<string, Viva>(), RISCO = new Set(['rotor_fora', 'pistao_alivio', 'face_motor', 'papel', 'gaiola_tela', 'tampa_filtro', 'boca_filtro']);
  const guardar = (nome: string, geo: THREE.BufferGeometry) => {
    const p = PARTES_OLEO[nome], mat = materialDeCorte(p.cor, { metalness: p.oleo || p.borracha ? 0 : 0.2, roughness: p.borracha ? 0.85 : 0.5 }, RISCO.has(nome) ? -1 : 1);
    if (p.oleo || nome.startsWith('rotor')) (mat.userData.secao as THREE.Color).set(p.cor);
    if (p.borracha) (mat.userData.secao as THREE.Color).set(0x15171b);
    const m = new THREE.Mesh(geo, mat); cena.add(m); vivas.set(nome, { nome, m, mat });
  };
  for (const a of ['bomba', 'motor', 'filtro', 'tela'] as ArquivoOleo[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/oleo-${a}.glb`, (g) => {
    g.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES_OLEO[o.name]) guardar(o.name, o.geometry as THREE.BufferGeometry); }); aplicar();
  });
  // Mola da válvula: refeita quando o pistão anda.
  const geoMola = new THREE.BufferGeometry(), molaAt = new THREE.BufferAttribute(posMolaOleo(0).map((x) => x / 1000), 3); geoMola.setAttribute('position', molaAt); geoMola.setIndex(INDICE_MOLA_OLEO); geoMola.computeVertexNormals();
  guardar('mola_alivio', geoMola); vivas.get('mola_alivio')!.m.frustumCulled = false;
  // Óleo dos cinco vãos: sólidos fechados refeitos a cada quadro com o mesmo contorno dos rotores.
  const cheios = Array.from({ length: ROTOR.N + 1 }, () => {
    const g = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(new Float32Array(PONTOS_VAO * 12), 3), ix: number[] = [];
    for (let i = 0; i < PONTOS_VAO - 1; i++) { const a = 4 * i, b = a + 4; ix.push(a + 2, a + 3, b + 3, a + 2, b + 3, b + 2, a, b + 1, a + 1, a, b, b + 1, a + 1, b + 1, b + 3, a + 1, b + 3, a + 3, a, a + 2, b + 2, a, b + 2, b); }
    g.setAttribute('position', at); g.setIndex(ix); const mat = materialDeCorte(F_COR.puxado, { metalness: 0, roughness: 0.4, flatShading: true }), m = new THREE.Mesh(g, mat); m.frustumCulled = false; cena.add(m); return { at, mat, m };
  });
  // Óleo que ocupa o lugar do pistão quando a válvula abre.
  const matAbre = materialDeCorte(F_COR.empurrado, { metalness: 0, roughness: 0.4 }); (matAbre.userData.secao as THREE.Color).set(F_COR.empurrado);
  const abre = (() => { const g = new THREE.CylinderGeometry(0.0055, 0.0055, 1, 48); g.rotateZ(Math.PI / 2); const m = new THREE.Mesh(g, matAbre); m.position.set(0, VALVULA.y / 1000, VALVULA.z / 1000); cena.add(m); return m; })();

  // ---------- Setas que andam: cada caminho leva uma fila de pontas na direção do movimento ----------
  const V = (q: P3) => new THREE.Vector3(q[0] / 1000, q[1] / 1000, q[2] / 1000);
  interface Fila { nome: string; curva: THREE.CatmullRomCurve3; m: THREE.Mesh[]; L: number; f: number }
  const filas: Fila[] = [];
  const fila = (nome: string, pts: P3[], cor: number, passo: number, tam: number) => {
    const curva = new THREE.CatmullRomCurve3(pts.map(V)), L = curva.getLength(), n = Math.max(2, Math.round((L * 1000) / passo));
    const mat = new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true }), borda = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true });
    const m = Array.from({ length: n }, () => { const c = new THREE.Mesh(new THREE.ConeGeometry(tam / 1000, (2.4 * tam) / 1000, 20), mat), b = new THREE.Mesh(new THREE.ConeGeometry((1.4 * tam) / 1000, (3.3 * tam) / 1000, 20), borda); b.renderOrder = 10; c.renderOrder = 11; c.add(b); cena.add(c); return c; });
    filas.push({ nome, curva, m, L, f: 0 });
  };
  for (const [k, c] of Object.entries(CAMINHOS)) fila(k, c.p, F_COR[c.cor], 13, 2.1);
  for (const [i, s, z] of [[0, 1, 18], [1, 1, 40], [2, -1, 18], [3, -1, 40]]) fila(`cruza${i}`, [[90 + 23 * s, 0, z], [90 + 15 * s, 0, z], [90 + 6 * s, 0, z]], F_COR.empurrado, 8, 2);
  const arco = (c: P2, r: number, z: number, de: number, ate: number): P3[] => Array.from({ length: 13 }, (_, i) => { const a = ((de + ((ate - de) * i) / 12) * Math.PI) / 180; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), z]; });
  fila('giraMotor', arco(EIXO_MOTOR, 14, 45, 200, -20), 0x7a4a10, 14, 2.6); fila('giraEmb', arco(EIXO_EMBREAGEM, 46, 61, 20, 160), 0x4a5262, 26, 3.4); fila('giraBomba', arco([0, 0], 27, 34, 320, 40), 0x1d8a5f, 26, 3);
  fila('levaPuxa', arco([0, ROTOR.e], 10.6, 9, 235, 97), F_COR.puxado, 7, 1); fila('levaEmpurra', arco([0, ROTOR.e], 10.6, 9, 83, -55), F_COR.empurrado, 7, 1);
  // Contorno tracejado dos dois rasgos, que ficam atrás dos rotores.
  const rasgos = (['puxado', 'empurrado'] as const).map((k) => {
    const c = new THREE.CatmullRomCurve3(RASGOS[k].map(([x, y]) => V([x, y, 9]))), n = 40, lados: THREE.Vector3[][] = [[], []];
    for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), t = c.getTangentAt(i / n); lados[0].push(new THREE.Vector3(q.x - t.y * 0.0022, q.y + t.x * 0.0022, q.z)); lados[1].unshift(new THREE.Vector3(q.x + t.y * 0.0022, q.y - t.x * 0.0022, q.z)); }
    const g = new THREE.BufferGeometry().setFromPoints([...lados[0], ...lados[1], lados[0][0]]), l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: k === 'puxado' ? 0x174a86 : 0x8a3a05, dashSize: 0.0016, gapSize: 0.001, depthTest: false, transparent: true })); l.computeLineDistances(); l.renderOrder = 8; cena.add(l); return l;
  });
  fila('escapa', [[10.4, 28, -5], [10.4, 28, 2], [10, 28, 6.8], [7, 28, 8.2], [4.5, 28, 7.6], [2.4, 28, 5.2]], F_COR.empurrado, 5, 0.75); fila('retorna', [[0.4, 28, 3], [0.3, 28, 0], [0.3, 28, -5.6]], F_COR.puxado, 4, 0.75);
  // Fim do tubo do óleo limpo: uma ponta grande, para o caminho não acabar no vazio.
  const fim = (() => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.0085, 0.017, 32), new THREE.MeshStandardMaterial({ color: F_COR.limpo, roughness: 0.4 })), d = new THREE.Vector3(6, 22, 0).normalize(); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); m.position.copy(V([108, 62, -22.5])).addScaledVector(d, 0.0085); cena.add(m); return m; })();
  const SETAS_GERAL = ['entra', 'puxa', 'empurra', 'sai', 'giraMotor', 'giraEmb', 'giraBomba'], SETAS_CIMA = ['cruza0', 'cruza1', 'cruza2', 'cruza3', 'entra', 'tela', 'puxa', 'empurra', 'filtro', 'filtro2', 'sai'], SETAS_FRENTE = ['levaPuxa', 'levaEmpurra'], SETAS_VALVULA = ['escapa', 'retorna'];

  // ---------- Estado e controles ----------
  const TC = (c: number) => c + 273.15;
  const estado = { rpm: RPM_LENTA, alvo: RPM_LENTA, T: 80, girar: true, ex: 0, exAlvo: 0, corte: 'nao' as Corte, ver: 'tudo' as Ver, nomes: true, setas: SETAS_GERAL, modo: 'geral', grafico: false, vao: false, ciclo: null as [number, number] | null };
  const form = h('form', { class: 'controles' }); form.addEventListener('submit', (e) => e.preventDefault());
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void, onde: HTMLElement) => {
    const lab = h('label'), out = h('output'), i = document.createElement('input'); lab.append(h('span', {}, rot), out, i);
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo) }); i.value = String(v);
    const mostra = () => { out.textContent = fmt(Number(i.value)); }; i.addEventListener('input', () => { mostra(); aoMudar(Number(i.value)); }); onde.append(lab); mostra();
    return (x: number) => { i.value = String(x); mostra(); };
  };
  const poeRpm = slider('Rotação do motor', GIRO_MIN, GIRO_MAX, 100, RPM_LENTA, (x) => `${num(x, 0)} voltas por minuto`, (x) => { estado.rpm = estado.alvo = x; estado.ciclo = null; }, comando);
  const poeT = slider('Temperatura do óleo', 20, 120, 1, 80, (x) => `${num(x, 0)} °C`, (x) => { estado.T = x; estado.ciclo = null; tracar(); }, comando);
  const frase = h('p', { class: 'frase' }); comando.append(frase);
  const poeEx = slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.exAlvo = x; if (x > 0 && estado.corte !== 'nao') { estado.corte = 'nao'; selCorte.value = 'nao'; } estado.modo = x > 0 ? 'aberta' : 'geral'; aplicar(); }, form);
  const marca = (rot: string, v: boolean, f: (x: boolean) => void) => { const lab = h('label', { class: 'marca' }), i = document.createElement('input'); i.type = 'checkbox'; i.checked = v; i.addEventListener('change', () => f(i.checked)); lab.append(i, h('span', {}, rot)); form.append(lab); return (x: boolean) => { i.checked = x; }; };
  marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  const poeGirar = marca('Motor girando', true, (x) => { estado.girar = x; });
  const escolha = (rot: string, ops: [string, string][], f: (v: string) => void) => { const lab = h('label', { class: 'escolha' }), s = document.createElement('select'); s.innerHTML = ops.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); s.addEventListener('change', () => f(s.value)); lab.append(h('span', {}, rot), s); form.append(lab); return s; };
  const selVer = escolha('O que ver', [['tudo', 'Bomba, tela e filtro'], ['bomba', 'Só a bomba']], (v) => { estado.ver = v as Ver; irPara(estado.exAlvo > 0 ? 'aberta' : v === 'bomba' ? 'bomba' : 'geral'); aplicar(); });
  const selCorte = escolha('Corte', [['nao', 'Sem corte'], ['frente', 'Bomba, vista do lado direito'], ['valvula', 'Válvula de alívio, vista de cima'], ['cima', 'Tela, bomba e filtro, vistos de cima']], (v) => {
    estado.corte = v as Corte; estado.exAlvo = 0; poeEx(0); estado.ver = v === 'frente' || v === 'valvula' ? 'bomba' : 'tudo'; selVer.value = estado.ver;
    estado.modo = v === 'nao' ? 'geral' : v; estado.setas = v === 'nao' ? SETAS_GERAL : v === 'cima' ? SETAS_CIMA : v === 'frente' ? SETAS_FRENTE : SETAS_VALVULA; irPara(v === 'nao' ? 'geral' : v); aplicar();
  });
  lado.append(form);
  const leit = h('dl', { class: 'leituras f5' }); lado.append(leit);
  const liga = h('p', { class: 'nota' }); liga.innerHTML = 'Fichas: <a href="#CAT/oleo.bomba">bomba</a>, <a href="#CAT/oleo.filtro">filtro</a>, <a href="#CAT/oleo.tela">tela</a>.'; lado.append(liga);

  // ---------- Vistas: [para onde olha, de onde] em mm; a terceira medida é a largura que precisa caber ----------
  const VISTAS: Record<string, [P3, P3, number]> = {
    geral: [[42, 40, -30], [265, 150, 495], 250], grafico: [[42, -54, -30], [420, 215, 790], 255], bomba: [[0, 6, 8], [150, 110, 330], 110], aberta: [[-8, -8, -12], [-290, 167, -290], 300],
    frente: [[0, 1, 8], [0, 0, 190], 72], cima: [[38, 0, -46], [-5, 560, 0], 300], cimaEmPe: [[45, 0, -52], [0, 680, 6], 185], valvula: [[-2, 27.4, 5], [0, 118, 1], 71],
  };
  let camAlvo: { alvo: THREE.Vector3; pos: THREE.Vector3 } | null = null, vistaAtual = 'geral';
  const irPara = (x: string, ja = false) => {
    vistaAtual = x; const asp = palco.clientWidth / Math.max(1, palco.clientHeight), [a, d, larg] = VISTAS[x === 'cima' && asp < 1 ? 'cimaEmPe' : x];
    const dist = Math.hypot(...d), cabe = 2 * dist * Math.tan((15 * Math.PI) / 180) * asp, k = Math.max(1, larg / cabe), alvo = V(a);
    camAlvo = { alvo, pos: alvo.clone().add(V([d[0] * k, d[1] * k, d[2] * k])) };
    if (ja || x === 'cima' || x === 'valvula') { ctl.target.copy(camAlvo.alvo); camera.position.copy(camAlvo.pos); camAlvo = null; }
  };
  renderer.domElement.addEventListener('pointerdown', () => { camAlvo = null; }); renderer.domElement.addEventListener('wheel', () => { camAlvo = null; }, { passive: true });

  // ---------- Aparência ----------
  const PLANOS: Record<Exclude<Corte, 'nao'>, THREE.Plane> = { valvula: new THREE.Plane(new THREE.Vector3(0, -1, 0), VALVULA.y / 1000), frente: new THREE.Plane(new THREE.Vector3(0, 0, -1), VALVULA.z / 1000), cima: new THREE.Plane(new THREE.Vector3(0, -1, 0), 0) };
  /** A tela fica mais baixa que a bomba e o filtro: o corte de cima desce um degrau para passar por ela. */
  const DEGRAU = new THREE.Plane(new THREE.Vector3(0, -1, 0), TELA[1] / 1000);
  const CASCA = new Set(['alojamento_filtro', 'alojamento_tela', 'tampa_filtro']), GRANDE = new Set(['oleo_filtro_fora', 'oleo_tela', 'oleo_pregas', 'oleo_filtro_dentro']), INTEIRA = new Set(['malha_tela']);
  function aplicar() {
    const { corte, ver } = estado, aberta = estado.exAlvo > 0, planos = corte === 'nao' ? null : [PLANOS[corte]];
    for (const { nome, m, mat } of vivas.values()) {
      const p = PARTES_OLEO[nome], daBomba = p.arquivo === 'bomba' && !['oleo_succao', 'oleo_recalque'].includes(nome);
      m.visible = (ver === 'tudo' || daBomba) && !((corte === 'frente' || corte === 'valvula') && (!daBomba || nome.startsWith('parafuso'))) && !(corte === 'valvula' && ['engrenagem_bomba', 'trava', 'rotor_dentro'].includes(nome)) && !(corte === 'cima' && p.arquivo === 'motor') && !(aberta && !!p.oleo) && !(corte === 'nao' && GRANDE.has(nome));
      const vidro = corte === 'nao' && !aberta && CASCA.has(nome); mat.opacity = vidro ? 0.22 : 1; mat.depthWrite = !vidro; m.renderOrder = vidro ? 5 : 0;
      cortar(mat, corte === 'cima' && p.arquivo === 'tela' ? [DEGRAU] : planos); if (INTEIRA.has(nome)) mat.userData.corte.value = 0; mat.needsUpdate = true;
    }
    for (const c of cheios) { c.m.visible = !aberta; cortar(c.mat, planos); c.mat.needsUpdate = true; }
    luz2.intensity = aberta ? 2.8 : 0.8; fim.visible = ver === 'tudo' && corte === 'nao' && !aberta;
    cortar(matAbre, planos); matAbre.needsUpdate = true;
  }

  // ---------- Nomes ----------
  /** `larga`: só em tela larga, para não cobrir a peça no celular. */
  interface Nome { t: string; parte: string; em: P3; l: string[]; larga?: true; vao?: CorOleo }
  const NOMES: Nome[] = [
    { t: 'Engrenagem do motor', parte: 'engrenagem_motor', em: [EIXO_MOTOR[0] + 8, EIXO_MOTOR[1] + 12, 33], l: ['geral'] }, { t: 'Engrenagem da embreagem', parte: 'engrenagem_embreagem', em: [EIXO_EMBREAGEM[0] + 6, EIXO_EMBREAGEM[1] + 61, 32.5], l: ['geral'] },
    { t: 'Engrenagem da bomba', parte: 'engrenagem_bomba', em: [-20, -18, 32], l: ['geral', 'grafico'] }, { t: 'Engrenagem', parte: 'engrenagem_bomba', em: [0, 27, 31.5], l: ['aberta', 'bomba'] },
    { t: 'Tela', parte: 'gaiola_tela', em: [112, -6, -130], l: ['geral'] }, { t: 'Filtro de papel', parte: 'papel', em: [90, 12, 45], l: ['geral', 'grafico'] }, { t: 'Para o virabrequim, o comando e o câmbio', parte: 'oleo_saida', em: [111, 73, -22.5], l: ['geral'] },
    { t: 'Face do motor, com os dois rasgos', parte: 'face_motor', em: [-20, 20, -0.1], l: ['aberta'] }, { t: 'Rotor de dentro', parte: 'rotor_dentro', em: [0, 9, 12.9], l: ['aberta'] }, { t: 'Rotor de fora', parte: 'rotor_fora', em: [0, 17.5, 8], l: ['aberta'] },
    { t: 'Corpo', parte: 'corpo_bomba', em: [17, 12, 14], l: ['aberta', 'bomba'] }, { t: 'Trava', parte: 'trava', em: [-6.3, 0, 32.9], l: ['aberta'] },
    { t: 'Pistão', parte: 'pistao_alivio', em: [-2, 32.6, 8.2], l: ['aberta'] }, { t: 'Mola', parte: 'mola_alivio', em: [-12, 31.4, 8.2], l: ['aberta'] }, { t: 'Arruela', parte: 'arruela_alivio', em: [-27.4, 32.4, 8.2], l: ['aberta'], larga: true },
    { t: 'Cresce e puxa', parte: 'corpo_bomba', em: [-9, 8, 8.2], l: ['frente'], vao: 'puxado' }, { t: 'Encolhe e empurra', parte: 'corpo_bomba', em: [9, 8, 8.2], l: ['frente'], vao: 'empurrado' }, { t: 'Válvula de alívio', parte: 'corpo_bomba', em: [-14, 27.4, 8.2], l: ['frente'], larga: true },
    { t: 'Tela', parte: 'gaiola_tela', em: [126.6, -22, -92], l: ['cima'] }, { t: 'Bomba', parte: 'corpo_bomba', em: [18.2, 0, 9], l: ['cima'] }, { t: 'Papel em pregas', parte: 'papel', em: [105, 0, 40], l: ['cima'] }, { t: 'Óleo limpo', parte: 'oleo_filtro_dentro', em: [92, 0, 48], l: ['cima'] }, { t: 'Boca de borracha', parte: 'boca_filtro', em: [101, 0, -5], l: ['cima'], larga: true },
    { t: 'Vem da saída da bomba', parte: 'corpo_bomba', em: [10.4, 27.4, -3], l: ['valvula'] }, { t: 'Volta para a entrada', parte: 'corpo_bomba', em: [0.3, 27.4, -3.6], l: ['valvula'] }, { t: 'Furo de retorno', parte: 'corpo_bomba', em: [2.8, 27.4, 1.4], l: ['valvula'] },
    { t: 'Pistão', parte: 'pistao_alivio', em: [5.8, 27.4, 11], l: ['valvula'] }, { t: 'Mola', parte: 'mola_alivio', em: [-19, 27.4, 11.7], l: ['valvula'] }, { t: 'Arruela', parte: 'arruela_alivio', em: [-26.6, 27.4, 12], l: ['valvula'], larga: true },
  ];
  const spans = NOMES.map((n) => { const d = h('span', {}, n.t); d.style.display = 'none'; rotulos.append(d); return d; }), desenha = chamadas(palco), pa = new THREE.Vector3();
  function nomear(w: number, hh: number, ab: number, eixo: number, V5: Vao[]) {
    const lista: Chamada[] = [], parado = Math.abs(estado.ex - estado.exAlvo) < 0.03;
    const por = (d: HTMLElement, q: P3) => { pa.copy(V(q)).project(camera); const x = ((pa.x + 1) / 2) * w, y = ((1 - pa.y) / 2) * hh; if (pa.z > 1 || x < 0 || x > w || y < 0 || y > hh) { d.style.display = 'none'; return; } d.style.display = ''; lista.push({ el: d, x, y }); };
    const modo = estado.modo === 'geral' && estado.ver === 'bomba' ? 'bomba' : estado.modo;
    NOMES.forEach((n, i) => {
      if (!estado.nomes || !parado || !n.l.includes(modo) || (n.larga && w < 500) || !vivas.get(n.parte)?.m.visible) { spans[i].style.display = 'none'; return; }
      // O nome do vão segue o vão mais perto do lugar dele; o da trava gira com ela, para não cair na abertura.
      if (n.vao) { const v = V5.filter((q) => q.oleo === n.vao).sort((a, b) => Math.hypot(a.centro[0] - n.em[0], a.centro[1] - n.em[1]) - Math.hypot(b.centro[0] - n.em[0], b.centro[1] - n.em[1]))[0]; if (v) por(spans[i], [v.centro[0], v.centro[1], VALVULA.z]); else spans[i].style.display = 'none'; return; }
      const em: P3 = n.parte === 'trava' ? [n.em[0] * Math.cos(eixo), n.em[0] * Math.sin(eixo), n.em[2]] : n.em;
      const d = PARTES_OLEO[n.parte].ex, x = n.parte === 'pistao_alivio' ? -VALVULA.curso * ab : 0; por(spans[i], [em[0] + d[0] * estado.ex + x, em[1] + d[1] * estado.ex, em[2] + d[2] * estado.ex]);
    });
    desenha(lista, w);
  }
  // Contorno branco do vão acompanhado no passo dos rotores.
  const fita = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PONTOS_VAO * 12), 3)); const ix: number[] = []; for (let i = 0; i < 2 * PONTOS_VAO; i++) { const a = 2 * i, b = 2 * ((i + 1) % (2 * PONTOS_VAO)); ix.push(a, b, b + 1, a, b + 1, a + 1); } g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x111111, depthTest: false, transparent: true, side: THREE.DoubleSide })); m.renderOrder = 9; m.frustumCulled = false; cena.add(m); return m; })();
  function contornar(v: Vao) {
    const P = [...v.dentro, ...v.fora.slice().reverse()], at = fita.geometry.getAttribute('position') as THREE.BufferAttribute, [cx, cy] = v.centro;
    P.forEach(([x, y], i) => { const d = Math.hypot(x - cx, y - cy) || 1, k = 1 + 0.35 / d; at.setXYZ(2 * i, x / 1000, y / 1000, 0.0084); at.setXYZ(2 * i + 1, (cx + (x - cx) * k) / 1000, (cy + (y - cy) * k) / 1000, 0.0084); }); at.needsUpdate = true;
  }

  // ---------- Cartões e gráfico ----------
  const bar = (p: number) => { const b = p / 1e5; return `${num(b, b < 1.95 ? 2 : 1)} bar`; };
  const gBomba = h('div', { class: 'cambio' }), gPressao = h('div', { class: 'motor' }), grafico = h('div', { class: 'cambio' }); grafico.style.gridColumn = '1 / -1'; grafico.style.order = '-1'; grafico.hidden = true; giros.append(grafico, gBomba, gPressao);
  const GW = 340, GH = 116, X0 = 34, Y0 = 92, YM = 6, gx = (n: number) => X0 + ((n - GIRO_MIN) / (GIRO_MAX - GIRO_MIN)) * (GW - X0 - 8), gy = (p: number) => Y0 - (p / 1e5 / YM) * (Y0 - 6);
  const curva = (T: number) => Array.from({ length: 86 }, (_, i) => { const n = GIRO_MIN + i * 100; return `${i ? 'L' : 'M'}${gx(n).toFixed(1)} ${gy(estadoOleo(n, TC(T)).p).toFixed(1)}`; }).join('');
  grafico.innerHTML = `<b>Pressão do óleo conforme a rotação do motor</b><svg viewBox="0 0 ${GW} ${GH}" style="display:block;width:100%;max-height:150px" role="img" aria-label="A pressão sobe com a rotação e cai com o calor">`
    + [0, 2, 4, 6].map((b) => `<line x1="${X0}" x2="${GW - 8}" y1="${gy(b * 1e5)}" y2="${gy(b * 1e5)}" stroke="currentColor" opacity="${b ? 0.15 : 0.5}"/><text x="${X0 - 4}" y="${gy(b * 1e5) + 3}" text-anchor="end" font-size="9" fill="currentColor">${b}${b === 6 ? ' bar' : ''}</text>`).join('')
    + [2000, 4000, 6000, 8000].map((n) => `<text x="${gx(n)}" y="${Y0 + 11}" text-anchor="middle" font-size="9" fill="currentColor">${num(n, 0)}</text>`).join('') + `<text x="${(X0 + GW) / 2}" y="${GH - 2}" text-anchor="middle" font-size="9" fill="currentColor">voltas do motor por minuto</text>`
    + `<path d="${curva(50)}" fill="none" stroke="#2f6fd0" stroke-width="1.5"/><path d="${curva(110)}" fill="none" stroke="#d6281e" stroke-width="1.5"/><path class="atual" fill="none" stroke="currentColor" stroke-width="2.4"/>${[[50, '#2f6fd0'], [110, '#d6281e']].map(([T, c]) => `<circle class="marco" cx="${gx(1400).toFixed(1)}" cy="${gy(estadoOleo(1400, TC(Number(T))).p).toFixed(1)}" r="3" fill="${c}" stroke="#fff"/>`).join('')}<circle class="agora" r="4.5" fill="currentColor" stroke="#fff" stroke-width="1.5"/></svg>`
    + `<small><span style="color:#2f6fd0;font-weight:700">Azul: óleo a 50 °C.</span> <span style="color:#d6281e;font-weight:700">Vermelho: a 110 °C.</span> Linha grossa: <span class="qual"></span>. A bolinha grande é o que você está vendo. Pontos pequenos, a 1.400 voltas: ${num(estadoOleo(1400, TC(50)).p / 1e5, 2)} e ${num(estadoOleo(1400, TC(110)).p / 1e5, 2)} bar.</small>`;
  const ponto = grafico.querySelector('.agora')!, atual = grafico.querySelector('.atual')!, qual = grafico.querySelector('.qual')!;
  const tracar = () => { atual.setAttribute('d', curva(estado.T)); qual.textContent = `${num(estado.T, 0)} °C`; };
  tracar();
  function mostrar(e: EstadoOleo, v: Vao) {
    const b = e.rpm * RAZAO_BOMBA, volume = (v.area * ROTOR.h) / 1000;
    gBomba.innerHTML = estado.vao ? `<b>Vão marcado</b> <strong>${num(volume, 2)} ml</strong><small>${v.oleo === 'puxado' ? 'crescendo: puxa óleo' : 'encolhendo: empurra óleo'}; tamanho suposto</small>`
      : `<b>Bomba</b> <strong>${num(Math.round(b / 10) * 10, 0)} voltas/min</strong><small>motor a ${num(Math.round(e.rpm / 100) * 100, 0)}; na tela, ${LENTA} vezes mais devagar</small>`;
    gPressao.innerHTML = `<b>Pressão do óleo</b> <strong>${bar(e.p)}</strong><small>óleo a ${num(e.T - 273.15, 0)} °C; válvula ${e.abertura > 0.02 ? 'aberta (suposto)' : 'fechada'}</small>`;
    leit.innerHTML = ([['Rotação do motor', `${num(e.rpm, 0)} voltas/min`], ['Rotação da bomba', `${num(b, 0)} voltas/min`], ['Voltas da bomba por volta do motor', num(RAZAO_BOMBA, 2)], ['Pressão mostrada', bar(e.p)], ['Pressão se não houvesse válvula', bar(e.modelo)], ['Válvula de alívio (suposta)', e.abertura > 0.02 ? `aberta ${num(e.abertura * 100, 0)} %` : 'fechada']] as const).map(([a, c]) => `<div><dt>${a}</dt><dd>${c}</dd></div>`).join('');
    const f = e.abertura > 0.02 ? 'A pressão venceu a mola: a válvula abriu, e parte do óleo volta para a entrada da bomba.' : e.T < TC(45) ? 'Óleo frio é grosso: passa devagar pelos canais, e a pressão sobe.' : e.p < 0.3e5 ? 'Óleo quente e giro baixo: ele escorre fácil, e a pressão fica pequena.' : 'A válvula está fechada: todo o óleo da bomba vai para o filtro.';
    if (frase.textContent !== f) frase.textContent = f;
    ponto.setAttribute('cx', gx(e.rpm).toFixed(1)); ponto.setAttribute('cy', gy(e.p).toFixed(1));
  }

  // ---------- Laço ----------
  let voltas = 0.1, t0 = performance.now(), parada = 0, abAntes = -1, ultimo = 0;
  const cima = new THREE.Vector3(0, 1, 0), tg = new THREE.Vector3();
  function quadro(agora: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.1)); t0 = agora;
    const w = palco.clientWidth, hh = palco.clientHeight, pr = renderer.getPixelRatio();
    if (renderer.domElement.width !== Math.round(w * pr) || renderer.domElement.height !== Math.round(hh * pr)) { renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix(); if (!camAlvo) irPara(vistaAtual); }
    if (estado.rpm !== estado.alvo) { const d = estado.alvo - estado.rpm, s = dt * 1600; estado.rpm = Math.abs(d) < s ? estado.alvo : estado.rpm + Math.sign(d) * s; poeRpm(estado.rpm); }
    else if (estado.ciclo) { parada += dt; if (parada > 2) { parada = 0; estado.alvo = estado.ciclo[estado.alvo === estado.ciclo[0] ? 1 : 0]; } }
    estado.ex += (estado.exAlvo - estado.ex) * Math.min(1, dt * 5); if (Math.abs(estado.ex - estado.exAlvo) < 0.002) estado.ex = estado.exAlvo;
    const anda = estado.girar && estado.exAlvo === 0 ? (estado.rpm / 60 / LENTA) * dt : 0; voltas += anda;
    const e = estadoOleo(estado.rpm, TC(estado.T)), g = giroOleo(voltas), ab = e.recuo, junto = estado.ex < 0.03;
    for (const { nome, m } of vivas.values()) { const q = poseOleo(nome, g, ab, estado.ex); m.rotation.z = q.a; m.position.copy(V(q.o)); }
    if (Math.abs(ab - abAntes) > 0.002) { abAntes = ab; posMolaOleo(ab).forEach((x, i) => { (molaAt.array as Float32Array)[i] = x / 1000; }); molaAt.needsUpdate = true; geoMola.computeVertexNormals(); }
    abre.visible = junto && ab > 0.01 && estado.exAlvo === 0; abre.scale.x = Math.max(1e-5, (VALVULA.curso * ab) / 1000); abre.position.x = (VALVULA.frente - (VALVULA.curso * ab) / 2) / 1000;
    const V5 = vaos(voltas), z0 = ROTOR.z0 / 1000, z1 = (ROTOR.z0 + ROTOR.h) / 1000;
    V5.forEach((v, k) => {
      const { at, mat } = cheios[k]; for (let i = 0; i < PONTOS_VAO; i++) { const [a, b] = v.dentro[i], [c, d] = v.fora[i]; at.setXYZ(4 * i, a / 1000, b / 1000, z0); at.setXYZ(4 * i + 1, c / 1000, d / 1000, z0); at.setXYZ(4 * i + 2, a / 1000, b / 1000, z1); at.setXYZ(4 * i + 3, c / 1000, d / 1000, z1); }
      at.needsUpdate = true; mat.color.set(F_COR[v.oleo]); (mat.userData.secao as THREE.Color).set(F_COR[v.oleo]);
    });
    fita.visible = estado.vao && junto; rasgos.forEach((l) => { l.visible = junto && estado.vao; }); if (fita.visible) contornar(V5[0]);
    for (const f of filas) {
      const ligada = junto && estado.setas.includes(f.nome) && !(SETAS_VALVULA.includes(f.nome) && e.abertura < 0.02); f.f = (f.f + (anda * RAZAO_BOMBA * 0.07) / f.L) % 1;
      f.m.forEach((m, i) => { const t = (i / f.m.length + f.f) % 1; m.visible = ligada; if (!ligada) return; f.curva.getPointAt(t, m.position); m.quaternion.setFromUnitVectors(cima, f.curva.getTangentAt(t, tg)); m.scale.setScalar(Math.min(1, 6 * Math.min(t, 1 - t) + 0.25)); });
    }
    if (camAlvo) { ctl.target.lerp(camAlvo.alvo, Math.min(1, dt * 5)); camera.position.lerp(camAlvo.pos, Math.min(1, dt * 5)); if (camera.position.distanceTo(camAlvo.pos) < 5e-4) camAlvo = null; }
    ctl.update(); camera.updateMatrixWorld(); nomear(w, hh, ab, g.eixo, V5); renderer.render(cena, camera);
    grafico.hidden = !estado.grafico; if (agora - ultimo > 120) { ultimo = agora; mostrar(e, V5[0]); }
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio ----------
  interface Cena1 { vista: string; modo: string; ex?: number; corte?: Corte; ver?: Ver; setas: string[]; rpm?: number; T?: number; ciclo?: [number, number]; grafico?: boolean; vao?: boolean }
  const cena1 = (c: Cena1) => {
    estado.exAlvo = c.ex ?? 0; poeEx(estado.exAlvo); estado.corte = c.corte ?? 'nao'; selCorte.value = estado.corte; estado.ver = c.ver ?? 'tudo'; selVer.value = estado.ver; estado.modo = c.modo; estado.setas = c.setas;
    estado.T = c.T ?? 80; poeT(estado.T); tracar(); estado.rpm = estado.alvo = c.ciclo?.[0] ?? c.rpm ?? RPM_LENTA; poeRpm(estado.rpm); estado.ciclo = c.ciclo ?? null; parada = 0; estado.grafico = !!c.grafico; estado.vao = !!c.vao; estado.girar = true; poeGirar(true); irPara(c.vista); aplicar();
  };
  const azul = (x: string) => `<b style="color:#2f6fd0">${x}</b>`, lar = (x: string) => `<b style="color:#c25a10">${x}</b>`, ouro = (x: string) => `<b style="color:#96700a">${x}</b>`;
  const p = (n: number, T: number) => bar(estadoOleo(n, TC(T)).p), pAbre = `${num(P_ABRE / 1e5, 0)} bar`;
  const volta = passeio([
    { titulo: 'Quem gira a bomba', texto: `A bomba não tem motor próprio. A engrenagem do motor, a pequena, gira a engrenagem grande da embreagem, e a grande gira a da bomba, branca. A cada volta do motor, a bomba dá ${num(RAZAO_BOMBA, 2)} volta. Siga as setas do óleo: ele passa pela tela e chega à bomba (${azul('azul')}), sai empurrado para o filtro de papel (${lar('laranja')}) e segue limpo para o virabrequim, o comando e o câmbio (${ouro('amarelo')}).`,
      fazer: () => cena1({ vista: 'geral', modo: 'geral', setas: SETAS_GERAL }) },
    { titulo: 'O que tem dentro', texto: 'São poucas peças. A engrenagem branca gira um eixo. Na outra ponta do eixo está o rotor de dentro, verde, com 4 pontas. Ele gira dentro do rotor de fora, rosa, que tem 5 vãos. Os dois ficam no corpo da bomba, que é parafusado na face do motor. Nessa face há dois rasgos: por um o óleo entra, pelo outro ele sai. No tubo do corpo ficam o pistão, a mola e a arruela da válvula de alívio.',
      fazer: () => cena1({ vista: 'aberta', modo: 'aberta', ex: 1, ver: 'bomba', setas: [] }) },
    { titulo: 'Os vãos que crescem e encolhem', texto: `A bomba cortada, vista do lado direito da moto. O rotor de dentro está fora do centro do rotor de fora, por isso o espaço entre eles muda de tamanho durante a volta. As linhas tracejadas são os dois rasgos da face do motor, atrás dos rotores: pelo azul o óleo entra nos vãos, pelo laranja ele sai. Siga o vão com o contorno preto: na esquerda ele cresce e puxa óleo (${azul('azul')}); na direita ele encolhe e empurra óleo (${lar('laranja')}). Como há 4 pontas para 5 vãos, o rotor de fora gira mais devagar: dá 4 voltas enquanto o de dentro dá 5.`,
      fazer: () => cena1({ vista: 'frente', modo: 'frente', corte: 'frente', ver: 'bomba', setas: SETAS_FRENTE, vao: true }) },
    { titulo: 'A tela antes, o papel depois', texto: `Agora o corte visto de cima. O óleo passa primeiro pela tela, de malha larga: ela segura as lascas grandes, que estragariam os rotores, e quase não atrapalha a bomba a puxar. Depois da bomba vem o filtro de papel, que segura a sujeira fina. O óleo ${lar('empurrado')} chega por fora, atravessa as pregas do papel e sai ${ouro('limpo')} pelo meio. As pregas servem para caber muito papel em pouco espaço. A sujeira fica do lado de fora.`,
      fazer: () => cena1({ vista: 'cima', modo: 'cima', corte: 'cima', setas: SETAS_CIMA }) },
    { titulo: 'A válvula que alivia a pressão', texto: `O tubo da válvula cortado ao meio, visto de cima. Óleo frio é grosso e passa com dificuldade pelos canais. Se o motor acelera com o óleo frio, a pressão sobe demais. O óleo que sai da bomba (${lar('laranja')}) empurra o pistão, e a mola segura o pistão, que tapa o furo de retorno. Quando a pressão vence a mola, o pistão recua e destapa o furo: parte do óleo volta para o canal de entrada da bomba (${azul('azul')}; destino suposto, nenhum manual o diz). Depois disso a pressão ainda sobe, mas pouco. Na cena o óleo está a 20 °C, e o motor acelera e desacelera. No desenho a válvula abre a ${pAbre}; esse número é suposto, porque o manual não o informa.`,
      fazer: () => cena1({ vista: 'valvula', modo: 'valvula', corte: 'valvula', ver: 'bomba', setas: SETAS_VALVULA, T: 20, ciclo: [1200, 5000] }) },
    { titulo: 'Rotação sobe a pressão, calor derruba', texto: `A 1.400 voltas por minuto, a pressão é de ${p(1400, 50)} com o óleo a 50 °C e de só ${p(1400, 110)} a 110 °C: o óleo quente fica fino e escorre fácil. Com o mesmo calor, mais rotação dá mais pressão, porque a bomba empurra mais óleo por minuto. No gráfico, os dois pontos pequenos marcam esses valores, e a linha azul fica quase horizontal quando a válvula abre. Mexa na rotação e na temperatura, nos dois controles logo abaixo deste texto, e veja a bolinha grande andar. O manual publica a pressão a 50 °C, perto de 1.400 voltas; os outros valores são calculados, não medidos.`,
      fazer: () => cena1({ vista: 'grafico', modo: 'grafico', setas: SETAS_GERAL, T: 80, ciclo: [1400, 7000], grafico: true }) },
  ], () => { estado.ciclo = null; estado.grafico = estado.vao = false; estado.exAlvo = 0; poeEx(0); estado.corte = 'nao'; selCorte.value = 'nao'; estado.ver = 'tudo'; selVer.value = 'tudo'; estado.modo = 'geral'; estado.setas = SETAS_GERAL; irPara('geral'); aplicar(); });
  comando.before(volta.el);
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });

  const base = import.meta.env.BASE_URL, cotas = h('details', { class: 'fatos' });
  cotas.innerHTML = '<summary>De onde vem cada medida da bomba (e o que é suposto)</summary><table><tbody>' + COTAS_OLEO.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
    + '</tbody></table><p class="nota">Verde e rosa nos rotores, lilás no pistão e as cores do óleo são do desenho. A engrenagem branca e a borracha preta têm a cor das fotos.</p>';
  const refs = h('details', { class: 'fatos referencias' }), fig = (a: string, l: string) => `<figure><img loading="lazy" src="${base}catalogo/fotos/${a}" alt="${l}"><figcaption>${l}</figcaption></figure>`;
  refs.innerHTML = '<summary>Fotos e pranchas de referência</summary><div class="figs">' + fig('99rpm-oil-pump.jpg', 'Bomba de óleo aberta, desenho do catálogo (99rpm)') + fig('JG571014-mlb-hf155-1.webp', 'Filtro de papel HF155, foto de anúncio') + fig('p12-carcaca-esquerda-tela-oleo.jpg', 'Catálogo, prancha 12: tela e tampa') + '</div>';
  visual.append(cotas, refs);
  aplicar(); irPara('geral', true); requestAnimationFrame(() => volta.comecar()); requestAnimationFrame(quadro);
}
