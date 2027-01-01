// F5 · Trem de força no lugar, em 3D: do pistão ao pneu traseiro, girando com as relações oficiais,
// com os números da E004 em cada peça, vista explodida, isolamento, ficha e procedimento do manual.
import * as THREE from 'three';
import { GLTFLoader } from './leitor-glb';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { bielaManivela, cadeiaTorque, interpolar } from '../modelos/trem';
import { capacidade } from '../modelos/embreagem';
import { curvaTorque, entradaEmbreagem, trem, valor } from '../parametros';
import { afastamento, AMPLIA, aperto, COM_O_PLATO, COTAS_EMBREAGEM, deslocar, giroDoPlato, LADO, M, passoCubo, PECAS_EMBREAGEM, RAMPA, refEmbreagem } from '../pecas/embreagem';
import { comY, esc, soma, sub, unit, type V3 } from '../pecas/freio-d';
import { bielaEm, geometriaTrem, refTrem, trajetoCorrente } from '../pecas/trem-forca';
import { grafo, peca } from '../pecas/grafo';
import { h, num } from './comum';
import { chamadas, cortar, materialDeCorte, passeio, seta, type Chamada } from './mecanismo';
import { malha, mostrarFicha, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'Em 1ª marcha, quantas voltas o virabrequim dá para a roda traseira dar uma volta? E em 6ª?',
  'O pinhão e a coroa giram no mesmo sentido ou em sentidos contrários? E o virabrequim em relação à roda?',
  'Puxando a manete da embreagem, o que continua girando e o que para?',
];

interface Item { id: string; grupo: THREE.Group; mats: THREE.MeshStandardMaterial[]; rotulo: V3; explosao: V3; extra: THREE.Vector3; contexto: boolean; centro?: V3 }

