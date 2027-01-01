// E009 · Geometria de direção em 3D: esterço e mergulho mudam o trail. Modelo "direcao" + carga da E001.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { anguloNoSolo, esterco, mergulho, raioDeGiro } from '../modelos/direcao';
import { cgTotal, entradaMergulho, geoDirecao, valor } from '../parametros';
import { geometriaDirecao, refDirecao } from '../pecas/direcao';
import { esc, geometriaFreioD, type Geometria, type V3 } from '../pecas/freio-d';
import { peca } from '../pecas/grafo';
import { cabecalho, G, h, num, tabelaFatos } from './comum';
import { grafico } from './grafico';
import { malha, mostrarFicha, procedimentos, v3 } from './tres';

const NAO_SUSPENSAS = new Set(['roda.d', 'roda.d.eixo', 'freio.d.disco', 'abs.fonica_d', 'abs.sensor_d', 'freio.d.pinca', 'freio.d.suporte', 'freio.d.parafusos_pinca',
  'freio.d.pistoes', 'freio.d.pastilha_pistao', 'freio.d.pastilha_fixa', 'freio.d.pino', 'freio.d.travas', 'freio.d.mola', 'freio.d.sangrador', 'freio.d.banjo', 'freio.d.presilha']);
const ESTERCAM = new Set([...NAO_SUSPENSAS, 'garfo.tubos', 'direcao.guidao', 'freio.d.manete', 'freio.d.cilindro_mestre', 'direcao.mesa_superior', 'direcao.mesa_inferior', 'direcao.coluna', 'freio.d.mangueira_abs_pinca']);
const DIRECAO = new Set(['garfo.tubos', 'direcao.guidao', 'direcao.mesa_superior', 'direcao.mesa_inferior', 'direcao.coluna', 'direcao.rolamentos', 'roda.d', 'roda.d.eixo']);

