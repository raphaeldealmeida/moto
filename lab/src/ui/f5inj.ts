// F5 · Injeção no lugar, em 3D (P10.5): os caminhos da gasolina (tela → bomba no tanque → mangueira de alta pressão →
// injetor) e do ar (caixa do filtro → corpo de borboleta → luva → cabeçote), com o combustível que a E019 pede na
// velocidade escolhida, convertido em vazão, gasolina por ciclo e ar por ciclo (enchimento do cilindro); a boia segue o
// nível do tanque e a autonomia vem do km/l da E019. Vista explodida reversível, isolamento, ficha de cada peça e os
// procedimentos do manual (corpo de borboleta, injetor, bomba).
// O contexto (carcaça, cilindro, pistão, virabrequim, tanque, bateria e rotor do magneto) vem das outras páginas.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as CS from '../modelos/consumo';
import { reducaoTotal } from '../modelos/trem';
import { configTeste, entradaAceleracao, entradaConsumo, valor } from '../parametros';
import { geometriaEletrica } from '../pecas/eletrica';
import { esc, geometriaFreioD, soma, sub, unit, type Geometria, type V3 } from '../pecas/freio-d';
import { anguloBoia, geometriaInjecao, refInjecao } from '../pecas/injecao';
import { bielaEm, geometriaTrem, refTrem } from '../pecas/trem-forca';
import { peca } from '../pecas/grafo';
import { h, num } from './comum';
import { girarEmYMoto, malha, mostrarFicha as ficharPeca, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'A 80 km/h em 6ª, quantos milímetros cúbicos de gasolina o injetor solta a cada ciclo? (Uma gota d\'água tem uns 50 mm³.)',
  'A bomba entrega 110 ml em 10 s. Quantas vezes isso é o que o motor queima em estrada? Para onde vai o resto?',
  'Em cruzeiro a 80 km/h, o cilindro enche quanto do seu volume de ar? A borboleta está mais perto de fechada ou de aberta?',
];
const CONTEXTO = new Set(['motor.carcaca', 'motor.cilindro', 'motor.virabrequim', 'motor.pistao', 'motor.biela', 'quadro.tanque', 'eletrica.bateria', 'eletrica.rotor']);
const ABERTURA_MAX = (80 * Math.PI) / 180;           // borboleta toda aberta (desenho)

