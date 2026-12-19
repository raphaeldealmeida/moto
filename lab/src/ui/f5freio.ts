// F5 · Freio dianteiro no lugar, em 3D: funcionamento (cadeia da E002 nas peças), vista explodida,
// isolamento, corte, ficha de cada peça a partir do grafo e procedimento do manual com precedência.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { fato } from '../fatos';
import { cadeiaFreio } from '../modelos/freio';
import { entradaCadeia } from '../parametros';
import { geometriaFreioD, referencias, esc, soma, type Forma, type Geometria, type V3 } from '../pecas/freio-d';
import { grafo, peca, liberados, type Procedimento } from '../pecas/grafo';
import { h, num } from './comum';

/** ISO 8855 (x frente, y esquerda, z cima) → Three.js (x direita, y cima, z para a câmera). */
const v3 = (p: V3) => new THREE.Vector3(-p[1], p[2], -p[0]);

function malha(f: Forma, mat: THREE.Material): THREE.Mesh {
  let geo: THREE.BufferGeometry;
  const m = new THREE.Mesh();
  const alinhar = (de: THREE.Vector3, eixo: V3) => m.quaternion.setFromUnitVectors(de, v3(eixo).normalize());
  switch (f.tipo) {
    case 'cilindro':
      geo = new THREE.CylinderGeometry(f.raio, f.raio, f.comprimento, 28);
      alinhar(new THREE.Vector3(0, 1, 0), f.eixo); m.position.copy(v3(f.centro)); break;
    case 'toro':
      geo = new THREE.TorusGeometry(f.raio, f.secao, 14, 72);
      alinhar(new THREE.Vector3(0, 0, 1), f.eixo); m.position.copy(v3(f.centro)); break;
    case 'anel': {
      const s = new THREE.Shape();
      s.absarc(0, 0, f.raioExt, 0, Math.PI * 2, false);
      const furo = new THREE.Path(); furo.absarc(0, 0, f.raioInt, 0, Math.PI * 2, true); s.holes.push(furo);
      const n = f.furos ?? 0;
      const rMeio = (f.raioExt + f.raioInt) / 2;
      const rFuro = Math.min((f.raioExt - f.raioInt) * 0.22, (Math.PI * rMeio) / Math.max(n, 1) * 0.45);
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * Math.PI) / n;
        const p = new THREE.Path(); p.absarc(rMeio * Math.cos(a), rMeio * Math.sin(a), rFuro, 0, Math.PI * 2, true); s.holes.push(p);
      }
      geo = new THREE.ExtrudeGeometry(s, { depth: f.espessura, bevelEnabled: false, curveSegments: 48 });
      geo.translate(0, 0, -f.espessura / 2);
      alinhar(new THREE.Vector3(0, 0, 1), f.eixo); m.position.copy(v3(f.centro)); break;
    }
    case 'caixa': {
      geo = new THREE.BoxGeometry(...f.dims);
      const ex = v3(f.ex).normalize(), ey = v3([0, 1, 0]), ez = new THREE.Vector3().crossVectors(ex, ey);
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ex, ey, ez));
      m.position.copy(v3(f.centro)); break;
    }
    case 'tubo': {
      const curva = new THREE.CatmullRomCurve3(f.pontos.map(v3), false, 'centripetal');
      geo = new THREE.TubeGeometry(curva, 120, f.raio, 10, false);
      m.userData.curva = curva; break;
    }
  }
  m.geometry = geo;
  m.material = mat;
  return m;
}

const PERGUNTAS = [
  'Por que a pinça tem pistões de um lado só e mesmo assim aperta as duas faces do disco?',
  'Para trocar as pastilhas, precisa tirar a pinça da moto? O que sai primeiro?',
  'Quando o ABS alivia, que trecho do circuito perde pressão, e o que o piloto sente na manete?',
];