export function montarE009(el: HTMLElement) {
  cabecalho(el, 'E009', 'Geometria de direção: trail, esterço e mergulho', [
    'O trail (85 mm parado) aumenta ou diminui quando você vira o guidão? E numa freada forte?',
    'Com a moto parada, virando o guidão, a frente sobe, desce ou fica na mesma altura? O que isso faz com o guidão?',
    'Qual o ângulo máximo de esterço que dá o raio de giro de 2,5 m do manual?',
  ]);

  const grade = h('div', { class: 'grade f5' });
  const visual = h('div', { class: 'visual' });
  const lado = h('div', { class: 'lado' });
  grade.append(visual, lado);
  el.append(grade);
  const palco = h('div', { class: 'palco3d' });
  const rotulos = h('div', { class: 'rotulos3d' });
  palco.append(rotulos);
  visual.append(palco);
  const legenda = h('p', { class: 'legenda3d' }, 'Tracejado azul: eixo de direção. Ponto azul: onde ele fura o chão. Ponto vermelho: contato do pneu. A linha laranja entre os dois é o trail.');
  visual.append(legenda);

  // ---------- Cena ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  palco.prepend(renderer.domElement);
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 20);
  const ctl = new OrbitControls(camera, renderer.domElement);
  ctl.enableDamping = true; ctl.zoomToCursor = true;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x445066, 2.2));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(-1.5, 2.5, 1.2); cena.add(sol);
  const L = valor('moto.entre_eixos');
  const chao = new THREE.GridHelper(2, 40, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.3; (chao.material as THREE.Material).transparent = true;
  chao.position.copy(v3([L, 0, 0])); cena.add(chao);

  const geos: Geometria[] = [...geometriaFreioD(), ...geometriaDirecao()];
  interface Item { g: Geometria; grupo: THREE.Group; mats: THREE.MeshStandardMaterial[]; extra: THREE.Vector3 }
  const itens = new Map<string, Item>();
  for (const g of geos) {
    const grupo = new THREE.Group(); grupo.matrixAutoUpdate = false;
    const mats: THREE.MeshStandardMaterial[] = [];
    for (const f of g.formas) {
      const mat = new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55, transparent: true, opacity: g.contexto ? 0.16 : 1, side: THREE.DoubleSide, depthWrite: !g.contexto });
      mats.push(mat); const m = malha(f, mat); m.userData.peca = g.id; grupo.add(m);
    }
    cena.add(grupo);
    itens.set(g.id, { g, grupo, mats, extra: new THREE.Vector3() });
  }
  // Marcadores: eixo de direção, ponto do eixo no chão, contato, trail.
  const rd = refDirecao();
  const linhaEixo = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineDashedMaterial({ color: 0x5aa9ef, dashSize: 0.02, gapSize: 0.012 }));
  cena.add(linhaEixo);
  const bola = (cor: number) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.011, 16, 12), new THREE.MeshBasicMaterial({ color: cor, depthTest: false })); m.renderOrder = 5; cena.add(m); return m; };
  const mEixo = bola(0x2f8cff), mContato = bola(0xe0453a);
  const linhaTrail = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xf0a020, depthTest: false }));
  linhaTrail.renderOrder = 5; cena.add(linhaTrail);

  const alvo0 = v3([L - 0.1, 0, 0.53]);
  ctl.target.copy(alvo0);
  camera.position.copy(alvo0.clone().add(v3([0.65, 2.6, 0.38])));

  // ---------- Estado e controles ----------
  const dMax = valor('dir.esterco_max');
  const estado = { delta: 0, desac: 0, selecionada: 'direcao.coluna', isolar: false, nomes: true };
  const form = h('form', { class: 'controles' });
  const sliders: Record<string, HTMLInputElement> = {};
  const slider = (id: string, rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void) => {
    const lab = h('label'); const out = h('output');
    lab.append(h('span', {}, rot), out);
    const i = document.createElement('input');
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo), value: String(v) });
    const mostrar = () => { out.textContent = fmt(Number(i.value)); };
    i.addEventListener('input', () => { mostrar(); aoMudar(Number(i.value)); });
    (i as HTMLInputElement & { _mostrar?: () => void })._mostrar = mostrar;
    lab.append(i); form.append(lab); mostrar(); sliders[id] = i;
  };
  const graus = (r: number) => (r * 180) / Math.PI;
  slider('delta', 'Esterço no guidão (+ para a esquerda)', -graus(dMax), graus(dMax), 0.5, 0, (x) => `${num(x, 1)}°`, (x) => { estado.delta = (x * Math.PI) / 180; atualizar(); });
  slider('desac', 'Freada (desaceleração, mergulha o garfo)', 0, 1.1, 0.01, 0, (x) => `${num(x, 2)} g`, (x) => { estado.desac = x * G; atualizar(); });
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void) => {
    const lab = h('label', { class: 'marca' });
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = v;
    i.addEventListener('change', () => aoMudar(i.checked));
    lab.append(i, h('span', {}, rot)); form.append(lab);
  };
  marca('Isolar a direção (freio e ABS transparentes)', false, (x) => { estado.isolar = x; aplicarVisual(); });
  marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  const VISTAS: Record<string, [V3, V3]> = {
    lado: [[L - 0.1, 0, 0.53], [0.65, 2.6, 0.38]],
    chao: [[L, 0, 0.06], [-0.05, 1.15, 0.22]],
    cima: [[L - 0.05, 0, 0.2], [0.02, 0.01, 1.4]],
    frente: [[L - 0.1, 0, 0.53], [2.7, 0.27, 0.45]],
    mesas: [[L - 0.25, 0, 0.82], [0.2, 0.55, 0.15]],
  };
  const sv = document.createElement('select');
  sv.innerHTML = '<option value="lado">Vista: de lado</option><option value="chao">Vista: o trail, rente ao chão</option><option value="cima">Vista: de cima (ângulo no chão)</option><option value="frente">Vista: de frente (o contato sai para o lado)</option><option value="mesas">Vista: mesas e coluna</option>';
  sv.addEventListener('change', () => { const [a, d] = VISTAS[sv.value]; ctl.target.copy(v3(a)); camera.position.copy(v3(a).add(v3(d))); });
  const lv = h('label', { class: 'escolha' }); lv.append(h('span', {}, 'De onde olhar'), sv); form.append(lv);
  lado.append(form);
  const leit = h('dl', { class: 'leituras f5' });
  lado.append(leit);
  const proc = h('div', { class: 'procedimento' });
  lado.append(proc);
  const ficha = h('div', { class: 'ficha' });
  visual.append(ficha);
  const graficos = h('div', { class: 'graficos' });
  el.append(graficos);
  const g1 = h('div', { class: 'caixa-grafico' }), g2 = h('div', { class: 'caixa-grafico' });
  graficos.append(g1, g2);
  tabelaFatos(el, 'E009');

  // ---------- Modelo ----------
  const geo = geoDirecao();
  const cg = cgTotal();
  const fzD = (cg.massa * G * cg.x) / L; // carga parada na roda dianteira (E001)
  const torquePeso = (dl: number) => { const hh = 1e-4; return (fzD * (esterco(geo, dl + hh).queda - esterco(geo, dl - hh).queda)) / (2 * hh); };
  let medido = { trail: geo.trail, queda: 0 };
  function atualizar() {
    const e = esterco(geo, estado.delta);
    const c = entradaMergulho(estado.desac).c;
    const mg = mergulho(geo, L, c);
    const mm = (x: number) => `${num(x * 1000, 1)} mm`;
    const linhas: [string, string][] = [
      ['Esterço no chão', `${num(graus(anguloNoSolo(geo.caster, estado.delta)), 1)}° (guidão ${num(graus(estado.delta), 1)}°)`],
      ['Raio de giro', Math.abs(estado.delta) > 0.01 ? `${num(Math.abs(raioDeGiro(L, geo.caster, estado.delta)), 2)} m` : 'reto'],
      ['Trail só com o esterço', mm(e.trailSolo)],
      ['Frente desce (esterço)', mm(e.queda)],
      ['Contato sai para o lado', mm(Math.abs(e.lateralContato))],
      ['Peso puxa o guidão', `${num(Math.abs(torquePeso(estado.delta)), 2)} N·m ${Math.abs(estado.delta) > 0.005 ? 'para dentro da curva' : ''}`],
      ['Garfo comprimido', `${mm(c)} de ${mm(valor('garfo.curso'))}`],
      ['Cáster na freada', `${num(graus(mg.caster), 1)}° (parado ${num(graus(geo.caster), 1)}°)`],
      ['Trail só com a freada', mm(mg.trail)],
      ['Trail na cena (os dois juntos)', mm(medido.trail)],
    ];
    leit.innerHTML = linhas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    mostrarFicha(ficha, estado.selecionada, null, selecionar, new Set(itens.keys()));
  }
  function aplicarVisual() {
    for (const [id, it] of itens) {
      const fantasma = it.g.contexto === true || (estado.isolar && !DIRECAO.has(id));
      const sel = id === estado.selecionada;
      for (const m of it.mats) { m.opacity = fantasma ? (it.g.contexto ? 0.16 : 0.12) : 1; m.depthWrite = !fantasma; m.emissive.set(sel ? 0x553311 : 0); }
    }
  }
  function selecionar(id: string) { estado.selecionada = id; aplicarVisual(); mostrarFicha(ficha, id, null, selecionar, new Set(itens.keys())); }

  // Gráficos: trail × esterço e trail × freada.
  const ang = Array.from({ length: 73 }, (_, i) => -dMax + (2 * dMax * i) / 72);
  grafico(g1, {
    titulo: 'Trail e queda da frente conforme o esterço (moto em pé)',
    eixoX: { rotulo: 'esterço no guidão (°)' }, eixoY: { rotulo: 'mm', min: 0 },
    series: [
      { nome: 'trail no chão', cor: 'var(--tras)', pontos: ang.map((a) => [graus(a), esterco(geo, a).trailSolo * 1000]) },
      { nome: 'frente desce', cor: 'var(--diant)', pontos: ang.map((a) => [graus(a), esterco(geo, a).queda * 1000]) },
      { nome: 'contato para o lado', cor: 'var(--suave)', tracejado: true, pontos: ang.map((a) => [graus(a), Math.abs(esterco(geo, a).lateralContato) * 1000]) },
    ],
  });
  const ds = Array.from({ length: 56 }, (_, i) => i * 0.02);
  grafico(g2, {
    titulo: 'Trail e cáster conforme a freada (garfo comprimindo)',
    eixoX: { rotulo: 'desaceleração (g)' }, eixoY: { rotulo: 'trail (mm) · cáster (°)', min: 0 },
    series: [
      { nome: 'trail (mm)', cor: 'var(--tras)', pontos: ds.map((d) => [d, mergulho(geo, L, entradaMergulho(d * G).c).trail * 1000]) },
      { nome: 'cáster (°)', cor: 'var(--diant)', pontos: ds.map((d) => [d, graus(mergulho(geo, L, entradaMergulho(d * G).c).caster)]) },
    ],
    marcadores: [{ x: (valor('garfo.curso') * valor('garfo.rigidez') * L) / (cg.massa * cg.h) / G, rotulo: 'garfo no fim do curso' }],
  });

  // Rótulos.
  const GRANDES = new Set(['roda.d', 'garfo.tubos', 'direcao.guidao', 'direcao.coluna', 'direcao.mesa_superior', 'direcao.mesa_inferior', 'freio.d.disco', 'freio.d.pinca']);
  const rot = new Map<string, HTMLElement>();
  for (const g of geos) {
    if (g.contexto) continue;
    const d = h('span', {}, peca(g.id).nome.replace(/ \(.*\)$/, ''));
    d.addEventListener('click', () => selecionar(g.id));
    rotulos.append(d); rot.set(g.id, d);
  }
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

  // ---------- Laço: compõe compressão → esterço → arfagem → queda, e mede o trail na cena ----------
  const eixoU = v3(rd.u).normalize(), p0 = v3(rd.pontoNoSolo);
  const Rd = valor('pneu.d.raio');
  const pivoTras = v3([0, 0, Rd]);
  const eixoY3 = v3([0, 1, 0]).normalize();
  const rodaCentro = v3([L, 0, Rd]);
  let dAtual = 0, cAtual = 0;
  let t0 = performance.now();
  const M = new THREE.Matrix4(), Ms = new THREE.Matrix4(), Mp = new THREE.Matrix4(), Mq = new THREE.Matrix4(), tmp = new THREE.Matrix4();
  function quadro(agora: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.min((agora - t0) / 1000, 0.1); t0 = agora;
    const w = palco.clientWidth, hh = palco.clientHeight;
    if (renderer.domElement.width !== Math.round(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(hh * renderer.getPixelRatio())) {
      renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix();
    }
    const k = Math.min(1, dt * 8);
    dAtual += (estado.delta - dAtual) * k;
    const cAlvo = entradaMergulho(estado.desac).c;
    cAtual += (cAlvo - cAtual) * k;
    const arf = mergulho(geo, L, cAtual).arfagem;
    // Esterço em volta do eixo de direção (no quadro) e arfagem em volta do eixo traseiro.
    Ms.makeTranslation(p0.x, p0.y, p0.z).multiply(tmp.makeRotationAxis(eixoU, dAtual)).multiply(new THREE.Matrix4().makeTranslation(-p0.x, -p0.y, -p0.z));
    Mp.makeTranslation(pivoTras.x, pivoTras.y, pivoTras.z).multiply(tmp.makeRotationAxis(eixoY3, arf)).multiply(new THREE.Matrix4().makeTranslation(-pivoTras.x, -pivoTras.y, -pivoTras.z));
    const comp = eixoU.clone().multiplyScalar(cAtual);
    // Roda: centro e normal depois de tudo, para achar o ponto mais baixo e assentar no chão.
    const Mroda = Mp.clone().multiply(Ms).multiply(new THREE.Matrix4().makeTranslation(comp.x, comp.y, comp.z));
    const centro = rodaCentro.clone().applyMatrix4(Mroda);
    const n = eixoY3.clone().transformDirection(Mroda);
    const cima = new THREE.Vector3(0, 1, 0);
    const pz = cima.clone().sub(n.clone().multiplyScalar(cima.dot(n))).normalize();
    const contato = centro.clone().sub(pz.multiplyScalar(Rd));
    const queda = contato.y;
    Mq.makeTranslation(0, -queda, 0);
    for (const [id, it] of itens) {
      M.copy(Mq).multiply(Mp);
      if (ESTERCAM.has(id)) M.multiply(Ms);
      if (NAO_SUSPENSAS.has(id)) M.multiply(new THREE.Matrix4().makeTranslation(comp.x, comp.y, comp.z));
      M.premultiply(new THREE.Matrix4().makeTranslation(it.extra.x, it.extra.y, it.extra.z));
      it.grupo.matrix.copy(M); it.grupo.matrixWorldNeedsUpdate = true;
    }
    // Eixo de direção na cena e onde ele fura o chão.
    const Mq2 = Mq.clone().multiply(Mp);
    const a0 = p0.clone().applyMatrix4(Mq2), a1 = p0.clone().add(eixoU.clone().multiplyScalar(1.1)).applyMatrix4(Mq2);
    const dir = a1.clone().sub(a0);
    const noChao = a0.clone().add(dir.clone().multiplyScalar(-a0.y / dir.y));
    linhaEixo.geometry.setFromPoints([noChao, a1]); linhaEixo.computeLineDistances();
    const cChao = contato.clone(); cChao.y = 0;
    mEixo.position.copy(noChao); mContato.position.copy(cChao);
    linhaTrail.geometry.setFromPoints([cChao, noChao]);
    const rumo = n.clone().cross(cima).normalize();
    const trailCena = noChao.clone().sub(cChao).dot(rumo);
    if (Math.abs(trailCena - medido.trail) > 2e-4) { medido = { trail: trailCena, queda }; atualizar(); }
    ctl.update();
    renderer.render(cena, camera);
    for (const [id, d] of rot) {
      const it = itens.get(id)!;
      const p = v3(it.g.rotulo).applyMatrix4(it.grupo.matrix).project(camera);
      const perto = camera.position.distanceTo(v3(it.g.rotulo)) < 0.7;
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
    if (passo.movimento.direcao === 'esterco') {
      estado.delta = desfazer ? 0 : dMax; sliders.delta.value = String(graus(estado.delta));
      (sliders.delta as HTMLInputElement & { _mostrar?: () => void })._mostrar?.(); atualizar(); return;
    }
    const d: V3 = passo.movimento.direcao === 'cima' ? [0, 0, 1] : passo.movimento.direcao === 'tras' ? [-1, 0, 0] : [0, 1, 0];
    for (const id of passo.pecas) itens.get(id)!.extra.add(v3(esc(d, passo.movimento.distancia * (desfazer ? -1 : 1))));
  }, selecionar);
  requestAnimationFrame(quadro);
}
