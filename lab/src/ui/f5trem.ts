// F5 · Trem de força no lugar, em 3D: do pistão ao pneu traseiro, girando com as relações oficiais,
// com os números da E004 em cada peça, vista explodida, isolamento, ficha e procedimento do manual.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { bielaManivela, cadeiaTorque, interpolar } from '../modelos/trem';
import { curvaTorque, trem, valor } from '../parametros';
import { esc, soma, sub, unit, type V3 } from '../pecas/freio-d';
import { bielaEm, geometriaTrem, refTrem, trajetoCorrente } from '../pecas/trem-forca';
import { grafo, peca } from '../pecas/grafo';
import { h, num } from './comum';
import { malha, mostrarFicha, procedimentos, v3 } from './tres';

const PERGUNTAS = [
  'Em 1ª marcha, quantas voltas o virabrequim dá para a roda traseira dar uma volta? E em 6ª?',
  'O pinhão e a coroa giram no mesmo sentido ou em sentidos contrários? E o virabrequim em relação à roda?',
  'Puxando a manete da embreagem, o que continua girando e o que para?',
];

interface Item { id: string; grupo: THREE.Group; mats: THREE.MeshStandardMaterial[]; rotulo: V3; explosao: V3; extra: THREE.Vector3; contexto: boolean; centro?: V3 }