export function montarF5Inj(el: HTMLElement) {
  el.append(h('h2', {}, 'Injeção no lugar, em 3D'));
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/E019-consumo-na-estrada.md</code>, seção do 3D):<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Geometria <strong>gerada a partir dos fatos</strong> (nível L1): formas simples, nada medido. '
    + 'O arranjo vem do manual de serviço da FI ABS (localização das peças e remoção do tanque, do corpo de borboleta e do injetor), da nota de treinamento da FI USD (módulo da bomba Aisan e esquema do EVAP) e das pranchas 19 e 20 do catálogo da carburada. '
    + 'O furo da borboleta (Ø33 mm, como o carburador da carburada), a flange da bomba e as posições são suposições; o catálogo local é da carburada, e só a bomba tem código (JL171856, de anúncio). '
    + 'Os números vêm do modelo da <a href="#E019">E019 (consumo na estrada)</a> (validação fraca): a gasolina por ciclo e o enchimento são contas em cima dele, e o ângulo da borboleta só acompanha o enchimento (desenho, não modelo). '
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
  const r = refInjecao();
  const chao = new THREE.GridHelper(2.4, 24, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.25; (chao.material as THREE.Material).transparent = true;
  chao.position.copy(v3([0.7, 0, 0])); cena.add(chao);

  interface Item { g: Geometria; grupo: THREE.Group; mats: THREE.MeshStandardMaterial[]; extra: THREE.Vector3; off: THREE.Vector3 }
  const itens = new Map<string, Item>();
  const ctx = (g: Geometria): Geometria => ({ ...g, contexto: true, explosao: [0, 0, 0] });
  const geos: Geometria[] = [
    ...[...geometriaTrem(), ...geometriaFreioD(), ...geometriaEletrica()].filter((g) => CONTEXTO.has(g.id)).map(ctx),
    ...geometriaInjecao(),
  ];
  for (const g of geos) {
    const grupo = new THREE.Group();
    const mats: THREE.MeshStandardMaterial[] = [];
    for (const f of g.formas) {
      const mat = new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55, transparent: true, opacity: g.contexto ? 0.12 : 1, side: THREE.DoubleSide });
      mats.push(mat);
      const m = malha(f, mat);
      m.userData.peca = g.id;
      m.userData.p0 = m.position.clone(); m.userData.q0 = m.quaternion.clone();
      grupo.add(m);
    }
    cena.add(grupo);
    itens.set(g.id, { g, grupo, mats, extra: new THREE.Vector3(), off: new THREE.Vector3() });
  }
  const tr = refTrem();
  const b0 = bielaEm(tr, 0);
  const dir0 = v3(unit(sub(b0.pino, b0.moente)));

  // Pulsos: gasolina pela mangueira (contínua), ar pelo duto da caixa (na admissão) e o jato do injetor (na admissão).
  interface Pulso { m: THREE.Mesh; curva: THREE.Curve<THREE.Vector3>; fase: number; trecho: string; tipo: 'gasolina' | 'ar' }
  const pulsos: Pulso[] = [];
  const pulsar = (id: string, i: number, tipo: Pulso['tipo'], cor: number, n: number, raio: number) => {
    const curva = itens.get(id)!.grupo.children[i].userData.curva as THREE.CatmullRomCurve3;
    for (let k = 0; k < n; k++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(raio, 12, 8), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.85 }));
      cena.add(m); pulsos.push({ m, curva, fase: k / n, trecho: id, tipo });
    }
  };
  pulsar('injecao.mangueira_combustivel', 0, 'gasolina', 0xffb020, 10, 0.0055);
  pulsar('injecao.caixa_filtro_ar', 2, 'ar', 0x9fd8ff, 8, 0.009);
  // Jato: gotas do bico do injetor até a janela de admissão.
  const bico = soma(r.injetor, esc(r.eixoInjetor, 0.036));
  const jatoCurva = new THREE.LineCurve3(v3(bico), v3(soma(r.janela, esc(r.d, 0.004))));
  const gotas: { m: THREE.Mesh; fase: number; desvio: THREE.Vector3 }[] = [];
  for (let k = 0; k < 14; k++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.0025, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc94a }));
    cena.add(m);
    gotas.push({ m, fase: k / 14, desvio: new THREE.Vector3((Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.012) });
  }

  const VISTAS: Record<string, () => [V3, V3]> = {
    direita: () => [[0.72, 0, 0.7], [0.05, -1.9, 0.35]],
    esquerda: () => [[0.72, 0, 0.7], [0.05, 1.9, 0.35]],
    admissao: () => [r.corpo, [-0.05, -0.5, 0.22]],
    tanque: () => [r.flange, [0.15, -0.6, -0.25]],
    cima: () => [[0.72, 0, 0.7], [0.0, -0.05, 1.6]],
  };
  const irPara = (k: string) => { const [a, d] = VISTAS[k](); focoAlvo = null; ctl.target.copy(v3(a)); camera.position.copy(v3(soma(a, d))); };
  irPara('direita');

  // ---------- Modelo da E019 (moto testada pela Autocar) e as contas da página ----------
  const e = entradaConsumo();
  const ea = entradaAceleracao(configTeste());
  const Vd = (Math.PI / 4) * valor('motor.diametro') ** 2 * valor('motor.curso');
  const afr = valor('combustivel.estequiometrica');
  const vazaoBomba = valor('injecao.bomba_volume_10s') / 10;           // m³/s, bomba livre (teste de 10 s)
  const pressao = valor('injecao.bomba_pressao');
  const tanqueL = valor('moto.tanque') * 1000;
  const estado = { kmh: Math.round(e.v * 3.6), marcha: 6, litros: tanqueL, lenta: 40, explosao: 0, isolar: 'tudo', nomes: true, selecionada: 'injecao.injetor' };
  function agora() {
    const v = estado.kmh / 3.6;
    const p = CS.ponto(e, v);
    const vazao = v / p.economia;                                      // m³/s de gasolina
    const w = (v / ea.trem.raioRoda) * reducaoTotal(ea.trem, estado.marcha);
    const ciclos = w / (4 * Math.PI);                                  // 4 tempos: 1 injeção a cada 2 voltas
    const porCiclo = vazao / ciclos;                                   // m³ de gasolina por ciclo
    const arCiclo = afr * porCiclo * e.rhoComb;                        // kg de ar por ciclo (mistura estequiométrica)
    const enchimento = arCiclo / (e.rho * Vd);
    const autonomia = (estado.litros / 1000) * p.economia;              // m
    return { v, p, vazao, w, rpm: (w * 30) / Math.PI, ciclos, porCiclo, arCiclo, enchimento, autonomia, corte: w >= ea.omegaLimite };
  }

  // ---------- Controles ----------
  const form = h('form', { class: 'controles' });
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void) => {
    const lab = h('label'); const out = h('output');
    lab.append(h('span', {}, rot), out);
    const i = document.createElement('input');
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo), value: String(v) });
    const m = () => { out.textContent = fmt(Number(i.value)); };
    i.addEventListener('input', () => { m(); aoMudar(Number(i.value)); });
    lab.append(i); form.append(lab); m();
  };
  slider('Velocidade constante (modelo da E019)', 50, 130, 1, estado.kmh, (x) => `${num(x, 0)} km/h`, (x) => { estado.kmh = x; atualizar(); });
  slider('Gasolina no tanque', 0, tanqueL, 0.5, estado.litros, (x) => `${num(x, 1)} L`, (x) => { estado.litros = x; atualizar(); });
  slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.explosao = x; });
  const escolha = (rot: string, opcoes: [string, string][], aoMudar: (v: string) => void, inicial?: string) => {
    const s = document.createElement('select');
    s.innerHTML = opcoes.map(([v, t]) => `<option value="${v}" ${v === inicial ? 'selected' : ''}>${t}</option>`).join('');
    s.addEventListener('change', () => aoMudar(s.value));
    const lab = h('label', { class: 'escolha' }); lab.append(h('span', {}, rot), s); form.append(lab);
  };
  escolha('Marcha (define a rotação)', [['6', '6ª'], ['5', '5ª'], ['4', '4ª']], (v) => { estado.marcha = Number(v); atualizar(); }, '6');
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void) => {
    const lab = h('label', { class: 'marca' });
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = v;
    i.addEventListener('change', () => aoMudar(i.checked));
    lab.append(i, h('span', {}, rot)); form.append(lab);
  };
  marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  escolha('De onde olhar', [['direita', 'Vista: lado direito'], ['esquerda', 'Vista: lado esquerdo'], ['admissao', 'Vista: corpo de borboleta e injetor'], ['tanque', 'Vista: bomba no fundo do tanque'], ['cima', 'Vista: de cima']], irPara);
  escolha('Câmera lenta (o giro e o jato; as contas seguem a rotação real)', [['40', '40 vezes mais devagar'], ['10', '10 vezes'], ['200', '200 vezes']], (v) => { estado.lenta = Number(v); }, '40');
  escolha('O que ver', [['tudo', 'Mostrar tudo'], ['gasolina', 'Isolar: o caminho da gasolina'], ['ar', 'Isolar: o caminho do ar'], ['comando', 'Isolar: sensores, ECU e comando'], ['evap', 'Isolar: EVAP (vapor do tanque)']], (v) => { estado.isolar = v; aplicarVisual(); });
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
    + `<figure><img loading="lazy" src="${base}pecas/injecao-localizacao.jpg" alt="Localização das peças do sistema de combustível"><figcaption>Manual de serviço da Pulsar 200 NS FI ABS, cap. 5 (p. 46 impressa): injetor, TMAP, TPS, motor de passo e sensor de ângulo no meio da moto, entre o tanque e o banco. Daqui saiu a posição da admissão e da caixa do filtro (lida a olho, sem escala). <code>manuais/Manual de Servicio Pulsar 200 NS FI ABS.pdf</code></figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}pecas/injecao-sensores-atuadores.jpg" alt="Sensores e atuadores do EMS"><figcaption>Mesmo manual: entradas e saídas da ECU (relé principal, motor de passo, injetor, TMAP, TPS, bomba, bobinas). Daqui saíram as ligações de sinal.</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}pecas/injecao-bomba-aisan.jpg" alt="Bomba Aisan e filtro de sucção"><figcaption>Nota de treinamento da Pulsar NS200 FI ABS USD (p. 52–55): o módulo Aisan com a flange, a junta e o filtro de sucção que passou a ser trocável. Daqui saiu a forma do módulo (sem escala). <code>manuais/Training Notes pulsar ns200.pdf</code></figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}pecas/injecao-evap.jpg" alt="Esquema do EVAP"><figcaption>Mesma nota (p. 56): tanque → conector Y (com dreno) → cânister → válvula de purga → corpo de borboleta.</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p20-filtro-ar.jpg" alt="Catálogo de peças, prancha 20"><figcaption>Catálogo de peças NS200 (BS IV, carburada), prancha 20: caixa do filtro de ar (JL 5810 00), com o snorkel (5) e o duto de saída (14).</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p19-carburador.jpg" alt="Catálogo de peças, prancha 19"><figcaption>Prancha 19: o carburador que a injeção substituiu, com a luva de borracha (3) e o TPS (17).</figcaption></figure>`
    + '</div>';
  visual.append(refs);

  const GASOLINA = new Set(['injecao.tela_bomba', 'injecao.bomba', 'injecao.mangueira_combustivel', 'injecao.injetor', 'injecao.boia']);
  const AR = new Set(['injecao.caixa_filtro_ar', 'injecao.corpo_borboleta', 'injecao.borboleta', 'injecao.motor_passo', 'injecao.coletor', 'injecao.injetor']);
  const COMANDO = new Set(['injecao.ecu', 'injecao.tps', 'injecao.tmap', 'injecao.injetor', 'injecao.motor_passo', 'injecao.borboleta', 'injecao.cabo_acelerador', 'injecao.bomba']);
  const EVAP = new Set(['injecao.canister', 'injecao.valvula_purga', 'injecao.corpo_borboleta']);

  const mm3 = (m3: number) => `${num(m3 * 1e9, 1)} mm³`;
  const mlmin = (m3s: number) => `${num(m3s * 6e7, 1)} ml/min`;
  function valorDaPeca(id: string): string | null {
    const a = agora();
    switch (id) {
      case 'injecao.injetor': return `abre ${num(a.ciclos, 1)} vezes por segundo e solta ${mm3(a.porCiclo)} de gasolina por ciclo (${mlmin(a.vazao)}); a ECU faz isso abrindo a agulha de 1,5 a 10 ms por ciclo`;
      case 'injecao.bomba': return `entrega até ${mlmin(vazaoBomba)} livre (teste de 10 s) a ${num(pressao / 1e5, 1)} bar; o motor queima ${mlmin(a.vazao)}, ${num(vazaoBomba / a.vazao, 0)} vezes menos. O regulador do módulo devolve o resto ao tanque`;
      case 'injecao.mangueira_combustivel': return `${mlmin(a.vazao)} a ${num(pressao / 1e5, 1)} bar (linha pressurizada mesmo com o motor desligado)`;
      case 'injecao.tela_bomba': return estado.litros < 3 ? 'menos de 3 L no tanque: o manual pede para não rodar assim (a bomba é arrefecida pela gasolina)' : 'submersa: a bomba está arrefecida pela gasolina';
      case 'injecao.boia': return `${num(estado.litros, 1)} L de ${num(tanqueL, 0)} L: autonomia de ~${num(a.autonomia / 1000, 0)} km a ${num(estado.kmh, 0)} km/h (E019)`;
      case 'injecao.corpo_borboleta': case 'injecao.tmap': return `ar por ciclo: ${num(a.arCiclo * 1e6, 0)} mg, ${num(a.enchimento * 100, 0)} % do que cabe no cilindro com ar a ${num(e.rho, 2)} kg/m³`;
      case 'injecao.borboleta': return `desenhada a ${num(Math.min(1, a.enchimento) * 80, 0)}° (proporcional ao enchimento: desenho, não modelo da borboleta)`;
      case 'injecao.tps': return '0,49 V fechada, 4,48 V toda aberta (nota de treinamento da FI); a E019 não modela o ângulo';
      case 'injecao.ecu': return `${num(a.rpm, 0)} rpm em ${estado.marcha}ª: ${num(a.ciclos, 1)} injeções por segundo`;
      case 'injecao.caixa_filtro_ar': return `${num((a.arCiclo * a.ciclos) / e.rho * 60000, 0)} L de ar por minuto`;
      default: return null;
    }
  }

  function atualizar() {
    const a = agora();
    const linhas: [string, string][] = [
      ['Rotação', `${num(a.rpm, 0)} rpm em ${estado.marcha}ª` + (a.corte ? ' <span style="color:var(--erro)">(acima do corte: troque de marcha)</span>' : '')],
      ['Potência pedida ao motor (E019)', `${num(a.p.potencia / 1000, 1)} kW`],
      ['Consumo (E019)', `${num(a.p.economia / 1e6, 1)} km/l · ${mlmin(a.vazao)}`],
      ['Gasolina por ciclo (injetor)', `${mm3(a.porCiclo)} (${num(a.porCiclo * e.rhoComb * 1e6, 1)} mg)`],
      ['Ar por ciclo, mistura estequiométrica', `${num(a.arCiclo * 1e6, 0)} mg = ${num(a.enchimento * 100, 0)} % do cilindro cheio`],
      ['Bomba livre × o que o motor queima', `${mlmin(vazaoBomba)} × ${mlmin(a.vazao)} (${num(vazaoBomba / a.vazao, 0)} vezes)`],
      ['Autonomia com o que tem no tanque', estado.litros < 3 ? `<span style="color:var(--erro)">${num(a.autonomia / 1000, 0)} km (menos de 3 L: abasteça)</span>` : `${num(a.autonomia / 1000, 0)} km`],
    ];
    leit.innerHTML = linhas.map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('');
    legenda.textContent = `A ${num(estado.kmh, 0)} km/h em ${estado.marcha}ª o motor gira a ${num(a.rpm, 0)} rpm e pede ${num(a.p.potencia / 1000, 1)} kW. `
      + `O injetor solta ${mm3(a.porCiclo)} de gasolina a cada 2 voltas, e o cilindro aspira ${num(a.enchimento * 100, 0)} % do ar que caberia (${a.enchimento < 0.85 ? 'carga parcial: a borboleta estrangula a admissão' : 'perto da carga plena'}).`;
    mostrarFicha();
  }

  function aplicarVisual() {
    for (const [id, it] of itens) {
      let fantasma = it.g.contexto === true;
      if (estado.isolar === 'gasolina') fantasma ||= !GASOLINA.has(id);
      else if (estado.isolar === 'ar') fantasma ||= !AR.has(id);
      else if (estado.isolar === 'comando') fantasma ||= !COMANDO.has(id);
      else if (estado.isolar === 'evap') fantasma ||= !EVAP.has(id);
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

  const GRANDES = new Set(['injecao.bomba', 'injecao.injetor', 'injecao.corpo_borboleta', 'injecao.caixa_filtro_ar', 'injecao.ecu', 'injecao.boia', 'injecao.canister', 'injecao.mangueira_combustivel']);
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
    const hit = ray.intersectObjects(alvos, true)[0];
    if (hit) selecionar(hit.object.userData.peca);
  });
  renderer.domElement.addEventListener('dblclick', () => {
    const it = itens.get(estado.selecionada)!;
    focoAlvo = v3(it.g.rotulo).add(it.off);
  });

  // ---------- Laço ----------
  const giro = new THREE.Quaternion();
  let theta = 0;
  let abertura = 0;
  let t0 = performance.now();
  const ZERO = new THREE.Vector3(), Q0 = new THREE.Quaternion();
  const VAZAO_REF = 1e-5 / 60;                               // 10 ml/min: velocidade de referência dos pulsos
  function quadro(ms: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.max(0, Math.min((ms - t0) / 1000, 0.1)); t0 = ms;
    const w = palco.clientWidth, hh = palco.clientHeight;
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(hh * renderer.getPixelRatio())) {
      renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix();
    }
    const a = agora();
    theta += (a.w / estado.lenta) * dt;
    const b = bielaEm(tr, theta);
    // Fase do ciclo de 4 tempos (θ = 0 no PMS do começo da admissão): admissão de 0 a π.
    const fase = ((theta % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI);
    const admitindo = fase < Math.PI;
    abertura += (Math.min(1, a.enchimento) * ABERTURA_MAX - abertura) * Math.min(1, dt * 4);
    for (const [id, it] of itens) {
      const alvoPos = v3(esc(it.g.explosao, estado.explosao)).add(it.extra);
      it.off.lerp(alvoPos, Math.min(1, dt * 8));
      if (id === 'motor.virabrequim' || id === 'eletrica.rotor') girarEmYMoto(it.grupo, tr.virabrequim, theta, ZERO, Q0, it.off);
      else if (id === 'injecao.borboleta') girarEmYMoto(it.grupo, r.corpo, -abertura, ZERO, Q0, it.off);
      else if (id === 'injecao.boia') {
        // Base parada; braço e boia giram em volta do pivô com o nível.
        const ang = anguloBoia(r, estado.litros / tanqueL);
        it.grupo.children.forEach((m, i) => { if (i > 0) girarEmYMoto(m, r.pivoBoia, ang, m.userData.p0, m.userData.q0); });
        it.grupo.position.copy(it.off);
      } else if (id === 'motor.pistao') it.grupo.position.copy(v3(sub(b.pino, b0.pino))).add(it.off);
      else if (id === 'motor.biela') {
        giro.setFromUnitVectors(dir0, v3(unit(sub(b.pino, b.moente))));
        it.grupo.quaternion.copy(giro);
        it.grupo.position.copy(v3(b.moente).sub(v3(b0.moente).applyQuaternion(giro))).add(it.off);
      } else it.grupo.position.copy(it.off);
    }
    for (const p of pulsos) {
      const vel = p.tipo === 'gasolina' ? 0.025 * (a.vazao / VAZAO_REF) : (admitindo ? 2.2 : 0.15) * (40 / estado.lenta) * (a.w / 600);
      p.fase = (((p.fase + dt * Math.min(vel, 3)) % 1) + 1) % 1;
      p.m.position.copy(p.curva.getPointAt(p.fase)).add(itens.get(p.trecho)!.off);
      p.m.visible = itens.get(p.trecho)!.mats[0].opacity > 0.5 && (p.tipo === 'gasolina' ? estado.litros > 0 : true);
    }
    const offInj = itens.get('injecao.injetor')!.off;
    const jatoVisivel = admitindo && fase < 0.8 * Math.PI && estado.explosao < 0.05 && itens.get('injecao.injetor')!.mats[0].opacity > 0.5 && estado.litros > 0;
    for (const gt of gotas) {
      gt.fase = (gt.fase + dt * 3 * (40 / estado.lenta) * (a.w / 600)) % 1;
      gt.m.position.copy(jatoCurva.getPointAt(gt.fase)).addScaledVector(gt.desvio, gt.fase).add(offInj);
      gt.m.visible = jatoVisivel;
    }
    itens.get('injecao.injetor')!.mats[0].emissive.set(jatoVisivel ? 0x335522 : estado.selecionada === 'injecao.injetor' ? 0x553311 : 0x000000);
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
