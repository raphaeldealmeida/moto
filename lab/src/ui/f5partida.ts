// P54: a partida elétrica como mecanismo vivo. Um controle percorre os momentos da partida; o motor de partida gira a
// redução, a embreagem de partida prende e depois solta. Passeio em 6 passos, explodida e corte.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { angulos, COTAS, DENTES, EIXOS, momento, PARTES, pose, PRESA, REDUCAO, RPM_PARTIDA, RPM_PEGOU, SOLTA, type Giros, type P3 } from '../pecas/partida-viva';
import { h, num } from './comum';
import { chamadas, cortar, materialDeCorte, passeio, seta, type Chamada } from './mecanismo';

const LENTA = 80, TRANCO = 220;                                   // câmera lenta: quantas vezes mais devagar
const LARANJA = 0xe8730c, AZUL = 0x2f74d0, PARADO = 0x767b84;
const PERGUNTAS = [
  'O motor de partida é pequeno. Como ele consegue girar o motor da moto?',
  'O motor da moto pega e passa a girar muito mais depressa. Por que o motor de partida não é arrastado junto?',
];
type Vista = 'geral' | 'aberta' | 'reducao' | 'corte' | 'limitador';

export function montarF5Partida(el: HTMLElement) {
  const nav = h('p', { class: 'nota' }); nav.innerHTML = '<a href="#F5-ELET">← Elétrica no lugar</a>'; el.append(nav);
  el.append(h('h2', {}, 'A partida por dentro'));
  const topo = h('p'), convite = document.createElement('button'); convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Fazer o passeio em 6 passos'; topo.append(convite); const outra = document.createElement('a'); outra.href = '#F5-ELET/partida-nova'; outra.textContent = ' Comparar com a versão nova (piloto)'; topo.append(outra); el.append(topo);
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Tente responder antes de mexer</strong>:<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Peças modeladas a partir de fotos e desenhos do manual e do catálogo. <strong>Nada foi medido na moto</strong>: tamanhos, número de dentes e o interior do limitador são <strong>supostos</strong>. O motor de partida aparece só por fora (o manual diz que ele não se desmonta). Arraste para girar, role para aproximar.</p>';
  el.append(av);
  const grade = h('div', { class: 'grade f5' }), visual = h('div', { class: 'visual' }), lado = h('div', { class: 'lado' }), palco = h('div', { class: 'palco3d' });
  const rotulos = h('div', { class: 'rotulos3d guia' }), giros = h('div', { class: 'giros' }), comando = h('div', { class: 'comando3d' });
  palco.append(rotulos, giros); if (matchMedia('(max-width: 640px)').matches) palco.style.height = '660px'; visual.append(palco, comando); grade.append(visual, lado); el.append(grade);

  // ---------- Cena (mm do GLB ÷ 1000; X para trás, Y para cima, Z para fora, à esquerda da moto) ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.localClippingEnabled = true;
  palco.prepend(renderer.domElement);
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.02, 20), ctl = new OrbitControls(camera, renderer.domElement); ctl.enableDamping = true;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x5a6474, 2.1));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(0.5, 1.2, 1.6); cena.add(sol);
  const luz2 = new THREE.DirectionalLight(0xffffff, 1.2); luz2.position.set(-1, 0.3, -0.8); cena.add(luz2);
  const V = (q: P3) => new THREE.Vector3(q[0] / 1000, q[1] / 1000, q[2] / 1000);

  interface Viva { nome: string; i: number; m: THREE.Mesh; mat: THREE.MeshStandardMaterial }
  const vivas: Viva[] = [];
  for (const a of ['motor', 'trem', 'rotor']) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/partida-${a}.glb`, (g) => {
    g.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !PARTES[o.name]) return;
      const q = PARTES[o.name];
      for (let i = 0; i < (q.n ?? 1); i++) {
        const mat = materialDeCorte(q.cor, { metalness: 0.25, roughness: 0.5 }, q.risco ?? 1), m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, mat);
        m.matrixAutoUpdate = false; m.frustumCulled = false; cena.add(m); vivas.push({ nome: o.name, i, m, mat });
      }
    });
    sujo = true;
  });

  // ---------- Setas: curvas (giro) e retas (caminho da força), sempre por cima ----------
  const arco = (raio: number, grosso: number) => {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: LARANJA, depthTest: false, transparent: true }), A = (Math.PI * 4) / 3;
    const t = new THREE.Mesh(new THREE.TorusGeometry(raio / 1000, grosso / 1000, 10, 60, A), mat), c = new THREE.Mesh(new THREE.ConeGeometry((grosso * 2.8) / 1000, (grosso * 7) / 1000, 18), mat);
    c.position.set((raio * Math.cos(A)) / 1000, (raio * Math.sin(A)) / 1000, 0); c.rotation.z = A; t.renderOrder = c.renderOrder = 9; g.add(t, c); cena.add(g);
    return { g, mat, c, A, raio: raio / 1000 };
  };
  type Eixo = 'motor' | 'lim' | 'roda' | 'inter' | 'eng' | 'rotor';
  const giro: Record<Eixo, ReturnType<typeof arco>> = { motor: arco(10, 0.9), lim: arco(27, 0.9), roda: arco(26, 0.55), inter: arco(23, 0.9), eng: arco(57, 1.3), rotor: arco(45, 1.7) };
  const caminho = new THREE.Group(); cena.add(caminho);
  {
    const Z = 24, pt = (e: [number, number], z = Z) => V([e[0], e[1], z]);
    const pts = [pt(EIXOS.motor), pt(EIXOS.lim), pt(EIXOS.inter), pt([20, 43]), pt([0, 0])];
    for (let i = 0; i < pts.length - 1; i++) { const d = pts[i + 1].clone().sub(pts[i]), a = pts[i].clone().addScaledVector(d, 0.08), b = pts[i].clone().addScaledVector(d, 0.9); caminho.add(seta(a, b, 0.0018, LARANJA)); }
  }
  // Pontos vermelhos onde as travas apertam as duas pistas.
  const apertos = Array.from({ length: 28 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.00085, 10, 8), new THREE.MeshBasicMaterial({ color: 0xd01818 })); cena.add(m); return m; });

  // ---------- Estado e controles ----------
  const estado = { m: 1, ex: 0, exAlvo: 0, corte: false, vista: 'geral' as Vista, quarto: true, nomes: true, girar: true, tranco: 0, repete: false, caminho: true };
  const g: Giros = { eng: 0, rotor: 0, escorrega: 0, inclina: PRESA };
  let sujo = true;
  const form = h('form', { class: 'controles' }); form.addEventListener('submit', (e) => e.preventDefault());
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void, onde: HTMLElement) => {
    const lab = h('label'), out = h('output'), i = document.createElement('input'); lab.append(h('span', {}, rot), out, i);
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo) }); i.value = String(v);
    const mostra = () => { out.textContent = fmt(Number(i.value)); }; i.addEventListener('input', () => { mostra(); aoMudar(Number(i.value)); sujo = true; }); onde.append(lab); mostra();
    return (x: number) => { i.value = String(x); mostra(); };
  };
  const marca = (rot: string, v: boolean, f: (x: boolean) => void, onde: HTMLElement) => { const lab = h('label', { class: 'marca' }), i = document.createElement('input'); i.type = 'checkbox'; i.checked = v; i.addEventListener('change', () => { f(i.checked); sujo = true; }); lab.append(i, h('span', {}, rot)); onde.append(lab); return (x: boolean) => { i.checked = x; }; };
  const poeM = slider('Momento', 0, 3, 0.01, 1, (x) => momento(x).nome, (x) => { estado.m = x; estado.repete = false; }, comando);
  const poeGirar = marca('Animação ligada', true, (x) => { estado.girar = x; }, comando);
  const frase = h('p', { class: 'frase' }); comando.append(frase);
  const tranco = document.createElement('button'); tranco.type = 'button'; tranco.textContent = 'Dar um tranco (o motor da moto volta para trás)'; tranco.style.cssText = 'justify-self:start;padding:8px 14px;border-radius:8px;border:1px solid var(--linha);background:var(--papel);color:var(--tinta);font:inherit;cursor:pointer';
  tranco.addEventListener('click', () => { estado.m = 1; poeM(1); estado.tranco = 1.6; }); comando.append(tranco);
  const poeEx = slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.exAlvo = x; if (x) { estado.corte = false; poeCorte(false); } vai(x ? 'aberta' : 'geral'); }, form);
  marca('Tirar um quarto do rotor (vista Tudo)', true, (x) => { estado.quarto = x; antes = ''; }, form);
  const poeCorte = marca('Ver a embreagem de partida em corte', false, (x) => { estado.corte = x; if (x) { estado.exAlvo = 0; poeEx(0); } vai(x ? 'corte' : 'geral'); }, form);
  marca('Nomes das peças', true, (x) => { estado.nomes = x; }, form);
  const sel = document.createElement('select'); {
    const lab = h('label', { class: 'escolha' }); sel.innerHTML = [['geral', 'Tudo'], ['reducao', 'As engrenagens da redução'], ['corte', 'A embreagem de partida, em corte'], ['limitador', 'O limitador de torque'], ['aberta', 'Tudo separado']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    sel.addEventListener('change', () => { const v = sel.value as Vista; estado.corte = v === 'corte'; poeCorte(estado.corte); estado.exAlvo = v === 'aberta' ? 1 : 0; poeEx(estado.exAlvo); vai(v); sujo = true; });
    lab.append(h('span', {}, 'O que ver'), sel); form.append(lab);
  }
  lado.append(form);
  const leit = h('dl', { class: 'leituras f5' }); lado.append(leit);
  const cotas = h('details', { class: 'fatos' }); cotas.innerHTML = `<summary>Medidas e de onde vieram</summary><ul>${COTAS.map((c) => `<li>${c.o}: <b>${c.valor}</b> (${c.origem})</li>`).join('')}</ul>`; lado.append(cotas);
  const liga = h('p', { class: 'nota' }); liga.innerHTML = 'Fichas: <a href="#CAT/eletrica.motor_partida">motor de partida</a>, <a href="#CAT/p23.6">engrenagem da embreagem</a>, <a href="#CAT/p23.9">corpo da embreagem</a>. Veja também <a href="#F5-ELET/dentro">o alternador por dentro</a>.'; lado.append(liga);

  // ---------- Vistas: [para onde olha, de onde] em mm, e a largura e a altura que precisam caber ----------
  const VISTAS: Record<Vista, [P3, P3, number, number]> = {
    geral: [[10, 42, -38], [0.5, 0.18, 1], 220, 252], reducao: [[18, 44, -42], [0.42, 0.22, 1], 190, 215], aberta: [[18, 40, 50], [1, 0.3, 0.45], 570, 270],
    corte: [[0, 0, -34], [0, 0, 1], 135, 135], limitador: [[EIXOS.lim[0] - 4, EIXOS.lim[1], -42], [0.35, 0.2, 1], 80, 82],
  };
  let camAlvo: { alvo: THREE.Vector3; pos: THREE.Vector3 } | null = null;
  const faixa = () => (palco.clientWidth >= 600 ? 10 : 112), baixo = () => giros.offsetHeight + 12;            // faixa dos nomes em cima e dos cartões embaixo
  const livre = () => Math.max(0.4, (palco.clientHeight - faixa() - baixo()) / Math.max(1, palco.clientHeight));
  const subir = () => { const w = palco.clientWidth, hh = palco.clientHeight; camera.setViewOffset(w, hh, 0, (baixo() - faixa()) / 2, w, hh); };
  const vai = (v: Vista, ja = false) => {
    estado.vista = v; sel.value = v;
    const asp = palco.clientWidth / Math.max(1, palco.clientHeight), [a, d, larg, alt] = VISTAS[v], tg = Math.tan((15 * Math.PI) / 180), dist = Math.max(larg / (2 * tg * asp), alt / (2 * tg * livre()));
    const alvo = V(a); camAlvo = { alvo, pos: alvo.clone().add(new THREE.Vector3(...d).normalize().multiplyScalar(dist / 1000)) };
    if (ja) { ctl.target.copy(camAlvo.alvo); camera.position.copy(camAlvo.pos); camAlvo = null; }
  };
  renderer.domElement.addEventListener('pointerdown', () => { camAlvo = null; }); renderer.domElement.addEventListener('wheel', () => { camAlvo = null; }, { passive: true });

  // ---------- Aparência: a cor diz quem leva força, quem é empurrado, quem gira à toa e quem está parado ----------
  const QUARTO = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)], FATIA = [new THREE.Plane(new THREE.Vector3(0, 0, -1), -0.0317)];
  const DO_MOTOR = new Set(['rotor', 'imas', 'arruela_rotor', 'parafuso_rotor', 'virabrequim', 'corpo_embreagem', 'gaiola', 'arruela_dentada', 'parafuso_embreagem']);
  const DA_REDUCAO = new Set(['pinhao_motor', 'lim_roda', 'lim_mola', 'lim_cubo', 'lim_tampa', 'intermediaria', 'engrenagem_embreagem']);
  const NO_CORTE = new Set(['virabrequim', 'engrenagem_embreagem', 'agulhas', 'trava', 'gaiola', 'corpo_embreagem', 'parafuso_embreagem']);
  const NA_REDUCAO = (n: string) => !DO_MOTOR.has(n) && n !== 'trava' && n !== 'agulhas' || n === 'virabrequim';
  const NO_LIMITADOR = new Set(['pinhao_motor', 'lim_roda', 'lim_mola', 'lim_cubo', 'lim_tampa', 'marca_cubo', 'marca_roda', 'intermediaria', 'eixo_limitador']);
  const cor = new THREE.Color();
  // Um tom por peça em cada estado: quem leva força continua distinguível da vizinha.
  const FORCA: Record<string, string> = { pinhao_motor: '#ff8a1f', lim_roda: '#f8bd7d', lim_cubo: '#b85a00', lim_tampa: '#8a4200', intermediaria: '#e8730c', engrenagem_embreagem: '#f5c999',
    corpo_embreagem: '#b9560f', rotor: '#c3a48c', imas: '#80614c', arruela_rotor: '#e8a866', parafuso_rotor: '#8f4a14', virabrequim: '#ffab45', arruela_dentada: '#e0a040', parafuso_embreagem: '#6e3407' };
  const MOTO: Record<string, string> = { rotor: '#93aedb', imas: '#2b4c85', arruela_rotor: '#c3d5f0', parafuso_rotor: '#1b3f7a', virabrequim: '#3f86e0', corpo_embreagem: '#2f6cc4', arruela_dentada: '#9cc0f0', parafuso_embreagem: '#14336a',
    lim_cubo: '#1f55a8', lim_tampa: '#6ba0e6', intermediaria: '#2f74d0', engrenagem_embreagem: '#a9c4ec' };
  const DO_TRANCO = /^(lim_cubo|lim_tampa|intermediaria|engrenagem_embreagem)$/;
  function aplicar() {
    const mo = momento(estado.m), aberta = estado.exAlvo > 0, v = estado.vista, tr = estado.tranco > 0;
    for (const { nome, m, mat } of vivas) {
      const q = PARTES[nome];
      m.visible = !(v === 'corte' && !NO_CORTE.has(nome)) && !(v === 'reducao' && !NA_REDUCAO(nome)) && !(v === 'limitador' && !NO_LIMITADOR.has(nome)) && !(aberta && /carcaca|eixo_/.test(nome));
      cor.set(q.cor); let metal = 0.25;
      if (!aberta && !/^marca|agulhas|carcaca|eixo_|gaiola/.test(nome)) {
        const doMotorDePartida = nome.startsWith('motor_') || nome === 'pinhao_motor', doTrem = doMotorDePartida || DA_REDUCAO.has(nome);
        const parado = () => { cor.lerp(new THREE.Color(PARADO), 0.72); metal = 0; };
        if (tr && (DO_TRANCO.test(nome) || DO_MOTOR.has(nome) || nome === 'trava')) cor.set(MOTO[nome] ?? '#3f86e0');
        else if (nome === 'trava') cor.set(mo.presa ? '#ffb020' : estado.m <= 0 ? '#9a9ea6' : '#f2f2ee');
        else if (mo.presa && FORCA[nome]) cor.set(FORCA[nome]);
        else if (!mo.presa && DO_MOTOR.has(nome) && mo.virabrequim > 0) cor.set(MOTO[nome] ?? '#3f86e0');
        else if (doTrem && mo.engrenagem <= 0) parado();
        else if (DO_MOTOR.has(nome) && mo.virabrequim <= 0) parado();
      }
      mat.color.copy(cor); mat.metalness = metal; (mat.userData.secao as THREE.Color).copy(cor).lerp(new THREE.Color(0xffffff), 0.28);
      // Na redução, o disco do limitador fica de vidro, para aparecer o pinhão que está atrás dele.
      const vidro = nome === 'carcaca' ? 0.13 : v === 'reducao' && /^(lim_roda|lim_mola|lim_tampa)$/.test(nome) ? 0.34 : 1;
      mat.opacity = vidro; mat.depthWrite = vidro === 1; m.renderOrder = vidro === 1 ? 0 : 5;
      // Na vista Tudo, um quarto do rotor e do corpo sai, para se ver a engrenagem de trás.
      const planos = v === 'corte' ? FATIA : v === 'geral' && !aberta && estado.quarto && /^(rotor|imas|corpo_embreagem|gaiola)$/.test(nome) ? QUARTO : null;
      cortar(mat, planos); if (v === 'corte') mat.clipIntersection = false; mat.needsUpdate = true;
    }
  }

  // ---------- Nomes ----------
  /** `peca`: acompanha a explosão dela; `em`: ponto (mm) a partir do eixo dela. */
  interface Nome { t: string; peca: string; em: P3; curto?: string }
  const n = (t: string, peca: string, x: number, y: number, z: number, curto?: string): Nome => ({ t, peca, em: [x, y, z], curto });
  const NOMES: Record<Vista, Nome[]> = {
    geral: [n('Motor de partida', 'motor_corpo', 6, 20, -90, 'Motor de partida'), n('Pinhão do motor de partida', 'pinhao_motor', 0, 5, -30), n('Limitador de torque', 'lim_roda', 16, 10, -40, 'Limitador'), n('Engrenagem intermediária', 'intermediaria', -22, -9, -47, 'Intermediária'), n('Engrenagem da embreagem', 'engrenagem_embreagem', 50, 30, -40), n('Embreagem de partida', 'trava', 0, 0, -27, 'Embreagem'), n('Rotor do magneto', 'rotor', -40, 37, 15, 'Rotor'), n('Virabrequim', 'virabrequim', 6.8, 6.8, -14, 'Virabrequim')],
    reducao: [n('Motor de partida', 'motor_corpo', -14, 14, -70), n(`Pinhão do motor de partida: ${DENTES.motor}`, 'pinhao_motor', -2, 4.5, -30, `${DENTES.motor}`), n(`Roda do limitador: ${DENTES.limRoda}`, 'lim_roda', 19, 9, -40, `${DENTES.limRoda}`), n(`Pinhão do limitador (atrás): ${DENTES.limPinhao}`, 'lim_cubo', -6, -15, -46.2, `${DENTES.limPinhao}`), n(`Roda da intermediária (atrás): ${DENTES.interGrande}`, 'intermediaria', -21, 12, -47, `${DENTES.interGrande}`), n(`Pinhão da intermediária (na frente): ${DENTES.interPinhao}`, 'intermediaria', 4, -13, -38.5, `${DENTES.interPinhao}`), n(`Engrenagem da embreagem: ${DENTES.embreagem}`, 'engrenagem_embreagem', -44, 41, -40, `${DENTES.embreagem} dentes`), n('Virabrequim', 'virabrequim', 0, 0, -9.2)],
    aberta: [n('Motor de partida', 'motor_corpo', 0, 23, -100, 'Motor de partida'), n('Limitador de torque', 'lim_roda', 0, 22, -42, 'Limitador'), n('Intermediária', 'intermediaria', 0, 24, -50), n('Engrenagem da embreagem', 'engrenagem_embreagem', 20, -55, -42, 'Engrenagem'), n('Agulhas', 'agulhas', 14.5, -3, -36), n('Travas e gaiola', 'gaiola', 0, 29, -37, 'Travas'), n('Corpo da embreagem', 'corpo_embreagem', 0, -50, -27, 'Corpo'), n('Parafusos (4) e arruelas', 'parafuso_embreagem', 34, -15, -20), n('Rotor do magneto', 'rotor', 0, 60, 0, 'Rotor'), n('Virabrequim', 'virabrequim', 0, -19, -62), n('Anel de atrito', 'lim_mola', 0, -12.5, -41)],
    corte: [n('Virabrequim', 'virabrequim', -4, 7, -31.7, 'Virabrequim'), n('Agulhas (a engrenagem gira solta)', 'agulhas', -10.1, -10.1, -31.7), n('Miolo da engrenagem (pista de dentro)', 'engrenagem_embreagem', 14, 11.5, -31.7, 'Miolo'), n('Trava (são 14)', 'trava', 0, 0, -31.7, 'Trava'), n('Corpo preso ao rotor (pista de fora)', 'corpo_embreagem', -25.5, 25.5, -31.7, 'Corpo (fora)'), n('Dentes da engrenagem', 'engrenagem_embreagem', 43, 43, -40, 'Dentes')],
    limitador: [n('Pinhão do motor de partida', 'pinhao_motor', 0, 5, -30, 'Pinhão'), n('Roda de fora (lado do motor de partida)', 'lim_roda', -18, 8, -40, 'Roda'), n('Centro com pinhão (lado do motor da moto)', 'lim_tampa', -10.6, 5.7, -38.6, 'Centro'), n('Risco na roda', 'marca_roda', 19, 0, -39.2, 'Risco'), n('Risco no centro', 'marca_cubo', 11, 0, -37.6, 'Risco')],
  };
  const spans = new Map<Nome, HTMLElement>(); for (const l of Object.values(NOMES)) for (const x of l) { const d = h('span', {}, x.t); d.style.display = 'none'; rotulos.append(d); spans.set(x, d); }
  const tracar = chamadas(palco), pa = new THREE.Vector3(), tracos = palco.querySelector('svg.chamadas')!;
  /** Em tela larga, os nomes ficam em duas colunas, uma de cada lado, na altura da peça: as linhas não se cruzam nem cobrem o desenho. */
  function colunas(lista: Chamada[], w: number, hh: number) {
    const fundo = hh - giros.offsetHeight - 40, meio = [...lista].sort((a, b) => a.x - b.x), esq = meio.slice(0, Math.ceil(meio.length / 2)); let marcas = '';
    for (const [lado, itens] of [[0, esq], [1, meio.slice(esq.length)]] as const) {
      const porY = [...itens].sort((a, b) => a.y - b.y); let antesY = -20;
      const ys = porY.map((c) => (antesY = Math.max(c.y - 10, antesY + 26, 8))); let teto = fundo;
      for (let i = ys.length - 1; i >= 0; i--) { ys[i] = Math.min(ys[i], teto); teto = ys[i] - 26; }
      porY.forEach((c, i) => {
        const lw = c.el.offsetWidth, x0 = lado ? w - lw - 8 : 8, x1 = lado ? x0 : x0 + lw, y = ys[i] + 9;
        c.el.style.transform = `translate(${x0}px, ${ys[i].toFixed(1)}px)`;
        marcas += `<line x1="${x1}" y1="${y.toFixed(1)}" x2="${c.x.toFixed(1)}" y2="${c.y.toFixed(1)}"/><circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3"/>`;
      });
    }
    tracos.innerHTML = marcas;
  }
  function nomear(w: number, hh: number) {
    // Um ajuste curto da câmera (o cartão que cresce no tranco) não apaga os nomes: eles acompanham a peça.
    const lista: Chamada[] = [], parado = Math.abs(estado.ex - estado.exAlvo) < 0.02 && (!camAlvo || camera.position.distanceTo(camAlvo.pos) < 0.05);
    for (const [x, d] of spans) {
      d.style.display = 'none';
      if (!estado.nomes || !parado || !NOMES[estado.vista].includes(x) || (w < 600 && !x.curto)) continue;
      d.textContent = w < 600 ? x.curto! : x.t;
      const q = PARTES[x.peca], e = EIXOS[q.eixo];
      // O nome de uma peça que gira em torno de outra coisa (risco, furo, trava) acompanha o ponto certo dela.
      let [ax, ay] = x.em;
      if (x.peca === 'trava') {                          // a trava que está mais no alto
        const todas = Array.from({ length: q.n! }, (_, i) => (pose('trava', i, g).a * Math.PI) / 180), a = todas.reduce((m, t) => (Math.sin(t) > Math.sin(m) ? t : m));
        ax = 26 * Math.cos(a); ay = 26 * Math.sin(a);
      } else if (x.peca.startsWith('marca') || x.peca === 'lim_tampa' || x.peca === 'parafuso_embreagem') {
        const p = pose(x.peca, 0, g), a = (p.a * Math.PI) / 180;
        if (x.peca === 'parafuso_embreagem') { ax = p.fora[0] * Math.cos(a); ay = p.fora[0] * Math.sin(a); }
        else { ax = Math.cos(a) * x.em[0] - Math.sin(a) * x.em[1]; ay = Math.sin(a) * x.em[0] + Math.cos(a) * x.em[1]; }
      }
      pa.copy(V([e[0] + ax, e[1] + ay, x.em[2] + q.ex * estado.ex])).project(camera);
      const px = ((pa.x + 1) / 2) * w, py = ((1 - pa.y) / 2) * hh; if (pa.z > 1 || px < 0 || px > w || py < 0 || py > hh) continue;
      d.style.display = ''; lista.push({ el: d, x: px, y: py });
    }
    if (w >= 600) colunas(lista, w, hh); else tracar(lista, w);
  }

  // ---------- Cartões ----------
  const cartaoA = h('div', { class: 'motor' }), cartaoB = h('div', { class: 'cambio' }), cartaoC = h('div'), legenda = h('div');
  cartaoC.style.gridColumn = '1 / -1'; legenda.style.gridColumn = '1 / -1'; legenda.style.cssText += ';font-size:0.72rem;padding:3px 6px'; giros.append(cartaoC, cartaoA, cartaoB, legenda); giros.style.gap = '5px';
  cartaoA.style.padding = cartaoB.style.padding = cartaoC.style.padding = '3px 8px';
  cartaoA.style.borderLeft = cartaoB.style.borderLeft = `5px solid ${'var(--linha)'}`;
  const bola = (c: string) => `<span style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${c};margin:0 4px 0 8px;vertical-align:-1px"></span>`;
  legenda.innerHTML = `${bola('#e8730c')}leva a força de giro do motor de partida${bola('#2f74d0')}girado pelo motor da moto${bola('#b9c0ca')}gira solto, sem força${bola('#767b84')}parado`;
  const volta1 = (x: number) => num(Math.round(x / 10) * 10, 0);
  const red = num(REDUCAO, 0);
  let antes = '', refazer = false;
  function mostrar() {
    const mo = momento(estado.m), motorRpm = mo.engrenagem * REDUCAO, k = `${volta1(motorRpm)}|${volta1(mo.virabrequim)}|${estado.m <= 0.02}|${estado.vista}|${mo.presa}|${estado.tranco > 0}|${estado.exAlvo > 0}`;
    if (k === antes) return; antes = k;
    const tr = estado.tranco > 0, v = estado.vista;
    const emb = tr ? 'presa: o rotor arrasta a engrenagem' : mo.presa ? 'presa: a engrenagem arrasta o rotor' : mo.virabrequim > 0 ? 'solta: o rotor passa à frente' : 'parada';
    const giraMoto = tr ? `para trás, ${TRANCO} voltas/min` : mo.virabrequim > 0 ? `${volta1(mo.virabrequim)} voltas/min` : 'parado';
    // Na vista explodida as peças têm cores próprias, sem estado: cartões e legenda saem.
    const aberta = estado.exAlvo > 0; if (legenda.hidden !== aberta) { cartaoA.hidden = cartaoB.hidden = legenda.hidden = aberta; refazer = true; }
    cartaoA.innerHTML = `<b>Motor de partida</b><strong style="display:block;font-size:1rem">${motorRpm > 0 ? `${volta1(motorRpm)} voltas/min` : 'parado'}</strong>`;
    cartaoB.innerHTML = `<b>Virabrequim</b><strong style="display:block;font-size:1rem">${giraMoto}</strong>`;
    cartaoA.style.borderLeftColor = mo.presa ? '#e8730c' : motorRpm > 0 ? '#b9c0ca' : '#767b84'; cartaoB.style.borderLeftColor = tr ? '#2f74d0' : mo.presa ? '#e8730c' : mo.virabrequim > 0 ? '#2f74d0' : '#767b84';
    const barra = (rot: string, a: number, c: string, t: string) => `<div style="display:grid;grid-template-columns:6.2em 1fr;gap:4px;align-items:center"><span>${rot}</span><span><i style="display:inline-block;height:9px;width:${Math.max(2.5, a * 60)}%;background:${c};vertical-align:middle"></i> ${t}</span></div>`;
    const texto = v === 'reducao' ? `<b>Menos giro, mais força de giro (${red} para 1, dentes supostos)</b>`
      + barra('Giro: partida', 1, '#8a909a', `${red} voltas`) + barra('virabrequim', 1 / REDUCAO, '#e8730c', '1 volta')
      + barra('Força de giro: partida', 1 / REDUCAO, '#8a909a', '1') + barra('virabrequim', 1, '#e8730c', `${red} (sem perdas)`)
      : v === 'corte' ? `<b>${tr ? 'TRANCO: o rotor volta para trás e arrasta a engrenagem' : mo.presa ? 'PRESA: travas em pé, apertando as duas pistas (pontos vermelhos)' : mo.virabrequim > 0 ? 'SOLTA: a pista de fora passa à frente; travas deitadas, com folga' : 'Parada'}</b>`
        : v === 'limitador' ? `<b>${tr ? 'TRANCO: o motor da moto volta para trás e leva o centro junto (azul); a roda de fora segue com o motor de partida (laranja). Riscos separados: escorregou' : 'Normal: roda de fora e centro giram juntos, presos pelo atrito'}</b>` : '';
    cartaoC.hidden = !texto; if (cartaoC.innerHTML !== texto) { cartaoC.innerHTML = texto; refazer = true; }
    leit.innerHTML = ([['Momento', mo.nome], ['Motor de partida', motorRpm > 0 ? `${volta1(motorRpm)} voltas/min (suposto)` : 'parado'], ['Virabrequim', `${giraMoto}${tr || mo.virabrequim === RPM_PARTIDA || mo.virabrequim === RPM_PEGOU ? ' (suposto)' : ''}`], ['Redução pelos dentes (supostos)', `${red} para 1`], ['Embreagem de partida', emb], ['Animação', `${LENTA} vezes mais devagar`]] as const).map(([a, c]) => `<div><dt>${a}</dt><dd>${c}</dd></div>`).join('');
    frase.textContent = estado.m <= 0.02 ? 'Tudo parado.' : tr ? 'Tranco: o motor da moto volta para trás, a embreagem prende, e o rotor empurra as engrenagens contra o motor de partida. O limitador escorrega.' : mo.presa ? 'O motor de partida gira as engrenagens, e a embreagem de partida prende a engrenagem ao rotor. O virabrequim gira devagar, com muita força de giro.' : mo.engrenagem > 0 ? 'O motor da moto pegou e gira mais depressa que a engrenagem. A embreagem solta, e o motor de partida não é arrastado.' : 'O motor de partida parou. O motor da moto continua girando sozinho.';
    sujo = true;
  }

  // ---------- Laço ----------
  let t0 = performance.now(), relogio = 0, largAntes = 0;
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), T = new THREE.Matrix4(), eixoZ = new THREE.Vector3(0, 0, 1);
  function quadro(agora: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.1)); t0 = agora;
    const w = palco.clientWidth, hh = palco.clientHeight, pr = renderer.getPixelRatio();
    if (renderer.domElement.width !== Math.round(w * pr) || renderer.domElement.height !== Math.round(hh * pr)) { renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix(); if (w !== largAntes) { largAntes = w; vai(estado.vista, true); } }
    if (refazer) { refazer = false; vai(estado.vista); }
    estado.ex += (estado.exAlvo - estado.ex) * Math.min(1, dt * 5); if (Math.abs(estado.ex - estado.exAlvo) < 0.003) estado.ex = estado.exAlvo;
    if (estado.repete) { relogio = (relogio + dt) % 6; if (relogio > 2.5 && relogio - dt <= 2.5) estado.tranco = 1.6; }
    const mo = momento(estado.m), junto = estado.ex < 0.02;
    let wg = mo.engrenagem, wr = mo.virabrequim;
    if (estado.tranco > 0) {
      estado.tranco -= dt; wg = wr = -TRANCO;                                    // a embreagem prende também nesse sentido
      sujo = true; g.escorrega += ((RPM_PARTIDA - wg) * 6 / LENTA) * dt * (DENTES.embreagem / DENTES.interPinhao) * (DENTES.interGrande / DENTES.limPinhao);
      if (estado.tranco <= 0) { antes = ''; sujo = true; }
    }
    if (estado.girar && junto) { g.eng += ((wg * 6) / LENTA) * dt; g.rotor += ((wr * 6) / LENTA) * dt; }
    const alvoInc = mo.presa || estado.m <= 0.02 ? PRESA : SOLTA; g.inclina += (alvoInc - g.inclina) * Math.min(1, dt * 6);
    for (const { nome, i, m } of vivas) {
      const q = pose(nome, i, g, estado.ex);
      M.makeTranslation(q.o[0] / 1000, q.o[1] / 1000, q.o[2] / 1000).multiply(R.makeRotationAxis(eixoZ, (q.a * Math.PI) / 180)).multiply(T.makeTranslation((q.fora[0] + q.pivo[0]) / 1000, (q.fora[1] + q.pivo[1]) / 1000, 0))
        .multiply(R.makeRotationAxis(eixoZ, (q.tau * Math.PI) / 180)).multiply(T.makeTranslation(-q.pivo[0] / 1000, -q.pivo[1] / 1000, 0));
      m.matrix.copy(M); m.matrixWorldNeedsUpdate = true;
    }
    mostrar(); if (sujo && vivas.length) { sujo = false; aplicar(); }
    // Setas de giro: sentido e cor; somem no que está parado.
    const a = angulos(g), v = estado.vista, limpo = junto && estado.exAlvo === 0;
    const poeArco = (k: Eixo, c: [number, number], z: number, ang: number, rpm: number, corSeta: number, vis: boolean) => {
      const x = giro[k]; x.g.visible = vis && limpo && Math.abs(rpm) > 1 && estado.girar; if (!x.g.visible) return;
      x.g.position.copy(V([c[0], c[1], z])); x.mat.color.set(corSeta);
      // O sentido horário espelha o arco (a ponta da seta vai à frente).
      x.g.scale.set(1, rpm > 0 ? 1 : -1, 1); x.g.rotation.z = (ang * Math.PI) / 180;
    };
    const cTrem = mo.presa ? LARANJA : 0x8a909a, cMotor = mo.presa ? LARANJA : AZUL;
    poeArco('motor', EIXOS.motor, -24, a.pinhao, estado.tranco > 0 ? -RPM_PARTIDA : -wg, cTrem, v === 'geral' || v === 'reducao' || v === 'limitador');
    poeArco('lim', EIXOS.lim, v === 'limitador' ? -35 : -33, a.cubo, wg, estado.tranco > 0 ? AZUL : cTrem, v === 'reducao' || v === 'limitador');
    if (v === 'limitador') giro.lim.g.scale.set(0.5, 0.5 * Math.sign(wg || 1), 0.5);
    poeArco('roda', EIXOS.lim, -36, a.roda, estado.tranco > 0 ? RPM_PARTIDA : wg, cTrem, v === 'limitador');
    if (v === 'limitador') { giro.roda.g.rotation.z = (170 * Math.PI) / 180; giro.motor.g.scale.multiplyScalar(0.85); }   // a seta da roda deixa o pinhão livre
    else giro.motor.g.scale.z = 1;
    poeArco('inter', EIXOS.inter, -34, a.inter, -wg, cTrem, v === 'reducao');
    poeArco('eng', EIXOS.crank, v === 'corte' ? -30 : -34, a.eng, wg, cTrem, v === 'reducao');
    poeArco('rotor', EIXOS.crank, v === 'corte' ? -28 : 20, a.rotor, wr, cMotor, v === 'geral' || v === 'corte');
    // A seta do rotor fica parada sobre o próprio rotor, fora do quarto aberto, para não parecer que é da engrenagem de trás.
    giro.rotor.g.rotation.z = ((wr < 0 ? 345 : 105) * Math.PI) / 180;
    giro.rotor.g.scale.z = 1;
    if (v === 'corte') { giro.rotor.g.scale.x *= 0.8; giro.rotor.g.scale.y *= 0.8; poeArco('eng', EIXOS.crank, -29, a.eng, wg, cTrem, true); giro.eng.g.scale.x *= 0.33; giro.eng.g.scale.y *= 0.33; }
    else { giro.eng.g.scale.z = 1; }
    caminho.visible = v === 'geral' && limpo && mo.presa && estado.caminho && estado.tranco <= 0;
    const pontos = v === 'corte' && limpo && mo.presa && g.inclina < PRESA + 6;
    apertos.forEach((p, i) => {
      p.visible = pontos; if (!pontos) return;
      const k = Math.floor(i / 2), ang = ((a.rotor + (360 / 14) * k) * Math.PI) / 180, fora = i % 2 === 1, c = Math.cos((PRESA * Math.PI) / 180), s = Math.sin((PRESA * Math.PI) / 180);
      const sx = 26 + (fora ? 3.1 * c : -3.1 * c), sy = fora ? 3.1 * s : -3.1 * s, r = fora ? 31 : 21, d = Math.atan2(sy, sx);
      p.position.copy(V([r * Math.cos(ang + d), r * Math.sin(ang + d), -30.6]));
    });
    if (camAlvo) { ctl.target.lerp(camAlvo.alvo, Math.min(1, dt * 5)); camera.position.lerp(camAlvo.pos, Math.min(1, dt * 5)); if (camera.position.distanceTo(camAlvo.pos) < 1e-3) camAlvo = null; }
    subir(); ctl.update(); camera.updateMatrixWorld(); nomear(w, hh); renderer.render(cena, camera);
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio ----------
  interface Cena1 { vista: Vista; m: number; ex?: number; repete?: boolean }
  const cena1 = (c: Cena1) => {
    estado.exAlvo = c.ex ?? 0; poeEx(estado.exAlvo); estado.corte = c.vista === 'corte'; poeCorte(estado.corte); estado.m = c.m; poeM(c.m); estado.girar = true; poeGirar(true);
    estado.repete = !!c.repete; if (c.vista === 'aberta') { g.eng = 0; g.rotor = -8; }   // nesta posição os quatro parafusos não se escondem um atrás do outro
    relogio = 0; estado.tranco = 0; g.escorrega = 0; g.inclina = c.m > 1 ? SOLTA : PRESA; antes = ''; vai(c.vista); sujo = true;
  };
  const lar = (x: string) => `<b style="color:#c2480a">${x}</b>`, azul = (x: string) => `<b style="color:#2f6fd0">${x}</b>`;
  const volta = passeio([
    { titulo: 'O caminho da força', texto: `Você aperta o botão e o motor de partida gira. O pinhão dele gira a roda do limitador de torque. O pinhão do limitador gira a engrenagem intermediária, e o pinhão dela gira a engrenagem grande da embreagem de partida. As travas da embreagem prendem a engrenagem ao rotor do magneto, que está preso ao virabrequim. Siga as setas ${lar('laranja')}. Um quarto do rotor foi tirado do desenho para se ver atrás dele.`, fazer: () => cena1({ vista: 'geral', m: 1 }) },
    { titulo: 'O que há dentro', texto: 'As peças separadas ao longo dos eixos, cada uma com o seu nome. Os quatro parafusos, com as suas arruelas, prendem o corpo da embreagem no rotor. As travas ficam dentro da gaiola, e as agulhas, entre a engrenagem grande e o virabrequim. O motor de partida vem fechado: o manual manda trocar inteiro.', fazer: () => cena1({ vista: 'aberta', m: 1, ex: 1 }) },
    { titulo: 'Menos giro, mais força de giro', texto: `Cada vez que um pinhão pequeno gira uma roda grande, o giro cai e a força de giro cresce. Isso acontece três vezes. No fim, o motor de partida dá ${red} voltas para o virabrequim dar uma, e chega lá com até ${red} vezes mais força de giro. Os números de dentes são supostos.`, fazer: () => cena1({ vista: 'reducao', m: 1 }) },
    { titulo: 'A embreagem prende', texto: `A embreagem de partida cortada, vista do lado esquerdo da moto. No meio, o virabrequim. Em volta, o miolo da engrenagem grande, que fica sobre as agulhas e só gira solto quando a embreagem solta. Por fora, o corpo parafusado no rotor. Entre os dois há 14 travas inclinadas. Quando a engrenagem gira no sentido anti-horário e tenta passar à frente do corpo, as travas ficam mais em pé, apertam as duas pistas, e a engrenagem ${lar('leva o rotor junto')}.`, fazer: () => cena1({ vista: 'corte', m: 1 }) },
    { titulo: 'Solta quando o motor da moto pega', texto: `O motor da moto pegou: agora o ${azul('corpo gira mais depressa')} que a engrenagem, no mesmo sentido anti-horário. Visto da engrenagem, o corpo vai embora à frente e arrasta as travas, que se deitam. Sobra folga, nada aperta, e o motor de partida não é arrastado.`, fazer: () => cena1({ vista: 'corte', m: 2 }) },
    { titulo: 'O limitador de torque', texto: `Se o motor da moto der um tranco para trás na partida, a embreagem prende também, e o rotor empurra as engrenagens contra o motor de partida. A primeira engrenagem é feita de duas partes apertadas por atrito, a roda de fora e o centro com o pinhão: ela escorrega e poupa os dentes. Veja os riscos cor-de-rosa se separarem, a cada poucos segundos. As fontes dão só o nome e a forma de fora: o anel de atrito é suposto.`, fazer: () => cena1({ vista: 'limitador', m: 1, repete: true }) },
  ], () => { estado.repete = false; estado.tranco = 0; cena1({ vista: 'geral', m: 1 }); });
  visual.append(volta.el);
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  vai('geral', true);
  requestAnimationFrame(quadro);
  volta.comecar();
}