export function montarF5Trem(el: HTMLElement) {
  el.append(h('h2', {}, 'F5 · Trem de força no lugar, em 3D: do pistão ao pneu'));
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/F5-trem-de-forca.md</code>):<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Os <strong>dentes de todas as engrenagens são oficiais</strong> (manual de serviço) e a distância pinhão–coroa sai da corrente de 108 elos. '
    + 'As posições do motor e do câmbio, a inclinação do cilindro e o lado da corrente são estimados (<em>a conferir</em>). Tudo gira em câmera lenta com as relações reais.</p>';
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
  ctl.enableDamping = true; ctl.zoomToCursor = true;
  let focoAlvo: THREE.Vector3 | null = null;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x445066, 2.2));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(-1.5, 2.5, 1.2); cena.add(sol);
  const r = refTrem();
  const chao = new THREE.GridHelper(2.4, 24, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.25; (chao.material as THREE.Material).transparent = true;
  chao.position.copy(v3([0.4, 0, 0])); cena.add(chao);

  const geos = geometriaTrem();
  const CENTRO: Record<string, V3> = {
    'roda.t': r.eixoTraseiro, 'trans.coroa': r.eixoTraseiro, 'trans.pinhao': r.pinhao, 'cambio.eixo_saida': r.pinhao,
    'cambio.eixo_entrada': r.eixoEntrada, 'embreagem.cesta': r.eixoEntrada, 'embreagem.discos': r.eixoEntrada,
    'motor.virabrequim': r.virabrequim, 'trans.primaria_motora': r.virabrequim,
  };
  const itens = new Map<string, Item>();
  for (const g of geos) {
    const grupo = new THREE.Group();
    const mats: THREE.MeshStandardMaterial[] = [];
    for (const f of g.formas) {
      const mat = new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.3, roughness: 0.5, transparent: true, opacity: g.contexto ? 0.16 : 1, side: THREE.DoubleSide, depthWrite: !g.contexto });
      mats.push(mat);
      const m = malha(f, mat); m.userData.peca = g.id; grupo.add(m);
    }
    cena.add(grupo);
    itens.set(g.id, { id: g.id, grupo, mats, rotulo: g.rotulo, explosao: g.explosao, extra: new THREE.Vector3(), contexto: g.contexto === true, centro: CENTRO[g.id] });
  }
  // Roletes da corrente: um por elo, andando pelo trajeto.
  const nElos = Math.round(valor('corrente.elos'));
  const curvaCorrente = new THREE.CatmullRomCurve3(trajetoCorrente(r).map(v3), true, 'centripetal');
  const roletes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0051, 0.0051, 0.012, 10), new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.5, roughness: 0.4 }), nElos);
  cena.add(roletes);

  const alvo0 = v3([0.38, 0, 0.36]);
  ctl.target.copy(alvo0);
  camera.position.copy(alvo0.clone().add(v3([0.3, r.ladoCorrente * 2.4, 0.4])));

  // ---------- Controles ----------
  const estado = { rpm: 3000, marcha: 1, embreagem: false, lenta: 100, explosao: 0, isolar: 'tudo', nomes: true, carcaca: true, selecionada: 'cambio.eixo_entrada' };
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
  const escolha = (rot: string, opcoes: [string, string][], v: string, aoMudar: (x: string) => void) => {
    const s = document.createElement('select');
    s.innerHTML = opcoes.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('');
    s.addEventListener('change', () => aoMudar(s.value));
    const lab = h('label', { class: 'escolha' }); lab.append(h('span', {}, rot), s); form.append(lab);
  };
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void) => {
    const lab = h('label', { class: 'marca' });
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = v;
    i.addEventListener('change', () => aoMudar(i.checked));
    lab.append(i, h('span', {}, rot)); form.append(lab);
  };
  slider('Rotação do motor', 1500, 10500, 100, estado.rpm, (x) => `${num(x, 0)} rpm`, (x) => { estado.rpm = x; atualizar(); });
  escolha('Marcha', [['0', 'Neutro'], ...[1, 2, 3, 4, 5, 6].map((i) => [String(i), `${i}ª`] as [string, string])], '1', (x) => { estado.marcha = Number(x); atualizar(); aplicarVisual(); });
  marca('Manete da embreagem puxada (motor desacoplado)', false, (x) => { estado.embreagem = x; atualizar(); });
  escolha('Câmera lenta', [['20', '20 vezes mais devagar'], ['100', '100 vezes'], ['500', '500 vezes']], '100', (x) => { estado.lenta = Number(x); });
  slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.explosao = x; });
  marca('Mostrar a carcaça e o cilindro (transparentes)', true, (x) => { estado.carcaca = x; aplicarVisual(); });
  marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  const VISTAS: Record<string, [V3, V3]> = {
    lado: [[0.38, 0, 0.36], [0.3, r.ladoCorrente * 2.4, 0.4]],
    embreagem: [r.eixoEntrada, [0.15, -r.ladoCorrente * 0.7, 0.2]],
    motor: [soma(r.virabrequim, esc(r.cilindro, 0.07)), [0.35, r.ladoCorrente * 0.45, 0.1]],
    cambio: [soma(r.pinhao, [0.03, 0, 0.03]), [0.05, r.ladoCorrente * 0.35, 0.3]],
    corrente: [soma(esc(soma(r.pinhao, r.eixoTraseiro), 0.5), [0, r.yCorrente, 0]), [0.0, r.ladoCorrente * 1.1, 0.05]],
  };
  escolha('De onde olhar', [['lado', 'Vista: lado da corrente'], ['embreagem', 'Vista: lado da embreagem'], ['motor', 'Vista: pistão, biela e virabrequim'], ['cambio', 'Vista: câmbio de perto'], ['corrente', 'Vista: corrente, pinhão e coroa']], 'lado', (x) => {
    const [a, d] = VISTAS[x]; focoAlvo = null; ctl.target.copy(v3(a)); camera.position.copy(v3(soma(a, d)));
  });
  escolha('O que ver', [['tudo', 'Mostrar tudo'], ...grafo.sistemas.filter((s) => s.pagina === 'F5-TREM').map((s) => [s.id, `Isolar: ${s.nome}`] as [string, string]), ['caminho', 'Isolar: só o caminho do torque na marcha engatada']], 'tudo', (x) => { estado.isolar = x; aplicarVisual(); });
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
  function valores() {
    const w = (estado.rpm * Math.PI) / 30;
    const Tm = interpolar(curva, w);
    const acoplado = !estado.embreagem && estado.marcha > 0;
    const ef = Math.pow(T.eficiencia, 1 / 3); // eficiência repartida igualmente pelas três reduções (só para mostrar por etapa)
    const tCesta = Tm * T.primaria * ef;
    const ig = estado.marcha > 0 ? T.marchas[estado.marcha - 1] : 0;
    const tSaida = tCesta * ig * ef;
    const fCorrente = tSaida / r.rPinhao;
    const c = acoplado ? cadeiaTorque(T, estado.marcha, Tm, w) : null;
    return { w, Tm, acoplado, tCesta, ig, tSaida, fCorrente, c };
  }
  function valorDaPeca(id: string): string | null {
    const v = valores();
    const braco = bielaManivela({ curso: 2 * r.manivela, biela: r.biela }, theta % (2 * Math.PI), 1).braco;
    if (!v.acoplado && !['motor.pistao', 'motor.biela', 'motor.virabrequim', 'trans.primaria_motora', 'embreagem.cesta'].includes(id)) {
      return estado.embreagem ? 'parado pelo motor: a embreagem está aberta' : 'em neutro: nenhum par engatado leva torque adiante';
    }
    switch (id) {
      case 'motor.pistao': case 'motor.biela': return `ângulo do virabrequim ${num(((theta * 180) / Math.PI) % 360, 0)}° · braço efetivo agora ${num(braco * 1000, 1)} mm (máximo ~25 mm perto de 77°, E004)`;
      case 'motor.virabrequim': case 'trans.primaria_motora': return `${num(estado.rpm, 0)} rpm · torque médio ${Nm(v.Tm)} (curva estimada)`;
      case 'embreagem.cesta': case 'embreagem.discos': return `${num(estado.rpm / T.primaria, 0)} rpm · ${Nm(v.tCesta)}`;
      case 'cambio.eixo_entrada': return `${num(estado.rpm / T.primaria, 0)} rpm · ${Nm(v.tCesta)} · par engatado ${estado.marcha}ª (${r.zEntrada[estado.marcha - 1]} dentes)`;
      case 'cambio.eixo_saida': case 'trans.pinhao': return `${num(estado.rpm / T.primaria / v.ig, 0)} rpm · ${Nm(v.tSaida)}`;
      case 'trans.corrente': return `trecho de cima puxando com ${N(v.fCorrente)}`;
      case 'trans.coroa': case 'roda.t': return `${num((v.c!.omegaRoda * 30) / Math.PI, 0)} rpm · ${Nm(v.c!.torqueRoda)} · força no solo ${N(v.c!.forcaPneu)} · ${num(v.c!.velocidade * 3.6, 1)} km/h`;
      default: return null;
    }
  }
  function atualizar() {
    const v = valores();
    const linhas: [string, string][] = v.c
      ? [
        ['Redução total', `${num(v.c.reducao, 2)} : 1`],
        ['Torque no motor', Nm(v.Tm)],
        ['Força na corrente', N(v.fCorrente)],
        ['Torque na roda', Nm(v.c.torqueRoda)],
        ['Força no solo', `${N(v.c.forcaPneu)} (${num(v.c.forcaPneu / (valor('moto.massa_ordem_de_marcha') + valor('piloto.massa')) / 9.80665, 2)} g)`],
        ['Velocidade', `${num(v.c.velocidade * 3.6, 1)} km/h`],
      ]
      : [['Torque no motor', Nm(v.Tm)], ['Saída', estado.embreagem ? 'embreagem aberta' : 'neutro'], ['Força no solo', '0 N']];
    leit.innerHTML = linhas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    legenda.textContent = v.c
      ? `Em ${estado.marcha}ª o virabrequim dá ${num(v.c.reducao, 2)} voltas para cada volta da roda. O par destacado no câmbio é o que está levando o torque; os outros giram em vão (engrenamento constante).`
      : estado.embreagem ? 'Embreagem aberta: o motor e a cesta giram, mas os discos não arrastam o cubo; o câmbio para.' : 'Neutro: o eixo de entrada gira com o motor, mas nenhuma engrenagem está travada no eixo de saída.';
    mostrarFicha(ficha, estado.selecionada, valorDaPeca(estado.selecionada), selecionar);
  }
  const CAMINHO = new Set(['motor.pistao', 'motor.biela', 'motor.virabrequim', 'trans.primaria_motora', 'embreagem.cesta', 'embreagem.discos', 'cambio.eixo_entrada', 'cambio.eixo_saida', 'trans.pinhao', 'trans.corrente', 'trans.coroa', 'roda.t']);
  function aplicarVisual() {
    for (const [id, it] of itens) {
      let fantasma = it.contexto;
      if (estado.isolar === 'caminho') fantasma ||= !CAMINHO.has(id);
      else if (estado.isolar !== 'tudo') fantasma ||= peca(id).sistema !== estado.isolar;
      it.grupo.visible = !(it.contexto && !estado.carcaca);
      const sel = id === estado.selecionada;
      it.mats.forEach((m, k) => {
        m.opacity = fantasma ? (it.contexto ? 0.16 : 0.1) : 1;
        m.depthWrite = !fantasma;
        // Engrenagens do par engatado em destaque (forma k = marcha, depois do eixo).
        const engatada = (id === 'cambio.eixo_entrada' || id === 'cambio.eixo_saida') && k === estado.marcha;
        m.emissive.set(sel ? 0x553311 : engatada ? 0x3a2a00 : 0x000000);
        if (engatada) m.color.set(0xe0b030); else if (id.startsWith('cambio.')) m.color.set(id === 'cambio.eixo_entrada' ? 0x7b8fa6 : 0x5f7590);
      });
    }
  }
  function selecionar(id: string) { estado.selecionada = id; aplicarVisual(); mostrarFicha(ficha, id, valorDaPeca(id), selecionar); }

  // Rótulos.
  const GRANDES = new Set(['roda.t', 'trans.corrente', 'trans.coroa', 'trans.pinhao', 'cambio.eixo_entrada', 'cambio.eixo_saida', 'embreagem.cesta', 'motor.pistao', 'motor.virabrequim', 'motor.biela']);
  const rot = new Map<string, HTMLElement>();
  for (const it of itens.values()) {
    const d = h('span', {}, peca(it.id).nome.replace(/ \(.*\)$/, ''));
    d.addEventListener('click', () => selecionar(it.id));
    rotulos.append(d); rot.set(it.id, d);
  }
  // Clique e duplo clique.
  const ray = new THREE.Raycaster();
  let ini = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointerdown', (e) => { ini = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 4) return;
    const b = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera);
    const hit = ray.intersectObjects([...itens.values()].filter((it) => it.mats[0].opacity > 0.5).map((it) => it.grupo), true)[0];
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
  let ultimoTexto = 0;
  const offs = new Map<string, THREE.Vector3>();
  for (const id of itens.keys()) offs.set(id, new THREE.Vector3());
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
    const aEntrada = estado.embreagem ? (offs.get('_entrada')?.x ?? 0) : aCesta;
    offs.set('_entrada', new THREE.Vector3(aEntrada, 0, 0));
    const aSaida = v.acoplado ? -aEntrada / v.ig : (offs.get('_saida')?.x ?? 0);
    offs.set('_saida', new THREE.Vector3(aSaida, 0, 0));
    const aRoda = aSaida / T.final;
    const ANG: Record<string, number> = {
      'motor.virabrequim': theta, 'trans.primaria_motora': theta, 'embreagem.cesta': aCesta, 'embreagem.discos': aCesta,
      'cambio.eixo_entrada': aEntrada, 'cambio.eixo_saida': aSaida, 'trans.pinhao': aSaida, 'trans.coroa': aRoda, 'roda.t': aRoda,
    };
    for (const [id, it] of itens) {
      const off = offs.get(id)!;
      off.lerp(v3(esc(it.explosao, estado.explosao)).add(it.extra), Math.min(1, dt * 8));
      if (it.centro) girar(it, ANG[id], off);
      else if (id === 'motor.pistao') it.grupo.position.copy(v3(sub(bielaEm(r, theta).pino, b0.pino))).add(off);
      else if (id === 'motor.biela') {
        const b = bielaEm(r, theta);
        q.setFromUnitVectors(dir0, v3(unit(sub(b.pino, b.moente))));
        it.grupo.quaternion.copy(q);
        it.grupo.position.copy(v3(b.moente).sub(v3(b0.moente).applyQuaternion(q))).add(off);
      } else it.grupo.position.copy(off);
    }
    // Roletes: a corrente anda o arco do pinhão.
    const Lc = curvaCorrente.getLength();
    const avanco = ((aSaida * r.rPinhao) / Lc) % 1;
    const offC = offs.get('trans.corrente')!;
    roletes.visible = itens.get('trans.corrente')!.mats[0].opacity > 0.5;
    for (let k = 0; k < nElos; k++) {
      const u = (((k / nElos + avanco) % 1) + 1) % 1;
      const p = curvaCorrente.getPointAt(u).add(offC);
      mat4.makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), eixoY3)).setPosition(p);
      roletes.setMatrixAt(k, mat4);
    }
    roletes.instanceMatrix.needsUpdate = true;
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
      const p = v3(it.rotulo).add(offs.get(id)!).project(camera);
      const perto = camera.position.distanceTo(v3(it.rotulo)) < 0.8;
      const vis = (estado.nomes && it.grupo.visible && p.z < 1 && (it.mats[0].opacity > 0.5 || it.contexto) && (GRANDES.has(id) || perto)) || id === estado.selecionada;
      d.style.display = vis ? '' : 'none';
      if (vis) d.style.transform = `translate(${((p.x + 1) / 2) * w}px, ${((1 - p.y) / 2) * hh}px)`;
      d.classList.toggle('sel', id === estado.selecionada);
    }
    // A ficha do pistão e da biela muda com o ângulo: atualiza umas 4 vezes por segundo.
    if (agora - ultimoTexto > 250 && (estado.selecionada === 'motor.pistao' || estado.selecionada === 'motor.biela')) {
      ultimoTexto = agora;
      const ag = ficha.querySelector('.agora');
      const txt = valorDaPeca(estado.selecionada);
      if (ag && txt) ag.innerHTML = `<strong>Agora:</strong> ${txt}`;
    }
    requestAnimationFrame(quadro);
  }

  atualizar();
  aplicarVisual();
  procedimentos(proc, new Set(itens.keys()), (passo, desfazer) => {
    const dir: V3 = passo.movimento.direcao === 'tras' ? [-1, 0, 0] : [0, r.ladoCorrente, 0];
    for (const id of passo.pecas) itens.get(id)!.extra.add(v3(esc(dir, passo.movimento.distancia * (desfazer ? -1 : 1))));
  }, selecionar);
  requestAnimationFrame(quadro);
}
