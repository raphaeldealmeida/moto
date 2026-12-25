// F5 · Elétrica no lugar, em 3D (P10.4): o caminho da corrente da E012 nas peças (rotor de ímãs girando com o
// virabrequim → estator → 3 fios → regulador/retificador → emenda; dela, para o chicote (farol, painel e ventoinha) e, pelo fusível no
// relé, para a bateria), com a corrente do alternador, o consumo e o saldo da bateria pelo mesmo modelo da E012 (alternador de ímã
// permanente calibrado em 55 V a 4000 rpm e 17,2 A a 4000 rpm em 14 V), vista explodida reversível, isolamento, ficha de
// cada peça e os procedimentos do manual (bateria e magneto).
// O contexto (carcaça, cilindro, virabrequim, quadro e ventoinha) vem do trem de força, do freio dianteiro e do arrefecimento.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as EL from '../modelos/eletrica';
import { entradaEletrica } from '../parametros';
import { geometriaArref } from '../pecas/arrefecimento';
import { geometriaEletrica, refEletrica, trechosDaCarga } from '../pecas/eletrica';
import { esc, geometriaFreioD, soma, sub, unit, type Geometria, type V3 } from '../pecas/freio-d';
import { ALT, COTAS_ELET, ENTRADA_ELET, estadoElet, EXEMPLARES, faseDoDente, FIOS, GIRO_MAX, GIRO_MIN, LENTA_RPM, LUGAR, noFio, onda, PARTES_ELET, percurso, poseElet, retificada, solidoFio, type ArquivoElet, type EstadoElet, type NomeFio, type P3, type Percurso } from '../pecas/elet-viva';
import { bielaEm, geometriaTrem, refTrem } from '../pecas/trem-forca';
import { peca } from '../pecas/grafo';
import { h, num } from './comum';
import { chamadas, passeio, type Chamada } from './mecanismo';
import { girarEmYMoto, malha, mostrarFicha as ficharPeca, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'O rotor gira sempre junto com o virabrequim, mas a corrente que o alternador entrega quase para de crescer acima de uns 4000 rpm. O que no estator segura a corrente quando a rotação sobe?',
  'O regulador fica longe do motor, sob o banco, e é cheio de aletas. Com a bateria cheia, para onde vai a energia que o alternador continua produzindo?',
  'As cargas saem do fio do regulador antes do fusível principal, que fica no relé de partida. Então que corrente passa por esse fusível: a do alternador inteira, ou só a que entra na bateria e sai dela?',
];
const CONTEXTO = new Set(['motor.carcaca', 'motor.cilindro', 'motor.virabrequim', 'motor.pistao', 'motor.biela', 'quadro.tanque', 'arref.ventoinha']);
const RPM = Math.PI / 30;

