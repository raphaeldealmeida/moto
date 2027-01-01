// F5 · Injeção no lugar, em 3D (P10.5): os caminhos da gasolina (tela → bomba no tanque → mangueira de alta pressão →
// injetor) e do ar (caixa do filtro → corpo de borboleta → luva → cabeçote), com o combustível que a E019 pede na
// velocidade escolhida, convertido em vazão, gasolina por ciclo e ar por ciclo (enchimento do cilindro); a boia segue o
// nível do tanque e a autonomia vem do km/l da E019. Vista explodida reversível, isolamento, ficha de cada peça e os
// procedimentos do manual (corpo de borboleta, injetor, bomba).
// O contexto (carcaça, cilindro, pistão, virabrequim, tanque, bateria e rotor do magneto) vem das outras páginas.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from './leitor-glb';
import * as CS from '../modelos/consumo';
import { reducaoTotal } from '../modelos/trem';
import { configTeste, entradaAceleracao, entradaConsumo, valor } from '../parametros';
import { geometriaEletrica } from '../pecas/eletrica';
import { esc, geometriaFreioD, soma, sub, unit, type Geometria, type V3 } from '../pecas/freio-d';
import { anguloBoia, geometriaInjecao, refInjecao } from '../pecas/injecao';
import { geometriaDaMalha } from '../pecas/simples-da-malha';
import { bielaEm, geometriaTrem, refTrem } from '../pecas/trem-forca';
import { peca } from '../pecas/grafo';
import { ABERTURA_MAX as GRAUS_MAX, CAMINHOS, caminhoCabo, COR_GAS, COTAS_INJ, CURSO, doMotor, gota, grausPorMs, INDICE_MOLA_INJ, inicioJato, KMH_MAX, KMH_MIN, movimento, noInjetor, PARTES_INJ, posMolaInj, poseInj, regime, tempoDoCiclo, VALVULAS, VAZAO_ABERTO, type ArquivoInj, type P3, type Regime } from '../pecas/inj-viva';
import { h, num } from './comum';
import { cortar, materialDeCorte, passeio, seta } from './mecanismo';
import { girarEmYMoto, malha, mostrarFicha as ficharPeca, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'A 80 km/h em 6ª, quantos milímetros cúbicos de gasolina o injetor solta a cada ciclo? (Uma gota d\'água tem uns 50 mm³.)',
  'A bomba entrega 110 ml em 10 s. Quantas vezes isso é o que o motor queima em estrada? Para onde vai o resto?',
  'Em cruzeiro a 80 km/h, o cilindro enche quanto do seu volume de ar? A borboleta está mais perto de fechada ou de aberta?',
];
const CONTEXTO = new Set(['motor.carcaca', 'motor.cilindro', 'motor.virabrequim', 'motor.pistao', 'motor.biela', 'eletrica.bateria', 'eletrica.rotor']);
const ABERTURA_MAX = (80 * Math.PI) / 180;           // borboleta toda aberta (desenho)

export function montarF5Inj(el: HTMLElement, arg = '') {
  if (arg.toLowerCase() === 'dentro') return montarDentro(el);
  el.append(h('h2', {}, 'Injeção no lugar, em 3D'));
  const conv = h('p'); conv.innerHTML = '<a class="convite" style="display:inline-block;text-decoration:none" href="#F5-INJ/dentro">Ver a injeção por dentro, em 6 passos</a>'; el.append(conv);
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/E019-consumo-na-estrada.md</code>, seção do 3D):<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Geometria <strong>gerada a partir dos fatos</strong> (nível L1): formas simples, nada medido. '
    + 'O arranjo vem do manual de serviço da FI ABS (localização das peças e remoção do tanque, do corpo de borboleta e do injetor; o injetor fica no corpo de borboleta, depois do disco, com a polia do cabo e o motor de passo à esquerda e o TPS à direita), da nota de treinamento da FI USD (módulo da bomba Aisan e esquema do EVAP) e das pranchas 19 e 20 do catálogo da carburada. '
    + 'O furo da borboleta (Ø33 mm, como o carburador da carburada), a flange da bomba e as posições são suposições; a bomba da UG2 é a AA201375 (catálogo UG2, prancha 41); a JL171856 é a da versão anterior. '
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
    ...geometriaDaMalha().filter((g) => g.id === 'u41.1').map((g) => ctx({ ...g, id: 'quadro.tanque' })),   // as formas simples do tanque da UG2, onde a bomba fica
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
  for (const trecho of [1, 0]) pulsar('injecao.mangueira_combustivel', trecho, 'gasolina', 0xffb020, 6, 0.0055);   // da bomba ao filtro, e dele ao injetor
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

  const GASOLINA = new Set(['injecao.tela_bomba', 'injecao.bomba', 'injecao.mangueira_combustivel', 'injecao.filtro_gasolina', 'injecao.injetor', 'injecao.boia']);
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

// ---------- A injeção por dentro (P45): peças das fotos, corte, ciclo em câmera lenta e passeio em 6 passos ----------
const PERGUNTAS_DENTRO = [
  'Você gira o acelerador. O que abre primeiro: a passagem do ar ou a da gasolina?',
  'A gasolina chega ao injetor sempre com a mesma pressão. Como o injetor solta mais ou menos gasolina?',
  'Quantas vezes o injetor abre enquanto o virabrequim dá duas voltas?',
];
const LENTA = 100, COR_AR = 0x2f8fd8, COR_SOLTA = 0xc98a00, COR_PRESSAO = 0xe8590c, PARADA = KMH_MIN - 1;
type VerInj = 'tudo' | 'injetor' | 'corpo' | 'bomba';

