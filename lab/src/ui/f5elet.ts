// F5 · Elétrica no lugar, em 3D (P10.4): o caminho da corrente da E012 nas peças (rotor de ímãs girando com o
// virabrequim → estator → 3 fios → regulador/retificador → emenda; dela, para o chicote (farol, painel e ventoinha) e, pelo fusível no
// relé, para a bateria), com a corrente do alternador, o consumo e o saldo da bateria pelo mesmo modelo da E012 (alternador de ímã
// permanente calibrado em 55 V a 4000 rpm e 17,2 A a 4000 rpm em 14 V), vista explodida reversível, isolamento, ficha de
// cada peça e os procedimentos do manual (bateria e magneto).
// O contexto (carcaça, cilindro, virabrequim, quadro e ventoinha) vem do trem de força, do freio dianteiro e do arrefecimento.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as EL from '../modelos/eletrica';
import { entradaEletrica } from '../parametros';
import { geometriaArref } from '../pecas/arrefecimento';
import { geometriaEletrica, refEletrica, trechosDaCarga } from '../pecas/eletrica';
import { esc, geometriaFreioD, soma, sub, unit, type Geometria, type V3 } from '../pecas/freio-d';
import { bielaEm, geometriaTrem, refTrem } from '../pecas/trem-forca';
import { peca } from '../pecas/grafo';
import { h, num } from './comum';
import { girarEmYMoto, malha, mostrarFicha as ficharPeca, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'O rotor gira sempre junto com o virabrequim, mas a corrente que o alternador entrega quase para de crescer acima de uns 4000 rpm. O que no estator segura a corrente quando a rotação sobe?',
  'O regulador fica longe do motor, sob o banco, e é cheio de aletas. Com a bateria cheia, para onde vai a energia que o alternador continua produzindo?',
  'As cargas saem do fio do regulador antes do fusível principal, que fica no relé de partida. Então que corrente passa por esse fusível: a do alternador inteira, ou só a que entra na bateria e sai dela?',
];
const CONTEXTO = new Set(['motor.carcaca', 'motor.cilindro', 'motor.virabrequim', 'motor.pistao', 'motor.biela', 'quadro.tanque', 'arref.ventoinha']);
const RPM = Math.PI / 30;

export function montarF5Elet(el: HTMLElement, arg = '') {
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
  const eH4 = entradaEletrica(), eLed = entradaEletrica({}, 'eletrica.farol_led');
  let e = eH4;                                            // a base é a H4 da FI anterior; o LED da UG2 tem potência suposta (P59)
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
  marca(`Farol de LED, como na UG2: ${num(eLed.farol, 0)} W supostos (desmarcado: a lâmpada H4 de ${num(eH4.farol, 0)} W da FI anterior)`, false, (x) => { e = x ? eLed : eH4; atualizar(); });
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
      case 'eletrica.farol': return a.farolAceso ? `aceso: ${num(e.farol + e.posicao, 0)} W com as luzes de posição, ${A((e.farol + e.posicao) / e.Vreg)} (${e === eLed ? 'LED, potência suposta' : 'conta da lâmpada H4 da FI anterior; o da UG2 é de LED'})` : a.parado ? 'apagado (só acende com o motor ligado)' : 'desligado (só para comparar)';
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