export function montarF5Elet(el: HTMLElement, arg = '') {
  if (arg.toLowerCase() === 'dentro') return montarDentro(el);
  el.append(h('h2', {}, 'Elétrica no lugar, em 3D'));
  const conv = h('p'); conv.innerHTML = '<a class="convite" style="display:inline-block;text-decoration:none" href="#F5-ELET/dentro">Ver o alternador por dentro, em 6 passos</a> <a class="convite" style="display:inline-block;text-decoration:none" href="#F5-ELET/partida">Ver a partida por dentro, em 6 passos</a>'; el.append(conv);
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/E012-carga-eletrica.md</code>, seção do 3D):<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Geometria <strong>gerada a partir dos fatos</strong> (nível L1): formas simples, nada medido. '
    + 'O arranjo vem das pranchas 17, 23, 24, 56 e 56A do catálogo, do diagrama do circuito de carga e da figura do roteamento do chicote da nota de treinamento da FI ABS (bateria, regulador, fusíveis e relé juntos sob o banco do piloto) e do manual de serviço (cap. 16, p. 16-22: o estator é parafusado por dentro da tampa do magneto e entra no copo do rotor quando ela fecha). '
    + 'O estator (Ø100 mm) tem cota de anúncio, de confiança baixa; a bateria (150 × 87 × 105 mm) vem da ficha da Exide XLTZ9, de reposição; o rotor, o regulador, o motor de partida e as posições sob o banco são suposições. Cabos e chicote só mostram o caminho. '
    + 'As correntes são as do modelo da <a href="#E012">E012 (carga da bateria)</a> (validação inconclusiva). '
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
  const r = refEletrica();
  const chao = new THREE.GridHelper(2.4, 24, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.25; (chao.material as THREE.Material).transparent = true;
  chao.position.copy(v3([0.7, 0, 0])); cena.add(chao);

  interface Item { g: Geometria; grupo: THREE.Group; mats: THREE.MeshStandardMaterial[]; extra: THREE.Vector3; off: THREE.Vector3 }
  const itens = new Map<string, Item>();
  const ctx = (g: Geometria): Geometria => ({ ...g, contexto: true, explosao: [0, 0, 0] });
  const geos: Geometria[] = [
    ...[...geometriaTrem(), ...geometriaFreioD(), ...geometriaArref()].filter((g) => CONTEXTO.has(g.id)).map(ctx),
    ...geometriaEletrica(),
  ];
  for (const g of geos) {
    const grupo = new THREE.Group();
    const mats: THREE.MeshStandardMaterial[] = [];
    for (const f of g.formas) {
      const mat = new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55, transparent: true, opacity: g.contexto ? 0.12 : 1, side: THREE.DoubleSide });
      mats.push(mat);
      const m = malha(f, mat);
      m.userData.peca = g.id;
      grupo.add(m);
    }
    cena.add(grupo);
    itens.set(g.id, { g, grupo, mats, extra: new THREE.Vector3(), off: new THREE.Vector3() });
  }
  // Giro: o rotor gira com o virabrequim (ângulo θ em volta de um eixo paralelo ao y da moto, como no trem de força).
  const tr = refTrem();
  const b0 = bielaEm(tr, 0);
  const dir0 = v3(unit(sub(b0.pino, b0.moente)));
  const CENTROS: Record<string, V3> = { 'motor.virabrequim': tr.virabrequim, 'eletrica.rotor': r.virabrequim };

  // Pulsos de corrente pelos cabos: fios do estator (alternada, amarelo), cabo de carga (vermelho) e chicote (azul).
  interface Pulso { m: THREE.Mesh; curva: THREE.CatmullRomCurve3; fase: number; trecho: string; tipo: 'alt' | 'saldo' | 'consumo' }
  const pulsos: Pulso[] = [];
  const pulsar = (id: string, tipo: Pulso['tipo'], cor: number, n = 7, pontos?: V3[]) => {
    const curva = pontos ? new THREE.CatmullRomCurve3(pontos.map((p) => v3(p))) : itens.get(id)!.grupo.children[0].userData.curva as THREE.CatmullRomCurve3;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 12, 8), new THREE.MeshBasicMaterial({ color: cor }));
      cena.add(m); pulsos.push({ m, curva, fase: i / n, trecho: id, tipo });
    }
  };
  pulsar('eletrica.fios_estator', 'alt', 0xffd84a, 9);
  const trechos = trechosDaCarga();                       // até a emenda passa a corrente do alternador; depois dela, só a da bateria
  pulsar('eletrica.cabo_carga', 'alt', 0xff5a4a, 3, trechos.ateEmenda);
  pulsar('eletrica.cabo_carga', 'saldo', 0xff5a4a, 5, trechos.pelaBateria);
  pulsar('eletrica.chicote', 'consumo', 0x5aa0ff, 9);

  const VISTAS: Record<string, () => [V3, V3]> = {
    esquerda: () => [[0.75, 0, 0.6], [0.05, 2.2, 0.35]],
    direita: () => [[0.75, 0, 0.6], [0.05, -2.2, 0.35]],
    magneto: () => [r.virabrequim, [0.1, 0.5, 0.08]],
    bateria: () => [r.bateria, [0.15, -0.45, 0.3]],
    frente: () => [r.farol, [0.45, -0.3, 0.12]],
  };
  const irPara = (k: string) => { const [a, d] = VISTAS[k](); focoAlvo = null; ctl.target.copy(v3(a)); camera.position.copy(v3(soma(a, d))); };
  irPara('esquerda');

  // ---------- Modelo da E012 ----------
  const e = entradaEletrica();
  const estado = { lenta: 100, rpm: Math.round(e.w_lenta / RPM), farol: true, ventoinha: false, explosao: 0, isolar: 'tudo', nomes: true, selecionada: 'eletrica.estator' };
  function agora() {
    const parado = estado.rpm < 1;
    const w = estado.rpm * RPM;
    const alt = parado ? 0 : EL.corrente(e, w, e.Vreg);
    // Com o motor parado o farol não acende (relé de controle do farol): só a ECU, o ABS e o painel (consumo com a chave).
    const consumo = parado ? e.consumoChave : EL.consumo(e, estado.farol, estado.ventoinha);
    const saldo = alt - consumo;
    const vazio = e.k * w * Math.sqrt(3);                  // tensão de linha em vazio (RMS)
    const inicio = parado ? NaN : EL.rotInicio(e, consumo) / RPM;
    const horas = saldo < 0 ? (e.fracUtil * e.cargaBateria) / -saldo / 3600 : Infinity;
    return { parado, w, alt, consumo, saldo, vazio, inicio, horas, farolAceso: !parado && estado.farol };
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
  slider('Rotação do motor (0 = chave ligada, motor parado)', 0, 10000, 50, estado.rpm, (x) => (x < 1 ? 'parado' : `${num(x, 0)} rpm`), (x) => { estado.rpm = x; atualizar(); });
  slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.explosao = x; });
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void) => {
    const lab = h('label', { class: 'marca' });
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = v;
    i.addEventListener('change', () => aoMudar(i.checked));
    lab.append(i, h('span', {}, rot)); form.append(lab);
    return i;
  };
  marca('Farol e luzes de posição (na moto acendem sozinhos com o motor ligado; desligue só para comparar)', true, (x) => { estado.farol = x; atualizar(); });
  marca('Ventoinha do radiador ligada (liga sozinha a 98 °C, E017)', false, (x) => { estado.ventoinha = x; atualizar(); });
  marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  const escolha = (rot: string, opcoes: [string, string][], aoMudar: (v: string) => void) => {
    const s = document.createElement('select');
    s.innerHTML = opcoes.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => aoMudar(s.value));
    const lab = h('label', { class: 'escolha' }); lab.append(h('span', {}, rot), s); form.append(lab);
  };
  escolha('De onde olhar', [['esquerda', 'Vista: lado esquerdo'], ['direita', 'Vista: lado direito'], ['magneto', 'Vista: magneto de perto'], ['bateria', 'Vista: sob o banco (bateria, regulador, relé)'], ['frente', 'Vista: farol e painel']], irPara);
  escolha('Câmera lenta (o giro; as correntes seguem a rotação real)', [['100', '100 vezes mais devagar'], ['20', '20 vezes'], ['500', '500 vezes']], (v) => { estado.lenta = Number(v); });
  escolha('O que ver', [['tudo', 'Mostrar tudo'], ['carga', 'Isolar: o caminho da carga'], ['partida', 'Isolar: a partida'], ['consumo', 'Isolar: bateria e consumidores']], (v) => { estado.isolar = v; aplicarVisual(); });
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
    + `<figure><img loading="lazy" src="${base}pecas/eletrica-circuito-carga.png" alt="Diagrama do circuito de carga da bateria (Bosch)"><figcaption>Nota de treinamento da Pulsar NS200 FI ABS USD, p. 131: magneto (3 fios Y) → regulador (saída W/B, terra própria) → emenda de onde saem as cargas → fusível de 30 A no relé de partida → bateria (fio R); caixa de fusíveis de 7,5 e 15 A para a chave e o painel; o alerta de bateria fraca vai pela rede CAN. Daqui saiu o caminho da corrente. <code>manuais/Training Notes pulsar ns200.pdf</code></figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}pecas/eletrica-chicote.jpg" alt="Roteamento do chicote Bosch"><figcaption>Mesma nota, roteamento do chicote: conector do magneto e do regulador sob o tanque; bateria, regulador, caixa de fusíveis, relé de partida e ECU juntos sob o banco do piloto. Daqui saiu a posição (lida a olho, sem escala).</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p23-partida-estator.jpg" alt="Catálogo de peças, prancha 23"><figcaption>Catálogo de peças NS200 (BS IV), prancha 23: motor de partida (1), engrenagens intermediárias, embreagem de partida, rotor (10) e estator completo (19, JL 3510 38).</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p24-ignicao-cdi-bobina.jpg" alt="Catálogo de peças, prancha 24"><figcaption>Prancha 24: regulador (14, JL 4020 01 / 07).</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p56a-bateria-fusiveis.jpg" alt="Catálogo de peças, prancha 56A"><figcaption>Prancha 56A: cinta (13), bateria 12 V 8 Ah VRLA (15, JU 4018 03), relé de partida (16) e fusíveis (17, 18).</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}catalogo/fotos/p17-tampa-magneto.jpg" alt="Catálogo de peças, prancha 17"><figcaption>Prancha 17: tampa do magneto (1), tampinha do ponto (2), junta (5) e os 9 parafusos (6).</figcaption></figure>`
    + '</div>';
  visual.append(refs);

  const CARGA = new Set(['eletrica.rotor', 'eletrica.estator', 'eletrica.fios_estator', 'eletrica.regulador', 'eletrica.cabo_carga', 'eletrica.rele_partida', 'eletrica.bateria', 'eletrica.cabo_terra']);
  const PARTIDA = new Set(['eletrica.bateria', 'eletrica.rele_partida', 'eletrica.cabo_partida', 'eletrica.motor_partida', 'eletrica.cabo_terra', 'eletrica.rotor']);
  const CONSUMO = new Set(['eletrica.bateria', 'eletrica.chicote', 'eletrica.farol', 'eletrica.painel', 'eletrica.caixa_bateria']);

  const A = (i: number) => `${num(i, 1)} A`;
  function valorDaPeca(id: string): string | null {
    const a = agora();
    switch (id) {
      case 'eletrica.rotor': return a.parado ? 'parado: sem giro, sem tensão' : `gira com o virabrequim a ${num(estado.rpm, 0)} rpm; os ímãs induzem ${num(a.vazio, 0)} V entre fases em vazio`;
      case 'eletrica.estator': return a.parado ? 'sem tensão (rotor parado)' : `${num(a.vazio, 0)} V entre fases em vazio; entrega ${A(a.alt)} a 14,4 V. A reatância das bobinas cresce com a rotação e segura a corrente (satura)`;
      case 'eletrica.fios_estator': return a.parado ? 'sem corrente' : `3 fases alternadas, ${A(a.alt)} depois de retificadas`;
      case 'eletrica.regulador': return a.parado ? 'desligado' : `retifica e segura ${num(e.Vreg, 1)} V; manda ${A(a.alt)} (o máximo que o alternador dá a 14,4 V nesta rotação). A E012 não modela o que ele dissipa com a bateria cheia`;
      case 'eletrica.cabo_carga': return a.parado ? `sem corrente do alternador; a bateria manda ${A(a.consumo)} pelo fusível de 30 A até a emenda` : `${A(a.alt)} do regulador até a emenda; dela, ${A(a.consumo)} vão para as cargas, e pelo fusível de 30 A ${a.saldo >= 0 ? `entram ${A(a.saldo)} na bateria` : `saem ${A(-a.saldo)} da bateria`}`;
      case 'eletrica.rele_partida': return `${A(Math.abs(a.saldo))} pelo fusível principal de 30 A, ${a.saldo >= 0 ? 'entrando na bateria' : 'saindo da bateria'}: as cargas saem do fio antes dele`;
      case 'eletrica.bateria': return a.saldo >= 0 ? `carrega com ${A(a.saldo)}` : `descarrega ${A(-a.saldo)}: de cheia, chega à metade (já não dá partida) em ~${num(a.horas, 1)} h`;
      case 'eletrica.chicote': return `consumo total: ${A(a.consumo)}`;
      case 'eletrica.farol': return a.farolAceso ? `aceso: ${num(e.farol + e.posicao, 0)} W, ${A((e.farol + e.posicao) / e.Vreg)}` : a.parado ? 'apagado (só acende com o motor ligado)' : 'desligado (só para comparar)';
      case 'eletrica.cabo_partida': case 'eletrica.motor_partida': return 'só na partida: 40 a 45 A por ~3 s (teste do Anexo F); fora do modelo da E012';
      default: return null;
    }
  }

  function atualizar() {
    const a = agora();
    const linhas: [string, string][] = [
      ['Rotação', a.parado ? 'motor parado, chave ligada' : `${num(estado.rpm, 0)} rpm`],
      ['Tensão em vazio do alternador (entre fases)', a.parado ? '0 V' : `${num(a.vazio, 0)} V`],
      ['Corrente do alternador a 14,4 V (E012)', A(a.alt)],
      ['Consumo', `${A(a.consumo)}` + (a.parado ? ' (ECU, ABS e painel; luzes apagadas)' : '')],
      ['Bateria', a.saldo >= 0 ? `<span style="color:var(--ok)">carrega ${A(a.saldo)}</span>` : `<span style="color:var(--erro)">descarrega ${A(-a.saldo)}</span>`],
      ['Começa a carregar com este consumo em', a.parado ? '—' : Number.isFinite(a.inicio) ? `${num(a.inicio, 0)} rpm` : 'nunca'],
    ];
    leit.innerHTML = linhas.map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('');
    legenda.textContent = a.parado
      ? `Motor parado: o rotor não gira, o estator não gera nada e a bateria sustenta sozinha a ECU, o ABS e o painel (${A(a.consumo)}). Da carga cheia até a metade, que ainda dá partida: ~${num(a.horas, 1)} h.`
      : a.saldo >= 0
        ? `O rotor gira com o virabrequim; o estator entrega ${A(a.alt)}, o consumo leva ${A(a.consumo)} e sobram ${A(a.saldo)} para a bateria.`
        : `Em ${num(estado.rpm, 0)} rpm o alternador entrega só ${A(a.alt)} e o consumo pede ${A(a.consumo)}: a bateria completa a diferença (${A(-a.saldo)}). Acima de ${num(a.inicio, 0)} rpm ela volta a carregar.`;
    mostrarFicha();
  }

  function aplicarVisual() {
    for (const [id, it] of itens) {
      let fantasma = it.g.contexto === true;
      if (estado.isolar === 'carga') fantasma ||= !CARGA.has(id);
      else if (estado.isolar === 'partida') fantasma ||= !PARTIDA.has(id);
      else if (estado.isolar === 'consumo') fantasma ||= !CONSUMO.has(id);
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

  const GRANDES = new Set(['eletrica.estator', 'eletrica.rotor', 'eletrica.tampa_magneto', 'eletrica.regulador', 'eletrica.bateria', 'eletrica.motor_partida', 'eletrica.farol', 'eletrica.painel', 'eletrica.chicote']);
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
  let t0 = performance.now();
  const ZERO = new THREE.Vector3(), Q0 = new THREE.Quaternion();
  const CORRENTE_REF = 15;                                  // A: velocidade de referência dos pulsos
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
    for (const [id, it] of itens) {
      const alvoPos = v3(esc(it.g.explosao, estado.explosao)).add(it.extra);
      it.off.lerp(alvoPos, Math.min(1, dt * 8));
      if (id in CENTROS) girarEmYMoto(it.grupo, CENTROS[id], theta, ZERO, Q0, it.off);
      else if (id === 'motor.pistao') it.grupo.position.copy(v3(sub(b.pino, b0.pino))).add(it.off);
      else if (id === 'motor.biela') {
        giro.setFromUnitVectors(dir0, v3(unit(sub(b.pino, b.moente))));
        it.grupo.quaternion.copy(giro);
        it.grupo.position.copy(v3(b.moente).sub(v3(b0.moente).applyQuaternion(giro))).add(it.off);
      } else it.grupo.position.copy(it.off);
    }
    for (const p of pulsos) {
      const i = p.tipo === 'consumo' ? a.consumo : p.tipo === 'saldo' ? a.saldo : a.alt;   // saldo negativo: os pulsos saem da bateria
      p.fase = (((p.fase + dt * 0.3 * (i / CORRENTE_REF)) % 1) + 1) % 1;
      p.m.position.copy(p.curva.getPointAt(p.fase)).add(itens.get(p.trecho)!.off);
      p.m.visible = Math.abs(i) > 0.05 && itens.get(p.trecho)!.mats[0].opacity > 0.5;
    }
    const sel = (id: string) => (estado.selecionada === id ? 0x553311 : 0x000000);
    itens.get('eletrica.bateria')!.mats[0].emissive.set(a.saldo >= 0 ? 0x1c5a22 : 0x7a1a10);
    itens.get('eletrica.farol')!.mats[0].emissive.set(a.farolAceso ? 0xbbaa55 : sel('eletrica.farol'));
    itens.get('arref.ventoinha')!.mats.forEach((m) => { m.opacity = estado.ventoinha ? 0.5 : 0.12; });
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

// ---------- /dentro (P46): os ímãs que giram, as três ondas e o caminho da corrente ----------
const PERGUNTAS_DENTRO = [
  'Os ímãs giram e as bobinas ficam paradas. De onde vem a corrente, se nada encosta em nada?',
  'Saem três fios do alternador, e a bateria só aceita corrente num sentido. O que precisa existir no meio do caminho?',
  'Parado no sinal, com farol e ventoinha ligados: a bateria está enchendo ou esvaziando?',
];
/** Câmera lenta fixa do giro e das ondas, para dar para comparar uma rotação com outra. */
const LENTA = 400, EL_VREG = entradaEletrica().Vreg;
const VAI = 0xe0701a, VOLTA = 0x2f7fd6, RECEBE = 0x1f9a50, CEDE = 0xd6281e, NORTE = 0x7a3fb5, SUL = 0xd3c4ea;
const COR_FIO = ['#0f8a7e', '#b4237a', '#8a6d00'];
type VerE = 'tudo' | 'alternador' | 'regulador';
type PainelE = 'nao' | 'uma' | 'tres' | 'reg' | 'giro';

function montarDentro(el: HTMLElement) {
  el.append(h('h2', {}, 'Alternador por dentro'));
  const topo = h('p'), convite = document.createElement('button'); convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Fazer o passeio em 6 passos';
  topo.append(convite); const volta0 = h('span', { class: 'nota' }); volta0.innerHTML = ' ou veja <a href="#F5-ELET">a elétrica na moto inteira</a>, ou <a href="#F5-ELET/dentro-nova">experimente a versão nova desta página</a>.'; topo.append(volta0); el.append(topo);
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Tente responder antes de mexer</strong>:<ol>${PERGUNTAS_DENTRO.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">As peças foram modeladas a partir das fotos dos manuais, do catálogo e de anúncios. <strong>Nada foi medido na moto</strong>. Os 18 dentes das bobinas foram contados numa foto; os 12 ímãs são supostos. As peças foram aproximadas para caberem numa cena, e o farol, a ventoinha e a central têm forma simples. As correntes vêm da conta da <a href="#E012">E012</a>. Arraste para girar, role para aproximar.</p>';
  el.append(av);
  const grade = h('div', { class: 'grade f5' }), visual = h('div', { class: 'visual' }), lado = h('div', { class: 'lado' }), palco = h('div', { class: 'palco3d' });
  const rotulos = h('div', { class: 'rotulos3d guia' }), giros = h('div', { class: 'giros' }), comando = h('div', { class: 'comando3d' });
  palco.append(rotulos, giros); visual.append(palco, comando); grade.append(visual, lado); el.append(grade);

  // ---------- Cena (metros; a moto vista do lado esquerdo: frente à esquerda da tela) ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  palco.prepend(renderer.domElement);
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.01, 20), ctl = new OrbitControls(camera, renderer.domElement); ctl.enableDamping = true;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x5a6474, 2.1));
  const sol = new THREE.DirectionalLight(0xffffff, 2.3); sol.position.set(-0.7, 1.3, 1.6); cena.add(sol);
  const luz2 = new THREE.DirectionalLight(0xffffff, 0.8); luz2.position.set(1, 0.2, 0.7); cena.add(luz2);
  const V = (q: P3) => new THREE.Vector3(q[0] / 1000, q[1] / 1000, q[2] / 1000);

  interface Viva { id: string; nome: string; k: number; m: THREE.Mesh; mat: THREE.MeshStandardMaterial }
  const vivas = new Map<string, Viva>();
  for (const a of ['alternador', 'caixas', 'cargas'] as ArquivoElet[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/elet-${a}.glb`, (g) => {
    g.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !PARTES_ELET[o.name]) return;
      const p = PARTES_ELET[o.name];
      for (const x of EXEMPLARES) if (x.nome === o.name) {
        const mat = new THREE.MeshStandardMaterial({ color: x.nome === 'ima' ? (x.k % 2 ? SUL : NORTE) : p.cor, metalness: p.plastico || x.nome === 'ima' ? 0.05 : 0.3, roughness: p.plastico ? 0.6 : 0.45, transparent: !!p.vidro, opacity: p.vidro ?? 1, depthWrite: !p.vidro });
        const m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, mat); if (p.vidro) m.renderOrder = 5; cena.add(m); vivas.set(x.id, { ...x, m, mat });
      }
    });
    aplicar();
  });

  // ---------- Fios e setas ----------
  const percursos = {} as Record<NomeFio, Percurso>, malhasFio = {} as Record<NomeFio, THREE.Mesh>;
  for (const n of Object.keys(FIOS) as NomeFio[]) {
    const { pos, ix } = solidoFio(FIOS[n]), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.map((x) => x / 1000), 3)); g.setIndex(ix); g.computeVertexNormals();
    malhasFio[n] = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: FIOS[n].cor, roughness: 0.6, metalness: 0.02 })); cena.add(malhasFio[n]); percursos[n] = percurso(FIOS[n].p);
  }
  const CINZA = 0x6f7a88;                                             // a volta, pelo fio preto e pelo metal da moto
  const matSeta = (c: number) => new THREE.MeshBasicMaterial({ color: c, depthTest: false, transparent: true }), MS = { [VAI]: matSeta(VAI), [VOLTA]: matSeta(VOLTA), [RECEBE]: matSeta(RECEBE), [CEDE]: matSeta(CEDE), [CINZA]: matSeta(CINZA) }, borda = matSeta(0xffffff);
  /** `ate`: onde as setas param (mm): antes de o fio sumir atrás do farol ou das pás da ventoinha. */
  interface Fila { fio: NomeFio; m: THREE.Mesh[]; f: number; ate: number }
  const filas: Fila[] = [], filar = (fio: NomeFio, passo: number, tam: number) => {
    const p = percursos[fio], alvo = fio === 'farol' ? LUGAR.farol : fio === 'ventoinha' ? LUGAR.ventoinha : null, dentro = alvo ? p.p.findIndex((x) => Math.hypot(x[0] - alvo[0], x[1] - alvo[1]) < (fio === 'farol' ? 47 : 70)) : -1, ate = dentro > 0 ? p.s[dentro] : p.L;
    const n = Math.max(1, Math.round(ate / passo));
    const m = Array.from({ length: n }, () => { const c = new THREE.Mesh(new THREE.ConeGeometry(tam / 1000, (2.4 * tam) / 1000, 20), MS[VAI]), b = new THREE.Mesh(new THREE.ConeGeometry((1.35 * tam) / 1000, (3.2 * tam) / 1000, 20), borda); b.renderOrder = 10; c.renderOrder = 11; c.add(b); cena.add(c); return c; });
    filas.push({ fio, m, f: 0, ate });
  };
  for (const f of ['fase_0', 'fase_1', 'fase_2'] as const) filar(f, 30, 3.7);
  filar('saida', 27, 4.8); filar('fusivel_a', 24, 4.4); filar('fusivel_b', 27, 4.8); filar('farol', 30, 4.2); filar('ventoinha', 30, 4.2); filar('central', 30, 4.2);
  filar('menos', 34, 3.6); filar('terra_regulador', 34, 3.6); for (const n of ['terra_farol', 'terra_ventoinha', 'terra_central'] as const) filar(n, 26, 3);
  // Seta do giro, em arco por dentro do rotor.
  const arcoGiro = (() => {
    const r = 66, a0 = 2.35, a1 = 0.75, g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0x6b7686, depthTest: false, transparent: true });
    const pts = Array.from({ length: 24 }, (_, i) => { const q = a1 + ((a0 - 0.16 - a1) * i) / 23; return V([r * Math.cos(q), r * Math.sin(q), 10]); });
    const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0013, 10), mat), b = new THREE.Mesh(new THREE.ConeGeometry(0.0042, 0.011, 20), mat); b.position.copy(V([r * Math.cos(a0 - 0.1), r * Math.sin(a0 - 0.1), 10])); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-Math.sin(a0 - 0.1), Math.cos(a0 - 0.1), 0)); t.renderOrder = b.renderOrder = 9; g.add(t, b); cena.add(g); return g;
  })();

  // ---------- Letras nos ímãs, números nas bobinas, calor nas aletas ----------
  const figura = (lado: number, f: (c: CanvasRenderingContext2D) => void) => { const k = document.createElement('canvas'); k.width = k.height = lado; f(k.getContext('2d')!); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const selo = (txt: string, fundo: string, tinta: string) => figura(96, (c) => { c.beginPath(); c.arc(48, 48, 44, 0, 7); c.fillStyle = fundo; c.fill(); c.lineWidth = 4; c.strokeStyle = tinta; c.stroke(); c.fillStyle = tinta; c.font = 'bold 62px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 48, 52); });
  const sprite = (t: THREE.Texture, mm: number, ordem = 7) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.scale.setScalar(mm / 1000); s.renderOrder = ordem; cena.add(s); return s; };
  const tN = selo('N', '#7a3fb5', '#ffffff'), tS = selo('S', '#efe7fa', '#3d2363');
  const letras = Array.from({ length: ALT.imas }, (_, k) => sprite(k % 2 ? tS : tN, 7.4));
  const numeros = Array.from({ length: ALT.dentes }, (_, k) => { const s = sprite(selo(String(faseDoDente(k) + 1), COR_FIO[faseDoDente(k)], '#ffffff'), 6.6), a = (2 * Math.PI * k) / ALT.dentes; s.position.copy(V([22.8 * Math.cos(a), 22.8 * Math.sin(a), 13])); return s; });
  const placas = [0, 1, 2].map((f) => { const s = sprite(selo(String(f + 1), COR_FIO[f], '#ffffff'), 8.4, 12); s.position.copy(V([84, 105 + 9 * (f - 1), 2])); return s; });   // o mesmo número no fio
  const marcada = (() => { const g = new THREE.Group(); for (const [a, b, c, o] of [[9.2, 12.2, 0xffffff, 6], [9.9, 11.5, 0x111111, 7]]) { const m = new THREE.Mesh(new THREE.RingGeometry(a / 1000, b / 1000, 48), new THREE.MeshBasicMaterial({ color: c, depthTest: false, transparent: true })); m.renderOrder = o; g.add(m); } g.position.copy(V([41, 0, 17])); cena.add(g); return g; })();
  const tCalor = figura(128, (c) => { c.strokeStyle = '#e2401c'; c.fillStyle = '#e2401c'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); for (let x = 8; x <= 86; x += 2) { const y = 64 + 15 * Math.sin((x - 8) / 12.4); if (x === 8) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); c.beginPath(); c.moveTo(82, 38); c.lineTo(124, 64); c.lineTo(82, 90); c.fill(); });
  const calor = [-32, -4, 24].flatMap((y) => [1, -1].map((s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 0.022), new THREE.MeshBasicMaterial({ map: tCalor, transparent: true, depthTest: false, side: THREE.DoubleSide })); if (s < 0) m.rotation.z = Math.PI; m.renderOrder = 9; cena.add(m); return { m, y, s }; }));

  // ---------- Estado e controles ----------
  const estado = { rpm: 3000, alvo: 3000, farol: true, ventoinha: true, girar: true, ex: 0, exAlvo: 0, ver: 'tudo' as VerE, nomes: true, modo: 'geral', painel: 'nao' as PainelE, ciclo: null as [number, number] | null };
  const form = h('form', { class: 'controles' }); form.addEventListener('submit', (e) => e.preventDefault());
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void, onde: HTMLElement) => {
    const lab = h('label'), out = h('output'), i = document.createElement('input'); lab.append(h('span', {}, rot), out, i);
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo) }); i.value = String(v);
    const mostra = () => { out.textContent = fmt(Number(i.value)); }; i.addEventListener('input', () => { mostra(); aoMudar(Number(i.value)); }); onde.append(lab); mostra();
    return (x: number) => { i.value = String(x); mostra(); };
  };
  const marca = (rot: string, v: boolean, f: (x: boolean) => void, onde: HTMLElement) => { const lab = h('label', { class: 'marca' }), i = document.createElement('input'); i.type = 'checkbox'; i.checked = v; i.addEventListener('change', () => f(i.checked)); lab.append(i, h('span', {}, rot)); onde.append(lab); return (x: boolean) => { i.checked = x; }; };
  const poeRpm = slider('Rotação do motor', GIRO_MIN, GIRO_MAX, 100, 3000, (x) => `${num(x, 0)} voltas por minuto`, (x) => { estado.rpm = estado.alvo = x; estado.ciclo = null; }, comando);
  const poeFarol = marca('Farol ligado', true, (x) => { estado.farol = x; }, comando), poeVent = marca('Ventoinha do radiador ligada', true, (x) => { estado.ventoinha = x; }, comando);
  const frase = h('p', { class: 'frase' }); comando.append(frase);
  const poeEx = slider('Vista explodida do alternador', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.exAlvo = x; estado.painel = 'nao'; if (x > 0) { estado.ver = 'alternador'; estado.modo = 'aberta'; } else { estado.ver = 'tudo'; estado.modo = 'geral'; } selVer.value = estado.ver; aplicar(); irPara(estado.modo); }, form);
  marca('Nomes das peças', true, (x) => { estado.nomes = x; }, form);
  const poeGirar = marca('Motor girando', true, (x) => { estado.girar = x; }, form);
  const selVer = (() => { const lab = h('label', { class: 'escolha' }), s = document.createElement('select'); s.innerHTML = [['tudo', 'O caminho inteiro'], ['alternador', 'O alternador, de frente'], ['regulador', 'O regulador, de perto']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => { estado.ver = s.value as VerE; estado.exAlvo = 0; poeEx(0); estado.modo = s.value === 'tudo' ? 'geral' : s.value === 'alternador' ? 'frente' : 'regulador'; estado.painel = s.value === 'alternador' ? 'tres' : s.value === 'regulador' ? 'reg' : 'nao'; montarPainel(); aplicar(); irPara(estado.modo); }); lab.append(h('span', {}, 'O que ver'), s); form.append(lab); return s; })();
  lado.append(form);
  const leit = h('dl', { class: 'leituras f5' }); lado.append(leit);
  const liga = h('p', { class: 'nota' }); liga.innerHTML = 'Fichas: <a href="#CAT/eletrica.estator">estator</a>, <a href="#CAT/eletrica.rotor">rotor</a>, <a href="#CAT/eletrica.regulador">regulador</a>, <a href="#CAT/eletrica.bateria">bateria</a>.'; lado.append(liga);

  // ---------- Vistas: para onde olha, de que direção, e o tamanho (mm) que precisa caber na área livre ----------
  const VISTAS: Record<string, [P3, P3, number, number]> = {
    geral: [[100, 104, 0], [-0.13, 0.1, 1], 440, 392], aberta: [[0, 0, 14], [-0.8, 0.3, 0.6], 600, 210], abertaEmPe: [[0, -6, 14], [0.32, 0.74, 0.6], 200, 480],
    frente: [[-4, 24, 0], [0, 0, 1], 160, 184], frenteEmPe: [[-6, 2, 0], [0, 0, 1], 156, 136], regulador: [[193, 45, 0], [-0.07, 0.1, 1], 156, 186],
  };
  const TAN = Math.tan(Math.PI / 12), desvio = { x: 0, y: 0 };
  let camAlvo: { alvo: THREE.Vector3; pos: THREE.Vector3 } | null = null, vistaAtual = 'geral', larga = true;
  const livre = () => { const w = palco.clientWidth, hh = palco.clientHeight, dir = estado.painel !== 'nao' && larga ? painel.offsetWidth + 8 : 0; return { w, hh, dir, alto: estado.nomes ? (w < 500 ? 84 : 60) : 12, baixo: giros.offsetHeight + 14 }; };
  const irPara = (x: string, ja = false) => {
    vistaAtual = x; const { w, hh, dir, alto, baixo } = livre(), [a, d, W, H] = VISTAS[w < 500 && VISTAS[`${x}EmPe`] ? `${x}EmPe` : x];
    const pxmm = Math.min((w - dir - 12) / W, Math.max(80, hh - alto - baixo) / H), dist = hh / (2 * TAN * pxmm), alvo = V(a);
    camAlvo = { alvo, pos: alvo.clone().addScaledVector(new THREE.Vector3(...d).normalize(), dist / 1000) };
    if (ja) { ctl.target.copy(camAlvo.alvo); camera.position.copy(camAlvo.pos); camAlvo = null; }
  };
  renderer.domElement.addEventListener('pointerdown', () => { camAlvo = null; }); renderer.domElement.addEventListener('wheel', () => { camAlvo = null; }, { passive: true });

  // ---------- Aparência ----------
  const DO_REG = new Set(['regulador', 'chicote_regulador']);
  const FIO_TERRA = new Set(['quadro', 'parafuso_terra_1', 'parafuso_terra_2']);
  const FIOS_REG = new Set<NomeFio>(['fase_0', 'fase_1', 'fase_2', 'saida', 'terra_regulador']), FIOS_ALT = new Set<NomeFio>(['fase_0', 'fase_1', 'fase_2']);
  const fioVisivel = (n: NomeFio) => estado.exAlvo === 0 && estado.ex < 0.02 && (estado.ver === 'tudo' || (estado.ver === 'regulador' ? FIOS_REG : FIOS_ALT).has(n));
  function aplicar() {
    const { ver } = estado, aberta = estado.exAlvo > 0;
    for (const { nome, m } of vivas.values()) {
      const alt = PARTES_ELET[nome].arquivo === 'alternador';
      m.visible = (ver === 'tudo' || (ver === 'alternador' ? alt || (DO_REG.has(nome) && !aberta) : DO_REG.has(nome) || FIO_TERRA.has(nome))) && !(nome === 'tampa_magneto' && !aberta) && !(nome === 'carcaca' && ver === 'alternador' && !aberta);
    }
  }

  // ---------- Nomes ----------
  /** `larga`: só em tela larga. `viva`: o texto muda com o saldo da bateria. */
  /** `solto`: o nome fica logo abaixo da peça, sem linha, para a linha não cruzar outra peça. */
  interface Nome { t: string; em: P3; l: string[]; ex?: string; larga?: true; viva?: true; solto?: true }
  const z = (nome: string) => PARTES_ELET[nome].ex[2];
  const NOMES: Nome[] = [
    { t: 'Alternador, na ponta do motor', em: [0, -67, 15], l: ['geral'], solto: true }, { t: 'Regulador', em: [195, -52, 13], l: ['geral'], solto: true }, { t: 'Relé, com o fusível de 30 A', em: [103.3, 176, 12], l: ['geral'] },
    { t: 'Bateria', em: [215, 255, 30], l: ['geral'], viva: true }, { t: 'Farol', em: [-56, 262, 6], l: ['geral'] }, { t: 'Ventoinha', em: [34, 256, 6], l: ['geral'] }, { t: 'Central, painel e ABS', em: [-104, 178, 6], l: ['geral'], larga: true }, { t: 'Terra: o metal da moto', em: [302, 140, 9], l: ['geral'], larga: true },
    { t: 'Motor', em: [0, 80, -58], l: ['aberta'], ex: 'carcaca' }, { t: 'Ponta do virabrequim', em: [0, 13, -40], l: ['aberta'], ex: 'ponta_virabrequim' }, { t: 'Chaveta', em: [0, 23, -14], l: ['aberta'], ex: 'chaveta', larga: true }, { t: 'Rotor, com os ímãs por dentro', em: [0, 60, 0], l: ['aberta'], ex: 'copo_rotor' },
    { t: 'Parafuso do rotor', em: [0, 8, 5], l: ['aberta'], ex: 'parafuso_rotor', larga: true }, { t: 'Bobinas, nos dentes do estator', em: [0, 50, 4], l: ['aberta'], ex: 'nucleo_estator' }, { t: 'Sensor de rotação', em: [-74, 14, -12], l: ['aberta'], ex: 'sensor' }, { t: 'Tampa', em: [0, 80, 10], l: ['aberta'], ex: 'tampa_magneto' },
    { t: 'Rotor: gira', em: [46, 36.5, 15], l: ['frente'] }, { t: 'Regulador', em: [152, 68, 13], l: ['frente'], larga: true, solto: true }, { t: 'Ímãs', em: [-9.3, 52.5, 13], l: ['frente'] }, { t: 'Bobinas: paradas', em: [20.5, 35.5, 14], l: ['frente'] }, { t: 'Sensor de rotação', em: [-72, 10, -10], l: ['frente'], larga: true },
    { t: 'Entram três fios: vai e volta', em: [160, 114, -4], l: ['regulador'] }, { t: 'Sai um fio: sentido único', em: [204, 98, -4], l: ['regulador'] }, { t: 'Aletas', em: [236, 30, 13], l: ['regulador'] }, { t: 'Calor', em: [257, 4, 12], l: ['regulador'] }, { t: 'Metal da moto', em: [302, 140, 9], l: ['regulador'] },
  ];
  const spans = NOMES.map((n) => { const d = h('span', {}, n.t); d.style.display = 'none'; rotulos.append(d); return d; }), desenha = chamadas(palco), pa = new THREE.Vector3();
  function nomear(w: number, hh: number, e: EstadoElet, dir: number) {
    const lista: Chamada[] = [], parado = Math.abs(estado.ex - estado.exAlvo) < 0.03;
    NOMES.forEach((n, i) => {
      const d = spans[i]; if (!estado.nomes || !parado || !n.l.includes(estado.modo) || (n.larga && w < 500)) { d.style.display = 'none'; return; }
      if (n.viva) { const t = `Bateria: ${e.saldo < 0 ? 'cede' : 'recebe'} ${num(Math.abs(e.saldo), 1)} A`; if (d.textContent !== t) d.textContent = t; d.style.color = e.saldo < 0 ? '#c2241a' : '#167a3e'; d.style.fontWeight = '700'; d.style.background = '#fff'; }
      const q: P3 = [n.em[0], n.em[1], n.em[2] + (n.ex ? z(n.ex) * estado.ex : 0)]; pa.copy(V(q)).project(camera); const x = ((pa.x + 1) / 2) * w, y = ((1 - pa.y) / 2) * hh;
      if (pa.z > 1 || x < 0 || x > (n.solto || n.t === 'Metal da moto' ? w : w - dir) || y < 0 || y > hh) { d.style.display = 'none'; return; } d.style.display = '';
      if (n.solto) { const t = w < 500 ? n.t.split(',')[0] : n.t; if (d.textContent !== t) d.textContent = t; d.style.left = `${Math.max(d.offsetWidth / 2 + 2, x)}px`; d.style.top = `${Math.min(y, hh - giros.offsetHeight - 30)}px`; d.style.transform = 'translate(-50%, 0)'; return; }
      lista.push({ el: d, x, y });
    });
    desenha(lista, estado.modo === 'regulador' ? w - (esquema.offsetWidth ? esquema.offsetWidth + 14 : 0) : w - dir);
  }

  // ---------- Cartões e gráficos ----------
  const gGiro = h('div', { class: 'cambio' }), gSaldo = h('div', { class: 'motor' }), painel = h('div', { class: 'cambio' }); giros.append(painel, gGiro, gSaldo);
  const legSetas = h('div'); legSetas.style.cssText = 'grid-column:1/-1;padding:3px 10px;background:var(--papel)'; giros.prepend(legSetas);
  const marcaCor = (c: number, t: string) => `<b style="color:${`#${c.toString(16).padStart(6, '0')}`}">${t}</b>`; legSetas.innerHTML = `<small>Setas: ${marcaCor(RECEBE, 'verde')}, corrente do alternador; ${marcaCor(CEDE, 'vermelho')}, da bateria; ${marcaCor(CINZA, 'cinza')}, a volta pelo metal da moto.</small>`;
  painel.style.cssText = 'border-left-width:1px;box-sizing:border-box'; painel.hidden = true;
  const hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`, GW = 340, X0 = 44, X1 = GW - 8, JAN = 60;       // janela: 60 graus de giro para cada lado do agora
  const gx = (g: number) => X0 + ((g + JAN) / (2 * JAN)) * (X1 - X0), txt = (x: number, y: number, t: string, extra = '') => `<text x="${x}" y="${y}" font-size="10" fill="currentColor" ${extra}>${t}</text>`;
  const eixos = (y0: number, y1: number, rotulos1: [number, string][]) => { const m = (y0 + y1) / 2, k = (y1 - y0) / 2; return rotulos1.map(([v, t]) => `<line x1="${X0}" x2="${X1}" y1="${m - v * k}" y2="${m - v * k}" stroke="currentColor" opacity="${v ? 0.18 : 0.6}"/>${txt(X0 - 4, m - v * k + 3.5, t, 'text-anchor="end"')}`).join(''); };
  const eixoX = (y: number) => [-60, -30, 0, 30, 60].map((g) => txt(gx(g), y, g === 0 ? 'agora' : `${g > 0 ? '+' : '−'}${Math.abs(g)}°`, `text-anchor="${g === 60 ? 'end' : 'middle'}"${g === 0 ? ' font-weight="700"' : ''}`)).join('');
  const agoraL = (y0: number, y1: number) => `<line x1="${gx(0)}" x2="${gx(0)}" y1="${y0}" y2="${y1}" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 2"/>`;
  const onda1 = (f: (t: number) => number, teta: number, y0: number, y1: number) => { const m = (y0 + y1) / 2, k = (y1 - y0) / 2; let d = ''; for (let i = 0; i <= 96; i++) { const g = -JAN + (2 * JAN * i) / 96; d += `${i ? 'L' : 'M'}${gx(g).toFixed(1)} ${(m - k * f(teta + (g * Math.PI) / 180)).toFixed(1)}`; } return d; };
  const IMAX = 20, rx = (n: number) => X0 + ((n - GIRO_MIN) / (GIRO_MAX - GIRO_MIN)) * (X1 - X0), ry = (i: number) => 112 - (i / IMAX) * 104, altEm = (n: number) => estadoElet(n, true, true).alternador;
  const svg = (H: number, dentro: string, nome: string) => `<svg viewBox="0 0 ${GW} ${H}" style="display:block;width:100%" role="img" aria-label="${nome}">${dentro}</svg>`;
  function montarPainel() {
    const p = estado.painel; painel.hidden = p === 'nao'; legSetas.hidden = !(p === 'nao' && estado.modo === 'geral'); legSetas.style.display = legSetas.hidden ? 'none' : ''; esquema.style.display = p === 'reg' && palco.clientWidth >= 640 ? '' : 'none'; larga = palco.clientWidth >= 640;
    // Em tela larga o gráfico fica à direita da peça; em tela estreita, embaixo dela.
    painel.style.cssText = `border-left-width:1px;box-sizing:border-box;background:var(--papel);grid-column:1/-1;${larga ? 'position:absolute;right:0;bottom:calc(100% + 10px);width:44%' : ''}`;
    if (p === 'uma') painel.innerHTML = `<b>Corrente na bobina marcada</b>${svg(134, eixos(8, 84, [[1, 'vai'], [0, '0'], [-1, 'volta']]) + '<g class="polos"></g><path class="o0" fill="none" stroke="currentColor" stroke-width="2.4"/>' + agoraL(4, 106) + '<circle class="p0" r="5" stroke="#fff" stroke-width="1.5"/>' + eixoX(118) + txt((X0 + X1) / 2, 131, 'giro do rotor, em graus', 'text-anchor="middle"'), 'A corrente troca de sentido a cada ímã que passa')}<small>A faixa roxa diz qual ímã está na frente da bobina. A corrente é zero com o ímã bem na frente e máxima na troca de um ímã pelo outro.</small>`;
    if (p === 'tres') painel.innerHTML = `<b>Corrente em cada fio</b>${svg(137, eixos(12, 104, [[1, '100 %'], [0, '0'], [-1, '−100 %']]) + COR_FIO.map((c, i) => `<path class="o${i}" fill="none" stroke="${c}" stroke-width="2.4"/>`).join('') + '<g class="terco"></g>' + agoraL(8, 108) + COR_FIO.map((c, i) => `<circle class="p${i}" r="5" fill="${c}" stroke="#fff" stroke-width="1.5"/>`).join('') + eixoX(118) + txt((X0 + X1) / 2, 131, 'giro do rotor, em graus', 'text-anchor="middle"'), 'Três ondas iguais, separadas por um terço de onda')}<small style="margin-top:3px">${COR_FIO.map((c, i) => `<b style="background:${c};color:#fff;border-radius:3px;padding:0 4px">Fio ${i + 1}</b> <span class="v${i}" style="font-variant-numeric:tabular-nums"></span>`).join(' &nbsp; ')}<br>Acima de zero a corrente vai para o regulador; abaixo, volta.</small>`;
    if (p === 'reg') painel.innerHTML = `<b>Entra: três fios, vai e volta</b>${svg(82, eixos(8, 70, [[1, '100 %'], [0, '0'], [-1, '−100 %']]) + COR_FIO.map((c, i) => `<path class="o${i}" fill="none" stroke="${c}" stroke-width="2"/>`).join('') + agoraL(4, 76), 'Na entrada, três ondas')}<b>Sai: um fio, sempre para o mesmo lado</b>${svg(98, eixos(8, 70, [[1, '100 %'], [0, '0'], [-1, '−100 %']]) + `<path class="saida" fill="none" stroke="${hex(RECEBE)}" stroke-width="3"/>` + agoraL(4, 76) + txt((X0 + X1) / 2, 93, 'giro do rotor: 120 graus, uma onda a cada 60', 'text-anchor="middle"'), 'Na saída, a corrente nunca fica negativa')}`;
    if (p === 'giro') {
      const d = Array.from({ length: 86 }, (_, i) => { const n = GIRO_MIN + i * 100; return `${i ? 'L' : 'M'}${rx(n).toFixed(1)} ${ry(altEm(n)).toFixed(1)}`; }).join('');
      painel.innerHTML = `<b>Corrente do alternador e consumo</b>${svg(142, '<path class="falta" opacity="0.35"/><path class="sobra" opacity="0.28"/>' + [0, 5, 10, 15, 20].map((i) => `<line x1="${X0}" x2="${X1}" y1="${ry(i)}" y2="${ry(i)}" stroke="currentColor" opacity="${i ? 0.15 : 0.6}"/>${txt(X0 - 4, ry(i) + 3.5, `${i}${i === 20 ? ' A' : ''}`, 'text-anchor="end"')}`).join('') + [2000, 4000, 6000, 8000].map((n) => txt(rx(n), 124, num(n, 0), 'text-anchor="middle"')).join('') + txt((X0 + X1) / 2, 138, 'voltas do motor por minuto', 'text-anchor="middle"')
        + `<path d="${d}" fill="none" stroke="${hex(RECEBE)}" stroke-width="2.6"/><line class="gasto" x1="${X0}" x2="${X1}" stroke="currentColor" stroke-width="2" stroke-dasharray="6 3"/>` + txt(X1 - 2, ry(18) - 5, 'alternador', 'text-anchor="end" font-weight="700"') + '<text class="gastoT" font-size="10" font-weight="700" fill="currentColor" text-anchor="end"></text>' + '<circle class="agora" r="5" stroke="#fff" stroke-width="1.5"/>', 'O alternador passa do consumo quando a rotação sobe')}<small>Setas e gráfico: <b style="color:${hex(RECEBE)}">verde</b>, do alternador (sobra); <b style="color:${hex(CEDE)}">vermelho</b>, da bateria (falta). ${marcaCor(CINZA, 'Cinza')}: a volta pelo metal.</small>`;
    }
  }
  // Os seis diodos do retificador: cada fio tem um para a saída e um para a volta. Acende o que está conduzindo.
  const esquema = h('div'); esquema.style.cssText = 'position:absolute;top:8px;right:8px;width:31%;box-sizing:border-box;border:1px solid var(--linha);border-radius:8px;padding:6px 10px;background:var(--papel);font-size:0.82rem;line-height:1.25;pointer-events:none;display:none'; palco.append(esquema);
  const diodo = (x: number, y: number, c: string) => `<g class="${c}" stroke="currentColor" fill="currentColor"><path d="M${x - 8} ${y + 7}H${x + 8}L${x} ${y - 6}Z"/><path d="M${x - 8} ${y - 7}H${x + 8}" stroke-width="2.5"/></g>`;
  esquema.innerHTML = `<b>Por dentro: seis diodos</b><svg viewBox="0 0 220 128" style="display:block;width:100%" role="img" aria-label="Três fios entram; seis diodos mandam a corrente para um lado só"><path d="M50 14H196M50 114H196" stroke="currentColor" stroke-width="2" fill="none"/><path d="M206 14l-12 -6v12z" fill="${hex(RECEBE)}"/><path d="M183 114l12 -6v12z" fill="${hex(CINZA)}"/>${txt(216, 32, 'sai', 'text-anchor="end"')}${txt(216, 104, 'volta', 'text-anchor="end"')}`
    + COR_FIO.map((c, f) => { const x = 66 + 44 * f, y = 49 + 16 * f; return `<path d="M${x} 14V114M8 ${y}H${x}" stroke="${c}" stroke-width="2" fill="none"/><circle cx="${x}" cy="${y}" r="3" fill="${c}"/>${txt(6, y - 3, `fio ${f + 1}`, `font-weight="700" style="fill:${c}"`)}${diodo(x, 32, `da${f}`)}${diodo(x, 98, `db${f}`)}`; }).join('') + '</svg><small>Verde: conduz agora. Cada um só deixa passar no sentido da ponta.</small>';
  const q = (s: string) => painel.querySelector(s);
  function mover(e: EstadoElet) {
    const p = estado.painel; if (p === 'nao') return;
    if (p === 'giro') {
      const P: [number, number][] = Array.from({ length: 86 }, (_, i) => { const n = GIRO_MIN + i * 100; return [n, altEm(n)]; }), area = (f: (n: number) => boolean) => { const L = P.filter(([n]) => f(n)); return L.length > 1 ? `${L.map(([n, i], k) => `${k ? 'L' : 'M'}${rx(n).toFixed(1)} ${ry(i).toFixed(1)}`).join('')}L${rx(L[L.length - 1][0]).toFixed(1)} ${ry(e.consumo).toFixed(1)}L${rx(L[0][0]).toFixed(1)} ${ry(e.consumo).toFixed(1)}Z` : ''; };
      q('.falta')!.setAttribute('d', area((n) => n <= e.inicio)); q('.falta')!.setAttribute('fill', hex(CEDE)); q('.sobra')!.setAttribute('d', area((n) => n >= e.inicio)); q('.sobra')!.setAttribute('fill', hex(RECEBE));
      const g = q('.gasto')!, t = q('.gastoT')!, a = q('.agora')!; g.setAttribute('y1', String(ry(e.consumo))); g.setAttribute('y2', String(ry(e.consumo))); t.setAttribute('x', String(X1 - 2)); t.setAttribute('y', String(ry(e.consumo) + 12)); t.textContent = `consumo: ${num(e.consumo, 1)} A`;
      a.setAttribute('cx', rx(e.rpm).toFixed(1)); a.setAttribute('cy', ry(e.alternador).toFixed(1)); a.setAttribute('fill', hex(e.saldo < 0 ? CEDE : RECEBE)); return;
    }
    const [y0, y1] = p === 'uma' ? [8, 84] : p === 'tres' ? [12, 104] : [8, 70], m = (y0 + y1) / 2, k = (y1 - y0) / 2;
    for (const f of p === 'uma' ? [0] : [0, 1, 2]) {
      q(`.o${f}`)!.setAttribute('d', onda1((t) => onda(f, t), teta, y0, y1)); const v = onda(f, teta), c = q(`.p${f}`); if (c) { c.setAttribute('cx', gx(0).toFixed(1)); c.setAttribute('cy', (m - k * v).toFixed(1)); if (p === 'uma') c.setAttribute('fill', hex(v >= 0 ? VAI : VOLTA)); }
      const s = q(`.v${f}`); if (s) s.textContent = Math.abs(v) < 0.05 ? 'quase zero' : `${v > 0 ? 'vai' : 'volta'} ${num(Math.abs(v) * 100, 0)} %`;
    }
    if (p === 'reg') for (const f of [0, 1, 2]) for (const [c, liga] of [[`.da${f}`, onda(f, teta) > 0.02], [`.db${f}`, onda(f, teta) < -0.02]] as const) { const g = esquema.querySelector<SVGGElement>(c)!; g.style.color = liga ? hex(RECEBE) : ''; g.style.opacity = liga ? '1' : '0.35'; }
    if (p === 'reg') q('.saida')!.setAttribute('d', onda1(retificada, teta, 8, 70));
    if (p === 'uma') {                                              // o ímã que está na frente da bobina 0 ao longo do giro: troca a cada 30 graus
      let s = ''; const g0 = ((teta * 180) / Math.PI) % 60; for (let i = -4; i <= 4; i++) { const c = 30 * i - g0, a = Math.max(-JAN, c - 15), b = Math.min(JAN, c + 15); if (b - a > 0.5) s += `<rect x="${gx(a).toFixed(1)}" y="90" width="${(gx(b) - gx(a)).toFixed(1)}" height="15" fill="${hex(i % 2 ? SUL : NORTE)}" stroke="#fff"/>${b - a > 9 ? `<text x="${gx((a + b) / 2).toFixed(1)}" y="101.5" text-anchor="middle" font-size="11" font-weight="700" fill="${i % 2 ? '#3d2363' : '#fff'}">${i % 2 ? 'S' : 'N'}</text>` : ''}`; } q('.polos')!.innerHTML = s;
    }
    if (p === 'tres') {                                             // distância entre o pico do fio 1 e o do fio 2: um terço de onda
      const g1 = 15 - (((teta * 180) / Math.PI) % 60), c = g1 < -30 ? g1 + 60 : g1; const a = gx(c), b = gx(c + 20); q('.terco')!.innerHTML = `<path d="M${a} 6V11M${a} 8.5H${b}M${b} 6V11" stroke="currentColor" stroke-width="1.5" fill="none"/>${b < X1 - 62 ? txt(b + 4, 10, '1/3 de onda') : ''}`;
    }
  }
  const A = (i: number) => `${num(i, 1)} A`, chave = `<span style="color:${hex(VAI)};font-weight:700">Laranja: vai</span>. <span style="color:${hex(VOLTA)};font-weight:700">Azul: volta</span>. <span style="font-weight:700">Cinza: quase zero</span>.`;
  let cartao0 = '', cartao1 = '', leitura = '';
  function mostrar(e: EstadoElet) {
    const r = num(Math.round(e.rpm / 100) * 100, 0), v = onda(0, teta);
    const a = `<b>Motor</b> <strong>${r} voltas/min</strong><small>na tela, ${LENTA} vezes mais devagar</small>`;
    const b = estado.exAlvo > 0 ? `<b>Alternador aberto</b> <strong>${ALT.dentes} bobinas</strong><small>e ${ALT.imas} ímãs (suposto) dentro do rotor</small>`
      : estado.painel === 'uma' ? `<b>Bobina marcada</b> <strong style="color:${hex(v >= 0 ? VAI : VOLTA)}">${Math.abs(v) < 0.05 ? 'quase zero' : `${v > 0 ? 'vai' : 'volta'} ${num(Math.abs(v) * 100, 0)} %`}</strong><small>${chave}</small>`
        : estado.painel === 'tres' ? `<b>Cada onda se repete</b> <strong>${num(e.freq, 0)} vezes/s</strong><small>${chave}</small>`
          : estado.painel === 'reg' ? `<b>Tensão na saída</b> <strong>${num(EL_VREG, 1)} V no máximo</strong><small>desligado do resto, o alternador daria ${num(e.vazio, 0)} V</small>`
            : `<b>Bateria</b> <strong style="color:${hex(e.saldo < 0 ? CEDE : RECEBE)}">${e.saldo < 0 ? 'cede' : 'recebe'} ${A(Math.abs(e.saldo))}</strong><small>alternador ${A(e.alternador)}, consumo ${A(e.consumo)}</small>`;
    if (a !== cartao0) gGiro.innerHTML = cartao0 = a; if (b !== cartao1) gSaldo.innerHTML = cartao1 = b;
    const lt = ([['Rotação do motor', `${num(e.rpm, 0)} voltas/min`], ['Vaivém da corrente', `${num(e.freq, 0)} vezes por segundo`], ['Corrente do alternador (conta do teste <a href="#E012">E012</a>)', A(e.alternador)], ['Farol e luzes', A(e.farol)], ['Ventoinha', A(e.ventoinha)], ['Central, painel e ABS', A(e.central)], ['Consumo', A(e.consumo)], ['Bateria', `${e.saldo < 0 ? 'cede' : 'recebe'} ${A(Math.abs(e.saldo))}`], ['Passa a sobrar a partir de', `${num(e.inicio, 0)} voltas/min`]] as const).map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('');
    if (lt !== leitura) leit.innerHTML = leitura = lt;
    const f = e.saldo < 0 ? `O alternador dá ${A(e.alternador)} e o consumo pede ${A(e.consumo)}: a bateria cede os ${A(-e.saldo)} que faltam.` : `O alternador dá ${A(e.alternador)} e o consumo leva ${A(e.consumo)}: sobram ${A(e.saldo)} para a bateria.`;
    if (frase.textContent !== f) frase.textContent = f;
  }

  // ---------- Laço ----------
  let teta = 0.12, t0 = performance.now(), parada = 0, ultimo = 0, tCalorT = 0;
  const cima = new THREE.Vector3(0, 1, 0), dv = new THREE.Vector3(), COBRE = new THREE.Color(0x96979b), CV = new THREE.Color(VAI), CA = new THREE.Color(VOLTA);
  function quadro(agora: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.1)); t0 = agora;
    const w = palco.clientWidth, hh = palco.clientHeight, pr = renderer.getPixelRatio();
    if (renderer.domElement.width !== Math.round(w * pr) || renderer.domElement.height !== Math.round(hh * pr)) { renderer.setSize(w, hh, false); camera.aspect = w / hh; if (w >= 640 !== larga) montarPainel(); if (!camAlvo) irPara(vistaAtual); }
    if (estado.rpm !== estado.alvo) { const d = estado.alvo - estado.rpm, s = dt * 1500; estado.rpm = Math.abs(d) < s ? estado.alvo : estado.rpm + Math.sign(d) * s; poeRpm(estado.rpm); }
    else if (estado.ciclo) { parada += dt; if (parada > 3.5) { parada = 0; estado.alvo = estado.ciclo[estado.alvo === estado.ciclo[0] ? 1 : 0]; } }
    estado.ex += (estado.exAlvo - estado.ex) * Math.min(1, dt * 5); if (Math.abs(estado.ex - estado.exAlvo) < 0.002) estado.ex = estado.exAlvo;
    const gira = estado.girar && estado.exAlvo === 0; if (gira) teta += ((estado.rpm / 60) * 2 * Math.PI * dt) / LENTA; else if (estado.exAlvo > 0) teta += (Math.round(teta / (2 * Math.PI)) * 2 * Math.PI - teta) * Math.min(1, dt * 5);   // aberto: para com a chaveta para cima
    const e = estadoElet(estado.rpm, estado.farol, estado.ventoinha), junto = estado.ex < 0.02 && estado.exAlvo === 0, W = [0, 1, 2].map((f) => onda(f, teta));
    for (const { nome, k, m, mat } of vivas.values()) {
      const p = poseElet(nome, k, teta, estado.ex); m.rotation.z = p.a; m.position.copy(V(p.o));
      if (nome === 'bobina') { const i = junto ? W[faseDoDente(k)] : 0; mat.color.copy(COBRE); if (junto) mat.color.lerp(i >= 0 ? CV : CA, Math.min(1, Math.abs(i) * 1.15)); else mat.color.set(PARTES_ELET.bobina.cor); mat.emissive.copy(mat.color).multiplyScalar(0.35 * Math.abs(i)); }
      if (nome === 'ventoinha_helice' && estado.ventoinha && gira) m.rotation.z = -agora / 260; else if (nome === 'ventoinha_helice') m.rotation.z = 0.3;
      if (nome === 'farol_lampada' || nome === 'farol_lente') { mat.emissive.set(estado.farol ? 0xffd75a : 0x000000); mat.opacity = nome === 'farol_lente' ? (estado.farol ? 0.55 : 0.3) : 1; }
      if (nome === 'farol_corpo') mat.emissive.set(estado.farol ? 0x4a3c10 : 0x000000);
    }
    for (const n of Object.keys(malhasFio) as NomeFio[]) malhasFio[n].visible = fioVisivel(n);
    const daBateria = e.saldo < 0 ? -e.saldo / e.consumo : 0;       // parte do consumo que vem da bateria
    for (const f of filas) {
      const c = percursos[f.fio], ligada = fioVisivel(f.fio), ac = f.fio.startsWith('fase') ? W[Number(f.fio.slice(5))] : null;
      const i = ac !== null ? 0 : f.fio === 'saida' ? e.alternador : f.fio.startsWith('fusivel') ? e.saldo : f.fio === 'farol' ? e.farol : f.fio === 'ventoinha' ? e.ventoinha : f.fio === 'menos' ? e.saldo : f.fio === 'terra_regulador' ? -e.alternador : f.fio === 'terra_farol' ? e.farol : f.fio === 'terra_ventoinha' ? e.ventoinha : e.central;
      const volta = f.fio === 'menos' || f.fio.startsWith('terra');
      if (ac === null && estado.girar) f.f = (((f.f + (Math.sign(i) * (8 + 2.6 * Math.abs(i)) * dt) / f.ate) % 1) + 1) % 1;
      f.m.forEach((m, k) => {
        if (!ligada || (ac === null && Math.abs(i) < 0.05)) { m.visible = false; return; } m.visible = true;
        // Nos três fios a corrente vai e volta: a seta anda para lá e para cá, no mesmo lugar, e encolhe quando a corrente passa por zero.
        const vaivem = ac === null ? 0 : -9 * Math.cos(ALT.pares * teta - (Number(f.fio.slice(5)) * 2 * Math.PI) / 3), x = ac === null ? ((k / f.m.length + f.f) % 1) * f.ate : 14 + ((c.L - 26) * (k + 0.5)) / f.m.length + vaivem;
        const { o, d } = noFio(c, x), sentido = ac !== null ? Math.sign(ac) || 1 : Math.sign(i), ponta = Math.min(1, x / 9, (f.ate - x) / 9); m.position.copy(V(o)); m.quaternion.setFromUnitVectors(cima, dv.set(...d).multiplyScalar(sentido).normalize());
        m.scale.setScalar(ac !== null ? 0.3 + 0.8 * Math.abs(ac) : Math.max(0.15, ponta));
        m.material = MS[ac !== null ? (ac >= 0 ? VAI : VOLTA) : volta ? CINZA : f.fio.startsWith('fusivel') ? (i < 0 ? CEDE : RECEBE) : f.fio !== 'saida' && ((k * 0.618 + 0.31) % 1) < daBateria ? CEDE : RECEBE];
      });
    }
    const frente = junto && estado.modo === 'frente'; letras.forEach((s, k) => { const a = teta + (2 * Math.PI * k) / ALT.imas; s.visible = frente && Math.cos(a - (140 * Math.PI) / 180) < 0.985; s.scale.setScalar(w < 500 ? 0.0092 : 0.0074); s.position.copy(V([55.4 * Math.cos(a), 55.4 * Math.sin(a), 16])); });
    for (const s of numeros) { s.visible = frente && estado.painel === 'tres'; s.scale.setScalar(w < 500 ? 0.0077 : 0.0064); } for (const s of placas) s.visible = frente && estado.painel === 'tres'; marcada.visible = frente && estado.painel === 'uma'; arcoGiro.visible = junto && estado.ver !== 'regulador';
    tCalorT = (tCalorT + dt * 0.45) % 1; calor.forEach(({ m, y, s }, i) => { const t = (tCalorT + i * 0.17) % 1; m.visible = estado.modo === 'regulador' && junto; m.position.copy(V([195 + s * (53 + 14 * t), 5 + y, 12])); (m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, 5 * t, 2.6 * (1 - t)); });
    const { dir, alto, baixo } = livre(), kx = Math.min(1, dt * 6); desvio.x += (dir / 2 - desvio.x) * kx; desvio.y += ((baixo - alto) / 2 - desvio.y) * kx; camera.setViewOffset(w, hh, desvio.x, desvio.y, w, hh);
    if (camAlvo) { ctl.target.lerp(camAlvo.alvo, Math.min(1, dt * 5)); camera.position.lerp(camAlvo.pos, Math.min(1, dt * 5)); if (camera.position.distanceTo(camAlvo.pos) < 5e-4) camAlvo = null; }
    ctl.update(); camera.updateMatrixWorld(); nomear(w, hh, e, dir); renderer.render(cena, camera);
    if (agora - ultimo > 60) { ultimo = agora; mostrar(e); mover(e); }
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio ----------
  interface Cena1 { modo: string; ver?: VerE; ex?: number; painel?: PainelE; rpm?: number; ciclo?: [number, number]; ventoinha?: boolean }
  const cena1 = (c: Cena1) => {
    estado.exAlvo = c.ex ?? 0; poeEx(estado.exAlvo); estado.ver = c.ver ?? 'tudo'; selVer.value = estado.ver; estado.modo = c.modo; estado.painel = c.painel ?? 'nao'; estado.farol = true; poeFarol(true); estado.ventoinha = c.ventoinha ?? true; poeVent(estado.ventoinha);
    estado.rpm = estado.alvo = c.ciclo?.[0] ?? c.rpm ?? 3000; poeRpm(estado.rpm); estado.ciclo = c.ciclo ?? null; parada = 0; estado.girar = true; poeGirar(true); montarPainel(); mostrar(estadoElet(estado.rpm, estado.farol, estado.ventoinha)); aplicar(); irPara(c.modo);
  };
  const lar = (x: string) => `<b style="color:#c25a10">${x}</b>`, azul = (x: string) => `<b style="color:#2f6fd0">${x}</b>`, verde = (x: string) => `<b style="color:#1b8a47">${x}</b>`, verm = (x: string) => `<b style="color:#d6281e">${x}</b>`;
  const lentaT = estadoElet(LENTA_RPM, true, true), altaT = estadoElet(5000, true, true), regT = estadoElet(4000, true, true);
  const volta = passeio([
    { titulo: 'O caminho da eletricidade', texto: `A moto fabrica a própria eletricidade. O motor gira o alternador, embaixo, à esquerda. Dele saem três fios amarelos, em que a corrente vai (${lar('laranja')}) e volta (${azul('azul')}). O regulador a transforma em corrente de um sentido só (${verde('verde')}). Depois o fio se divide: uma parte alimenta o farol, a ventoinha e a central, e o que sobra passa pelo fusível e carrega a bateria. Quando é a bateria que cede, a corrente dela passa pelo mesmo fusível. Ele é o ponto fraco de propósito: queima antes dos fios se a corrente for demais. A corrente sempre fecha a volta (setas cinza): sai das cargas e da bateria pelos fios pretos, corre pelo metal da moto, em marrom, e volta ao regulador. As peças foram aproximadas para caberem na tela.`,
      fazer: () => cena1({ modo: 'geral', rpm: 4000 }) },
    { titulo: 'O que tem dentro do alternador', texto: `São duas partes, e uma não encosta na outra. O rotor é um copo de aço com ímãs colados por dentro. Ele é preso à ponta do virabrequim, e a chaveta não deixa o copo escorregar: por isso o rotor gira sempre junto com o motor. O estator é uma roda de ${ALT.dentes} dentes de aço, com fio de cobre enrolado em cada um. Ele é parafusado na tampa e fica parado, dentro do copo. As pontas das bobinas saem juntas por uma capa preta, e dela seguem os três fios amarelos. O sensor conta os ${ALT.ressaltos} ressaltos do lado de fora do rotor e informa à central a rotação do motor.`,
      fazer: () => cena1({ modo: 'aberta', ver: 'alternador', ex: 1 }) },
    { titulo: 'Os ímãs giram, a corrente nasce', texto: `O alternador montado, visto de frente, sem a tampa. Os ímãs se alternam: norte (N), sul (S), norte, sul. Siga a bobina com o círculo preto. Quando o ímã da frente dela é trocado pelo outro, o magnetismo no dente muda, e essa mudança empurra a corrente no fio. Na troca de N por S a corrente vai (${lar('laranja')}); na troca de S por N ela volta (${azul('azul')}). Com um ímã parado na frente não haveria corrente nenhuma. É por isso que ela vai e volta, e que o motor precisa girar. Pôr a corrente máxima bem na troca do ímã é uma simplificação: na moto ela atrasa um pouco.`,
      fazer: () => cena1({ modo: 'frente', ver: 'alternador', painel: 'uma', rpm: 1600 }) },
    { titulo: 'Três fios, três ondas', texto: `As ${ALT.dentes} bobinas trabalham em três grupos de seis, com os números 1, 2 e 3. Cada grupo alimenta o fio de mesmo número. Em cada instante, as seis bobinas de um grupo têm na frente seis ímãs diferentes, mas todos do mesmo polo: por isso mudam de cor juntas. Os outros dois grupos fazem o mesmo um pouco depois: as ondas ficam separadas por um terço de onda. Assim, quando um fio passa pelo zero, os outros dois estão trabalhando, e a entrega nunca para. A cada volta do motor, cada onda se repete ${ALT.pares} vezes, uma para cada par de ímãs (o número de ímãs é suposto).`,
      fazer: () => cena1({ modo: 'frente', ver: 'alternador', painel: 'tres', rpm: 1600 }) },
    { titulo: 'O regulador: um sentido só, até 14,4 volts', texto: `O regulador faz dois serviços. O primeiro: a bateria só carrega com corrente num sentido, e ele tem diodos, que são portas de mão única. A corrente que chega pelos três fios, indo (${lar('laranja')}) e voltando (${azul('azul')}), sai por um fio só, sempre para o mesmo lado (${verde('verde')}). O segundo: a ${num(regT.rpm, 0)} voltas, o alternador desligado do resto daria ${num(regT.vazio, 0)} volts (número do manual da versão a carburador). Sem limite, a tensão subiria demais e estragaria a bateria e a central. O regulador segura a saída em ${num(EL_VREG, 1)} volts. A corrente passa sempre por dois diodos em seguida, e cada um consome uns ${num(ENTRADA_ELET.Vd, 1)} volt (valor típico): ${num(2 * ENTRADA_ELET.Vd, 1)} volt vezes ${A(regT.alternador)} dá perto de ${num(regT.diodos, 0)} watts de calor, que as aletas jogam no ar. Como ele limita a tensão não está nos manuais.`,
      fazer: () => cena1({ modo: 'regulador', ver: 'regulador', painel: 'reg', rpm: 4000 }) },
    { titulo: 'Marcha lenta gasta, estrada carrega', texto: `Farol e ventoinha estão ligados, e o consumo é de ${A(lentaT.consumo)}. Em marcha lenta, a ${num(LENTA_RPM, 0)} voltas, o alternador dá só ${A(lentaT.alternador)}: a bateria cede os ${A(-lentaT.saldo)} que faltam (${verm('setas vermelhas')}, saindo dela). A 5.000 voltas ele dá ${A(altaT.alternador)}, e a bateria recebe os ${A(altaT.saldo)} que sobram (${verde('setas verdes')}, entrando nela). Acima de 4.000 voltas a curva quase não sobe mais, porque as próprias bobinas seguram a corrente. Desligue a ventoinha ou mude a rotação, nos controles da página. Bateria já cheia aceita bem menos do que sobra. As correntes são calculadas, não medidas, e o consumo da ventoinha e da central é suposto.`,
      fazer: () => cena1({ modo: 'geral', painel: 'giro', ciclo: [LENTA_RPM, 5000] }) },
  ], () => { estado.ciclo = null; estado.painel = 'nao'; estado.exAlvo = 0; poeEx(0); estado.ver = 'tudo'; selVer.value = 'tudo'; estado.modo = 'geral'; montarPainel(); aplicar(); irPara('geral'); });
  comando.before(volta.el);
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });

  const base = import.meta.env.BASE_URL, cotas = h('details', { class: 'fatos' });
  cotas.innerHTML = '<summary>De onde vem cada medida (e o que é suposto)</summary><table><tbody>' + COTAS_ELET.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
    + '</tbody></table><p class="nota">O roxo dos ímãs, o laranja e o azul das bobinas e as cores das setas são do desenho. O amarelo dos três fios é o do diagrama. O vermelho da tampa da bateria é o da prancha.</p>';
  const refs = h('details', { class: 'fatos referencias' }), fig = (a: string, l: string) => `<figure><img loading="lazy" src="${base}${a}" alt="${l}"><figcaption>${l}</figcaption></figure>`;
  refs.innerHTML = '<summary>Fotos e pranchas de referência</summary><div class="figs">' + fig('catalogo/fotos/ug2-22.jpg', 'Catálogo UG2, prancha 22: rotor e estator') + fig('catalogo/fotos/PD402006-rota-1.jpg', 'Regulador PD402006, foto de anúncio') + fig('catalogo/fotos/DH201124-rota-1.jpg', 'Relé de partida DH201124, com o fusível, foto de anúncio') + fig('catalogo/fotos/ug2-50.jpg', 'Catálogo UG2, prancha 50: bateria') + fig('pecas/eletrica-circuito-carga.png', 'Diagrama do circuito de carga, nota de treinamento da FI') + '</div>';
  visual.append(cotas, refs);
  montarPainel(); aplicar(); irPara('geral', true); requestAnimationFrame(() => volta.comecar()); requestAnimationFrame(quadro);
}