export function montarF5Freio(el: HTMLElement) {
  el.append(h('h2', {}, 'F5 · Freio dianteiro no lugar, em 3D'));
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/F5-freio-dianteiro.md</code>):<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Geometria <strong>gerada a partir dos fatos</strong> (níveis L1/L2 do plano): proporções e posições estimadas, não um modelo medido. '
    + 'O lado do disco, a posição dos pistões e a do ABS estão marcados <em>a conferir</em>. Arraste para girar, role para aproximar (no ponto do cursor), clique numa peça; duplo clique centraliza nela. Os nomes das peças pequenas aparecem de perto.</p>';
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
  let focoAlvo: THREE.Vector3 | null = null;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x445066, 2.2));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(-1.5, 2.5, 1.2); cena.add(sol);
  const r = referencias();
  const chao = new THREE.GridHelper(2.4, 24, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.25; (chao.material as THREE.Material).transparent = true;
  chao.position.copy(v3([r.eixoRoda[0] - 0.4, 0, 0])); cena.add(chao);
  // Eixo de direção (tracejado) até o chão: mostra o cáster e o trail.
  const eixoDir = (() => {
    const pe: V3 = [fato('moto.entre_eixos').valor + fato('dir.trail').valor, 0, 0];
    const geo = new THREE.BufferGeometry().setFromPoints([v3(pe), v3(soma(pe, esc(r.u, 1.08)))]);
    const l = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: 0x5aa9ef, dashSize: 0.02, gapSize: 0.015 }));
    l.computeLineDistances(); return l;
  })();
  cena.add(eixoDir);

  // Corte perpendicular ao disco, pelo meio da pinça: mostra em sequência pistão, pastilha, disco, pastilha, corpo.
  const corte = new THREE.Plane().setFromNormalAndCoplanarPoint(v3(r.t).normalize(), v3(r.centroPinca));
  const CORTADAS = new Set(['freio.d.pinca', 'freio.d.pistoes', 'freio.d.pastilha_pistao', 'freio.d.pastilha_fixa', 'freio.d.disco', 'freio.d.suporte', 'freio.d.pino', 'freio.d.mola', 'freio.d.travas']);

  interface Item { g: Geometria; grupo: THREE.Group; mats: THREE.MeshStandardMaterial[]; base: THREE.Vector3; extra: THREE.Vector3 }
  const itens = new Map<string, Item>();
  const geos = geometriaFreioD();
  for (const g of geos) {
    const grupo = new THREE.Group();
    const mats: THREE.MeshStandardMaterial[] = [];
    for (const f of g.formas) {
      const mat = new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55, transparent: true, opacity: g.contexto ? 0.18 : 1, side: THREE.DoubleSide });
      mats.push(mat);
      const m = malha(f, mat);
      m.userData.peca = g.id;
      grupo.add(m);
    }
    cena.add(grupo);
    itens.set(g.id, { g, grupo, mats, base: new THREE.Vector3(), extra: new THREE.Vector3() });
  }

  // Pulsos do fluido nas mangueiras.
  const pulsos: { m: THREE.Mesh; curva: THREE.CatmullRomCurve3; fase: number }[] = [];
  for (const id of ['freio.d.mangueira_mestre_abs', 'freio.d.mangueira_abs_pinca']) {
    const curva = itens.get(id)!.grupo.children[0].userData.curva as THREE.CatmullRomCurve3;
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff5a3c, transparent: true }));
      cena.add(m); pulsos.push({ m, curva, fase: i / 6 });
      m.userData.trecho = id;
    }
  }

  // Câmera inicial: de lado e um pouco à frente, olhando o conjunto do garfo.
  const alvo = v3(soma(r.eixoRoda, esc(r.u, 0.33)));
  ctl.target.copy(alvo);
  camera.position.copy(alvo.clone().add(v3([0.6, r.lado * 1.6, 0.25])));
  ctl.zoomToCursor = true;

  // ---------- Controles ----------
  const estado = { forca: 100, abs: false, explosao: 0, corte: false, isolar: 'tudo', nomes: true, selecionada: 'freio.d.pinca', procedimento: '' as string, feitos: new Set<string>() };
  const form = h('form', { class: 'controles' });
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void) => {
    const lab = h('label'); const out = h('output');
    lab.append(h('span', {}, rot), out);
    const i = document.createElement('input');
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo), value: String(v) });
    const mostrar = () => { out.textContent = fmt(Number(i.value)); };
    i.addEventListener('input', () => { mostrar(); aoMudar(Number(i.value)); });
    lab.append(i); form.append(lab); mostrar();
    return i;
  };
  slider('Força nos dedos (modelo da E002)', 0, 250, 5, estado.forca, (x) => `${num(x, 0)} N`, (x) => { estado.forca = x; atualizar(); });
  slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.explosao = x; });
  const marca = (rot: string, v: boolean, aoMudar: (x: boolean) => void) => {
    const lab = h('label', { class: 'marca' });
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = v;
    i.addEventListener('change', () => aoMudar(i.checked));
    lab.append(i, h('span', {}, rot)); form.append(lab); return i;
  };
  marca('ABS aliviando (válvula de saída aberta)', false, (x) => { estado.abs = x; atualizar(); });
  marca('Corte pelo meio da pinça (pistão, pastilha, disco, pastilha); o resto fica transparente', false, (x) => { estado.corte = x; aplicarVisual(); });
  marca('Nomes das peças', true, (x) => { estado.nomes = x; });
  const sel = document.createElement('select');
  sel.innerHTML = '<option value="tudo">Mostrar tudo</option>'
    + grafo.sistemas.map((s) => `<option value="${s.id}">Isolar: ${s.nome}</option>`).join('')
    + '<option value="hidraulico">Isolar: só o caminho do fluido</option><option value="abs">Isolar: só o ABS (sensor, roda fônica, unidade)</option>';
  sel.addEventListener('change', () => { estado.isolar = sel.value; aplicarVisual(); });
  const VISTAS: Record<string, () => [V3, V3]> = {
    lado: () => [soma(r.eixoRoda, esc(r.u, 0.33)), [0.6, r.lado * 1.6, 0.25]],
    frente: () => [soma(r.eixoRoda, esc(r.u, 0.33)), [1.7, r.lado * 0.35, 0.3]],
    pinca: () => [r.centroPinca, soma(esc(r.t, -0.3), [0, r.lado * 0.2, 0])],
    guidao: () => [r.guidao, [0.15, r.lado * 0.25, 0.45]],
    abs: () => [r.abs, [0.1, r.lado * 0.45, 0.3]],
  };
  const selVista = document.createElement('select');
  selVista.innerHTML = '<option value="lado">Vista: lado do disco</option><option value="frente">Vista: de frente</option><option value="pinca">Vista: pinça de perto (bom para o corte)</option><option value="guidao">Vista: manete e cilindro mestre</option><option value="abs">Vista: unidade ABS</option>';
  selVista.addEventListener('change', () => {
    const [a, d] = VISTAS[selVista.value]();
    focoAlvo = null; ctl.target.copy(v3(a)); camera.position.copy(v3(soma(a, d)));
  });
  const labVista = h('label', { class: 'escolha' }); labVista.append(h('span', {}, 'De onde olhar'), selVista); form.append(labVista);
  const labSel = h('label', { class: 'escolha' }); labSel.append(h('span', {}, 'O que ver'), sel); form.append(labSel);
  lado.append(form);

  const leit = h('dl', { class: 'leituras f5' });
  lado.append(leit);

  // Procedimento.
  const proc = h('div', { class: 'procedimento' });
  lado.append(proc);
  const ficha = h('div', { class: 'ficha' });
  visual.append(ficha);
  const base = import.meta.env.BASE_URL;
  const refs = h('details', { class: 'fatos referencias' });
  refs.innerHTML = '<summary>Imagens de referência dos manuais (de onde saíram as peças e o roteamento)</summary><div class="figs">'
    + `<figure><img loading="lazy" src="${base}pecas/p35-freio-dianteiro.jpg" alt="Catálogo de peças, prancha 35: pinça dianteira explodida"><figcaption>Catálogo de peças NS200 (BS IV), prancha 35: pinça, pastilhas, mola, sangrador e kits. <code>manuais/bajaj-pulsar-ns200-parts-manual.pdf</code></figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}pecas/abs-mangueiras-dianteiro.jpg" alt="Roteamento das mangueiras do ABS dianteiro"><figcaption>Training Notes FI USD ABS (Anexo C), p. 126: mestre → ABS → presilha com ilhó → pinça.</figcaption></figure>`
    + `<figure><img loading="lazy" src="${base}pecas/abs-diagrama-blocos.jpg" alt="Diagrama de blocos do ABS"><figcaption>Training Notes (Anexo C), p. 115: válvulas de entrada e saída, reservatório e bomba.</figcaption></figure>`
    + '</div>';
  visual.append(refs);

  const HIDRAULICO = new Set(['freio.d.cilindro_mestre', 'freio.d.mangueira_mestre_abs', 'abs.unidade', 'freio.d.mangueira_abs_pinca', 'freio.d.banjo', 'freio.d.pinca', 'freio.d.pistoes', 'freio.d.sangrador']);
  const ABS = new Set(['abs.unidade', 'abs.sensor_d', 'abs.fonica_d']);

  let saida = cadeiaFreio(entradaCadeia(estado.forca));
  function valores() {
    const pAntes = saida.pressao;
    const pDepois = estado.abs ? saida.pressao * 0.25 : saida.pressao;
    const k = pDepois / Math.max(pAntes, 1e-9);
    return {
      pAntes, pDepois,
      aperto: saida.forcaAperto * k, atrito: saida.forcaAtrito * k, torque: saida.torqueDisco * k, pneu: saida.forcaPneu * k,
    };
  }
  const bar = (p: number) => `${num(p / 1e5, 1)} bar`;
  const N = (f: number) => `${num(f, 0)} N`;
  function valorDaPeca(id: string): string | null {
    const v = valores();
    switch (id) {
      case 'freio.d.manete': return `${N(estado.forca)} nos dedos → ${N(saida.forcaMestre)} no pistão do mestre`;
      case 'freio.d.cilindro_mestre': case 'freio.d.mangueira_mestre_abs': return `pressão ${bar(v.pAntes)}`;
      case 'abs.unidade': return estado.abs ? `entrada ${bar(v.pAntes)} · saída ${bar(v.pDepois)} (aliviando)` : `passa direto: ${bar(v.pAntes)}`;
      case 'freio.d.mangueira_abs_pinca': case 'freio.d.banjo': case 'freio.d.pinca': return `pressão ${bar(v.pDepois)}`;
      case 'freio.d.pistoes': return `aperto ${N(v.aperto)} em cada pastilha`;
      case 'freio.d.pastilha_pistao': case 'freio.d.pastilha_fixa': return `atrito ${N(v.atrito / 2)} nesta face`;
      case 'freio.d.disco': return `torque ${num(v.torque, 0)} N·m`;
      case 'roda.d': return `força no solo ${N(v.pneu)} (se o pneu aguentar)`;
      case 'freio.d.suporte': case 'freio.d.parafusos_pinca': return `seguram ${N(v.atrito)} de atrito`;
      default: return null;
    }
  }

  function atualizar() {
    saida = cadeiaFreio(entradaCadeia(estado.forca));
    const v = valores();
    const linhas: [string, string][] = [
      ['Pistão do mestre', N(saida.forcaMestre)],
      ['Pressão antes do ABS', bar(v.pAntes)],
      ['Pressão na pinça', bar(v.pDepois) + (estado.abs ? ' (ABS aliviando)' : '')],
      ['Aperto em cada pastilha', N(v.aperto)],
      ['Torque no disco', `${num(v.torque, 0)} N·m`],
      ['Força no solo', `${N(v.pneu)} (${num(v.pneu / (saida.forcaPneu / saida.desaceleracao) / 9.80665, 2)} g)`],
    ];
    leit.innerHTML = linhas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    legenda.textContent = estado.abs
      ? 'ABS aliviando: a válvula de entrada fecha e a de saída abre; a pressão cai só entre a unidade e a pinça. A manete pulsa quando a bomba devolve o fluido.'
      : 'Os pulsos vermelhos são o fluido sob pressão. A cor das mangueiras escurece ou avermelha com a pressão; as pastilhas encostam no disco quando há força.';
    mostrarFicha();
  }

  function aplicarVisual() {
    for (const [id, it] of itens) {
      let visivel = true, fantasma = it.g.contexto === true;
      if (estado.isolar === 'hidraulico') fantasma ||= !HIDRAULICO.has(id);
      else if (estado.isolar === 'abs') fantasma ||= !ABS.has(id);
      else if (estado.isolar !== 'tudo') fantasma ||= peca(id).sistema !== estado.isolar;
      if (estado.corte) fantasma ||= !CORTADAS.has(id);
      const sel = id === estado.selecionada;
      for (const m of it.mats) {
        m.opacity = fantasma ? 0.1 : 1;
        m.depthWrite = !fantasma;
        m.emissive.set(sel ? 0x553311 : 0x000000);
        m.clippingPlanes = estado.corte && CORTADAS.has(id) ? [corte] : [];
        m.needsUpdate = true;
      }
      it.grupo.visible = visivel;
    }
  }

  // Ficha da peça selecionada, toda tirada do grafo e da base de fatos.
  function mostrarFicha() {
    const p = peca(estado.selecionada);
    const sis = grafo.sistemas.find((s) => s.id === p.sistema)!;
    const con = grafo.conexoes.filter((c) => c.de === p.id || c.para === p.id);
    const nomeDe = (id: string) => (id.startsWith('externo.') ? (id === 'externo.piloto' ? 'piloto' : 'solo') : peca(id).nome);
    const TIPO: Record<string, string> = { forca: 'força', fluido: 'fluido', sinal: 'sinal', torque: 'torque', fixacao: 'fixação' };
    const v = valorDaPeca(p.id);
    ficha.innerHTML = `<h3>${p.nome}</h3><p>${p.funcao}</p>`
      + (v ? `<p class="agora"><strong>Agora:</strong> ${v}</p>` : '')
      + `<p class="meta">Sistema: ${sis.nome}${sis.experimentos.length ? ` · experimentos ${sis.experimentos.map((x) => `<a href="#${x}">${x}</a>`).join(', ')}` : ''} · nível ${p.nivel}${p.codigo ? ` · peça ${p.codigo}` : ''}</p>`
      + (p.fatos.length ? `<table><tbody>${p.fatos.map((id) => { const f = fato(id); return `<tr><td>${f.nome}</td><td>${num(f.valor, Number.isInteger(f.valor) ? 0 : f.unidade === 'm' ? 4 : 2)} ${f.unidade === '1' ? '' : f.unidade}</td><td><span class="selo ${f.status}">${f.status}</span></td></tr>`; }).join('')}</tbody></table>` : '')
      + `<ul class="conexoes">${con.map((c) => { const outro = c.de === p.id ? c.para : c.de; const seta = c.de === p.id ? '→' : '←'; return `<li><span class="tipo ${c.tipo}">${TIPO[c.tipo]}</span> ${seta} ${outro.startsWith('externo.') ? nomeDe(outro) : `<a href="#F5" data-peca="${outro}">${nomeDe(outro)}</a>`}: ${c.descricao}</li>`; }).join('')}</ul>`;
    ficha.querySelectorAll<HTMLAnchorElement>('a[data-peca]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); selecionar(a.dataset.peca!); }));
  }
  function selecionar(id: string) { estado.selecionada = id; aplicarVisual(); mostrarFicha(); }

  // Procedimento com precedência (o grafo diz o que libera o quê).
  function desenharProcedimento() {
    const pr: Procedimento | undefined = grafo.procedimentos.find((x) => x.id === estado.procedimento);
    const escolha = `<label><span>Procedimento do manual</span><select>${['<option value="">nenhum (moto montada)</option>', ...grafo.procedimentos.map((x) => `<option value="${x.id}" ${x.id === estado.procedimento ? 'selected' : ''}>${x.nome}</option>`)].join('')}</select></label>`;
    if (!pr) { proc.innerHTML = escolha; ligarEscolha(); return; }
    const livres = new Set(liberados(pr, estado.feitos));
    proc.innerHTML = escolha + `<ol>${pr.passos.map((p) => {
      const feito = estado.feitos.has(p.id);
      return `<li class="${feito ? 'feito' : livres.has(p.id) ? 'livre' : 'preso'}">${p.texto} ${feito ? '✓' : livres.has(p.id) ? `<button type="button" data-passo="${p.id}">fazer</button>` : '<small>(antes: ' + pr.precedencia.filter(([, b]) => b === p.id).map(([a]) => pr.passos.findIndex((x) => x.id === a) + 1).join(', ') + ')</small>'}</li>`;
    }).join('')}</ol>`
      + (estado.feitos.size === pr.passos.length ? `<p><strong>Montagem:</strong></p><ul>${pr.montagem.map((m) => `<li>${m}</li>`).join('')}</ul>` : '')
      + `<p><button type="button" data-recomecar>recomeçar</button></p><p class="fonte">Fonte: ${pr.fonte}</p>`;
    ligarEscolha();
    proc.querySelectorAll<HTMLButtonElement>('button[data-passo]').forEach((b) => b.addEventListener('click', () => {
      const passo = pr.passos.find((x) => x.id === b.dataset.passo)!;
      estado.feitos.add(passo.id);
      const dir: V3 = passo.movimento.direcao === 'radial' ? r.c : [0, r.lado, 0];
      for (const id of passo.pecas) itens.get(id)!.extra.add(v3(esc(dir, passo.movimento.distancia)));
      selecionar(passo.pecas[0]);
      desenharProcedimento();
    }));
    proc.querySelector('button[data-recomecar]')?.addEventListener('click', () => { estado.feitos.clear(); for (const it of itens.values()) it.extra.set(0, 0, 0); desenharProcedimento(); });
  }
  function ligarEscolha() {
    proc.querySelector('select')!.addEventListener('change', (e) => {
      estado.procedimento = (e.target as HTMLSelectElement).value;
      estado.feitos.clear(); for (const it of itens.values()) it.extra.set(0, 0, 0);
      desenharProcedimento();
    });
  }

  // Rótulos em HTML, projetados a cada quadro. As peças pequenas só ganham nome de perto.
  const GRANDES = new Set(['roda.d', 'garfo.tubos', 'direcao.guidao', 'abs.unidade', 'freio.d.cilindro_mestre', 'freio.d.manete', 'freio.d.mangueira_mestre_abs', 'freio.d.mangueira_abs_pinca', 'freio.d.disco', 'freio.d.pinca']);
  const rot = new Map<string, HTMLElement>();
  for (const g of geos) {
    if (g.contexto) continue;
    const d = h('span', { 'data-peca': g.id }, peca(g.id).nome.replace(/ \(.*\)$/, ''));
    d.addEventListener('click', () => selecionar(g.id));
    rotulos.append(d); rot.set(g.id, d);
  }

  // Clique: escolhe a peça.
  const ray = new THREE.Raycaster();
  let inicioClique = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointerdown', (e) => { inicioClique = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - inicioClique.x, e.clientY - inicioClique.y) > 4) return;
    const b = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera);
    const alvos = [...itens.values()].filter((it) => it.mats[0].opacity > 0.5).map((it) => it.grupo);
    const hit = ray.intersectObjects(alvos, true).find((x) => !(estado.corte && x.object.userData.peca && corte.distanceToPoint(x.point) < 0 && CORTADAS.has(x.object.userData.peca)));
    if (hit) selecionar(hit.object.userData.peca);
  });
  // Duplo clique: centraliza a rotação na peça.
  renderer.domElement.addEventListener('dblclick', () => {
    const it = itens.get(estado.selecionada)!;
    focoAlvo = v3(it.g.rotulo).add(it.grupo.position);
  });

  // ---------- Laço ----------
  const pressaoMax = 70e5;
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
    // Pastilhas: folga de 0,6 mm (exagerada 3×) que fecha com a força; explosão; procedimento.
    const folga = Math.max(0, 1 - estado.forca / 15) * 0.0018;
    for (const [id, it] of itens) {
      const alvoPos = v3(esc(it.g.explosao, estado.explosao)).add(it.extra);
      if (id === 'freio.d.pastilha_pistao' || id === 'freio.d.pistoes') alvoPos.add(v3([0, r.lado * folga, 0]));
      if (id === 'freio.d.pastilha_fixa') alvoPos.add(v3([0, -r.lado * folga, 0]));
      it.grupo.position.lerp(alvoPos, Math.min(1, dt * 8));
    }
    itens.get('freio.d.mangueira_mestre_abs')!.mats[0].color.copy(corMangueira(v.pAntes));
    itens.get('freio.d.mangueira_abs_pinca')!.mats[0].color.copy(corMangueira(v.pDepois));
    for (const p of pulsos) {
      const trecho2 = p.m.userData.trecho === 'freio.d.mangueira_abs_pinca';
      const pres = trecho2 ? v.pDepois : v.pAntes;
      p.fase = (p.fase + dt * (0.12 + pres / pressaoMax) * (trecho2 && estado.abs ? -0.6 : 1) + 1) % 1;
      const off = itens.get(p.m.userData.trecho)!.grupo.position;
      p.m.position.copy(p.curva.getPointAt(p.fase)).add(off);
      p.m.visible = pres > 1e4 && itens.get(p.m.userData.trecho)!.mats[0].opacity > 0.5;
      (p.m.material as THREE.MeshBasicMaterial).color.set(trecho2 && estado.abs ? 0x3c9bff : 0xff5a3c);
    }
    if (focoAlvo) {
      const antes = ctl.target.clone();
      ctl.target.lerp(focoAlvo, Math.min(1, dt * 6));
      camera.position.add(ctl.target.clone().sub(antes));
      if (ctl.target.distanceTo(focoAlvo) < 1e-4) focoAlvo = null;
    }
    ctl.update();
    renderer.render(cena, camera);
    // Rótulos.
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
  desenharProcedimento();
  requestAnimationFrame(quadro);
}
