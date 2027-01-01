// F5 · Câmbio por dentro, em 3D (P48): os dois eixos, os seis pares sempre engrenados, as garras que prendem uma engrenagem de cada vez,
// o tambor e os garfos que as movem, e o pedal. Troca de marcha devagar, caminho da força em laranja e passeio em 6 passos.
// Peças em ref/blender/cambio_ug2.py; movimento, relações e cotas em pecas/cambio-viva.ts. Só verificação: nada foi medido na moto.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from './leitor-glb';
import { Caixa, CAMINHO, CANAL, COR, COTAS, curso, CURSO, DENTES, DURACAO, EIXO_E, EIXO_S, EIXO_T, ESCALA, ETAPAS, FINAL, INDICE_MOLA, kmh, linhaForca, naVista, noEixos, PARTES, PEDAL, PINO_T, pose, posMola, PRENDE, PRIMARIA, relacao, ROLETE, SEQUENCIA, TAMBOR, total, VAO, ALVO, VARAO, type Desliza, type ArquivoCambio, type Estado, type Marcha, type P3, type Par } from '../pecas/cambio-viva';
import { h, num } from './comum';
import { cortar, materialDeCorte, passeio } from './mecanismo';

const PERGUNTAS = [
  'Seis pares de engrenagens estão no câmbio. Quantos giram encostados, dente com dente, quando você anda em 3ª?',
  'No neutro o motor gira e a moto não anda. O que está solto?',
  'O pedal empurra uma engrenagem para o lado. O que ele move primeiro, para isso acontecer?',
];
const LENTA = 250, LARANJA = 0xf07800, PARES: Par[] = [1, 2, 3, 4, 5, 6], RPM0 = 4000;
const nomeMarcha = (m: Marcha) => (m ? `${m}ª` : 'neutro');
type Ver = 'tudo' | 'eixos' | 'corte' | 'engate' | 'seletor';