function montarDentro(el: HTMLElement) {
  el.append(h('h2', {}, 'Injeção por dentro'));
  const topo = h('p'), convite = document.createElement('button'); convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Fazer o passeio em 6 passos';
  topo.append(convite); const volta0 = h('span', { class: 'nota' }); volta0.innerHTML = ' ou veja <a href="#F5-INJ">a injeção na moto inteira</a>.'; topo.append(volta0); el.append(topo);
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Tente responder antes de mexer</strong>:<ol>${PERGUNTAS_DENTRO.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">As peças foram modeladas a partir das fotos e do corte do injetor que estão no manual de serviço. <strong>Nada foi medido na moto</strong>. A gasolina e o ar por ciclo vêm da conta da <a href="#E019">E019</a>; os tempos do injetor dependem de uma vazão suposta. Arraste para girar, role para aproximar.</p>';
  el.append(av);
  const grade = h('div', { class: 'grade f5' }), visual = h('div', { class: 'visual' }), lado = h('div', { class: 'lado' }), palco = h('div', { class: 'palco3d' });
  const rotulos = h('div', { class: 'rotulos3d guia' }), giros = h('div', { class: 'giros' }), comando = h('div', { class: 'comando3d' });
  palco.append(rotulos, giros); visual.append(palco, comando); grade.append(visual, lado); el.append(grade);

  // ---------- Cena (a origem é o eixo da borboleta; X para a frente, Y para cima, Z para o lado direito; em metros) ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.localClippingEnabled = true;
  palco.prepend(renderer.domElement);
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.02, 10), ctl = new OrbitControls(camera, renderer.domElement); ctl.enableDamping = true;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x5a6474, 2.1));
  const sol = new THREE.DirectionalLight(0xffffff, 2.3); sol.position.set(0.6, 1.4, 1.6); cena.add(sol);
  const luz2 = new THREE.DirectionalLight(0xffffff, 1.4); luz2.position.set(-1, 0.5, -1); cena.add(luz2);
  const V = (q: P3) => new THREE.Vector3(q[0] / 1000, q[1] / 1000, q[2] / 1000);

  interface Viva { nome: string; m: THREE.Mesh; mat: THREE.MeshStandardMaterial }
  const vivas = new Map<string, Viva>(), RISCO = new Set(['inj_sede', 'inj_nucleo', 'inj_carcaca', 'adaptador', 'motor_passo', 'luva', 'bomba_carcaca', 'pistao', 'placa_bomba']);
  const guardar = (nome: string, geo: THREE.BufferGeometry) => {
    const p = PARTES_INJ[nome], mat = materialDeCorte(p.cor, { metalness: p.gas || p.borracha ? 0 : 0.2, roughness: p.borracha ? 0.85 : 0.5 }, RISCO.has(nome) ? -1 : 1);
    if (p.gas) (mat.userData.secao as THREE.Color).set(p.cor);
    if (p.borracha) (mat.userData.secao as THREE.Color).set(0x4a4e55);
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; cena.add(m); vivas.set(nome, { nome, m, mat });
  };
  for (const a of ['injetor', 'corpo', 'bomba', 'motor'] as ArquivoInj[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/inj-${a}.glb`, (g) => {
    g.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES_INJ[o.name]) guardar(o.name, o.geometry as THREE.BufferGeometry); }); aplicar();
  });
  // Mola da agulha: refeita quando a agulha anda.
  const geoMola = new THREE.BufferGeometry(), molaAt = new THREE.BufferAttribute(posMolaInj(0).map((x) => x / 1000), 3); geoMola.setAttribute('position', molaAt); geoMola.setIndex(INDICE_MOLA_INJ); geoMola.computeVertexNormals(); guardar('inj_mola', geoMola);
  // Cabo do acelerador: refeito quando a borboleta gira.
  const cabo = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: 0x1d9a5a, metalness: 0.1, roughness: 0.5 })), ponta = new THREE.Mesh(new THREE.SphereGeometry(0.0019, 16, 12), cabo.material); cabo.frustumCulled = false; cena.add(cabo, ponta);
  const poeCabo = (graus: number) => { const c = caminhoCabo(graus).map(V); cabo.geometry.dispose(); cabo.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 60, 0.0009, 8); ponta.position.copy(c[c.length - 1]); };
  // Gasolina no tanque, transparente, atrás do corte.
  const nivel = new THREE.Mesh(new THREE.BoxGeometry(0.211, 0.046, 0.054), new THREE.MeshBasicMaterial({ color: COR_GAS.solta, transparent: true, opacity: 0.38, depthWrite: false })); nivel.position.copy(V([-6, 198.5, -28])); nivel.renderOrder = 6; cena.add(nivel);
  // Gotas do jato.
  const GOTAS = 260, gotas = Array.from({ length: GOTAS }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0011, 10, 8), new THREE.MeshBasicMaterial({ color: COR_PRESSAO })); cena.add(m); return m; });

  // ---------- Setas que andam: cada caminho leva uma fila de pontas na direção do movimento ----------
  interface Fila { nome: string; curva: THREE.CatmullRomCurve3; m: THREE.Mesh[]; L: number; f: number; tipo: 'ar' | 'gas' | 'sinal' }
  const filas: Fila[] = [];
  const fila = (nome: string, tipo: Fila['tipo'], pts: P3[], cor: number, passo: number, tam: number) => {
    const curva = new THREE.CatmullRomCurve3(pts.map(V)), L = curva.getLength(), n = Math.max(1, Math.round((L * 1000) / passo));
    const mat = new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true }), borda = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true });
    const m = Array.from({ length: n }, () => { const c = new THREE.Mesh(new THREE.ConeGeometry(tam / 1000, (2.4 * tam) / 1000, 20), mat), b = new THREE.Mesh(new THREE.ConeGeometry((1.4 * tam) / 1000, (3.3 * tam) / 1000, 20), borda); b.renderOrder = 13; c.renderOrder = 14; c.add(b); cena.add(c); return c; });
    filas.push({ nome, tipo, curva, m, L, f: 0 });
  };
  for (const k of ['entrada', 'porCima', 'porBaixo', 'duto', 'cilindro']) fila(k, 'ar', CAMINHOS[k], COR_AR, 17, 3);
  fila('desvio', 'ar', CAMINHOS.desvio, COR_AR, 11, 1.7);
  for (const k of ['tela', 'volta']) fila(k, 'gas', CAMINHOS[k], COR_SOLTA, 15, 2.6);
  for (const k of ['bomba', 'desce', 'regula']) fila(k, 'gas', CAMINHOS[k], COR_PRESSAO, 14, 2.1);
  fila('mangueira', 'gas', CAMINHOS.mangueira, COR_PRESSAO, 21, 3.2); fila('injetor', 'gas', CAMINHOS.injetor, COR_PRESSAO, 8, 1.1);
  fila('puxaCabo', 'gas', [[0, 24, -49.5], [14, 24, -49.5], [28, 24, -49.5]], 0x1d7a4a, 13, 2.6);

  // Fios de sinal: roxo do sensor para a central; vermelho da central para o injetor, aceso só enquanto ela manda abrir.
  const SINAIS: [string, P3[]][] = [['borboleta', [[0, -34, 44], [30, -20, 80], [100, 40, 70], [128, 80, 6]]], ['ar', [[-14, 42, 30], [20, 70, 44], [90, 84, 30], [130, 80, 2]]], ['temperatura', [doMotor([42, -15, 34]), [40, 0, 60], [90, 54, 60], [136, 80, 4]]],
    ['virabrequim', [[42, -98, 0], [90, -112, -10], [196, -84, -20], [226, 0, -10], [214, 60, 0], [178, 80, 0]]], ['oxigenio', [doMotor([195, 44, 0]), doMotor([197, 58, 4]), [184, 104, 4], [172, 92, 0]]]];
  const COR_SINAL = 0x7a4fd0, COR_MANDA = 0xd6281e, fios: THREE.Mesh[] = [];
  const fio = (pts: P3[], cor: number) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), 48, 0.00075, 8), new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true, opacity: 0.85 })); m.renderOrder = 7; cena.add(m); return m; };
  for (const [k, pts] of SINAIS) { fios.push(fio(pts, COR_SINAL)); fila(`s-${k}`, 'sinal', pts, COR_SINAL, 46, 2.2); }
  const MANDA: P3[] = [[136, 80, -4], [100, 74, -8], [50, 72, -4], noInjetor(33, 21)], fioManda = fio(MANDA, COR_MANDA); fila('manda', 'sinal', MANDA, COR_MANDA, 26, 2.8);
  // Forças na agulha: a mola empurra para baixo, a bobina puxa para cima.
  const fMola = seta(V(noInjetor(20.5, 0, 6)), V(noInjetor(10, 0, 6)), 0.0007, 0xb0122a), fBobina = seta(V(noInjetor(8, 0, 6)), V(noInjetor(21, 0, 6)), 0.0011, 0x0a7a4a); cena.add(fMola, fBobina);

  const AR = ['entrada', 'porCima', 'porBaixo', 'duto', 'cilindro'], BOMBA = ['tela', 'bomba', 'desce', 'regula', 'volta', 'mangueira'];
  const SETAS_GERAL = [...AR, 'tela', 'mangueira'], SETAS_CORPO = [...AR.slice(0, 4), 'desvio', 'puxaCabo', 'manda', ...SINAIS.map(([k]) => `s-${k}`)];

  // ---------- Estado e controles ----------
  const estado = { kmh: PARADA, alvo: PARADA, girar: true, fase: 200, ex: 0, exAlvo: 0, corte: true, ver: 'tudo' as VerInj, nomes: true, setas: SETAS_GERAL, modo: 'geral', grafico: false, cartao: 'ciclo' as 'ciclo' | 'borboleta' | 'nada', ciclo: null as [number, number] | null, espera: 5 };
  const reg = (): Regime => regime(estado.kmh < KMH_MIN ? 0 : Math.round(estado.kmh));
  const form = h('form', { class: 'controles' }); form.addEventListener('submit', (e) => e.preventDefault());
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void, onde: HTMLElement) => {
    const lab = h('label'), out = h('output'), i = document.createElement('input'); lab.append(h('span', {}, rot), out, i);
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo) }); i.value = String(v);
    const mostra = () => { out.textContent = fmt(Number(i.value)); }; i.addEventListener('input', () => { mostra(); aoMudar(Number(i.value)); }); onde.append(lab); mostra();
    return (x: number) => { i.value = String(x); mostra(); };
  };
  const poeKmh = slider('Velocidade mantida, em 6ª marcha (no começo do controle: marcha lenta)', PARADA, KMH_MAX, 1, PARADA, (x) => (x < KMH_MIN ? 'motor ligado, em marcha lenta' : `${num(x, 0)} km/h`), (x) => { estado.kmh = estado.alvo = x; estado.ciclo = null; }, comando);
  const poeFase = slider('Momento do ciclo (duas voltas do virabrequim)', 0, 720, 1, 200, (x) => tempoDoCiclo(x), (x) => { estado.fase = x; estado.girar = false; poeGirar(false); }, comando);
  const marca = (rot: string, v: boolean, f: (x: boolean) => void, onde: HTMLElement) => { const lab = h('label', { class: 'marca' }), i = document.createElement('input'); i.type = 'checkbox'; i.checked = v; i.addEventListener('change', () => f(i.checked)); lab.append(i, h('span', {}, rot)); onde.append(lab); return (x: boolean) => { i.checked = x; }; };
  const poeGirar = marca('Motor girando', true, (x) => { estado.girar = x; }, comando);
  const frase = h('p', { class: 'frase' }); comando.append(frase);
  const poeEx = slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.exAlvo = x; estado.corte = x === 0; poeCorte(estado.corte); estado.modo = x > 0 ? (estado.ver === 'injetor' ? 'aberta' : 'tudoAberto') : 'geral'; irPara(x > 0 ? estado.modo : casa()); aplicar(); }, form);
  marca('Nomes das peças', true, (x) => { estado.nomes = x; }, form);
  const poeCorte = marca('Cortar ao meio', true, (x) => { estado.corte = x; if (x) { estado.exAlvo = 0; poeEx(0); if (estado.modo.toLowerCase().includes('abert')) estado.modo = 'geral'; } aplicar(); }, form);
  const casa = () => ({ tudo: 'geral', injetor: 'injetor', corpo: 'corpo', bomba: 'bomba' })[estado.ver];
  const selVer = (() => { const lab = h('label', { class: 'escolha' }), s = document.createElement('select'); s.innerHTML = [['tudo', 'Tudo'], ['injetor', 'Só o injetor'], ['corpo', 'Borboleta, sensores e central'], ['bomba', 'Bomba no tanque']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => { estado.ver = s.value as VerInj; estado.exAlvo = 0; poeEx(0); estado.corte = estado.ver !== 'corpo'; poeCorte(estado.corte); estado.modo = casa(); estado.setas = { tudo: SETAS_GERAL, injetor: ['injetor'], corpo: SETAS_CORPO, bomba: BOMBA }[estado.ver]; irPara(casa()); aplicar(); }); lab.append(h('span', {}, 'O que ver'), s); form.append(lab); return s; })();
  lado.append(form);
  const leit = h('dl', { class: 'leituras f5' }); lado.append(leit);
  const liga = h('p', { class: 'nota' }); liga.innerHTML = 'Fichas: <a href="#CAT/injecao.injetor">injetor</a>, <a href="#CAT/injecao.corpo_borboleta">corpo de borboleta</a>, <a href="#CAT/injecao.bomba">bomba</a>.'; lado.append(liga);

  // ---------- Vistas: [para onde olha, de onde] em mm; a terceira medida é a largura que precisa caber ----------
  const VISTAS: Record<string, [P3, P3, number]> = {
    geral: [[46, 54, -20], [70, 90, 960], 350], geralEmPe: [[52, 58, -20], [70, 90, 960], 345], tudoAberto: [[40, 175, -20], [-480, 290, 1370], 600], aberta: [[-24, 88, 0], [58, 50, 345], 185], bomba: [[-2, 112, -10], [60, 70, 690], 245], injetor: [[3, 31, 0], [14, 12, 200], 74],
    corpo: [[78, -12, 0], [-440, 156, -420], 284], grafico: [[80, -40, -10], [30, 40, 640], 215], graficoEmPe: [[84, -36, -10], [40, 60, 700], 238],
  };
  let camAlvo: { alvo: THREE.Vector3; pos: THREE.Vector3 } | null = null, vistaAtual = 'geral';
  const irPara = (x: string, ja = false) => {
    vistaAtual = x; const asp = palco.clientWidth / Math.max(1, palco.clientHeight), [a, d, larg] = VISTAS[asp < 1 && VISTAS[`${x}EmPe`] ? `${x}EmPe` : x];
    const k = Math.max(1, larg / (2 * Math.hypot(...d) * Math.tan((15 * Math.PI) / 180) * asp)), alvo = V(a);
    camAlvo = { alvo, pos: alvo.clone().add(V([d[0] * k, d[1] * k, d[2] * k])) };
    if (ja) { ctl.target.copy(camAlvo.alvo); camera.position.copy(camAlvo.pos); camAlvo = null; }
  };
  renderer.domElement.addEventListener('pointerdown', () => { camAlvo = null; }); renderer.domElement.addEventListener('wheel', () => { camAlvo = null; }, { passive: true });

  // ---------- Aparência ----------
  const PLANO = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)], INTEIRA = new Set(['inj_agulha', 'inj_mola', 'inj_pinos', 'valvula_admissao', 'valvula_escape', 'regulador_esfera', 'regulador_mola', 'pino_passo', 'sonda', 'sensor_temperatura', 'sensor_virabrequim', 'rotor', 'bomba_roda']);
  const SO_CORPO = new Set(['central', 'rotor', 'sensor_virabrequim']), VIDRO: Record<string, number> = { corpo_borboleta: 0.34, motor_passo: 0.5, tanque: 0.22, cabecote: 0.2, cilindro: 0.2, tubo_escape: 0.35, luva: 0.3 }, FORA_DO_PASSO5 = new Set(['pistao', 'cilindro', 'valvula_admissao', 'valvula_escape']);
  function aplicar() {
    const { corte, ver } = estado, aberta = estado.exAlvo > 0;
    for (const { nome, m, mat } of vivas.values()) {
      const { arquivo, gas } = PARTES_INJ[nome];
      m.visible = (ver === 'tudo' || arquivo === ver || (ver === 'corpo' && arquivo !== 'bomba') || (ver === 'bomba' && arquivo !== 'motor')) && !(aberta && !!gas) && !(ver === 'corpo' && FORA_DO_PASSO5.has(nome)) && !(ver === 'tudo' && corte && SO_CORPO.has(nome));
      const op = !corte && !aberta ? VIDRO[nome] ?? 1 : 1; mat.opacity = op; mat.depthWrite = op === 1; m.renderOrder = op === 1 ? 0 : 5;
      cortar(mat, corte && !INTEIRA.has(nome) ? PLANO : null); mat.needsUpdate = true;
    }
    cabo.visible = ponta.visible = ver !== 'injetor' && !aberta; nivel.visible = (ver === 'tudo' || ver === 'bomba') && !aberta;
  }

  // ---------- Nomes ----------
  /** `em`: ponto na peça (mm); `d`: do ponto até o meio do nome, em pixels; `larga`: só em tela larga. */
  interface Nome { t: string; parte: string; em: P3; l: string; d: [number, number]; larga?: true }
  const J = noInjetor, NOMES: Nome[] = [
    { t: 'Tanque', parte: 'tanque', em: [-100, 254, -30], l: 'geral', d: [10, -34] }, { t: 'Bomba de gasolina', parte: 'bomba_carcaca', em: [-16, 230, 0], l: 'geral', d: [20, -62] }, { t: 'Mangueira', parte: 'mangueira', em: [-44, 100, -20], l: 'geral', d: [-68, -6] }, { t: 'Injetor', parte: 'inj_capa', em: J(27, 19), l: 'geral', d: [58, -32] },
    { t: 'Borboleta', parte: 'disco', em: [0, 0, 0], l: 'geral', d: [-20, 62] }, { t: 'Válvula de admissão', parte: 'valvula_admissao', em: doMotor([116, 50, 0]), l: 'geral', d: [30, -44] }, { t: 'Pistão', parte: 'pistao', em: doMotor([135, -33, 0]), l: 'geral', d: [92, 26] },
    { t: 'Filtro', parte: 'inj_filtro', em: J(44, 0), l: 'aberta', d: [-66, 22] }, { t: 'Mola', parte: 'inj_mola', em: J(26, 0), l: 'aberta', d: [-66, 34] }, { t: 'Agulha', parte: 'inj_agulha', em: J(12, 0), l: 'aberta', d: [-66, 38] }, { t: 'Tubo da agulha', parte: 'inj_tubo', em: J(14, 0), l: 'aberta', d: [-80, 38] }, { t: 'Sede', parte: 'inj_sede', em: J(3, 0), l: 'aberta', d: [-66, 28] }, { t: 'Placa com furinhos', parte: 'inj_placa', em: J(0.5, 0), l: 'aberta', d: [30, 42] },
    { t: 'Bobina', parte: 'inj_bobina', em: J(22, 4), l: 'aberta', d: [76, -20] }, { t: 'Conector elétrico', parte: 'inj_capa', em: J(30, 21), l: 'aberta', d: [92, -26] }, { t: 'Entrada da mangueira', parte: 'adaptador', em: J(62, 2), l: 'aberta', d: [112, -18] },
    { t: 'Filtro', parte: 'inj_filtro', em: J(44, 1.6), l: 'injetor', d: [96, -84] }, { t: 'Conector elétrico', parte: 'inj_capa', em: J(31, 22), l: 'injetor', d: [104, -44] }, { t: 'Mola', parte: 'inj_mola', em: J(27, -0.6), l: 'injetor', d: [-196, 96] }, { t: 'Bobina', parte: 'inj_bobina', em: J(20, -5), l: 'injetor', d: [-176, 92] }, { t: 'Agulha', parte: 'inj_agulha', em: J(9, -0.6), l: 'injetor', d: [-116, 88] }, { t: 'Sede', parte: 'inj_sede', em: J(3, 2.2), l: 'injetor', d: [150, -34] },
    { t: 'Tela', parte: 'bomba_tela', em: [-84, 226, -24], l: 'bomba', d: [-22, -72] }, { t: 'Roda da bomba', parte: 'bomba_roda', em: [-40.8, 226, 0], l: 'bomba', d: [-62, -98], larga: true }, { t: 'Motor elétrico', parte: 'bomba_motor', em: [-16, 222, 0], l: 'bomba', d: [22, -72] }, { t: 'Regulador de pressão', parte: 'regulador', em: [26, 247, 0], l: 'bomba', d: [72, -58] }, { t: 'Gasolina do tanque', parte: 'tanque', em: [80, 186, -10], l: 'bomba', d: [30, 62] },
    { t: 'Mangueira', parte: 'mangueira', em: [-44, 100, -20], l: 'bomba', d: [-72, 0] }, { t: 'Injetor', parte: 'inj_capa', em: J(27, 19), l: 'bomba', d: [66, -24] },
    { t: 'Central', parte: 'central', em: [160, 118, -11], l: 'corpo', d: [-96, -14] }, { t: 'Injetor', parte: 'inj_capa', em: J(60, 0, 0), l: 'corpo', d: [64, -66] }, { t: 'Motor de passo', parte: 'motor_passo', em: [-24, 54, -32], l: 'corpo', d: [-30, -84] }, { t: 'Sensor do ar', parte: 'tmap', em: [-12, 40, 26], l: 'corpo', d: [84, -22] }, { t: 'Sensor da borboleta', parte: 'tps', em: [0, -20, 46], l: 'corpo', d: [70, 44] },
    { t: 'Borboleta', parte: 'disco', em: [0, 0, 6], l: 'corpo', d: [70, 82] }, { t: 'Polia do cabo', parte: 'polia', em: [-4, -12, -55], l: 'corpo', d: [-20, 62] }, { t: 'Cabo do acelerador', parte: 'capa_cabo', em: [58, 40, -72], l: 'corpo', d: [-128, 62], larga: true },
    { t: 'Temperatura do motor', parte: 'sensor_temperatura', em: doMotor([55, -15, 38]), l: 'corpo', d: [-112, 34], larga: true }, { t: 'Oxigênio do escape', parte: 'sonda', em: doMotor([195, 26, 0]), l: 'corpo', d: [-96, 10], larga: true }, { t: 'Giro do motor', parte: 'sensor_virabrequim', em: [47, -86, 0], l: 'corpo', d: [-76, 20] },
    { t: 'Injetor', parte: 'inj_capa', em: J(27, 19), l: 'grafico', d: [64, -30] }, { t: 'Válvula de admissão', parte: 'valvula_admissao', em: doMotor([116, 46, 0]), l: 'grafico', d: [-34, -52] }, { t: 'Pistão', parte: 'pistao', em: doMotor([144, -33, 0]), l: 'grafico', d: [98, 0] },
  ];
  const spans = NOMES.map((n) => { const d = h('span', {}, n.t); d.style.display = 'none'; rotulos.append(d); return d; }), pa = new THREE.Vector3();
  const tracos = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); tracos.setAttribute('class', 'chamadas'); tracos.setAttribute('aria-hidden', 'true'); palco.insertBefore(tracos, rotulos);
  /** Cada nome perto da peça dele, com um traço curto; se dois se encostam, o segundo sai para o lado de fora. */
  function nomear(w: number, hh: number) {
    const parado = Math.abs(estado.ex - estado.exAlvo) < 0.03, k = w < 500 ? 0.74 : 1, postos: [number, number, number, number][] = []; let marcas = '';
    const fundo = giros.offsetHeight ? hh - giros.offsetHeight - 14 : hh - 6;
    NOMES.forEach((n, i) => {
      const el1 = spans[i], viva = vivas.get(n.parte); el1.style.display = 'none';
      if (!estado.nomes || !parado || n.l !== estado.modo || (n.larga && w < 500) || !viva?.m.visible) return;
      const e = PARTES_INJ[n.parte].ex, dy = n.parte === 'pistao' ? viva.m.position.y * 1000 : 0; pa.copy(V([n.em[0] + e[0] * estado.ex, n.em[1] + e[1] * estado.ex + dy, n.em[2] + e[2] * estado.ex])).project(camera);
      const x = ((pa.x + 1) / 2) * w, y = ((1 - pa.y) / 2) * hh; if (pa.z > 1 || x < 0 || x > w || y < 0 || y > fundo) return;
      el1.style.display = ''; const lw = el1.offsetWidth, lh = 22, passo = n.d[1] < 0 ? -24 : 24; let lx = Math.max(6, Math.min(x + n.d[0] * k - lw / 2, w - lw - 6)), ly = Math.max(6, Math.min(y + n.d[1] * k - lh / 2, fundo - lh));
      for (let v = 0; v < 5 && postos.some(([a, b, c]) => lx < a + c + 4 && a < lx + lw + 4 && Math.abs(ly - b) < lh + 2); v++) ly = Math.max(6, Math.min(ly + (ly < 32 && passo < 0 ? 24 : passo), fundo - lh));
      postos.push([lx, ly, lw, lh]); el1.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px)`;
      const px = Math.max(lx + 4, Math.min(x, lx + lw - 4)), py = Math.max(ly + 2, Math.min(y, ly + 18)); marcas += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3"/>`;
    });
    tracos.innerHTML = marcas;
  }

  // ---------- Cartões e gráfico ----------
  const mm3 = (r: Regime) => `${num(r.gasolina, 1)} mm³`, ms = (x: number) => `${num(x, 1)} milissegundos`, quando = (r: Regime) => (r.kmh ? `a ${num(r.kmh, 0)} km/h` : 'em marcha lenta');
  const gInj = h('div', { class: 'cambio' }), gAr = h('div', { class: 'motor' }), grafico = h('div', { class: 'cambio' }); grafico.style.gridColumn = '1 / -1'; grafico.style.order = '-1'; grafico.style.background = 'var(--papel)'; grafico.hidden = true; giros.append(grafico, gInj, gAr);
  const GW = 340, GH = 122, gx = (g: number) => 4 + (g / 720) * (GW - 8), TOPO = 15, LINHA = 36;
  /** Faixa do ciclo (graus); a que cruza o começo da admissão aparece em dois pedaços. */
  const barra = (a: number, b: number, y: number, cor: string): string => (a < 0 ? barra(a + 720, 720, y, cor) + barra(0, b, y, cor) : b - a < 0.5 ? '' : `<rect x="${gx(a).toFixed(1)}" y="${y}" width="${(gx(b) - gx(a)).toFixed(1)}" height="8" rx="2" fill="${cor}"/>`);
  const linhaG = (r: Regime, i: number, viva: boolean) => { const y = TOPO + 4 + i * LINHA; return `<g opacity="${viva ? 1 : 0.62}"><text x="6" y="${y + 8}" font-size="9" font-weight="${viva ? 700 : 400}" fill="currentColor">${r.kmh ? `A ${num(r.kmh, 0)} km/h` : 'Marcha lenta'}: aberto ${num(r.tempo, 1)} de ${num(r.ciclo, 0)} milissegundos; jato de ${num(r.gasolina, 1)} mm³</text>${barra(inicioJato(r), inicioJato(r) + r.tempo * grausPorMs(r), y + 12, '#e8590c')}${barra(VALVULAS.adm[0], VALVULAS.adm[1], y + 22, '#2f8fd8')}</g>`; };
  let graficoDe = NaN;
  const tracar = (r: Regime) => {
    if (graficoDe === r.kmh) return; graficoDe = r.kmh; const anda = r.kmh ? r : regime(KMH_MAX), Y = TOPO + 4 + 2 * LINHA;
    grafico.innerHTML = `<b>Um ciclo do motor: duas voltas do virabrequim</b><svg viewBox="0 0 ${GW} ${GH}" style="display:block;width:100%;max-height:190px" role="img" aria-label="Quando o injetor e a válvula de admissão ficam abertos, em marcha lenta e andando">`
      + ['Admissão', 'Compressão', 'Queima', 'Escape'].map((t, i) => `<rect x="${gx(i * 180)}" y="0" width="${gx(180) - gx(0)}" height="${Y}" fill="currentColor" opacity="${i % 2 ? 0.05 : 0.12}"/><text x="${gx(i * 180 + 90)}" y="10" text-anchor="middle" font-size="9" fill="currentColor">${t}</text>`).join('')
      + linhaG(regime(0), 0, !r.kmh) + linhaG(anda, 1, !!r.kmh)
      + [0, 0.5, 1, 1.5, 2].map((v) => `<line x1="${gx(v * 360)}" x2="${gx(v * 360)}" y1="${Y}" y2="${Y + 4}" stroke="currentColor"/><text x="${gx(v * 360)}" y="${Y + 13}" text-anchor="${v === 0 ? 'start' : v === 2 ? 'end' : 'middle'}" font-size="9" fill="currentColor">${String(v).replace('.', ',')}</text>`).join('') + `<text x="${GW / 2}" y="${GH - 2}" text-anchor="middle" font-size="9" fill="currentColor">voltas do virabrequim</text>`
      + `<line class="agora" y1="0" y2="${Y}" stroke="currentColor" stroke-width="1.6"/></svg><small><span style="color:#c2480a;font-weight:700">Laranja: injetor aberto.</span> <span style="color:#2f6fd0;font-weight:700">Azul: válvula de admissão aberta.</span> A linha em pé é o momento que você está vendo.</small>`;
  };
  /** Borboleta no tubo, desenhada de lado: atravessada fecha, alinhada com o ar abre. */
  const posicao = (r: Regime, viva: boolean) => {
    const a = (r.borboleta * Math.PI) / 180, dx = 15 * Math.sin(a), dy = 15 * Math.cos(a), t = 0.5 + 0.9 * Math.min(1, r.enchimento), st = (x: number, y: number) => `<path d="M${x - 5 * t} ${y - 4 * t}L${x + 5 * t} ${y}L${x - 5 * t} ${y + 4 * t}Z" fill="#2f8fd8"/>`;
    return `<b>${!r.kmh ? 'Quase fechada, em marcha lenta' : `${r.kmh <= (KMH_MIN + KMH_MAX) / 2 ? 'Pouco aberta' : 'Bem aberta'}, a ${num(r.kmh, 0)} km/h`}${viva ? ' (agora)' : ''}</b><svg viewBox="0 0 120 36" style="display:block;width:100%;height:40px" aria-hidden="true"><path d="M4 2H116M4 34H116" stroke="currentColor" stroke-width="2"/>${st(20, 10)}${st(20, 26)}${st(98, 18)}<line x1="${60 - dx}" y1="${18 + dy}" x2="${60 + dx}" y2="${18 - dy}" stroke="#d9a93a" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="18" r="3" fill="currentColor"/></svg><small>${num(r.ar, 0)} mg de ar; injetor aberto ${num(r.tempo, 1)} ms</small>`;
  };
  const pressao = `${num(valor('injecao.bomba_pressao') / 1e5, 1)} bar`, naFaixa = '2,5 a 2,9 bar';
  const cheia = (x: number) => (x < 0.42 ? 'menos da metade do ar' : x < 0.55 ? 'cerca da metade do ar' : x < 0.68 ? 'mais da metade do ar' : x < 0.85 ? 'cerca de três quartos do ar' : 'quase todo o ar');
  function mostrar(r: Regime, aberto: boolean) {
    if (estado.cartao === 'borboleta') {
      const perto = r.kmh > (KMH_MIN + KMH_MAX) / 2, a = perto ? regime(KMH_MIN) : r, b = perto ? r : regime(KMH_MAX);
      gInj.innerHTML = posicao(a, !perto); gAr.innerHTML = posicao(b, perto); gInj.style.opacity = perto ? '0.55' : '1'; gAr.style.opacity = perto ? '1' : '0.55';
    } else {
      gInj.style.opacity = gAr.style.opacity = '1';
      gInj.innerHTML = `<b>O injetor fica aberto</b> <strong>${num(r.tempo, 1)} ms por ciclo</strong><small>${quando(r)}. Neste instante: <b style="color:var(--tinta)">${aberto ? 'aberto' : 'fechado'}</b></small>`;
      gAr.innerHTML = `<b>Entra em cada ciclo</b> <strong>${mm3(r)}</strong><small>de gasolina, com ${num(r.ar, 0)} mg de ar. Animação ${LENTA} vezes mais devagar</small>`;
    }
    leit.innerHTML = ([['Rotação do motor', `${num(Math.round(r.rpm / 10) * 10, 0)} voltas/min`], ['Gasolina por ciclo', mm3(r)], ['Ar por ciclo', `${num(r.ar, 0)} mg: ${cheia(r.enchimento)} que caberia no cilindro`], ['Tempo com o injetor aberto (vazão suposta)', ms(r.tempo)], ['Duração de um ciclo (2 voltas)', ms(r.ciclo)], ['Jatos por segundo', num(1000 / r.ciclo, 0)], ['Pressão usada no projeto', pressao]] as const).map(([a, c]) => `<div><dt>${a}</dt><dd>${c}</dd></div>`).join('');
    const f = !r.kmh ? 'Marcha lenta: a borboleta está quase fechada, e o ar passa pelo desvio. Pouco ar, pouca gasolina.' : r.enchimento < 0.6 ? 'Velocidade menor pede pouco acelerador: a borboleta deixa passar pouco ar, e a central abre o injetor por pouco tempo.' : 'Velocidade maior pede mais acelerador: entra mais ar, e a central deixa o injetor aberto por mais tempo.';
    if (frase.textContent !== f) frase.textContent = f;
    if (estado.grafico) tracar(r);
  }

  // ---------- Laço ----------
  let t0 = performance.now(), parada = 0, abAntes = -1, borAntes = -1, bor = 3, ultimo = 0, giroBomba = 0;
  const cima = new THREE.Vector3(0, 1, 0), tg = new THREE.Vector3(), eixoZ = new THREE.Vector3(0, 0, 1), eixoX = new THREE.Vector3(1, 0, 0), centro = new THREE.Vector3(), lat = new THREE.Vector3();
  function quadro(agora: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.1)); t0 = agora;
    const w = palco.clientWidth, hh = palco.clientHeight, pr = renderer.getPixelRatio();
    if (renderer.domElement.width !== Math.round(w * pr) || renderer.domElement.height !== Math.round(hh * pr)) { renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix(); irPara(vistaAtual, true); }
    if (estado.kmh !== estado.alvo) { const d = estado.alvo - estado.kmh, s = dt * 30; estado.kmh = Math.abs(d) < s ? estado.alvo : estado.kmh + Math.sign(d) * s; poeKmh(Math.round(estado.kmh)); }
    else if (estado.ciclo && estado.girar) { parada += dt; if (parada > estado.espera) { parada = 0; estado.alvo = estado.ciclo[estado.alvo === estado.ciclo[0] ? 1 : 0]; } }
    estado.ex += (estado.exAlvo - estado.ex) * Math.min(1, dt * 5); if (Math.abs(estado.ex - estado.exAlvo) < 0.002) estado.ex = estado.exAlvo;
    const r = reg(), junto = estado.ex < 0.03 && estado.exAlvo === 0, anda = estado.girar && junto;
    if (anda) { estado.fase = (estado.fase + ((r.rpm * 6) / LENTA) * dt) % 720; giroBomba += dt * 5; }
    bor += (r.borboleta - bor) * Math.min(1, dt * 5);
    const m = movimento(estado.fase, r); m.borboleta = bor;
    for (const { nome, m: malhaDe } of vivas.values()) {
      const q = poseInj(nome, m, estado.ex, giroBomba); malhaDe.quaternion.setFromAxisAngle(q.eixo === 'z' ? eixoZ : eixoX, q.a);
      centro.copy(V(q.centro)); malhaDe.position.copy(centro).applyQuaternion(malhaDe.quaternion).multiplyScalar(-1).add(centro).add(V(q.o));
    }
    if (Math.abs(m.agulha - abAntes) > 0.002) { abAntes = m.agulha; posMolaInj(m.agulha).forEach((x, i) => { (molaAt.array as Float32Array)[i] = x / 1000; }); molaAt.needsUpdate = true; geoMola.computeVertexNormals(); }
    if (Math.abs(bor - borAntes) > 0.1) { borAntes = bor; poeCabo(bor); }
    const aberto = m.agulha > 0.02 && junto, bob = vivas.get('inj_bobina'); if (bob) { bob.mat.emissive.set(aberto ? 0xff7a1a : 0x000000); bob.mat.emissiveIntensity = 0.7; (bob.mat.userData.secao as THREE.Color).set(aberto ? 0xffb347 : 0xb98a68); }
    const perto = estado.modo === 'injetor' && junto; fMola.visible = perto && !aberto; fBobina.visible = perto && aberto; const sob = CURSO * m.agulha; fBobina.position.copy(V(noInjetor(8 + sob, 0, 6)));
    const comGotas = junto && ['tudo', 'injetor'].includes(estado.ver) && estado.corte;
    gotas.forEach((x, i) => { const e = comGotas ? gota(i, GOTAS, estado.fase, r) : null; x.visible = !!e && !(estado.ver === 'injetor' && e.onde !== 'voo'); if (e) { x.position.copy(V(e.em)); x.scale.setScalar(estado.modo === 'injetor' ? 0.55 : e.onde === 'cilindro' ? 0.8 : 1); } });
    const adm = m.admissao / VALVULAS.curso, cheio = Math.min(1, r.enchimento);
    for (const f of filas) {
      let liga = junto && estado.setas.includes(f.nome), vel = 0.05, esc0 = 1;
      if (f.tipo === 'ar') { vel = 0.16 * adm * (0.4 + cheio); esc0 = f.nome === 'desvio' ? 0.5 + 0.5 * adm : (0.55 + 0.75 * cheio) * (0.45 + 0.55 * adm); if (f.nome === 'desvio') liga &&= !r.kmh; else if (!r.kmh) { esc0 *= 0.7; if (f.nome.startsWith('por')) liga = false; } if (f.nome === 'cilindro') liga &&= adm > 0.05; }
      if (f.nome === 'manda') liga &&= aberto; if (f.nome === 'puxaCabo') liga &&= bor > 12; if (f.nome === 'injetor') vel = aberto ? 0.03 : 0; if (f.nome === 'puxaCabo') vel = 0.02;
      if (anda) f.f = (f.f + (vel * dt) / f.L) % 1;
      f.m.forEach((x, i) => { const t = (i / f.m.length + f.f) % 1; x.visible = liga; if (!liga) return; f.curva.getPointAt(t, x.position); if (f.nome === 'cilindro' && x.position.y * 1000 < 8 - 41.5 - m.pistao) { x.visible = false; return; } x.quaternion.setFromUnitVectors(cima, f.curva.getTangentAt(t, tg)); // Com a válvula de admissão fechada o ar não corre: as setas do duto encolhem até sumir perto dela.
        const freio = f.nome === 'duto' ? 1 - Math.min(1, 1.5 * t) * (1 - Math.min(1, adm * 1.6)) : 1; if (freio < 0.12) { x.visible = false; return; }
        x.scale.setScalar(esc0 * freio * (estado.modo === 'geral' ? 1.45 : 1) * Math.min(1, 6 * Math.min(t, 1 - t) + 0.25)); });
    }
    const sinais = junto && estado.setas.includes('manda'); fios.forEach((x) => { x.visible = sinais; }); fioManda.visible = sinais; (fioManda.material as THREE.MeshBasicMaterial).opacity = aberto ? 1 : 0.25;
    if (camAlvo) { ctl.target.lerp(camAlvo.alvo, Math.min(1, dt * 5)); camera.position.lerp(camAlvo.pos, Math.min(1, dt * 5)); if (camera.position.distanceTo(camAlvo.pos) < 5e-4) camAlvo = null; }
    ctl.update(); camera.updateMatrixWorld(); nomear(w, hh); renderer.render(cena, camera);
    grafico.hidden = !estado.grafico; gInj.hidden = gAr.hidden = estado.grafico || estado.exAlvo > 0 || estado.cartao === 'nada'; if (agora - ultimo > 100) { ultimo = agora; mostrar(r, aberto); if (anda) poeFase(Math.round(estado.fase)); }
    if (estado.grafico) { const x = gx(estado.fase % 720).toFixed(1), l = grafico.querySelector('.agora'); l?.setAttribute('x1', x); l?.setAttribute('x2', x); }
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio ----------
  interface Cena1 { vista: string; ver?: VerInj; ex?: number; corte?: boolean; setas: string[]; kmh?: number; ciclo?: [number, number]; grafico?: boolean; cartao?: 'borboleta' | 'nada' }
  const cena1 = (c: Cena1) => {
    estado.exAlvo = c.ex ?? 0; poeEx(estado.exAlvo); estado.corte = c.corte ?? true; poeCorte(estado.corte); estado.ver = c.ver ?? 'tudo'; selVer.value = estado.ver; estado.modo = c.vista; estado.setas = c.setas; estado.kmh = estado.alvo = c.ciclo?.[0] ?? c.kmh ?? KMH_MIN; poeKmh(estado.kmh);
    estado.ciclo = c.ciclo ?? null; parada = 0; estado.grafico = !!c.grafico; estado.cartao = c.cartao ?? 'ciclo'; estado.girar = true; poeGirar(true); irPara(c.vista); aplicar();
  };
  const lar = (x: string) => `<b style="color:#c2480a">${x}</b>`, azul = (x: string) => `<b style="color:#2f6fd0">${x}</b>`, roxo = (x: string) => `<b style="color:#7a4fd0">${x}</b>`;
  const r0 = regime(0), ra = regime(KMH_MIN), rb = regime(KMH_MAX), kA = `${KMH_MIN} km/h`, kB = `${KMH_MAX} km/h`;
  const volta = passeio([
    { titulo: 'Dois caminhos, um encontro', texto: `O motor queima ar com gasolina. O ${azul('ar')} vem do filtro, que fica à esquerda, fora do desenho. Ele passa pela borboleta e segue pelo tubo até o motor. A ${lar('gasolina')} sai do tanque, empurrada pela bomba, desce pela mangueira e chega ao injetor. O injetor solta a gasolina em gotas finas dentro do tubo, logo depois da borboleta. É ali que o jato encontra o ar. Os dois seguem juntos e entram no cilindro quando a válvula de admissão abre. O desenho está cortado ao meio, visto do lado direito da moto.`,
      fazer: () => cena1({ vista: 'geral', setas: SETAS_GERAL, kmh: 90 }) },
    { titulo: 'O que tem dentro do injetor', texto: 'O injetor desmontado. Na fileira da esquerda estão as peças de dentro. A agulha corre no tubo de metal comprido e fecha a sede, que é o assento com um furo no meio. A mola empurra a agulha contra a sede. A placa na ponta tem furinhos, que partem a gasolina em gotas. O filtro segura a sujeira que ainda vier. Na fileira da direita estão as peças de fora: a bobina, que é um fio de cobre enrolado, o conector elétrico, os anéis de borracha, que não deixam vazar, e a entrada da mangueira.',
      fazer: () => cena1({ vista: 'aberta', ver: 'injetor', ex: 1, corte: false, setas: [] }) },
    { titulo: 'A bomba mantém a pressão', texto: `A bomba fica dentro do tanque. O motor elétrico gira a roda verde. A roda puxa a gasolina pela tela e a empurra para a mangueira. Antes da roda, a gasolina está solta no tanque (${`<b style="color:#96700a">amarelo</b>`}). Depois da roda, ela está com pressão (${lar('laranja')}): o manual pede ${naFaixa}. A bomba manda mais gasolina do que o motor gasta. Quando a pressão passa do ponto, ela vence a mola do regulador, e a sobra volta para o tanque. Assim a gasolina chega ao injetor sempre com quase a mesma pressão. O lugar do regulador neste desenho é suposto.`,
      fazer: () => cena1({ vista: 'bomba', ver: 'bomba', setas: BOMBA, kmh: 90, cartao: 'nada' }) },
    { titulo: 'A mola fecha, a bobina abre', texto: `O injetor cortado ao meio, cheio de gasolina com pressão. Sem eletricidade, a mola empurra a agulha contra a sede (seta vermelha), e nada passa. Quando a central liga a bobina, a bobina vira um ímã e puxa a agulha para trás, para longe da sede (seta verde). A gasolina sai em jato. A pressão quase não muda, então quem decide a quantidade é o tempo aberto. A ${kA}, o injetor fica aberto ${ms(ra.tempo)} e solta ${mm3(ra)}. A ${kB}, fica aberto ${ms(rb.tempo)} e solta ${mm3(rb)}. Na peça real a agulha anda menos de 0,1 mm; aqui ela anda ${num(CURSO, 1)} mm, para dar para ver. A vazão usada na conta, ${num(VAZAO_ABERTO, 1)} mm³ por milissegundo, é suposta.`,
      fazer: () => cena1({ vista: 'injetor', setas: ['injetor'], ciclo: [KMH_MIN, KMH_MAX] }) },
    { titulo: 'O acelerador mexe no ar', texto: `Agora a vista é por trás e pelo lado esquerdo, com o corpo transparente. O cabo do acelerador (verde na ponta, dentro da capa preta) puxa a polia. A polia gira a borboleta. A borboleta regula só o ${azul('ar')}. Atravessada no tubo, ela deixa passar pouco ar. Alinhada com o tubo, deixa passar muito. Quando você solta o acelerador, a mola vermelha fecha a borboleta. Quem cuida da gasolina é a central, o computador da injeção. Os fios ${roxo('roxos')} levam a ela o que os sensores medem: a posição da borboleta, a pressão e a temperatura do ar, a temperatura do motor, o giro do motor e o oxigênio que sobrou no escape. Com isso, a central decide por quanto tempo abrir o injetor (fio ${`<b style="color:#c01f17">vermelho</b>`}). Em marcha lenta, o ar passa por um desvio ao lado da borboleta, e o motor de passo regula esse desvio. Para ver as setas do desvio, leve a velocidade até a marcha lenta.`,
      fazer: () => cena1({ vista: 'corpo', ver: 'corpo', corte: false, setas: SETAS_CORPO, ciclo: [KMH_MIN, KMH_MAX], cartao: 'borboleta' }) },
    { titulo: 'Um jato a cada duas voltas', texto: `Um ciclo do motor tem quatro tempos: admissão, compressão, queima e escape. Eles levam duas voltas do virabrequim, o eixo que o pistão faz girar, e nelas o injetor abre uma vez só. Em marcha lenta, com a moto parada e o motor ligado, o jato dura ${ms(r0.tempo)} e solta ${mm3(r0)}. A ${kB}, dura ${ms(rb.tempo)} e solta ${mm3(rb)}. O ciclo também encolhe, de ${num(r0.ciclo, 0)} para ${num(rb.ciclo, 0)} milissegundos: por isso, a ${kB}, o jato ocupa mais da metade do ciclo. O jato sai com a válvula de admissão ainda fechada. A gasolina espera no duto, junto à válvula, e entra com o ar quando ela abre. Enquanto a válvula está fechada o ar fica quase parado, e as setas azuis encolhem. A vela, que acende a mistura na queima, não está desenhada. O momento das válvulas é o do manual da versão a carburador; o do jato é suposto. Mexa na velocidade e no momento do ciclo, logo abaixo.`,
      fazer: () => cena1({ vista: 'grafico', setas: ['duto', 'cilindro', 'entrada', 'porCima', 'porBaixo'], kmh: KMH_MAX, grafico: true }) },
  ], () => { estado.ciclo = null; estado.grafico = false; estado.cartao = 'ciclo'; estado.exAlvo = 0; poeEx(0); estado.corte = true; poeCorte(true); estado.ver = 'tudo'; selVer.value = 'tudo'; estado.modo = 'geral'; estado.setas = SETAS_GERAL; irPara('geral'); aplicar(); });
  comando.before(volta.el);
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });

  const base = import.meta.env.BASE_URL, cotas = h('details', { class: 'fatos' });
  cotas.innerHTML = '<summary>De onde vem cada medida e cada número (e o que é suposto)</summary><table><tbody>' + COTAS_INJ.filter((c) => !c.nova).map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
    + '</tbody></table><p class="nota">As cores da borboleta, da agulha, da sede, das molas, da roda da bomba e das válvulas são do desenho. As partes pretas, brancas e de alumínio têm a cor das fotos. O cabeçote, o cilindro, o escape e a central têm forma simples.</p>';
  const refs = h('details', { class: 'fatos referencias' }), fig = (a: string, l: string) => `<figure><img loading="lazy" src="${base}pecas/${a}" alt="${l}"><figcaption>${l}</figcaption></figure>`;
  refs.innerHTML = '<summary>Imagens de referência</summary><div class="figs">' + fig('injecao-sensores-atuadores.jpg', 'Manual de serviço da FI ABS, cap. 5: sensores e atuadores') + fig('injecao-bomba-aisan.jpg', 'Nota de treinamento da FI: bomba no tanque e filtro de sucção') + fig('injecao-localizacao.jpg', 'Manual de serviço da FI ABS: onde fica cada peça') + '</div>';
  visual.append(cotas, refs);
  aplicar(); irPara('geral', true); requestAnimationFrame(() => volta.comecar()); requestAnimationFrame(quadro);
}