export function montarF5Trem(el: HTMLElement, arg?: string) {
  el.append(h('h2', {}, 'Trem de força no lugar, em 3D: do pistão ao pneu'));
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/F5-trem-de-forca.md</code>):<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Os <strong>dentes de todas as engrenagens são oficiais</strong> (manual de serviço) e a distância pinhão–coroa sai da corrente de 108 elos. '
    + 'As posições do motor e do câmbio, a inclinação do cilindro e o lado da corrente são estimados (<em>a conferir</em>). Tudo gira em câmera lenta com as relações reais.</p>';
  el.append(av);
  const conv = h('p'); conv.innerHTML = [['cambio', 'Ver o câmbio por dentro'], ['valvulas', 'Ver as válvulas por dentro']].map(([r, x]) => `<a class="convite" style="display:inline-block;text-decoration:none;margin:0 8px 8px 0" href="#F5-TREM/${r}">${x}, em 6 passos</a>`).join(''); el.append(conv);

  const convite = document.createElement('button');
  convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Embreagem por dentro: passeio em 6 passos';
  el.append(convite);
  const grade = h('div', { class: 'grade f5' });
  const visual = h('div', { class: 'visual' });
  const lado = h('div', { class: 'lado' });
  grade.append(visual, lado);
  el.append(grade);
  const palco = h('div', { class: 'palco3d' });
  const rotulos = h('div', { class: 'rotulos3d' });
  palco.append(rotulos);
  visual.append(palco);
  const comando = h('div', { class: 'comando3d' });
  visual.append(comando);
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
  ctl.enableDamping = true; ctl.zoomToCursor = true;
  let focoAlvo: THREE.Vector3 | null = null;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x445066, 2.2));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(-1.5, 2.5, 1.2); cena.add(sol);
  const luzDaCamera = new THREE.DirectionalLight(0xffffff, 1.3); luzDaCamera.position.set(-0.3, 0.4, 1); camera.add(luzDaCamera); cena.add(camera);
  const r = refTrem();
  const chao = new THREE.GridHelper(2.4, 24, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.25; (chao.material as THREE.Material).transparent = true;
  chao.position.copy(v3([0.4, 0, 0])); cena.add(chao);

  const geos = geometriaTrem();
  const CENTRO: Record<string, V3> = {
    'roda.t': r.eixoTraseiro, 'trans.coroa': r.eixoTraseiro, 'trans.pinhao': r.pinhao, 'cambio.eixo_saida': r.pinhao,
    'cambio.eixo_entrada': r.eixoEntrada, ...Object.fromEntries(PECAS_EMBREAGEM.map((id) => [id, r.eixoEntrada])),
    'motor.virabrequim': r.virabrequim, 'trans.primaria_motora': r.virabrequim,
  };
  const daEmbreagem = new Set(PECAS_EMBREAGEM);
  const itens = new Map<string, Item>();
  for (const g of geos) {
    const grupo = new THREE.Group();
    const mats: THREE.MeshStandardMaterial[] = [];
    for (const [k, f] of g.formas.entries()) {
      const mat = materialDeCorte(g.cores?.[k] ?? g.cor, { opacity: g.contexto ? 0.16 : 1, depthWrite: !g.contexto }, ['u17.9', 'embreagem.discos', 'u17.8', 'p18.13'].includes(g.id) ? -1 : 1);
      mats.push(mat);
      const m = malha(f, mat); m.userData.peca = g.id; grupo.add(m);
    }
    cena.add(grupo);
    itens.set(g.id, { id: g.id, grupo, mats, rotulo: g.rotulo, explosao: daEmbreagem.has(g.id) ? [0, 0, 0] : g.explosao, extra: new THREE.Vector3(), contexto: g.contexto === true, centro: CENTRO[g.id] });
  }
  // Roletes da corrente: um por elo, andando pelo trajeto.
  const nElos = Math.round(valor('corrente.elos'));
  const curvaCorrente = new THREE.CatmullRomCurve3(trajetoCorrente(r).map(v3), true, 'centripetal');
  const roletes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0051, 0.0051, 0.012, 10), new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.5, roughness: 0.4 }), nElos);
  cena.add(roletes);

  // Marcas pintadas lado a lado, para ver quem gira: uma na ponta e nas costas de um dedo da cesta (motor), outra na aba do cubo (câmbio).
  const re = refEmbreagem(), lc = r.ladoCorrente;
  for (const [id, raio, s, dims] of [
    ['embreagem.cesta', (M.cestaInt + M.cestaExt) / 2, M.sDedo, [0.0034, 0.001, 0.005]],
    ['embreagem.cesta', M.cestaExt, M.sDedo - 0.012, [0.0008, 0.024, 0.005]],
    ['u17.9', 0.049, re.sPack1 + M.espAba, [0.0105, 0.001, 0.005]],
  ] as [string, number, number, [number, number, number]][]) {
    const a = Math.PI / 8;                          // no meio de um dedo
    const m = malha({ tipo: 'caixa', centro: [r.eixoEntrada[0] + raio * Math.cos(a), r.yPrimaria - lc * (s + (dims[1] < 0.002 ? 0.0004 : 0)), r.eixoEntrada[2] + raio * Math.sin(a)], ex: [Math.cos(a), 0, Math.sin(a)], dims }, materialDeCorte(0xffffff));
    m.userData.peca = id; m.material = new THREE.MeshBasicMaterial({ color: 0xe0218a, side: THREE.DoubleSide, transparent: true });
    const it = itens.get(id)!;
    it.grupo.add(m); it.mats.push(m.material as THREE.MeshStandardMaterial);
  }
  const baseFilhos = new Map(PECAS_EMBREAGEM.map((id) => [id, itens.get(id)!.grupo.children.map((c) => c.position.x)]));
  // Platô e cubo detalhados (Blender, das fotos) tomam o lugar dos simples; se não carregarem, ficam os simples.
  for (const [id, arquivo, cor, hachura] of [['u17.5', 'plato', '#2f6db0', 1], ['u17.9', 'cubo', '#69a8e8', -1]] as const) {
    new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/embreagem-${arquivo}.glb`, (gltf) => {
      const it = itens.get(id)!, n = geos.find((g) => g.id === id)!.formas.length, mat = materialDeCorte(cor, {}, hachura);
      const giro = new THREE.Matrix4().makeRotationY(Math.PI / 2);        // GLB em ISO, como a casca
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const m = new THREE.Mesh((o.geometry as THREE.BufferGeometry).clone().applyMatrix4(o.matrixWorld).applyMatrix4(giro), mat);
        m.position.copy(v3(comY(r.eixoEntrada, r.yPrimaria))); m.userData.peca = id;
        baseFilhos.get(id)!.push(m.position.x); it.grupo.add(m);
      });
      it.mats.push(mat);
      it.grupo.children.slice(0, n).forEach((c) => { c.visible = false; });
      aplicarVisual();
    });
  }
  // Corte de um quarto (atrás e em cima), com os planos passando pelo eixo de entrada.
  const PLANOS = [new THREE.Plane(new THREE.Vector3(0, 0, -1), -r.eixoEntrada[0]), new THREE.Plane(new THREE.Vector3(0, -1, 0), r.eixoEntrada[2])];

  const alvo0 = v3([0.38, 0, 0.36]);
  ctl.target.copy(alvo0);
  camera.position.copy(alvo0.clone().add(v3([0.3, r.ladoCorrente * 2.4, 0.4])));

  // ---------- Controles ----------
  const estado = { rpm: 3000, marcha: 1, manete: 0, maneteAlvo: 0, corte: false, repete: false, setas: '' as '' | 'aperta' | 'solta', lenta: 100, explosao: 0, isolar: 'tudo', nomes: true, carcaca: true, selecionada: 'cambio.eixo_entrada' };
  const form = h('form', { class: 'controles' });
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void, onde?: HTMLElement) => {
    const lab = h('label'); const out = h('output');
    lab.append(h('span', {}, rot), out);
    const i = document.createElement('input');
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo), value: String(v) });
    const mostrar = () => { out.textContent = fmt(Number(i.value)); };
    i.addEventListener('input', () => { mostrar(); aoMudar(Number(i.value)); });
    lab.append(i); (onde ?? form).append(lab); mostrar();
    return (x: number) => { i.value = String(x); mostrar(); };
  };
  const escolha = (rot: string, opcoes: [string, string][], v: string, aoMudar: (x: string) => void) => {
    const s = document.createElement('select');
    s.innerHTML = opcoes.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('');
    s.addEventListener('change', () => aoMudar(s.value));
    const lab = h('label', { class: 'escolha' }); lab.append(h('span', {}, rot), s); form.append(lab);
    return (x: string) => { s.value = x; };
  };
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void, onde?: HTMLElement) => {
    const lab = h('label', { class: 'marca' });
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = v;
    i.addEventListener('change', () => aoMudar(i.checked));
    lab.append(i, h('span', {}, rot)); (onde ?? form).append(lab);
    return (x: boolean) => { i.checked = x; };
  };
  const poeManete = slider('Manete da embreagem', 0, 1, 0.01, 0, (x) => (x === 0 ? 'solta' : x === 1 ? 'toda puxada' : `${num(x * 100, 0)} % puxada`), (x) => { estado.manete = estado.maneteAlvo = x; atualizar(); }, comando);
  const poeCorte = marca('Cortar um quarto da embreagem', false, (x) => { estado.corte = x; aplicarVisual(); }, comando);
  const giros = h('div', { class: 'giros' });
  palco.append(giros);
  const frase = h('p', { class: 'frase' });
  comando.append(frase);
  slider('Rotação do motor', 1500, 10500, 100, estado.rpm, (x) => `${num(x, 0)} rpm`, (x) => { estado.rpm = x; atualizar(); });
  const poeMarcha = escolha('Marcha', [['0', 'Neutro'], ...[1, 2, 3, 4, 5, 6].map((i) => [String(i), `${i}ª`] as [string, string])], '1', (x) => { estado.marcha = Number(x); atualizar(); aplicarVisual(); });
  escolha('Câmera lenta', [['20', '20 vezes mais devagar'], ['100', '100 vezes'], ['500', '500 vezes']], '100', (x) => { estado.lenta = Number(x); });
  const poeExplosao = slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.explosao = x; });
  marca('Mostrar a carcaça e o cilindro (transparentes)', true, (x) => { estado.carcaca = x; aplicarVisual(); });
  const marcaCarcaca = form.lastElementChild as HTMLElement;
  marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  const VISTAS: Record<string, [V3, V3]> = {
    lado: [[0.38, 0, 0.36], [0.3, r.ladoCorrente * 2.4, 0.4]],
    embreagem: [soma(comY(r.eixoEntrada, r.yPrimaria - lc * 0.028), [0, 0, -0.008]), [-0.18, -lc * 0.33, 0.16]],
    embreagemCorte: [soma(comY(r.eixoEntrada, r.yPrimaria - lc * 0.03), [0, 0, -0.004]), [-0.305, -lc * 0.12, 0.12]],
    embreagemAberta: [comY(r.eixoEntrada, r.yPrimaria - lc * 0.21), [-0.62, -lc * 0.42, 0.3]],
    motor: [soma(r.virabrequim, esc(r.cilindro, 0.07)), [0.35, r.ladoCorrente * 0.45, 0.1]],
    cambio: [soma(r.pinhao, [0.03, 0, 0.03]), [0.05, r.ladoCorrente * 0.35, 0.3]],
    corrente: [soma(esc(soma(r.pinhao, r.eixoTraseiro), 0.5), [0, r.yCorrente, 0]), [0.0, r.ladoCorrente * 1.1, 0.05]],
  };
  let camAlvo: { alvo: THREE.Vector3; pos: THREE.Vector3 } | null = null;
  /** Leva a câmera até a vista; em tela estreita, mais longe, para a peça caber. */
  const irPara = (x: string, ja = false) => {
    const [a, d] = VISTAS[x], k = Math.max(1, 1.15 / (palco.clientWidth / Math.max(1, palco.clientHeight)));
    focoAlvo = null;
    camAlvo = { alvo: v3(a), pos: v3(soma(a, esc(d, k))) };
    if (ja) { ctl.target.copy(camAlvo.alvo); camera.position.copy(camAlvo.pos); camAlvo = null; }
  };
  renderer.domElement.addEventListener('pointerdown', () => { camAlvo = null; });
  renderer.domElement.addEventListener('wheel', () => { camAlvo = null; }, { passive: true });
  const poeVista = escolha('De onde olhar', [['lado', 'Vista: lado da corrente'], ['embreagem', 'Vista: lado da embreagem'], ['motor', 'Vista: pistão, biela e virabrequim'], ['cambio', 'Vista: câmbio de perto'], ['corrente', 'Vista: corrente, pinhão e coroa']], 'lado', (x) => {
    irPara(x, true);
  });
  const poeIsolar = escolha('O que ver', [['tudo', 'Mostrar tudo'], ['embreagem', 'Só a embreagem'], ...grafo.sistemas.filter((s) => s.pagina === 'F5-TREM').map((s) => [s.id, `Isolar: ${s.nome}`] as [string, string]), ['caminho', 'Isolar: só o caminho do torque na marcha engatada']], 'tudo', (x) => { estado.isolar = x; aplicarVisual(); });
  lado.append(form);
  const leit = h('dl', { class: 'leituras f5' });
  lado.append(leit);
  const proc = h('div', { class: 'procedimento' });
  lado.append(proc);
  const ficha = h('div', { class: 'ficha' });
  visual.append(ficha);
  const base = import.meta.env.BASE_URL;
  const refs = h('details', { class: 'fatos referencias' });
  refs.innerHTML = '<summary>Imagens de referência do catálogo de peças</summary><div class="figs">'
    + `<figure><img loading="lazy" src="${base}pecas/p07-virabrequim.jpg" alt="Catálogo, virabrequim, biela e pistão"><figcaption>Prancha 7: virabrequim, biela e pistão.</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}pecas/p18-embreagem.jpg" alt="Catálogo, embreagem"><figcaption>Prancha 18: embreagem (cesta, discos, cubo, molas).</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}pecas/p08-transmissao.jpg" alt="Catálogo, transmissão"><figcaption>Prancha 8: câmbio (eixos e engrenagens).</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}pecas/p36-cubo-traseiro-relacao.jpg" alt="Catálogo, cubo traseiro e relação"><figcaption>Prancha 36: cubo traseiro, coroa e corrente.</figcaption></figure>`
    + '</div><p class="fonte">Catálogo de peças NS200 (BS IV), <code>manuais/bajaj-pulsar-ns200-parts-manual.pdf</code>.</p>';
  visual.append(refs);

  // ---------- Números (modelo da E004) ----------
  const T = trem();
  const curva = curvaTorque();
  let theta = 0;
  const N = (x: number) => `${num(x, 0)} N`;
  const Nm = (x: number) => `${num(x, 1)} N·m`;
  const e013 = entradaEmbreagem();
  const massa = valor('moto.massa_ordem_de_marcha') + valor('piloto.massa'), rRoda = valor('pneu.t.raio') * valor('pneu.fator_raio_dinamico');
  let wCubo = (estado.rpm * Math.PI) / 30 / T.primaria;            // rad/s de verdade; o desenho gira em câmera lenta
  let travado = true;
  /** Estado da embreagem agora: quanto aperta, quanto torque aguenta e se o cubo já acompanha a cesta. */
  function embreagem() {
    const w = (estado.rpm * Math.PI) / 30, wCesta = w / T.primaria, ap = aperto(estado.manete);
    const cap = capacidade(e013, e013.x0) * ap, pedido = interpolar(curva, w) * T.primaria;
    const aberta = ap === 0;
    if (travado && !aberta && cap >= pedido) wCubo = wCesta;       // já presa e com reserva: mudar a rotação do motor não a faz patinar
    const junto = !aberta && wCubo > wCesta * 0.999;
    travado = junto;
    return { wCesta, ap, cap, pedido, aberta, junto, patina: !aberta && !junto, folga: afastamento(estado.manete, valor('embreagem.curso_afastamento')) };
  }
  function valores() {
    const w = (estado.rpm * Math.PI) / 30;
    const Tm = interpolar(curva, w);
    const em = embreagem(), acoplado = !em.aberta && estado.marcha > 0;
    // Patinando, à roda só chega o que os discos passam, na rotação do cubo.
    const Tpassa = em.patina ? Math.min(em.cap, em.pedido) / T.primaria : Tm;
    const ef = Math.pow(T.eficiencia, 1 / 3); // eficiência repartida igualmente pelas três reduções (só para mostrar por etapa)
    const tCesta = (acoplado ? Tpassa : Tm) * T.primaria * ef;
    const ig = estado.marcha > 0 ? T.marchas[estado.marcha - 1] : 0;
    const tSaida = tCesta * ig * ef;
    const fCorrente = tSaida / r.rPinhao;
    const c = acoplado ? cadeiaTorque(T, estado.marcha, Tpassa, wCubo * T.primaria) : null;
    return { w, Tm, acoplado, tCesta, ig, tSaida, fCorrente, c };
  }
  function valorDaPeca(id: string): string | null {
    const v = valores();
    const braco = bielaManivela({ curso: 2 * r.manivela, biela: r.biela }, theta % (2 * Math.PI), 1).braco;
    if (!v.acoplado && !['motor.pistao', 'motor.biela', 'motor.virabrequim', 'trans.primaria_motora'].includes(id) && !daEmbreagem.has(id)) {
      const em = embreagem();
      return em.aberta ? 'sem ligação com o motor: a embreagem está aberta' : 'em neutro: nenhum par engatado leva torque adiante';
    }
    if (daEmbreagem.has(id)) {
      const em = embreagem(), lado = LADO[id];
      if (lado === 'acionador') return em.ap === 1 ? 'sem empurrar: a manete está solta' : 'empurrando a placa para dentro, contra as molas';
      return lado === 'motor' ? `gira com o motor: ${num((em.wCesta * 30) / Math.PI, 0)} rpm` : `gira com o câmbio: ${num((wCubo * 30) / Math.PI, 0)} rpm`;
    }
    switch (id) {
      case 'motor.pistao': case 'motor.biela': return `ângulo do virabrequim ${num(((theta * 180) / Math.PI) % 360, 0)}° · braço efetivo agora ${num(braco * 1000, 1)} mm (máximo ~25 mm perto de 77°, E004)`;
      case 'motor.virabrequim': case 'trans.primaria_motora': return `${num(estado.rpm, 0)} rpm · torque médio ${Nm(v.Tm)} (curva estimada)`;
      case 'cambio.eixo_entrada': return `${num(estado.rpm / T.primaria, 0)} rpm · ${Nm(v.tCesta)} · par engatado ${estado.marcha}ª (${r.zEntrada[estado.marcha - 1]} dentes)`;
      case 'cambio.eixo_saida': case 'trans.pinhao': return `${num(estado.rpm / T.primaria / v.ig, 0)} rpm · ${Nm(v.tSaida)}`;
      case 'trans.corrente': return `trecho de cima puxando com ${N(v.fCorrente)}`;
      case 'trans.coroa': case 'roda.t': return `${num((v.c!.omegaRoda * 30) / Math.PI, 0)} rpm · ${Nm(v.c!.torqueRoda)} · força no solo ${N(v.c!.forcaPneu)} · ${num(v.c!.velocidade * 3.6, 1)} km/h`;
      default: return null;
    }
  }
  const rpmDe = (w: number) => `${num((w * 30) / Math.PI, 0)} rpm`;
  function mostrarGiros() {
    const em = embreagem();
    const como = em.aberta ? 'Solta: nada passa para o câmbio' : em.patina ? 'Patinando: passa parte da força' : em.cap < em.pedido ? 'Juntos, mas sem reserva: com o motor dando tudo, patina' : 'Presa: motor e câmbio giram juntos';
    giros.innerHTML = `<div class="motor"><b>Motor</b> cesta e discos de fricção <strong>${rpmDe(em.wCesta)}</strong><small>virabrequim a ${num(estado.rpm, 0)} ÷ ${num(T.primaria, 2)} (engrenagens)</small></div>`
      + `<div class="cambio"><b>Câmbio</b> cubo, platô e discos de aço <strong>${rpmDe(wCubo)}</strong><small>${em.aberta ? (wCubo > 0 ? 'freando até parar' : 'parado') : em.patina ? 'acelerando: os discos escorregam' : 'igual à cesta'}</small></div>`;
    frase.innerHTML = `<strong>${como}.</strong> Aperto das molas nos discos: ${num(em.ap * 100, 0)} %. Folga em cada face: ${num((em.folga / (2 * re.nF)) * 1000, 2)} mm${em.folga ? ` (o desenho mostra ${AMPLIA} vezes maior)` : ''}.`;
  }
  function atualizar() {
    mostrarGiros();
    const v = valores();
    const em = embreagem();
    const linhas: [string, string][] = v.c
      ? [
        ['Redução total', `${num(v.c.reducao, 2)} : 1`],
        ['Torque no motor', Nm(v.Tm)],
        ['Força na corrente', N(v.fCorrente)],
        ['Torque na roda', Nm(v.c.torqueRoda)],
        ['Força no solo', `${N(v.c.forcaPneu)} (${num(v.c.forcaPneu / (valor('moto.massa_ordem_de_marcha') + valor('piloto.massa')) / 9.80665, 2)} g)`],
        ['Velocidade', `${num(v.c.velocidade * 3.6, 1)} km/h`],
      ]
      : [['Torque no motor', Nm(v.Tm)], ['Câmbio', em.aberta ? 'embreagem aberta' : 'neutro'], ['Força no solo', '0 N']];
    leit.innerHTML = linhas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    legenda.textContent = em.patina && v.c ? 'Patinando: os discos já se tocam, mas o cubo ainda gira menos que a cesta. Só parte do torque chega à roda; o resto do trabalho vira calor nos discos.'
      : v.c
      ? `Em ${estado.marcha}ª o virabrequim dá ${num(v.c.reducao, 2)} voltas para cada volta da roda. O par destacado no câmbio é o que está levando o torque; os outros giram em vão (engrenamento constante).`
      : em.aberta ? 'Embreagem aberta, moto parada no freio: o motor, a cesta e os discos de fricção giram; os discos de aço, o cubo e o câmbio param.'
      : 'Neutro: o eixo de entrada gira com o motor, mas nenhuma engrenagem está travada no eixo de saída.';
    mostrarFicha(ficha, estado.selecionada, valorDaPeca(estado.selecionada), selecionar);
  }
  const CAMINHO = new Set([...PECAS_EMBREAGEM, 'motor.pistao', 'motor.biela', 'motor.virabrequim', 'trans.primaria_motora', 'cambio.eixo_entrada', 'cambio.eixo_saida', 'trans.pinhao', 'trans.corrente', 'trans.coroa', 'roda.t']);
  const SO_EMBREAGEM = new Set([...PECAS_EMBREAGEM, 'trans.primaria_motora', 'cambio.eixo_entrada']);
  function aplicarVisual() {
    marcaCarcaca.style.display = estado.isolar === 'embreagem' ? 'none' : '';
    for (const [id, it] of itens) {
      let fantasma = it.contexto;
      if (estado.isolar === 'caminho') fantasma ||= !CAMINHO.has(id);
      else if (estado.isolar === 'embreagem') fantasma = !SO_EMBREAGEM.has(id);
      else if (estado.isolar !== 'tudo') fantasma ||= peca(id).sistema !== estado.isolar;
      it.grupo.visible = !(it.contexto && !estado.carcaca) && !(estado.isolar === 'embreagem' && fantasma);
      const sel = id === estado.selecionada;
      it.mats.forEach((m, k) => {
        cortar(m, estado.corte && daEmbreagem.has(id) ? PLANOS : null);
        m.opacity = fantasma ? (it.contexto ? 0.16 : 0.1) : 1;
        m.depthWrite = !fantasma;
        // Engrenagens do par engatado em destaque (forma k = marcha, depois do eixo).
        const engatada = (id === 'cambio.eixo_entrada' || id === 'cambio.eixo_saida') && k === estado.marcha;
        m.emissive?.set(sel && !daEmbreagem.has(id) ? 0x553311 : engatada ? 0x3a2a00 : 0x000000);
        if (engatada && estado.isolar !== 'embreagem') m.color.set(0xe0b030); else if (id.startsWith('cambio.')) m.color.set(id === 'cambio.eixo_entrada' ? 0x7b8fa6 : 0x5f7590);
      });
    }
  }
  function selecionar(id: string) { estado.selecionada = id; aplicarVisual(); mostrarFicha(ficha, id, valorDaPeca(id), selecionar); }

  // Rótulos.
  const GRANDES = new Set(['roda.t', 'trans.corrente', 'trans.coroa', 'trans.pinhao', 'cambio.eixo_entrada', 'cambio.eixo_saida', 'embreagem.cesta', 'motor.pistao', 'motor.virabrequim', 'motor.biela']);
  const PRIMEIROS = new Set(['p16.6', 'embreagem.cesta', 'embreagem.discos', 'u17.5', 'u17.9', 'u17.8', 'u17.10']);
  /** De longe, só a cesta; de perto, as principais; na vista explodida, todas. */
  const explodida = () => estado.explosao > 0.6;
  const rotuloDaEmbreagem = (id: string) => estado.isolar === 'embreagem' && id === 'cambio.eixo_entrada' ? estado.corte : estado.isolar === 'embreagem' && id === 'trans.primaria_motora' ? !estado.corte && !explodida()
    : (id === 'u17.5' || id === 'u17.10' || id === 'embreagem.discos') && !estado.corte && !explodida() ? false : id === 'embreagem.cesta' || (estado.isolar === 'embreagem' && daEmbreagem.has(id) && (PRIMEIROS.has(id) || estado.explosao > 0.6));
  const rot = new Map<string, HTMLElement>();
  for (const it of itens.values()) {
    const d = h('span', {}, it.id === 'embreagem.cesta' ? 'Cesta da embreagem' : it.id === 'p16.6' ? 'Haste' : it.id === 'trans.primaria_motora' ? 'Engrenagem do virabrequim' : peca(it.id).nome.replace(/ \(.*\)$/, '').replace(/ da embreagem$/, ''));
    d.addEventListener('click', () => selecionar(it.id));
    rotulos.append(d); rot.set(it.id, d);
  }
  const desenhaChamadas = chamadas(palco);
  /** Onde a linha de cada nome toca a peça: [s, altura sobre o eixo], na face do corte e fora dele. */
  const meio = re.sPack0 + 1 * (re.ef + re.ea) + re.ef / 2, noAco = re.sPack0 + re.ef + 3 * (re.ef + re.ea) + re.ea / 2, frente = re.sPack1 + M.espAba;
  const ANCORAS: Record<string, [[number, number], [number, number]]> = {
    'embreagem.cesta': [[0, 0.05], [0, r.distPrimaria * T.primaria / (1 + T.primaria) - 0.004]], 'u17.5': [[0.03, 0.0425], [0.03, 0.05]], 'embreagem.discos': [[meio, 0.0525], [meio, 0.058]],
    'u17.7': [[noAco, 0.0515], [noAco, 0.0545]],
    'u17.9': [[re.sPack1 + 0.002, 0.049], [frente, 0.049]], 'u17.10': [[0.048, 0.036], [0.05, 0.036]], 'u17.8': [[re.sPlaca + 0.0012, 0.037], [re.sPlaca + 0.003, 0.034]],
    'u17.11': [[re.sPlaca + 0.004, 0.028], [re.sPlaca + 0.004, 0.028]], 'u17.16': [[re.sPack1 - 0.001, 0.049], [re.sPack1 - 0.001, 0.049]], 'p18.13': [[0.041, 0.012], [0.041, 0.012]],
    'p18.14': [[re.sPlaca + 0.006, 0.016], [re.sPlaca + 0.006, 0.016]], 'p16.6': [[re.sPlaca + 0.016, 0.002], [re.sPlaca + 0.016, 0.004]], 'cambio.eixo_entrada': [[0.014, 0.005], [0.014, 0.005]],
  };
  const ponto = (s: number, alt: number, atras = 0) => v3([r.eixoEntrada[0] - atras, r.yPrimaria - lc * s, r.eixoEntrada[2] + alt]);
  /** Molas e parafusos giram: a linha vai até o mais alto que o corte não tirou. A engrenagem do virabrequim, ao centro dela. */
  // No corte, a mola mais alta pode estar atrás de um parafuso: procuro, umas 3 vezes por segundo, um ponto de mola que a câmera vê.
  const raioVe = new THREE.Raycaster();
  let molaVista: { c: THREE.Mesh; p: THREE.Vector3 } | null = null, ultimaMola = 0;
  const molaVisivel = (agora: number): THREE.Vector3 | null => {
    const molas = itens.get('u17.10')!.grupo.children as THREE.Mesh[];
    if (agora - ultimaMola > 350) {
      ultimaMola = agora; molaVista = null;
      const alvos = PECAS_EMBREAGEM.flatMap((id) => { const g = itens.get(id)!.grupo; return g.visible ? g.children.filter((c) => c.visible) : []; });
      busca: for (const fy of [0.3, 0, -0.3]) for (const fx of [0.5, 0.65, 0.35]) for (const c of molas) {
        if (!c.geometry.boundingBox) c.geometry.computeBoundingBox();
        const b = c.geometry.boundingBox!, local = new THREE.Vector3(b.min.x + fx * (b.max.x - b.min.x), (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2);
        const mira = c.localToWorld(local.clone()); mira.y += fy * (b.max.y - b.min.y);
        raioVe.set(camera.position, mira.clone().sub(camera.position).normalize());
        const h0 = raioVe.intersectObjects(alvos, false).find((h) => PLANOS.some((pl) => pl.distanceToPoint(h.point) >= 0));
        if (h0 && molas.includes(h0.object as THREE.Mesh)) { const m = h0.object as THREE.Mesh; molaVista = { c: m, p: m.worldToLocal(h0.point.clone()) }; break busca; }
      }
    }
    return molaVista && molaVista.c.localToWorld(molaVista.p.clone());
  };
  const pontoAvulso = (id: string): THREE.Vector3 | null => {
    if (id === 'u17.10' && estado.corte) { const p = molaVisivel(performance.now()); if (p) return p; }
    if (!['u17.10', 'u17.11', 'trans.primaria_motora'].includes(id)) return null;
    let alto: THREE.Vector3 | null = null;
    for (const c of itens.get(id)!.grupo.children as THREE.Mesh[]) {
      if (!c.geometry.boundingBox) c.geometry.computeBoundingBox();
      const p = c.localToWorld(c.geometry.boundingBox!.getCenter(new THREE.Vector3()));
      if (estado.corte && PLANOS.every((pl) => pl.distanceToPoint(p) < -0.002)) continue;
      { const b = c.geometry.boundingBox!; p.y += (id === 'u17.11' ? 0 : 0.4) * Math.min(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) + (id === 'trans.primaria_motora' ? 0.011 : 0); }
      if (!alto || p.y > alto.y) alto = p;
    }
    return alto;
  };
  // Setas de força: as molas apertam (para fora) ou a haste solta (para dentro).
  const SETAS = {
    aperta: [seta(ponto(0.034, 0.028, 0.012), ponto(0.060, 0.028, 0.012), 0.0016), seta(ponto(0.0205, 0.0515, 0.003), ponto(0.038, 0.0515, 0.003), 0.0013)],
    solta: [seta(ponto(re.sPlaca + 0.048, 0), ponto(re.sPlaca + 0.022, 0), 0.0022), seta(ponto(0.032, 0.0515, 0.003), ponto(0.0125, 0.0515, 0.003), 0.0013)],
  };
  for (const x of [...SETAS.aperta, ...SETAS.solta]) { x.visible = false; cena.add(x); }
  // Clique e duplo clique.
  const ray = new THREE.Raycaster();
  let ini = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointerdown', (e) => { ini = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 4) return;
    const b = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera);
    const cortado = (p: THREE.Vector3, id: string) => estado.corte && daEmbreagem.has(id) && PLANOS.every((pl) => pl.distanceToPoint(p) < 0);
    const hit = ray.intersectObjects([...itens.values()].filter((it) => it.grupo.visible && it.mats[0].opacity > 0.5).map((it) => it.grupo), true).find((x) => !cortado(x.point, x.object.userData.peca));
    if (hit) selecionar(hit.object.userData.peca);
  });
  renderer.domElement.addEventListener('dblclick', () => { const it = itens.get(estado.selecionada)!; focoAlvo = v3(it.rotulo).add(it.grupo.position); });

  // ---------- Laço ----------
  const eixoY3 = v3([0, 1, 0]).normalize();
  const q = new THREE.Quaternion();
  const girar = (it: Item, ang: number, off: THREE.Vector3) => {
    const c = v3(it.centro!);
    q.setFromAxisAngle(eixoY3, ang);
    it.grupo.quaternion.copy(q);
    it.grupo.position.copy(c.clone().sub(c.clone().applyQuaternion(q))).add(off);
  };
  const b0 = bielaEm(r, 0);
  const dir0 = v3(unit(sub(b0.pino, b0.moente)));
  const mat4 = new THREE.Matrix4();
  let t0 = performance.now();
  let desdeJunto = 0, ultimoGiro = 0, ultimoTexto = 0, situacaoAntes = '';
  let explosaoAgora = 0;
  const offs = new Map<string, THREE.Vector3>();
  for (const id of itens.keys()) offs.set(id, new THREE.Vector3());
  /** Freada do cubo (rad/s²). Na câmera lenta de 100 vezes, a escolha faz ele parar com uma torre em cima, bem no corte. */
  let freada = 0;
  function freioDoCubo(wCesta: number) {
    if (wCubo === 0 || aperto(estado.manete) > 0) return (freada = 0);
    if (!freada) {
      const passo = (2 * Math.PI) / 3, ang = offs.get('_entrada')?.x ?? 0;
      let d = ((ang % passo) + passo) % passo;                     // o eixo gira no sentido negativo: quanto falta até o próximo múltiplo
      if (d < 0.25) d += passo;
      freada = estado.lenta === 100 ? wCubo ** 2 / (2 * d * estado.lenta) : wCesta / 0.4;
    }
    return freada;
  }
  function quadro(agora: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.min((agora - t0) / 1000, 0.1); t0 = agora;
    const w = palco.clientWidth, hh = palco.clientHeight;
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(hh * renderer.getPixelRatio())) {
      renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix();
    }
    const v = valores();
    theta += (v.w / estado.lenta) * dt;
    const aCesta = -theta / T.primaria;
    if (estado.manete !== estado.maneteAlvo) {                     // o passeio puxa e solta a manete em ~1,5 s
      const d = estado.maneteAlvo - estado.manete;
      estado.manete = Math.abs(d) < dt / 1.5 ? estado.maneteAlvo : estado.manete + Math.sign(d) * (dt / 1.5);
      poeManete(estado.manete);
    }
    const em = embreagem();
    const red = v.ig * T.final;
    wCubo = passoCubo(wCubo, em.wCesta, { capacidade: em.cap, pedido: em.pedido, inercia: red ? (massa * rRoda ** 2) / red ** 2 : 1, aberta: em.aberta, freio: freioDoCubo(em.wCesta), neutro: estado.marcha === 0 }, dt);
    desdeJunto = em.junto ? desdeJunto + dt : 0;
    if (estado.repete && desdeJunto > 0.7) { wCubo = 0; travado = false; }               // passo da patinação: a moto sai de novo
    const situacao = `${em.aberta}${em.junto}`;
    if (situacao !== situacaoAntes) { situacaoAntes = situacao; atualizar(); }
    const aEntrada = (offs.get('_entrada')?.x ?? 0) - (wCubo / estado.lenta) * dt;
    offs.set('_entrada', new THREE.Vector3(aEntrada, 0, 0));
    const aSaida = estado.marcha > 0 ? -aEntrada / v.ig : (offs.get('_saida')?.x ?? 0);
    offs.set('_saida', new THREE.Vector3(aSaida, 0, 0));
    const aRoda = aSaida / T.final;
    const ANG: Record<string, number> = {
      'motor.virabrequim': theta, 'trans.primaria_motora': theta,
      ...Object.fromEntries(PECAS_EMBREAGEM.map((id) => [id, LADO[id] === 'motor' ? aCesta : LADO[id] === 'cambio' ? aEntrada : 0])),
      'cambio.eixo_entrada': aEntrada, 'cambio.eixo_saida': aSaida, 'trans.pinhao': aSaida, 'trans.coroa': aRoda, 'roda.t': aRoda,
    };
    // O platô, a placa e os parafusos recuam pelas rampas do cubo: giram um pouco contra ele. Ao separar, o platô se desenrosca.
    const afastado = em.folga * AMPLIA, solta = (id: string) => deslocar(id, 0, 0, explosaoAgora, re.nF);
    for (const id of COM_O_PLATO) ANG[id] -= giroDoPlato(afastado, 0) - (id === 'u17.5' ? Math.max(0, Math.min(RAMPA.topo - RAMPA.pe, solta('u17.9') - solta('u17.5'))) / RAMPA.avanco : 0);
    for (const [id, it] of itens) {
      const off = offs.get(id)!;
      off.lerp(v3(esc(it.explosao, estado.isolar === 'embreagem' ? 0 : estado.explosao)).add(it.extra), Math.min(1, dt * 8));
      if (it.centro) girar(it, ANG[id], off);
      else if (id === 'motor.pistao') it.grupo.position.copy(v3(sub(bielaEm(r, theta).pino, b0.pino))).add(off);
      else if (id === 'motor.biela') {
        const b = bielaEm(r, theta);
        q.setFromUnitVectors(dir0, v3(unit(sub(b.pino, b.moente))));
        it.grupo.quaternion.copy(q);
        it.grupo.position.copy(v3(b.moente).sub(v3(b0.moente).applyQuaternion(q))).add(off);
      } else it.grupo.position.copy(off);
    }
    // Embreagem: cada disco com a sua folga; a mola encolhe contra a alma do cubo.
    explosaoAgora += (estado.explosao - explosaoAgora) * Math.min(1, dt * 5);
    const afast = em.folga * AMPLIA, xMola = -(r.yPrimaria - lc * M.sAlmaFim), kMola = (re.molaMontada - afast) / re.molaMontada;
    for (const id of PECAS_EMBREAGEM) {
      const g = itens.get(id)!.grupo, base = baseFilhos.get(id)!;
      g.children.forEach((c, k) => {
        c.position.x = base[k] + lc * deslocar(id, k, afast, explosaoAgora, re.nF);
        if (id === 'u17.10') { c.scale.x = kMola; c.position.x += xMola * (1 - kMola); }
      });
    }
    // Roletes: a corrente anda o arco do pinhão.
    const Lc = curvaCorrente.getLength();
    const avanco = ((aSaida * r.rPinhao) / Lc) % 1;
    const offC = offs.get('trans.corrente')!;
    roletes.visible = itens.get('trans.corrente')!.grupo.visible && itens.get('trans.corrente')!.mats[0].opacity > 0.5;
    for (let k = 0; k < nElos; k++) {
      const u = (((k / nElos + avanco) % 1) + 1) % 1;
      const p = curvaCorrente.getPointAt(u).add(offC);
      mat4.makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), eixoY3)).setPosition(p);
      roletes.setMatrixAt(k, mat4);
    }
    roletes.instanceMatrix.needsUpdate = true;
    if (camAlvo) {
      const k = Math.min(1, dt * 4);
      ctl.target.lerp(camAlvo.alvo, k); camera.position.lerp(camAlvo.pos, k);
      if (camera.position.distanceTo(camAlvo.pos) < 1e-3) camAlvo = null;
    }
    if (focoAlvo) {
      const antes = ctl.target.clone();
      ctl.target.lerp(focoAlvo, Math.min(1, dt * 6));
      camera.position.add(ctl.target.clone().sub(antes));
      if (ctl.target.distanceTo(focoAlvo) < 1e-4) focoAlvo = null;
    }
    ctl.update();
    renderer.render(cena, camera);
    const soEmb = estado.isolar === 'embreagem', nomes: Chamada[] = [];
    rotulos.classList.toggle('guia', soEmb);
    for (const k of ['aperta', 'solta'] as const) for (const x of SETAS[k]) x.visible = estado.setas === k && soEmb && estado.explosao < 0.05;
    for (const [id, d] of rot) {
      const it = itens.get(id)!;
      const anc = soEmb ? ANCORAS[id]?.[estado.corte ? 0 : 1] : undefined;
      const avulsa = soEmb ? pontoAvulso(id) : null;
      const p = avulsa ?? (anc ? ponto(anc[0], anc[1]) : v3(it.rotulo)).add(offs.get(id)!);
      if (daEmbreagem.has(id) && !avulsa) p.x += lc * deslocar(id, id === 'embreagem.discos' ? 6 : 2, afast, explosaoAgora, re.nF);
      p.project(camera);
      const perto = camera.position.distanceTo(v3(it.rotulo)) < 0.8;
      const vis = (estado.nomes && it.grupo.visible && p.z < 1 && (it.mats[0].opacity > 0.5 || it.contexto) && (GRANDES.has(id) || perto || soEmb) && (estado.isolar === 'embreagem' || daEmbreagem.has(id) ? rotuloDaEmbreagem(id) : true)) || (id === estado.selecionada && it.grupo.visible);
      d.style.display = vis ? '' : 'none';
      if (vis) {
        const x = ((p.x + 1) / 2) * w, y = ((1 - p.y) / 2) * hh;
        if (soEmb) nomes.push({ el: d, x, y }); else d.style.transform = `translate(${x}px, ${y}px)`;
      }
      d.classList.toggle('sel', id === estado.selecionada);
    }
    desenhaChamadas(nomes, w);
    if (agora - ultimoGiro > 150 && (em.patina || em.aberta)) { ultimoGiro = agora; if (em.patina) atualizar(); else mostrarGiros(); }
    // A ficha do pistão e da biela muda com o ângulo: atualiza umas 4 vezes por segundo.
    if (agora - ultimoTexto > 250 && (estado.selecionada === 'motor.pistao' || estado.selecionada === 'motor.biela')) {
      ultimoTexto = agora;
      const ag = ficha.querySelector('.agora');
      const txt = valorDaPeca(estado.selecionada);
      if (ag && txt) ag.innerHTML = `<strong>Agora:</strong> ${txt}`;
    }
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio pela embreagem ----------
  const cena1 = (c: { repete?: boolean; manete?: number; ex?: number; corte?: boolean; setas?: 'aperta' | 'solta'; vista?: string; peca?: string }) => {
    estado.isolar = 'embreagem'; poeIsolar('embreagem');
    if (estado.marcha !== 1) { estado.marcha = 1; poeMarcha('1'); }
    estado.maneteAlvo = c.manete ?? 0; estado.repete = c.repete ?? false;
    estado.explosao = c.ex ?? 0; poeExplosao(estado.explosao);
    estado.setas = c.setas ?? ''; estado.corte = c.corte ?? false; poeCorte(estado.corte);
    if (c.peca) estado.selecionada = c.peca;
    irPara(c.vista ?? (c.corte ? 'embreagemCorte' : 'embreagem')); poeVista('embreagem');
    aplicarVisual(); atualizar();
  };
  const cor = (k: 'motor' | 'cambio', t: string) => `<span class="cor-${k}">${t}</span>`;
  const volta = passeio([
    { titulo: 'Manete solta: embreagem presa, tudo gira junto', texto: `Entre o motor e o câmbio há uma pilha de discos. A força vai da cesta para os discos de fricção, destes para os de aço, e daí para o cubo e o eixo do câmbio. O que é ${cor('motor', 'laranja')} gira com o motor; o que é ${cor('cambio', 'azul')} gira com o câmbio. Há um risco rosa pintado num dedo da cesta e outro na borda do cubo, lado a lado: enquanto andam juntos, nada escorrega.`, fazer: () => cena1({ peca: 'embreagem.cesta' }) },
    { titulo: 'O que tem dentro', texto: `Os 6 discos de ${cor('motor', 'fricção')} encaixam por fora, nas fendas da cesta. Os 5 de ${cor('cambio', 'aço')} encaixam por dentro, nos dentes do cubo. Eles se alternam: um de fricção, um de aço, e assim por diante. No fundo fica o platô, com 3 torres que passam pelas janelas do cubo.`, fazer: () => cena1({ ex: 1, vista: 'embreagemAberta', peca: 'embreagem.discos' }) },
    { titulo: 'Quem aperta são as molas', texto: 'Tiramos um quarto para ver por dentro. As molas se apoiam em copos nos braços do cubo e empurram a placa para longe do câmbio (seta de baixo). A placa está parafusada nas torres do platô e o puxa junto (seta de cima). O platô esmaga os discos contra a borda larga do cubo. Isso acontece sozinho, sem ninguém tocar na manete. (No próximo passo, quando o lado azul para, o corte fica bem em cima de uma torre e mostra o parafuso dentro dela.)', fazer: () => cena1({ corte: true, setas: 'aperta', peca: 'u17.10' }) },
    { titulo: 'Manete puxada: o lado azul para de girar', texto: `O cabo puxa uma alavanca na tampa (não desenhada), que empurra a haste. A haste empurra a placa na direção do câmbio, contra as molas. O platô recua junto e abre uma folga entre os discos (desenhada ${AMPLIA} vezes maior). O lado ${cor('motor', 'laranja')} continua girando com o motor; o ${cor('cambio', 'azul')} freia até parar, porque neste passo a moto freou até parar no semáforo, em 1ª.`, fazer: () => cena1({ corte: true, setas: 'solta', manete: 1, peca: 'u17.5' }) },
    { titulo: 'O ponto em que ela pega', texto: `Soltando devagar, os discos se encostam antes de prender. O ${cor('motor', 'motor')} gira mais rápido e arrasta o ${cor('cambio', 'câmbio')} aos poucos: é a patinação, que faz a moto sair sem tranco. O atrito vira calor, e o óleo o leva embora. A cena se repete para você ver.`, fazer: () => cena1({ corte: true, manete: 0.51, repete: true, peca: 'u17.7' }) },
    { titulo: 'Solta de novo', texto: 'A haste deixa de segurar a placa e toda a força das molas volta para os discos: os dois lados igualam a rotação e param de escorregar. Disco gasto deixa a pilha mais fina; a mola estica um pouco mais, aperta menos, e a embreagem pode patinar mesmo com a manete solta (<a href="#E013">teste aqui</a>).', fazer: () => cena1({ corte: true, peca: 'embreagem.discos' }) },
  ], () => { estado.repete = false; estado.setas = ''; estado.corte = false; poeCorte(false); estado.maneteAlvo = 0; aplicarVisual(); atualizar(); });
  comando.before(volta.el);
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  const cotas = h('details', { class: 'fatos' });
  cotas.innerHTML = '<summary>De onde vem cada medida da embreagem (e o que é suposto)</summary><table><tbody>'
    + COTAS_EMBREAGEM.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem === 'foto' ? 'pela foto' : c.origem}</span></td></tr>`).join('')
    + '</tbody></table><p class="nota">A UG2 tem embreagem assistida e deslizante (<em>Assist &amp; Slipper</em>, no manual do proprietário). As fotos do cubo desta moto (YJP88009) mostram as rampas nos três braços: os dois lados de cada braço inclinam para o mesmo lado, no sentido desenhado aqui. As do platô não aparecem em nenhuma foto achada da NS200 e seguem o princípio visto na Dominar 400, <strong>que não é desta moto</strong>. As fotos não dão medida: o ângulo das rampas, a folga e o afastamento são supostos e só dão forma ao desenho: não há ângulo, força nem torque de escape publicado, e nenhuma conta da página os usa. Esta página antiga só mostra a forma; <a href="#F5-TREM/rampas">as rampas em ação estão na página nova</a>. A tampa não foi desenhada.</p>';
  refs.before(cotas);

  atualizar();
  aplicarVisual();
  if (arg?.toLowerCase() === 'embreagem') requestAnimationFrame(() => volta.comecar());
  procedimentos(proc, new Set(itens.keys()), (passo, desfazer) => {
    const dir: V3 = passo.movimento.direcao === 'tras' ? [-1, 0, 0] : [0, r.ladoCorrente, 0];
    for (const id of passo.pecas) itens.get(id)!.extra.add(v3(esc(dir, passo.movimento.distancia * (desfazer ? -1 : 1))));
  }, selecionar);
  requestAnimationFrame(quadro);
}