export function montarF5Cambio(el: HTMLElement) {
  el.append(h('h2', {}, 'Câmbio por dentro'));
  const topo = h('p'), convite = document.createElement('button'); convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Fazer o passeio em 6 passos';
  topo.append(convite); const volta0 = h('span', { class: 'nota' }); volta0.innerHTML = ' ou veja <a href="#F5-TREM">o trem de força inteiro, do pistão ao pneu</a>.'; topo.append(volta0); el.append(topo);
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Tente responder antes de mexer</strong>:<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">As peças foram modeladas a partir das fotos do manual de serviço e das pranchas da Bajaj. O número de dentes é o do manual. <strong>Nada foi medido na moto</strong>: tamanhos, folgas e o desenho dos sulcos do tambor são supostos. Arraste para girar, role para aproximar.</p>';
  el.append(av);
  const grade = h('div', { class: 'grade f5' }), visual = h('div', { class: 'visual' }), lado = h('div', { class: 'lado' }), palco = h('div', { class: 'palco3d' });
  const rotulos = h('div', { class: 'rotulos3d guia' }), giros = h('div', { class: 'giros' }), comando = h('div', { class: 'comando3d' });
  palco.append(rotulos, giros); visual.append(palco, comando); grade.append(visual, lado); el.append(grade);

  // ---------- Cena (metros; X para a esquerda da moto, Y para cima, Z para a frente) ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.localClippingEnabled = true;
  palco.prepend(renderer.domElement);
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 0.02, 10), ctl = new OrbitControls(camera, renderer.domElement); ctl.enableDamping = true;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x59626f, 2.0));
  const sol = new THREE.DirectionalLight(0xffffff, 2.4), luz2 = new THREE.DirectionalLight(0xffffff, 1.1); cena.add(sol, luz2);
  const V = (q: P3) => new THREE.Vector3(q[0] / 1000, q[1] / 1000, q[2] / 1000);

  /** Em tela em pé, a explodida põe o tambor, os garfos e o pedal embaixo das engrenagens, e não ao lado. */
  const emPe = () => palco.clientWidth < 0.8 * palco.clientHeight, DESCE = naVista(245, -240, 0);
  const posto = (nome: string, e: Estado, ex: number) => { const q = pose(nome, e, ex), a = PARTES[nome].arquivo; if (ex > 0 && emPe() && (a === 'seletor' || a === 'troca')) q.o = [q.o[0] + DESCE[0] * ex, q.o[1] + DESCE[1] * ex, q.o[2] + DESCE[2] * ex]; return q; };
  interface Viva { nome: string; m: THREE.Mesh; mat: THREE.MeshStandardMaterial; base: THREE.Color }
  const vivas = new Map<string, Viva>(), RISCO = new Set(['s4', 's6', 'bucha_e6']);
  const guardar = (nome: string, geo: THREE.BufferGeometry) => {
    const p = PARTES[nome], mat = materialDeCorte(p.cor, { metalness: 0.25, roughness: 0.48 }, RISCO.has(nome) ? -1 : 1), m = new THREE.Mesh(geo, mat); m.frustumCulled = false; cena.add(m);
    vivas.set(nome, { nome, m, mat, base: new THREE.Color(p.cor) }); if (nome === 'tambor' || nome.startsWith('garfo') || nome.startsWith('varao')) copiar(nome, geo); if (['estrela', 'braco_trinco', 'rolete', 'pino_trinco', 'garra'].includes(nome)) copiar3(nome, geo);
  };
  for (const a of ['entrada', 'saida', 'seletor', 'troca'] as ArquivoCambio[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/cambio-${a}.glb`, (g) => {
    g.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES[o.name]) guardar(o.name, o.geometry as THREE.BufferGeometry); }); aplicar();
  });
  const geoMola = new THREE.BufferGeometry(), molaAt = new THREE.BufferAttribute(posMola(0).map((x) => x / 1000), 3); geoMola.setAttribute('position', molaAt); geoMola.setIndex(INDICE_MOLA); geoMola.computeVertexNormals(); guardar('mola_garra', geoMola);

  // ---------- Detalhe em corte: o pino do garfo dentro do sulco. Cópias das peças numa cena própria, cortadas pelo plano dos dois eixos ----------
  const detalhe = h('div', { class: 'detalhe' }); detalhe.style.cssText = 'position:absolute;right:8px;top:8px;border:2px solid #6a48b8;border-radius:6px;pointer-events:none;box-sizing:border-box;z-index:2'; detalhe.hidden = true;
  const legDet = h('span', {}, 'De perto, em corte: o pino do garfo no sulco'); legDet.style.cssText = 'position:absolute;left:0;right:0;top:100%;font-size:12px;line-height:1.25;padding-top:3px;color:var(--tinta, inherit)'; detalhe.append(legDet); palco.append(detalhe);
  // Segundo detalhe: a estrela e o trinco de lado, sem o tambor na frente.
  const detalhe3 = h('div', { class: 'detalhe' }); detalhe3.style.cssText = detalhe.style.cssText.replace(/right: ?8px/, 'left:8px').replace(/border:[^;]*;/, `border:2px solid ${COR.trinco};`); detalhe3.hidden = true;
  const leg3 = h('span', {}, 'De perto, sem o tambor: a estrela e o rolete do trinco'); leg3.style.cssText = legDet.style.cssText; detalhe3.append(leg3); palco.append(detalhe3);
  const cena3 = new THREE.Scene(), cam3 = new THREE.OrthographicCamera(-0.02, 0.02, 0.015, -0.015, 0.001, 1), copias3 = new Map<string, THREE.Mesh>();
  cena3.add(new THREE.HemisphereLight(0xffffff, 0x8a93a0, 2.4)); const luz4 = new THREE.DirectionalLight(0xffffff, 1.8); luz4.position.set(1, 0.8, -0.6); cena3.add(luz4);
  { const c = V([-26, TAMBOR[0] - 11, TAMBOR[1] - 1]); cam3.up.set(0, 1, 0); cam3.position.copy(c).add(new THREE.Vector3(0.2, 0, 0)); cam3.lookAt(c); }
  const cena2 = new THREE.Scene(), cam2 = new THREE.OrthographicCamera(-0.02, 0.02, 0.015, -0.015, 0.001, 1), corte2 = new THREE.Plane(), copias = new Map<string, THREE.Mesh>(), fundo2 = new THREE.Color(0xf4f1e8);
  cena2.add(new THREE.HemisphereLight(0xffffff, 0x8a93a0, 2.6)); const luz3 = new THREE.DirectionalLight(0xffffff, 1.6); cena2.add(luz3);
  const copiar = (nome: string, geo: THREE.BufferGeometry) => { const mat = materialDeCorte(PARTES[nome].cor, { metalness: 0.1, roughness: 0.6 }, nome === 'tambor' ? -1 : 1), m = new THREE.Mesh(geo, mat); m.frustumCulled = false; cortar(mat, [corte2]); cena2.add(m); copias.set(nome, m); };
  const copiar3 = (nome: string, geo: THREE.BufferGeometry) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: PARTES[nome].cor, metalness: 0.1, roughness: 0.6 })); m.frustumCulled = false; cena3.add(m); copias3.set(nome, m); };
  function mirar(d: Desliza) {
    const v = VARAO[d], e = new THREE.Vector3(0, v[0] - TAMBOR[0], v[1] - TAMBOR[1]).normalize(), m = new THREE.Vector3(0, -e.z, e.y); if (m.z < 0) m.negate();
    const alto = e.clone(); if (alto.y * m.z - alto.z * m.y < 0) alto.negate();
    const c = V([CANAL[d], TAMBOR[0], TAMBOR[1]]).addScaledVector(e, 0.0245); corte2.setFromNormalAndCoplanarPoint(m.clone().negate(), c);
    cam2.up.copy(alto); cam2.position.copy(c).addScaledVector(m, 0.2); cam2.lookAt(c); luz3.position.copy(m).add(alto);
  }
  // ---------- Setas: o caminho da força, e o sentido de cada movimento no pedal, no tambor e no garfo ----------
  const cone = (cor: number, tam: number) => { const c = new THREE.Mesh(new THREE.ConeGeometry(tam / 1000, (2.3 * tam) / 1000, 20), new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true })), b = new THREE.Mesh(new THREE.ConeGeometry((1.35 * tam) / 1000, (3.1 * tam) / 1000, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })); b.renderOrder = 13; c.renderOrder = 14; c.add(b); c.visible = false; cena.add(c); return c; };
  /** Caminho de retas com os cantos arredondados: a seta nunca anda contra o fluxo. */
  const trilho = (q: P3[], raio = 11) => { const c = new THREE.CurvePath<THREE.Vector3>(), v = q.map(V); let a = v[0]; for (let i = 1; i < v.length - 1; i++) { const m = v[i], p0 = m.clone().add(v[i - 1].clone().sub(m).setLength(raio / 1000)), p1 = m.clone().add(v[i + 1].clone().sub(m).setLength(raio / 1000)); c.add(new THREE.LineCurve3(a, p0)); c.add(new THREE.QuadraticBezierCurve3(p0, m, p1)); a = p1; } c.add(new THREE.LineCurve3(a, v[v.length - 1])); return c; };
  const SETAS = 17, setas = Array.from({ length: SETAS }, () => cone(LARANJA, 5.4)), curvas = new Map(PARES.map((k) => [k, trilho(linhaForca(k))]));
  /** No neutro a força só chega ao eixo de entrada. */
  const curvaNeutro = trilho([[-108, ...EIXO_E], [104, ...EIXO_E]]);
  const arco = (cor: number, raio: number, tubo: number, giro = 4.2) => { const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true }), t = new THREE.Mesh(new THREE.TorusGeometry(raio / 1000, tubo / 1000, 10, 60, giro), mat), c = new THREE.Mesh(new THREE.ConeGeometry((tubo * 3.4) / 1000, (tubo * 7) / 1000, 18), mat); c.position.set((raio * Math.cos(giro)) / 1000, (raio * Math.sin(giro)) / 1000, 0); c.rotation.z = giro; t.renderOrder = c.renderOrder = 12; g.add(t, c); g.rotation.set(0, Math.PI / 2, 0); const e = new THREE.Group(); e.add(g); e.visible = false; cena.add(e); return e; };
  // O arco nasce no plano (Y, Z) girando de Z para Y; o sinal da escala em Z escolhe o sentido.
  const aEntrada = arco(0x174a9c, 23.5, 1), aSolta = arco(0x30343a, 30, 1), aTambor = arco(0x7a4a00, 27, 1.9, 2.2);
  aEntrada.position.copy(V([49, ...EIXO_E])); aSolta.position.copy(V([49, ...EIXO_S])); aTambor.position.copy(V([30, ...TAMBOR]));
  const sGarfo = cone(0x6a48b8, 6), sPedal = cone(0x0f7f92, 9);

  // ---------- Estado e controles ----------
  const caixa = new Caixa(1);
  const estado = { rpm: RPM0, girar: true, ex: 0, exAlvo: 0, ver: 'tudo' as Ver, nomes: true, modo: 'geral', ciclo: null as Marcha[] | null, i: 0, espera: 4, cartao: 'marcha' as 'marcha' | 'corte' | 'engate' | 'pedal' | 'forca' | 'nada' };
  const form = h('form', { class: 'controles' }); form.addEventListener('submit', (e) => e.preventDefault());
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void, onde: HTMLElement) => {
    const lab = h('label'), out = h('output'), i = document.createElement('input'); lab.append(h('span', {}, rot), out, i);
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo) }); i.value = String(v);
    const mostra = () => { out.textContent = fmt(Number(i.value)); }; i.addEventListener('input', () => { mostra(); aoMudar(Number(i.value)); }); onde.append(lab); mostra();
    return (x: number) => { i.value = String(x); mostra(); };
  };
  const fila = h('div', { role: 'group', 'aria-label': 'Marcha' }); fila.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center'; fila.append(h('span', {}, 'Marcha'));
  const botoes = new Map<Marcha, HTMLButtonElement>();
  for (const m of SEQUENCIA) { const b = document.createElement('button'); b.type = 'button'; b.textContent = m ? `${m}ª` : 'N'; b.setAttribute('aria-label', m ? `${m}ª marcha` : 'Neutro'); b.style.cssText = 'min-width:42px;min-height:40px'; b.dataset.marcha = String(m); b.addEventListener('click', () => { estado.ciclo = null; estado.girar = true; poeGirar(true); caixa.pede(m); }); botoes.set(m, b); fila.append(b); }
  comando.append(fila);
  slider('Rotação do motor', 1500, 9000, 100, RPM0, (x) => `${num(x, 0)} voltas por minuto`, (x) => { estado.rpm = x; }, comando);
  const marca = (rot: string, v: boolean, f: (x: boolean) => void, onde: HTMLElement) => { const lab = h('label', { class: 'marca' }), i = document.createElement('input'); i.type = 'checkbox'; i.checked = v; i.addEventListener('change', () => f(i.checked)); lab.append(i, h('span', {}, rot)); onde.append(lab); return (x: boolean) => { i.checked = x; }; };
  const poeGirar = marca('Girando (desmarque para parar a imagem)', true, (x) => { estado.girar = x; }, comando);
  const frase = h('p', { class: 'frase' }); comando.append(frase);
  const poeEx = slider('Vista explodida', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { estado.exAlvo = x; estado.ver = 'tudo'; selVer.value = 'tudo'; estado.modo = x > 0 ? 'aberta' : 'geral'; estado.cartao = x > 0 ? 'nada' : 'marcha'; irPara(estado.modo); aplicar(); }, form);
  marca('Nomes das peças', true, (x) => { estado.nomes = x; }, form);
  const VER: Record<Ver, [string, string, typeof estado.cartao]> = { tudo: ['Câmbio inteiro', 'geral', 'marcha'], eixos: ['Só os dois eixos', 'eixos', 'marcha'], corte: ['Corte no par da 4ª', 'corte', 'corte'], engate: ['Garras da 2ª, de perto', 'engate', 'engate'], seletor: ['Pedal, tambor e garfos', 'seletor', 'pedal'] };
  const selVer = (() => { const lab = h('label', { class: 'escolha' }), s = document.createElement('select'); s.innerHTML = Object.entries(VER).map(([v, [t]]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => { estado.ver = s.value as Ver; estado.exAlvo = 0; poeEx(0); [, estado.modo, estado.cartao] = VER[estado.ver]; irPara(estado.modo); aplicar(); }); lab.append(h('span', {}, 'O que ver'), s); form.append(lab); return s; })();
  lado.append(form);
  const leit = h('dl', { class: 'leituras f5' }); lado.append(leit);
  const cores = h('p', { class: 'nota' }); const pinta = (c: string, t: string) => `<span style="display:inline-block;width:0.8em;height:0.8em;border-radius:2px;background:${c};margin-right:0.3em"></span>${t}`;
  cores.innerHTML = `${pinta(COR.entrada, 'gira junto com o eixo de entrada')}<br>${pinta(COR.saida, 'gira junto com o eixo de saída')}<br>${pinta(COR.solta, 'engrenagem solta: só gira junto com o eixo quando a garra a prende')}<br>${pinta(COR.garra, 'garras')}<br>${pinta(COR.forca, 'por onde a força de giro passa')}<br>${pinta(COR.garfo, 'garfos')}<br>${pinta(COR.tambor, 'tambor e estrela')}<br>${pinta(COR.troca, 'pedal, haste e eixo da troca')}<br>${pinta(COR.unha, 'unha que puxa a estrela')}<br>${pinta(COR.trinco, 'braço do trinco')}<br>${pinta(COR.bucha, 'buchas (luvas lisas)')}<br>${pinta(COR.trava, 'arruelas, travas e molas')}`; lado.append(cores);
  const liga = h('p', { class: 'nota' }); liga.innerHTML = 'Fichas: <a href="#CAT/p08.8">engrenagem dupla da 3ª e 4ª</a>, <a href="#CAT/p09.1">tambor</a>, <a href="#CAT/p09.8">garfos da saída</a>, <a href="#CAT/p10.10">eixo da troca</a>.'; lado.append(liga);

  // ---------- Vistas: [para onde olha, de onde] em mm; a terceira medida é a largura que precisa caber, a quarta a altura; a última é o alto da tela ----------
  const TRAS: P3 = naVista(0, 0.34, -1), ALTO: P3 = naVista(0, 1, 0.2);
  const VISTAS: Record<string, [P3, P3, number, number, P3?]> = {
    geral: [noEixos(40, 20, 0), [0.42, TRAS[1], TRAS[2]], 330, 190, ALTO], eixos: [noEixos(40, 20, 0), [0.42, TRAS[1], TRAS[2]], 330, 190, ALTO],
    aberta: [naVista(-35, -14, 0), [0, naVista(0, 0.05, -1)[1], naVista(0, 0.05, -1)[2]], 600, 430, ALTO], abertaEmPe: [naVista(66, -150, 0), [0, naVista(0, 0.05, -1)[1], naVista(0, 0.05, -1)[2]], 330, 660, ALTO],
    corte: [noEixos(50, 20, 0), [-1, 0.12, -0.1], 145, 108], engate: [[101, 0, 0], [0.5, 0.42, -0.8], 88, 84], seletor: [[42, -72, -36], [-0.12, -0.58, 0.8], 400, 268], seletorEmPe: [[93, -44, -5], [-0.12, -0.58, 0.8], 335, 375], forca: [noEixos(40, 20, 0), [0.42, TRAS[1], TRAS[2]], 330, 160, ALTO],
  };
  let camAlvo: { alvo: THREE.Vector3; pos: THREE.Vector3; up: THREE.Vector3 } | null = null, vistaAtual = 'geral';
  const irPara = (x: string, ja = false) => {
    vistaAtual = x; const asp = palco.clientWidth / Math.max(1, palco.clientHeight), [a, d, larg, alt, up] = VISTAS[emPe() && VISTAS[`${x}EmPe`] ? `${x}EmPe` : x], tg = Math.tan((13 * Math.PI) / 180), livre = 1 - Math.min(0.62, (giros.offsetHeight + 16) / Math.max(1, palco.clientHeight));
    const dist = Math.max(larg / (2 * tg * asp), alt / (2 * tg * (estado.cartao === 'nada' ? 1 : livre))), dir = new THREE.Vector3(...d).normalize(), cima = new THREE.Vector3(...(up ?? [0, 1, 0] as P3)).normalize(), alvo = V(a);
    // Os cartões cobrem o pé da imagem: a peça sobe para o meio do que sobra.
    if (estado.cartao !== 'nada') { const lateral = new THREE.Vector3().crossVectors(cima, dir).normalize(), deV = new THREE.Vector3().crossVectors(dir, lateral); alvo.addScaledVector(deV, (-(1 - livre) * dist * tg) / 1000); }
    camAlvo = { alvo, pos: alvo.clone().addScaledVector(dir, dist / 1000), up: cima };
    if (ja) { ctl.target.copy(alvo); camera.position.copy(camAlvo.pos); camera.up.copy(cima); camAlvo = null; }
  };
  renderer.domElement.addEventListener('pointerdown', () => { camAlvo = null; }); renderer.domElement.addEventListener('wheel', () => { camAlvo = null; }, { passive: true });

  // ---------- Aparência ----------
  /** Na vista das garras, a metade da 2ª virada para quem olha sai, e as garras aparecem entrando. */
  const MEIA = [new THREE.Plane(new THREE.Vector3(0, -0.465, 0.885), 0.002)], X_CORTE = 50.5, PLANO = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -X_CORTE / 1000)];
  const NO_CORTE = new Set(['eixo_entrada', 'eixo_saida', 'e34', 's4', 'arr_s3']), NO_ENGATE = new Set(['eixo_saida', 's2', 's5', 'garras_s5e', 'garras_s5d', 'bucha_s2', 'trava_s2']), GARFOS = ['garfo_34', 'garfo_6', 'garfo_5'], DESLIZAM: string[] = ['e34', 's6', 's5'];
  /** A peça que desliza agora (ou a que prende a marcha de agora), e a marcha que ela solta ou prende. */
  function quemAnda(): { peca: Desliza; k: Par; sai: boolean } | null {
    const T = caixa.troca; if (!T) return caixa.marcha ? { peca: PRENDE[caixa.marcha], k: caixa.marcha, sai: false } : null;
    const sai = !!T.de && (T.t < (ETAPAS[1] + ETAPAS[2]) / 2 || !T.para), k = (sai ? T.de : T.para) as Par; return k ? { peca: PRENDE[k], k, sai } : null;
  }
  let foco: Desliza = 's6';
  const garfoDe = (d: Desliza) => GARFOS[DESLIZAM.indexOf(d)];
  /** Opacidade de cada peça na vista de agora (0 = some). */
  function opacidade(nome: string): number {
    const p = PARTES[nome], aberta = estado.exAlvo > 0 || estado.ex > 0.03;
    if (aberta) return p.fixa ? 0 : 1;
    switch (estado.ver) {
      case 'corte': return NO_CORTE.has(nome) ? 1 : 0;
      case 'engate': return NO_ENGATE.has(nome) ? 1 : 0;
      case 'eixos': return p.arquivo === 'entrada' || p.arquivo === 'saida' ? 1 : 0;
      case 'seletor': return nome === 'parede_direita' || nome === 'parede_esquerda' || nome === 'rolamentos' ? 0 : GARFOS.includes(nome) && nome !== garfoDe(foco) ? 0.45 : nome === 'chapa_troca' ? 0.35 : nome === 'eixo_troca' ? 0.45 : p.arquivo === 'troca' || p.arquivo === 'seletor' ? 1 : nome === foco || nome.startsWith(`garras_${foco}`) || (foco === 'e34' && (nome === 'garras_e3' || nome === 'garras_e4')) ? 1 : DESLIZAM.includes(nome) ? 0.3 : nome.startsWith('garras_') ? 0 : nome.startsWith('eixo_') || nome === 'pinhao' ? 0.35 : /^[es]\d$/.test(nome) ? 0.16 : 0;
      default: return nome.startsWith('parede') ? 0.1 : nome === 'rolamentos' ? 0.45 : p.arquivo === 'troca' ? 0 : p.arquivo === 'seletor' ? 0.22 : 1;
    }
  }
  function aplicar() {
    const aberta = estado.exAlvo > 0 || estado.ex > 0.03;
    for (const { nome, m, mat } of vivas.values()) {
      const op = opacidade(nome); m.visible = op > 0; mat.opacity = op; mat.depthWrite = op === 1; m.renderOrder = op === 1 ? 0 : 5;
      cortar(mat, estado.ver === 'corte' ? PLANO : estado.ver === 'engate' && !aberta && (nome === 's2' || nome === 'bucha_s2') ? MEIA : null);
      // No corte, o resto do eixo encolhe atrás do plano: a seção não muda, e a ponta distante não aparece pela janela da engrenagem.
      m.scale.x = estado.ver === 'corte' && nome.startsWith('eixo') ? 0.12 : 1; mat.needsUpdate = true;
    }
  }

  // ---------- Nomes ----------
  /** `em`: ponto na peça (mm); `d`: do ponto até o meio do nome, em pixels; `larga`: só em tela larga; `volta5`: o ponto segue a mais próxima das cinco garras ou janelas; `neutro`: só no neutro; `vivo`: o nome muda com a marcha; `alvo`: a peça muda com a marcha; `mais`: outras peças com o mesmo nome; `desvio`: ponto numa janela da 2ª, sempre numa que o eixo não esconde, com este giro em graus; `dm`: lugar do nome na tela estreita. */
  interface Nome { t: string; parte: string; em: P3; l: string; d: [number, number]; larga?: true; volta5?: true; neutro?: true; vivo?: () => string; alvo?: () => { parte: string; em: P3 }; mais?: [string, P3][]; desvio?: () => number; dm?: [number, number] }
  const nS = (x: number, p = 0, q = 0): P3 => naVista(x, p * ESCALA, q * ESCALA), nE = (x: number, p = 0, q = 0): P3 => { const [, y, z] = nS(x, p, q); return [x, y + EIXO_E[0], z + EIXO_E[1]]; }, gerais: Nome[] = [
    { t: 'Eixo de entrada', parte: 'eixo_entrada', em: nE(-45, 9, -5), l: 'geral', d: [-6, -52] }, { t: 'Soltas: a força de giro para aqui', parte: 's1', em: nS(6, 38, -8), mais: [['s4', nS(48, 26, -8)], ['s3', nS(67, 28, -8)], ['s2', nS(111, 33, -8)]], neutro: true, l: 'geral', d: [150, 50] }, { t: 'Vem do motor', parte: 'eixo_entrada', em: nE(-88, 0, -8), l: 'geral', d: [0, 46] }, { t: 'Eixo de saída', parte: 'eixo_saida', em: nS(151, 4, -6), l: 'geral', d: [-10, -66] }, { t: 'Pinhão: puxa a corrente', parte: 'pinhao', em: naVista(142, -24, -8), l: 'geral', d: [-20, 52] },
  ];
  const TOPO: Record<Par, number> = { 1: 48, 2: 44, 3: 40, 4: 37, 5: 34, 6: 32 };
  const NOMES: Nome[] = [
    ...gerais, ...gerais.map((n) => ({ ...n, l: 'eixos' })), ...gerais.map((n) => ({ ...n, l: 'forca' })),
    ...(['geral', 'eixos', 'forca'] as const).flatMap((l) => PARES.map((k): Nome => ({ t: `${k}ª`, parte: `s${k}`, em: nS({ 1: 6.5, 2: 111, 3: 67, 4: 48, 5: 93, 6: 25 }[k], -TOPO[k] + 3, -4), l, d: [0, 26] }))),
    { t: 'Eixo de entrada', parte: 'eixo_entrada', em: nE(60, 12, 0), l: 'aberta', d: [-30, 30] }, { t: 'Engrenagem dupla, desliza', parte: 'e34', em: nE(62, 26, 0), l: 'aberta', d: [0, -40] }, { t: 'Eixo de saída', parte: 'eixo_saida', em: nS(60, -11, 0), l: 'aberta', d: [-70, 34] }, { t: 'Desliza', parte: 's5', em: nS(93, -32, 0), l: 'aberta', d: [0, 22], larga: true }, { t: 'Desliza', parte: 's6', em: nS(25, -30, 0), l: 'aberta', d: [0, 22], larga: true },
    { t: 'Pinhão', parte: 'pinhao', em: naVista(142, 26, 0), l: 'aberta', d: [-18, -26] }, { t: 'Garfo', parte: 'garfo_34', em: [56, ...VARAO.e34], l: 'aberta', d: [-46, -30], dm: [96, 2] }, { t: 'Mais dois garfos', parte: 'garfo_6', em: [33.6, ...VARAO.s6], mais: [['garfo_5', [84.6, ...VARAO.s5]]], l: 'aberta', d: [-62, 40] }, { t: 'Trinco', parte: 'braco_trinco', em: [-26, (PINO_T[0] + ROLETE[0]) / 2, (PINO_T[1] + ROLETE[1]) / 2], l: 'aberta', d: [54, 4] }, { t: 'Estrela', parte: 'estrela', em: [-20, TAMBOR[0] + 6, TAMBOR[1]], l: 'aberta', d: [6, -46] }, { t: 'Haste', parte: 'tirante', em: [167.5, EIXO_T[0] - 34, EIXO_T[1] - 40], l: 'aberta', d: [54, 14] }, { t: 'Tambor com três sulcos', parte: 'tambor', em: [50, TAMBOR[0] + 20, TAMBOR[1]], l: 'aberta', d: [100, -34], larga: true }, { t: 'Eixo da troca', parte: 'eixo_troca', em: [70, EIXO_T[0], EIXO_T[1]], l: 'aberta', d: [30, 30] }, { t: 'Pedal', parte: 'pedal', em: [176, PEDAL[0], PEDAL[1] + 60], l: 'aberta', d: [-46, 20] },
    { t: '4ª da entrada: presa ao giro do eixo', parte: 'e34', em: [50, ...nE(0, 19, 0).slice(1) as [number, number]], l: 'corte', d: [0, -64] }, { t: 'Eixo de entrada', parte: 'eixo_entrada', em: [50, ...nE(0, 4, 4).slice(1) as [number, number]], l: 'corte', d: [-118, 6] }, { t: '4ª da saída: solta no eixo', vivo: () => `4ª da saída: ${caixa.levando === 4 ? 'presa ao' : 'solta no'} eixo`, parte: 's4', em: [50, ...nS(0, -28, 6).slice(1) as [number, number]], l: 'corte', d: [30, 62] }, { t: 'Eixo de saída, parado', vivo: () => `Eixo de saída${caixa.levando || caixa.troca ? '' : ', parado'}`, parte: 'eixo_saida', em: [50, 0, 0], l: 'corte', d: [122, 14] },
    { t: 'Engrenagem da 2ª, solta', vivo: () => `Engrenagem da 2ª, ${caixa.levando === 2 ? 'presa' : 'solta'}`, parte: 'garfo_34', em: [113, 38 * ESCALA, 14 * ESCALA], l: 'engate', d: [-60, -34] }, { t: 'Janelas', parte: 's2', em: [110.8, 12.2 * ESCALA, 23 * ESCALA], volta5: true, desvio: () => (caixa.levando === 2 ? 15 : 0), l: 'engate', d: [-120, 10] }, { t: 'Garras', parte: 'garras_s5e', em: [101, 6 * ESCALA, -21 * ESCALA], volta5: true, l: 'engate', d: [20, 104] }, { t: 'Engrenagem da 5ª, que desliza', parte: 'garfo_5', em: [92, 27 * ESCALA, -14 * ESCALA], l: 'engate', d: [70, -56] }, { t: 'Eixo de saída', parte: 'eixo_saida', em: [137, 6 * ESCALA, -10 * ESCALA], l: 'engate', d: [-20, 70] },
    { t: 'Pedal, no pé esquerdo', parte: 'borracha_pedal', em: [204, PEDAL[0] + 21, PEDAL[1] + 128], l: 'seletor', d: [-10, 50] }, { t: 'Eixo da troca', parte: 'eixo_troca', em: [138, EIXO_T[0] - 3, EIXO_T[1] + 5], l: 'seletor', d: [20, -52] }, { t: 'Unha: puxa a estrela', parte: 'garra', em: [-31, EIXO_T[0] * 0.68 + TAMBOR[0] * 0.32, EIXO_T[1] * 0.68 + TAMBOR[1] * 0.32], l: 'seletor', d: [-36, 100] }, { t: 'Estrela', parte: 'eixo_troca', em: [-22, TAMBOR[0] + 9, TAMBOR[1] + 10], l: 'seletor', d: [14, -52] }, { t: 'Tambor', parte: 'eixo_entrada', em: [100, TAMBOR[0] + 6, TAMBOR[1] + 22], l: 'seletor', d: [70, -22] },
    { t: 'Haste', parte: 'tirante', em: [167.5, EIXO_T[0] - 34, EIXO_T[1] - 24], larga: true, l: 'seletor', d: [60, 16] },
    { t: 'Trinco: braço com rolete', parte: 'rolete', em: [-27, (PINO_T[0] * 2 + ROLETE[0]) / 3, (PINO_T[1] * 2 + ROLETE[1]) / 3], l: 'seletor', d: [76, 122] },
    { t: 'Garfo que se move', parte: 'garfo_6', em: [0, 0, 0], alvo: () => ({ parte: garfoDe(foco), em: [CANAL[foco] + 9, VARAO[foco][0] + (foco === 'e34' ? 6 : -8), VARAO[foco][1] + (foco === 'e34' ? 7 : 4)] }), vivo: () => (caixa.troca ? 'Garfo que se move' : caixa.marcha ? `Garfo que segura a ${caixa.marcha}ª` : 'Garfo'), l: 'seletor', d: [70, 124] }, { t: 'Engrenagem que desliza', parte: 's6', em: [0, 0, 0], alvo: () => { const c = foco === 'e34' ? EIXO_E : EIXO_S; return { parte: garfoDe(foco), em: [{ s6: 25, s5: 93, e34: 66 }[foco], c[0] + (foco === 'e34' ? 20 : -20) * ESCALA, c[1] + (foco === 'e34' ? 14 : -18) * ESCALA] }; }, vivo: () => `${caixa.troca ? 'Engrenagem que desliza' : 'Engrenagem que deslizou'}: ${{ s6: '6ª da saída', s5: '5ª da saída', e34: '3ª e 4ª da entrada' }[foco]}`, l: 'seletor', d: [-20, 96] },
  ];
  const spans = NOMES.map((n) => { const d = h('span', {}, n.t); d.style.display = 'none'; if (/^\dª$/.test(n.t)) d.style.fontWeight = '700'; rotulos.append(d); return d; }), pa = new THREE.Vector3();
  const tracos = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); tracos.setAttribute('class', 'chamadas'); tracos.setAttribute('aria-hidden', 'true'); palco.insertBefore(tracos, rotulos);
  /** Cada nome perto da peça dele, com um traço curto. O ponto anda com a peça para o lado, mas não gira com ela. */
  function nomear(w: number, hh: number) {
    const parado = Math.abs(estado.ex - estado.exAlvo) < 0.03, k = w < 500 ? 0.62 : 1, postos: [number, number, number][] = detalhe.hidden ? [] : [detalhe, detalhe3].flatMap((q) => Array.from({ length: Math.ceil((q.offsetHeight + 36) / 20) }, (_, i): [number, number, number] => [q.offsetLeft, q.offsetTop + i * 20, q.offsetWidth])); let marcas = '';
    const fundo = giros.offsetHeight ? hh - giros.offsetHeight - 14 : hh - 6, e = caixa.estado;
    NOMES.forEach((n, i) => {
      const el1 = spans[i], onde = n.alvo?.() ?? n, viva = vivas.get(onde.parte); el1.style.display = 'none';
      if (!estado.nomes || !parado || n.l !== estado.modo || (n.larga && w < 500) || (n.neutro && (caixa.levando || caixa.marcha || caixa.troca)) || !viva) return;
      const naTela = (parte: string, em: P3): [number, number] | null => {
        const { o, a, c } = posto(parte, e, estado.ex); let [, y0, z0] = em;
        if (n.volta5) { const p5 = (2 * Math.PI) / 5, quer = Math.atan2(z0 - c[1], y0 - c[0]); let g = a + ((n.desvio?.() ?? 0) * Math.PI) / 180 + p5 * Math.round((quer - a) / p5); const raio = Math.hypot(y0 - c[0], z0 - c[1]), t = (2 * Math.PI) / 360; if (n.desvio) { const base = ((g % p5) + p5) % p5; for (const v of [0, 1, 2]) { const q = base + v * p5; if ((q > 30 * t && q < 83 * t) || (q > 151 * t && q < 205 * t)) { g = q; break; } } } y0 = c[0] + raio * Math.cos(g); z0 = c[1] + raio * Math.sin(g); }
        // Peça que gira presa a um eixo parado no desenho: só o que anda de lado (e o pedal, o trinco e a unha) leva o ponto junto.
        else if (parte === 'borracha_pedal' || parte === 'garra' || parte === 'rolete') { const y = y0 - c[0], z = z0 - c[1]; y0 = c[0] + y * Math.cos(a) - z * Math.sin(a); z0 = c[1] + y * Math.sin(a) + z * Math.cos(a); }
        pa.copy(V([em[0] + o[0], y0 + o[1], z0 + o[2]])).project(camera); const x = ((pa.x + 1) / 2) * w, y = ((1 - pa.y) / 2) * hh; return pa.z > 1 || x < 0 || x > w || y < 0 || y > fundo ? null : [x, y];
      };
      const pt = naTela(onde.parte, onde.em); if (!pt) return; const [x, y] = pt;
      if (n.vivo && el1.textContent !== n.vivo()) el1.textContent = n.vivo();
      el1.style.display = ''; const lw = el1.offsetWidth, lh = 22, nd = w < 500 && n.dm ? n.dm : n.d, passo = n.d[1] < 0 ? -24 : 24; let lx = Math.max(6, Math.min(x + nd[0] * k - lw / 2, w - lw - 6)), ly = Math.max(6, Math.min(y + nd[1] * k - lh / 2, fundo - lh));
      for (let v = 0; v < 5 && postos.some(([a, b, c]) => lx < a + c + 4 && a < lx + lw + 4 && Math.abs(ly - b) < lh + 2); v++) ly = Math.max(6, Math.min(ly + (ly < 32 && passo < 0 ? 24 : passo), fundo - lh));
      postos.push([lx, ly, lw]); el1.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px)`;
      for (const [x, y] of [pt, ...(n.mais ?? []).map(([a, b]) => naTela(a, b))].filter((q) => !!q) as [number, number][]) { const px = Math.max(lx + 4, Math.min(x, lx + lw - 4)), py = Math.max(ly + 2, Math.min(y, ly + 18)); marcas += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3"/>`; }
    });
    tracos.innerHTML = marcas;
  }

  // ---------- Cartões ----------
  const cA = h('div', { class: 'motor' }), cB = h('div', { class: 'cambio' }), cG = h('div', { class: 'cambio' }); cG.style.gridColumn = '1 / -1'; cG.style.background = 'var(--papel)'; cG.hidden = true; giros.append(cG, cA, cB);
  const x1 = (v: number) => num(v, v < 10 ? 2 : 1), escreve = (e: HTMLElement, html: string) => { if (e.dataset.h !== html) { e.dataset.h = html; e.innerHTML = html; } };
  /** Uma barra por marcha: força na roda (laranja) e giro da roda (verde), cada uma contra a maior das seis. */
  function grafico(k: Marcha) {
    const W = 340, H = 118, larg = 24, base = 88, alto = 64, x = (i: number) => 34 + i * 51, F = total(1), G = 1 / total(6);
    return `<b>Com o mesmo motor: força de giro e voltas da roda, marcha por marcha</b><svg viewBox="0 0 ${W} ${H}" style="display:block;width:100%;max-height:128px" role="img" aria-label="Força de giro e voltas da roda em cada marcha">`
      + `<line x1="26" x2="${W - 4}" y1="${base}" y2="${base}" stroke="currentColor"/>`
      + PARES.map((m, i) => { const f = (total(m) / F) * alto, g = (1 / total(m) / G) * alto, viva = m === k; return `<g><g opacity="${viva || !k ? 1 : 0.38}"><rect x="${x(i)}" y="${(base - f).toFixed(1)}" width="${larg / 2 + 5}" height="${f.toFixed(1)}" fill="#e87400"/><rect x="${x(i) + larg / 2 + 7}" y="${(base - g).toFixed(1)}" width="${larg / 2 + 5}" height="${g.toFixed(1)}" fill="#2f9a5b"/></g>`
        + `<text x="${x(i) + 8.5}" y="${(base - f - 3).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="currentColor">${num(total(m), 1)}</text><text x="${x(i) + 28}" y="${(base - g - 3).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="currentColor">${num(estado.rpm / total(m), 0)}</text><text x="${x(i) + 18}" y="${base + 11}" text-anchor="middle" font-size="10" font-weight="${viva ? 700 : 400}" fill="currentColor">${m}ª</text></g>`; }).join('')
      + `<text x="${W / 2}" y="${H - 3}" text-anchor="middle" font-size="10" fill="currentColor">marcha; motor a ${num(estado.rpm, 0)} voltas por minuto; sem contar o atrito</text></svg><small><span style="color:color-mix(in srgb, #b85a00 68%, currentColor);font-weight:700">Laranja: quantas vezes a força de giro do motor fica maior na roda.</span> <span style="color:color-mix(in srgb, #1f7a45 68%, currentColor);font-weight:700">Verde: voltas da roda por minuto.</span> As duas cores têm escalas diferentes: compare laranja com laranja e verde com verde.</small>`;
  }
  const MOMENTO = ['1. Longe: ainda na 3ª, a 2ª gira solta', '2. Perto: as janelas passam pelas garras', '3. Presa: a garra está na janela'];
  function mostrar() {
    const m = caixa.levando, T = caixa.troca, alvo = T?.para ?? caixa.marcha, g = caixa.giro, naTela = m ?? 0;
    for (const [k, b] of botoes) { const on = k === alvo; b.setAttribute('aria-pressed', String(on)); b.style.outline = on ? '3px solid var(--destaque)' : ''; }
    const f = T ? (T.t < ETAPAS[0] ? 'Com o manete apertado, a força de giro para de passar, e as garras ficam livres para sair.' : T.t < ETAPAS[1] ? `O tambor gira e a engrenagem que prendia a ${nomeMarcha(T.de)} sai.` : T.t < ETAPAS[2] ? 'Nenhuma marcha está presa. As janelas da próxima engrenagem passam na frente das garras, até uma casar.' : T.t < ETAPAS[3] ? (T.para ? `As garras entram e prendem a ${nomeMarcha(T.para)}.` : 'Neutro: todas as garras estão fora.') : 'O pedal volta sozinho, pela mola, e o manete é solto.')
      : m ? `Em ${m}ª: ${x1(relacao(m))} voltas do eixo de entrada para cada volta do eixo de saída.` : 'Neutro: nenhuma garra encaixada. O eixo de entrada gira e o de saída fica parado.';
    if (frase.textContent !== f) frase.textContent = f;
    const c = estado.cartao; cG.hidden = c !== 'forca'; cA.hidden = cB.hidden = c === 'nada'; if (c === 'nada') return;
    const lento = `Animação ${LENTA} vezes mais devagar que a moto`;
    if (c === 'corte') {
      escreve(cA, `<b>Par da 4ª: a da frente</b> <strong>gira com o eixo</strong><small>os dentes de dentro encaixam nas ranhuras do eixo</small>`);
      escreve(cB, `<b>Par da 4ª: a de trás</b> <strong>${caixa.marcha === 4 && !T ? 'presa pelas garras' : 'gira solta'}</strong><small>${caixa.marcha === 4 && !T ? 'gira junto com o eixo' : 'furo redondo e liso; o eixo não a acompanha'}. ${lento}</small>`);
    } else if (c === 'engate') {
      const d = curso('s5', caixa.fi) * ALVO.s5[2]!, i = d > VAO + 0.3 ? 2 : d > -1 ? 1 : 0;
      escreve(cA, `<b>${MOMENTO.map((t, j) => (j === i ? `<span style="color:var(--destaque)">${t}</span>` : `<span style="opacity:0.45;font-weight:400">${t}</span>`)).join('<br>')}</b>`);
      escreve(cB, d > VAO ? `<b>A garra entrou</b> <strong>${num(d - VAO, 1)} mm</strong><small>de ${num(CURSO - VAO, 0)} mm (supostos). ${lento}</small>` : `<b>Da garra até a janela</b> <strong>${num(VAO - d, 1)} mm</strong><small>medida suposta. ${lento}</small>`);
    } else if (c === 'pedal') {
      const q = quemAnda(), onde = { s6: 'a 6ª da saída', s5: 'a 5ª da saída', e34: 'a dupla 3ª e 4ª da entrada' };
      escreve(cA, `<b>${T ? `Trocando: ${nomeMarcha(T.de)} para ${nomeMarcha(T.para)}` : 'Agora'}</b> <strong>${T ? `tambor em ${num(caixa.fi, 0)}°` : caixa.marcha ? `${caixa.marcha}ª marcha` : 'neutro'}</strong><small>${T ? (T.sobe > 0 ? 'pedal puxado para cima' : 'pedal empurrado para baixo') : 'pedal parado'}</small>`);
      escreve(cB, `<b>${T ? 'Quem desliza agora' : 'Quem deslizou'}</b> <strong>${q ? onde[q.peca] : 'todas no meio'}</strong><small>${q ? `${q.sai ? 'para soltar' : 'para prender'} a ${q.k}ª${T ? '' : '; já chegou ao lugar'}` : 'nenhuma prende'}. ${lento}</small>`);
    } else if (c === 'forca') {
      escreve(cG, grafico(naTela)); const q = naTela || (alvo as Par) || 1;
      escreve(cA, `<b>${naTela ? `${naTela}ª: a força de giro` : 'Trocando de marcha'}</b> <strong>${naTela ? `${x1(total(q as Par))} vezes` : 'sem força de giro'}</strong><small>${naTela ? `na roda, contra a do motor (câmbio: ${x1(relacao(q as Par))})` : 'com o manete apertado'}</small>`);
      escreve(cB, `<b>Velocidade em ${q}ª</b> <strong>${num(kmh(q as Par, estado.rpm), 0)} km/h</strong><small>com o motor a ${num(estado.rpm, 0)} voltas por minuto</small>`);
    } else {
      escreve(cA, `<b>${m ? `${m}ª marcha: par de ${DENTES[m][0]} e ${DENTES[m][1]} dentes` : T ? `Indo para ${T.para ? `a ${T.para}ª` : 'o neutro'}` : 'Neutro'}</b> <strong>${m ? `${x1(relacao(m))} voltas viram 1` : 'nenhum par preso'}</strong><small>do eixo de entrada para o de saída</small>`);
      escreve(cB, `<b>Eixo de entrada / eixo de saída</b> <strong>${num((g.entrada * LENTA * 30) / Math.PI, 0)} / ${num((g.saida * LENTA * 30) / Math.PI, 0)}</strong><small>voltas por minuto. ${lento}</small>`);
    }
    escreve(leit, ([['Motor', `${num(estado.rpm, 0)} voltas/min`], ['Motor para o eixo de entrada', `${x1(PRIMARIA)} para 1`], ['Câmbio', m ? `${x1(relacao(m))} para 1, em ${m}ª` : 'nada passa'], ['Eixo de saída para a roda', `${x1(FINAL)} para 1`], ['Total, do motor à roda', m ? `${x1(total(m))} para 1, em ${m}ª` : 'nada passa'], ['Velocidade nesta marcha', m ? `${num(kmh(m, estado.rpm), 0)} km/h, em ${m}ª` : 'a roda está solta do motor']] as const).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''));
  }

  // ---------- Laço ----------
  let t0 = performance.now(), parada = 0, desceAntes = -1, ultimo = 0, correu = 0, antesA = 0, sentido = 1, mirado = false; const cima = new THREE.Vector3(0, 1, 0), tg = new THREE.Vector3(), eixoX = new THREE.Vector3(1, 0, 0), centro = new THREE.Vector3(), forca = new THREE.Color(COR.forca), cinza = new THREE.Color(0xc3c7cd);
  function quadro(agora: number) {
    if (!el.isConnected) { renderer.dispose(); ctl.dispose(); return; }
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.1)); t0 = agora;
    const w = palco.clientWidth, hh = palco.clientHeight, pr = renderer.getPixelRatio();
    if (renderer.domElement.width !== Math.round(w * pr) || renderer.domElement.height !== Math.round(hh * pr)) { renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix(); irPara(vistaAtual, true); }
    estado.ex += (estado.exAlvo - estado.ex) * Math.min(1, dt * 5); if (Math.abs(estado.ex - estado.exAlvo) < 0.002 && estado.ex !== estado.exAlvo) { estado.ex = estado.exAlvo; aplicar(); }
    const junto = estado.ex < 0.03 && estado.exAlvo === 0, anda = estado.girar && junto, wE = ((estado.rpm / PRIMARIA) * Math.PI) / 30 / LENTA;
    if (anda) { caixa.passo(dt, wE); if (estado.ciclo && !caixa.troca && !caixa.fila.length) { parada += dt; if (parada > estado.espera) { parada = 0; estado.i = (estado.i + 1) % estado.ciclo.length; if (estado.cartao === 'forca') caixa.poe(estado.ciclo[estado.i]); else caixa.pede(estado.ciclo[estado.i]); } } }
    const anda5 = quemAnda(); if (anda5 && (anda5.peca !== foco || !mirado)) { foco = anda5.peca; mirado = true; mirar(foco); aplicar(); }
    detalhe.hidden = !(junto && estado.ver === 'seletor' && copias.size === 6 && mirado); if (!detalhe.hidden) { const lw = Math.round(w < 500 ? w * 0.42 : Math.min(215, w * 0.27)); detalhe.style.width = `${lw}px`; detalhe.style.height = `${Math.round(lw * 0.66)}px`; detalhe3.style.width = detalhe.style.width; detalhe3.style.height = detalhe.style.height; Object.assign(detalhe.style, w < 500 ? { left: 'auto', right: '8px', top: '8px' } : { left: '8px', right: 'auto', top: `${Math.round(lw * 0.66) + 56}px` }); } detalhe3.hidden = detalhe.hidden;
    const e = caixa.estado, m = caixa.levando, via = junto && m ? new Set(CAMINHO[m]) : null;
    for (const { nome, m: malha, mat, base } of vivas.values()) {
      if (!malha.visible) continue; const q = posto(nome, e, estado.ex); malha.quaternion.setFromAxisAngle(eixoX, q.a);
      centro.set(0, q.c[0] / 1000, q.c[1] / 1000); malha.position.copy(centro).applyQuaternion(malha.quaternion).multiplyScalar(-1).add(centro).add(V(q.o)); malha.position.x += (X_CORTE / 1000) * (1 - malha.scale.x);
      const acesa = !!via?.has(nome) && estado.ver !== 'seletor' && (estado.ver !== 'engate' || nome === 's2'), cor = acesa ? forca : base; if (!mat.color.equals(cor)) { mat.color.copy(cor); (mat.userData.secao as THREE.Color).copy(cor).lerp(cinza, acesa ? 0.1 : 0.35); mat.emissive.set(acesa ? 0xd65a00 : 0x000000); mat.emissiveIntensity = 0.28; }
    }
    if (Math.abs(e.garra - desceAntes) > 0.01) { desceAntes = e.garra; posMola(e.garra).forEach((x, i) => { (molaAt.array as Float32Array)[i] = x / 1000; }); molaAt.needsUpdate = true; geoMola.computeVertexNormals(); }
    // Setas da força: correm do eixo de entrada, pelo par preso, até o pinhão; no neutro param no começo do eixo.
    const comSetas = junto && (estado.ver === 'tudo' || estado.ver === 'eixos'), neutro = !m && caixa.marcha === 0 && !caixa.troca, curva = m ? curvas.get(m)! : curvaNeutro, L = curva.getLength(), n = m ? SETAS : 10;
    if (anda) correu = (correu + (0.03 * dt) / L) % 1;
    setas.forEach((x, i) => { x.visible = comSetas && (!!m || neutro) && i < n; if (!x.visible) return; const t = (i / n + correu) % 1; curva.getPointAt(t, x.position); x.position.add(V(naVista(0, 0, -20))); x.quaternion.setFromUnitVectors(cima, curva.getTangentAt(t, tg)); x.scale.setScalar(Math.min(1, 8 * Math.min(t, 1 - t) + 0.3)); });
    // No corte, uma seta em cada engrenagem: giram em sentidos contrários; o eixo de saída só tem seta se estiver preso.
    aEntrada.visible = aSolta.visible = junto && estado.ver === 'corte'; aEntrada.rotation.x = e.A; if (e.A !== antesA) sentido = Math.sign(e.A - antesA); antesA = e.A;
    aEntrada.scale.z = sentido; aSolta.scale.z = -sentido; aSolta.rotation.x = -(e.A * DENTES[4][0]) / DENTES[4][1];
    // Setas da troca: no pedal, no tambor e no garfo que anda, só enquanto andam.
    const T = caixa.troca, sel = junto && estado.ver === 'seletor' && !!T && T.t < ETAPAS[3]; aTambor.visible = sel && T!.t > ETAPAS[0]; if (sel) { aTambor.scale.z = T!.sobe; aTambor.rotation.x = T!.sobe > 0 ? 2.04 : 1.1; }
    sPedal.visible = sel; if (sel) { const q = pose('borracha_pedal', e), y = 12, z = 128; sPedal.position.copy(V([205, q.c[0] + y * Math.cos(q.a) - z * Math.sin(q.a) + T!.sobe * 26, q.c[1] + y * Math.sin(q.a) + z * Math.cos(q.a)])); sPedal.quaternion.setFromUnitVectors(cima, tg.set(0, T!.sobe, 0).applyQuaternion(camera.quaternion)); }
    const qual = sel ? anda5 : null;
    sGarfo.visible = !!qual; if (qual) { const ida = (qual.sai ? -1 : 1) * ALVO[qual.peca][qual.k]!, q = pose(garfoDe(qual.peca), e).o[0], v = VARAO[qual.peca]; sGarfo.position.copy(V([CANAL[qual.peca] + q + ida * 21, v[0] + (qual.peca === 'e34' ? 9 : -6), v[1] + 12])); sGarfo.quaternion.setFromUnitVectors(cima, tg.set(ida, 0, 0)); }
    if (camAlvo) { const k = Math.min(1, dt * 5); ctl.target.lerp(camAlvo.alvo, k); camera.position.lerp(camAlvo.pos, k); camera.up.lerp(camAlvo.up, k).normalize(); if (camera.position.distanceTo(camAlvo.pos) < 5e-4) { camera.up.copy(camAlvo.up); camAlvo = null; } }
    ctl.update(); camera.updateMatrixWorld();
    sol.position.copy(camera.position).sub(ctl.target).normalize().add(tg.set(0.35, 0.9, 0)).multiplyScalar(2); luz2.position.copy(sol.position).multiplyScalar(-0.6).setY(0.8);
    nomear(w, hh); renderer.setViewport(0, 0, w, hh); renderer.setScissorTest(false); renderer.render(cena, camera);
    if (!detalhe.hidden) {
      const quadro = (q: HTMLElement, c: THREE.Scene, cam: THREE.OrthographicCamera, meia: number, malhas: Map<string, THREE.Mesh>) => {
        const lw = q.clientWidth, lh = q.clientHeight, x = q.offsetLeft + 2, y = hh - q.offsetTop - 2 - lh; cam.top = meia; cam.bottom = -meia; cam.right = (meia * lw) / lh; cam.left = -cam.right; cam.updateProjectionMatrix();
        for (const [nome, malha] of malhas) { const v = vivas.get(nome)!.m; malha.position.copy(v.position); malha.quaternion.copy(v.quaternion); malha.visible = !nome.startsWith('garfo') || nome === garfoDe(foco); }
        renderer.setViewport(x, y, lw, lh); renderer.setScissor(x, y, lw, lh); renderer.setScissorTest(true); renderer.setClearColor(fundo2, 1); renderer.render(c, cam);
      };
      quadro(detalhe, cena2, cam2, 0.0135, copias); quadro(detalhe3, cena3, cam3, 0.034, copias3); renderer.setScissorTest(false); renderer.setClearColor(0x000000, 0); renderer.setViewport(0, 0, w, hh);
    }
    if (agora - ultimo > 100) { ultimo = agora; mostrar(); }
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio ----------
  interface Cena1 { vista: string; ver: Ver; marcha: Marcha; ex?: number; ciclo?: Marcha[]; espera?: number; cartao: typeof estado.cartao }
  const cena1 = (c: Cena1) => {
    estado.exAlvo = c.ex ?? 0; poeEx(estado.exAlvo); estado.ver = c.ver; selVer.value = c.ver; estado.modo = c.vista; estado.cartao = c.cartao; caixa.poe(c.marcha); estado.ciclo = c.ciclo ?? null; estado.i = 0; estado.espera = c.espera ?? 4; parada = 0; estado.girar = true; poeGirar(true);
    mostrar(); irPara(c.vista); aplicar();
  };
  const uni = (x: string) => `<b style="color:color-mix(in srgb, #c2367f 68%, currentColor)">${x}</b>`, dou = (x: string) => `<b style="color:color-mix(in srgb, #96700a 68%, currentColor)">${x}</b>`, rox = (x: string) => `<b style="color:color-mix(in srgb, #6a48b8 68%, currentColor)">${x}</b>`;
  const lar = (x: string) => `<b style="color:color-mix(in srgb, #b85a00 68%, currentColor)">${x}</b>`, azul = (x: string) => `<b style="color:color-mix(in srgb, #2f6fd0 68%, currentColor)">${x}</b>`, ver = (x: string) => `<b style="color:color-mix(in srgb, #1f7a45 68%, currentColor)">${x}</b>`, verm = (x: string) => `<b style="color:color-mix(in srgb, #c01f17 68%, currentColor)">${x}</b>`, k1 = kmh(1, RPM0), k6 = kmh(6, RPM0);
  const volta = passeio([
    { titulo: 'Um eixo entra, outro sai', texto: `O motor só tem boa força de giro dentro de uma faixa de voltas por minuto. A roda precisa de outra coisa: girar devagar e com muita força de giro para arrancar, e girar depressa na estrada. O câmbio resolve isso. O ${azul('eixo de entrada')}, em cima na tela, recebe o giro do motor pela embreagem (não desenhada), do lado direito da moto. O ${ver('eixo de saída')}, embaixo na tela, leva o giro ao pinhão, que puxa a corrente (não desenhada). Entre os dois há seis pares de engrenagens de tamanhos diferentes, um para cada marcha. A força de giro passa por um par de cada vez: siga o ${lar('laranja')}. Aqui é a 2ª. A engrenagem da 5ª, ao lado, também fica laranja: ela gira com o eixo de saída e é quem prende a 2ª a ele. O desenho é visto de cima, como quem está sentado na moto e olha para baixo: o alto da tela é a frente dela. Na moto, o eixo de entrada fica à frente do de saída e um pouco mais baixo.`,
      fazer: () => cena1({ vista: 'geral', ver: 'tudo', marcha: 2, cartao: 'marcha' }) },
    { titulo: 'O que tem dentro', texto: 'O câmbio desmontado. Em cima estão as engrenagens do eixo de entrada, e logo abaixo o eixo. Depois vêm as do eixo de saída, o eixo e o pinhão. Três peças deslizam de lado no eixo delas: a engrenagem dupla da entrada e duas da saída. As cinzas são as que podem girar soltas. Ao lado ou abaixo estão as peças da troca: três garfos, o tambor com três sulcos, a estrela, o trinco, o eixo da troca, a haste e o pedal.',
      fazer: () => cena1({ vista: 'aberta', ver: 'tudo', marcha: 0, ex: 1, cartao: 'nada' }) },
    { titulo: 'Sempre engrenadas: uma presa ao giro do eixo, uma solta', texto: `Este é o par da 4ª, cortado ao meio e visto do lado direito, com a frente da moto à direita. A moto está parada, em neutro, com o motor ligado. Os dentes das duas estão sempre encostados: quando a da frente gira, a de trás gira também. Agora olhe o meio. A da frente (${azul('azul')}) está encaixada nas ranhuras do eixo de entrada e gira sempre com ele. Ela faz parte da engrenagem dupla da 3ª e 4ª, que também desliza de lado, sem parar de girar com o eixo. A de trás (cinza) tem um furo redondo e gira solta em volta do ${ver('eixo de saída')}, que está parado. Os vãos escuros em volta dele são as ranhuras do próprio eixo; a engrenagem não encaixa nelas. Todo par é assim: uma gira sempre com o eixo dela, e a outra é solta. Na 5ª e na 6ª, a solta fica no eixo de entrada; por isso, com a moto parada, esses dois pares não giram. Com a moto andando, os seis pares giram. No neutro nenhuma marcha está engatada, e a força de giro não chega à roda.`,
      fazer: () => cena1({ vista: 'corte', ver: 'corte', marcha: 0, cartao: 'corte' }) },
    { titulo: 'Engatar é prender a solta', texto: `Para usar uma marcha, basta prender a engrenagem solta dela. Aqui é a 2ª, com a metade da frente cortada. Quem prende é a vizinha (${ver('verde')}), a engrenagem da 5ª, que gira com o eixo e pode deslizar de lado sobre ele. Ela tem cinco blocos na face lateral, as ${verm('garras')}. A 2ª tem cinco buracos, as janelas. Primeiro, as garras estão longe: a moto ainda está na 3ª, e os números do painel são os dela. Depois chegam perto, e as janelas passam na frente delas. Por fim as garras entram, e a 2ª passa a girar com o eixo. Os dentes de fora nunca se separam: o que engata são as garras. Este câmbio não tem uma peça que iguale os giros antes. Com o manete apertado, a embreagem (não desenhada) tira a força de giro. O garfo empurra a engrenagem da 5ª de lado, até as garras chegarem à 2ª. Como as duas giram em velocidades diferentes, as janelas vão passando na frente das garras; quando uma janela fica na frente de cada garra, elas entram. A janela é maior que a garra, e isso ajuda. Mesmo assim pode haver um tranco, porque os giros se igualam na batida.`,
      fazer: () => cena1({ vista: 'engate', ver: 'engate', marcha: 3, ciclo: [3, 2], espera: 3, cartao: 'engate' }) },
    { titulo: 'Do pedal à engrenagem', texto: `A vista mudou: agora olhamos pela frente da moto, e o pedal fica à direita da tela. Dois quadros mostram de perto o que fica escondido. O pé move o pedal. Uma haste leva o movimento do pedal ao eixo da troca. Na outra ponta do eixo, uma ${uni('unha')} puxa a estrela e gira o ${dou('tambor')} um pouco. Depois de cada toque, uma mola traz o pedal de volta ao meio. O tambor tem três sulcos com curvas, e cada sulco leva o pino de um ${rox('garfo')}. Quando o sulco desvia, o garfo vai de lado e leva a engrenagem junto. Da 2ª para a 3ª, um garfo só faz tudo: a mesma engrenagem solta a 2ª e prende a 3ª. Da 3ª para a 4ª são dois: um garfo tira a engrenagem dele, e depois outro garfo encaixa a sua. O neutro fica entre a 1ª e a 2ª. O trinco é um braço com rolete: ele cai entre duas pontas da estrela e segura o tambor em cada marcha. O desenho dos sulcos é suposto.`,
      fazer: () => cena1({ vista: 'seletor', ver: 'seletor', marcha: 1, ciclo: [1, 0, 2, 3, 4, 3, 2, 0], espera: 1.2, cartao: 'pedal' }) },
    { titulo: 'Força ou giro', texto: `Na 1ª, uma engrenagem pequena, de ${DENTES[1][0]} dentes, gira uma grande, de ${DENTES[1][1]}. São ${x1(relacao(1))} voltas do eixo de entrada para uma do de saída: menos giro, mais força de giro. Na 6ª, a de ${DENTES[6][0]} gira a de ${DENTES[6][1]}: o eixo de saída gira até um pouco mais que o de entrada. Há mais duas reduções fora deste desenho: um par de engrenagens entre o motor e o eixo de entrada, e a corrente, que vai do pinhão (este, sim, desenhado) até a coroa da roda. Multiplicando tudo, a força de giro na roda fica ${x1(total(1))} vezes a do motor em 1ª, e ${x1(total(6))} vezes em 6ª. O preço é a velocidade: com o motor a ${num(RPM0, 0)} voltas por minuto, a moto anda a ${num(k1, 0)} km/h em 1ª e a ${num(k6, 0)} km/h em 6ª. O câmbio não cria nada de graça: o que ganha em força de giro, perde em voltas por minuto. A conta não desconta o atrito. O desenho alterna entre a 1ª e a 6ª.`,
      fazer: () => cena1({ vista: 'forca', ver: 'eixos', marcha: 1, ciclo: [1, 6], espera: 6, cartao: 'forca' }) },
  ], () => { estado.ciclo = null; estado.exAlvo = 0; poeEx(0); estado.ver = 'tudo'; selVer.value = 'tudo'; estado.modo = 'geral'; estado.cartao = 'marcha'; mostrar(); irPara('geral'); aplicar(); });
  comando.before(volta.el);
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });

  const base = import.meta.env.BASE_URL, cotas = h('details', { class: 'fatos' });
  cotas.innerHTML = '<summary>De onde vem cada medida e cada número (e o que é suposto)</summary><table><tbody>' + COTAS.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
    + `</tbody></table><p class="nota">As cores são do desenho: na moto tudo é aço. A troca dura ${DURACAO} segundos aqui, para dar para ver. As fotos do manual são da versão a carburador; as pranchas são da UG2.</p>`;
  const refs = h('details', { class: 'fatos referencias' }), fig = (a: string, l: string) => `<figure><img loading="lazy" src="${base}catalogo/fotos/${a}" alt="${l}"><figcaption>${l}</figcaption></figure>`;
  refs.innerHTML = '<summary>Imagens de referência</summary><div class="figs">' + fig('p08-transmissao.jpg', 'Catálogo da Bajaj, prancha 8: eixos e engrenagens') + fig('p09-tambor-garfos.jpg', 'Catálogo da Bajaj, prancha 9: tambor e garfos') + fig('p10-mecanismo-cambio.jpg', 'Catálogo da Bajaj, prancha 10: pedal e eixo da troca') + '</div>';
  visual.append(cotas, refs);
  aplicar(); irPara('geral', true); requestAnimationFrame(() => volta.comecar()); requestAnimationFrame(quadro);
}
